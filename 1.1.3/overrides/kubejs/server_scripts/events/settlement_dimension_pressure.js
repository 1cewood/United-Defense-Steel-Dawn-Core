// 文件名: server_scripts/settlement_dimension_pressure.js
// 功能: 在保留 homecheck.js 原有扫描/惩罚机制的基础上，追加“无定居点递进惩罚”、
//       “长期异维度防区失守威胁”、“下界/末地外岛真菌巡逻队”
//       与“沦陷区哨戒体围猎”。

// ==========================================
//                 配置
// ==========================================
const UDSD_HOMELESS_CHECK_INTERVAL = 12000;   // 10 分钟：与 homecheck 的定居点事件判定一致
const UDSD_OFFWORLD_CHECK_INTERVAL = 36000;   // 30 分钟：与 homecheck 的卫星/维度判定一致
const UDSD_OFFWORLD_THREAT_NORMAL = 10;      // Normal：第二次及后续连续异维度判定，每次 +10
const UDSD_OFFWORLD_THREAT_EXPERT = 20;     // Expert：每次 +20
const UDSD_OFFWORLD_THREAT_MASTER = 30;     // Master：每次 +30
const UDSD_OFFWORLD_THREAT_CAP = 99;        // 所有难度最多只累计到 99
const UDSD_OFFWORLD_RECOVERY_TICKS = 24000;  // 返回主世界连续驻留 1 个游戏日后，才清除异维度连续判定标记

// 返乡追踪小队：正常地面连续失败 6 次后，直接在玩家 Y+48 进行强制空投。
const UDSD_RETURN_SQUAD_FORCE_AFTER_FAILURES = 6;
const UDSD_RETURN_SQUAD_FORCE_Y_OFFSET = 48;
const UDSD_RETURN_SQUAD_FORCE_SLOW_FALLING_TICKS = 600; // 30 秒，陆地单位安全落地

// 下界 / 末地外岛真菌巡逻队：默认 10 分钟；成功触发后下一轮缩短为 5 分钟。
// 沦陷区另走固定 10 分钟的高空哨戒体围猎，不使用原飞行巡逻编队。
// 概率未命中或生成失败不改变当前节奏；只有玩家返回主世界/末地主岛才恢复 10 分钟。
const UDSD_DIM_PATROL_BASE_INTERVAL = 12000;  // 10 分钟
const UDSD_DIM_PATROL_HOT_INTERVAL = 6000;    // 5 分钟
const UDSD_DIM_PATROL_CHANCE = 0.40;
const UDSD_END_OUTER_ISLAND_RADIUS = 512;    // 末地中心 512 格外视为外岛区域
const UDSD_DIM_PATROL_MIN = 2;
const UDSD_DIM_PATROL_MAX = 12;
const UDSD_DIM_PATROL_COMBAT_BUFF_TICKS = 12000; // 抗性 IV / 生命恢复 IV：600 秒
const UDSD_DIM_PATROL_INVIS_TICKS = 200;        // 隐身：10 秒
const UDSD_DIM_PATROL_SLOW_FALLING_TICKS = 2400; // 缓降：120 秒，保证高空生成后不会因落差直接坠落
const UDSD_DIM_PATROL_XZ_MIN_OFFSET = 24;         // X/Z 与玩家的绝对轴向距离 24~32
const UDSD_DIM_PATROL_XZ_MAX_OFFSET = 32;         // 保持在较近空域，便于飞行单位及时索敌
const UDSD_DIM_PATROL_Y_MIN_OFFSET = 33;          // 生成点严格高于玩家 32 格
const UDSD_DIM_PATROL_Y_MAX_OFFSET = 63;          // 优先在玩家上方 33~63 格寻找空气区
const UDSD_DIM_PATROL_TYPES = ['spore:busser', 'spore:scavenger', 'spore:gargoyle'];
const UDSD_DIM_PATROL_ELITES = ['spore:hindenburg', 'spore:verfall'];
const UDSD_DIM_PATROL_DEBUG = false;           // 正常版本关闭调试聊天输出

// 沦陷区独立周期围猎：不使用飞行巡逻队，始终保持 10 分钟判定节奏。
const UDSD_FALLEN_ZONE_DIMENSION = 'udsd_sporefield:udsd_sporefield';
const UDSD_FALLEN_ZONE_CHANCE = 0.40;
const UDSD_FALLEN_ZONE_MIN_RADIUS = 64;
const UDSD_FALLEN_ZONE_MAX_RADIUS = 96;
const UDSD_FALLEN_ZONE_VIGIL_CLEARANCE = 6;
const UDSD_FALLEN_ZONE_MIN_VIGIL_SEPARATION = 12;
const UDSD_FALLEN_ZONE_AIR_Y_OFFSET = 80;
const UDSD_FALLEN_ZONE_AIR_Y_JITTER = 8;
const UDSD_FALLEN_ZONE_SPAWN_BUFF_TICKS = 200; // 10 秒

// 无定居点阶段。stage 1 就保持原本 Hunger IV 的强度，并从之后逐级恶化。
const UDSD_HOMELESS_STAGES = [
    { hungerAmp: 3, foodLoss: 2, weaknessAmp: -1, fatigueAmp: -1, slownessAmp: -1 },
    { hungerAmp: 4, foodLoss: 4, weaknessAmp: 0,  fatigueAmp: -1, slownessAmp: -1 },
    { hungerAmp: 5, foodLoss: 6, weaknessAmp: 1,  fatigueAmp: 0,  slownessAmp: -1 },
    { hungerAmp: 6, foodLoss: 8, weaknessAmp: 1,  fatigueAmp: 1,  slownessAmp: -1 },
    { hungerAmp: 7, foodLoss: 10, weaknessAmp: 2, fatigueAmp: 1,  slownessAmp: 0 },
    { hungerAmp: 8, foodLoss: 12, weaknessAmp: 2, fatigueAmp: 2,  slownessAmp: 0 }
];

function udsdPressureIsOverworld(player) {
    try {
        return player.getLevel().dimension.toString() === 'minecraft:overworld';
    } catch (e) {
        return false;
    }
}

function udsdPressureSubtractFood(player, amount) {
    try {
        let foodData = player.getFoodData();
        let oldFood = Number(foodData.getFoodLevel());
        if (!isFinite(oldFood)) return;
        foodData.setFoodLevel(Math.max(0, Math.floor(oldFood - amount)));
    } catch (e) {
        console.error(`[SettlementPressure] 无法直接扣除 ${player.username} 的饥饿度: ${e}`);
    }
}

function udsdApplyHomelessPressure(player) {
    if (!player || !player.isAlive() || player.isCreative()) return;
    if (!udsdPressureIsOverworld(player)) return;

    let pData = player.persistentData;

    // 一旦已经登记有效定居点，递进惩罚阶段清零；homecheck 原有机制照常运行。
    if (pData.hasSettlement) {
        if (Number(pData.udsdHomelessPenaltyStage || 0) !== 0) {
            pData.udsdHomelessPenaltyStage = 0;
            player.tell(Text.green('✔ 你已获得稳定住所，流浪惩罚停止累积。'));
        }
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟无定居点检查", "无定居点递进惩罚", "NOT_TRIGGERED", '玩家已有有效定居点');
        return;
    }

    let stage = Number(pData.udsdHomelessPenaltyStage || 0) + 1;
    stage = Math.max(1, Math.min(UDSD_HOMELESS_STAGES.length, stage));
    pData.udsdHomelessPenaltyStage = stage;

    let cfg = UDSD_HOMELESS_STAGES[stage - 1];

    // 维持 homecheck 原有 Hunger 惩罚的风格，并随连续判定逐级升级。
    player.potionEffects.add('minecraft:hunger', 1200, cfg.hungerAmp);
    if (cfg.weaknessAmp >= 0) player.potionEffects.add('minecraft:weakness', 1200, cfg.weaknessAmp);
    if (cfg.fatigueAmp >= 0) player.potionEffects.add('minecraft:mining_fatigue', 1200, cfg.fatigueAmp);
    if (cfg.slownessAmp >= 0) player.potionEffects.add('minecraft:slowness', 1200, cfg.slownessAmp);

    // 不是只给 Hunger Buff：每次判定都会直接削减现有饥饿值。
    udsdPressureSubtractFood(player, cfg.foodLoss);

    let extra = [];
    if (cfg.weaknessAmp >= 0) extra.push(`虚弱 ${cfg.weaknessAmp + 1}`);
    if (cfg.fatigueAmp >= 0) extra.push(`挖掘疲劳 ${cfg.fatigueAmp + 1}`);
    if (cfg.slownessAmp >= 0) extra.push(`缓慢 ${cfg.slownessAmp + 1}`);

    player.tell(Text.darkRed(`⚠ 你已经连续 ${stage} 个周期无固定定居点。生存状态正在恶化。`));
    player.tell(Text.red(`当前惩罚：饥饿 ${cfg.hungerAmp + 1}，直接扣除 ${cfg.foodLoss} 点饥饿值${extra.length ? '，' + extra.join('，') : ''}。`));
    player.playSound('minecraft:entity.villager.no', 0.8, 0.7);
    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟无定居点检查", "无定居点递进惩罚", "TRIGGERED", `连续无定居点阶段=${stage}，直接扣除饥饿=${cfg.foodLoss}`);
}

// ==========================================
//         长期异维度：防区失守威胁
// ==========================================
// 与 hit.js 的反刷窗口使用同一套“世界 gameTime”时间轴。
// 这样服务器重启不会让旧的 server.tickCount 型时间戳重新变成“尚未过期”。
function udsdPressureGameTime(server) {
    try {
        let level = server.getLevel('minecraft:overworld');
        let t = Number(level.time);
        if (t === t && t !== Infinity && t !== -Infinity) return t;
    } catch (e) {}
    return 0;
}

// 只记录“当前这一轮战后冷却 epoch 内，由长期异维度判定实际增加的威胁”。
// 没有当前冷却、冷却已经结束、或者只是很久以前去过异维度，都不会留下有效反刷标记。
function udsdMarkOffworldThreatDuringCurrentRaidCooldown(server, player, addedThreat) {
    if (!server || !player || addedThreat <= 0) return false;
    let pData = player.persistentData;
    let now = udsdPressureGameTime(server);
    let epoch = Number(pData.udsdRaidFarmCooldownEpoch || 0);
    let until = Number(pData.udsdRaidFarmCooldownUntilGameTime || 0);

    if (!(epoch > 0) || !(until > now)) {
        // 惰性清理已经过期的旧记录。
        if (until <= now) {
            pData.udsdRaidFarmOffworldEpoch = 0;
            pData.udsdRaidFarmOffworldThreatAdded = 0;
        }
        return false;
    }

    pData.udsdRaidFarmOffworldEpoch = epoch;
    pData.udsdRaidFarmOffworldThreatAdded = Number(pData.udsdRaidFarmOffworldThreatAdded || 0) + Number(addedThreat || 0);
    return true;
}

function udsdGetOffworldThreatStep(player) {
    let diff = String(player.persistentData.difficultyLevel || 'normal').toLowerCase();
    if (diff === 'master') return UDSD_OFFWORLD_THREAT_MASTER;
    if (diff === 'expert') return UDSD_OFFWORLD_THREAT_EXPERT;
    return UDSD_OFFWORLD_THREAT_NORMAL;
}

function udsdClearOffworldReturnSquadState(player) {
    if (!player || !player.persistentData) return;
    let pData = player.persistentData;
    pData.udsdOffworldReturnRaidArmed = false;
    pData.udsdOffworldReturnNextAttempt = 0;
    pData.udsdOffworldReturnFailCount = 0;
}

// 玩家返回主世界后必须“连续驻留”满一个游戏日，才认为防区重新建立稳定驻守。
// 离开主世界会立刻清空本次恢复计时，但不会清除 PressureMark；因此短暂返乡不能重置长期滞留状态。
function udsdUpdateOffworldPressureRecovery(server, player) {
    if (!server || !player || !player.isAlive()) return;
    let pData = player.persistentData;

    if (!udsdPressureIsOverworld(player)) {
        pData.udsdOffworldOverworldReturnSinceGameTime = 0;
        return;
    }

    if (!pData.udsdOffworldPressureMark) {
        pData.udsdOffworldOverworldReturnSinceGameTime = 0;
        return;
    }

    let now = udsdPressureGameTime(server);
    if (!(now >= 0)) return;

    let since = Number(pData.udsdOffworldOverworldReturnSinceGameTime || 0);
    if (!isFinite(since) || since <= 0 || since > now) {
        pData.udsdOffworldOverworldReturnSinceGameTime = now;
        return;
    }

    if (now - since >= UDSD_OFFWORLD_RECOVERY_TICKS) {
        pData.udsdOffworldPressureMark = false;
        pData.udsdOffworldOverworldReturnSinceGameTime = 0;
        player.tell(Text.green('✔ 你已在主世界连续驻守满一个游戏日，防区重新建立稳定联系；长期异维度判定已重置。'));
    }
}

function udsdApplyOffworldPressure(server, player) {
    if (!player || !player.isAlive() || player.isCreative()) return;

    let pData = player.persistentData;
    let inOverworld = udsdPressureIsOverworld(player);
    let currentDimension = udsdPressureDimensionId(player);
    let inFallenZone = currentDimension === UDSD_FALLEN_ZONE_DIMENSION;

    if (inOverworld) {
        // 返回主世界不再在 30 分钟扫描点直接清除 PressureMark。
        // 清除条件统一交给连续 24000 game ticks 的驻守恢复逻辑。
        udsdUpdateOffworldPressureRecovery(server, player);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "30分钟异维度驻守检查", "长期异维度防区失守威胁", "NOT_TRIGGERED", '玩家当前位于主世界');
        return;
    }

    // 只要重新离开主世界，本次“连续主世界驻守恢复计时”立即失效。
    pData.udsdOffworldOverworldReturnSinceGameTime = 0;

    // 完全沿用原 dimMark 的思路：第一次只做标记，只有下一次扫描仍不在主世界才算“持续滞留”。
    if (!pData.udsdOffworldPressureMark) {
        pData.udsdOffworldPressureMark = true;
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "30分钟异维度驻守检查", "长期异维度防区失守威胁", "NOT_TRIGGERED", '首次发现玩家持续离开主世界：仅写入观察标记，本轮不增加威胁');
        return;
    }

    let threatStep = udsdGetOffworldThreatStep(player);
    let oldThreat = Math.max(0, Number(pData.udsdThreat || 0));
    // 异维度是个人战后冷却的例外；终局及终局冷却仍阻止增长。
    global.udsdAddThreat(player, threatStep, UDSD_OFFWORLD_THREAT_CAP, true);
    let newThreat = Number(pData.udsdThreat || 0);

    if (newThreat > oldThreat) {
        let added = newThreat - oldThreat;
        let markedForCurrentCooldown = udsdMarkOffworldThreatDuringCurrentRaidCooldown(server, player, added);
        player.tell(Text.darkRed(`⚠ [防区失联] 你持续滞留在非主世界维度，主世界定居点无人驻守。真菌威胁度 +${added}（${newThreat}/99）。`));
        if (markedForCurrentCooldown) {
            player.tell(Text.darkGray('该威胁增长发生在你上一轮袭击的战后冷却内；若在冷却尚未结束前再次发动袭击，会触发额外真菌反制。'));
        }
        player.playSound('minecraft:entity.wither.ambient', 0.7, 0.8);
    }

    // 沦陷区只保留长期滞留的威胁度累计，绝不武装返乡追踪小队。
    // 同时清理旧版脚本可能已在沦陷区写入的 armed 状态。
    if (inFallenZone) {
        udsdClearOffworldReturnSquadState(player);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
            player,
            "30分钟异维度驻守检查",
            "长期异维度防区失守威胁",
            "TRIGGERED",
            `沦陷区持续滞留判定成立，仅累计威胁 ${oldThreat}->${newThreat}，不武装返乡追踪小队`,
            `step=${threatStep}; dimension=${currentDimension}`
        );
        return;
    }

    // 一旦出现“第二次及后续仍不在主世界”的持续滞留判定，就独立武装返乡追踪小队。
    // 威胁度与返乡小队完全解耦：威胁按难度独立累积至最多 99；返乡小队成功生成后才消费 armed。
    if (!pData.udsdOffworldReturnRaidArmed) {
        player.tell(Text.darkPurple('☠ 你的防区长期无人驻守。菌群在等待……').italic());
        // 每次新武装都从 0 次正常生成失败开始计数，避免沿用上一轮残留失败次数。
        pData.udsdOffworldReturnFailCount = 0;
    }
    pData.udsdOffworldReturnRaidArmed = true;
    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "30分钟异维度驻守检查", "长期异维度防区失守威胁", "TRIGGERED", `持续异维度判定成立，威胁 ${oldThreat}->${newThreat}，返乡追踪小队已武装`, `step=${threatStep}`);
}


// [V3 NaN硬防护] Rhino 的动态数值在跨维度/下线边沿可能短暂变成 NaN。
// 不再依赖全局 isFinite；统一先 Number()，再显式排除 NaN / ±Infinity。
function udsdPressureFiniteNumber(value) {
    let n = Number(value);
    if (n !== n || n === Infinity || n === -Infinity) return null;
    return n;
}

function udsdPressureSafeBlockPos(x, y, z) {
    let nx = udsdPressureFiniteNumber(x);
    let ny = udsdPressureFiniteNumber(y);
    let nz = udsdPressureFiniteNumber(z);
    if (nx === null || ny === null || nz === null) return null;

    let ix = Math.floor(nx);
    let iy = Math.floor(ny);
    let iz = Math.floor(nz);
    if (ix !== ix || iy !== iy || iz !== iz) return null;

    // Minecraft 世界边界之外的坐标没有任何生成意义，也避免 Java int 转换异常。
    if (ix < -30000000 || ix > 30000000 || iz < -30000000 || iz > 30000000) return null;
    if (iy < -2147483648 || iy > 2147483647) return null;

    try {
        let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
        return new BlockPos(ix, iy, iz);
    } catch (e) {
        return null;
    }
}

function udsdFindReturnSquadSpawn(level, centerX, centerY, centerZ) {
    if (!level) return null;

    centerX = udsdPressureFiniteNumber(centerX);
    centerY = udsdPressureFiniteNumber(centerY);
    centerZ = udsdPressureFiniteNumber(centerZ);
    if (centerX === null || centerY === null || centerZ === null) return null;

    let minY = udsdPressureFiniteNumber(level.getMinBuildHeight());
    let maxY = udsdPressureFiniteNumber(level.getMaxBuildHeight());
    if (minY === null || maxY === null) return null;

    for (let attempt = 0; attempt < 24; attempt++) {
        // [2026-09-02] 返乡追踪落点只使用四方向整数加减法。
        // 不再使用角度、sin、cos、sqrt 或任何环形半径计算。
        let direction = Math.floor(Math.random() * 4);
        let primaryOffset = 12 + Math.floor(Math.random() * 13); // 12..24
        let secondaryOffset = Math.floor(Math.random() * 17) - 8; // -8..+8
        let x = Math.floor(centerX);
        let z = Math.floor(centerZ);

        if (direction === 0) {
            x = Math.floor(centerX + primaryOffset); // +X
            z = Math.floor(centerZ + secondaryOffset);
        } else if (direction === 1) {
            x = Math.floor(centerX - primaryOffset); // -X
            z = Math.floor(centerZ + secondaryOffset);
        } else if (direction === 2) {
            x = Math.floor(centerX + secondaryOffset);
            z = Math.floor(centerZ + primaryOffset); // +Z
        } else {
            x = Math.floor(centerX + secondaryOffset);
            z = Math.floor(centerZ - primaryOffset); // -Z
        }

        // 最后一刻重新验证随机落点，绝不把 NaN/Infinity 传给 Java。
        let loadedPos = udsdPressureSafeBlockPos(x, centerY, z);
        if (!loadedPos || !level.isLoaded(loadedPos)) continue;

        let top = Math.floor(Math.min(maxY - 2, centerY + 24));
        let bottom = Math.floor(Math.max(minY + 1, centerY - 24));
        if (top !== top || bottom !== bottom) continue;

        for (let y = top; y >= bottom; y--) {
            // x/z/top/bottom 已经过有限数与整数化校验。
            let ground = level.getBlock(x, y - 1, z);
            let feet = level.getBlock(x, y, z);
            let head = level.getBlock(x, y + 1, z);
            let feetAir = feet.id === 'minecraft:air' || feet.id === 'minecraft:cave_air' || feet.id === 'minecraft:void_air';
            let headAir = head.id === 'minecraft:air' || head.id === 'minecraft:cave_air' || head.id === 'minecraft:void_air';
            let validGround = ground.id !== 'minecraft:air' && ground.id !== 'minecraft:cave_air' && ground.id !== 'minecraft:void_air' &&
                              ground.id !== 'minecraft:water' && ground.id !== 'minecraft:lava';
            if (validGround && feetAir && headAir) {
                return { x: x + 0.5, y: y, z: z + 0.5 };
            }
        }
    }
    return null;
}

// ==========================================
//        下界 / 末地外岛：异维度真菌巡逻队
// ==========================================
function udsdPressureDimensionId(player) {
    try {
        return player.getLevel().dimension.toString();
    } catch (e) {
        return '';
    }
}

function udsdIsEndOuterIslands(player) {
    if (udsdPressureDimensionId(player) !== 'minecraft:the_end') return false;

    let x = udsdPressureFiniteNumber(player.getX());
    let z = udsdPressureFiniteNumber(player.getZ());
    if (x === null || z === null) return false;

    let r = UDSD_END_OUTER_ISLAND_RADIUS;
    return (x * x + z * z) >= (r * r);
}

function udsdIsDimensionalPatrolZone(player) {
    let dim = udsdPressureDimensionId(player);
    if (dim === 'minecraft:the_nether') return true;
    if (dim === UDSD_FALLEN_ZONE_DIMENSION) return true;
    return dim === 'minecraft:the_end' && udsdIsEndOuterIslands(player);
}

function udsdBuildDimensionalPatrol(size) {
    size = Math.max(UDSD_DIM_PATROL_MIN, Math.min(UDSD_DIM_PATROL_MAX, Math.floor(Number(size) || UDSD_DIM_PATROL_MIN)));
    let result = [];

    // “混编”做成确定性底线：2 只时保证不同种；3 只以上先各放 1 只，再随机补齐。
    let pool = UDSD_DIM_PATROL_TYPES.slice();
    for (let i = pool.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
    }

    let guaranteed = Math.min(size, pool.length);
    for (let i = 0; i < guaranteed; i++) result.push(pool[i]);
    while (result.length < size) {
        result.push(UDSD_DIM_PATROL_TYPES[Math.floor(Math.random() * UDSD_DIM_PATROL_TYPES.length)]);
    }
    return result;
}

function udsdApplyDimensionalPatrolBuffs(mob) {
    if (!mob) return;
    // Potion amplifier 从 0 开始计数，因此 amplifier 3 = IV。
    mob.potionEffects.add('minecraft:resistance', UDSD_DIM_PATROL_COMBAT_BUFF_TICKS, 3);
    mob.potionEffects.add('minecraft:invisibility', UDSD_DIM_PATROL_INVIS_TICKS, 0);
    mob.potionEffects.add('minecraft:regeneration', UDSD_DIM_PATROL_COMBAT_BUFF_TICKS, 3);
    mob.potionEffects.add('minecraft:slow_falling', UDSD_DIM_PATROL_SLOW_FALLING_TICKS, 0);
}

function udsdDimPatrolIsAir(block) {
    if (!block) return false;
    let id = String(block.id || '');
    return id === 'minecraft:air' || id === 'minecraft:cave_air' || id === 'minecraft:void_air';
}

function udsdDimPatrolDebug(player, message) {
    if (!UDSD_DIM_PATROL_DEBUG || !player) return;
    try {
        player.tell(Text.gray(`[异维度巡逻 DEBUG] ${message}`));
    } catch (e) {
        console.log(`[SettlementPressure][DimPatrolDebug] ${message}`);
    }
}

function udsdFindDimensionalPatrolAirSpawn(level, playerX, playerY, playerZ) {
    let stats = {
        attempts: 0,
        badNumber: 0,
        outOfHeight: 0,
        badBlockPos: 0,
        unloaded: 0,
        blocked: 0,
        loadCheckError: 0
    };

    if (!level) return { pos: null, stats: stats, reason: 'level=null' };

    let px = udsdPressureFiniteNumber(playerX);
    let py = udsdPressureFiniteNumber(playerY);
    let pz = udsdPressureFiniteNumber(playerZ);
    if (px === null || py === null || pz === null) {
        stats.badNumber++;
        return { pos: null, stats: stats, reason: '玩家坐标不是有限数值' };
    }

    let minY = udsdPressureFiniteNumber(level.getMinBuildHeight());
    let maxY = udsdPressureFiniteNumber(level.getMaxBuildHeight());
    if (minY === null || maxY === null) {
        stats.badNumber++;
        return { pos: null, stats: stats, reason: '世界高度不是有限数值' };
    }

    // 飞行单位：X/Z 两轴绝对距离 24~32，Y 高于玩家 33~63。
    // 保留最多 64 次候选点搜索，确保末地外岛等空旷区域也能稳定找到已加载空气区。
    for (let attempt = 0; attempt < 64; attempt++) {
        stats.attempts++;

        let dx = UDSD_DIM_PATROL_XZ_MIN_OFFSET + Math.floor(Math.random() * (UDSD_DIM_PATROL_XZ_MAX_OFFSET - UDSD_DIM_PATROL_XZ_MIN_OFFSET + 1));
        let dz = UDSD_DIM_PATROL_XZ_MIN_OFFSET + Math.floor(Math.random() * (UDSD_DIM_PATROL_XZ_MAX_OFFSET - UDSD_DIM_PATROL_XZ_MIN_OFFSET + 1));
        if (Math.random() < 0.5) dx = -dx;
        if (Math.random() < 0.5) dz = -dz;

        let yOffset = UDSD_DIM_PATROL_Y_MIN_OFFSET + Math.floor(Math.random() * (UDSD_DIM_PATROL_Y_MAX_OFFSET - UDSD_DIM_PATROL_Y_MIN_OFFSET + 1));
        let x = Math.floor(px + dx);
        let y = Math.floor(py + yOffset);
        let z = Math.floor(pz + dz);

        if (y < minY + 1 || y + 1 >= maxY) {
            stats.outOfHeight++;
            continue;
        }

        let checkPos = udsdPressureSafeBlockPos(x, y, z);
        if (!checkPos) {
            stats.badBlockPos++;
            continue;
        }

        try {
            if (!level.isLoaded(checkPos)) {
                stats.unloaded++;
                continue;
            }
        } catch (e) {
            stats.loadCheckError++;
            continue;
        }

        let feet = level.getBlock(x, y, z);
        let head = level.getBlock(x, y + 1, z);
        if (!udsdDimPatrolIsAir(feet) || !udsdDimPatrolIsAir(head)) {
            stats.blocked++;
            continue;
        }

        return {
            pos: { x: x + 0.5, y: y + 0.25, z: z + 0.5 },
            stats: stats,
            reason: 'OK'
        };
    }

    return { pos: null, stats: stats, reason: '64 次候选点均失败' };
}

function udsdDimPatrolFormatSearchStats(search) {
    if (!search || !search.stats) return '无搜索统计';
    let s = search.stats;
    return `尝试=${s.attempts}, 未加载=${s.unloaded}, 非空气=${s.blocked}, 越界Y=${s.outOfHeight}, 坐标失败=${s.badBlockPos}, isLoaded异常=${s.loadCheckError}, 数值异常=${s.badNumber}`;
}

function udsdSpawnOneDimensionalPatrolMob(level, playerX, playerY, playerZ, mobId) {
    let search = udsdFindDimensionalPatrolAirSpawn(level, playerX, playerY, playerZ);
    if (!search || !search.pos) {
        return {
            success: false,
            mobId: mobId,
            reason: search ? search.reason : '搜索函数无返回',
            search: search
        };
    }

    let pos = search.pos;
    try {
        let mob = level.createEntity(mobId);
        if (!mob) {
            return { success: false, mobId: mobId, reason: 'level.createEntity 返回 null', search: search };
        }
        mob.setPosition(pos.x, pos.y, pos.z);
        mob.persistentData.udsdDimensionalPatrol = true;
        udsdApplyDimensionalPatrolBuffs(mob);
        mob.spawn();
        return { success: true, mobId: mobId, pos: pos, reason: 'OK', search: search };
    } catch (e) {
        console.error(`[SettlementPressure] 异维度巡逻队生成 ${mobId} 失败: ${e}`);
        return { success: false, mobId: mobId, reason: `实体创建/生成异常: ${e}`, search: search };
    }
}

function udsdTrySpawnDimensionalPatrol(server, player) {
    if (!player) return false;

    // [2026-09-02] 主世界只做一次最轻量的维度读取，然后立即退出。
    // 必须早于 XYZ、末地距离、随机数、空气搜索、审计与 DEBUG。
    let dim = udsdPressureDimensionId(player);
    if (dim === 'minecraft:overworld') return false;

    let pxRaw = udsdPressureFiniteNumber(player.getX());
    let pyRaw = udsdPressureFiniteNumber(player.getY());
    let pzRaw = udsdPressureFiniteNumber(player.getZ());
    let alive = false;
    let creative = false;
    try { alive = player.isAlive(); } catch (e) {}
    try { creative = player.isCreative(); } catch (e) {}

    let posText = (pxRaw === null || pyRaw === null || pzRaw === null)
        ? '坐标异常'
        : `(${Math.floor(pxRaw)}, ${Math.floor(pyRaw)}, ${Math.floor(pzRaw)})`;

    // 调试开关关闭时以下信息不会发送给玩家；保留诊断代码便于后续排查。
    if (!alive) {
        udsdDimPatrolDebug(player, `维度=${dim || '<空>'} 坐标=${posText} -> 跳过：玩家非存活状态`);
        return false;
    }
    if (creative) {
        udsdDimPatrolDebug(player, `维度=${dim || '<空>'} 坐标=${posText} -> 跳过：创造模式`);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "动态周期异维度巡逻判定", "异维度真菌巡逻队", "NOT_TRIGGERED", '创造模式不参与巡逻事件');
        return false;
    }

    let inZone = udsdIsDimensionalPatrolZone(player);
    let zoneExtra = '';
    if (dim === 'minecraft:the_end' && pxRaw !== null && pzRaw !== null) {
        let dist = Math.sqrt(pxRaw * pxRaw + pzRaw * pzRaw);
        zoneExtra = ` 末地中心距离=${dist.toFixed(1)} / 阈值=${UDSD_END_OUTER_ISLAND_RADIUS}`;
    }

    if (!inZone) {
        udsdDimPatrolDebug(player, `维度=${dim || '<空>'} 坐标=${posText}${zoneExtra} -> 区域判定=否，本轮不抽取概率`);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "动态周期异维度巡逻判定", "异维度真菌巡逻队", "NOT_TRIGGERED", `玩家不在下界、末地外岛或沦陷区巡逻区域${zoneExtra}`);
        return false;
    }

    let roll = Math.random();
    if (roll >= UDSD_DIM_PATROL_CHANCE) {
        udsdDimPatrolDebug(player, `维度=${dim} 坐标=${posText}${zoneExtra} -> 区域=是；随机=${roll.toFixed(4)} >= ${UDSD_DIM_PATROL_CHANCE.toFixed(2)}，本轮未触发`);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "动态周期异维度巡逻判定", "异维度真菌巡逻队", "NOT_TRIGGERED", `40%概率未命中：roll=${roll.toFixed(4)} >= ${UDSD_DIM_PATROL_CHANCE.toFixed(2)}${zoneExtra}`);
        return false;
    }

    udsdDimPatrolDebug(player, `维度=${dim} 坐标=${posText}${zoneExtra} -> 区域=是；随机=${roll.toFixed(4)} < ${UDSD_DIM_PATROL_CHANCE.toFixed(2)}，开始生成`);

    if (pxRaw === null || pyRaw === null || pzRaw === null) {
        udsdDimPatrolDebug(player, '触发后失败：玩家坐标出现 NaN/Infinity');
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "动态周期异维度巡逻判定", "异维度真菌巡逻队", "NOT_TRIGGERED", '40%概率命中，但玩家坐标出现 NaN/Infinity');
        return false;
    }

    let level = player.getLevel();
    let size = UDSD_DIM_PATROL_MIN + Math.floor(Math.random() * (UDSD_DIM_PATROL_MAX - UDSD_DIM_PATROL_MIN + 1));
    let patrol = udsdBuildDimensionalPatrol(size);
    let spawned = 0;
    let failed = 0;

    udsdDimPatrolDebug(player, `本轮基础巡逻队目标数量=${size}，成员=${patrol.join(', ')}`);

    patrol.forEach(mobId => {
        let result = udsdSpawnOneDimensionalPatrolMob(level, pxRaw, pyRaw, pzRaw, mobId);
        if (result.success) {
            spawned++;
            let p = result.pos;
            udsdDimPatrolDebug(player, `✔ ${mobId} 生成成功 @ (${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)})；${udsdDimPatrolFormatSearchStats(result.search)}`);
        } else {
            failed++;
            udsdDimPatrolDebug(player, `✘ ${mobId} 生成失败：${result.reason}；${udsdDimPatrolFormatSearchStats(result.search)}`);
        }
    });

    let diff = String(player.persistentData.difficultyLevel || 'normal').toLowerCase();
    let eliteId = null;
    if (diff === 'expert' || diff === 'master') {
        eliteId = UDSD_DIM_PATROL_ELITES[Math.floor(Math.random() * UDSD_DIM_PATROL_ELITES.length)];
        let eliteResult = udsdSpawnOneDimensionalPatrolMob(level, pxRaw, pyRaw, pzRaw, eliteId);
        if (eliteResult.success) {
            spawned++;
            let p = eliteResult.pos;
            udsdDimPatrolDebug(player, `✔ 额外灾厄 ${eliteId} 生成成功 @ (${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)})；${udsdDimPatrolFormatSearchStats(eliteResult.search)}`);
        } else {
            failed++;
            udsdDimPatrolDebug(player, `✘ 额外灾厄 ${eliteId} 生成失败：${eliteResult.reason}；${udsdDimPatrolFormatSearchStats(eliteResult.search)}`);
        }
    } else {
        udsdDimPatrolDebug(player, `难度字段=${diff}，不追加 Hindenburg/Verfall`);
    }

    udsdDimPatrolDebug(player, `本轮生成结束：成功=${spawned}，失败=${failed}`);

    if (spawned <= 0) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "动态周期异维度巡逻判定", "异维度真菌巡逻队", "NOT_TRIGGERED", `40%概率命中，但所有成员均生成失败`, `planned=${patrol.length + (eliteId ? 1 : 0)}; failed=${failed}`);
        return false;
    }

    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "动态周期异维度巡逻判定", "异维度真菌巡逻队", "TRIGGERED", `40%概率命中并成功生成巡逻队`, `spawned=${spawned}; failed=${failed}; difficulty=${diff}`);
    player.tell(Text.darkRed('☠ 你已被其他维度的真菌敌人锁定，联合基地无法为你提供支援。'));
    player.playSound('minecraft:entity.wither.ambient', 1.0, 0.65);
    return true;
}

// ==========================================
//   沦陷区：最高地表优先、高空保底的哨戒体周期围猎
// ==========================================
function udsdFallenZoneRandomInt(min, max) {
    min = Math.floor(Number(min));
    max = Math.floor(Number(max));
    if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) return min;
    return min + Math.floor(Math.random() * (max - min + 1));
}

function udsdFallenZoneIsClear(block) {
    if (!block) return false;
    let id = String(block.id || '');
    if (id === 'minecraft:water' || id === 'minecraft:lava') return false;
    if (id === 'minecraft:air' || id === 'minecraft:cave_air' || id === 'minecraft:void_air') return true;
    return block.solid !== true && block.hasCollision !== true;
}

// 复用 homecheck.js 肉囊 findSurfacePosition 的核心规则：
// 从世界最高处向下找第一个非空气方块，将其上方作为落点。
function udsdFindFallenZoneSurfaceAt(level, rawX, rawZ, clearance) {
    let x = Math.floor(Number(rawX));
    let z = Math.floor(Number(rawZ));
    clearance = Math.max(2, Math.floor(Number(clearance) || 2));
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;

    let minY = udsdPressureFiniteNumber(level.getMinBuildHeight());
    let maxY = udsdPressureFiniteNumber(level.getMaxBuildHeight());
    if (minY === null || maxY === null) return null;

    let probe = udsdPressureSafeBlockPos(x, Math.max(minY + 1, Math.min(maxY - 2, 64)), z);
    if (!probe) return null;
    try {
        if (!level.isLoaded(probe)) return null;
    } catch (e) {
        return null;
    }

    for (let y = Math.floor(maxY) - 1; y > Math.floor(minY); y--) {
        let id = String(level.getBlock(x, y, z).id || '');
        if (id === 'minecraft:air' || id === 'minecraft:void_air' || id === 'minecraft:cave_air') continue;

        let targetY = y + 1;
        let clear = true;
        for (let h = 0; h < clearance; h++) {
            if (!udsdFallenZoneIsClear(level.getBlock(x, targetY + h, z))) {
                clear = false;
                break;
            }
        }
        if (!clear) return null;
        return { x: x + 0.5, y: targetY, z: z + 0.5, airFallback: false };
    }
    return null;
}

// 在指定 X/Y/Z 附近寻找足够宽敞的高空位置。
// 仅检查已加载区块，避免周期事件强制生成大量新区块。
function udsdFindFallenZoneAirAt(level, rawX, rawY, rawZ, clearance) {
    let x = Math.floor(Number(rawX));
    let preferredY = Math.floor(Number(rawY));
    let z = Math.floor(Number(rawZ));
    clearance = Math.max(2, Math.floor(Number(clearance) || 2));
    if (!Number.isFinite(x) || !Number.isFinite(preferredY) || !Number.isFinite(z)) return null;

    let minY = udsdPressureFiniteNumber(level.getMinBuildHeight());
    let maxY = udsdPressureFiniteNumber(level.getMaxBuildHeight());
    if (minY === null || maxY === null) return null;

    preferredY = Math.max(Math.floor(minY) + 1, Math.min(Math.floor(maxY) - clearance - 1, preferredY));

    let probe = udsdPressureSafeBlockPos(x, preferredY, z);
    if (!probe) return null;
    try {
        if (!level.isLoaded(probe)) return null;
    } catch (e) {
        return null;
    }

    // 先检查目标高度，再上下各扩展 16 格，避免恰好命中建筑/山体。
    for (let step = 0; step <= 32; step++) {
        let delta = step === 0 ? 0 : (step % 2 === 1 ? Math.ceil(step / 2) : -Math.ceil(step / 2));
        let y = preferredY + delta;
        if (y <= minY || y + clearance >= maxY) continue;
        let clear = true;
        for (let h = 0; h < clearance; h++) {
            if (!udsdFallenZoneIsClear(level.getBlock(x, y + h, z))) {
                clear = false;
                break;
            }
        }
        if (clear) return { x: x + 0.5, y: y + 0.25, z: z + 0.5 };
    }
    return null;
}

function udsdFindFallenZoneVigilSpawn(level, centerX, centerY, centerZ, usedPositions) {
    let cx = udsdPressureFiniteNumber(centerX);
    let cy = udsdPressureFiniteNumber(centerY);
    let cz = udsdPressureFiniteNumber(centerZ);
    if (cx === null || cy === null || cz === null) return null;

    let minSq = UDSD_FALLEN_ZONE_MIN_RADIUS * UDSD_FALLEN_ZONE_MIN_RADIUS;
    let maxSq = UDSD_FALLEN_ZONE_MAX_RADIUS * UDSD_FALLEN_ZONE_MAX_RADIUS;
    let separationSq = UDSD_FALLEN_ZONE_MIN_VIGIL_SEPARATION * UDSD_FALLEN_ZONE_MIN_VIGIL_SEPARATION;

    function candidateIsSeparated(x, z) {
        for (let i = 0; i < usedPositions.length; i++) {
            let old = usedPositions[i];
            let sx = x + 0.5 - old.x;
            let sz = z + 0.5 - old.z;
            if (sx * sx + sz * sz < separationSq) return false;
        }
        return true;
    }

    // 每一只 Vigil 都先独立进行一整轮最高地表选点。
    for (let attempt = 0; attempt < 64; attempt++) {
        let dx = udsdFallenZoneRandomInt(-UDSD_FALLEN_ZONE_MAX_RADIUS, UDSD_FALLEN_ZONE_MAX_RADIUS);
        let dz = udsdFallenZoneRandomInt(-UDSD_FALLEN_ZONE_MAX_RADIUS, UDSD_FALLEN_ZONE_MAX_RADIUS);
        let distSq = dx * dx + dz * dz;
        if (distSq < minSq || distSq > maxSq) continue;

        let x = Math.floor(cx + dx);
        let z = Math.floor(cz + dz);
        if (!candidateIsSeparated(x, z)) continue;
        let pos = udsdFindFallenZoneSurfaceAt(level, x, z, UDSD_FALLEN_ZONE_VIGIL_CLEARANCE);
        if (pos) return pos;
    }

    // 所有地表候选都失败后，才在玩家上方约 80 格的高空使用原保底逻辑。
    for (let attempt = 0; attempt < 64; attempt++) {
        let dx = udsdFallenZoneRandomInt(-UDSD_FALLEN_ZONE_MAX_RADIUS, UDSD_FALLEN_ZONE_MAX_RADIUS);
        let dz = udsdFallenZoneRandomInt(-UDSD_FALLEN_ZONE_MAX_RADIUS, UDSD_FALLEN_ZONE_MAX_RADIUS);
        let distSq = dx * dx + dz * dz;
        if (distSq < minSq || distSq > maxSq) continue;

        let x = Math.floor(cx + dx);
        let z = Math.floor(cz + dz);
        if (!candidateIsSeparated(x, z)) continue;
        let targetY = cy + UDSD_FALLEN_ZONE_AIR_Y_OFFSET +
            udsdFallenZoneRandomInt(-UDSD_FALLEN_ZONE_AIR_Y_JITTER, UDSD_FALLEN_ZONE_AIR_Y_JITTER);
        let pos = udsdFindFallenZoneAirAt(level, x, targetY, z, UDSD_FALLEN_ZONE_VIGIL_CLEARANCE);
        if (pos) {
            pos.airFallback = true;
            return pos;
        }
    }
    return null;
}

function udsdFindFallenZoneSupportSpawn(level, anchor) {
    for (let attempt = 0; attempt < 20; attempt++) {
        let dx = udsdFallenZoneRandomInt(-10, 10);
        let dz = udsdFallenZoneRandomInt(-10, 10);
        if (dx * dx + dz * dz < 9) continue;
        let pos = anchor.airFallback
            ? udsdFindFallenZoneAirAt(
                level,
                anchor.x + dx,
                anchor.y + udsdFallenZoneRandomInt(-4, 4),
                anchor.z + dz,
                4
            )
            : udsdFindFallenZoneSurfaceAt(level, anchor.x + dx, anchor.z + dz, 4);
        if (pos) return pos;
    }
    // 增援选点失败时允许使用 Vigil 的已验证落点；Vigil 本身仍始终分散生成。
    return { x: anchor.x, y: anchor.y, z: anchor.z };
}

function udsdSpawnFallenZoneMob(level, mobId, pos, role) {
    try {
        let mob = level.createEntity(mobId);
        if (!mob) return false;
        mob.setPosition(pos.x, pos.y, pos.z);
        mob.persistentData.udsdFallenZonePeriodicHunt = true;
        mob.persistentData.udsdFallenZoneHuntRole = String(role || 'support');
        // amplifier 从 0 计数：1 = 抗性 II。所有本事件实体都以同样的 10 秒空投保护生成。
        mob.potionEffects.add('minecraft:resistance', UDSD_FALLEN_ZONE_SPAWN_BUFF_TICKS, 1);
        mob.potionEffects.add('minecraft:slow_falling', UDSD_FALLEN_ZONE_SPAWN_BUFF_TICKS, 0);
        mob.potionEffects.add('minecraft:invisibility', UDSD_FALLEN_ZONE_SPAWN_BUFF_TICKS, 0);
        mob.spawn();
        return true;
    } catch (e) {
        console.error(`[SettlementPressure][FallenZone] ${mobId} 生成失败: ${e}`);
        return false;
    }
}

function udsdFallenZoneVigilCount(diff) {
    if (diff === 'master') return udsdFallenZoneRandomInt(3, 5);
    if (diff === 'expert') return udsdFallenZoneRandomInt(2, 4);
    return udsdFallenZoneRandomInt(1, 3);
}

function udsdTrySpawnFallenZoneHunt(server, player) {
    if (!player || !player.isAlive() || player.isCreative()) return false;
    if (udsdPressureDimensionId(player) !== UDSD_FALLEN_ZONE_DIMENSION) return false;

    let roll = Math.random();
    if (roll >= UDSD_FALLEN_ZONE_CHANCE) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
            player, '10分钟沦陷区围猎判定', '沦陷区哨戒体围猎', 'NOT_TRIGGERED',
            `40%概率未命中：roll=${roll.toFixed(4)} >= ${UDSD_FALLEN_ZONE_CHANCE.toFixed(2)}`
        );
        return false;
    }

    let px = udsdPressureFiniteNumber(player.getX());
    let py = udsdPressureFiniteNumber(player.getY());
    let pz = udsdPressureFiniteNumber(player.getZ());
    if (px === null || py === null || pz === null) return false;

    let level = player.getLevel();
    let diff = String(player.persistentData.difficultyLevel || 'normal').toLowerCase();
    let plannedVigils = udsdFallenZoneVigilCount(diff);
    let usedPositions = [];
    let vigilSpawned = 0;
    let supportSpawned = 0;
    let failedLocations = 0;

    player.tell(Text.darkRed('☠ [沦陷区警报] 菌群哨戒体已锁定你的位置！准备防守！'));
    player.playSound('minecraft:entity.ender_dragon.growl', 1.0, 0.75);

    for (let i = 0; i < plannedVigils; i++) {
        let anchor = udsdFindFallenZoneVigilSpawn(level, px, py, pz, usedPositions);
        if (!anchor) {
            failedLocations++;
            continue;
        }
        usedPositions.push(anchor);
        if (!udsdSpawnFallenZoneMob(level, 'spore:vigil', anchor, 'vigil')) continue;
        vigilSpawned++;

        // Master 继承 Expert 的金刚兽 + 先兆者，再追加幽灵和铁斧投手。
        let supports = [];
        if (diff === 'expert' || diff === 'master') {
            let groberCount = udsdFallenZoneRandomInt(1, 2);
            for (let g = 0; g < groberCount; g++) supports.push('spore:grober');
            supports.push('spore:vanguard');
        }
        if (diff === 'master') {
            let specterCount = udsdFallenZoneRandomInt(1, 3);
            let hvindicatorCount = udsdFallenZoneRandomInt(1, 3);
            for (let s = 0; s < specterCount; s++) supports.push('spore:specter');
            for (let h = 0; h < hvindicatorCount; h++) supports.push('spore:hvindicator');
        }

        for (let j = 0; j < supports.length; j++) {
            let supportPos = udsdFindFallenZoneSupportSpawn(level, anchor);
            if (udsdSpawnFallenZoneMob(level, supports[j], supportPos, 'vigil_support')) supportSpawned++;
        }
    }

    if (vigilSpawned <= 0) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
            player, '10分钟沦陷区围猎判定', '沦陷区哨戒体围猎', 'NOT_TRIGGERED',
            '40%概率命中，但所有 Vigil 独立选点均失败',
            `planned_vigils=${plannedVigils}; failed_locations=${failedLocations}; difficulty=${diff}`
        );
        return false;
    }

    player.tell(Text.red(`围猎已成形：${vigilSpawned} 个哨戒体节点已出现。`));
    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
        player, '10分钟沦陷区围猎判定', '沦陷区哨戒体围猎', 'TRIGGERED',
        `40%概率命中，成功生成 ${vigilSpawned} 个 Vigil 和 ${supportSpawned} 个增援`,
        `planned_vigils=${plannedVigils}; failed_locations=${failedLocations}; difficulty=${diff}`
    );
    return true;
}

function udsdGetReturnSquad(diff) {
    if (diff === 'master') {
        return [
            'spore:knight', 'spore:knight',
            'spore:slasher', 'spore:slasher',
            'spore:gorgon', 'spore:gorgon',
            'spore:gargoyle', 'spore:gargoyle',
            'spore:inquisitor', 'spore:hollen'
        ];
    }
    if (diff === 'expert') {
        return [
            'spore:knight', 'spore:knight',
            'spore:slasher', 'spore:slasher',
            'spore:spitter', 'spore:spitter',
            'spore:gorgon', 'spore:gargoyle'
        ];
    }
    return [
        'spore:inf_human', 'spore:inf_human', 'spore:inf_human', 'spore:inf_human',
        'spore:slasher', 'spore:slasher', 'spore:knight'
    ];
}

// 第 6 次正常地面生成失败后的强制空投。
// 采用“全员成功或整批撤回”：如果中途实体创建/生成异常，则删除本批已生成实体，保留 armed，避免半批残留后重复叠加。
function udsdForceAirdropReturnSquad(level, playerX, playerY, playerZ, squad) {
    if (!level || !squad || squad.length <= 0) return 0;

    let px = udsdPressureFiniteNumber(playerX);
    let py = udsdPressureFiniteNumber(playerY);
    let pz = udsdPressureFiniteNumber(playerZ);
    if (px === null || py === null || pz === null) return 0;

    let dropY = py + UDSD_RETURN_SQUAD_FORCE_Y_OFFSET;
    if (udsdPressureFiniteNumber(dropY) === null) return 0;

    let spawnedBatch = [];
    try {
        for (let i = 0; i < squad.length; i++) {
            let mobId = squad[i];
            let mob = level.createEntity(mobId);
            if (!mob) throw new Error(`level.createEntity(${mobId}) 返回 null`);

            // 使用小型整数网格散开，仍然是纯加减法，不引入角度/三角函数。
            let ox = (i % 5) - 2;                 // -2..+2
            let oz = Math.floor(i / 5) * 2 - 1;  // 前 5 只 -1，后 5 只 +1
            mob.setPosition(px + ox + 0.5, dropY, pz + oz + 0.5);
            mob.persistentData.udsdOffworldReturnSquad = true;
            mob.persistentData.udsdOffworldReturnForcedAirdrop = true;
            mob.potionEffects.add('minecraft:glowing', 600, 0);
            mob.potionEffects.add('minecraft:slow_falling', UDSD_RETURN_SQUAD_FORCE_SLOW_FALLING_TICKS, 0);
            mob.spawn();
            spawnedBatch.push(mob);
        }
    } catch (e) {
        spawnedBatch.forEach(mob => {
            try { if (mob && mob.isAlive()) mob.discard(); } catch (discardError) {}
        });
        console.error(`[SettlementPressure] 返乡追踪小队强制空投失败，已撤回本批实体: ${e}`);
        return 0;
    }

    if (spawnedBatch.length === squad.length && global.udsdSpawnGroberProjectiles) {
        global.udsdSpawnGroberProjectiles(
            level, px, dropY, pz, 4, 'offworld_return_forced_airdrop'
        );
    }

    return spawnedBatch.length;
}

function udsdTrySpawnReturnSquad(server, player) {
    if (!player || !player.isAlive() || player.isCreative()) return;
    if (!udsdPressureIsOverworld(player)) return;

    let pData = player.persistentData;
    if (!pData.udsdOffworldReturnRaidArmed) return;

    // 返乡追踪小队与威胁度完全独立：这里绝不修改 udsdThreat。
    // 不与正在进行的晋升战/正式袭击叠加；标记保留，战斗结束后再次尝试。
    if (pData.difficultyTrialActive || pData.activeRaid) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "返乡后追踪小队尝试", "返乡追踪小队", "NOT_TRIGGERED", pData.difficultyTrialActive ? '晋升战正在进行，armed标记保留' : '正式袭击正在进行，armed标记保留');
        return;
    }

    // [Bugfix] 返乡小队以前每秒直接读取 player.x/y/z；在维度切换边沿这些值可能成为 NaN，
    // 导致 BlockPos 构造异常，而且 armed 标记未清除后会形成永久的“每秒异常风暴”。
    // 现在先节流，再使用 getter 读取并验证坐标。
    let now = Number(server.tickCount);
    if (now !== now || now === Infinity || now === -Infinity) return;

    let nextAttempt = udsdPressureFiniteNumber(pData.udsdOffworldReturnNextAttempt || 0);
    if (nextAttempt !== null && now < nextAttempt) return;
    pData.udsdOffworldReturnNextAttempt = now + 200; // 失败时最多每 10 秒重试一次

    let px = udsdPressureFiniteNumber(player.getX());
    let py = udsdPressureFiniteNumber(player.getY());
    let pz = udsdPressureFiniteNumber(player.getZ());
    if (px === null || py === null || pz === null) {
        // 玩家坐标异常不属于“正常地面生成失败”，因此绝不增加 udsdOffworldReturnFailCount。
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "返乡后追踪小队尝试", "返乡追踪小队", "NOT_TRIGGERED", '玩家坐标出现 NaN/Infinity，失败次数不增加，10秒后重试');
        return;
    }

    let level = player.getLevel();
    let diff = String(pData.difficultyLevel || 'normal');
    let squad = udsdGetReturnSquad(diff);
    let spawned = 0;

    squad.forEach(mobId => {
        let pos = udsdFindReturnSquadSpawn(level, px, py, pz);
        if (!pos) return;

        let mob = level.createEntity(mobId);
        if (!mob) return;
        mob.setPosition(pos.x, pos.y, pos.z);
        mob.persistentData.udsdOffworldReturnSquad = true;
        mob.potionEffects.add('minecraft:glowing', 600, 0);
        mob.spawn();
        spawned++;
    });

    if (spawned <= 0) {
        let failCount = Math.floor(Number(pData.udsdOffworldReturnFailCount || 0));
        if (!isFinite(failCount) || failCount < 0) failCount = 0;
        failCount++;
        pData.udsdOffworldReturnFailCount = failCount;

        // 前 5 次失败：保留 armed，继续按照现有 10 秒节流重试。
        if (failCount < UDSD_RETURN_SQUAD_FORCE_AFTER_FAILURES) {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
                player,
                "返乡后追踪小队尝试",
                "返乡追踪小队",
                "NOT_TRIGGERED",
                `本轮未找到合法地形/实体生成失败，连续失败=${failCount}/${UDSD_RETURN_SQUAD_FORCE_AFTER_FAILURES}，armed标记保留，10秒后重试`,
                `planned=${squad.length}`
            );
            return;
        }

        // 第 6 次失败：重新读取玩家“此刻”的合法坐标，然后直接在 Y+48 强制空投完整小队。
        let forceX = udsdPressureFiniteNumber(player.getX());
        let forceY = udsdPressureFiniteNumber(player.getY());
        let forceZ = udsdPressureFiniteNumber(player.getZ());
        if (forceX === null || forceY === null || forceZ === null) {
            // 此刻玩家坐标异常时，不把这次异常继续固化为第 6 次失败；退回到 5 次，下一轮重新做一次正常失败判定。
            pData.udsdOffworldReturnFailCount = UDSD_RETURN_SQUAD_FORCE_AFTER_FAILURES - 1;
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "返乡后追踪小队尝试", "返乡追踪小队", "NOT_TRIGGERED", '已达到强制空投阈值，但玩家此刻坐标为 NaN/Infinity；本次异常不计入第6次失败，armed保留');
            return;
        }

        let forcedSpawned = udsdForceAirdropReturnSquad(level, forceX, forceY, forceZ, squad);
        if (forcedSpawned === squad.length) {
            pData.udsdOffworldReturnRaidArmed = false;
            pData.udsdOffworldReturnNextAttempt = 0;
            pData.udsdOffworldReturnFailCount = 0;

            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
                player,
                "返乡后追踪小队尝试",
                "返乡追踪小队",
                "TRIGGERED",
                `连续6次正常地面生成失败，已在玩家 Y+${UDSD_RETURN_SQUAD_FORCE_Y_OFFSET} 强制空投完整追踪小队 ${forcedSpawned}/${squad.length}，armed标记已消费`,
                `difficulty=${diff}`
            );
            player.tell(Text.darkRed('☠ [联合基地警报] 真菌重新捕获了你的信号。地面拦截失败后，返乡追踪小队已从高空直接投送至你的坐标！'));
            player.playSound('minecraft:entity.ender_dragon.growl', 1.0, 0.8);
            return;
        }

        // 强制空投本身失败时，整批已撤回。保留 armed，并退回 5 次，10 秒后重新尝试。
        pData.udsdOffworldReturnFailCount = UDSD_RETURN_SQUAD_FORCE_AFTER_FAILURES - 1;
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
            player,
            "返乡后追踪小队尝试",
            "返乡追踪小队",
            "NOT_TRIGGERED",
            '达到第6次失败并尝试强制空投，但未能完整生成整支小队；本批已撤回，armed保留，10秒后重试',
            `forced=${forcedSpawned}/${squad.length}; difficulty=${diff}`
        );
        return;
    }

    // 正常地面生成只要至少成功 1 只，就沿用现有语义视为成功；同时立即清零连续失败计数。
    pData.udsdOffworldReturnRaidArmed = false;
    pData.udsdOffworldReturnNextAttempt = 0;
    pData.udsdOffworldReturnFailCount = 0;

    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "返乡后追踪小队尝试", "返乡追踪小队", "TRIGGERED", `成功生成 ${spawned}/${squad.length} 个追踪单位，失败次数已清零，armed标记已消费`, `difficulty=${diff}`);
    player.tell(Text.darkRed('☠ [联合基地警报] 真菌重新捕获了你的信号。失去驻守期间聚集的真菌已经追踪至你的坐标！'));
    player.playSound('minecraft:entity.ender_dragon.growl', 1.0, 0.8);
}

// ==========================================
//             判定调度
// ==========================================
ServerEvents.tick(event => {
    try {
    let server = event.server;
    let tick = server.tickCount;

    // 10 分钟无定居点检查使用 +800 tick 相位，并逐玩家进入统一重任务闸门。
    if (global.udsdIsPeriodicPhaseDue(tick, UDSD_HOMELESS_CHECK_INTERVAL, 800)) {
        let cycle = Math.floor((tick - 800) / UDSD_HOMELESS_CHECK_INTERVAL);
        server.players.forEach(player => {
            let playerName = String(player.username);
            let taskKey = `homeless-pressure:${cycle}:${playerName}`;
            let runTask = () => {
                let livePlayer = server.getPlayer(playerName);
                if (livePlayer) udsdApplyHomelessPressure(livePlayer);
            };
            if (global.udsdEnqueueHeavyTask) global.udsdEnqueueHeavyTask(server, taskKey, runTask);
            else runTask();
        });
    }

    // 30 分钟异维度压力使用 +2800 tick 相位；不进行任何“在线时长计时”。
    if (global.udsdIsPeriodicPhaseDue(tick, UDSD_OFFWORLD_CHECK_INTERVAL, 2800)) {
        let cycle = Math.floor((tick - 2800) / UDSD_OFFWORLD_CHECK_INTERVAL);
        server.players.forEach(player => {
            let playerName = String(player.username);
            let taskKey = `offworld-pressure:${cycle}:${playerName}`;
            let runTask = () => {
                let livePlayer = server.getPlayer(playerName);
                if (livePlayer) udsdApplyOffworldPressure(server, livePlayer);
            };
            if (global.udsdEnqueueHeavyTask) global.udsdEnqueueHeavyTask(server, taskKey, runTask);
            else runTask();
        });
    }

    // 下界/末地每秒维护动态 10/5 分钟时钟；沦陷区使用固定 10 分钟时钟。
    if (tick % 20 === 0) {
        server.players.forEach(player => {
            let pData = player.persistentData;
            let inZone = false;
            let currentDim = '';
            try { currentDim = udsdPressureDimensionId(player); } catch (e) {}
            let inFallenZone = currentDim === UDSD_FALLEN_ZONE_DIMENSION;
            let wasInFallenZone = pData.getBoolean('udsdFallenZonePatrolInside');
            try { inZone = player.isAlive() && !player.isCreative() && udsdIsDimensionalPatrolZone(player); } catch (e) {}

            // 从任何其它维度进入沦陷区时，必须重新等待完整 10 分钟。
            // 这也会清除从下界/末地带入的 5 分钟热态节奏。
            if (inFallenZone && !wasInFallenZone) {
                pData.udsdFallenZonePatrolInside = true;
                pData.udsdDimPatrolFastCadence = false;
                pData.udsdDimPatrolNextCheckTick = tick + UDSD_DIM_PATROL_BASE_INTERVAL;
                return;
            }
            if (!inFallenZone && wasInFallenZone) pData.udsdFallenZonePatrolInside = false;

            if (!inZone) {
                // 持续处于安全区域时始终从“离开安全区的时刻”重新计算完整 10 分钟。
                pData.udsdDimPatrolFastCadence = false;
                pData.udsdDimPatrolNextCheckTick = tick + UDSD_DIM_PATROL_BASE_INTERVAL;
                return;
            }

            let nextCheck = Number(pData.udsdDimPatrolNextCheckTick || 0);
            if (!Number.isFinite(nextCheck) || nextCheck <= 0 || nextCheck > tick + UDSD_DIM_PATROL_BASE_INTERVAL) {
                pData.udsdDimPatrolFastCadence = false;
                pData.udsdDimPatrolNextCheckTick = tick + UDSD_DIM_PATROL_BASE_INTERVAL;
                return;
            }
            if (tick < nextCheck) return;

            let playerName = String(player.username);
            let taskKey = `dimension-patrol:${tick}:${playerName}`;
            // 入队前先占位，避免重任务队列等待期间重复入队。
            pData.udsdDimPatrolNextCheckTick = tick + UDSD_DIM_PATROL_BASE_INTERVAL;
            let runTask = () => {
                let livePlayer = server.getPlayer(playerName);
                if (!livePlayer) return;
                let liveDim = udsdPressureDimensionId(livePlayer);
                let fallenZone = liveDim === UDSD_FALLEN_ZONE_DIMENSION;
                let triggered = fallenZone
                    ? udsdTrySpawnFallenZoneHunt(server, livePlayer) === true
                    : udsdTrySpawnDimensionalPatrol(server, livePlayer) === true;
                // 沦陷区始终保持 10 分钟节奏。仅下界/末地巡逻在首次成功后锁定 5 分钟节奏。
                let fastCadence = fallenZone
                    ? false
                    : (livePlayer.persistentData.getBoolean('udsdDimPatrolFastCadence') || triggered);
                livePlayer.persistentData.udsdDimPatrolFastCadence = fastCadence;
                livePlayer.persistentData.udsdDimPatrolNextCheckTick = Number(server.tickCount) +
                    (fastCadence ? UDSD_DIM_PATROL_HOT_INTERVAL : UDSD_DIM_PATROL_BASE_INTERVAL);
            };
            if (global.udsdEnqueueHeavyTask) global.udsdEnqueueHeavyTask(server, taskKey, runTask);
            else runTask();
        });
    }

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/settlement_dimension_pressure.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

// 每秒维护“返回主世界后的连续驻守恢复计时”；同时在 armed 时尝试生成返乡追踪小队。
// 两套状态互不消费：PressureMark 只会在主世界连续驻守满一个游戏日后清除；
// ReturnRaidArmed 只会在返乡追踪小队实际成功生成后清除。
PlayerEvents.tick(event => {
    let player = event.player;
    if (player.level.isClientSide() || player.age % 20 !== 0) return;

    // 旧存档兼容：玩家尚在沦陷区时就清除旧版留下的返乡队武装状态，
    // 避免更新脚本后在下一次 30 分钟扫描前返乡仍触发追踪队。
    if (udsdPressureDimensionId(player) === UDSD_FALLEN_ZONE_DIMENSION) {
        udsdClearOffworldReturnSquadState(player);
    }

    udsdUpdateOffworldPressureRecovery(event.server, player);

    if (!player.persistentData.udsdOffworldReturnRaidArmed) return;
    if (!udsdPressureIsOverworld(player)) return;
    udsdTrySpawnReturnSquad(event.server, player);
});
