// priority: 0
// 文件名: server_scripts/clean.js

////// ============可修改区域============== \\\\\\
// 默认是否开启自动打扫
let isRobotActive = true;
 
// 物品白名单 (仅针对掉落物品生效)
let whitelistItems = [
    // 'minecraft:diamond',
];

// --- 紧急清理配置 ---
// MSPT阈值：1000ms / 14 TPS ≈ 71.4 ms。超过此数值意味着TPS跌破14
let emergencyMsptThreshold = 71.4; 
// 紧急清理的冷却时间(分钟)，防止服务器持续高负载时疯狂刷屏和执行清理
let emergencyCooldownMin = 5;      
let lastEmergencyTime = 0;         
let emergencyCleanupDueAtMs = 0;

function cleanerScheduleWallClockCleanup(delayMs) {
    let dueAt = Date.now() + Math.max(0, Number(delayMs) || 0);
    // 多个来源同时请求清理时保留最早期限，不重复创建任务，也不会把已有清理向后推迟。
    if (emergencyCleanupDueAtMs <= 0 || dueAt < emergencyCleanupDueAtMs) {
        emergencyCleanupDueAtMs = dueAt;
    }
}

// --- 需要清理的原版怪物名单 ---
let vanillaMonsters = [
    // === 主世界常见怪物 ===
    'minecraft:zombie',
    'minecraft:drowned',
    'minecraft:skeleton',
    'minecraft:spider',
    'minecraft:cave_spider',
    'minecraft:husk',
    'minecraft:stray',
    'minecraft:phantom',
    'minecraft:slime',
    'minecraft:guardian',
    'minecraft:zombie_villager',
    'minecraft:enderman',
    'minecraft:witch',
    
    // === 下界 (Nether) 怪物 ===
    'minecraft:piglin_brute',     
    'minecraft:magma_cube',       
];

// --- 需要清理及限制生成的氛围生物名单 ---
// 平时仅压制 40%；MSPT 紧急生成压制期间提升到 80%；
// 正式袭击 / suppress_test / 终局之战中由对应逻辑提升为 100%。
let ambientMobs = [
    'minecraft:bat',
    'minecraft:salmon',
    'minecraft:cod',
    'minecraft:tropical_fish',
    'minecraft:pufferfish',
    'minecraft:squid',
    'minecraft:glow_squid',
    'alexscaves:lanternfish',
    'alexscaves:gossamer_worm',
    'alexscaves:tripodfish',
    'alexscaves:raycat',
    'alexscaves:gammaroach',
    'alexscaves:gloomoth',
    'alexscaves:vesper',
    'alexscaves:corrodent',
    'alexscaves:underzealot',
    // 车万女仆：野生妖精也属于需要压制的自然游荡敌对生物。
    // 平时 40%，MSPT 紧急期 80%，正式袭击 / suppress_test 期间 100%。
    'touhou_little_maid:fairy',
    'minecraft:zombified_piglin',
    'minecraft:piglin'
];

// --- 全局清扫时无条件一并清理的模组污染实体名单 ---
// Pollution of the Realms (AdPother) 的气体污染实体：
// adpother:gas 承载碳/硫/粉尘污染，是工业化后最主要的实体负担，
// 与战术道具「区域污染裂解装置」「区块气体清理」清除的是同一种实体。
// 每次全局清扫 (例行 / MSPT 紧急 / 管理员手动) 都会清理，不受 cleanBio 开关影响。
// 注意：adpother:purified_air 是过滤器框架产生的净化空气特效实体，不属于污染，故不列入。
let modPollutionEntities = [
    'adpother:gas',
];

// --- 常驻 / 紧急氛围生物生成拦截概率 (0.0 ~ 1.0) ---
let ambientCancelChance = 0.40;
let emergencyAmbientCancelChance = 0.80;

// --- 正式袭击 / 测试压制 / 终局之战额外压制的原版实体 ---
// 明确列出原版敌对与中立生物，避免再用任意模组命名空间前缀扩大误伤范围。
let vanillaCombatSuppressedMobs = [
    // 敌对 / Boss
    'minecraft:blaze',
    'minecraft:cave_spider',
    'minecraft:drowned',
    'minecraft:elder_guardian',
    'minecraft:ender_dragon',
    'minecraft:endermite',
    'minecraft:evoker',
    'minecraft:ghast',
    'minecraft:guardian',
    'minecraft:giant',
    'minecraft:hoglin',
    'minecraft:husk',
    'minecraft:illusioner',
    'minecraft:magma_cube',
    'minecraft:phantom',
    'minecraft:piglin_brute',
    'minecraft:pillager',
    'minecraft:ravager',
    'minecraft:shulker',
    'minecraft:silverfish',
    'minecraft:skeleton',
    'minecraft:slime',
    'minecraft:spider',
    'minecraft:stray',
    'minecraft:vex',
    'minecraft:vindicator',
    'minecraft:warden',
    'minecraft:witch',
    'minecraft:wither',
    'minecraft:wither_skeleton',
    'minecraft:zoglin',
    'minecraft:zombie',
    'minecraft:zombie_villager',

    // 中立 / 会在特定条件下敌对玩家
    'minecraft:bee',
    'minecraft:dolphin',
    'minecraft:enderman',
    'minecraft:goat',
    'minecraft:iron_golem',
    'minecraft:llama',
    'minecraft:panda',
    'minecraft:piglin',
    'minecraft:polar_bear',
    'minecraft:trader_llama',
    'minecraft:wolf',
    'minecraft:zombified_piglin'
];

function isCombatSpawnSuppressed(type) {
    return ambientMobs.includes(type) || vanillaCombatSuppressedMobs.includes(type);
}

// --- 新增：绝对放行的实体或模组名单 (无论如何都不会被清理或拦截生成) ---
function isEntityWhitelisted(type) {
    // 1. 指定模组前缀绝对放行
    if (type.startsWith('superbwarfare:')) return true;
    if (type.startsWith('dragonrise_reforge:')) return true;
    if (type.startsWith('silence_s_defense_tower:')) return true;
    
    // 2. touhou_little_maid 默认放行，但有两个明确例外：
    //    fairy 需要参与生成压制 / 生物清理；power_point 需要被扫地机器人清掉。
    //    这两个实体如果在这里被绝对白名单提前 return，后续专用逻辑将永远无法执行。
    if (type.startsWith('touhou_little_maid:')) {
        if (type === 'touhou_little_maid:fairy') return false;
        if (type === 'touhou_little_maid:power_point') return false;
        return true;
    }
    
    // 3. alexscaves 仅绝对放行 nuclear_bomb
    if (type === 'alexscaves:nuclear_bomb') return true;
    
    return false;
}

////// ====================================== \\\\\\

let whitelist = createWhitelist(whitelistItems);
 
function createWhitelist(items) {
    return items.map(item => Ingredient.of(item));
}

function isInWhitelist(item) {
    for (let i = 0; i < whitelist.length; i++) {
        if (whitelist[i].test(item)) {
            return true;
        }
    }
    return false;
}


// ==========================================
// 生成压制状态兼容层
// ==========================================
// 重要：正式袭击“是否允许再次开启”的全局冷却，和“当前是否正在发生正式袭击”
// 是两个完全不同的状态。clean.js 的生成压制只允许读取 activeRaid，绝不能再读取
// globalRaidCooldown / globalRaidCooldownUntilGameTime，否则会把 1 小时战后冷却误判成
// 1 小时的 100% 原版怪物生成压制。
function cleanerRaidGameTime(server) {
    try {
        let level = server.getLevel('minecraft:overworld');
        let t = Number(level.time);
        if (isFinite(t)) return t;
    } catch (e) {}
    return Number(server.tickCount || 0);
}

function cleanerHasActiveRaid(server) {
    if (!server || !server.players) return false;
    let players = server.players;
    for (let i = 0; i < players.length; i++) {
        let player = players[i];
        if (player && player.persistentData && player.persistentData.activeRaid) {
            return true;
        }
    }
    return false;
}

// persistentData 必须配合会跨重启持续的世界 gameTime 使用。
// 旧版 emergencyAmbientSuppressUntil / testSuppressUntil 使用 server.tickCount 绝对值；
// 本函数仅在“旧值仍处于本次服务器运行且剩余时间合理”时迁移，否则视为重启遗留值清除。
function cleanerGetSafeSuppressRemaining(server, gameTimeField, legacyTickField, maxDurationTicks) {
    if (!server || !server.persistentData) return 0;
    let data = server.persistentData;
    let nowGameTime = cleanerRaidGameTime(server);

    let untilGameTime = Number(data[gameTimeField] || 0);
    if (isFinite(untilGameTime) && untilGameTime > 0) {
        let remaining = untilGameTime - nowGameTime;
        if (remaining > 0) return remaining;
        data[gameTimeField] = 0;
    }

    let nowTick = Number(server.tickCount || 0);
    let legacyUntil = Number(data[legacyTickField] || 0);
    let legacyRemaining = (isFinite(nowTick) && isFinite(legacyUntil)) ? legacyUntil - nowTick : 0;

    if (legacyRemaining > 0 && legacyRemaining <= maxDurationTicks) {
        data[gameTimeField] = nowGameTime + legacyRemaining;
        data[legacyTickField] = 0;
        return legacyRemaining;
    }

    // 服务器重启后 legacyUntil 可能远大于当前 tickCount；这种值不能继续沿用。
    if (legacyUntil !== 0) data[legacyTickField] = 0;
    return 0;
}

/**
 * 核心清理执行逻辑 (真正杀实体的地方)
 * @param {Internal.MinecraftServer} server 
 * @param {boolean} isEmergency 是否为紧急/手动触发
 */
function executeCleanup(server, isEmergency) {
    let entities = server.getEntities();
    let cleanedItems = 0;
    let cleanedMobs = 0;
    let cleanedPollution = 0;
    
    // 获取生物清理开关状态 (默认为false，即不清理实体)
    let cleanBio = !isEmergency && server.persistentData.getBoolean('cleanerCleanBio');
    
    // 合并怪物和氛围生物名单用于遍历清理
    let allTargetMobs = vanillaMonsters.concat(ambientMobs);
    
    entities.forEach(entity => {
        let type = entity.type.toString();
        
        // 0. 绝对放行名单拦截：如果是受保护的模组实体，直接跳过不处理
        if (isEntityWhitelisted(type)) {
            return;
        }

        // 1. 清理掉落物
        if (type === 'minecraft:item') {
            let item = entity.item;
            if (!isInWhitelist(item)) {
                entity.discard(); 
                cleanedItems++;
            }
        }
        // 2. 清理经验球 & P点
        else if (type === 'minecraft:experience_orb' || type === 'touhou_little_maid:power_point') {
            entity.discard();
            cleanedItems++;
        }
        // 3. 清理无命名的怪物及氛围生物 (判定 cleanBio 开关)
        else if (cleanBio && allTargetMobs.includes(type)) {
            if (!entity.hasCustomName()) {
                entity.discard();
                cleanedMobs++;
            }
        }
        // 4. 清理 Pollution of the Realms (AdPother) 的污染气体实体。
        //    污染气体是纯环境负担，因此不判定 cleanBio、不判定自定义命名，
        //    只要执行全局清扫就一并抹除。
        else if (modPollutionEntities.includes(type)) {
            entity.discard();
            cleanedPollution++;
        }
    });

    // 文案保持原样：污染实体只参与“本轮是否清理到东西”的判定，
    // 不并入掉落物 / 无名实体的计数，避免播报数字与实际含义不符。
    let total = cleanedItems + cleanedMobs + cleanedPollution;
    if (total === 0) {
        Utils.server.tell([Text.lightPurple('[扫地机器人]'), ` 地面很干净，没有垃圾和游荡的实体。`]);
    } else {
        let msg = ` 清理完毕，共清除 ${cleanedItems} 个掉落物/经验` + (cleanBio ? `，${cleanedMobs} 只无名实体。` : `。`);
        Utils.server.tell([Text.lightPurple('[扫地机器人]'), isEmergency ? Text.red(msg) : Text.white(msg)]);
    }
}
 
// ==========================================
// 事件与指令注册
// ==========================================

ServerEvents.loaded(event => {
    Utils.server.scheduleInTicks(100, () => {
        let server = event.server;
        
        // 初始化或补全持久化设置
        if (server.persistentData.cleanerIntervalMin === undefined) {
            server.persistentData.cleanerIntervalMin = 30; // 默认30分钟
        }
        if (server.persistentData.cleanerCleanBio === undefined) {
            server.persistentData.putBoolean('cleanerCleanBio', false); // 默认关闭实体清理，保护沉浸感
        }
        
        let interval = server.persistentData.cleanerIntervalMin;
        let cleanBio = server.persistentData.getBoolean('cleanerCleanBio');
        
        // 重置倒计时以防时间轴错乱
        server.persistentData.cleanerNextRunTick = server.tickCount + interval * 60 * 20;

        Utils.server.tell([Text.lightPurple('[扫地机器人]'), `系统加载完毕 (周期: ${interval}分钟, 生物清理: ${cleanBio ? "开" : "关"}, MSPT监控与生成拦截已开启)`]);
    });
});

// --- 生成拦截逻辑 (分层控制优先级 - 不受实体清理开关影响) ---
EntityEvents.spawned(event => {
    let server = event.server;
    if (!server) return;
    
    let type = event.entity.type.toString();

    // 0. 绝对放行名单拦截：如果是受保护的模组实体，直接允许生成，不走后续拦截逻辑
    if (isEntityWhitelisted(type)) {
        return; 
    }

    // 获取当前的各项压制状态。
    // 正式袭击只看真正的 activeRaid；1 小时战后冷却不再参与生成压制。
    let isRaidActive = cleanerHasActiveRaid(server);
    let emergencyAmbientRemaining = cleanerGetSafeSuppressRemaining(
        server,
        'emergencyAmbientSuppressUntilGameTime',
        'emergencyAmbientSuppressUntil',
        12000
    );
    let testSuppressRemaining = cleanerGetSafeSuppressRemaining(
        server,
        'testSuppressUntilGameTime',
        'testSuppressUntil',
        6000
    );

    // 状态判定
    let isEmergencyActive = emergencyAmbientRemaining > 0;
    let isRaidOrTestActive = isRaidActive || testSuppressRemaining > 0;

    // 1. 正式袭击 / suppress_test：明确名单内实体 100% 拦截。
    // 不再使用 type.startsWith('alexscaves:')，名单外的 Alex's Caves 与其他模组实体默认放行。
    if (isRaidOrTestActive && isCombatSpawnSuppressed(type)) {
        event.cancel();
        return;
    }

    // 2. 常驻氛围生物压制：平时 40%，MSPT 紧急生成压制期间 80%。
    if (isRobotActive && ambientMobs.includes(type)) {
        let cancelChance = isEmergencyActive ? emergencyAmbientCancelChance : ambientCancelChance;
        if (Math.random() < cancelChance) {
            event.cancel();
            return;
        }
    }

    // 3. 保留原有 MSPT 紧急期对原版常见敌对生物的 50% 额外压制。
    // 这里只使用原来的 vanillaMonsters 明确名单，不扩展到任意模组命名空间。
    if (isEmergencyActive && vanillaMonsters.includes(type)) {
        if (Math.random() < 0.50) {
            event.cancel();
        }
    }
});

// 核心防卡顿(MSPT)监控逻辑
LevelEvents.tick(event => {
    let server = event.server;

    // 紧急清理的 10 秒延迟使用墙上时钟，不再向服务器 tick 调度器追加任务。
    // TPS 降低时仍按现实 10 秒触发，并且任意时刻至多保留一个待执行清理。
    let wallClockNow = Date.now();
    if (emergencyCleanupDueAtMs > 0 && wallClockNow >= emergencyCleanupDueAtMs) {
        emergencyCleanupDueAtMs = 0;
        executeCleanup(server, true);
    }

    if (server.tickCount % 200 !== 0) return;
    
    let currentMspt = server.averageTickTime;
    
    if (currentMspt > emergencyMsptThreshold) {
        let now = Date.now();
        if (now - lastEmergencyTime > emergencyCooldownMin * 60 * 1000) {
            lastEmergencyTime = now;
            
            // 记录紧急压制时间戳：使用主世界 gameTime，跨服务器重启也不会错位。
            server.persistentData.emergencyAmbientSuppressUntilGameTime = cleanerRaidGameTime(server) + 12000;
            // 清除旧 server.tickCount 时间轴字段，避免旧值再次被迁移。
            server.persistentData.emergencyAmbientSuppressUntil = 0;
            
            // 修改：播报中加入10秒提醒
            server.tell([Text.red('⚠ [系统警报]'), Text.yellow(` 检测到服务器负载过高 (MSPT: ${currentMspt.toFixed(1)}), 扫地机器人将在 10秒后 触发紧急大扫除！并在接下来的10分钟内压制氛围生物生成！`)]);
            
            // 现实时间 10 秒后执行；避免高 MSPT 时 200 tick 被拉长，也避免创建延迟 tick 任务。
            cleanerScheduleWallClockCleanup(10000);
        }
    }
});

// ==========================================
// 全局调度机制 (袭击提示 & 自动打扫)
// ==========================================
ServerEvents.tick(event => {
    try {
    let server = event.server;
    
    if (server.tickCount % 20 !== 0) return; // 每秒执行一次判定

    let currentTick = server.tickCount;
    
    // 正式袭击没有全服战后恢复冷却，保留扫地机器人独立调度。

    // --- 2. 扫地机器人日常调度逻辑 ---
    if (isRobotActive) {
        let nextRun = server.persistentData.cleanerNextRunTick;
        let interval = server.persistentData.cleanerIntervalMin || 30;
        
        // 防错：如果数据丢失则重新赋予
        if (!nextRun || nextRun < currentTick - 100) { 
            nextRun = currentTick + interval * 60 * 20;
            server.persistentData.cleanerNextRunTick = nextRun;
        }

        let remainingTicks = nextRun - currentTick;

        // delay 和管理员修复可在任意 tick 重置计时，按每秒一次的采样窗口提醒。
        if (remainingTicks > 1180 && remainingTicks <= 1200) { // 倒数 1 分钟
            let cleanBio = server.persistentData.getBoolean('cleanerCleanBio');
            let targetContent = cleanBio ? " (掉落物/经验/未命名实体)" : " (掉落物/经验)";
            server.tell([Text.lightPurple('[扫地机器人]'), `⚠ 注意：1分钟后将执行例行清理${targetContent}`]);
        } 
        else if (remainingTicks > 180 && remainingTicks <= 200) { // 倒数 10 秒
            server.tell([Text.lightPurple('[扫地机器人]'), Text.yellow("⚠ 警告：10秒后开始清理！请尽快拾取地上的重要物品！")]);
        } 
        else if (remainingTicks <= 0) { // 执行清理
            executeCleanup(server, false);
            // 重置计时器
            server.persistentData.cleanerNextRunTick = currentTick + interval * 60 * 20;
        }
    }

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/clean.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});
 
// ==========================================
// 指令注册区域
// ==========================================
ServerEvents.commandRegistry(event => {
    let { commands: Commands, arguments: Arguments } = event;
    event.register(
        Commands.literal('UDSD')
        .then(Commands.literal('cleaner')
           .then(Commands.literal('start')
               .executes(ctx => {
                   let player = ctx.source.getPlayer();
                   if (player && (player.isCreative() || player.hasPermissions(4))) {
                       isRobotActive = true;
                       ctx.source.sendSuccess([Text.lightPurple('[扫地机器人]'), "自动清理与生成拦截已开启"], true);
                       return 1;
                   }
                   return 0;
               })
           )
           .then(Commands.literal('stop')
               .executes(ctx => {
                   let player = ctx.source.getPlayer();
                   if (player && (player.isCreative() || player.hasPermissions(4))) {
                       isRobotActive = false;
                       ctx.source.sendSuccess([Text.lightPurple('[扫地机器人]'), "自动清理与生成拦截已暂停 (注：MSPT紧急清理仍生效)"], true);
                       return 1;
                   }
                   return 0;
               })
           )
           .then(Commands.literal('now')
               .executes(ctx => {
                   let player = ctx.source.getPlayer();
                   if (player && (player.isCreative() || player.hasPermissions(4))) {
                       let server = ctx.source.getServer();
                       server.tell([Text.lightPurple('[扫地机器人]'), Text.yellow("管理员已触发手动清理，将在 10 秒后开始执行！")]);
                       cleanerScheduleWallClockCleanup(10000);
                       return 1;
                   } else {
                       ctx.source.sendFailure([Text.lightPurple('[扫地机器人]'), "权限不足"]);
                       return 0;
                   }
               })
           )
           // 新增：动态修改调度间隔的指令
           .then(Commands.literal('delay')
               .then(Commands.argument('minutes', Arguments.INTEGER.create(event))
                   .executes(ctx => {
                       let player = ctx.source.getPlayer();
                       if (player && (player.isCreative() || player.hasPermissions(4))) {
                           let server = ctx.source.getServer();
                           let mins = Arguments.INTEGER.getResult(ctx, "minutes");
                           if (mins < 1) mins = 1; // 防止非法数值导致死循环
                           
                           server.persistentData.cleanerIntervalMin = mins;
                           // 重置倒计时，使其立刻应用新时间
                           server.persistentData.cleanerNextRunTick = server.tickCount + mins * 60 * 20;
                           
                           ctx.source.sendSuccess([Text.lightPurple('[扫地机器人]'), `例行清理间隔已修改为: ${mins} 分钟，下一轮清理计时器已重置。`], true);
                           return 1;
                       }
                       return 0;
                   })
               )
           )
           // 新增：动态控制是否连带清理实体的指令 (不影响生成压制)
           .then(Commands.literal('bio')
               .then(Commands.argument('state', Arguments.BOOLEAN.create(event))
                   .executes(ctx => {
                       let player = ctx.source.getPlayer();
                       if (player && (player.isCreative() || player.hasPermissions(4))) {
                           let server = ctx.source.getServer();
                           let enableBio = String(Arguments.BOOLEAN.getResult(ctx, "state")) === "true";
                           
                           server.persistentData.putBoolean('cleanerCleanBio', enableBio);
                           
                           ctx.source.sendSuccess([Text.lightPurple('[扫地机器人]'), `未命名生物清理已: ${enableBio ? "开启" : "关闭"} (注: 仅影响定时清场，不影响袭击生成拦截)`], true);
                           return 1;
                       }
                       return 0;
                   })
               )
           )
           .then(Commands.literal('suppress_test')
               .executes(ctx => {
                   let player = ctx.source.getPlayer();
                   let server = ctx.source.getServer();
                   if (player && (player.isCreative() || player.hasPermissions(2))) {
                       let cleared = 0;
                       server.getEntities().forEach(e => {
                           let t = e.type.toString();
                           
                           // 跳过白名单保护的实体
                           if (isEntityWhitelisted(t)) return;
                           
                           if (isCombatSpawnSuppressed(t) && !e.hasCustomName()) {
                               e.discard();
                               cleared++;
                           }
                       });
                       
                       server.persistentData.testSuppressUntilGameTime = cleanerRaidGameTime(server) + 6000;
                       server.persistentData.testSuppressUntil = 0;
                       
                       ctx.source.sendSuccess([Text.lightPurple('[联合基地测试]'), Text.yellow(` 已抹杀 ${cleared} 个名单内游荡实体，并在接下来的 5 分钟内 100% 拦截名单内实体与原版敌对/中立生物生成！`)], true);
                       return 1;
                   }
                   return 0;
               })
           )
        )
    );
});
