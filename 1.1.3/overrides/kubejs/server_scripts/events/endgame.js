// priority: 1
// 文件名: server_scripts/endgame.js

// ==========================================
//           1. 终局之战 配置与战利品表
// ==========================================

const ENDGAME_REWARD_LIST = [
    ['kubejs:jungle_beast_beacon_arrow', 2, 4], ['kubejs:deep_sea_guard_beacon_arrow', 2, 4],
    ['kubejs:high_explosive_arrow', 8, 12], ['kubejs:mine_arrow', 4, 8],
    ['mekanism:pellet_antimatter', 1, 2],
    ['mekanism:pellet_plutonium', 2, 4], ['mekanism:pellet_polonium', 2, 4],
    ['minecraft:nether_star', 1, 4], ['minecraft:dragon_egg', 1, 1],
    ['kubejs:vehicle_insurance_voucher_basic', 1, 1],
    ['superbwarfare:superb_blueprint_data_chip', 1, 1],
    ['superbwarfare:superb_material_pack', 1, 1],
    ['kubejs:antibacterial_antidepressant_sweet_feast', 1, 1],
    ['kubejs:industrial_antibacterial_sweet_meal', 1, 1],
    ['superbwarfare:virtual_blueprint_data_chip', 1, 1],
    ['superbwarfare:functional_perk_data_chip', 1, 1],
    ['superbwarfare:ammo_perk_data_chip', 1, 1],
    ['superbwarfare:damage_perk_data_chip', 1, 1],
    ['superbwarfare:boost_research_module', 1, 1],
    ['superbwarfare:directional_research_module', 1, 1],
    ['superbwarfare:effective_research_module', 1, 1],
    ['superbwarfare:enlargement_research_module', 1, 1],
    ['superbwarfare:ancient_cpu', 1, 2],
    ['superbwarfare:dps_generator_deployer', 1, 1],
    ['superbwarfare:biogas_generator', 1, 1],
    ['kubejs:call_dive_bombing', 1, 4], ['kubejs:call_joint_artillery', 1, 3],
    ['kubejs:call_bomber_strike', 2, 4], ['kubejs:call_mortar_battery', 2, 4],
    ['kubejs:call_minefield_at', 2, 4], ['kubejs:call_fighter_strike', 1, 3],
    ['kubejs:call_attack_aircraft_he_strafe', 1, 3], ['kubejs:call_attack_helicopter_area_suppression', 1, 3],
    ['spore:cdu', 1, 1], ['kubejs:creative_fluid_core', 1, 1],
    ['alexscaves:radiant_essence', 1, 1], ['alexscaves:pure_darkness', 1, 1],
    // 终局阶段奖励加入 S炮塔高级资产。ENDGAME_SUPPLY_LIST 是玩家提交清单，因此不向其中塞随机插件。
    ['kubejs:st_defense_industry_voucher', 1, 1],
    ['kubejs:st_defense_industry_voucher', 1, 1],
    ['kubejs:st_defense_industry_voucher', 1, 1],
    ['kubejs:st_technology_recovery_crate', 1, 1],
    ['kubejs:st_technology_recovery_crate', 1, 1],
    ['silence_s_defense_tower:blind_box_2', 1, 1],
    ['silence_s_defense_tower:magic_shield_3', 1, 1],
    ['silence_s_defense_tower:lightning_chain_3', 1, 1],
    ['silence_s_defense_tower:explosives_3', 1, 1],
    ['silence_s_defense_tower:armor_piercing_cartridge_3', 1, 1],
    ['silence_s_defense_tower:cold_wind_3', 1, 1],
    ['silence_s_defense_tower:nano_armor', 1, 1],
    ['silence_s_defense_tower:soul_eater_2', 1, 1],

];

const ENDGAME_SUPPLY_LIST = [
    // 坦克防御复合板材
    ['create_tank_defenses:carbon_plate', 64, 256],
    ['create_tank_defenses:ceramic_plate', 64, 256],
    ['create_tank_defenses:quartz_plate', 64, 256],
    ['create_tank_defenses:electrical_conductive_plate', 64, 256],
    ['create_tank_defenses:thermal_conductive_plate', 64, 256],

    // 自动化处理器与高阶计算核心
    ['ae2:logic_processor', 16, 64], ['ae2:calculation_processor', 16, 64],
    ['ae2:engineering_processor', 16, 64], ['appflux:energy_processor', 16, 64],
    ['refinedstorage:basic_processor', 16, 64], ['refinedstorage:improved_processor', 16, 64],
    ['refinedstorage:advanced_processor', 8, 32], ['superbwarfare:ancient_cpu', 1, 2],

    ['superbwarfare:handgun_ammo_box', 16, 64],
    ['superbwarfare:rifle_ammo_box', 16, 64], ['superbwarfare:sniper_ammo_box', 16, 64],
    ['superbwarfare:shotgun_ammo_box', 16, 64], ['mekanism:upgrade_stone_generator', 32, 128],
    ['mekanism:basic_control_circuit', 32, 128], ['mekanism:advanced_control_circuit', 32, 128],
    ['mekanism:elite_control_circuit', 32, 128], ['mekanism:ultimate_control_circuit', 32, 128],
    ['superbwarfare:grenade_40mm', 32, 128], ['superbwarfare:heavy_ammo', 32, 128],
    ['superbwarfare:small_shell_ap', 32, 128], ['superbwarfare:small_shell_he', 32, 128],
    ['superbwarfare:small_shell_gs', 32, 128], ['superbwarfare:small_shell_aa', 32, 128],
    ['kubejs:primed_small_shell_propellant', 32, 128],
    ['superbwarfare:small_rocket', 32, 128], ['superbwarfare:mortar_shell', 32, 128],
    ['superbwarfare:mortar_shell_wp', 16, 64], ['superbwarfare:wp_head', 16, 64],
    ['superbwarfare:rpg_rocket_standard', 16, 64], ['superbwarfare:rpg_rocket_tbg', 16, 64],
    ['superbwarfare:potion_mortar_shell', 16, 64],
    ['superbwarfare:cannon_core', 32, 128], ['superbwarfare:medium_rocket_ap', 32, 128],
    ['superbwarfare:medium_rocket_he', 32, 128], ['superbwarfare:medium_rocket_cm', 32, 128],
    ['superbwarfare:large_shell_he', 32, 128], ['superbwarfare:large_shell_ap', 32, 128],
    ['superbwarfare:large_shell_cm', 32, 128], ['superbwarfare:large_shell_gs', 32, 128],
    ['superbwarfare:large_shell_wp', 16, 64], ['superbwarfare:medium_aerial_bomb', 8, 32],
    ['superbwarfare:handgun_ammo', 256, 1024], ['superbwarfare:rifle_ammo', 256, 1024],
    ['superbwarfare:shotgun_ammo', 128, 512], ['superbwarfare:sniper_ammo', 128, 512],
    ['superbwarfare:taser_electrode', 32, 128],
    ['refinedstorage:64k_storage_part', 8, 32],
    ['refinedstorage:4096k_fluid_storage_part', 8, 32], ['ae2:cell_component_256k', 8, 32],
    ['appflux:core_256k', 8, 32], ['superbwarfare:light_armament_module', 8, 32],
    ['superbwarfare:medium_armament_module', 8, 32], ['superbwarfare:heavy_armament_module', 8, 32],
    ['superbwarfare:rare_material_pack', 8, 32], ['superbwarfare:epic_material_pack', 8, 32],
    ['superbwarfare:legendary_material_pack', 8, 32], ['superbwarfare:common_material_pack', 8, 32],
    ['superbwarfare:data_chip_substrate', 8, 32], ['mekanism:pellet_plutonium', 8, 32],
    ['mekanism:pellet_polonium', 8, 32], ['superbwarfare:high_energy_explosives', 256, 1024],
    ['alexscaves:polymer_plate', 256, 1024], ['create:brass_sheet', 256, 1024],
    ['immersiveengineering:plate_constantan', 256, 1024], ['immersiveengineering:plate_electrum', 256, 1024],
    ['immersiveengineering:plate_steel', 256, 1024], ['immersiveengineering:insulating_glass', 256, 1024],
    ['refinedstorage:pattern', 256, 1024], ['ae2:blank_pattern', 256, 1024],
    ['createbigcannons:nitropowder', 256, 1024], ['mekanism:dust_lithium', 256, 1024]

    // 托盘/包装流体属于「联合基地指定回收物资」，由统一稀有度池按需求发放
    // （见 00_udsd_pallet_reward_pool.js），不进入本求援表。
];

const ENDGAME_BOUNTY_LIST = [
    ['spore:hivetumor', 2, 2],
    ['spore:leviathan', 2, 4],
    ['spore:stahl', 2, 4],
    ['spore:kraken', 2, 4],
    ['spore:hohlfresser', 2, 4],
    ['spore:gazenbreacher', 2, 4],
    ['spore:sieger', 2, 4],
    ['spore:hindenburg', 4, 8],
    ['spore:verfall', 4, 8],
    ['spore:howitzer', 4, 8],
    ['spore:hollen', 4, 8],
    ['spore:brot', 6, 12],
    ['spore:ogre', 6, 12],
    ['spore:hevoker', 6, 12]
];

// 第1阶段击杀任务的“灾厄生物”硬性目标池。
// 首个任务必定从这里至少抽取1种，避免开局只要求清理普通高危单位。
// Hivetumor 属于核心组织目标，不计入灾厄池。
const ENDGAME_CALAMITY_BOUNTY_IDS = [
    'spore:leviathan',
    'spore:stahl',
    'spore:kraken',
    'spore:hohlfresser',
    'spore:gazenbreacher',
    'spore:sieger',
    'spore:hindenburg',
    'spore:verfall',
    'spore:howitzer'
];

const ENDGAME_DESTRUCT_BLOCKS = [
    'spore:hive_spawn',
    'spore:outpost_watcher',
    'minecraft:respawn_anchor',
    'spore:organite',
    'spore:overgrown_spawner'
];

// 普通增援先独立判定灾厄，避免精简普通池后改变原有灾厄占比。
// 24 / 466 是旧表中九类灾厄条目的总权重占比。
const ENDGAME_CALAMITY_SPAWN_CHANCE = 24 / 466;
const ENDGAME_CALAMITY_ENEMIES = [
    ['spore:stahl', 1, 1, 1],
    ['spore:kraken', 1, 1, 1],
    ['spore:hohlfresser', 1, 1, 1],
    ['spore:leviathan', 1, 1, 2], ['spore:leviathan', 2, 2, 1],
    ['spore:gazenbreacher', 1, 1, 2], ['spore:gazenbreacher', 2, 2, 1],
    ['spore:sieger', 1, 1, 3], ['spore:sieger', 2, 2, 2], ['spore:sieger', 4, 4, 1],
    ['spore:hindenburg', 1, 1, 2], ['spore:hindenburg', 2, 2, 1],
    ['spore:verfall', 1, 1, 2], ['spore:verfall', 2, 2, 1],
    ['spore:howitzer', 1, 1, 2], ['spore:howitzer', 2, 2, 1]
];

// [实体ID, 最小组数, 最大组数, 权重]
// 普通机制体 4~8；炮兵体 3~6；超进化体和大型单位固定 3。
const ENDGAME_COMBAT_ENEMIES = [
    ['spore:protector', 4, 8, 8],
    ['spore:howler', 4, 8, 6],
    ['spore:volatile', 4, 8, 6],
    ['spore:inebriater', 4, 8, 6],
    ['spore:mephitic', 4, 8, 6],

    ['spore:spitter', 3, 6, 8],
    ['spore:nuclea', 3, 6, 8],
    ['spore:scavenger', 3, 6, 7],
    ['spore:conductor', 3, 6, 7],
    ['spore:biobloob', 3, 6, 7],
    ['spore:braiomil', 3, 6, 5],
    ['spore:gorgon', 3, 6, 5],

    ['spore:hevoker', 3, 3, 4],
    ['spore:vanguard', 3, 3, 4],
    ['spore:wendigo', 3, 3, 4],
    ['spore:hvindicator', 3, 3, 4],
    ['spore:brot', 3, 3, 4],
    ['spore:grober', 3, 3, 4]
];

const ENDGAME_AMBIENT_INFECTED = [
    'spore:inf_human',
    'spore:inf_husk',
    'spore:inf_villager',
    'spore:inf_wanderer',
    'spore:inf_pillager',
    'spore:inf_vindicator',
    'spore:inf_witch',
    'spore:inf_evoker'
];

const ENDGAME_ORGANOID_SPAWN_BLOCKLIST = [
    'spore:mound',
    'spore:scent',
    'spore:vigil',
    'spore:umarmed',
    'spore:usurper',
    'spore:braurei',
    'spore:gastgaber',
    'spore:verva',
    'spore:delusioner',
    'spore:reconstructor',
    'spore:hivetumor',
    'spore:proto'
];

const PHASE_DURATION_TICKS = 18000; 
const MAX_FAILS = 3;

// 终局之战的联合心智使用独立属性，不改变普通心智的基础配置。
function configureEndgameMind(mind) {
    let maxHealth = mind.getAttribute('minecraft:generic.max_health');
    let armor = mind.getAttribute('minecraft:generic.armor');
    if (maxHealth) maxHealth.setBaseValue(19200.0);
    if (armor) armor.setBaseValue(100.0);
    mind.setHealth(19200.0);
}

// 普通增援每60秒按波次预算刷新，不设置全场软上限。
// 特殊事件、氛围感染者和任务保障目标使用各自独立的生成逻辑。
const NORMAL_REINFORCEMENT_INTERVAL = 1200; // 60秒
const ENDGAME_AMBIENT_INTERVAL = 200; // 10秒

// ==========================================
//           2. 绝对防御级辅助函数
// ==========================================

function getSafeInt(val) {
    if (val === null || val === undefined) return 0;
    if (typeof val === 'number') return Math.floor(val);
    if (typeof val.getAsInt === 'function') return val.getAsInt();
    if (typeof val.intValue === 'function') return val.intValue();
    let str = String(val).replace(/[^0-9\.-]/g, '');
    let n = parseInt(str);
    return isNaN(n) ? 0 : n;
}


// 终局之战自身的 100% 生成压制只由 endgame.active 决定。
// 这里的全服袭击冷却仅用于阻止正式袭击与终局互相叠加，并与 hit.js V2 使用同一 gameTime 时间轴。
function endgameSetGlobalRaidCooldown(server, durationTicks) {
    if (!server || !server.persistentData) return;
    let duration = Number(durationTicks || 0);
    if (!isFinite(duration) || duration < 0) duration = 0;

    let nowGameTime = Number(server.tickCount || 0);
    try {
        let overworld = server.getLevel('minecraft:overworld');
        let t = Number(overworld.time);
        if (isFinite(t)) nowGameTime = t;
    } catch (e) {}

    let nowTick = Number(server.tickCount || 0);
    if (!isFinite(nowTick) || nowTick < 0) nowTick = 0;

    server.persistentData.udsdGlobalRaidCooldownV2Migrated = true;
    server.persistentData.globalRaidCooldownUntilGameTime = duration > 0 ? nowGameTime + duration : 0;
    // 旧字段只保留为当前服务器运行时间轴上的兼容镜像。
    server.persistentData.globalRaidCooldown = nowTick + duration;
}

// 终局正式启动后，所有在线玩家威胁持续归零；结束时不恢复旧值。
function endgameLockPlayerThreat(server, player, data) {
    if (server && player && data && data.active) player.persistentData.udsdThreat = 0;
}
function endgameLockAllOnlineThreat(server, data) {
    if (!server || !data || !data.active) return;
    server.players.forEach(player => endgameLockPlayerThreat(server, player, data));
}
function endgameReleaseAllOnlineThreat(server, retryOnly, failed) {
    let state = server.persistentData, retry = state.getCompound('udsdEndgameThreatRetry');
    if (retryOnly && !(Number(state.udsdEndgameThreatCooldownUntilGameTime) > global.udsdThreatNow(server))) {
        state.remove('udsdEndgameThreatRetry');
        return;
    }
    server.players.forEach(player => {
        let id = String(player.uuid);
        if (retryOnly && !retry.contains(id)) return;
        try {
            player.persistentData.udsdThreat = 0;
            retry.remove(id);
        } catch (error) {
            retry.putBoolean(id, true);
            failed.push('threat:' + id);
            console.error('[终局] 玩家威胁重置失败 ' + id + ' ' + error);
        }
    });
    if (retry.isEmpty()) state.remove('udsdEndgameThreatRetry');
    else state.put('udsdEndgameThreatRetry', retry);
}
function getSurfaceY(level, x, z) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    let maxY = level.getMaxBuildHeight();
    let minY = level.getMinBuildHeight();
    
    let cleanX = getSafeInt(x);
    let cleanZ = getSafeInt(z);
    
    for (let y = Math.min(maxY, 319); y > minY; y--) {
        let block = level.getBlock(new BlockPos(cleanX, y, cleanZ));
        if (block.id !== 'minecraft:air' && block.id !== 'minecraft:void_air' && block.id !== 'minecraft:cave_air') {
            return y + 1;
        }
    }
    return 64; 
}

function playEndgameSound(server, sound, pitch) {
    server.runCommandSilent(`execute as @a run playsound ${sound} master @s ~ ~ ~ 1.0 ${pitch}`);
}

function getRandomHollowSquarePos(centerX, centerZ, minRad, maxRad) {
    let cx = getSafeInt(centerX);
    let cz = getSafeInt(centerZ);
    let range = maxRad - minRad;
    let isHorizontal = Math.random() < 0.5;
    let sign1 = Math.random() < 0.5 ? 1 : -1;
    let sign2 = Math.random() < 0.5 ? 1 : -1;
    
    let x, z;
    if (isHorizontal) {
        x = cx + sign1 * (minRad + Math.random() * range);
        z = cz + sign2 * (Math.random() * maxRad);
    } else {
        z = cz + sign1 * (minRad + Math.random() * range);
        x = cx + sign2 * (Math.random() * maxRad);
    }
    return { x: Math.floor(x), z: Math.floor(z) };
}


// ==========================================
// 普通增援/任务保障辅助函数
// ==========================================

function getAliveEndgameMinds(level, data) {
    let aliveMinds = [];
    if (!data.mindsUUIDs) return aliveMinds;

    data.mindsUUIDs.forEach(mindUUID => {
        let mind = level.getEntity(mindUUID.toString());
        if (mind && mind.isAlive()) {
            aliveMinds.push(mind);
        }
    });
    return aliveMinds;
}

function performEndgameMaintenance(level, centerX, centerZ) {
    let cx = getSafeInt(centerX);
    let cz = getSafeInt(centerZ);

    /*
     * [2026-08-29 掉落物事故修复]
     * 旧逻辑每 10 秒 level.getEntities() 全世界遍历，并且会把战场 160 格外
     * 的所有 minecraft:item 全部 discard。只要 endgame.active 因回档/异常状态
     * 残留为 true，就会表现为“全服任何地方挖矿/Q 丢物都消失”。
     *
     * 新逻辑：
     * 1. 永远不处理普通 ItemEntity，战利品由独立扫地机器人按既有周期管理；
     * 2. 不再全世界扫描，只检查终局中心 160 格内；
     * 3. 这里只清理外围 64~160 格的 spore:corpse_piece，避免尸块堆积。
     */
    let AABB = Java.loadClass('net.minecraft.world.phys.AABB');
    let battleBox = new AABB(cx - 160, -64, cz - 160, cx + 161, 321, cz + 161);
    let entities = level.getEntitiesWithin(battleBox);

    entities.forEach(e => {
        let typeStr = e.type.toString();
        if (typeStr !== 'spore:corpse_piece') return;

        let dx = Math.abs(e.x - cx);
        let dz = Math.abs(e.z - cz);
        if (dx > 64 || dz > 64) {
            e.discard();
        }
    });
}

function pickWeightedEndgameEnemyFrom(pool, remainingBudget) {
    let eligible = pool.filter(entry => getSafeInt(entry[1]) <= remainingBudget);
    if (eligible.length <= 0) return null;

    let totalWeight = 0;
    for (let i = 0; i < eligible.length; i++) {
        totalWeight += getSafeInt(eligible[i][3]);
    }

    let randomNum = Math.floor(Math.random() * totalWeight);
    let currentWeight = 0;

    for (let i = 0; i < eligible.length; i++) {
        currentWeight += getSafeInt(eligible[i][3]);
        if (randomNum < currentWeight) {
            return eligible[i];
        }
    }

    return eligible[0];
}

function pickWeightedEndgameEnemy(remainingBudget) {
    let pool = Math.random() < ENDGAME_CALAMITY_SPAWN_CHANCE
        ? ENDGAME_CALAMITY_ENEMIES
        : ENDGAME_COMBAT_ENEMIES;
    let entry = pickWeightedEndgameEnemyFrom(pool, remainingBudget);
    if (!entry && pool === ENDGAME_CALAMITY_ENEMIES) {
        entry = pickWeightedEndgameEnemyFrom(ENDGAME_COMBAT_ENEMIES, remainingBudget);
    }
    return entry;
}

function getNormalReinforcementBudget(data) {
    let phase = Math.max(1, getSafeInt(data.phase));
    if (phase <= 4) return 8;
    if (phase <= 8) return 10;
    if (phase <= 12) return 12;
    return 14;
}

function spawnNormalEndgameReinforcement(server, level, data) {
    if (!data || !data.active || data.intermission) return 0;

    let cx = getSafeInt(data.centerX);
    let cz = getSafeInt(data.centerZ);
    let aliveMinds = getAliveEndgameMinds(level, data);

    let remainingBudget = getNormalReinforcementBudget(data);
    let spawnedTotal = 0;
    let safety = 0;

    while (remainingBudget > 0 && safety < 100) {
        safety++;

        let entry = pickWeightedEndgameEnemy(remainingBudget);
        if (!entry) break;
        let mobId = entry[0];
        let minGroup = getSafeInt(entry[1]);
        let maxGroup = Math.min(getSafeInt(entry[2]), remainingBudget);
        let groupSize = minGroup + Math.floor(Math.random() * (maxGroup - minGroup + 1));

        // 每个怪群只决定一次来源：
        // 有联合心智时，60% 从随机存活心智附近出现；否则从80~96格外围进入。
        let useMindSource = aliveMinds.length > 0 && Math.random() < 0.60;
        let sourceMind = null;
        let outerBase = null;

        if (useMindSource) {
            sourceMind = aliveMinds[Math.floor(Math.random() * aliveMinds.length)];
        } else {
            outerBase = getRandomHollowSquarePos(cx, cz, 80, 96);
        }

        let spawnedThisGroup = 0;

        for (let i = 0; i < groupSize; i++) {
            let sx;
            let sz;

            if (sourceMind) {
                sx = sourceMind.x + (Math.random() * 20 - 10);
                sz = sourceMind.z + (Math.random() * 20 - 10);
            } else {
                sx = outerBase.x + (Math.random() * 8 - 4);
                sz = outerBase.z + (Math.random() * 8 - 4);
            }

            let sy = getSurfaceY(level, sx, sz);
            let mob = level.createEntity(mobId);

            if (mob) {
                mob.setPosition(sx, sy, sz);
                mob.persistentData.udsdEndgameBattle = String(data.a1UUID);
                mob.spawn();
                spawnedThisGroup++;
                spawnedTotal++;
                remainingBudget--;

                if (remainingBudget <= 0) break;
            }
        }

        // 防止某个失效实体ID导致循环卡死。
        if (spawnedThisGroup <= 0) {
            remainingBudget--;
        }

    }

    return spawnedTotal;
}

function spawnEndgameAmbientInfected(server, level, data) {
    if (!data || !data.active || data.intermission) return 0;

    let cx = getSafeInt(data.centerX);
    let cz = getSafeInt(data.centerZ);
    let groupSize = 6 + Math.floor(Math.random() * 7);
    let base = getRandomHollowSquarePos(cx, cz, 48, 80);
    let spawned = 0;

    for (let i = 0; i < groupSize; i++) {
        let mobId = ENDGAME_AMBIENT_INFECTED[
            Math.floor(Math.random() * ENDGAME_AMBIENT_INFECTED.length)
        ];
        let sx = base.x + (Math.random() * 10 - 5);
        let sz = base.z + (Math.random() * 10 - 5);
        let sy = getSurfaceY(level, sx, sz);
        let mob = level.createEntity(mobId);
        if (!mob) continue;

        mob.setPosition(sx, sy, sz);
        mob.mergeNbt({ NoAI: 1 });
        mob.persistentData.udsdEndgameAmbient = true;
        mob.persistentData.udsdEndgameBattle = String(data.a1UUID);
        mob.spawn();
        spawned++;

        let lifetime = 300 + Math.floor(Math.random() * 1201);
        server.scheduleInTicks(lifetime, () => {
            try {
                if (mob && mob.isAlive() && mob.persistentData.udsdEndgameAmbient) {
                    mob.discard();
                }
            } catch (ignored) {}
        });
    }

    return spawned;
}

function hasAliveTaskTarget(level, data, mobId) {
    let cx = getSafeInt(data.centerX);
    let cz = getSafeInt(data.centerZ);
    let found = false;

    level.getEntities().forEach(e => {
        if (found) return;
        if (!e.isAlive()) return;
        if (e.type.toString() !== mobId) return;

        let dx = Math.abs(e.x - cx);
        let dz = Math.abs(e.z - cz);
        if (dx <= 160 && dz <= 160) {
            found = true;
        }
    });

    return found;
}

function ensureKillTaskTargets(server, level, data) {
    if (!data.task || !data.task.active || data.task.type !== 1 || data.task.completed) return;

    let cx = getSafeInt(data.centerX);
    let cz = getSafeInt(data.centerZ);

    for (let mobId in data.task.targets) {
        let tInfo = data.task.targets[mobId];
        if (!tInfo || tInfo.current >= tInfo.target) continue;

        // 只保证“至少有1只目标可杀”。
        // 如果场上已有该目标，绝不继续叠加任务怪。
        if (hasAliveTaskTarget(level, data, mobId)) continue;

        let pos = getRandomHollowSquarePos(cx, cz, 24, 48);
        let spawnY = getSurfaceY(level, pos.x, pos.z);
        let mob = level.createEntity(mobId);

        if (mob) {
            mob.setPosition(pos.x + 0.5, spawnY, pos.z + 0.5);
            mob.potionEffects.add('minecraft:glowing', 1200, 0, false, false);
            mob.persistentData.udsdEndgameBattle = String(data.a1UUID);
            mob.spawn();
        }
    }
}

function checkA1Status(server, level, data) {
    let a1 = level.getEntity(data.a1UUID);
    if (a1) {
        if (!a1.isAlive()) {
            failEndgame(server, "指挥中枢 (A1) 阵亡！防线崩溃！");
            return false;
        }
    } else {
        let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
        let cx = getSafeInt(data.centerX);
        let cy = getSafeInt(data.centerY);
        let cz = getSafeInt(data.centerZ);
        
        let isChunkLoaded = level.isLoaded(new BlockPos(cx, cy, cz));
        
        if (isChunkLoaded) {
            failEndgame(server, "指挥中枢 (A1) 失去生命体征（可能已被感染突变或被虚空抹除）！", false, true);
            return false;
        } else {
            if (server.tickCount % 200 === 0) { 
                server.tell(Text.yellow("【系统警告】 指挥中枢 (A1) 所在区域丢失信号连接（区块未加载），请尽快返回防线中心！"));
            }
        }
    }
    return true;
}

// 指挥中枢受击时，只向终局 owner 与当前位于终局战区内的玩家发送聊天警报。
// 冷却写在本场终局数据中，避免高频伤害刷屏。
function notifyEndgameCommandCenterHurt(server, data) {
    if (!server || !data || !data.active) return;
    let now = Number(server.tickCount || 0);
    try {
        let overworldTime = Number(server.getLevel('minecraft:overworld').time);
        if (isFinite(overworldTime)) now = overworldTime;
    } catch (e) {}
    let cooldownUntil = Number(data.a1HurtAlertCooldownUntilGameTime || 0);
    if (isFinite(cooldownUntil) && now < cooldownUntil) return;
    data.a1HurtAlertCooldownUntilGameTime = now + 200;

    let cx = getSafeInt(data.centerX);
    let cz = getSafeInt(data.centerZ);
    let ownerUuid = String(data.ownerUuid || '');
    server.players.forEach(player => {
        let isOwner = String(player.uuid) === ownerUuid;
        let inBattlefield = false;
        try {
            inBattlefield = player.getLevel().dimension.toString() === 'minecraft:overworld' &&
                Math.abs(Number(player.x) - cx) <= 160 &&
                Math.abs(Number(player.z) - cz) <= 160;
        } catch (e) {}
        if (isOwner || inBattlefield) player.tell(Text.red('指挥中心遭到攻击！'));
    });
}

// ==========================================
//           3. 核心机制与任务发布
// ==========================================

function endgameFindOnlinePlayerByUuid(server, uuid) {
    if (!server || !uuid) return null;
    let result = null;
    server.players.forEach(player => {
        if (!result && String(player.uuid) === String(uuid)) result = player;
    });
    return result;
}

function endgameStartAirstrike(server, data) {
    if (!server || !data || !data.active) return;

    const totalProjectiles = 128;
    const aerialBombs = 8;
    const shellPool = [
        'superbwarfare:small_cannon_shell',
        'superbwarfare:mortar_shell',
        'createbigcannons:ap_shell',
        'createbigcannons:he_shell',
        'createbigcannons:shrapnel_shell',
        'createbigcannons:mortar_stone'
    ];

    let strikeLevel = server.getLevel('minecraft:overworld');
    if (strikeLevel && global.udsdSpawnGroberProjectiles) {
        global.udsdSpawnGroberProjectiles(
            strikeLevel,
            Number(data.centerX),
            Number(data.centerY) + 64,
            Number(data.centerZ),
            24,
            'endgame_airstrike'
        );
    }

    // 卓越前线的小口径 AP/HE 弹药物品共用 small_cannon_shell 飞行实体。
    // 在 128 个序号中随机选出 8 个航弹位置，保证数量精确且穿插出现。
    let bombSlots = {};
    let selectedBombs = 0;
    while (selectedBombs < aerialBombs) {
        let slot = Math.floor(Math.random() * totalProjectiles);
        let key = String(slot);
        if (!bombSlots[key]) {
            bombSlots[key] = true;
            selectedBombs++;
        }
    }

    let centerId = String(data.a1UUID);
    let currentDelay = 0;
    for (let i = 0; i < totalProjectiles; i++) {
        currentDelay += Math.floor(Math.random() * 5) + 2;
        let shotIndex = i;
        let dropDelay = currentDelay;
        let isBomb = Boolean(bombSlots[String(i)]);
        let entityId = isBomb
            ? 'superbwarfare:mk_82'
            : shellPool[Math.floor(Math.random() * shellPool.length)];

        server.scheduleInTicks(dropDelay, () => {
            let liveData = server.persistentData.endgame;
            if (!liveData || !liveData.active) return;
            if (String(liveData.a1UUID) !== centerId) return;

            // 偶数发追踪启动者当前位置，奇数发轰炸启动时锁定的定居点。
            // 启动者离线或离开主世界时，全部自动回落到定居点目标。
            let targetX = Number(liveData.centerX);
            let targetY = Number(liveData.centerY);
            let targetZ = Number(liveData.centerZ);
            if (shotIndex % 2 === 0) {
                let owner = endgameFindOnlinePlayerByUuid(server, liveData.ownerUuid);
                if (owner && owner.isAlive() && String(owner.level.dimension) === 'minecraft:overworld') {
                    targetX = Number(owner.x);
                    targetY = Number(owner.y);
                    targetZ = Number(owner.z);
                }
            }

            let strikeX = targetX + Math.floor(Math.random() * 49) - 24 + 0.5;
            let strikeY = targetY + 64;
            let strikeZ = targetZ + Math.floor(Math.random() * 49) - 24 + 0.5;
            let motionY = isBomb ? -3.2 : -4.0;
            server.runCommandSilent(`/execute in minecraft:overworld run summon ${entityId} ${strikeX} ${strikeY} ${strikeZ} {Motion:[0.0,${motionY},0.0]}`);
        });
    }
}

function endgameSchedulePhaseAction(server, phase, delayTicks, action) {
    let centerId = String(server.persistentData.endgame.a1UUID);
    server.scheduleInTicks(delayTicks, () => {
        let liveData = server.persistentData.endgame;
        if (!liveData || !liveData.active || liveData.intermission) return;
        if (String(liveData.a1UUID) !== centerId) return;
        if (getSafeInt(liveData.phase) !== getSafeInt(phase)) return;
        action(liveData);
    });
}

function endgameSpawnConfiguredBomb(level, entityId, x, y, z, motionY, directDamage, explosionDamage, radius) {
    let bomb = level.createEntity(entityId);
    if (!bomb) return false;

    bomb.setPosition(x, y, z);
    try {
        bomb.setDamageValue(directDamage);
        bomb.setExplosionDamageValue(explosionDamage);
        bomb.setExplosionRadiusValue(radius);
    } catch (e) {
        console.warn('[UDSD][EndgameSupport] 航弹伤害配置失败: ' + entityId + ': ' + e);
    }
    bomb.setMotion(0, motionY, 0);
    bomb.spawn();
    return true;
}

function endgameRunCoalitionSupport(server, level, data) {
    let minds = getAliveEndgameMinds(level, data);
    data.coalitionSupportPending = false;
    data.coalitionSupportUsed = true;

    // 计时结束时没有在场心智，本波支援直接放弃。
    if (minds.length <= 0) return;

    let target = minds[Math.floor(Math.random() * minds.length)];
    let targetX = Number(target.x);
    let targetY = Number(target.y);
    let targetZ = Number(target.z);
    let phase = getSafeInt(data.phase);
    let supportType = Math.floor(Math.random() * 3);
    let directions = [
        { x: 1, z: 0, name: '东' },
        { x: -1, z: 0, name: '西' },
        { x: 0, z: 1, name: '南' },
        { x: 0, z: -1, name: '北' }
    ];

    if (supportType === 0) {
        server.tell(Text.gold(
            `【联合基地支援】俯冲轰炸机已锁定联合心智 [X:${Math.floor(targetX)}, Z:${Math.floor(targetZ)}]，航弹投放！`
        ).bold());
        let strikeX = targetX + Math.floor(Math.random() * 17) - 8;
        let strikeZ = targetZ + Math.floor(Math.random() * 17) - 8;
        endgameSpawnConfiguredBomb(
            level, 'superbwarfare:mk_82',
            strikeX, targetY + 48, strikeZ,
            -4.0, 100, 800, 6
        );
        return;
    }

    let direction = directions[Math.floor(Math.random() * directions.length)];
    let spreadX = direction.z !== 0 ? 1 : 0;
    let spreadZ = direction.x !== 0 ? 1 : 0;

    if (supportType === 1) {
        server.tell(Text.gold(
            `【联合基地支援】攻击机将从目标心智向${direction.name}侧延伸扫射，全体注意落弹！`
        ).bold());

        let flareX = targetX + direction.x * 16;
        let flareZ = targetZ + direction.z * 16;
        server.runCommandSilent(
            `execute in minecraft:overworld run summon superbwarfare:flare_decoy ${flareX} ${targetY + 20} ${flareZ} {Motion:[0.0,-0.2,0.0]}`
        );

        for (let i = 0; i < 32; i++) {
            let delay = 20 + i * 3;
            let forward = 16 + i * 2 + Math.floor(Math.random() * 7) - 3;
            let lateral = Math.floor(Math.random() * 11) - 5;
            let shotX = targetX + direction.x * forward + spreadX * lateral;
            let shotZ = targetZ + direction.z * forward + spreadZ * lateral;

            endgameSchedulePhaseAction(server, phase, delay, () => {
                let shell = level.createEntity('superbwarfare:small_cannon_shell');
                if (!shell) return;
                shell.setPosition(shotX, targetY + 40, shotZ);
                shell.setMotion(0, -4.0, 0);
                shell.spawn();
            });
            endgameSchedulePhaseAction(server, phase, delay + 1, () => {
                let shell = level.createEntity('superbwarfare:small_cannon_shell');
                if (!shell) return;
                shell.setPosition(shotX, targetY + 40, shotZ);
                shell.setMotion(0, -4.0, 0);
                shell.spawn();
            });
        }
        return;
    }

    server.tell(Text.gold(
        `【联合基地支援】水平轰炸机将从目标心智向${direction.name}侧展开轰炸，全体注意落弹！`
    ).bold());

    let flareX = targetX + direction.x * 32;
    let flareZ = targetZ + direction.z * 32;
    server.runCommandSilent(
        `execute in minecraft:overworld run summon superbwarfare:flare_decoy ${flareX} ${targetY + 20} ${flareZ} {Motion:[0.0,-0.2,0.0]}`
    );

    for (let i = 0; i < 5; i++) {
        let delay = 30 + i * 15;
        let forward = 32 + i * 16 + Math.floor(Math.random() * 9) - 4;
        let lateral = Math.floor(Math.random() * 17) - 8;
        let bombX = targetX + direction.x * forward + spreadX * lateral;
        let bombZ = targetZ + direction.z * forward + spreadZ * lateral;

        endgameSchedulePhaseAction(server, phase, delay, () => {
            endgameSpawnConfiguredBomb(
                level, 'superbwarfare:sc_50',
                bombX, targetY + 40, bombZ,
                -3.0, 10, 200, 3
            );
        });
        endgameSchedulePhaseAction(server, phase, delay + 1, () => {
            endgameSpawnConfiguredBomb(
                level, 'superbwarfare:sc_50',
                bombX, targetY + 40, bombZ,
                -3.0, 10, 200, 3
            );
        });
    }
}

function endgameStartGroberAirdrop(server, level, data) {
    let phase = getSafeInt(data.phase);
    let cx = getSafeInt(data.centerX);
    let cz = getSafeInt(data.centerZ);

    for (let group = 0; group < 4; group++) {
        let delay = group * 20;
        let base = getRandomHollowSquarePos(cx, cz, 24, 48);

        endgameSchedulePhaseAction(server, phase, delay, () => {
            let groundY = getSurfaceY(level, base.x, base.z);
            let smoke = level.createEntity('superbwarfare:m18_smoke_grenade');
            if (smoke) {
                smoke.setPosition(base.x + 0.5, groundY + 20, base.z + 0.5);
                smoke.setMotion(0, -1.0, 0);
                smoke.spawn();
            }

            for (let i = 0; i < 3; i++) {
                let grober = level.createEntity('spore:grober');
                if (!grober) continue;
                grober.setPosition(
                    base.x + (Math.random() * 10 - 5),
                    groundY + 40 + Math.floor(Math.random() * 17),
                    base.z + (Math.random() * 10 - 5)
                );
                grober.potionEffects.add('minecraft:slow_falling', 80, 0, false, false);
                grober.persistentData.udsdEndgameBattle = String(data.a1UUID);
                grober.spawn();
            }
        });
    }
}

function startNextPhase(server) {
    let data = server.persistentData.endgame;
    let level = server.getLevel('minecraft:overworld');
    
    let cx = getSafeInt(data.centerX);
    let cy = getSafeInt(data.centerY);
    let cz = getSafeInt(data.centerZ);

    data.phase++;
    data.phaseTimer = 0;
    data.task = { active: false };

    // 每次波次启动（包括失败后的同波重试）都将主世界天气切换为雷暴。
    server.runCommandSilent('weather thunder');

    data.coalitionSupportPending = false;
    data.coalitionSupportUsed = false;
    if (data.phase <= 16 && getSafeInt(data.coalitionSupportResolvedPhase) < data.phase) {
        data.coalitionSupportResolvedPhase = data.phase;
        if (Math.random() < 0.50) {
            data.coalitionSupportPending = true;
            data.coalitionSupportTimer = 300 + Math.floor(Math.random() * 601);
        }
    }

    // ==========================================
    // 特殊事件
    // ==========================================
    if (data.phase > 0 && data.phase % 2 === 0 && Math.random() < 0.66) {
        let eventType = Math.floor(Math.random() * 5); 
        
        server.tell(Text.green(`[后台监控] 已触发特殊事件 ${eventType}`));
        
        if (eventType === 0) {
            server.tell(Text.darkPurple("【心智侵扰】就连你脚下的土地也背叛了你……").bold());
            playEndgameSound(server, 'minecraft:entity.warden.emerge', 1.0);
            for (let i = 0; i < 3; i++) {
                let pos = getRandomHollowSquarePos(cx, cz, 64, 80);
                let mob = level.createEntity('spore:hohlfresser');
                if (mob) {
                    mob.setPosition(pos.x + 0.5, -48, pos.z + 0.5); 
                    mob.potionEffects.add('minecraft:glowing', 999999, 0, false, false); 
                    mob.potionEffects.add('minecraft:resistance', 999999, 1, false, false); 
                    mob.persistentData.udsdEndgameBattle = String(data.a1UUID);
                    mob.spawn();
                }
            }
        } else if (eventType === 1) {
            server.tell(Text.darkPurple("【心智侵扰】现在天空从属于我……").bold());
            playEndgameSound(server, 'minecraft:entity.ender_dragon.flap', 0.5);

            // 新版空中灾厄：保持总数4只，不额外放大事件怪量。
            // 2只 Hindenburg + 2只 Verfall。
            let skyCalamities = [
                'spore:hindenburg',
                'spore:hindenburg',
                'spore:verfall',
                'spore:verfall'
            ];

            skyCalamities.forEach(mobId => {
                let pos = getRandomHollowSquarePos(cx, cz, 48, 80);
                let mob = level.createEntity(mobId);
                if (mob) {
                    let ry = 128 + Math.random() * 32; 
                    mob.setPosition(pos.x + 0.5, ry, pos.z + 0.5);
                    mob.potionEffects.add('minecraft:glowing', 999999, 0, false, false); 
                    mob.persistentData.udsdEndgameBattle = String(data.a1UUID);
                    mob.spawn();
                }
            });
            if (global.udsdSpawnGroberProjectiles) {
                global.udsdSpawnGroberProjectiles(
                    level, cx, 144, cz, 40, 'endgame_sky_calamity'
                );
            }
        } else if (eventType === 2) {
            server.tell(Text.darkPurple("【心智侵扰】你的炮弹总有尽时，而我的菌群无穷无尽……").bold());
            playEndgameSound(server, 'minecraft:entity.phantom.swoop', 1.0);
            endgameStartGroberAirdrop(server, level, data);
        } else if (eventType === 3) {
            server.tell(Text.darkPurple("【心智侵扰】接受洗礼吧……").bold());
            playEndgameSound(server, 'minecraft:entity.wither.shoot', 1.0);
            
            let tbgRatio = 0.20;
            let centerId = String(data.a1UUID);
            let currentTime = 0;
            
            while (currentTime <= 3600) {
                let intervalTicks = Math.floor(Math.random() * 201) + 100; 
                currentTime += intervalTicks;
                
                if (currentTime <= 3600) {
                    let dropTime = currentTime;
                    let waveShots = Math.floor(Math.random() * 4) + 1;
                    
                    server.scheduleInTicks(dropTime, () => {
                        let live = server.persistentData.endgame;
                        if (!live || !live.active || String(live.a1UUID) !== centerId) return;
                        
                        for (let i = 0; i < waveShots; i++) {
                            let pos = getRandomHollowSquarePos(cx, cz, 12, 48);
                            let dropY = Math.min(310, cy + 60); 
                            let isTbg = Math.random() < tbgRatio;
                            let entityId = isTbg ? 'superbwarfare:rpg_rocket_tbg' : 'superbwarfare:mortar_shell';
                            let motionY = isTbg ? '-3.5' : '-2.5';
                            
                            if (isTbg) {
                                server.runCommandSilent(`execute in minecraft:overworld positioned ${pos.x} ${cy} ${pos.z} run playsound minecraft:entity.ghast.warn master @a[distance=..64] ~ ~ ~ 1.0 0.5`);
                            }
                            server.runCommandSilent(`/execute in minecraft:overworld run summon ${entityId} ${pos.x + 0.5} ${dropY} ${pos.z + 0.5} {Motion:[0.0, ${motionY}, 0.0]}`);
                        }
                    });
                }
            }
        } else if (eventType === 4) {
            server.tell(Text.darkPurple("【心智侵扰】我已掌控你曾掌控的力量！").bold());
            server.tell(Text.red("【空袭警报】敌方炮火正在锁定启动者与定居点，立刻寻找掩体！").bold());
            playEndgameSound(server, 'minecraft:entity.ender_dragon.growl', 0.8);
            endgameStartAirstrike(server, data);
        }
    }

    if (data.phase > 1) {
        let aliveMinds = [];
        if (data.mindsUUIDs) {
            data.mindsUUIDs.forEach(id => {
                let e = level.getEntity(id.toString());
                if (e && e.isAlive()) aliveMinds.push(id.toString());
            });
        }

        if (aliveMinds.length < 4) {
            server.tell(Text.darkPurple(`【真菌共鸣】 敌军察觉到防御薄弱，2 个新的联合心智降临到了前线！`).bold());
            for (let i = 0; i < 2; i++) {
                let spawnPos = getRandomHollowSquarePos(cx, cz, 96, 128);
                let my = getSurfaceY(level, spawnPos.x, spawnPos.z);
                let mind = level.createEntity('spore:proto');
                if (mind) {
                    mind.setPosition(spawnPos.x + 0.5, my + 1, spawnPos.z + 0.5);
                    mind.setCustomName(Text.darkPurple("【联合心智】"));
                    mind.setCustomNameVisible(true);
                    mind.potionEffects.add('minecraft:resistance', 999999, 2, false, true); 
                    mind.persistentData.udsdEndgameBattle = String(data.a1UUID);
                    mind.spawn();
                    configureEndgameMind(mind);
                    
                    aliveMinds.push(mind.uuid.toString()); 
                    level.spawnParticles('minecraft:explosion', false, spawnPos.x, my + 1, spawnPos.z, 0, 0, 0, 15, 1);
                }
            }
        }
        data.mindsUUIDs = aliveMinds; 
    }

    server.tell(Text.darkRed(`【警告】 终局之战 - 阶段 ${data.phase} 开启！前线的防守压力急剧上升！`).bold());
    playEndgameSound(server, 'minecraft:entity.ender_dragon.growl', 1.0);

    // ==========================================
    // 阶段任务
    // ==========================================
    // 第1阶段固定为击杀任务；第2阶段起恢复原有三类任务随机。
    let taskType = data.phase === 1 ? 1 : Math.floor(Math.random() * 3); 
    
    server.tell(Text.green(`[后台监控] 已触发阶段任务 ${taskType}`));
    
    data.task.active = true;
    data.task.type = taskType;
    data.task.completed = false;

    if (taskType === 0) {
        // 清单共 3~9 项候选，其中 1 项固定来自"联合基地指定回收物资"池（托盘/包装流体，
        // 全档位 8~256 个，直接写进清单而不是替换已有项）；玩家只需提交其中 1~4 项，
        // 且需求项 ≤ 清单项-1（清单里至少留一项可以不交）。
        let pickCount = Math.floor(Math.random() * 7) + 3; // 3~9 个候选项
        let reqSubmit = Math.floor(Math.random() * 3) + 2; // 2~4 项
        reqSubmit = Math.max(1, Math.min(reqSubmit, pickCount - 1));

        let pool = ENDGAME_SUPPLY_LIST.slice(); 
        let reqs = [];
        let lines = [];

        // 回收物资需求：直接进清单，占候选位之一。
        if (typeof global.udsdRollRecyclableReward === 'function') {
            let recyclableDemand = global.udsdRollRecyclableReward(['common', 'medium', 'rare'], 8, 256);
            if (recyclableDemand) {
                reqs.push({ id: recyclableDemand.id, target: recyclableDemand.Count, current: 0 });
                lines.push([recyclableDemand.id, recyclableDemand.Count]);
                pickCount = Math.max(1, pickCount - 1);
            }
        }

        for (let i = 0; i < pickCount; i++) {
            if (pool.length === 0) break;
            let idx = Math.floor(Math.random() * pool.length);
            let entry = pool.splice(idx, 1)[0];
            let count = Math.floor(Math.random() * (entry[2] - entry[1] + 1)) + entry[1];
            reqs.push({ id: entry[0], target: count, current: 0 });
            lines.push([entry[0], count]);
        }

        // 清单项确定后再夹取需求项，保证"需求项 ≤ 清单项-1"且提示文本与清单一致。
        reqSubmit = Math.max(1, Math.min(reqSubmit, Math.max(1, reqs.length - 1)));

        let msg = Text.gold(`【终局之战 - 阶段 ${data.phase}任务】前线急需物资支援！已空投物资车。提供以下清单上的任意 ${reqSubmit} 种物资即可完成本阶段：\n`);
        lines.forEach(line => {
            msg.append(Text.gold(" - ")).append(Item.of(line[0]).getHoverName())
                .append(Text.gold(` : ${line[1]} 个\n`));
        });

        data.task.requirements = JSON.stringify(reqs);
        data.task.requiredCompletions = reqSubmit;

        let truckOffsetX = Math.floor(Math.random() * 11) - 5; 
        let truckOffsetZ = Math.floor(Math.random() * 11) - 5;
        let tx = cx + truckOffsetX;
        let tz = cz + truckOffsetZ;
        
        let ty = getSurfaceY(level, tx, tz);
        
        let truck = level.createEntity('superbwarfare:truck');
        
        if (truck) {
            truck.setPosition(tx + 0.5, ty + 1, tz + 0.5);
            truck.setCustomName(Text.gold("【终局】战时物资收集车"));
            truck.setCustomNameVisible(true);
            truck.persistentData.udsdEndgameBattle = String(data.a1UUID);
            truck.spawn();
            
            data.task.truckUUID = truck.uuid.toString();
            data.task.truckSpawnTick = server.tickCount; 
            
            server.tell(msg);
        } else {
            server.tell(Text.darkRed(`【系统错误】 阶段 ${data.phase} 物资车空投失败！前线坐标异常！`));
        }
    
    } else if (taskType === 1) {
        let pickCount = Math.floor(Math.random() * 3) + 1;
        let pool = ENDGAME_BOUNTY_LIST.slice();
        let selectedEntries = [];
        let targets = {};
        let msg = Text.red(`【终局之战 - 阶段 ${data.phase}任务】肃清高危目标！在15分钟内击杀以下敌人：\n`);

        // 第1阶段必须至少包含1种灾厄。
        // 先强制抽取1种灾厄，再从完整赏金池补齐剩余目标。
        // 因此即使本次只抽1个目标，也必定是灾厄生物。
        if (data.phase === 1) {
            let calamityPool = pool.filter(entry => ENDGAME_CALAMITY_BOUNTY_IDS.includes(entry[0]));
            if (calamityPool.length > 0) {
                let forcedEntry = calamityPool[Math.floor(Math.random() * calamityPool.length)];
                selectedEntries.push(forcedEntry);

                // 移除已经选中的类型，防止后续补抽重复。
                pool = pool.filter(entry => entry[0] !== forcedEntry[0]);
            }
        }

        while (selectedEntries.length < pickCount && pool.length > 0) {
            let idx = Math.floor(Math.random() * pool.length);
            selectedEntries.push(pool.splice(idx, 1)[0]);
        }

        selectedEntries.forEach(entry => {
            let count = Math.floor(Math.random() * (entry[2] - entry[1] + 1)) + entry[1];
            targets[entry[0]] = { target: count, current: 0 };

            let transKey = "entity." + entry[0].replace(":", ".");
            msg.append(Text.red(" - ")).append(Text.translate(transKey)).append(Text.red(` : 0/${count}\n`));
        });

        data.task.targets = targets;
        server.tell(msg);

    } else if (taskType === 2) {
        let locations = [];
        data.task.targetDestruct = 6;
        data.task.currentDestruct = 0;
        
        let blockId = ENDGAME_DESTRUCT_BLOCKS[Math.floor(Math.random() * ENDGAME_DESTRUCT_BLOCKS.length)];
        let BlockPos = Java.loadClass('net.minecraft.core.BlockPos'); 

        for (let i = 0; i < 12; i++) {
            let angle = (i / 12.0) * 3.1415926 * 2.0;
            let dist = 60.0 + (Math.random() * 20.0);
            
            let offsetX = Math.floor(Math.cos(angle) * dist);
            let offsetZ = Math.floor(Math.sin(angle) * dist);
            
            let bx = cx + offsetX;
            let bz = cz + offsetZ;
            let by = getSurfaceY(level, bx, bz);

            let block = level.getBlock(new BlockPos(bx, by, bz));
            let wasAir = block.id === 'minecraft:air';
            block.set(blockId);
            if (server.persistentData.contains('udsdPendingEndgameNodes')) {
                server.persistentData.getCompound('udsdPendingEndgameNodes').remove([bx, by, bz].join(','));
            }
            if (wasAir) {
                let nodes = data.getCompound('udsdPlacedNodes');
                nodes.putString([bx, by, bz].join(','), blockId);
                data.put('udsdPlacedNodes', nodes);
            }

            locations.push({ x: bx, y: by, z: bz });
            level.spawnParticles('minecraft:flame', false, bx + 0.5, by + 1, bz + 0.5, 0, 0.5, 0, 50, 0.1);
        }

        data.task.destructLocations = JSON.stringify(locations);
        let blockName = Item.of(blockId).getHoverName();
        server.tell(Text.aqua(`【终局之战 - 阶段 ${data.phase}任务】战术破袭！指挥部侦测到外围生成了 12 个作为坐标节点的 `)
            .append(blockName)
            .append(Text.aqua(`。请在 15 分钟内前往摧毁至少 6 个！`)));
    }

    // 阶段开场立即投入一批有限普通增援，之后严格每60秒一次。
    spawnNormalEndgameReinforcement(server, level, data);

    // 击杀任务只做“目标保障”：每种未完成目标保证至少有1只存活。
    // 它不受普通增援库存/预算限制，但也不会在目标仍存活时继续叠加。
    ensureKillTaskTargets(server, level, data);

    data.reinforcementTimer = NORMAL_REINFORCEMENT_INTERVAL;
}

function completeTask(server) {
    let data = server.persistentData.endgame;
    data.task.completed = true;
    // 波次在随机等待期间结束时，本次联合基地支援立即作废。
    data.coalitionSupportPending = false;
    server.tell(Text.green(`【阶段胜利】 出色完成阶段 ${data.phase} 的任务！已发放战利品。`).bold());
    playEndgameSound(server, 'minecraft:ui.toast.challenge_complete', 1.0);

    let level = server.getLevel('minecraft:overworld');
    let a1 = level.getEntity(data.a1UUID);
    let x = getSafeInt(data.centerX), y = getSafeInt(data.centerY), z = getSafeInt(data.centerZ);
    if (a1) { x = a1.x; y = a1.y; z = a1.z; }

    let players = server.players.filter(p => p.level.dimension === 'minecraft:overworld');
    let wipeSporeCount = 0;
    let wipeItemCount = 0; // 兼容旧播报变量；新版不再删除普通掉落物。

    level.getEntities().forEach(e => {
        let typeStr = e.type.toString(); 
        if (typeStr.startsWith('spore:')) {
            if (e.persistentData && (e.persistentData.udsdDifficultyTrialCore || e.persistentData.isMissionEntity)) return;
            for (let i = 0; i < players.length; i++) {
                let p = players[i];
                let dx = e.x - p.x;
                let dy = e.y - p.y;
                let dz = e.z - p.z;
                
                if ((dx * dx + dy * dy + dz * dz) <= 1024) {
                    level.spawnParticles('minecraft:cloud', false, e.x, e.y + 0.5, e.z, 0, 0.1, 0, 10, 0.1);
                    wipeSporeCount++;
                    // 清场必须直接移除，避免灾厄/联合心智的死亡逻辑继续生成怪物和脑块。
                    e.discard();
                    break; 
                }
            }
        }
    });

    server.tell(Text.aqua(`【战术净空】 联合心智暂时受挫！已清理玩家周边防线（32格）内的 ${wipeSporeCount} 个孢子生物；普通掉落物已保护。`));

    // 第1~16波交替发放纪念奖励和终局凭证，完成第16波时恰好各8枚。
    // 第16波额外发放最高统御之证；第17波起每波同时发放两种阶段奖励。
    let specialRewardIds = [];
    if (data.phase <= 16) {
        if (data.phase % 2 === 0) specialRewardIds.push('kubejs:endgame_token');
        else specialRewardIds.push('kubejs:1cewood_highest_respect');
        if (data.phase === 16) specialRewardIds.push('kubejs:supreme_domination_certificate');
    } else {
        specialRewardIds.push('kubejs:1cewood_highest_respect');
        specialRewardIds.push('kubejs:endgame_token');
    }

    specialRewardIds.forEach(specialRewardId => {
        let specialReward = level.createEntity('minecraft:item');
        specialReward.item = Item.of(specialRewardId, 1);
        specialReward.setPosition(x, y + 1.5, z);
        specialReward.spawn();
    });

    if (data.phase === 16) {
        server.tell(Text.gold('你已经证明了你的实力与勇气！联合基地向你致以最高的敬意！').bold());
        server.tell(Text.red('现在，将你无尽的怒火撒向真菌的每一处感染').bold());
        server.tell(Text.darkRed('让敌人在我们的火炮面前颤栗！').bold());
    }

    let lootEntry = ENDGAME_REWARD_LIST[Math.floor(Math.random() * ENDGAME_REWARD_LIST.length)];
    let count = Math.floor(Math.random() * (lootEntry[2] - lootEntry[1] + 1)) + lootEntry[1];
    let reward = level.createEntity('minecraft:item');
    reward.item = Item.of(lootEntry[0], count);
    reward.setPosition(x + 0.5, y + 1.5, z + 0.5); 
    reward.spawn();

    if (data.task.type === 0 && data.task.truckUUID) {
        let truck = level.getEntity(data.task.truckUUID);
        if (truck && truck.isAlive()) truck.discard();
        if (truck && !truck.isAlive()) data.task.truckUUID = '';
    }

    server.tell(Text.gold(`【战场休整】 敌军攻势已被延缓！你们有 2 分钟的休整时间，请抓紧打扫战场和补充状态！`).bold());
    playEndgameSound(server, 'minecraft:block.beacon.activate', 1.0);

    data.intermission = true;
    data.intermissionTimer = 2400; 
}

function failEndgame(server, reason, forced, a1MissingInLoadedChunk) {
    let state = server.persistentData, data = state.endgame;
    let wasActive = !!(data && data.active);
    if (!wasActive && !(forced && (state.contains('udsdEndgameCleanup') || state.contains('udsdEndgameSweep') ||
        state.contains('udsdPendingEndgameNodes') || state.contains('udsdEndgameThreatRetry') || (data && data.udsdPlacedNodes)))) return false;
    let pending = state.getCompound('udsdEndgameCleanup');
    let sweep = state.getCompound('udsdEndgameSweep');
    let failed = [], removed = 0;
    if (wasActive) {
        data.active = false;
        data.coalitionSupportPending = false;
        state.globalDailyJobPaused = false;
        // 先保存本场清理信息，再处理冷却、在线玩家和广播。复查只扫描已结束的场次。
        if (data.a1UUID) {
            sweep.putBoolean(String(data.a1UUID), true);
            state.put('udsdEndgameSweep', sweep);
            if (!a1MissingInLoadedChunk) pending.putString(String(data.a1UUID), 'minecraft:villager');
        }
        if (data.task && data.task.truckUUID) pending.putString(String(data.task.truckUUID), 'superbwarfare:truck');
        if (data.mindsUUIDs && typeof data.mindsUUIDs.forEach === 'function') {
            data.mindsUUIDs.forEach(id => { if (id) pending.putString(String(id), 'spore:proto'); });
        }
        state.put('udsdEndgameCleanup', pending);
        endgameSetGlobalRaidCooldown(server, 72000);
        state.udsdEndgameThreatCooldownUntilGameTime = global.udsdThreatNow(server) + 72000;
    }
    if (wasActive || state.contains('udsdEndgameThreatRetry')) endgameReleaseAllOnlineThreat(server, !wasActive, failed);
    if (forced && data) {
        data.task = { active: false };
        if (data.udsdPlacedNodes) {
            let nodes = state.getCompound('udsdPendingEndgameNodes');
            nodes.merge(data.getCompound('udsdPlacedNodes'));
            if (!nodes.isEmpty()) state.put('udsdPendingEndgameNodes', nodes);
            data.remove('udsdPlacedNodes');
        }
    }
    let level = server.getLevel('minecraft:overworld');
    if (!level) throw new Error('主世界暂不可用，请再次清理');
    function discardTracked(e, id) {
        try {
            if (String(e.type) !== pending.getString(id) || (e.persistentData &&
                (e.persistentData.udsdDifficultyTrialCore || e.persistentData.isMissionEntity))) {
                failed.push(id);
                return;
            }
            e.discard();
            if (e.isAlive() && level.getEntity(id)) { failed.push(id); return; }
            pending.remove(id);
            removed++;
        } catch (error) {
            failed.push(id);
            console.error('[终局] 移除失败 ' + id + ' ' + error);
        }
    }
    let ids = [];
    pending.getAllKeys().forEach(id => ids.push(String(id)));
    ids.forEach(id => {
        try {
            let e = level && level.getEntity(id);
            if (e) discardTracked(e, id);
        } catch (error) { failed.push(id); }
    });
    if (wasActive || !sweep.isEmpty()) {
        let cx = getSafeInt(data && data.centerX);
        let cz = getSafeInt(data && data.centerZ);
        level.getEntities().forEach(e => {
            let type = String(e.type);
            if ((!type.startsWith('spore:') && type !== 'superbwarfare:truck') || !e.isAlive()) return;
            let id = String(e.uuid), tags = e.persistentData;
            if (pending.contains(id) || !tags || tags.isMissionEntity || tags.udsdDifficultyTrialCore) return;
            let own = tags.udsdEndgameBattle && sweep.contains(String(tags.udsdEndgameBattle));
            // 强制停止只处理本场单位。旧版没有归属标记的自然实体不按距离猜测。
            if (!own && (forced || !type.startsWith('spore:') || data.centerX == null || data.centerZ == null ||
                Math.abs(e.x - cx) > 160 || Math.abs(e.z - cz) > 160)) return;
            pending.putString(id, type);
            discardTracked(e, id);
        });
        state.remove('udsdEndgameSweep');
    }
    if (pending.isEmpty()) state.remove('udsdEndgameCleanup');
    else state.put('udsdEndgameCleanup', pending);
    if (forced && !udsdClearEndgameNodes(server)) failed.push('nodes');
    try {
        if (wasActive) {
            server.tell(Text.darkRed(`【终局之战 结束】 防线状态已变更。结束原因：${reason}`).bold());
            playEndgameSound(server, 'minecraft:entity.wither.death', 0.5);
        }
        server.tell(Text.darkGray('【终局清理】已移除 ' + removed + ' 个单位。' +
            (pending.isEmpty() && !state.contains('udsdPendingEndgameNodes') ? '' : '未加载单位或节点将在重载时清理。')));
    } catch (error) { console.warn('[终局] 收尾广播失败 ' + error); }
    if (failed.length) throw new Error('有 ' + failed.length + ' 项清理异常，请检查日志并复查。');
    return true;
}

// 按世界运行时间计龄，已加载或查询异常的单位不靠过期撤销。
// 本版终局单位另带场次标记，即使过期后才加载也会由 spawned 回收。
global.udsdPruneCleanupIds = function(server, key) {
    let state = server.persistentData, ageKey = key + 'Since';
    if (!state.contains(key)) { if (state.contains(ageKey)) state.remove(ageKey); return; }
    let pending = state.getCompound(key), since = state.getCompound(ageKey);
    let now = global.udsdThreatNow(server), ids = [], stale = [];
    pending.getAllKeys().forEach(id => ids.push(String(id)));
    since.getAllKeys().forEach(id => { if (!pending.contains(String(id))) stale.push(String(id)); });
    stale.forEach(id => since.remove(id));
    ids.forEach(id => {
        if (!since.contains(id) || Number(since.getString(id)) > now) since.putString(id, String(now));
        if (now - Number(since.getString(id)) < 7 * 24 * 60 * 60 * 20) return;
        try {
            let level = server.getLevel('minecraft:overworld');
            if (level && !level.getEntity(id)) {
                pending.remove(id);
                since.remove(id);
            }
        } catch (ignored) {}
    });
    if (pending.isEmpty()) state.remove(key);
    if (since.isEmpty()) state.remove(ageKey);
    else state.put(ageKey, since);
};

// 只清除本版在空气位置生成、未被玩家改建且仍为原方块的破袭节点。
function udsdClearEndgameNodes(server) {
    let state = server.persistentData;
    if (!state.contains('udsdPendingEndgameNodes')) return true;
    let nodes = state.getCompound('udsdPendingEndgameNodes'), keys = [], clean = true;
    let level = server.getLevel('minecraft:overworld');
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    nodes.getAllKeys().forEach(key => keys.push(String(key)));
    keys.forEach(key => {
        try {
            let xyz = key.split(',').map(s => Number(s)), id = nodes.getString(key);
            if (xyz.length !== 3 || !xyz.every(n => Number.isInteger(n)) || !ENDGAME_DESTRUCT_BLOCKS.includes(id)) {
                nodes.remove(key);
                return;
            }
            let pos = new BlockPos(xyz[0], xyz[1], xyz[2]);
            if (!level.isLoaded(pos)) return;
            let block = level.getBlock(pos);
            if (block.id === id) {
                block.set('minecraft:air');
                // KubeJS 会缓存 set 的目标状态，必须取新的 BlockContainer 复核。
                if (level.getBlock(pos).id === id) throw new Error('方块未移除');
            }
            nodes.remove(key);
        } catch (err) {
            clean = false;
            console.error('[终局] 节点清理失败 ' + key + ' ' + err);
        }
    });
    if (nodes.isEmpty()) state.remove('udsdPendingEndgameNodes');
    return clean;
}

global.udsdStopEndgameForAdmin = server => failEndgame(server, '管理员强制结束。', true);

ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(Commands.literal('UDSD')
        .then(Commands.literal('endgame_stop')
            .requires(src => src.hasPermission(2))
            .executes(ctx => {
                try {
                    let prior = ctx.source.server.persistentData.endgame;
                    let wasActive = !!(prior && prior.active);
                    if (!global.udsdStopEndgameForAdmin(ctx.source.server)) {
                        ctx.source.sendFailure(Text.red('当前没有进行中的终局之战。'));
                        return 0;
                    }
                    ctx.source.sendSuccess(Text.green(wasActive ? '终局之战已强制结束，恢复每日派单，保留 60 分钟战后冷却。' : '已复查终局残留，未重置冷却。'), true);
                    return 1;
                } catch (error) {
                    ctx.source.sendFailure(Text.red('终局清理未完整执行：' + error));
                    return 0;
                }
            })));
});

// ==========================================
//           4. 事件触发与主循环
// ==========================================

ItemEvents.rightClicked('kubejs:endgame_activator', event => {
    let server = event.server;
    let player = event.player;
    let level = event.level;
    
    if (server.persistentData.endgame && server.persistentData.endgame.active) {
        player.tell(Text.red("终局之战已经启动，无法重复激活！"));
        return;
    }
    if (level.dimension !== 'minecraft:overworld') {
        player.tell(Text.red("此信标只能在主世界使用。"));
        return;
    }

    event.item.count--;
    let x = Math.floor(player.x); let y = Math.floor(player.y); let z = Math.floor(player.z);

    let a1 = level.createEntity('minecraft:villager');
    a1.setPosition(x + 0.5, y + 1, z + 0.5);
    a1.setCustomName(Text.gold("【指挥中枢】")); a1.setCustomNameVisible(true);
    a1.persistentData.udsdEndgameCommandCenter = true;
    let a1MaxHealth = a1.getAttribute('minecraft:generic.max_health');
    if (a1MaxHealth) a1MaxHealth.setBaseValue(100.0);
    a1.setHealth(100.0);
    a1.potionEffects.add('minecraft:slowness', 999999, 255, false, false);
    a1.potionEffects.add('minecraft:glowing', 999999, 0, false, false);
    a1.potionEffects.add('minecraft:resistance', 3000, 5, false, false);
    a1.spawn();
    a1.persistentData.udsdEndgameBattle = String(a1.uuid);

    let mindsUUIDs = [];
    for (let i = 0; i < 4; i++) {
        let pos = getRandomHollowSquarePos(x, z, 96, 128);
        let mx = pos.x; let mz = pos.z;
        let my = getSurfaceY(level, mx, mz);
        let mind = level.createEntity('spore:proto');
        if (mind) {
            mind.setPosition(mx + 0.5, my + 1, mz + 0.5);
            mind.setCustomName(Text.darkPurple("【联合心智】")); mind.setCustomNameVisible(true);
            mind.potionEffects.add('minecraft:resistance', 999999, 2, false, true);
            mind.spawn();
            mind.persistentData.udsdEndgameBattle = String(a1.uuid);
            configureEndgameMind(mind);
            mindsUUIDs.push(mind.uuid.toString());
        }
    }

    server.persistentData.endgame = {
        active: true, phase: 0, phaseTimer: 0, fails: 0,
        intermission: true, intermissionTimer: 2400, 
        centerX: x, centerY: y, centerZ: z,
        ownerUuid: String(player.uuid),
        ownerName: String(player.username),
        a1UUID: a1.uuid.toString(),
        mindsUUIDs: mindsUUIDs,
        task: { active: false },
        reinforcementTimer: NORMAL_REINFORCEMENT_INTERVAL,
        ambientTimer: ENDGAME_AMBIENT_INTERVAL,
        coalitionSupportPending: false,
        coalitionSupportTimer: 0,
        coalitionSupportUsed: false,
        coalitionSupportResolvedPhase: 0,
        a1HurtAlertCooldownUntilGameTime: 0
    };
    server.persistentData.globalDailyJobPaused = true; 
    endgameSetGlobalRaidCooldown(server, 9999999); 
    endgameLockAllOnlineThreat(server, server.persistentData.endgame);

    server.tell(Text.darkRed("【系统警告】 “终局之战” 已启动！信标已锁定你的定居点。").bold());
    server.tell(Text.gold("【战前预警】 敌军正在集结，联合心智已在外围降临！你有 2 分钟的时间构筑防线！指挥中枢已获得 2分30秒 护航装甲！").bold());
    playEndgameSound(server, 'minecraft:entity.wither.spawn', 0.5);
});

ServerEvents.tick(event => {
    try {
    let server = event.server;
    if (server.tickCount % 1200 === 0) {
        global.udsdPruneCleanupIds(server, 'udsdEndgameCleanup');
        if (server.persistentData.contains('udsdEndgameThreatRetry') &&
            !(Number(server.persistentData.udsdEndgameThreatCooldownUntilGameTime) > global.udsdThreatNow(server))) {
            server.persistentData.remove('udsdEndgameThreatRetry');
        }
    }
    if (server.tickCount % 200 === 0 && server.persistentData.contains('udsdPendingEndgameNodes')) udsdClearEndgameNodes(server);
    let data = server.persistentData.endgame;
    
    if (!data || !data.active) return;

    // 每 tick 将全服在线玩家威胁持续设为0，镇压计数完全独立。
    endgameLockAllOnlineThreat(server, data);
    
    let level = server.getLevel('minecraft:overworld');
    if (!level) return;
    
    let cx = getSafeInt(data.centerX);
    let cz = getSafeInt(data.centerZ);

    if (data.intermission) {
        data.intermissionTimer--;
        
        if (data.intermissionTimer === 60 * 20) {
            server.tell(Text.yellow("【战场播报】 休整/备战时间剩余 1 分钟。"));
        } else if (data.intermissionTimer === 30 * 20) {
            server.tell(Text.yellow("【战场播报】 休整/备战时间剩余 30 秒，请准备迎接冲击！"));
        } else if (data.intermissionTimer === 10 * 20) {
            server.tell(Text.red("【警告】 敌军即将发动进攻，10秒后进入下一阶段！").bold());
            playEndgameSound(server, 'minecraft:block.note_block.bass', 0.5);
        }

        if (server.tickCount % 40 === 0) {
            if (!checkA1Status(server, level, data)) return;
        }

        if (data.intermissionTimer <= 0) {
            data.intermission = false;
            startNextPhase(server);
        }
        return; 
    }

    data.phaseTimer++;

    if (data.coalitionSupportPending) {
        data.coalitionSupportTimer = getSafeInt(data.coalitionSupportTimer) - 1;
        if (data.coalitionSupportTimer <= 0) {
            endgameRunCoalitionSupport(server, level, data);
        }
    }

    if (server.tickCount % 40 === 0) {
        if (!checkA1Status(server, level, data)) return;
    }

    let targetPhaseDuration = PHASE_DURATION_TICKS;

    // ==========================================
    // 每10秒：战场维护 + 破袭目标指示
    // ==========================================
    if (server.tickCount % 200 === 0) {
        performEndgameMaintenance(level, cx, cz);

        // 任务2：战术破袭目标指示系统
        if (data.task.active && data.task.type === 2 && !data.task.completed && data.task.destructLocations) {
            let locs = JSON.parse(data.task.destructLocations);
            let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');

            locs.forEach(loc => {
                if (level.isLoaded(new BlockPos(loc.x, loc.y, loc.z))) {
                    let rocket = level.createEntity('minecraft:firework_rocket');
                    if (rocket) {
                        rocket.setPosition(loc.x + 0.5, loc.y + 1, loc.z + 0.5);
                        rocket.mergeNbt({
                            LifeTime: 20, 
                            FireworksItem: {
                                id: "minecraft:firework_rocket", Count: 1,
                                tag: { Fireworks: { Explosions: [{ Type: 1, Colors: [16711680], FadeColors: [16776960] }] } }
                            }
                        });
                        rocket.spawn();
                    }

                    server.runCommandSilent(`execute in minecraft:overworld positioned ${loc.x} ${loc.y} ${loc.z} run particle minecraft:campfire_signal_smoke ~0.5 ~1 ~0.5 0 0.5 0 0.05 10 force`);
                }
            });
        }
    }

    if (data.ambientTimer === undefined || data.ambientTimer === null) {
        data.ambientTimer = ENDGAME_AMBIENT_INTERVAL;
    }
    data.ambientTimer--;
    if (data.ambientTimer <= 0) {
        data.ambientTimer = ENDGAME_AMBIENT_INTERVAL;
        spawnEndgameAmbientInfected(server, level, data);
    }

    // ==========================================
    // 每60秒：有限普通增援 + 击杀任务目标保障
    // ==========================================
    if (data.reinforcementTimer === undefined || data.reinforcementTimer === null) {
        data.reinforcementTimer = NORMAL_REINFORCEMENT_INTERVAL;
    }

    data.reinforcementTimer--;

    if (data.reinforcementTimer <= 0) {
        data.reinforcementTimer = NORMAL_REINFORCEMENT_INTERVAL;

        // 普通增援遵守动态软库存上限和每分钟预算。
        spawnNormalEndgameReinforcement(server, level, data);

        // 任务目标保障独立执行：
        // 若某种未完成目标场上为0，则只补1只。
        ensureKillTaskTargets(server, level, data);
    }

    if (server.tickCount % 20 === 0 && data.task.active && data.task.type === 0 && !data.task.completed) {
        let truck = level.getEntity(data.task.truckUUID);
        if (truck && truck.isAlive() && truck.nbt) {
            let nbt = truck.nbt;
            let invList = null;

            // SuperbWarfare 0.8.9 的卡车库存会写成：
            // Items: {Items:[...], Size:102}
            // 外层 Items 是 CompoundTag，不能直接 forEach；先解包出内层 ListTag。
            let inventoryTag = null;
            if (nbt.contains("Items")) inventoryTag = nbt.get("Items");
            else if (nbt.contains("Inventory")) inventoryTag = nbt.get("Inventory");

            if (inventoryTag) {
                if (typeof inventoryTag.contains === 'function' && inventoryTag.contains("Items")) {
                    invList = inventoryTag.get("Items");
                } else {
                    // 兼容把 Items/Inventory 直接写成 ListTag 的旧格式。
                    invList = inventoryTag;
                }
            }
            
        if (invList) {
            let satisfied = 0;
            let parsedReqs = JSON.parse(data.task.requirements); 
    
            parsedReqs.forEach(req => {
                let currentFound = 0;
                // Rhino 对 Java ListTag 的 .forEach() 兼容性不稳定，使用索引读取。
                if (typeof invList.size === 'function' && typeof invList.get === 'function') {
                    let size = invList.size();
                    for (let i = 0; i < size; i++) {
                        let tag = invList.get(i);
                        if (tag.getString("id") === req.id) currentFound += tag.getInt("Count");
                    }
                } else if (typeof invList.length === 'number') {
                    for (let i = 0; i < invList.length; i++) {
                        let tag = invList[i];
                        if (tag.getString("id") === req.id) currentFound += tag.getInt("Count");
                    }
                }
                req.current = currentFound;
                if (currentFound >= req.target) satisfied++;
            });
    
            data.task.requirements = JSON.stringify(parsedReqs); 
    
            if (satisfied >= data.task.requiredCompletions) completeTask(server);
        }
        } else if (!truck || !truck.isAlive()) {
            if (server.tickCount - data.task.truckSpawnTick > 100) {
                server.tell(Text.darkRed("【警告】 物资车被摧毁，防线补给链断裂！"));
                data.phaseTimer = targetPhaseDuration; 
            }
        }
    }

    if (data.phaseTimer >= targetPhaseDuration) {
        if (data.task.active && !data.task.completed && data.phase > 0) {
            data.fails++;
            server.tell(Text.red(`【任务失败】 未能在规定时间内完成阶段 ${data.phase} 任务。累计失败次数：${data.fails}/${MAX_FAILS}`));
            
            let aliveMinds = [];
            if (data.mindsUUIDs) {
                data.mindsUUIDs.forEach(id => {
                    let e = level.getEntity(id.toString());
                    if (e && e.isAlive()) aliveMinds.push(id.toString());
                });
            }

            let currentMindsCount = aliveMinds.length;
            if (currentMindsCount < 8) {
                let spawnCount = Math.min(4, 8 - currentMindsCount);
                server.tell(Text.darkPurple(`【真菌共鸣】 敌方增援入场... ${spawnCount} 个额外的联合心智被召唤到了前线！`).bold());

                for (let i = 0; i < spawnCount; i++) {
                    let spawnPos = getRandomHollowSquarePos(cx, cz, 96, 128);
                    let my = getSurfaceY(level, spawnPos.x, spawnPos.z);
                    let mind = level.createEntity('spore:proto');
                    if (mind) {
                        mind.setPosition(spawnPos.x + 0.5, my + 1, spawnPos.z + 0.5);
                        mind.setCustomName(Text.darkPurple("【联合心智】"));
                        mind.setCustomNameVisible(true);
                        mind.potionEffects.add('minecraft:resistance', 999999, 2, false, true); 
                        mind.persistentData.udsdEndgameBattle = String(data.a1UUID);
                        mind.spawn();
                        configureEndgameMind(mind);
                        aliveMinds.push(mind.uuid.toString());
                        level.spawnParticles('minecraft:explosion', false, spawnPos.x, my + 1, spawnPos.z, 0, 0, 0, 15, 1);
                    }
                }
            }
            data.mindsUUIDs = aliveMinds; 
        }

        if (data.fails >= MAX_FAILS) {
            failEndgame(server, "任务累计失败 3 次。");
        } else {
            // 失败只重置当前波次，不允许靠超时推进到下一波。
            data.coalitionSupportPending = false;
            data.phase = Math.max(0, getSafeInt(data.phase) - 1);
            startNextPhase(server);
        }
    }

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/endgame.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

// 终局中途上线的玩家立即归零，结束后不恢复旧威胁。
PlayerEvents.loggedIn(event => {
    let data = event.server.persistentData.endgame;
    if (data && data.active) {
        endgameLockPlayerThreat(event.server, event.player, data);
    }
});
EntityEvents.death(event => {
    let server = event.server;
    if (!server || !server.persistentData.endgame || !server.persistentData.endgame.active) return;
    
    let data = server.persistentData.endgame;
    
    if (data.task.active && data.task.type === 1 && !data.task.completed) {
        let killedId = event.entity.type.toString(); 

        // 终局击杀任务不再要求“玩家最后一击”。
        // 只要目标实体真正死亡，就计入任务进度。
        if (data.task.targets[killedId]) {
            let tInfo = data.task.targets[killedId];

            if (tInfo.current < tInfo.target) {
                tInfo.current++;
                server.persistentData.endgame = data;

                // 若死亡来源恰好是玩家，则继续显示状态栏反馈；
                // 载具、炮塔、友军、爆炸和环境死亡同样会正常计数。
                if (event.source && event.source.player) {
                    let transKey = "entity." + killedId.replace(":", ".");
                    event.source.player.statusMessage = Text.yellow(`终局击杀进度: `)
                        .append(Text.translate(transKey))
                        .append(Text.yellow(` (${tInfo.current}/${tInfo.target})`));
                }

                let allDone = true;
                for (let key in data.task.targets) {
                    if (data.task.targets[key].current < data.task.targets[key].target) {
                        allDone = false;
                        break;
                    }
                }

                if (allDone) {
                    completeTask(server);
                }
            }
        }
    }

    if (data.mindsUUIDs) {
        let killedMind = false;
        let newMinds = [];
        data.mindsUUIDs.forEach(id => {
            if (id.toString() === event.entity.uuid.toString()) {
                killedMind = true;
            } else {
                newMinds.push(id.toString());
            }
        });
        
        if (killedMind) {
            data.mindsUUIDs = newMinds;
            server.persistentData.endgame = data; 

            server.tell(Text.darkPurple("【捷报】 一个联合心智被成功击毁！高价值物资箱已掉落！"));
            
            let level = server.getLevel('minecraft:overworld');
            let dropItem;
            if (Math.random() < 0.5) {
                dropItem = Item.of('superbwarfare:lucky_container', '{BlockEntityTag:{Icon:"superbwarfare:textures/gui/vehicle/type/defense.png",Location:"superbwarfare:controllable_turrets",id:"superbwarfare:lucky_container"}}');
            } else {
                dropItem = Item.of('superbwarfare:lucky_container', '{BlockEntityTag:{Icon:"superbwarfare:textures/gui/vehicle/type/civilian.png",Location:"superbwarfare:mobile_vehicles",id:"superbwarfare:lucky_container"}}');
            }
            
            let rewardEntity = level.createEntity('minecraft:item');
            if (rewardEntity) {
                rewardEntity.item = dropItem;
                rewardEntity.setPosition(event.entity.x, event.entity.y + 0.5, event.entity.z);
                rewardEntity.spawn();
            }

        }
    }
});

EntityEvents.hurt('minecraft:villager', event => {
    let server = event.server;
    if (!server || !server.persistentData.endgame || !server.persistentData.endgame.active) return;
    let data = server.persistentData.endgame;
    if (!data.a1UUID || String(event.entity.uuid) !== String(data.a1UUID)) return;
    notifyEndgameCommandCenterHurt(server, data);
});

function udsdForgetChangedEndgameNode(event) {
    if (!event.server || String(event.level.dimension) !== 'minecraft:overworld') return;
    let state = event.server.persistentData;
    let battle = state.endgame;
    if ((!battle || !battle.udsdPlacedNodes) && !state.contains('udsdPendingEndgameNodes')) return;
    let key = [event.block.x, event.block.y, event.block.z].join(',');
    if (battle && battle.udsdPlacedNodes) battle.getCompound('udsdPlacedNodes').remove(key);
    if (state.contains('udsdPendingEndgameNodes')) state.getCompound('udsdPendingEndgameNodes').remove(key);
}

BlockEvents.placed(udsdForgetChangedEndgameNode);
BlockEvents.broken(udsdForgetChangedEndgameNode);
BlockEvents.broken(event => {
    let server = event.server;
    if (!server || !server.persistentData.endgame || !server.persistentData.endgame.active) return;
    
    let data = server.persistentData.endgame;
    
    if (data.task.active && data.task.type === 2 && !data.task.completed && data.task.destructLocations) {
        let bx = event.block.x;
        let by = event.block.y;
        let bz = event.block.z;
    
        let targetLocs = JSON.parse(data.task.destructLocations); 
        let targetLocsLeft = [];
        let hit = false;
    
        targetLocs.forEach(loc => {
            if (!hit && loc.x === bx && loc.y === by && loc.z === bz) {
                hit = true; 
            } else {
                targetLocsLeft.push(loc);
            }
        });

        if (hit) {
            data.task.destructLocations = JSON.stringify(targetLocsLeft); 
            data.task.currentDestruct++;
        
            server.persistentData.endgame = data; 

            event.player.statusMessage = Text.green(`成功摧毁目标节点！(${data.task.currentDestruct}/${data.task.targetDestruct})`);
        
            if (data.task.currentDestruct >= data.task.targetDestruct) {
            completeTask(server);
            }
        }
    }
});

// ==========================================
//  5. 终局之战专属：全局环境与生成压制
// ==========================================
// 与 clean.js 保持同一套明确名单：终局期间只 100% 压制这些实体，
// 其他模组实体默认放行，不再使用任意模组命名空间前缀进行兜底拦截。
const ENDGAME_AMBIENT_SUPPRESS_MOBS = [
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
    'minecraft:zombified_piglin',
    'minecraft:piglin'
];

const ENDGAME_VANILLA_COMBAT_SUPPRESS_MOBS = [
    'minecraft:blaze',
    'minecraft:cave_spider',
    'minecraft:creeper',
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

function isEndgameSpawnSuppressed(type) {
    return ENDGAME_AMBIENT_SUPPRESS_MOBS.includes(type) ||
           ENDGAME_VANILLA_COMBAT_SUPPRESS_MOBS.includes(type);
}
EntityEvents.spawned(event => {
    let server = event.server;
    if (!server) return;
    let joined = event.entity, tags = joined.persistentData;
    let live = server.persistentData.endgame;
    let stale = tags && tags.udsdEndgameBattle &&
        (!live || !live.active || String(live.a1UUID) !== String(tags.udsdEndgameBattle));
    if (stale || server.persistentData.contains('udsdEndgameCleanup')) {
        let pending = server.persistentData.getCompound('udsdEndgameCleanup');
        let id = String(joined.uuid);
        if ((stale || (pending.contains(id) && pending.getString(id) === String(joined.type))) &&
            !(tags && (tags.isMissionEntity || tags.udsdDifficultyTrialCore))) {
            try {
                joined.discard();
                event.cancel();
                pending.remove(id);
                if (pending.isEmpty()) server.persistentData.remove('udsdEndgameCleanup');
            } catch (error) {
                pending.putString(id, String(joined.type));
                server.persistentData.put('udsdEndgameCleanup', pending);
                console.error('[终局] 重载清理失败 ' + id + ' ' + error);
            }
            return;
        }
    }
    if (!server.persistentData.endgame || !server.persistentData.endgame.active) return;
    
    let entity = event.entity;
    if (!entity || !entity.isLiving() || entity.isPlayer()) return;
    
    let type = entity.type.toString();

    if (ENDGAME_ORGANOID_SPAWN_BLOCKLIST.includes(type)) {
        let data = server.persistentData.endgame;
        let dx = Number(entity.x) - getSafeInt(data.centerX);
        let dz = Number(entity.z) - getSafeInt(data.centerZ);
        if ((dx * dx + dz * dz) <= 256) {
            event.cancel();
            return;
        }
    }

    // 终局期间仅压制明确名单：上述氛围实体 + 全部明确列出的原版敌对/中立生物。
    // 名单外实体（包括其他 Alex's Caves、生物/NPC/其他模组实体）全部默认放行。
    if (isEndgameSpawnSuppressed(type)) {
        event.cancel();
    }
});

ServerEvents.recipes(event => {
    
    // ==========================================
    // 1. 终局之战激活器 (Endgame Activator)
    // ==========================================
    event.shaped('kubejs:endgame_activator', [
        ' D ',
        'DSD',
        ' D '
    ], {
        S: 'minecraft:nether_star',
        D: [
            '#forge:dusts/emerald', 
            'mekanism:dust_uranium', 
            'create_tank_defenses:plastanium_dust'
        ]
    }).id('kubejs:crafting_endgame_activator');

    // 未使用的终局之战启动信标可以回收核心材料；外围粉末不返还。
    event.shapeless('minecraft:nether_star', [
        'kubejs:endgame_activator'
    ]).id('kubejs:shapeless/endgame_activator_to_nether_star');

    // ==========================================
    // 2. 至高统治证书 (Supreme Domination Certificate)
    // ==========================================
    event.shaped('kubejs:supreme_domination_certificate', [
        'TTT',
        'TTT',
        'TTT'
    ], {
        T: 'kubejs:endgame_token'
    }).id('kubejs:crafting_supreme_domination_certificate');
    
    // ==========================================
    // 骨块切割与头颅加工
    // ==========================================

    event.recipes.create.cutting(
        'minecraft:skeleton_skull', 
        'minecraft:bone_block'
    ).processingTime(1000).id('kubejs:create/cutting/bone_block_to_skull');

    event.recipes.create.haunting(
        [
            Item.of('minecraft:wither_skeleton_skull').withChance(0.1),
            Item.of('supplementaries:ash').withChance(0.9)
        ],
        'minecraft:skeleton_skull'
    ).id('kubejs:create/haunting/skull_to_wither_skull');
});
