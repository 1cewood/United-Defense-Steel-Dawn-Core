////// ============可修改区域============== \\\\\\
// 执行间隔分钟数 (常规清理)
let minutes = 10;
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
    'minecraft:creeper',
    'minecraft:enderman',
    'minecraft:witch',
    
    // === 下界 (Nether) 怪物 ===
    'minecraft:piglin_brute',     // 猪灵蛮兵 (高危依然算作怪物)
    //'minecraft:ghast',            // 恶魂
    'minecraft:magma_cube',       // 岩浆怪
    //'minecraft:blaze',            // 烈焰人
    //'minecraft:wither_skeleton',  // 凋灵骷髅
    //'minecraft:hoglin',           // 疣猪兽
    //'minecraft:zoglin'            // 僵尸疣猪兽
];

// --- 新增：需要清理及限制生成的氛围生物名单 ---
let ambientMobs = [
    // 原版海洋/洞穴氛围生物
    'minecraft:bat',
    'minecraft:salmon',
    'minecraft:cod',
    'minecraft:tropical_fish',
    'minecraft:pufferfish',
    'minecraft:squid',
    'minecraft:glow_squid',
    // Alex的洞穴 氛围生物
    'alexscaves:lanternfish', // 鮟鱇鱼(灯笼鱼)
    'alexscaves:sea_pig',     // 海猪
    'alexscaves:gossamer_worm',// 游丝虫
    'alexscaves:tripodfish',   // 三脚鱼
    // === 下界部分怪物作为氛围生物管理 ===
    'minecraft:zombified_piglin', // 僵尸猪灵
    'minecraft:piglin'            // 猪灵
];

// --- 新增：氛围生物生成拦截概率 (0.0 ~ 1.0) ---
let ambientCancelChance = 0.8;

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

/**
 * 核心清理执行逻辑 (真正杀实体的地方)
 * @param {Internal.MinecraftServer} server 
 * @param {boolean} isEmergency 是否为紧急/手动触发
 */
function executeCleanup(server, isEmergency) {
    let entities = server.getEntities();
    let cleanedItems = 0;
    let cleanedMobs = 0;
    
    // 合并怪物和氛围生物名单用于遍历清理
    let allTargetMobs = vanillaMonsters.concat(ambientMobs);
    
    entities.forEach(entity => {
        let type = entity.type.toString();
        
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
        // 3. 清理无命名的怪物及氛围生物
        else if (allTargetMobs.includes(type)) {
            if (!entity.hasCustomName()) {
                entity.discard();
                cleanedMobs++;
            }
        }
    });

    let total = cleanedItems + cleanedMobs;
    if (total === 0) {
        Utils.server.tell([Text.lightPurple('[扫地机器人]'), ` 地面很干净，没有垃圾和游荡的实体。`]);
    } else {
        let msg = ` 清理完毕，共清除 ${cleanedItems} 个掉落物/经验，${cleanedMobs} 只无名实体。`;
        Utils.server.tell([Text.lightPurple('[扫地机器人]'), isEmergency ? Text.red(msg) : Text.white(msg)]);
    }
}

/**
 * 常规调度清理逻辑 (带1分钟延迟警告及10秒倒计时)
 */
function scheduleRoutineClean(server, force) {
    if (!force && !isRobotActive) return;

    Utils.server.tell([Text.lightPurple('[扫地机器人]'), "⚠ 注意：1分钟后将执行例行清理 (掉落物/经验/未命名实体)"]);
    
    // 新增：在第50秒时（即提前10秒）进行全服高亮报点
    Utils.server.scheduleInTicks(1000, () => {
        Utils.server.tell([Text.lightPurple('[扫地机器人]'), Text.yellow("⚠ 警告：10秒后开始清理！请尽快拾取地上的重要物品！")]);
    });

    Utils.server.scheduleInTicks(1200, () => {
        executeCleanup(server, false);
    });
}
 
// ==========================================
// 事件与指令注册
// ==========================================

ServerEvents.loaded(event => {
    Utils.server.scheduleInTicks(100, () => {
        Utils.server.tell([Text.lightPurple('[扫地机器人]'), `系统加载完毕 (周期: ${minutes}分钟, MSPT监控与生成拦截已开启)`]);
        
        event.server.scheduleRepeatingInTicks(minutes * 20 * 60, () => {
            scheduleRoutineClean(event.server, false);
        });
    });
});

// --- 生成拦截逻辑 (分层控制优先级) ---
EntityEvents.spawned(event => {
    let server = event.server;
    if (!server) return;
    
    let type = event.entity.type.toString();
    let tick = server.tickCount;
    
    // 获取当前的各项压制冷却时间
    let emergencyAmbientCooldown = server.persistentData.emergencyAmbientSuppressUntil || 0;
    let globalCooldown = server.persistentData.globalRaidCooldown || 0;
    let testSuppressCooldown = server.persistentData.testSuppressUntil || 0;
    
    // 状态判定
    let isEmergencyActive = tick < emergencyAmbientCooldown;
    let isRaidOrTestActive = tick < globalCooldown || tick < testSuppressCooldown;

    // 1. 氛围生物拦截逻辑 (包含猪灵/僵尸猪灵)
    if (isRobotActive && ambientMobs.includes(type)) {
        // 如果处于紧急清理后的10分钟压制期内，100% 拦截
        if (isEmergencyActive) {
            event.cancel();
            return;
        }
        // 不在压制期，走常规概率拦截
        else if (Math.random() < ambientCancelChance) {
            event.cancel();
            return;
        }
    }

    // 2. 敌对生物拦截逻辑 (优先级：袭击压制 > 应急压制)
    let isHostile = vanillaMonsters.includes(type) || type.startsWith('alexscaves:');
    
    if (isHostile) {
        // 优先触发袭击/测试指令的高危压制 (95% 拦截)
        if (isRaidOrTestActive) {
            if (Math.random() < 0.95) {
                event.cancel();
            }
        } 
        // 若没有袭击等高优拦截，且处于紧急高负载状态 (50% 拦截)
        else if (isEmergencyActive) {
            if (Math.random() < 0.50) {
                event.cancel();
            }
        }
    }
});

// 核心防卡顿(MSPT)监控逻辑
LevelEvents.tick(event => {
    let server = event.server;
    if (server.tickCount % 200 !== 0) return;
    
    let currentMspt = server.averageTickTime;
    
    if (currentMspt > emergencyMsptThreshold) {
        let now = Date.now();
        if (now - lastEmergencyTime > emergencyCooldownMin * 60 * 1000) {
            lastEmergencyTime = now;
            
            // 记录紧急压制时间戳：当前 tick + 10分钟(12000 ticks)
            server.persistentData.emergencyAmbientSuppressUntil = server.tickCount + 12000;
            
            // 修改：播报中加入10秒提醒
            server.tell([Text.red('⚠ [系统警报]'), Text.yellow(` 检测到服务器负载过高 (MSPT: ${currentMspt.toFixed(1)}), 扫地机器人将在 10秒后 触发紧急大扫除！并在接下来的10分钟内压制氛围生物生成！`)]);
            
            // 修改：将 100 tick(5秒) 延迟改为 200 tick(10秒)
            server.scheduleInTicks(200, () => {
                executeCleanup(server, true);
            });
        }
    }
});

// ==========================================
// 袭击后生成压制期的状态播报逻辑
// ==========================================
ServerEvents.tick(event => {
    let server = event.server;
    
    if (server.tickCount % 20 !== 0) return;

    let currentTick = server.tickCount;
    let currentCooldown = server.persistentData.globalRaidCooldown || 0;
    let lastKnownCooldown = server.persistentData.lastKnownRaidCooldown || 0;

    if (currentCooldown > lastKnownCooldown) {
        server.persistentData.lastKnownRaidCooldown = currentCooldown;
        server.persistentData.raidRecoveryHalfwayNotified = false;
        server.persistentData.raidRecoveryDoneNotified = false;
    }

    if (currentCooldown > 0) {
        let remaining = currentCooldown - currentTick;

        if (remaining > 0 && remaining <= 36000 && !server.persistentData.raidRecoveryHalfwayNotified) {
            server.tell([Text.lightPurple('[联合基地情报]'), Text.yellow(" 周围的怪物群落有从真菌袭击中恢复的迹象...")]);
            server.persistentData.raidRecoveryHalfwayNotified = true; 
        }

        if (remaining <= 0 && !server.persistentData.raidRecoveryDoneNotified) {
            server.tell([Text.lightPurple('[联合基地情报]'), Text.green(" 周围的怪物群落已经恢复到了袭击之前的水平。")]);
            server.persistentData.raidRecoveryDoneNotified = true;
            
            server.persistentData.globalRaidCooldown = 0;
            server.persistentData.lastKnownRaidCooldown = 0;
        }
    }
});
 
// ==========================================
// 指令注册区域
// ==========================================
ServerEvents.commandRegistry(event => {
    let { commands: Commands } = event;
    event.register(
        Commands.literal('cleaner')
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
                       // 修改：手动清理也加入10秒延迟和全服黄字警告
                       server.tell([Text.lightPurple('[扫地机器人]'), Text.yellow("管理员已触发手动清理，将在 10 秒后开始执行！")]);
                       server.scheduleInTicks(200, () => {
                           executeCleanup(server, true);
                       });
                       return 1;
                   } else {
                       ctx.source.sendFailure([Text.lightPurple('[扫地机器人]'), "权限不足"]);
                       return 0;
                   }
               })
           )
           .then(Commands.literal('suppress_test')
               .executes(ctx => {
                   let player = ctx.source.getPlayer();
                   let server = ctx.source.getServer();
                   if (player && (player.isCreative() || player.hasPermissions(2))) {
                       let cleared = 0;
                       server.getEntities().forEach(e => {
                           let t = e.type.toString();
                           if ((vanillaMonsters.includes(t) || t.startsWith('alexscaves:')) && !e.hasCustomName()) {
                               e.discard();
                               cleared++;
                           }
                       });
                       
                       server.persistentData.testSuppressUntil = server.tickCount + 6000;
                       
                       ctx.source.sendSuccess([Text.lightPurple('[联合基地测试]'), Text.yellow(` 已抹杀 ${cleared} 个游荡怪物，并在接下来的 5 分钟内拦截 95% 的怪物生成！`)], true);
                       return 1;
                   }
                   return 0;
               })
           )
    );
});