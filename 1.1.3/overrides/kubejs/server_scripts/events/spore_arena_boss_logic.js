// priority: 0
// 文件名: spore_arena_boss_logic.js
// 功能: 脑块袭击 / Arena Tendril 战斗重构
//
// 设计原则：
// 1) 原版 spore:arena_tendril 仍负责 Spore 自己的波次与最终结算。
// 2) 本脚本独立承担 Brain Remnants / Arena 的全部 KJS 战斗逻辑；
//    通用 spore_entity_logic_enhancement.js 中不再保留任何旧 Arena 处理器。
// 3) Tendril 只负责“点火”。第一波和个人 Boss 均绑定永久 Arena 锚点，不依赖 Tendril 后续是否仍存在。
// 4) 不强制加载任何区块。
// 5) 个人 Boss 连续处于卸载区块 120 秒后逻辑失效；下次加载立即 discard，无奖励。
// 6) 奖励池已静态固化；不在运行时读取/修改 sporedata.toml，也不依赖额外规则 JSON。
// 7) 【强袭先锋】生成 4 个矿物桶；个人 Boss 的 2x2x2 奖励桶优先投送至玩家定居点。
// 8) TODO：Stahl / Verfall 对应进化体完成时，需要替换为对应进化体。

// ======================================================
// 配置
// ======================================================
const UDSD_ARENA_V2 = {
    STATE_KEY: 'udsdArenaBossOverhaulStateV1',
    VERSION: 2,

    PARTICIPANT_RADIUS: 64,
    BOUND_RADIUS: 96,
    PREP_TICKS: 400,                 // 20 秒
    RESPAWN_GRACE_TICKS: 600,        // 30 秒
    ESCAPE_PUNISH_COOLDOWN: 600,     // 30 秒
    BOSS_UNLOAD_TIMEOUT: 2400,       // 2 分钟
    LOADED_MISSING_GRACE: 100,       // 已加载区块里连续 5 秒找不到实体，按异常丢失处理
    CLEANUP_TOMBSTONE_TICKS: 24000,  // 20 分钟后清理已完成的 Boss 墓碑状态
    TENDRIL_REGISTRY_LIMIT: 64,       // 只保留最近 64 根触手
    TENDRIL_TTL_TICKS: 24000,         // 1 个游戏日（20 TPS 下约 20 分钟）

    OPENING_VERVA_MIN: 8,
    OPENING_VERVA_MAX: 12,

    THRESHOLD_COOLDOWN: 600,         // 每条血线独立 30 秒 CD
    BOSS_AIRSTRIKE_VEHICLE_RADIUS: 8,
    BOSS_PLAYER_EVENT_MAX_RADIUS: 128,
    BOSS_SELF_SAFE_RADIUS: 16,

    HOWITZER_STRIKE_BASE: 600,       // 30 秒
    HOWITZER_STRIKE_JITTER_MIN: 100, // +5 秒
    HOWITZER_STRIKE_JITTER_MAX: 200, // +10 秒
    HOWITZER_VEHICLE_MULTIPLIER: 1.5,

    // Boss 中心技能区域。
    // 轰炸：XZ 坐标位于 Boss ±48 内，但排除中心 ±16 方形区域。
    // 增援：XZ 坐标位于 Boss 周围 8~16 格外环。
    BOSS_EVENT_RING_INNER: 16,
    BOSS_EVENT_RING_OUTER: 48,
    BOSS_SUPPORT_RING_INNER: 8,
    BOSS_SUPPORT_RING_OUTER: 16,

    // 重炮原型常规集束火箭：弹量大，但每发带明显角度散布。
    HOWITZER_CLUSTER_INTERVAL_MIN: 100, // 5 秒
    HOWITZER_CLUSTER_INTERVAL_MAX: 200, // 10 秒
    HOWITZER_CLUSTER_VOLLEY_MIN: 1,
    HOWITZER_CLUSTER_VOLLEY_MAX: 3,
    HOWITZER_CLUSTER_SHOT_INTERVAL: 10,
    HOWITZER_CLUSTER_SPEED: 3.0,
    HOWITZER_CLUSTER_SPREAD_DEGREES: 6,
    HOWITZER_CLUSTER_DAMAGE: 60,
    HOWITZER_CLUSTER_EXPLOSION_DAMAGE: 60,
    HOWITZER_CLUSTER_EXPLOSION_RADIUS: 8,
    HOWITZER_DIRECT_HE_SPREAD_DEGREES: 7,
    HOWITZER_DIRECT_GRAPE_SPREAD_DEGREES: 11,
    HOWITZER_DIRECT_SMALL_SHELL_SPEED: 4.0,

    VERFALL_BUSSER_INTERVAL: 600,        // 30 秒
    VERFALL_BUSSER_INVIS_TICKS: 160,     // 8 秒隐身
    VERFALL_HUNT_LIGHTNING_MIN: 3,
    VERFALL_HUNT_LIGHTNING_MAX: 8,
    VERFALL_HUNT_LIGHTNING_RADIUS: 2,
    VERFALL_AP_INTERVAL: 600,            // 每 30 秒一轮小口径 AP
    VERFALL_AP_VOLLEY_MIN: 2,
    VERFALL_AP_VOLLEY_MAX: 4,
    VERFALL_AP_SHOT_INTERVAL: 8,
    VERFALL_AP_SPEED: 4.0,
    VERFALL_AP_SPREAD_DEGREES: 5,
    VERFALL_CLONE_SUMMON_INVIS_TICKS: 3600, // 召唤可复活复制体后，本体隐身 3 分钟
    VERFALL_CLONE_REBORN_BUFF_TICKS: 1200, // 每个复制体复活时，本体隐身 + 恢复 IV 1 分钟

    // 飞龙每条血线猎群：触发后 30 / 60 秒各一波
    VERFALL_HUNT_WAVE_INTERVAL: 600,
    VERFALL_HUNT_WAVES: 2,
    VERFALL_HUNT_WAVE_SIZE: 12,

    // 《重构增生体》
    RECONSTRUCT_RESPAWN_TICKS: 100,      // 5 秒

    // 暴雨原型
    STORM_AA_INTERVAL: 1200,         // 1 分钟
    STORM_AA_SHOTS_PER_ROUND: 3,
    STORM_AA_ROUND_STEP: 3,
    STORM_AA_MAX_ROUNDS: 15,
    STORM_AA_SHOT_INTERVAL: 6,       // 同轮三发之间 0.3 秒
    STORM_AA_ROUND_INTERVAL: 40,     // 每轮之间 2 秒
    STORM_DROP_HEIGHT: 45,
    STORM_AA_FALL_SPEED: -4.0,
    STORM_THRESHOLD_GRAPE_SHOTS: 36,
    STORM_THRESHOLD_GRAPE_SHOT_INTERVAL: 4,
    STORM_LIGHTNING_COOLDOWN: 600,       // 受伤落雷内置 30 秒 CD
    STORM_LIGHTNING_MIN: 3,
    STORM_LIGHTNING_MAX: 6,
    STORM_LIGHTNING_RADIUS: 8,
    STORM_PULL_RADIUS: 48,
    STORM_PULL_DEBUFF_TICKS: 1200,       // 1 分钟

    // 破城原型
    SIEGE_LAUNCH_INTERVAL: 200,           // 每 10 秒向最近合法目标弹射
    SIEGE_TARGET_RADIUS: 64,              // 以竞技场节点为中心，而非以 Boss 为中心
    SIEGE_LAUNCH_THRUST_TICKS: 18,        // 连续推进，防止 Leviathan 的 AI/阻力吃掉单次速度
    SIEGE_LAUNCH_HORIZONTAL_SPEED: 3.6,
    SIEGE_PROJECTILE_TARGET_RADIUS: 64,   // 穿甲弹以 Boss 当前坐标为中心索敌
    SIEGE_VOLLEY_INTERVAL: 600,           // 每 30 秒一轮穿甲齐射
    SIEGE_VOLLEY_SHOTS: 6,                // 6 发均匀铺在 15 秒内
    SIEGE_VOLLEY_SHOT_INTERVAL: 60,
    SIEGE_LAUNCH_AA_CHANCE: 0.5,
    SIEGE_LAUNCH_AA_SHOTS_PER_ROUND: 6,
    SIEGE_LAUNCH_AA_SHOT_INTERVAL: 3,
    SIEGE_LAUNCH_AA_SPEED: 4.0,
    SIEGE_THRESHOLD_BARRAGE_DELAY: 100,   // 血线弹射 5 秒后
    SIEGE_THRESHOLD_BARRAGE_SHOTS: 60,
    SIEGE_THRESHOLD_BARRAGE_SHOT_INTERVAL: 10, // 30 秒内每 0.5 秒 1 发
    SIEGE_PROJECTILE_SPREAD_DEGREES: 5,
    SIEGE_ROCKET_SPEED: 3.2,
    SIEGE_SHELL_SPEED: 4.0,
    SIEGE_SMALL_AP_SPEED: 4.0,
    SIEGE_STOMP_RADIUS: 12,
    SIEGE_STOMP_SOFT_DAMAGE: 30,
    SIEGE_STOMP_ASSET_DAMAGE: 300,
    SIEGE_STOMP_KNOCKBACK: 1.8,
    SIEGE_STOMP_UPWARD: 0.8,

    STAHL_PHASE_TICKS: 400,          // 20 秒
    STAHL_BOMB_COUNT: 5,
    STAHL_ARMOR_SUPPORT_INTERVAL: 100, // 装甲阶段每 5 秒增援一次
    STAHL_BOMB_INTERVAL: 100,        // 每 5 秒 1 枚
    STAHL_BOMB_ERROR_MIN: 5,
    STAHL_BOMB_ERROR_MAX: 10,

    FOLLOW_RANGE_FLOOR: 96
};

const UDSD_ARENA_V2_BLOCK_POS = Java.loadClass('net.minecraft.core.BlockPos');
const UDSD_ARENA_V2_AABB = Java.loadClass('net.minecraft.world.phys.AABB');
const UDSD_ARENA_V2_ATTRIBUTES = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');

let UDSD_ARENA_V2_BUILTIN = null;
let UDSD_ARENA_V2_RL = null;
let UDSD_ARENA_V2_MEDIUM_ROCKET_TYPE = null;
let UDSD_ARENA_V2_CANNON_SHELL_TYPE = null;
let UDSD_ARENA_V2_SBW_VEHICLE_CLASS = null;
try {
    UDSD_ARENA_V2_BUILTIN = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    UDSD_ARENA_V2_RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
} catch (ignored) {
}
try {
    UDSD_ARENA_V2_MEDIUM_ROCKET_TYPE = Java.loadClass(
        'com.atsuishio.superbwarfare.entity.projectile.MediumRocketEntity$Type'
    );
} catch (ignored) {
}
try {
    UDSD_ARENA_V2_CANNON_SHELL_TYPE = Java.loadClass(
        'com.atsuishio.superbwarfare.entity.projectile.CannonShellEntity$Type'
    );
} catch (ignored) {
}
try {
    UDSD_ARENA_V2_SBW_VEHICLE_CLASS = Java.loadClass(
        'com.atsuishio.superbwarfare.entity.vehicle.base.VehicleEntity'
    );
} catch (ignored) {
}

// 每次脚本重载重新读取 server.persistentData，避免沿用旧内存对象。
// 注意：不要把 null 写进 KubeJS global。global 底层是 Java Map，Rhino 在读取 null 值时会触发 NativeJavaMap.get NPE。
let UDSD_ARENA_V2_CACHE = null;
let UDSD_ARENA_V2_BOMB_ENTITY_WARNED = false;
// 每个 Boss 只保留一个运行时开火控制器。控制器不持久化；脚本重载或服务器重启会安全清空待发弹幕。
let UDSD_ARENA_V2_FIRE_CONTROLLERS = {};
let UDSD_ARENA_V2_FIRE_WAVE_SEQUENCE = 0;

// Arena 两阶段 Boss 永久高亮队伍。
// Minecraft 的 Glowing 轮廓颜色由 scoreboard team 决定。
const UDSD_ARENA_V2_TEAM_COMMANDER = 'udsd_a_red';
const UDSD_ARENA_V2_TEAM_PERSONAL = 'udsd_a_yellow';
const UDSD_ARENA_V2_TEAM_ARMORED = 'udsd_a_gold';
const UDSD_ARENA_V2_TEAM_RECONSTRUCTED = 'udsd_a_black';

function udsdArenaV2EnsureHighlightTeams(server) {
    if (!server) return;

    try { server.runCommandSilent(`team add ${UDSD_ARENA_V2_TEAM_COMMANDER}`); } catch (ignored) {}
    try { server.runCommandSilent(`team modify ${UDSD_ARENA_V2_TEAM_COMMANDER} color red`); } catch (ignored) {}

    try { server.runCommandSilent(`team add ${UDSD_ARENA_V2_TEAM_PERSONAL}`); } catch (ignored) {}
    try { server.runCommandSilent(`team modify ${UDSD_ARENA_V2_TEAM_PERSONAL} color yellow`); } catch (ignored) {}

    try { server.runCommandSilent(`team add ${UDSD_ARENA_V2_TEAM_ARMORED}`); } catch (ignored) {}
    try { server.runCommandSilent(`team modify ${UDSD_ARENA_V2_TEAM_ARMORED} color gold`); } catch (ignored) {}

    try { server.runCommandSilent(`team add ${UDSD_ARENA_V2_TEAM_RECONSTRUCTED}`); } catch (ignored) {}
    try { server.runCommandSilent(`team modify ${UDSD_ARENA_V2_TEAM_RECONSTRUCTED} color black`); } catch (ignored) {}
}

function udsdArenaV2EnsureColoredHighlight(server, entity, teamName) {
    if (!server || !entity) return;

    // Glowing 本身每秒补一次，防止 Spore/其它模组改写实体标记。
    try {
        if (typeof entity.setGlowingTag === 'function') entity.setGlowingTag(true);
        else entity.glowing = true;
    } catch (ignored) {
        try { entity.persistentData.udsdArenaForceGlowing = true; } catch (ignored2) {}
    }

    // team 负责轮廓颜色。使用实体 UUID 作为 score holder。
    try { server.runCommandSilent(`team join ${teamName} ${entity.uuid}`); } catch (ignored) {}
}


// ======================================================
// Arena 奖励池（静态内置版）
//
// 重要：KubeJS 1.20.1 的 Java class filter 禁止 server_scripts 直接加载
// java.nio.file.Files / Paths。奖励池因此不再运行时读写 sporedata.toml，
// 也不再依赖 udsd_arena_reward_rules.json。
//
// 原 Spore Raid 表中的非 spore: 重复次数已经在这里固化为 weight：
// - mineral：重复次数只影响权重；实际数量由奖励桶档位决定。
// - special：默认重复 n 次 => weight=n、数量 1~n；用户指定规则优先。
// 原生 sporedata.toml 请使用已经生成的“仅 spore: 最终奖励”成品配置。
// ======================================================
const UDSD_ARENA_REWARD = {
    BARREL_BLOCK: 'minecraft:barrel',
    COMMANDER_MIN: 4,
    COMMANDER_MAX: 12,
    LOW_MIN: 8,
    LOW_MAX: 24,
    MASTER_MIN: 16,
    MASTER_MAX: 32,
    BOSS_SPECIAL_COOLDOWN_MINUTES: 60,
    BOSS_SPECIAL_COOLDOWN_KEY: 'udsdArenaBossSpecialRewardCooldowns',

    SAFE_ATTEMPTS: 10,
    SAFE_RADIUS_MIN: 4,
    SAFE_RADIUS_MAX: 12,
    SAFE_DOWN_SCAN: 28
};

// 脑块只投放标准战术地基。允许下界钢，不含下界合金及其他高价值资源地基。
const UDSD_ARENA_FOUNDATION_SUFFIXES = [
    'cinder_block', 'daub_frame', 'sandbag', 'slag_brick',
    'steel_armor_block', 'washed_steel_armor_block',
    'steel_reinforced_armor_block', 'washed_steel_reinforced_armor_block',
    'steel_fortified_armor_block', 'washed_steel_fortified_armor_block',
    'concrete', 'concrete_leaded',
    'lab_block', 'lab_block1', 'lab_block2', 'lab_block3',
    'obsidian', 'bricks', 'scrap_metal', 'scrap_metal_plate', 'end_stone',
    'titanium_armor_block', 'washed_titanium_armor_block',
    'titanium_reinforced_armor_block', 'washed_titanium_reinforced_armor_block',
    'titanium_fortified_armor_block', 'washed_titanium_fortified_armor_block',
    'stone_bricks', 'smooth_stone', 'nethersteel_block'
];

// 战斗、支援、空厂房及平台。这里不引入正式袭击的生产设施池。
const UDSD_ARENA_BUILDING_IDS = [
    'kubejs:rapid_autocannon_token', 'kubejs:rapid_heavy_cannon_token',
    'kubejs:artillery_battery_token', 'kubejs:emp_tower_token',
    'kubejs:laser_defense_tower_token', 'kubejs:xhg_towner_token',
    'kubejs:radar_station_token', 'kubejs:surface_bunker_token',
    'kubejs:field_hospital_token', 'kubejs:vehicle_maintenance_center_token',
    'kubejs:armored_hall_32_token', 'kubejs:armored_hall_48_token',
    'kubejs:floating_industrial_platform_token', 'kubejs:advanced_fortress_token'
];

const UDSD_ARENA_REWARD_STATIC_POOLS = {
    version: 2,
    mineral: [
        { id: "minecraft:raw_iron", weight: 28 },
        { id: "create:crushed_raw_iron", weight: 28 },
        { id: "kubejs:polymerized_iron_mineral_gel", weight: 14 },
        { id: "kubejs:electrolyzed_iron_mineral_gel", weight: 14 },
        { id: "minecraft:iron_ingot", weight: 28 },
        { id: "minecraft:raw_copper", weight: 28 },
        { id: "create:crushed_raw_copper", weight: 28 },
        { id: "kubejs:polymerized_copper_mineral_gel", weight: 14 },
        { id: "kubejs:electrolyzed_copper_mineral_gel", weight: 14 },
        { id: "minecraft:copper_ingot", weight: 28 },
        { id: "minecraft:raw_gold", weight: 20 },
        { id: "create:crushed_raw_gold", weight: 20 },
        { id: "kubejs:polymerized_gold_mineral_gel", weight: 10 },
        { id: "kubejs:electrolyzed_gold_mineral_gel", weight: 10 },
        { id: "minecraft:gold_ingot", weight: 20 },
        { id: "mekanism:raw_osmium", weight: 16 },
        { id: "create:crushed_raw_osmium", weight: 16 },
        { id: "kubejs:polymerized_osmium_mineral_gel", weight: 8 },
        { id: "kubejs:electrolyzed_osmium_mineral_gel", weight: 8 },
        { id: "mekanism:ingot_osmium", weight: 16 },
        { id: "mekanism:raw_tin", weight: 20 },
        { id: "create:crushed_raw_tin", weight: 20 },
        { id: "kubejs:polymerized_tin_mineral_gel", weight: 10 },
        { id: "kubejs:electrolyzed_tin_mineral_gel", weight: 10 },
        { id: "mekanism:ingot_tin", weight: 20 },
        { id: "immersiveengineering:raw_lead", weight: 10 },
        { id: "mekanism:raw_lead", weight: 10 },
        { id: "create:crushed_raw_lead", weight: 20 },
        { id: "kubejs:polymerized_lead_mineral_gel", weight: 10 },
        { id: "kubejs:electrolyzed_lead_mineral_gel", weight: 10 },
        { id: "mekanism:ingot_lead", weight: 20 },
        { id: "immersiveengineering:raw_uranium", weight: 12 },
        { id: "create:crushed_raw_uranium", weight: 12 },
        { id: "kubejs:polymerized_uranium_mineral_gel", weight: 6 },
        { id: "kubejs:electrolyzed_uranium_mineral_gel", weight: 6 },
        { id: "immersiveengineering:ingot_uranium", weight: 12 },
        { id: "immersiveengineering:raw_aluminum", weight: 10 },
        { id: "create_tank_defenses:raw_aluminum", weight: 10 },
        { id: "create:crushed_raw_aluminum", weight: 20 },
        { id: "kubejs:polymerized_aluminum_mineral_gel", weight: 10 },
        { id: "kubejs:electrolyzed_aluminum_mineral_gel", weight: 10 },
        { id: "immersiveengineering:ingot_aluminum", weight: 20 },
        { id: "create:raw_zinc", weight: 20 },
        { id: "create:crushed_raw_zinc", weight: 20 },
        { id: "kubejs:polymerized_zinc_mineral_gel", weight: 10 },
        { id: "kubejs:electrolyzed_zinc_mineral_gel", weight: 10 },
        { id: "create:zinc_ingot", weight: 20 },
        { id: "immersiveengineering:raw_nickel", weight: 16 },
        { id: "create:crushed_raw_nickel", weight: 16 },
        { id: "kubejs:polymerized_nickel_mineral_gel", weight: 8 },
        { id: "kubejs:electrolyzed_nickel_mineral_gel", weight: 8 },
        { id: "immersiveengineering:ingot_nickel", weight: 16 },
        { id: "create_tank_defenses:raw_titanium", weight: 10 },
        { id: "create_tank_defenses:crushed_raw_titanium", weight: 10 },
        { id: "kubejs:polymerized_titanium_mineral_gel", weight: 5 },
        { id: "kubejs:electrolyzed_titanium_mineral_gel", weight: 5 },
        { id: "create_tank_defenses:alpha_titanium_ingot", weight: 10 },
        { id: "immersiveengineering:raw_silver", weight: 7 },
        { id: "superbwarfare:raw_silver", weight: 7 },
        { id: "create:crushed_raw_silver", weight: 14 },
        { id: "kubejs:polymerized_silver_mineral_gel", weight: 7 },
        { id: "kubejs:electrolyzed_silver_mineral_gel", weight: 7 },
        { id: "immersiveengineering:ingot_silver", weight: 14 },
        { id: "superbwarfare:scheelite", weight: 10 },
        { id: "superbwarfare:tungsten_powder", weight: 13 },
        { id: "kubejs:polymerized_tungsten_mineral_gel", weight: 5 },
        { id: "kubejs:electrolyzed_tungsten_mineral_gel", weight: 5 },
        { id: "superbwarfare:tungsten_ingot", weight: 10 },
        { id: "minecraft:redstone", weight: 14 },
        { id: "minecraft:glowstone_dust", weight: 12 },
        { id: "minecraft:lapis_lazuli", weight: 10 },
        { id: "mekanism:fluorite_gem", weight: 10 },
        { id: "minecraft:emerald", weight: 8 },
        { id: "minecraft:diamond", weight: 6 },
        { id: "immersiveengineering:dust_saltpeter", weight: 8 },
        { id: "alexscaves:sulfur_dust", weight: 8 },
        { id: "create:powdered_obsidian", weight: 8 },
        { id: "mekanism:dust_sulfur", weight: 8 },
        { id: "mekanism:dust_quartz", weight: 8 },
        { id: "mekanism:dust_bronze", weight: 6 },
        { id: "createbigcannons:nitropowder", weight: 4 },
        { id: "mekanism:dust_refined_obsidian", weight: 4 },
        { id: "create:crushed_raw_platinum", weight: 5 },
        { id: "create:crushed_raw_quicksilver", weight: 5 },
        { id: "kubejs:transmutation_dust", weight: 4 },
        { id: "mekanism:enriched_carbon", weight: 6 },
        { id: "mekanism:enriched_redstone", weight: 6 },
        { id: "mekanism:enriched_diamond", weight: 3 },
        { id: "mekanism:enriched_refined_obsidian", weight: 2 },
        { id: "mekanism:enriched_gold", weight: 4 },
        { id: "mekanism:enriched_tin", weight: 4 },
        { id: "mekanism:enriched_iron", weight: 6 },
        { id: "minecraft:prismarine_shard", weight: 5 },
        { id: "minecraft:prismarine_crystals", weight: 5 },
        { id: "mekanism:yellow_cake_uranium", weight: 4 },
        { id: "mekanism:dirty_netherite_scrap", weight: 1 }
    ],
    special: [
        // 工业蓝图以未鉴定袋形式进入特殊奖励桶，避免奖励系统承担 IE 蓝图 NBT。
        { id: "kubejs:unidentified_blueprint_bag_infantry", weight: 1, min: 1, max: 1 },
        { id: "kubejs:unidentified_blueprint_bag_heavy_weapons", weight: 1, min: 1, max: 1 },
        { id: "kubejs:unidentified_blueprint_bag_vehicle", weight: 1, min: 1, max: 1 },
        { id: "kubejs:unidentified_blueprint_bag_electronics", weight: 1, min: 1, max: 1 },
        { id: "kubejs:unidentified_blueprint_bag_defense", weight: 1, min: 1, max: 1 },
        { id: "minecraft:netherite_scrap", weight: 1, min: 1, max: 6 },
        { id: "mekanism:reprocessed_fissile_fragment", weight: 1, min: 1, max: 6 },
        { id: "alexscaves:tectonic_shard", weight: 1, min: 1, max: 3 },
        { id: "minecraft:sculk_catalyst", weight: 1, min: 1, max: 1 },
        { id: "minecraft:echo_shard", weight: 3, min: 1, max: 3 },
        { id: "minecraft:nautilus_shell", weight: 5, min: 1, max: 6 },
        { id: "minecraft:shulker_shell", weight: 5, min: 1, max: 6 },
        { id: "minecraft:ender_pearl", weight: 5, min: 1, max: 16 },
        { id: "minecraft:ender_eye", weight: 5, min: 1, max: 16 },
        { id: "minecraft:dragon_breath", weight: 2, min: 1, max: 1 },
        { id: "minecraft:ghast_tear", weight: 3, min: 1, max: 1 },
        { id: "minecraft:enchanted_golden_apple", weight: 6, min: 1, max: 3 },
        { id: "minecraft:nether_star", weight: 6, min: 1, max: 3 },
        { id: "mekanism:alloy_infused", weight: 5, min: 1, max: 5 },
        { id: "mekanism:alloy_reinforced", weight: 3, min: 1, max: 3 },
        { id: "mekanism:alloy_atomic", weight: 2, min: 1, max: 2 },
        { id: "minecraft:golden_apple", weight: 6, min: 1, max: 6 },
        // 顶级世界资产改为真正的低概率惊喜；龙蛋每次最多只会出现 1 个。
        { id: "minecraft:dragon_egg", weight: 0.25, min: 1, max: 1 },
        { id: "minecraft:rabbit_foot", weight: 5, min: 1, max: 5 },
        { id: "minecraft:pufferfish", weight: 5, min: 1, max: 5 },
        { id: "minecraft:fermented_spider_eye", weight: 5, min: 1, max: 5 },
        { id: "minecraft:glistering_melon_slice", weight: 5, min: 1, max: 5 },
        { id: "minecraft:magma_cream", weight: 5, min: 1, max: 5 },
        { id: "minecraft:fire_charge", weight: 5, min: 1, max: 5 },
        { id: "minecraft:popped_chorus_fruit", weight: 5, min: 1, max: 5 },
        { id: "minecraft:scute", weight: 5, min: 1, max: 5 },
        { id: "minecraft:apple", weight: 5, min: 1, max: 5 },
        { id: "minecraft:blaze_rod", weight: 3, min: 1, max: 3 },
        // 真菌 BOSS 战场遗留文件；属于怪物战利品，不进入联合基地补给池。
        { id: "spore:documents", weight: 5, min: 1, max: 3 },
        { id: "superbwarfare:ap_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:jhp_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:he_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:silver_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:poisonous_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:longer_wire", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:incendiary_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:micro_missile", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:cupid_arrow", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:riot_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:phase_penetrating_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:blade_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:phosphorus_flame_bullet", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:heal_clip", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:fourth_times_charm", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:subsistence", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:field_doctor", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:regeneration", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:turbo_charger", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:powerful_attraction", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:intelligent_chip", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:backpack_linked_magazine", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:powerful_cooler", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:cast_no_shadows", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:kill_clip", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:gutshot_straight", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:killing_tally", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:head_seeker", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:monster_hunter", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:volt_overload", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:desperado", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:vorpal_weapon", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:magnificent_howl", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:firefly", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:fair_means", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:high_impact_reserves", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:one_two_punch", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:brain_storm", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:battle_of_wits", weight: 1, min: 1, max: 1 },
        { id: "superbwarfare:hand_grenade", weight: 2, min: 1, max: 2 },
        { id: "superbwarfare:rgo_grenade", weight: 2, min: 1, max: 2 },
        { id: "superbwarfare:m18_smoke_grenade", weight: 2, min: 1, max: 2 },
        { id: "kubejs:smoke_arrow", weight: 2, min: 2, max: 4 },
        { id: "kubejs:deep_freeze_arrow", weight: 2, min: 2, max: 4 },
        { id: "kubejs:corrosive_arrow", weight: 2, min: 2, max: 4 },
        { id: "kubejs:trauma_arrow", weight: 2, min: 2, max: 4 },
        { id: "kubejs:shock_arrow", weight: 2, min: 2, max: 4 },
        { id: "kubejs:high_explosive_arrow", weight: 2, min: 2, max: 4 },
        { id: "kubejs:mine_arrow", weight: 2, min: 1, max: 3 },
        { id: "kubejs:jungle_beast_beacon_arrow", weight: 1, min: 1, max: 2 },
        { id: "kubejs:deep_sea_guard_beacon_arrow", weight: 1, min: 1, max: 2 },
        { id: "superbwarfare:claymore_mine", weight: 2, min: 1, max: 2 },
        { id: "superbwarfare:tm_62", weight: 2, min: 1, max: 2 },
        { id: "superbwarfare:ptkm_1r", weight: 2, min: 1, max: 2 },
        { id: "superbwarfare:c4_bomb", weight: 2, min: 1, max: 2 },
        { id: "superbwarfare:blu_43_mine", weight: 2, min: 1, max: 2 },
        { id: "superbwarfare:edd", weight: 2, min: 1, max: 2 },
        { id: "superbwarfare:laser_unit", weight: 3, min: 1, max: 3 },
        { id: "superbwarfare:ancient_cpu", weight: 2, min: 1, max: 2 },
        { id: "kubejs:material_recovery_requester", weight: 2, min: 1, max: 1 },
        { id: "kubejs:biological_spore_bait", weight: 2, min: 1, max: 1 },
        { id: "kubejs:st_technology_recovery_crate", weight: 2, min: 1, max: 1 },
        { id: "kubejs:st_defense_industry_voucher", weight: 2, min: 1, max: 1 },
        { id: "kubejs:call_airborne_elite", weight: 2, min: 1, max: 1 },
        { id: "kubejs:call_mortar_battery", weight: 2, min: 1, max: 1 },
        { id: "kubejs:call_joint_artillery", weight: 2, min: 1, max: 1 },
        { id: "kubejs:call_bomber_strike", weight: 2, min: 1, max: 1 },
        { id: "kubejs:reusable_terraformer_sil", weight: 1, min: 1, max: 1 },
        { id: "kubejs:call_fighter_strike", weight: 1, min: 1, max: 1 },
        { id: "kubejs:call_heavy_mortar", weight: 1, min: 1, max: 1 },
        { id: "kubejs:call_dive_bombing", weight: 1, min: 1, max: 1 },
        { id: "kubejs:call_airborne_squad", weight: 1, min: 1, max: 1 },
        { id: "kubejs:call_minefield_ap", weight: 1, min: 1, max: 1 },
        { id: "kubejs:call_minefield_at", weight: 1, min: 1, max: 1 },
        { id: "kubejs:undead_stop_token", weight: 1, min: 1, max: 1 },
        { id: "kubejs:undead_highlight_token", weight: 1, min: 1, max: 1 },
        { id: "kubejs:base_cryogenic_spore_sweeper", weight: 1, min: 1, max: 1 },
        { id: "kubejs:area_spore_absorber", weight: 1, min: 1, max: 1 },
        { id: "kubejs:reusable_terraformer", weight: 1, min: 1, max: 1 },
        { id: "dragonrise_reforge:mk19", weight: 1, min: 1, max: 1 },
        { id: "dragonrise_reforge:zu23", weight: 1, min: 1, max: 1 },
        { id: "dragonrise_reforge:hj8", weight: 1, min: 1, max: 1 },
        { id: "dragonrise_reforge:9m133", weight: 1, min: 1, max: 1 },
        { id: "dragonrise_reforge:qjz89", weight: 1, min: 1, max: 1 },
        { id: "dragonrise_reforge:dshk", weight: 1, min: 1, max: 1 },
        { id: "dragonrise_reforge:m2", weight: 1, min: 1, max: 1 },
        { id: "refinedstorage:16k_storage_part", weight: 5, min: 1, max: 5 },
        { id: "refinedstorage:64k_storage_part", weight: 2, min: 1, max: 2 },
        { id: "refinedstorage:1024k_fluid_storage_part", weight: 1, min: 1, max: 1 },
        { id: "refinedstorage:4096k_fluid_storage_part", weight: 1, min: 1, max: 1 },
        { id: "ae2:cell_component_16k", weight: 4, min: 1, max: 4 },
        { id: "ae2:cell_component_64k", weight: 2, min: 1, max: 2 },
        { id: "ae2:cell_component_256k", weight: 1, min: 1, max: 1 },
        { id: "immersiveengineering:component_electronic", weight: 5, min: 1, max: 5 },
        { id: "immersiveengineering:component_electronic_adv", weight: 3, min: 1, max: 3 },
        { id: "immersiveengineering:component_steel", weight: 4, min: 1, max: 4 },
        { id: "immersiveengineering:component_iron", weight: 4, min: 1, max: 4 },
        { id: "immersiveengineering:electron_tube", weight: 4, min: 1, max: 4 },
        { id: "immersiveengineering:plate_duroplast", weight: 3, min: 1, max: 3 },
        { id: "mekanism:basic_control_circuit", weight: 4, min: 1, max: 4 },
        { id: "mekanism:advanced_control_circuit", weight: 4, min: 1, max: 4 },
        { id: "mekanism:elite_control_circuit", weight: 3, min: 1, max: 3 },
        { id: "mekanism:ultimate_control_circuit", weight: 1, min: 1, max: 1 },
        { id: "mekanism:hdpe_sheet", weight: 4, min: 1, max: 4 },
        { id: "create:polished_rose_quartz", weight: 6, min: 1, max: 6 },
        { id: "create:electron_tube", weight: 6, min: 1, max: 6 },
        { id: "create:transmitter", weight: 5, min: 1, max: 5 },
        { id: "create:sturdy_sheet", weight: 5, min: 1, max: 5 },
        { id: "create:bar_of_chocolate", weight: 4, min: 1, max: 4 },
        { id: "create:tree_fertilizer", weight: 4, min: 1, max: 4 },
        { id: "create:precision_mechanism", weight: 5, min: 1, max: 5 }
    ]
};

// 建筑维持原四张凭证合计权重 4，地基维持 0.15，原有非建筑物资的抽取概率不变。
UDSD_ARENA_BUILDING_IDS.forEach(id => {
    UDSD_ARENA_REWARD_STATIC_POOLS.special.push({
        id: id, weight: 4 / UDSD_ARENA_BUILDING_IDS.length, min: 1, max: 1
    });
});
UDSD_ARENA_FOUNDATION_SUFFIXES.forEach(suffix => {
    UDSD_ARENA_REWARD_STATIC_POOLS.special.push({
        id: 'kubejs:tactical_foundation_generator_' + suffix,
        weight: 0.15 / UDSD_ARENA_FOUNDATION_SUFFIXES.length, min: 1, max: 1
    });
});

function udsdArenaRewardPatchSporeConfigAndLoadPools(server) {
    // 兼容旧调用点的函数名；现在只返回静态池，绝不触碰文件系统。
    return UDSD_ARENA_REWARD_STATIC_POOLS;
}

function udsdArenaRewardWeightedPick(entries) {
    if (!entries || entries.length <= 0) return null;

    let total = 0;
    for (let i = 0; i < entries.length; i++) {
        total += Math.max(0, Number(entries[i].weight || 0));
    }

    if (!isFinite(total) || total <= 0) {
        return entries[udsdArenaV2RandomInt(0, entries.length - 1)];
    }

    let roll = Math.random() * total;

    for (let i = 0; i < entries.length; i++) {
        roll -= Math.max(0, Number(entries[i].weight || 0));
        if (roll < 0) return entries[i];
    }

    return entries[entries.length - 1];
}

function udsdArenaRewardBuildMineralSlots(server, slotCount, minCount, maxCount) {
    let pools = udsdArenaRewardPatchSporeConfigAndLoadPools(server);
    if (!pools || !pools.mineral || pools.mineral.length <= 0) return [];

    let result = [];

    for (let i = 0; i < slotCount; i++) {
        let entry = udsdArenaRewardWeightedPick(pools.mineral);
        if (!entry) continue;

        result.push({
            id: String(entry.id),
            count: udsdArenaV2RandomInt(minCount, maxCount),
            itemCommand: String(entry.id),
            nbtKey: ''
        });
    }

    return result;
}

function udsdArenaRewardBuildSpecialSlots(server, slotCount) {
    let pools = udsdArenaRewardPatchSporeConfigAndLoadPools(server);
    if (!pools || !pools.special || pools.special.length <= 0) return [];

    let result = [];

    for (let i = 0; i < slotCount; i++) {
        let entry = udsdArenaRewardWeightedPick(pools.special);
        if (!entry) continue;

        let min = Math.max(1, Math.floor(Number(entry.min || 1)));
        let max = Math.max(min, Math.floor(Number(entry.max || min)));

        result.push({
            id: String(entry.id),
            count: udsdArenaV2RandomInt(min, max),
            itemCommand: String(entry.id),
            nbtKey: ''
        });
    }

    return result;
}

function udsdArenaRewardHintName(key) {
    if (key === 'special_cooldown_hint') return '{"text":"联合基地近期已提供过特级奖励","italic":false}';
    if (key === 'master_reward_hint') return '{"text":"提升至大师难度以获取额外奖励","italic":false}';
    return '';
}

function udsdArenaRewardBuildGuanoSlots(slotCount, hintKey) {
    let result = [];
    let key = hintKey || 'master_reward_hint';
    let itemCommand = `alexscaves:guano{display:{Name:'${udsdArenaRewardHintName(key)}'}}`;

    for (let i = 0; i < slotCount; i++) {
        result.push({
            id: 'alexscaves:guano',
            count: 1,
            itemCommand: itemCommand,
            nbtKey: key
        });
    }

    return result;
}

function udsdArenaRewardIsAirLike(id) {
    let s = String(id);
    return (
        s === 'minecraft:air' ||
        s === 'minecraft:cave_air' ||
        s === 'minecraft:void_air'
    );
}

function udsdArenaRewardValidSupport(id) {
    let s = String(id);
    if (udsdArenaRewardIsAirLike(s)) return false;
    if (s === 'minecraft:water' || s === 'minecraft:lava') return false;
    return true;
}

function udsdArenaRewardAirVolumeFree(level, x, y, z, height) {
    if (!level) return false;

    let minY = Number(level.getMinBuildHeight());
    let maxY = Number(level.getMaxBuildHeight());
    if (y < minY || y + height >= maxY) return false;

    // 只要求 2x2xH 空间为空；奖励桶允许悬空，避免复杂战区地形导致“有奖励但没有桶”。
    for (let dx = 0; dx < 2; dx++) {
        for (let dz = 0; dz < 2; dz++) {
            for (let dy = 0; dy < height; dy++) {
                try {
                    let block = level.getBlock(x + dx, y + dy, z + dz);
                    if (!udsdArenaRewardIsAirLike(block.id)) return false;
                } catch (ignored) {
                    return false;
                }
            }
        }
    }

    return true;
}

function udsdArenaRewardVolumeSafe(level, x, y, z, height) {
    if (!udsdArenaRewardAirVolumeFree(level, x, y, z, height)) return false;

    // 地面型安全点仍优先要求四格都有非流体支撑。
    for (let dx = 0; dx < 2; dx++) {
        for (let dz = 0; dz < 2; dz++) {
            try {
                let support = level.getBlock(x + dx, y - 1, z + dz);
                if (!udsdArenaRewardValidSupport(support.id)) return false;
            } catch (ignored) {
                return false;
            }
        }
    }

    return true;
}

function udsdArenaRewardFindSafeOrigin(level, baseX, baseY, baseZ, height) {
    if (!level) return null;

    let bx = udsdArenaV2Finite(baseX, 0);
    let by = udsdArenaV2Finite(baseY, 64);
    let bz = udsdArenaV2Finite(baseZ, 0);

    for (let attempt = 0; attempt < UDSD_ARENA_REWARD.SAFE_ATTEMPTS; attempt++) {
        // 不再使用三角函数；与 Boss NaN 修复一致，采用有限整数偏移。
        const offsets = [
            [5, 0], [-5, 0], [0, 5], [0, -5],
            [5, 5], [-5, 5], [5, -5], [-5, -5],
            [8, 3], [-8, -3]
        ];
        let pair = offsets[attempt % offsets.length];
        let x = Math.floor(bx + pair[0]);
        let z = Math.floor(bz + pair[1]);

        // 第一优先：玩家/死亡点附近上方 2~5 格的完整空气体积。
        // 奖励桶可以悬空，不再因为山坡、弹坑、菌毯等无法形成 2x2 平整地面而直接转掉落物。
        let floatY = Math.floor(by) + 2 + (attempt % 4);
        if (udsdArenaRewardAirVolumeFree(level, x, floatY, z, height)) {
            return { x: x, y: floatY, z: z };
        }

        // 第二优先：继续保留原来的向下找平整地面逻辑。
        let startY = Math.floor(by) + 2;
        for (let down = 0; down <= UDSD_ARENA_REWARD.SAFE_DOWN_SCAN; down++) {
            let y = startY - down;
            if (udsdArenaRewardVolumeSafe(level, x, y, z, height)) {
                return { x: x, y: y, z: z };
            }
        }
    }

    return null;
}

function udsdArenaRewardBarrelPositions(origin, height) {
    let positions = [];

    for (let dy = 0; dy < height; dy++) {
        for (let dx = 0; dx < 2; dx++) {
            for (let dz = 0; dz < 2; dz++) {
                positions.push({
                    x: origin.x + dx,
                    y: origin.y + dy,
                    z: origin.z + dz,
                    layer: dy
                });
            }
        }
    }

    return positions;
}

function udsdArenaRewardPlaceAndFill(server, level, positions, barrelSlots) {
    if (!server || !level || !positions || !barrelSlots) return false;
    if (positions.length !== barrelSlots.length) return false;

    for (let i = 0; i < positions.length; i++) {
        let p = positions[i];
        try {
            level.getBlock(p.x, p.y, p.z).set(UDSD_ARENA_REWARD.BARREL_BLOCK);
        } catch (e) {
            console.error(`[UDSD][ArenaReward] 奖励桶放置失败 @ ${p.x},${p.y},${p.z}: ${e}`);
            return false;
        }
    }

    // 每 Tick 只填一个桶（27条 item replace），避免多人 Boss 同时死亡时把全部命令压在一个 Tick。
    for (let i = 0; i < positions.length; i++) {
        let p = positions[i];
        let slots = barrelSlots[i] || [];

        server.scheduleInTicks(i + 1, () => {
            try {
                if (String(level.getBlock(p.x, p.y, p.z).id) !== UDSD_ARENA_REWARD.BARREL_BLOCK) {
                    console.warn(`[UDSD][ArenaReward] 奖励桶在填充前已不存在 @ ${p.x},${p.y},${p.z}`);
                    return;
                }

                for (let slot = 0; slot < Math.min(27, slots.length); slot++) {
                    let stack = slots[slot];
                    if (!stack) continue;

                    server.runCommandSilent(
                        `execute in ${String(level.dimension)} run item replace block ` +
                        `${p.x} ${p.y} ${p.z} container.${slot} with ` +
                        `${stack.itemCommand || stack.id} ${Math.max(1, Math.floor(Number(stack.count) || 1))}`
                    );
                }
            } catch (e) {
                console.error(`[UDSD][ArenaReward] 奖励桶填充失败 @ ${p.x},${p.y},${p.z}: ${e}`);
            }
        });
    }

    return true;
}

function udsdArenaRewardMergeForDrop(allSlots) {
    let totals = {};

    (allSlots || []).forEach(stack => {
        if (!stack) return;

        let key =
            String(stack.itemCommand || stack.id) +
            '|' +
            String(stack.nbtKey || '');

        if (!totals[key]) {
            totals[key] = {
                id: String(stack.id),
                itemCommand: String(stack.itemCommand || stack.id),
                nbtKey: String(stack.nbtKey || ''),
                total: 0
            };
        }

        totals[key].total += Math.max(1, Math.floor(Number(stack.count) || 1));
    });

    let result = [];

    Object.keys(totals).forEach(key => {
        let data = totals[key];
        let left = Math.max(0, Math.floor(Number(data.total) || 0));

        while (left > 0) {
            let count = Math.min(64, left);
            result.push({
                id: data.id,
                itemCommand: data.itemCommand,
                nbtKey: data.nbtKey,
                count: count
            });
            left -= count;
        }
    });

    return result;
}

function udsdArenaRewardItemEntityNbt(stack) {
    let count = Math.max(1, Math.min(64, Math.floor(Number(stack.count) || 1)));

    let hintName = udsdArenaRewardHintName(stack.nbtKey);
    if (hintName) {
        return (
            `{PickupDelay:10s,Item:{id:"alexscaves:guano",Count:${count}b,` +
            `tag:{display:{Name:'${hintName}'}}}}`
        );
    }

    return `{PickupDelay:10s,Item:{id:"${String(stack.id)}",Count:${count}b}}`;
}

function udsdArenaRewardSpray(server, level, allSlots, x, y, z) {
    if (!server || !level) return;

    let stacks = udsdArenaRewardMergeForDrop(allSlots);

    // 每 Tick 最多释放 16 个 ItemEntity，避免异常奖励池一次性制造过多实体。
    for (let i = 0; i < stacks.length; i++) {
        let stack = stacks[i];
        let delay = Math.floor(i / 16);

        server.scheduleInTicks(delay, () => {
            let ox = (Math.random() - 0.5) * 1.2;
            let oz = (Math.random() - 0.5) * 1.2;

            server.runCommandSilent(
                `execute in ${String(level.dimension)} run summon minecraft:item ` +
                `${(Number(x) + ox).toFixed(3)} ${(Number(y) + 0.5).toFixed(3)} ${(Number(z) + oz).toFixed(3)} ` +
                udsdArenaRewardItemEntityNbt(stack)
            );
        });
    }
}

function udsdArenaRewardFlatten(barrels) {
    let all = [];
    (barrels || []).forEach(slots => {
        (slots || []).forEach(stack => all.push(stack));
    });
    return all;
}

function udsdArenaRewardOnlineParticipants(server, arena) {
    let result = [];

    (arena.participants || []).forEach(p => {
        let player = udsdArenaV2FindPlayer(server, p.uuid);
        if (
            player &&
            player.isAlive() &&
            String(player.level.dimension) === String(arena.dim)
        ) {
            result.push(player);
        }
    });

    return result;
}

function udsdArenaRewardStackToBlockEntityTag(stack, slot) {
    let count = Math.max(1, Math.min(64, Math.floor(Number(stack && stack.count) || 1)));
    let tag = {
        Slot: Math.max(0, Math.min(26, Math.floor(Number(slot) || 0))),
        id: String(stack && stack.id ? stack.id : 'minecraft:air'),
        Count: count
    };

    let hintName = stack && udsdArenaRewardHintName(stack.nbtKey);
    if (hintName) {
        tag.tag = {
            display: {
                Name: hintName
            }
        };
    }

    return tag;
}

function udsdArenaRewardDirectPositions(entity, barrelCount) {
    let bx = Math.floor(udsdArenaV2Finite(entity && entity.x, 0));
    let by = Math.floor(udsdArenaV2Finite(entity && entity.y, 64));
    let bz = Math.floor(udsdArenaV2Finite(entity && entity.z, 0));

    let height = barrelCount >= 8 ? 2 : 1;
    return udsdArenaRewardBarrelPositions({ x: bx, y: by, z: bz }, height);
}

function udsdArenaRewardClearPlacedBarrels(level, positions) {
    if (!level || !positions) return;
    for (let i = 0; i < positions.length; i++) {
        let p = positions[i];
        try {
            if (String(level.getBlock(p.x, p.y, p.z).id) === UDSD_ARENA_REWARD.BARREL_BLOCK) {
                level.getBlock(p.x, p.y, p.z).set('minecraft:air');
            }
        } catch (ignored) {
        }
    }
}

function udsdArenaRewardPlaceDirectAt(level, anchor, barrelSlots, label, locationLabel) {
    if (!level || !anchor || !barrelSlots || barrelSlots.length <= 0) return false;

    let positions = udsdArenaRewardDirectPositions(anchor, barrelSlots.length);
    if (positions.length !== barrelSlots.length) return false;

    // 第一步：完全照 dailyjob 的稳定逻辑，直接把目标位置的方块设为木桶。
    for (let i = 0; i < positions.length; i++) {
        let p = positions[i];
        try {
            let block = level.getBlock(p.x, p.y, p.z);
            block.set(UDSD_ARENA_REWARD.BARREL_BLOCK);

            if (String(level.getBlock(p.x, p.y, p.z).id) !== UDSD_ARENA_REWARD.BARREL_BLOCK) {
                console.warn(
                    `[UDSD][ArenaReward] ${label} 木桶放置后校验失败 @ ${p.x},${p.y},${p.z}`
                );
                udsdArenaRewardClearPlacedBarrels(level, positions);
                return false;
            }
        } catch (e) {
            console.error(
                `[UDSD][ArenaReward] ${label} 木桶直接放置失败 @ ${p.x},${p.y},${p.z}: ${e}`
            );
            udsdArenaRewardClearPlacedBarrels(level, positions);
            return false;
        }
    }

    // 第二步：与 dailyjob 的 mergeEntityData 做法一致，一次性写入 Items。
    for (let i = 0; i < positions.length; i++) {
        let p = positions[i];
        let slots = barrelSlots[i] || [];

        try {
            let items = [];
            for (let slot = 0; slot < Math.min(27, slots.length); slot++) {
                if (!slots[slot]) continue;
                items.push(udsdArenaRewardStackToBlockEntityTag(slots[slot], slot));
            }

            let block = level.getBlock(p.x, p.y, p.z);
            block.mergeEntityData({
                Items: items
            });
        } catch (e) {
            console.error(
                `[UDSD][ArenaReward] ${label} 木桶内容写入失败 @ ${p.x},${p.y},${p.z}: ${e}`
            );
            udsdArenaRewardClearPlacedBarrels(level, positions);
            return false;
        }
    }

    console.info(
        `[UDSD][ArenaReward] ${label} 已生成于${String(locationLabel || '指定位置')}` +
        ` base=(${positions[0].x},${positions[0].y},${positions[0].z}) barrels=${positions.length}`
    );
    return true;
}

function udsdArenaRewardPlaceDirectAtDeath(level, entity, barrelSlots, label) {
    return udsdArenaRewardPlaceDirectAt(
        level,
        entity,
        barrelSlots,
        label,
        '死亡位置'
    );
}

function udsdArenaRewardFindAirdropOrigin(level, centerX, centerZ, height) {
    if (!level) return null;

    let cx = Math.floor(udsdArenaV2Finite(centerX, 0));
    let cz = Math.floor(udsdArenaV2Finite(centerZ, 0));
    let minY = Math.floor(Number(level.getMinBuildHeight()));
    let maxY = Math.floor(Number(level.getMaxBuildHeight()));
    if (!isFinite(minY) || !isFinite(maxY) || maxY <= minY) return null;

    // 与 news / homecheck 的日常空投一样，只在中心附近 3x3 范围内检查已加载地表。
    // 必须使用 2x2 占地区域四根柱子的最高方块，而不能继续向下寻找“平整支撑面”。
    // 否则屋顶不完整或不平整时，算法会越过屋顶，把奖励放到基地内部地板上。
    const offsets = [
        [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1],
        [1, 1], [-1, 1], [1, -1], [-1, -1]
    ];

    for (let i = 0; i < offsets.length; i++) {
        let x = cx + offsets[i][0];
        let z = cz + offsets[i][1];
        if (
            !udsdArenaV2ChunkLoaded(level, x, 64, z) ||
            !udsdArenaV2ChunkLoaded(level, x + 1, 64, z + 1)
        ) continue;

        let footprintTop = null;
        for (let dx = 0; dx < 2; dx++) {
            for (let dz = 0; dz < 2; dz++) {
                let columnTop = null;
                for (let y = maxY - 1; y >= minY; y--) {
                    let blockId = String(level.getBlock(x + dx, y, z + dz).id);
                    if (!udsdArenaRewardIsAirLike(blockId)) {
                        columnTop = y;
                        break;
                    }
                }
                if (columnTop !== null && (footprintTop === null || columnTop > footprintTop)) {
                    footprintTop = columnTop;
                }
            }
        }

        if (footprintTop === null) continue;
        let originY = footprintTop + 1;

        // 四根柱子中最高方块的上方必须容得下完整木桶组；
        // 不要求四格地面同高，允许桶组在不平整屋顶上方局部悬空。
        if (udsdArenaRewardAirVolumeFree(level, x, originY, z, height)) {
            return { x: x, y: originY, z: z };
        }
    }

    return null;
}

function udsdArenaRewardResolveSettlementDrop(server, player, barrelCount) {
    if (!server || !player || !player.persistentData) return null;
    let data = player.persistentData;
    if (!data.getBoolean('hasSettlement')) return null;

    let settlementX = Number(data.settlementX);
    let settlementZ = Number(data.settlementZ);
    if (!isFinite(settlementX) || !isFinite(settlementZ)) return null;

    let settlementDim = String(data.settlementDim || 'minecraft:overworld');
    let targetLevel = server.getLevel(settlementDim);
    if (!targetLevel) return null;

    let center = null;
    if (
        settlementDim === 'minecraft:overworld' &&
        typeof global.resolvePortableAirdropCenter === 'function'
    ) {
        // 有便携式空投信标时沿用 news / homecheck 的优先级；区块未加载时不强加载。
        center = global.resolvePortableAirdropCenter(
            player,
            targetLevel,
            settlementX,
            settlementZ,
            false
        );
    } else {
        center = { x: settlementX, z: settlementZ, usesPortableBeacon: false };
    }
    if (!center) return null;

    let height = barrelCount >= 8 ? 2 : 1;
    let origin = udsdArenaRewardFindAirdropOrigin(
        targetLevel,
        center.x,
        center.z,
        height
    );
    if (!origin) return null;

    return {
        level: targetLevel,
        origin: origin,
        usesPortableBeacon: Boolean(center.usesPortableBeacon)
    };
}

function udsdArenaRewardFindPlayerFootOrigin(player, barrelCount) {
    if (!player || !player.level) return null;
    let height = barrelCount >= 8 ? 2 : 1;
    let px = Math.floor(udsdArenaV2Finite(player.x, 0));
    let py = Math.floor(udsdArenaV2Finite(player.y, 64));
    let pz = Math.floor(udsdArenaV2Finite(player.z, 0));

    // 优先紧贴玩家脚边，避免直接把木桶生成进玩家碰撞箱。
    const offsets = [
        [1, 0], [-2, 0], [0, 1], [0, -2],
        [1, 1], [-2, 1], [1, -2], [-2, -2]
    ];
    for (let i = 0; i < offsets.length; i++) {
        let x = px + offsets[i][0];
        let z = pz + offsets[i][1];
        if (udsdArenaRewardVolumeSafe(player.level, x, py, z, height)) {
            return { x: x, y: py, z: z };
        }
    }

    return udsdArenaRewardFindSafeOrigin(player.level, px, py, pz, height);
}

function udsdArenaRewardDropUnderPlayer(server, player, fallbackLevel, entity, barrels, label) {
    let all = udsdArenaRewardFlatten(barrels);

    if (player) {
        let level = player.level || fallbackLevel;
        let px = udsdArenaV2Finite(player.x, entity ? entity.x : 0);
        let py = udsdArenaV2Finite(player.y, entity ? entity.y : 64) - 0.35;
        let pz = udsdArenaV2Finite(player.z, entity ? entity.z : 0);

        udsdArenaRewardSpray(server, level, all, px, py, pz);
        player.tell(
            Text.yellow(
                `[空投故障]奖励木桶无法直接生成，联合基地已将奖励投放至${player.username}脚下。`
            )
        );
        console.warn(
            `[UDSD][ArenaReward] ${label} 木桶生成失败，奖励改投玩家脚下` +
            ` player=${player.username} pos=(${Math.floor(px)},${Math.floor(py)},${Math.floor(pz)})`
        );
        return;
    }

    // 极端情况：没有任何在线玩家，只能保底放在 Boss 死亡点。
    udsdArenaRewardSpray(
        server,
        fallbackLevel,
        all,
        entity ? entity.x : 0,
        entity ? entity.y : 64,
        entity ? entity.z : 0
    );
    console.warn(`[UDSD][ArenaReward] ${label} 无在线玩家，奖励改投死亡点。`);
}

function udsdArenaRewardNotifyCommanderAssignment(server, arena, recipient, randomAssignment, destination) {
    if (!server || !arena) return;
    let recipientName = recipient ? String(recipient.username) : '未知参与者';
    let assignmentText = randomAssignment
        ? `无法确认强袭先锋的最终击杀者，联合基地已从参与名单中随机指定${recipientName}接收奖励。`
        : `强袭先锋由${recipientName}完成最终击杀，联合基地已将阶段奖励分配给该玩家。`;
    let destinationText = destination
        ? `奖励投送位置：${String(destination)}。`
        : '';

    (arena.participants || []).forEach(participant => {
        let player = udsdArenaV2FindPlayer(server, participant.uuid);
        if (player) {
            player.tell(Text.gold(`[联合基地] ${assignmentText}${destinationText}`));
        }
    });
}

function udsdArenaRewardGenerateCommander(
    server,
    level,
    entity,
    arena,
    recipient,
    randomAssignment
) {
    if (!server || !level || !entity || !arena) return false;
    if (arena.commanderRewardGenerated) return true;

    let barrels = [];
    for (let i = 0; i < 4; i++) {
        barrels.push(
            udsdArenaRewardBuildMineralSlots(
                server,
                27,
                UDSD_ARENA_REWARD.COMMANDER_MIN,
                UDSD_ARENA_REWARD.COMMANDER_MAX
            )
        );
    }

    if (barrels.some(slots => slots.length !== 27)) {
        console.error('[UDSD][ArenaReward] 【强袭先锋】矿物奖励池未就绪。');
        return false;
    }

    console.info(
        `[UDSD][ArenaReward] 【强袭先锋】奖励开始生成 arena=${arena.id}` +
        ` death=(${Math.floor(entity.x)},${Math.floor(entity.y)},${Math.floor(entity.z)})`
    );

    // 第一优先：投送到最终击杀者（或随机获奖参与者）的定居点空投区域。
    let settlementDrop = udsdArenaRewardResolveSettlementDrop(server, recipient, barrels.length);
    if (
        settlementDrop &&
        udsdArenaRewardPlaceDirectAt(
            settlementDrop.level,
            settlementDrop.origin,
            barrels,
            '【强袭先锋】4矿物桶',
            settlementDrop.usesPortableBeacon ? '获奖玩家专用空投坐标' : '获奖玩家定居点'
        )
    ) {
        udsdArenaRewardNotifyCommanderAssignment(
            server,
            arena,
            recipient,
            Boolean(randomAssignment),
            settlementDrop.usesPortableBeacon ? '获奖玩家的专用空投坐标' : '获奖玩家的定居点'
        );
        arena.commanderRewardGenerated = true;
        return true;
    }

    // 第二优先：定居点未加载或没有足够空间时，投送到获奖玩家当前脚边。
    let playerOrigin = udsdArenaRewardFindPlayerFootOrigin(recipient, barrels.length);
    if (
        recipient &&
        playerOrigin &&
        udsdArenaRewardPlaceDirectAt(
            recipient.level,
            playerOrigin,
            barrels,
            '【强袭先锋】4矿物桶',
            '获奖玩家当前位置脚边'
        )
    ) {
        udsdArenaRewardNotifyCommanderAssignment(
            server,
            arena,
            recipient,
            Boolean(randomAssignment),
            '获奖玩家当前位置脚边（定居点未加载或无法安全投放）'
        );
        arena.commanderRewardGenerated = true;
        return true;
    }

    // 最后回退到旧方案：在强袭先锋死亡位置形成 2x2 木桶。
    if (udsdArenaRewardPlaceDirectAtDeath(level, entity, barrels, '【强袭先锋】4矿物桶')) {
        udsdArenaRewardNotifyCommanderAssignment(
            server,
            arena,
            recipient,
            Boolean(randomAssignment),
            '强袭先锋死亡位置（前两级投送失败）'
        );
        arena.commanderRewardGenerated = true;
        return true;
    }

    // 死亡位置也无法放置时保留散落物兜底。
    udsdArenaRewardDropUnderPlayer(
        server,
        recipient,
        level,
        entity,
        barrels,
        '【强袭先锋】4矿物桶'
    );
    udsdArenaRewardNotifyCommanderAssignment(
        server,
        arena,
        recipient,
        Boolean(randomAssignment),
        recipient ? '获奖玩家脚下的散落物' : '强袭先锋死亡位置的散落物'
    );

    arena.commanderRewardGenerated = true;
    return true;
}

function udsdArenaRewardGenerateBoss(server, level, entity, entry) {
    if (!server || !level || !entity || !entry) return false;
    if (entry.rewardGenerated) return true;

    // 按个人 Boss 归属 UUID 记录现实时间，离线时也能正常结算。
    let ownerUuid = String(entry.ownerUuid);
    let cooldowns = server.persistentData.getCompound(UDSD_ARENA_REWARD.BOSS_SPECIAL_COOLDOWN_KEY);
    let remainingMs = Number(cooldowns.getLong(ownerUuid)) - Date.now();
    let onCooldown = remainingMs > 0;

    let isMaster = String(entry.difficulty) === 'master';
    let mineralMin = isMaster
        ? UDSD_ARENA_REWARD.MASTER_MIN
        : UDSD_ARENA_REWARD.LOW_MIN;
    let mineralMax = isMaster
        ? UDSD_ARENA_REWARD.MASTER_MAX
        : UDSD_ARENA_REWARD.LOW_MAX;

    let barrels = [];

    for (let i = 0; i < 4; i++) {
        barrels.push(udsdArenaRewardBuildMineralSlots(server, 27, mineralMin, mineralMax));
    }

    // 上层保留各难度原有的特殊奖励位置，冷却期间只替换这些位置。
    let specialIndex = isMaster ? -1 : udsdArenaV2RandomInt(0, 3);
    for (let i = 0; i < 4; i++) {
        if (!isMaster && i !== specialIndex) {
            barrels.push(udsdArenaRewardBuildGuanoSlots(27));
        } else if (onCooldown) {
            barrels.push(udsdArenaRewardBuildGuanoSlots(27, 'special_cooldown_hint'));
        } else {
            barrels.push(udsdArenaRewardBuildSpecialSlots(server, 27));
        }
    }

    if (barrels.length !== 8 || barrels.some(slots => slots.length !== 27)) {
        console.error(
            `[UDSD][ArenaReward] 个人 Boss 奖励池未就绪 boss=${entry.name} owner=${entry.ownerName}`
        );
        return false;
    }

    console.info(
        `[UDSD][ArenaReward] 个人 Boss 奖励开始生成 boss=${entry.name}` +
        ` owner=${entry.ownerName} death=(${Math.floor(entity.x)},${Math.floor(entity.y)},${Math.floor(entity.z)})`
    );

    let owner = udsdArenaV2FindPlayer(server, ownerUuid);
    let label = `个人 Boss ${entry.name} 8桶`;
    let supplies = onCooldown ? '矿物材料' : '矿物材料和额外战斗补给';
    let deliveryMessage = udsdArenaRewardDeliverBoss(server, level, entity, owner, barrels, label, supplies);
    entry.rewardGenerated = true;

    if (!onCooldown) {
        let durationMs = UDSD_ARENA_REWARD.BOSS_SPECIAL_COOLDOWN_MINUTES * 60 * 1000;
        cooldowns.putLong(ownerUuid, Date.now() + durationMs);
        server.persistentData.put(UDSD_ARENA_REWARD.BOSS_SPECIAL_COOLDOWN_KEY, cooldowns);
    }

    if (owner && deliveryMessage) owner.tell(deliveryMessage);
    if (owner && onCooldown) {
        let remainingMinutes = Math.ceil(remainingMs / 60000);
        let replacementCount = isMaster ? 4 : 1;
        owner.tell(Text.yellow(
            `[脑块竞技场] 特级奖励冷却中，约剩 ${remainingMinutes} 分钟。上层 ${replacementCount} 个特级桶已改为冷却提示，基础矿物照常发放。`
        ));
    }
    return true;
}

function udsdArenaRewardDeliverBoss(server, level, entity, owner, barrels, label, supplies) {
    // 第一优先：沿用 news / homecheck 的日常空投中心规则，不强加载区块。
    let settlementDrop = udsdArenaRewardResolveSettlementDrop(server, owner, barrels.length);
    if (
        settlementDrop &&
        udsdArenaRewardPlaceDirectAt(
            settlementDrop.level,
            settlementDrop.origin,
            barrels,
            label,
            settlementDrop.usesPortableBeacon ? '专用空投坐标' : '玩家定居点'
        )
    ) {
        return Text.gold(`联合基地已将原型生物的${supplies}投送至你的定居点空投区域。`);
    }

    // 定居点无法投送时，依次尝试玩家脚边、Boss 死亡位置和散落物投送。
    let playerOrigin = udsdArenaRewardFindPlayerFootOrigin(owner, barrels.length);
    if (
        owner &&
        playerOrigin &&
        udsdArenaRewardPlaceDirectAt(owner.level, playerOrigin, barrels, label, '玩家当前位置脚边')
    ) {
        return Text.yellow(
            `定居点空投区域未加载或没有足够安全空间，联合基地已将原型生物的${supplies}投送至你脚边。`
        );
    }

    if (udsdArenaRewardPlaceDirectAtDeath(level, entity, barrels, label)) {
        return Text.yellow(
            `定居点与当前位置均无法接收空投，原型生物的${supplies}已投放至原型生物死亡位置。`
        );
    }

    udsdArenaRewardDropUnderPlayer(server, owner, level, entity, barrels, label);
    return null;
}

// Server loaded 时只报告静态奖励池状态；不执行任何文件 IO。
ServerEvents.loaded(event => {
    udsdArenaV2EnsureHighlightTeams(event.server);
    console.info(`[UDSD][ArenaReward] 静态奖励池已就绪：mineral=${UDSD_ARENA_REWARD_STATIC_POOLS.mineral.length}, special=${UDSD_ARENA_REWARD_STATIC_POOLS.special.length}`);
});


// ======================================================
// Brain Remnants 难度规则
// 普通 / 专家 / Master 均允许原生点燃并生成 Arena Tendril。
// KJS 不再拦截右键；普通档在个人 Boss 逻辑中按 expert 档处理。
// ======================================================


// ======================================================
// 基础工具
// ======================================================
function udsdArenaV2DefaultState() {
    return {
        version: UDSD_ARENA_V2.VERSION,
        arenas: {},
        bosses: {},
        locks: {},
        tendrils: {}
    };
}

function udsdArenaV2TendrilArenaId(record) {
    if (!record) return '';
    if (typeof record === 'object') return String(record.arenaId || record.status || '');
    return String(record);
}

function udsdArenaV2RemoveTendrilRecord(server, state, tendrilUuid, record, now) {
    let arenaId = udsdArenaV2TendrilArenaId(record);
    let arena = arenaId ? state.arenas[arenaId] : null;
    if (arenaId) udsdArenaV2ClearArenaFireControllers(arenaId, state);
    if (arenaId) udsdArenaV2ClearHohlfresserGuardsForArena(arenaId);

    // 已加载的过期触手立即移除；未加载触手会在下次进入实体表时由 spawned 事件移除。
    if (server && arena) {
        try {
            let level = server.getLevel(String(arena.dim));
            let tendril = level ? level.getEntity(String(tendrilUuid)) : null;
            if (tendril && tendril.isAlive()) tendril.discard();
        } catch (ignored) {
        }
    }

    delete state.tendrils[String(tendrilUuid)];

    if (!arenaId || arenaId === 'cancelled' || arenaId === 'initialized') return;

    // Tendril 记录失效时一并回收对应 Arena 与已经解除的玩家锁，
    // 避免 arenas / locks 绕过触手注册表上限继续永久增长。
    if (state.arenas[arenaId]) delete state.arenas[arenaId];

    Object.keys(state.locks).forEach(key => {
        let lock = state.locks[key];
        if (lock && String(lock.arenaId || '') === arenaId) delete state.locks[key];
    });

    // 理论上战斗不会持续一个游戏日。若仍有残留 Boss，将其标记为无奖励失效；
    // 实体下次加载时会被现有 orphan/pending 检查移除。
    Object.keys(state.bosses).forEach(uuid => {
        let boss = state.bosses[uuid];
        if (!boss || String(boss.arenaId || '') !== arenaId) return;
        boss.status = 'discarded';
        boss.pendingDiscard = true;
        boss.completedAt = Number(now);
        boss.cleanupAfter = Number(now) + UDSD_ARENA_V2.CLEANUP_TOMBSTONE_TICKS;
    });
}

function udsdArenaV2ExpireTendrilSilently(server, state, entity, record, now, source, reason) {
    if (!entity) return false;

    let uuid = entity.uuid.toString();
    let existingId = String(entity.persistentData.udsdArenaV2ArenaId || '');
    let effectiveRecord = record;
    if (!effectiveRecord && existingId) {
        effectiveRecord = { arenaId: existingId, createdAt: 0, expiresAt: 0 };
    }

    console.warn(
        `[UDSD][ArenaV2] TENDRIL_FORCE_REMOVE uuid=${uuid}` +
        ` source=${String(source || 'unknown')} reason=${String(reason || 'expired')}` +
        ` now=${Number(now)}`
    );

    if (effectiveRecord) {
        udsdArenaV2RemoveTendrilRecord(server, state, uuid, effectiveRecord, now);
    } else {
        delete state.tendrils[uuid];
    }

    try {
        entity.persistentData.udsdArenaV2TendrilCancelled = true;
        entity.discard();
    } catch (e) {
        console.error(`[UDSD][ArenaV2] 强制移除触手失败 uuid=${uuid}: ${e}`);
    }
    return true;
}
function udsdArenaV2PruneTendrils(server, state, now) {
    if (!state || !state.tendrils) return false;
    let changed = false;
    let rows = [];
    let keys = Object.keys(state.tendrils);

    for (let i = 0; i < keys.length; i++) {
        let uuid = String(keys[i]);
        let raw = state.tendrils[uuid];
        let arenaId = udsdArenaV2TendrilArenaId(raw);
        let arena = arenaId ? state.arenas[arenaId] : null;
        let createdAt = raw && typeof raw === 'object'
            ? Number(raw.createdAt || 0)
            : Number(arena && arena.createdAt || 0);

        // 旧版或损坏记录没有可信时间戳时不得续命，直接静默回收。
        if (!isFinite(createdAt) || createdAt <= 0) {
            console.warn(
                `[UDSD][ArenaV2] TENDRIL_FORCE_REMOVE uuid=${uuid}` +
                ` source=registry reason=missing_timestamp now=${Number(now)}`
            );
            udsdArenaV2RemoveTendrilRecord(server, state, uuid, raw, now);
            changed = true;
            continue;
        }

        // 截止时间始终由创建时间和当前 TTL 重算，防止旧版 3 日期限继续生效。
        let expiresAt = createdAt + UDSD_ARENA_V2.TENDRIL_TTL_TICKS;
        let normalized = {
            arenaId: arenaId,
            createdAt: createdAt,
            expiresAt: expiresAt
        };

        if (!raw || typeof raw !== 'object' ||
            Number(raw.createdAt || 0) !== createdAt ||
            Number(raw.expiresAt || 0) !== expiresAt ||
            String(raw.arenaId || '') !== arenaId) {
            state.tendrils[uuid] = normalized;
            changed = true;
        }

        if (Number(now) >= expiresAt) {
            console.warn(
                `[UDSD][ArenaV2] TENDRIL_FORCE_REMOVE uuid=${uuid}` +
                ` source=registry reason=ttl_expired now=${Number(now)} expiresAt=${expiresAt}`
            );
            udsdArenaV2RemoveTendrilRecord(server, state, uuid, normalized, now);
            changed = true;
            continue;
        }

        rows.push({ uuid: uuid, record: normalized });
    }

    rows.sort((a, b) => {
        let byCreated = Number(b.record.createdAt) - Number(a.record.createdAt);
        if (byCreated !== 0) return byCreated;
        return Number(b.record.expiresAt) - Number(a.record.expiresAt);
    });

    for (let i = UDSD_ARENA_V2.TENDRIL_REGISTRY_LIMIT; i < rows.length; i++) {
        let row = rows[i];
        console.warn(
            `[UDSD][ArenaV2] TENDRIL_FORCE_REMOVE uuid=${row.uuid}` +
            ` source=registry reason=registry_limit now=${Number(now)}`
        );
        udsdArenaV2RemoveTendrilRecord(server, state, row.uuid, row.record, now);
        changed = true;
    }

    return changed;
}

function udsdArenaV2RecordTendril(state, uuid, arenaId, now) {
    state.tendrils[String(uuid)] = {
        arenaId: String(arenaId || ''),
        createdAt: Number(now),
        expiresAt: Number(now) + UDSD_ARENA_V2.TENDRIL_TTL_TICKS
    };
}

function udsdArenaV2LoadState(server) {
    if (UDSD_ARENA_V2_CACHE) return UDSD_ARENA_V2_CACHE;

    let state = null;
    try {
        let raw = server.persistentData.getString(UDSD_ARENA_V2.STATE_KEY);
        if (raw) {
            let rawText = String(raw);
            try {
                state = JSON.parse(rawText);
            } catch (firstError) {
                // 兼容早期 NaN 坐标版本留下的非法 JSON，不再因为一个 NaN 清空整套 Arena registry。
                let repaired = rawText
                    .replace(/\bNaN\b/g, 'null')
                    .replace(/\bInfinity\b/g, 'null')
                    .replace(/\b-Infinity\b/g, 'null');
                state = JSON.parse(repaired);
                console.warn('[UDSD][ArenaV2] 已修复旧版持久化状态中的 NaN/Infinity。');
            }
        }
    } catch (e) {
        console.error(`[UDSD][ArenaV2] 读取持久化状态失败，将使用空状态: ${e}`);
    }

    if (!state || typeof state !== 'object') state = udsdArenaV2DefaultState();
    if (!state.arenas) state.arenas = {};
    if (!state.bosses) state.bosses = {};
    if (!state.locks) state.locks = {};
    if (!state.tendrils) state.tendrils = {};
    let migrationNow = udsdArenaV2GameTime(null, server);
    Object.keys(state.arenas).forEach(id => {
        let arena = state.arenas[id];
        // 清除旧版“优于预期”奖励机制遗留字段；二阶段清场由独立状态负责。
        if (arena) {
            delete arena.outperformPending;
            delete arena.outperformResolved;
            delete arena.outperformRewardGenerated;
        }
        if (arena && arena.tendrilUuid && !state.tendrils[String(arena.tendrilUuid)]) {
            let createdAt = Number(arena.createdAt || 0);
            state.tendrils[String(arena.tendrilUuid)] = {
                arenaId: String(id),
                createdAt: createdAt,
                expiresAt: createdAt + UDSD_ARENA_V2.TENDRIL_TTL_TICKS
            };
        }
    });
    state.version = UDSD_ARENA_V2.VERSION;

    UDSD_ARENA_V2_CACHE = state;
    if (udsdArenaV2PruneTendrils(server, state, migrationNow)) {
        udsdArenaV2SaveState(server, state);
    }
    return state;
}

function udsdArenaV2SaveState(server, state) {
    if (!server || !state) return;
    try {
        udsdArenaV2PruneTendrils(server, state, udsdArenaV2GameTime(null, server));
        server.persistentData.putString(
            UDSD_ARENA_V2.STATE_KEY,
            JSON.stringify(state)
        );
        UDSD_ARENA_V2_CACHE = state;
        return true;
    } catch (e) {
        console.error(`[UDSD][ArenaV2] 保存持久化状态失败: ${e}`);
        return false;
    }
}

function udsdArenaV2CleanupGeneration(server) {
    return Number(server.persistentData.getInt('udsdArenaV2AdminCleanupGeneration'));
}

function udsdArenaV2TagOwnedEntity(entity, server, arenaId) {
    if (!arenaId || !server) return;
    let data = entity.persistentData;
    data.udsdArenaV2ArenaId = String(arenaId);
    data.putInt('udsdArenaV2CleanupGeneration', udsdArenaV2CleanupGeneration(server));
}

function udsdArenaV2TagBossEntity(entity, boss) {
    if (!boss) return;
    udsdArenaV2TagOwnedEntity(entity, boss.server, boss.persistentData.udsdArenaV2ArenaId);
}

function udsdArenaV2IsOwnedEntity(data) {
    return Boolean(data.udsdArenaV2ArenaId || data.udsdArenaReconstructedArenaId ||
        data.udsdArenaPersonalBoss || data.udsdArenaV2Bound || data.udsdArenaHohlfresserGuard ||
        data.udsdArenaV2TendrilInitialized || data.udsdArenaV2TendrilCancelled);
}

function udsdArenaV2ListRegistered(source) {
    let state = udsdArenaV2LoadState(source.server);
    let ids = Object.keys(state.arenas);
    let bosses = {};
    Object.keys(state.bosses).forEach(uuid => {
        let entry = state.bosses[uuid];
        if (!entry) return;
        let id = String(entry.arenaId);
        if (!bosses[id]) bosses[id] = [];
        bosses[id].push(entry.profile + '/' + entry.status);
    });
    source.sendSuccess(Text.gold('已登记竞技场 ' + ids.length + ' 个'), false);
    ids.forEach(id => {
        let arena = state.arenas[id];
        let players = (arena.participants || []).map(p => p.name).join('、') || '无';
        let bossList = (bosses[id] || []).join('、') || '无';
        source.sendSuccess(Text.gray(id + (arena.testArena ? ' [测试]' : '') + ' | ' + arena.phase +
            ' | ' + arena.dim + ' [' + [arena.anchorX, arena.anchorY, arena.anchorZ].map(Math.floor).join(', ') +
            '] | 玩家 ' + players + ' | Boss ' + bossList), false);
    });
    return ids.length;
}

function udsdArenaV2AdminClearAll(source) {
    let server = source.server;
    let state = udsdArenaV2LoadState(server);
    let arenaIds = Object.keys(state.arenas);
    let registered = new Set(Object.keys(state.bosses).concat(Object.keys(state.tendrils)));
    arenaIds.forEach(id => {
        let arena = state.arenas[id];
        [arena.tendrilUuid, arena.commanderUuid].concat(arena.boundMobIds || []).forEach(uuid => {
            if (uuid) registered.add(String(uuid));
        });
    });
    Object.keys(state.locks).forEach(key => {
        let uuid = state.locks[key].bossUuid;
        if (uuid) registered.add(String(uuid));
    });

    // Only enumerate loaded entities, and collect before discarding to avoid modifying the iterator.
    let loaded = [];
    server.getEntities().forEach(entity => {
        if (String(entity.type) === 'minecraft:player') return;
        if (registered.has(String(entity.uuid)) || udsdArenaV2IsOwnedEntity(entity.persistentData)) loaded.push(entity);
    });
    if (!udsdArenaV2SaveState(server, udsdArenaV2DefaultState())) {
        source.sendFailure(Text.red('竞技场注销失败，无法保存空登记表。'));
        return 0;
    }
    server.persistentData.putInt('udsdArenaV2AdminCleanupGeneration', udsdArenaV2CleanupGeneration(server) + 1);
    UDSD_ARENA_V2_FIRE_CONTROLLERS = {};
    global.udsdArenaHohlfresserGuards = {};
    loaded.forEach(entity => entity.discard());
    source.sendSuccess(Text.green('已注销 ' + arenaIds.length + ' 个竞技场，清除 ' + loaded.length +
        ' 个已加载实体。已标记的旧实体会在区块重新加载时清除。'), false);
    return 1;
}

function udsdArenaV2CommandTestBoss(source, target, profile) {
    if (!target) {
        source.sendFailure(Text.red('请指定在线玩家。'));
        return 0;
    }
    let entry = udsdArenaV2SpawnTestBoss(source.server, target, profile);
    if (!entry) {
        source.sendFailure(Text.red('测试 Boss 投放失败。'));
        return 0;
    }
    source.sendSuccess(Text.green('已为 ' + target.username + ' 投放 ' + entry.name + ' | ' + entry.arenaId), false);
    return 1;
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    const EntityArgument = Java.loadClass('net.minecraft.commands.arguments.EntityArgument');
    const test = Commands.literal('test');
    UDSD_ARENA_V2_BOSS_PROFILES.forEach(profile => {
        test.then(Commands.literal(profile)
            .executes(ctx => udsdArenaV2CommandTestBoss(ctx.source, ctx.source.getPlayer(), profile))
            .then(Commands.argument('player', EntityArgument.player())
                .executes(ctx => udsdArenaV2CommandTestBoss(ctx.source, EntityArgument.getPlayer(ctx, 'player'), profile))));
    });
    event.register(Commands.literal('UDSD')
        .then(Commands.literal('arena_debug').requires(source => source.hasPermission(2))
            .then(Commands.literal('list').executes(ctx => udsdArenaV2ListRegistered(ctx.source)))
            .then(Commands.literal('clear_all').executes(ctx => udsdArenaV2AdminClearAll(ctx.source)))
            .then(test)));
});

function udsdArenaV2Finite(value, fallback) {
    let n = Number(value);
    return isFinite(n) ? n : fallback;
}

function udsdArenaV2Int(value, fallback) {
    let n = Math.floor(Number(value));
    return isFinite(n) ? n : fallback;
}

function udsdArenaV2RandomInt(min, max) {
    let lo = Math.floor(Number(min));
    let hi = Math.floor(Number(max));
    if (!isFinite(lo)) lo = 0;
    if (!isFinite(hi)) hi = lo;
    if (hi < lo) {
        let t = hi; hi = lo; lo = t;
    }
    return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

function udsdArenaV2GameTime(level, server) {
    try {
        let t = Number(level.time);
        if (isFinite(t)) return t;
    } catch (ignored) {
    }

    try {
        let ow = server.getLevel('minecraft:overworld');
        let t = Number(ow.time);
        if (isFinite(t)) return t;
    } catch (ignored) {
    }

    return Number(server.tickCount || 0);
}

function udsdArenaV2FindPlayer(server, uuid) {
    if (!server || !uuid) return null;
    let result = null;
    server.getPlayers().forEach(p => {
        try {
            if (!result && p.uuid.toString() === String(uuid)) result = p;
        } catch (ignored) {
        }
    });
    return result;
}

function udsdArenaV2Broadcast(server, text) {
    if (!server) return;
    try {
        server.getPlayers().forEach(p => p.tell(text));
    } catch (ignored) {
    }
}

// ======================================================
// Boss 运行时开火控制器
//
// 同一 Boss 的所有待发“轮”集中在一个控制器中；每轮只在启动时锁定一次目标。
// 控制器只替代逐发 scheduleInTicks，不改变各技能的弹量、间隔、弹种、伤害或视觉参数。
// ======================================================
function udsdArenaV2FireShotPlan(count, interval, ammoFactory) {
    let result = [];
    let shots = Math.max(0, udsdArenaV2Int(count, 0));
    let step = Math.max(0, udsdArenaV2Int(interval, 0));
    for (let i = 0; i < shots; i++) {
        result.push({
            offset: i * step,
            ammo: typeof ammoFactory === 'function' ? String(ammoFactory(i)) : ''
        });
    }
    return result;
}

function udsdArenaV2QueueFireWave(server, entry, specification) {
    if (!server || !entry || !specification) return false;
    let bossUuid = String(entry.uuid || '');
    if (!bossUuid) return false;

    let controller = UDSD_ARENA_V2_FIRE_CONTROLLERS[bossUuid];
    if (!controller) {
        controller = {
            bossUuid: bossUuid,
            arenaId: String(entry.arenaId || ''),
            ownerUuid: String(entry.ownerUuid || ''),
            waves: []
        };
        UDSD_ARENA_V2_FIRE_CONTROLLERS[bossUuid] = controller;
    }

    let shots = Array.isArray(specification.shots) ? specification.shots : [];
    if (shots.length <= 0) return false;
    UDSD_ARENA_V2_FIRE_WAVE_SEQUENCE++;
    controller.waves.push({
        id: UDSD_ARENA_V2_FIRE_WAVE_SEQUENCE,
        kind: String(specification.kind || ''),
        targetUuid: String(specification.targetUuid || ''),
        targetMode: String(specification.targetMode || ''),
        targetResolved: Boolean(specification.targetUuid),
        startTick: Number(server.tickCount || 0) + Math.max(0, udsdArenaV2Int(specification.delay, 0)),
        shots: shots,
        shotIndex: 0,
        center: specification.center || null,
        enhanced: Boolean(specification.enhanced),
        completion: String(specification.completion || ''),
        completionOffset: Math.max(0, udsdArenaV2Int(specification.completionOffset, 0))
    });
    return true;
}

function udsdArenaV2ResetBossFireQueueState(state, bossUuid) {
    if (!state || !state.bosses) return;
    let entry = state.bosses[String(bossUuid || '')];
    if (!entry) return;
    entry.siegeBarrageQueue = 0;
    entry.siegeBarrageRunning = false;
    entry.siegeBarrageStartedAt = 0;
}

function udsdArenaV2ClearBossFireController(bossUuid, state) {
    let key = String(bossUuid || '');
    if (key && UDSD_ARENA_V2_FIRE_CONTROLLERS[key]) {
        delete UDSD_ARENA_V2_FIRE_CONTROLLERS[key];
    }
    udsdArenaV2ResetBossFireQueueState(state, key);
}

function udsdArenaV2ClearArenaFireControllers(arenaId, state) {
    let wanted = String(arenaId || '');
    Object.keys(UDSD_ARENA_V2_FIRE_CONTROLLERS).forEach(key => {
        let controller = UDSD_ARENA_V2_FIRE_CONTROLLERS[key];
        if (controller && String(controller.arenaId || '') === wanted) {
            delete UDSD_ARENA_V2_FIRE_CONTROLLERS[key];
            udsdArenaV2ResetBossFireQueueState(state, key);
        }
    });
}

function udsdArenaV2ClearPlayerFireControllers(playerUuid, state) {
    let wanted = String(playerUuid || '');
    let cleared = false;
    Object.keys(UDSD_ARENA_V2_FIRE_CONTROLLERS).forEach(key => {
        let controller = UDSD_ARENA_V2_FIRE_CONTROLLERS[key];
        if (!controller) return;
        let targetsPlayer = (controller.waves || []).some(
            wave => String(wave.targetUuid || '') === wanted
        );
        if (String(controller.ownerUuid || '') === wanted || targetsPlayer) {
            delete UDSD_ARENA_V2_FIRE_CONTROLLERS[key];
            udsdArenaV2ResetBossFireQueueState(state, key);
            cleared = true;
        }
    });
    return cleared;
}

function udsdArenaV2FireControllerTarget(level, wave) {
    if (!level || !wave || !wave.targetUuid) return null;
    let target = null;
    try { target = level.getEntity(String(wave.targetUuid)); } catch (ignored) { target = null; }
    if (!target || !target.isAlive()) return null;
    return target;
}

function udsdArenaV2ExecuteControlledShot(level, boss, target, wave, shot) {
    if (wave.kind === 'howitzer_direct') {
        return udsdArenaV2SpawnHowitzerSmallShell(level, boss, target, shot.ammo);
    }
    if (wave.kind === 'howitzer_cluster') {
        return udsdArenaV2SpawnHowitzerClusterRocket(level, boss, target);
    }
    if (wave.kind === 'verfall_ap') {
        return udsdArenaV2SpawnVerfallSmallAP(level, boss, target);
    }
    if (wave.kind === 'storm_falling') {
        return udsdArenaV2SpawnStormFallingSmallShell(level, boss, wave.center, shot.ammo);
    }
    if (wave.kind === 'siege_aa') {
        if (!target || String(target.type) !== 'minecraft:player') return false;
        return udsdArenaV2SpawnSiegeSmallAA(level, boss, target);
    }
    if (wave.kind === 'siege_volley') {
        let kind = Math.random() < 0.5 ? 'rocket' : 'shell';
        return udsdArenaV2SpawnSiegeProjectile(level, boss, target, kind, wave.enhanced);
    }
    if (wave.kind === 'siege_small_ap') {
        return udsdArenaV2SpawnSiegeSmallAP(level, boss, target);
    }
    return false;
}

function udsdArenaV2CompleteControlledWave(server, state, entry, wave) {
    if (!entry || !wave || wave.completion !== 'siege_threshold') return;
    entry.siegeBarrageQueue = Math.max(0, udsdArenaV2Int(entry.siegeBarrageQueue, 0) - 1);
    if (entry.siegeBarrageQueue > 0) {
        entry.siegeBarrageRunning = true;
        udsdArenaV2StartNextSiegeThresholdBarrage(server, state, entry, 0);
    } else {
        entry.siegeBarrageRunning = false;
        entry.siegeBarrageStartedAt = 0;
    }
}

function udsdArenaV2ProcessFireControllers(server) {
    let controllerIds = Object.keys(UDSD_ARENA_V2_FIRE_CONTROLLERS);
    if (controllerIds.length <= 0) return;

    let state = udsdArenaV2LoadState(server);
    let serverTick = Number(server.tickCount || 0);
    for (let c = 0; c < controllerIds.length; c++) {
        let bossUuid = String(controllerIds[c]);
        let controller = UDSD_ARENA_V2_FIRE_CONTROLLERS[bossUuid];
        let entry = state.bosses[bossUuid];
        if (!controller || !entry || entry.status !== 'active') {
            udsdArenaV2ClearBossFireController(bossUuid, state);
            continue;
        }

        let arena = state.arenas[String(entry.arenaId || '')];
        if (arena && (arena.phase === 'completed' || arena.phase === 'aborted')) {
            udsdArenaV2ClearBossFireController(bossUuid, state);
            continue;
        }

        let level = server.getLevel(String(entry.dim));
        let boss = null;
        try { boss = level ? level.getEntity(bossUuid) : null; } catch (ignored) { boss = null; }
        if (!level || !boss || !boss.isAlive()) {
            udsdArenaV2ClearBossFireController(bossUuid, state);
            continue;
        }

        let remaining = [];
        let waves = controller.waves || [];
        let originalWaveCount = waves.length;
        for (let w = 0; w < originalWaveCount; w++) {
            let wave = waves[w];
            if (!wave) continue;
            if (wave.shotIndex >= wave.shots.length) {
                let completionDue = Number(wave.startTick) + Number(wave.completionOffset || 0);
                if (wave.completion && serverTick < completionDue) remaining.push(wave);
                else udsdArenaV2CompleteControlledWave(server, state, entry, wave);
                continue;
            }
            let target = null;

            while (wave.shotIndex < wave.shots.length) {
                let shot = wave.shots[wave.shotIndex];
                let due = Number(wave.startTick) + Math.max(0, udsdArenaV2Int(shot.offset, 0));
                if (serverTick < due) break;

                if (!wave.targetResolved && wave.targetMode) {
                    target = wave.targetMode === 'siege_projectile'
                        ? udsdArenaV2SelectSiegeProjectileTarget(level, boss)
                        : udsdArenaV2SelectPreferredParticipant(server, state, entry);
                    wave.targetUuid = target ? target.uuid.toString() : '';
                    wave.targetResolved = true;
                } else if (wave.targetUuid) {
                    target = udsdArenaV2FireControllerTarget(level, wave);
                }

                // 有目标的轮次在目标失效后立即终止，不在轮内重新搜索或改锁其他目标。
                if ((wave.targetMode || wave.targetUuid) && !target) {
                    wave.shotIndex = wave.shots.length;
                    break;
                }

                udsdArenaV2ExecuteControlledShot(level, boss, target, wave, shot);
                wave.shotIndex++;
            }

            if (wave.shotIndex >= wave.shots.length) {
                let completionDue = Number(wave.startTick) + Number(wave.completionOffset || 0);
                if (wave.completion && serverTick < completionDue) remaining.push(wave);
                else udsdArenaV2CompleteControlledWave(server, state, entry, wave);
            } else {
                remaining.push(wave);
            }
        }

        // 完成回调可能把下一轮加入同一控制器；保留这些新轮次。
        let appended = (controller.waves || []).slice(originalWaveCount);
        controller.waves = remaining.concat(appended);
        if (controller.waves.length <= 0) udsdArenaV2ClearBossFireController(bossUuid, state);
    }
}

// ======================================================
// 本轮 Arena 参与者工具
// ======================================================
function udsdArenaV2EntryParticipants(state, entry) {
    let source = null;

    // 新 Boss registry 自身记录整轮参与者。
    if (
        entry &&
        Array.isArray(entry.participants) &&
        entry.participants.length > 0
    ) {
        source = entry.participants;
    } else if (
        state &&
        entry &&
        state.arenas &&
        state.arenas[String(entry.arenaId)] &&
        Array.isArray(state.arenas[String(entry.arenaId)].participants)
    ) {
        // 兼容旧 Arena 状态。
        source = state.arenas[String(entry.arenaId)].participants;
    }

    // 极端兼容：找不到整轮参与者时至少保留 owner。
    if (!source || source.length <= 0) {
        if (!entry || !entry.ownerUuid) return [];

        return [{
            uuid: String(entry.ownerUuid),
            name: String(entry.ownerName || '')
        }];
    }

    let result = [];
    let seen = {};

    source.forEach(p => {
        if (!p || !p.uuid) return;

        let uuid = String(p.uuid);
        if (seen[uuid]) return;

        seen[uuid] = true;

        result.push({
            uuid: uuid,
            name: String(p.name || '')
        });
    });

    return result;
}

function udsdArenaV2OnlineParticipants(
    server,
    state,
    entry,
    aliveOnly,
    requiredDim
) {
    if (!server || !entry) return [];

    let result = [];
    let participants = udsdArenaV2EntryParticipants(state, entry);

    participants.forEach(p => {
        let player = udsdArenaV2FindPlayer(server, p.uuid);
        if (!player) return;

        if (aliveOnly && !player.isAlive()) return;

        if (
            requiredDim &&
            String(player.level.dimension) !== String(requiredDim)
        ) {
            return;
        }

        result.push(player);
    });

    return result;
}

function udsdArenaV2TellParticipants(server, state, entry, text) {
    udsdArenaV2OnlineParticipants(
        server,
        state,
        entry,
        false,
        null
    ).forEach(player => {
        try {
            player.tell(text);
        } catch (ignored) {
        }
    });
}

function udsdArenaV2BossSpeak(server, state, entry, message) {
    udsdArenaV2TellParticipants(
        server,
        state,
        entry,
        Text.of(String(message))
    );
}

function udsdArenaV2LockKey(arenaId, playerUuid) {
    return `${String(arenaId)}|${String(playerUuid)}`;
}

function udsdArenaV2ChunkLoaded(level, x, y, z) {
    if (!level) return false;
    try {
        let pos = new UDSD_ARENA_V2_BLOCK_POS(
            Math.floor(udsdArenaV2Finite(x, 0)),
            Math.floor(udsdArenaV2Finite(y, 64)),
            Math.floor(udsdArenaV2Finite(z, 0))
        );
        return Boolean(level.isLoaded(pos));
    } catch (ignored) {
        return false;
    }
}

function udsdArenaV2SetName(entity, name) {
    if (!entity) return;
    try {
        entity.setCustomName(Text.darkRed(String(name)).bold());
        entity.setCustomNameVisible(true);
    } catch (ignored) {
    }
}

function udsdArenaV2AddEffect(entity, effectId, duration, amplifier, particles) {
    if (!entity || !entity.isAlive() || !entity.potionEffects) return;
    try {
        entity.potionEffects.add(
            String(effectId),
            Math.max(1, udsdArenaV2Int(duration, 20)),
            Math.max(0, udsdArenaV2Int(amplifier, 0)),
            false,
            particles !== false
        );
    } catch (e) {
        console.warn(`[UDSD][ArenaV2] 添加效果失败 entity=${entity.type} effect=${effectId}: ${e}`);
    }
}

function udsdArenaV2RemoveEffect(entity, effectId) {
    if (!entity || !entity.potionEffects) return;
    try {
        entity.potionEffects.remove(String(effectId));
        return;
    } catch (ignored) {
    }

    try {
        let server = entity.server;
        if (server) {
            server.runCommandSilent(
                `effect clear ${entity.uuid.toString()} ${String(effectId)}`
            );
        }
    } catch (ignored) {
    }
}

function udsdArenaV2EnsureFollowRange(entity) {
    if (!entity || !entity.isAlive()) return;
    try {
        let attr = entity.getAttribute(UDSD_ARENA_V2_ATTRIBUTES.FOLLOW_RANGE);
        if (!attr) return;
        let base = Number(attr.getBaseValue());
        if (!isFinite(base) || base < UDSD_ARENA_V2.FOLLOW_RANGE_FLOOR) {
            attr.setBaseValue(UDSD_ARENA_V2.FOLLOW_RANGE_FLOOR);
        }
    } catch (ignored) {
    }
}

function udsdArenaV2ScaleHealth(entity, multiplier, defaultBase) {
    if (!entity || !entity.isAlive()) return;
    try {
        let attr = entity.getAttribute(UDSD_ARENA_V2_ATTRIBUTES.MAX_HEALTH);
        if (!attr) return;

        let base = defaultBase === undefined ? Number(attr.getBaseValue()) : Number(defaultBase);
        let mult = Number(multiplier);
        if (!isFinite(base) || base <= 0 || !isFinite(mult) || mult <= 0) return;

        // 只允许本函数对同一 Boss 执行一次，避免 chunk reload 再乘一次。
        if (entity.persistentData.udsdArenaBossHealthScaled) return;

        attr.setBaseValue(base * mult);
        entity.setHealth(entity.getMaxHealth());
        entity.persistentData.udsdArenaBossOriginalBaseHealth = base;
        entity.persistentData.udsdArenaBossHealthScaled = true;
    } catch (e) {
        console.error(`[UDSD][ArenaV2] Boss 血量倍率应用失败: ${e}`);
    }
}

function udsdArenaV2ActivateAdaptation(entity, server) {
    if (!entity || !entity.isAlive()) return false;

    // 只调用一次。
    // 旧逻辑在 20 tick 后还会再次读取 getAdaptation() 并可能二次 ActivateAdaptation()；
    // 对于 Spore 某些灾厄实体，ActivateAdaptation() 本身不是幂等的简单布尔开关，
    // 因此这里禁止隐式二次推进，避免首波生成后一秒出现不可见的第二轮原生状态切换。
    try {
        entity.ActivateAdaptation();
        return true;
    } catch (e) {
        console.error(`[UDSD][ArenaV2] ActivateAdaptation 失败 entity=${entity.type}: ${e}`);
        return false;
    }
}

// 暴雨原型必须始终是 Kraken 的进化态。先读原生状态，只在尚未进化时调用一次，
// 从而兼顾“必定进化”与 ActivateAdaptation 非幂等的限制。
function udsdArenaV2EnsureAdapted(entity, server, context) {
    if (!entity || !entity.isAlive()) return false;
    try {
        if (typeof entity.getAdaptation === 'function' && Boolean(entity.getAdaptation())) {
            return true;
        }
    } catch (e) {
        console.warn(`[UDSD][ArenaV2] 读取进化态失败 entity=${entity.type} context=${String(context || '')}: ${e}`);
    }
    return udsdArenaV2ActivateAdaptation(entity, server);
}

function udsdArenaV2DifficultySnapshot(player) {
    let diff = 'normal';
    try {
        diff = String(player.persistentData.difficultyLevel || 'normal').toLowerCase();
    } catch (ignored) {
    }

    // 用户规则：普通难度可以正常参加脑块袭击，并完全按 Expert 档处理。
    // 因此 Arena/Boss 状态只保留 expert / master 两档。
    return diff === 'master' ? 'master' : 'expert';
}

function udsdArenaV2HealthMultiplier(diff) {
    return String(diff) === 'master' ? 8 : 4;
}

function udsdArenaV2BossHealthMultiplier(entry) {
    if (entry && entry.profile === 'storm') {
        return entry.difficulty === 'master' ? 12 : 6;
    }
    return udsdArenaV2HealthMultiplier(entry ? entry.difficulty : 'expert');
}

function udsdArenaV2Thresholds(diff) {
    return String(diff) === 'master'
        ? [0.75, 0.50, 0.25]
        : [0.50];
}


// ======================================================
// SBW 垂直空袭
// ======================================================
function udsdArenaV2ResolveMediumBombEntity() {
    // 优先尝试物品同名实体；若模组实际只注册了 mk_82，则退回当前整合包已经验证过的 mk_82。
    if (UDSD_ARENA_V2_BUILTIN && UDSD_ARENA_V2_RL) {
        try {
            let candidate = new UDSD_ARENA_V2_RL('superbwarfare', 'medium_aerial_bomb');
            if (UDSD_ARENA_V2_BUILTIN.ENTITY_TYPE.containsKey(candidate)) {
                return 'superbwarfare:medium_aerial_bomb';
            }
        } catch (ignored) {
        }
    }

    if (!UDSD_ARENA_V2_BOMB_ENTITY_WARNED) {
        UDSD_ARENA_V2_BOMB_ENTITY_WARNED = true;
        console.info('[UDSD][ArenaV2] medium_aerial_bomb 未作为独立 EntityType 注册，Boss 航弹使用当前已验证的 superbwarfare:mk_82。');
    }
    return 'superbwarfare:mk_82';
}

function udsdArenaV2HorizontalDistSq(ax, az, bx, bz) {
    let dx = udsdArenaV2Finite(ax, 0) - udsdArenaV2Finite(bx, 0);
    let dz = udsdArenaV2Finite(az, 0) - udsdArenaV2Finite(bz, 0);
    return dx * dx + dz * dz;
}

function udsdArenaV2FindSafeStrikePoint(player, boss, spreadMin, spreadMax) {
    if (!player || !boss) return null;

    if (!udsdArenaV2FinitePosition(player) || !udsdArenaV2FinitePosition(boss)) return null;
    let minR = Math.max(0, udsdArenaV2Finite(spreadMin, 0));
    let maxR = Math.max(minR, udsdArenaV2Finite(spreadMax, minR));
    let safeSq = UDSD_ARENA_V2.BOSS_SELF_SAFE_RADIUS * UDSD_ARENA_V2.BOSS_SELF_SAFE_RADIUS;

    for (let attempt = 0; attempt < 12; attempt++) {
        let angle = Math.random() * 6.283185307179586;
        let radius = minR + Math.random() * (maxR - minR);
        let x = Number(player.x) + Math.cos(angle) * radius;
        let z = Number(player.z) + Math.sin(angle) * radius;

        if (!isFinite(x) || !isFinite(z)) continue;
        if (udsdArenaV2HorizontalDistSq(x, z, boss.x, boss.z) >= safeSq) {
            return { x: x, y: Number(player.y), z: z };
        }
    }

    return null;
}

function udsdArenaV2SpawnVerticalProjectile(server, dim, entityId, x, y, z, motionY, arenaId) {
    if (!server || !dim || !entityId) return;
    if (![x, y, z, motionY].every(v => isFinite(Number(v)))) return;

    try {
        let level = server.getLevel(String(dim));
        if (!level) return;
        let life = String(entityId) === 'superbwarfare:mortar_shell' ? 28 : 24;
        let until = Number(level.time) + life;
        server.runCommandSilent(
            `execute in ${String(dim)} run summon ${String(entityId)} ` +
            `${Number(x).toFixed(3)} ${Number(y).toFixed(3)} ${Number(z).toFixed(3)} ` +
            `{Motion:[0.0,${Number(motionY).toFixed(3)},0.0],Life:${life},` +
            `KubeJSPersistentData:{udsdShotUntil:${until}L,` +
            `udsdArenaV2ArenaId:${JSON.stringify(String(arenaId))},` +
            `udsdArenaV2CleanupGeneration:${udsdArenaV2CleanupGeneration(server)}}}`
        );
    } catch (e) {
        console.error(`[UDSD][ArenaV2] 空袭投射物生成失败 ${entityId}: ${e}`);
    }
}

function udsdArenaV2BossAndOwnerValid(server, bossEntry) {
    if (!server || !bossEntry || bossEntry.status !== 'active') return null;

    let level = server.getLevel(String(bossEntry.dim));
    if (!level) return null;

    let boss = null;
    try {
        boss = level.getEntity(String(bossEntry.uuid));
    } catch (ignored) {
        boss = null;
    }
    if (!boss || !boss.isAlive()) return null;

    let owner = udsdArenaV2FindPlayer(server, bossEntry.ownerUuid);
    if (!owner || !owner.isAlive()) return null;
    if (String(owner.level.dimension) !== String(bossEntry.dim)) return null;

    let lockState = udsdArenaV2LoadState(server).locks[
        udsdArenaV2LockKey(bossEntry.arenaId, bossEntry.ownerUuid)
    ];
    if (!lockState || !lockState.active) return null;

    let now = udsdArenaV2GameTime(level, server);
    if (now < Number(lockState.graceUntil || 0)) return null;

    return { level: level, boss: boss, owner: owner, now: now };
}

function udsdArenaV2OwnerNearVehicle(level, owner) {
    // 用户要求：只要绑定玩家半径 8 格内存在任意 SBW / Dragonrise 实体，
    // 就把本轮视为“附近存在载具/重装备目标”并提高重炮投射量。
    // 这里故意不限定玩家必须实际乘坐。
    if (!level || !owner) return false;

    try {
        let r = UDSD_ARENA_V2.BOSS_AIRSTRIKE_VEHICLE_RADIUS;
        let box = owner.getBoundingBox().inflate(r, r, r);
        let found = false;

        level.getEntitiesWithin(box).forEach(entity => {
            if (found || !entity || !entity.isAlive()) return;

            let type = String(entity.type);
            if (
                type.startsWith('superbwarfare:') ||
                type.startsWith('dragonrise_reforge:')
            ) {
                found = true;
            }
        });

        return found;
    } catch (ignored) {
        return false;
    }
}

function udsdArenaV2PlayerPositionEventValid(ctx) {
    // 所有以绑定玩家当前位置为攻击坐标的 Boss 事件，执行前再次确认
    // 玩家与 Boss 的水平距离不超过 128 格，防止 TP/死亡回家后误炸定居点。
    if (!ctx || !ctx.owner || !ctx.boss) return false;

    let maxR = UDSD_ARENA_V2.BOSS_PLAYER_EVENT_MAX_RADIUS;
    let dx = Number(ctx.owner.x) - Number(ctx.boss.x);
    let dy = Number(ctx.owner.y) - Number(ctx.boss.y);
    let dz = Number(ctx.owner.z) - Number(ctx.boss.z);
    let dSq = dx * dx + dy * dy + dz * dz;

    return isFinite(dSq) && dSq <= maxR * maxR;
}

function udsdArenaV2ScheduleBossCenteredProjectile(
    server,
    bossEntry,
    center,
    entityId,
    delay,
    motionY,
    height
) {
    let generation = udsdArenaV2CleanupGeneration(server);
    server.scheduleInTicks(
        Math.max(0, udsdArenaV2Int(delay, 0)),
        () => {
            if (generation !== udsdArenaV2CleanupGeneration(server)) return;
            // 技能一旦启动，后续每一发都必定执行。
            // 不再检查玩家距离、玩家存活、owner、Boss 后续移动。
            //
            // 落点：
            // X/Z 均在 Boss 技能启动点 ±48 内，
            // 但排除中心 ±16 × ±16 方形区域。
            let off = udsdArenaV2RandomSquareRingOffset(
                UDSD_ARENA_V2.BOSS_EVENT_RING_INNER,
                UDSD_ARENA_V2.BOSS_EVENT_RING_OUTER
            );

            udsdArenaV2SpawnVerticalProjectile(
                server,
                bossEntry.dim,
                entityId,
                Number(center.x) + Number(off.dx),
                Number(center.y) + Number(height || 45),
                Number(center.z) + Number(off.dz),
                motionY,
                bossEntry.arenaId
            );
        }
    );
}

function udsdArenaV2SpawnVerticalClusterRocket(level, owner, x, y, z, motionY) {
    if (!level || ![x, y, z, motionY].every(v => isFinite(Number(v)))) return false;
    try {
        let rocket = level.createEntity('superbwarfare:medium_rocket');
        if (!rocket) return false;
        try { if (owner) rocket.setOwner(owner); } catch (ignored) {}
        if (UDSD_ARENA_V2_MEDIUM_ROCKET_TYPE) {
            rocket.setType(UDSD_ARENA_V2_MEDIUM_ROCKET_TYPE.CM);
        }
        // 周期空袭保留原暴雨集束弹的重型参数；常规直射集束弹另用 60 + 60。
        rocket.setDamageValue(300);
        rocket.setExplosionRadiusValue(12);
        rocket.setExplosionDamageValue(300);
        rocket.setSpreadAmount(20);
        rocket.setSpreadAngle(15);
        rocket.setGravity(0);
        rocket.setPosition(Number(x), Number(y), Number(z));
        rocket.setMotion(0, Number(motionY), 0);
        udsdArenaV2TagBossEntity(rocket, owner);
        global.udsdArmMobShot(rocket, 24, 20);
        rocket.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 重炮原型空袭集束火箭生成失败: ' + e);
        return false;
    }
}

function udsdArenaV2ScheduleHowitzerAirProjectile(
    server,
    bossEntry,
    center,
    kind,
    delay
) {
    server.scheduleInTicks(Math.max(0, udsdArenaV2Int(delay, 0)), () => {
        let state = udsdArenaV2LoadState(server);
        let currentEntry = state.bosses[String(bossEntry.uuid)];
        if (!currentEntry || currentEntry.status !== 'active' || currentEntry.profile !== 'heavy_artillery') return;
        let level = server.getLevel(String(currentEntry.dim));
        if (!level) return;
        let boss = null;
        try { boss = level.getEntity(String(currentEntry.uuid)); } catch (ignored) { boss = null; }
        if (!boss || !boss.isAlive()) return;

        let off = udsdArenaV2RandomSquareRingOffset(
            UDSD_ARENA_V2.BOSS_EVENT_RING_INNER,
            UDSD_ARENA_V2.BOSS_EVENT_RING_OUTER
        );
        let x = Number(center.x) + Number(off.dx);
        let y = Number(center.y) + 45;
        let z = Number(center.z) + Number(off.dz);

        if (String(kind) === 'cluster') {
            udsdArenaV2SpawnVerticalClusterRocket(level, boss, x, y, z, -3.0);
        } else if (String(kind) === 'mortar') {
            udsdArenaV2SpawnVerticalProjectile(server, currentEntry.dim, 'superbwarfare:mortar_shell', x, y, z, -2.5, currentEntry.arenaId);
        } else {
            udsdArenaV2SpawnVerticalProjectile(
                server,
                currentEntry.dim,
                udsdArenaV2ResolveMediumBombEntity(),
                x,
                y,
                z,
                -4.0,
                currentEntry.arenaId
            );
        }
    });
}

function udsdArenaV2HowitzerAirstrike(server, state, bossEntry, boss) {
    if (!server || !bossEntry || !boss || !boss.isAlive()) return false;

    // 本轮空袭开始时固定 Boss 中心点。
    // 后续 Boss 即使移动，整轮弹幕仍围绕这个位置完成。
    let center = udsdArenaV2BossCenter(boss);

    // 载具增弹机制继续保留。
    // 但 owner 不在线/死亡/异维度只会失去 1.5x 增弹，
    // 绝不会取消空袭本身。
    let owner = udsdArenaV2FindPlayer(server, bossEntry.ownerUuid);
    let vehicleBoost = Boolean(
        owner &&
        owner.isAlive() &&
        String(owner.level.dimension) === String(bossEntry.dim) &&
        udsdArenaV2OwnerNearVehicle(boss.level, owner)
    );

    let mult = vehicleBoost
        ? UDSD_ARENA_V2.HOWITZER_VEHICLE_MULTIPLIER
        : 1.0;

    // 空投只保留：中口径集束火箭、迫击炮弹、航弹。
    let pattern = udsdArenaV2RandomInt(0, 2);

    let lines = [
        '§6“联合基地的武器现在听命于我……”',
        '§6“同化完成……炮兵加入战场！”'
    ];

    udsdArenaV2BossSpeak(
        server,
        state,
        bossEntry,
        lines[udsdArenaV2RandomInt(0, lines.length - 1)]
    );

    function scaled(n) {
        return Math.max(1, Math.ceil(Number(n) * mult));
    }

    if (pattern === 0) {
        let rockets = scaled(5);
        for (let i = 0; i < rockets; i++) {
            let delay = i * 5 + udsdArenaV2RandomInt(0, 4);
            udsdArenaV2ScheduleHowitzerAirProjectile(server, bossEntry, center, 'cluster', delay);
        }
    } else if (pattern === 1) {
        let mortars = scaled(6);
        for (let i = 0; i < mortars; i++) {
            let delay = i * 6 + udsdArenaV2RandomInt(0, 5);
            udsdArenaV2ScheduleHowitzerAirProjectile(server, bossEntry, center, 'mortar', delay);
        }
    } else {
        let bombs = scaled(3);
        for (let i = 0; i < bombs; i++) {
            let delay = i * 8 + udsdArenaV2RandomInt(0, 6);
            udsdArenaV2ScheduleHowitzerAirProjectile(server, bossEntry, center, 'bomb', delay);
        }
    }

    // 空投期间，Boss 本体持续向参与玩家直射小口径 HE / 葡萄弹。
    // 两种弹药共用 SBW 的 small_cannon_shell 实体，通过伤害参数和散布区分。
    let extraWaves = udsdArenaV2RandomInt(3, 5);
    let extraWaveDelay = 0;
    let extraShellCount = 0;

    for (let wave = 0; wave < extraWaves; wave++) {
        extraWaveDelay += udsdArenaV2RandomInt(12, 24);
        let waveShells = udsdArenaV2RandomInt(3, 8);
        extraShellCount += waveShells;
        // 每一轮只锁定一次参与者；该目标失效时终止本轮剩余射击。
        let wavePlan = [];
        for (let shot = 0; shot < waveShells; shot++) {
            wavePlan.push({
                offset: shot * 2 + udsdArenaV2RandomInt(0, 3),
                ammo: Math.random() < 0.5 ? 'he' : 'grape'
            });
        }
        wavePlan.sort((a, b) => Number(a.offset) - Number(b.offset));
        udsdArenaV2QueueFireWave(server, bossEntry, {
            kind: 'howitzer_direct',
            targetMode: 'participant',
            delay: extraWaveDelay,
            shots: wavePlan
        });
    }

    console.info(
        `[UDSD][ArenaBoss] SKILL boss=${bossEntry.name}` +
        ` owner=${bossEntry.ownerName}` +
        ` skill=howitzer_airstrike pattern=${pattern}` +
        ` vehicleBoost=${vehicleBoost}` +
        ` airAmmo=${pattern === 0 ? 'cluster' : (pattern === 1 ? 'mortar' : 'bomb')}` +
        ` directSmallShellWaves=${extraWaves}` +
        ` extraSmallShells=${extraShellCount}`
    );

    return true;
}

function udsdArenaV2StartStahlBombRun(server, bossEntry, boss, onComplete) {
    if (!server || !bossEntry || !boss || !boss.isAlive()) return false;

    let bombId = udsdArenaV2ResolveMediumBombEntity();

    // 航弹事件启动时冻结 Boss 中心。
    let center = udsdArenaV2BossCenter(boss);

    for (let i = 1; i <= UDSD_ARENA_V2.STAHL_BOMB_COUNT; i++) {
        udsdArenaV2ScheduleBossCenteredProjectile(
            server,
            bossEntry,
            center,
            bombId,
            i * UDSD_ARENA_V2.STAHL_BOMB_INTERVAL,
            -4.0,
            50
        );
    }

    // 最后一枚航弹之后再执行血线附带增援。
    // 不重新检查玩家距离/Boss距离，也不取消已经开始的事件。
    if (typeof onComplete === 'function') {
        let generation = udsdArenaV2CleanupGeneration(server);
        server.scheduleInTicks(
            UDSD_ARENA_V2.STAHL_BOMB_COUNT *
                UDSD_ARENA_V2.STAHL_BOMB_INTERVAL +
                5,
            () => {
                if (generation !== udsdArenaV2CleanupGeneration(server)) return;
                try {
                    onComplete({
                        x: Number(center.x),
                        y: Number(center.y),
                        z: Number(center.z)
                    });
                } catch (e) {
                    console.warn(
                        `[UDSD][ArenaV2] 强袭航弹后续事件失败: ${e}`
                    );
                }
            }
        );
    }

    console.info(
        `[UDSD][ArenaBoss] SKILL boss=${bossEntry.name}` +
        ` owner=${bossEntry.ownerName} skill=stahl_bomb_run` +
        ` bombs=${UDSD_ARENA_V2.STAHL_BOMB_COUNT}`
    );

    return true;
}


// ======================================================
// 重炮原型：常规中口径集束火箭
// 每 5~10 秒一次齐射；每轮 1~3 发；
// 多发时每隔 10 tick 发射下一发。
// ======================================================
function udsdArenaV2EntityEyeY(entity) {
    if (!entity) return 0;

    try {
        let y = Number(entity.getEyeY());
        if (isFinite(y)) return y;
    } catch (ignored) {
    }

    try {
        let y = Number(entity.y) + Number(entity.getEyeHeight());
        if (isFinite(y)) return y;
    } catch (ignored) {
    }

    return udsdArenaV2Finite(entity.y, 0) + 1.4;
}

function udsdArenaV2DirectionWithSpread(sourcePos, targetPos, spreadDegrees) {
    if (!sourcePos || !targetPos) return null;
    let dx = Number(targetPos.x) - Number(sourcePos.x);
    let dy = Number(targetPos.y) - Number(sourcePos.y);
    let dz = Number(targetPos.z) - Number(sourcePos.z);
    let len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (!isFinite(len) || len < 0.001) return null;

    let nx = dx / len;
    let ny = dy / len;
    let nz = dz / len;
    let horizontal = Math.sqrt(nx * nx + nz * nz);
    let rx;
    let ry;
    let rz;
    let ux;
    let uy;
    let uz;
    if (horizontal > 0.001) {
        rx = -nz / horizontal;
        ry = 0;
        rz = nx / horizontal;
        ux = -nx * ny / horizontal;
        uy = horizontal;
        uz = -nz * ny / horizontal;
    } else {
        rx = 1;
        ry = 0;
        rz = 0;
        ux = 0;
        uy = 0;
        uz = 1;
    }

    let radians = Math.max(0, Number(spreadDegrees) || 0) * 3.141592653589793 / 180;
    let radius = Math.tan(radians) * Math.sqrt(Math.random());
    let theta = Math.random() * 6.283185307179586;
    let a = Math.cos(theta) * radius;
    let b = Math.sin(theta) * radius;
    let vx = nx + rx * a + ux * b;
    let vy = ny + ry * a + uy * b;
    let vz = nz + rz * a + uz * b;
    let vLen = Math.sqrt(vx * vx + vy * vy + vz * vz);
    if (!isFinite(vLen) || vLen < 0.001) return null;
    return { x: vx / vLen, y: vy / vLen, z: vz / vLen };
}

function udsdArenaV2SelectPreferredParticipant(server, state, entry) {
    let candidates = udsdArenaV2OnlineParticipants(server, state, entry, true, entry.dim);
    if (candidates.length <= 0) return null;
    for (let i = 0; i < candidates.length; i++) {
        if (candidates[i].uuid.toString() === String(entry.ownerUuid)) return candidates[i];
    }
    return candidates[udsdArenaV2RandomInt(0, candidates.length - 1)];
}

function udsdArenaV2ProjectileForwardOffset(sourceEntity) {
    let forward = 3.0;
    if (!sourceEntity) return forward;
    try {
        let bb = sourceEntity.getBoundingBox();
        let horizontalSize = Math.max(Number(bb.getXsize()), Number(bb.getZsize()));
        if (isFinite(horizontalSize)) forward = Math.max(3.0, horizontalSize * 0.6 + 1.0);
    } catch (ignored) {}
    return forward;
}

function udsdArenaV2SpawnHowitzerClusterRocket(level, boss, target) {
    if (!level || !boss || !target || !boss.isAlive() || !target.isAlive()) return false;
    let source = { x: Number(boss.x), y: udsdArenaV2EntityEyeY(boss), z: Number(boss.z) };
    let aim = { x: Number(target.x), y: udsdArenaV2EntityEyeY(target), z: Number(target.z) };
    let dir = udsdArenaV2DirectionWithSpread(source, aim, UDSD_ARENA_V2.HOWITZER_CLUSTER_SPREAD_DEGREES);
    if (!dir) return false;
    try {
        let rocket = level.createEntity('superbwarfare:medium_rocket');
        if (!rocket) return false;
        try { rocket.setOwner(boss); } catch (ignored) {}
        if (UDSD_ARENA_V2_MEDIUM_ROCKET_TYPE) rocket.setType(UDSD_ARENA_V2_MEDIUM_ROCKET_TYPE.CM);
        rocket.setDamageValue(UDSD_ARENA_V2.HOWITZER_CLUSTER_DAMAGE);
        rocket.setExplosionDamageValue(UDSD_ARENA_V2.HOWITZER_CLUSTER_EXPLOSION_DAMAGE);
        rocket.setExplosionRadiusValue(UDSD_ARENA_V2.HOWITZER_CLUSTER_EXPLOSION_RADIUS);
        rocket.setSpreadAmount(20);
        rocket.setSpreadAngle(15);
        rocket.setGravity(0);
        let forward = udsdArenaV2ProjectileForwardOffset(boss);
        rocket.setPosition(source.x + dir.x * forward, source.y + dir.y * 1.5, source.z + dir.z * forward);
        rocket.setMotion(
            dir.x * UDSD_ARENA_V2.HOWITZER_CLUSTER_SPEED,
            dir.y * UDSD_ARENA_V2.HOWITZER_CLUSTER_SPEED,
            dir.z * UDSD_ARENA_V2.HOWITZER_CLUSTER_SPEED
        );
        udsdArenaV2TagBossEntity(rocket, boss);
        global.udsdArmMobShot(rocket, global.udsdArenaShotLife(source, aim, UDSD_ARENA_V2.HOWITZER_CLUSTER_SPEED), 20);
        rocket.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 重炮原型常规集束火箭生成失败: ' + e);
        return false;
    }
}

function udsdArenaV2SpawnHowitzerSmallShell(level, boss, target, kind) {
    if (!level || !boss || !target || !boss.isAlive() || !target.isAlive()) return false;
    let source = { x: Number(boss.x), y: udsdArenaV2EntityEyeY(boss), z: Number(boss.z) };
    let aim = { x: Number(target.x), y: udsdArenaV2EntityEyeY(target), z: Number(target.z) };
    let grape = String(kind) === 'grape';
    let spread = grape
        ? UDSD_ARENA_V2.HOWITZER_DIRECT_GRAPE_SPREAD_DEGREES
        : UDSD_ARENA_V2.HOWITZER_DIRECT_HE_SPREAD_DEGREES;
    let dir = udsdArenaV2DirectionWithSpread(source, aim, spread);
    if (!dir) return false;
    try {
        let shell = level.createEntity('superbwarfare:small_cannon_shell');
        if (!shell) return false;
        try { shell.setOwner(boss); } catch (ignored) {}
        if (grape) {
            shell.setDamageValue(25);
            shell.setExplosionDamageValue(0);
            shell.setExplosionRadiusValue(1);
        } else {
            shell.setDamageValue(30);
            shell.setExplosionDamageValue(80);
            shell.setExplosionRadiusValue(5);
        }
        shell.setGravity(0);
        let forward = udsdArenaV2ProjectileForwardOffset(boss);
        shell.setPosition(source.x + dir.x * forward, source.y + dir.y, source.z + dir.z * forward);
        shell.setMotion(
            dir.x * UDSD_ARENA_V2.HOWITZER_DIRECT_SMALL_SHELL_SPEED,
            dir.y * UDSD_ARENA_V2.HOWITZER_DIRECT_SMALL_SHELL_SPEED,
            dir.z * UDSD_ARENA_V2.HOWITZER_DIRECT_SMALL_SHELL_SPEED
        );
        udsdArenaV2TagBossEntity(shell, boss);
        global.udsdArmMobShot(shell, global.udsdArenaShotLife(source, aim, UDSD_ARENA_V2.HOWITZER_DIRECT_SMALL_SHELL_SPEED));
        shell.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 重炮原型小口径直射生成失败 kind=' + kind + ': ' + e);
        return false;
    }
}

function udsdArenaV2StartHowitzerClusterVolley(
    server,
    state,
    entry,
    boss
) {
    if (!server || !entry || !boss || !boss.isAlive()) return false;

    let target = udsdArenaV2SelectPreferredParticipant(server, state, entry);
    if (!target) return false;

    let shotCount = udsdArenaV2RandomInt(
        UDSD_ARENA_V2.HOWITZER_CLUSTER_VOLLEY_MIN,
        UDSD_ARENA_V2.HOWITZER_CLUSTER_VOLLEY_MAX
    );

    udsdArenaV2BossSpeak(
        server,
        state,
        entry,
        '§6“锁定，目标确认，执行火力覆盖。”'
    );

    udsdArenaV2QueueFireWave(server, entry, {
        kind: 'howitzer_cluster',
        targetUuid: target.uuid.toString(),
        delay: 0,
        shots: udsdArenaV2FireShotPlan(
            shotCount,
            UDSD_ARENA_V2.HOWITZER_CLUSTER_SHOT_INTERVAL,
            null
        )
    });

    console.info(
        `[UDSD][ArenaBoss] SKILL boss=${entry.name}` +
        ` owner=${entry.ownerName}` +
        ` skill=cluster_rocket_volley` +
        ` target=${String(target.username)}` +
        ` shots=${shotCount}`
    );

    return true;
}


// ======================================================
// Arena / Boss 生成与状态
// ======================================================
const UDSD_ARENA_V2_SURFACE_OFFSETS = [
    [ 4, 0,  0], [-4, 0,  0], [ 0, 0,  4], [ 0, 0, -4],
    [ 6, 0,  6], [-6, 0,  6], [ 6, 0, -6], [-6, 0, -6],
    [10, 0,  0], [-10, 0,  0], [ 0, 0, 10], [ 0, 0,-10],
    [12, 0,  6], [-12, 0,  6], [12, 0, -6], [-12, 0, -6],
    [ 6, 0, 12], [-6, 0, 12], [ 6, 0,-12], [-6, 0,-12],
    [14, 0,  0], [-14, 0,  0], [ 0, 0, 14], [ 0, 0,-14],
    [14, 0, 10], [-14, 0, 10], [14, 0,-10], [-14, 0,-10],
    [10, 0, 14], [-10, 0, 14], [10, 0,-14], [-10, 0,-14],
    [18, 0,  0], [-18, 0,  0], [ 0, 0, 18], [ 0, 0,-18]
];

function udsdArenaV2RejectDuplicateTendril(tendril, level) {
    if (!tendril || !level) return true;

    try {
        let box = tendril.getBoundingBox().inflate(32, 32, 32);
        let nearby = level.getEntitiesWithin(box);
        let ownUuid = tendril.uuid.toString();

        for (let other of nearby) {
            if (!other || !other.isAlive()) continue;
            if (String(other.type) !== 'spore:arena_tendril') continue;
            if (other.uuid.toString() === ownUuid) continue;

            let dSq = udsdArenaV2HorizontalDistSq(
                other.x, other.z,
                tendril.x, tendril.z
            );

            if (dSq <= 32 * 32) return true;
        }
    } catch (e) {
        // 检查异常时放行，避免误杀合法 Tendril。
        console.warn(`[UDSD][ArenaV2] Tendril 去重检查失败，按放行处理: ${e}`);
    }

    return false;
}

function udsdArenaV2CorruptGround(level, x, y, z) {
    let bx = Math.floor(Number(x));
    let by = Math.floor(Number(y)) - 1;
    let bz = Math.floor(Number(z));

    for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
            try {
                let block = level.getBlock(bx + dx, by, bz + dz);
                if (['minecraft:bedrock', 'kubejs:joint_base_reinforced_concrete_foundation'].includes(String(block.id))) continue;
                block.set('spore:rooted_mycelium');
            } catch (e) {
                console.warn(`[UDSD][ArenaV2] rooted_mycelium 替换失败 @ ${bx + dx},${by},${bz + dz}: ${e}`);
            }
        }
    }
}

function udsdArenaV2CaptureParticipants(server, level, tendril) {
    let list = [];
    let radiusSq = UDSD_ARENA_V2.PARTICIPANT_RADIUS * UDSD_ARENA_V2.PARTICIPANT_RADIUS;

    server.getPlayers().forEach(player => {
        try {
            if (!player || !player.isAlive()) return;
            if (String(player.level.dimension) !== String(level.dimension)) return;

            let dSq = udsdArenaV2HorizontalDistSq(
                player.x, player.z,
                tendril.x, tendril.z
            );
            if (dSq > radiusSq) return;

            list.push({
                uuid: player.uuid.toString(),
                name: String(player.username)
            });
        } catch (ignored) {
        }
    });

    return list;
}

function udsdArenaV2BindOpeningMob(arena, mob, offset) {
    if (!arena || !mob) return;

    try {
        mob.persistentData.udsdArenaV2Bound = true;
        udsdArenaV2TagOwnedEntity(mob, mob.server, arena.id);
        mob.persistentData.udsdArenaV2AnchorX = Number(arena.anchorX);
        mob.persistentData.udsdArenaV2AnchorY = Number(arena.anchorY);
        mob.persistentData.udsdArenaV2AnchorZ = Number(arena.anchorZ);
        mob.persistentData.udsdArenaV2ReturnX = Number(offset[0] || 0);
        mob.persistentData.udsdArenaV2ReturnY = Number(offset[1] || 0);
        mob.persistentData.udsdArenaV2ReturnZ = Number(offset[2] || 0);
    } catch (ignored) {
    }

    if (!arena.boundMobIds) arena.boundMobIds = [];
    let uuid = mob.uuid.toString();
    if (!arena.boundMobIds.includes(uuid)) arena.boundMobIds.push(uuid);
}

function udsdArenaV2RegisterHohlfresserGuard(arena, mob) {
    if (!arena || !mob || String(mob.type) !== 'spore:hohlfresser') return;
    try {
        mob.persistentData.udsdArenaHohlfresserGuard = true;
        if (!global.udsdArenaHohlfresserGuards) global.udsdArenaHohlfresserGuards = {};
        global.udsdArenaHohlfresserGuards[mob.uuid.toString()] = {
            dim: String(arena.dim),
            arenaId: String(arena.id)
        };
    } catch (e) {
        console.error(`[UDSD][ArenaV2] 强袭蠕虫保护登记失败 uuid=${mob.uuid}: ${e}`);
    }
}

function udsdArenaV2ClearHohlfresserGuardsForArena(arenaId) {
    let guards = global.udsdArenaHohlfresserGuards || {};
    let wanted = String(arenaId || '');
    Object.keys(guards).forEach(uuid => {
        let record = guards[uuid];
        if (record && String(record.arenaId || '') === wanted) delete guards[uuid];
    });
}

function udsdArenaV2CreateOpeningMob(level, arena, mobId, offset, afterSpawn) {
    let mob = null;
    try {
        mob = level.createEntity(String(mobId));
        if (!mob) return null;

        mob.setPosition(
            Number(arena.anchorX) + Number(offset[0] || 0),
            Number(arena.anchorY) + Number(offset[1] || 0),
            Number(arena.anchorZ) + Number(offset[2] || 0)
        );

        // 重要：恢复旧版已长期验证过的安全顺序。
        // 先让 Spore 实体完成自身 spawn/finalize，再写 UDSD persistentData、名字和 Arena 绑定。
        // 不在 mob.spawn() 之前注入自定义 NBT，避免干扰 Spore 的首 tick 初始化。
        mob.spawn();

        udsdArenaV2BindOpeningMob(arena, mob, offset);
        if (afterSpawn) afterSpawn(mob);

        return mob;
    } catch (e) {
        console.error(`[UDSD][ArenaV2] 开场单位生成失败 ${mobId}: ${e}`);
        return null;
    }
}

function udsdArenaV2OpeningEliteEffects(mob, effects) {
    (effects || []).forEach(effect => {
        udsdArenaV2AddEffect(mob, effect[0], 72000, effect[1], true);
    });
    udsdArenaV2EnsureFollowRange(mob);
}

function udsdArenaV2SpawnOpeningArmy(server, state, arena) {
    let level = server.getLevel(String(arena.dim));
    if (!level) return false;

    if (!udsdArenaV2ChunkLoaded(level, arena.anchorX, arena.anchorY, arena.anchorZ)) {
        return false;
    }

    // 20 秒准备期结束后，全体开场单位在同一 tick 生成，正常激活 AI。
    console.info(`[UDSD][ArenaV2][OPENING-DIAG] BEGIN arena=${arena.id}`);

    // 先锋创建成功后登记 opening，再同步生成其余开场单位。
    console.info(`[UDSD][ArenaV2][OPENING-DIAG] SPAWN_BEGIN type=spore:verfall role=commander`);
    let commander = udsdArenaV2CreateOpeningMob(
        level,
        arena,
        'spore:verfall',
        [0, 32, 6],
        mob => {
            mob.persistentData.udsdArenaOpeningCommander = true;
            mob.persistentData.udsdArenaV2ParticipantsJson = JSON.stringify(arena.participants || []);
            udsdArenaV2SetName(mob, '【强袭先锋】');
        }
    );

    if (!commander) {
        console.error(`[UDSD][ArenaV2][OPENING-DIAG] SPAWN_FAIL type=spore:verfall role=commander`);
        return false;
    }

    udsdArenaV2ScaleHealth(commander, 2); // 共享先锋不读取玩家难度。
    udsdArenaV2OpeningEliteEffects(commander, [
        ['minecraft:resistance', 3],
        ['minecraft:speed', 1],
        ['minecraft:strength', 5],
        ['spore:marker', 5]
    ]);
    udsdArenaV2EnsureColoredHighlight(server, commander, UDSD_ARENA_V2_TEAM_COMMANDER);

    arena.commanderUuid = commander.uuid.toString();
    arena.commanderLastX = Number(commander.x);
    arena.commanderLastY = Number(commander.y);
    arena.commanderLastZ = Number(commander.z);
    arena.commanderLastSeen = udsdArenaV2GameTime(level, server);
    arena.commanderUnloadedSince = 0;
    arena.commanderMissingLoadedSince = 0;
    arena.phase = 'opening';
    arena.openingSpawned = true;

    console.info(
        `[UDSD][ArenaV2][OPENING-DIAG] SPAWN_OK type=spore:verfall role=commander uuid=${commander.uuid}`
    );

    udsdArenaV2SaveState(server, state);

    function spawnElite(mobId, offset, displayName, effects) {
        let mob = udsdArenaV2CreateOpeningMob(
            level, arena, mobId, offset,
            e => udsdArenaV2SetName(e, displayName)
        );
        if (!mob) return;
        udsdArenaV2OpeningEliteEffects(mob, effects);
        udsdArenaV2ActivateAdaptation(mob, server);
        if (String(mobId) === 'spore:hohlfresser') {
            udsdArenaV2RegisterHohlfresserGuard(arena, mob);
        }
    }

    spawnElite('spore:hindenburg', [6, 32, 0], '【强袭空堡】',
        [['minecraft:resistance', 1], ['spore:marker', 5]]);
    spawnElite('spore:hindenburg', [-6, 32, 0], '【强袭空堡】',
        [['minecraft:resistance', 1], ['spore:marker', 5]]);
    spawnElite('spore:hohlfresser', [0, -16, 0], '【强袭蠕虫】',
        [['minecraft:speed', 3], ['minecraft:resistance', 1], ['spore:marker', 5]]);
    spawnElite('spore:howitzer', [18, 0, 0], '【强袭哨卫】',
        [['minecraft:resistance', 1], ['spore:marker', 5]]);

    let vervaCount = udsdArenaV2RandomInt(
        UDSD_ARENA_V2.OPENING_VERVA_MIN,
        UDSD_ARENA_V2.OPENING_VERVA_MAX
    );
    let start = udsdArenaV2RandomInt(0, UDSD_ARENA_V2_SURFACE_OFFSETS.length - 1);
    for (let i = 0; i < vervaCount; i++) {
        let offset = UDSD_ARENA_V2_SURFACE_OFFSETS[
            (start + i) % UDSD_ARENA_V2_SURFACE_OFFSETS.length
        ];
        udsdArenaV2CreateOpeningMob(level, arena, 'spore:verva', offset, null);
    }
    udsdArenaV2SaveState(server, state);
    console.info(
        '[UDSD][ArenaV2] 开场单位同步生成完成 arena=' + arena.id +
        ' commander=' + arena.commanderUuid + ' verva=' + vervaCount
    );
    return true;
}

function udsdArenaV2BossProfile(profileId) {
    if (profileId === 'heavy_artillery') {
        return {
            id: 'heavy_artillery',
            entity: 'spore:howitzer',
            name: '重炮原型',
            adapted: true
        };
    }

    if (profileId === 'assault') {
        // TODO：当 Stahl 进化体完成时，需要替换为对应进化体。
        return {
            id: 'assault',
            entity: 'spore:stahl',
            name: '巨刃原型',
            adapted: false
        };
    }

    if (profileId === 'storm') {
        return {
            id: 'storm',
            entity: 'spore:kraken',
            name: '暴雨原型',
            adapted: true
        };
    }

    if (profileId === 'siege') {
        return {
            id: 'siege',
            entity: 'spore:leviathan',
            name: '破城原型',
            adapted: false
        };
    }

    // TODO：当 Verfall 进化体完成时，需要替换为对应进化体。
    return {
        id: 'flying_hunter',
        entity: 'spore:verfall',
        name: '飞龙原型',
        adapted: false
    };
}

const UDSD_ARENA_V2_BOSS_PROFILES = ['heavy_artillery', 'assault', 'flying_hunter', 'storm', 'siege'];

function udsdArenaV2RandomBossProfile() {
    let ids = UDSD_ARENA_V2_BOSS_PROFILES;
    return udsdArenaV2BossProfile(ids[udsdArenaV2RandomInt(0, ids.length - 1)]);
}

function udsdArenaV2BossSpawnOffset(arena, profile, index, total) {
    // 固定有限偏移表，彻底避免 Rhino/Math 路径把 Boss 坐标算成 NaN。
    // 多人时循环使用不同方向；飞龙原型只额外抬高 Y。
    const offsets = [
        [24, 0], [-24, 0], [0, 24], [0, -24],
        [18, 18], [-18, 18], [18, -18], [-18, -18],
        [30, 10], [-30, -10], [10, -30], [-10, 30]
    ];

    let safeIndex = Math.max(0, udsdArenaV2Int(index, 0));
    let pair = offsets[safeIndex % offsets.length];
    let y = profile && profile.id === 'flying_hunter' ? 20 : 0;

    return [
        udsdArenaV2Finite(pair[0], 24),
        udsdArenaV2Finite(y, 0),
        udsdArenaV2Finite(pair[1], 0)
    ];
}

function udsdArenaV2InitializeThresholdState(entry) {
    entry.thresholds = {};
    let list = udsdArenaV2Thresholds(entry.difficulty);

    list.forEach(ratio => {
        let key = String(Math.round(ratio * 100));
        entry.thresholds[key] = {
            ratio: ratio,
            armed: true,
            nextAllowed: 0
        };
    });
}

function udsdArenaV2ApplyBossBaseProfile(server, boss, entry) {
    if (!boss || !entry) return;

    // 在适应态可能调整属性之前保存此实体的默认基础血量。
    let defaultBase = Number(boss.getAttribute(UDSD_ARENA_V2_ATTRIBUTES.MAX_HEALTH).getBaseValue());
    udsdArenaV2SetName(boss, entry.name);

    if (entry.profile === 'heavy_artillery') {
        // Howitzer 已有正式适应/进化形态，直接调用 Spore 自己的 ActivateAdaptation。
        udsdArenaV2ActivateAdaptation(boss, server);

        udsdArenaV2AddEffect(boss, 'minecraft:resistance', 72000, 2, true);  // 抗性提升 III
        udsdArenaV2AddEffect(boss, 'minecraft:strength', 72000, 9, true);    // 力量 X
        udsdArenaV2AddEffect(boss, 'minecraft:regeneration', 72000, 3, true);// 生命恢复 IV
        udsdArenaV2AddEffect(boss, 'minecraft:fire_resistance', 72000, 0, false);
        udsdArenaV2AddEffect(boss, 'spore:marker', 72000, 5, false);
    } else if (entry.profile === 'assault') {
        udsdArenaV2AddEffect(boss, 'minecraft:jump_boost', 72000, 3, true); // 跳跃提升 IV
        udsdArenaV2AddEffect(boss, 'minecraft:fire_resistance', 72000, 0, false);
        udsdArenaV2AddEffect(boss, 'spore:marker', 72000, 5, false);
    } else if (entry.profile === 'storm') {
        // 暴雨原型固定为 Kraken 的 Spore 原生进化态；不额外给予抗性/护甲。
        udsdArenaV2EnsureAdapted(boss, server, 'storm_spawn');
        udsdArenaV2AddEffect(boss, 'minecraft:regeneration', 72000, 5, true); // 生命恢复 VI
        udsdArenaV2AddEffect(boss, 'minecraft:speed', 72000, 3, true);        // 速度 IV
        udsdArenaV2AddEffect(boss, 'minecraft:jump_boost', 72000, 7, true);   // 跳跃提升 VIII
        udsdArenaV2AddEffect(boss, 'minecraft:fire_resistance', 72000, 0, false);
        udsdArenaV2AddEffect(boss, 'spore:marker', 72000, 5, false);
    } else if (entry.profile === 'siege') {
        // 破城原型依赖主动弹射接近目标，地面移动刻意保持迟缓。
        udsdArenaV2AddEffect(boss, 'minecraft:slowness', 72000, 1, true);    // 缓慢 II
        udsdArenaV2AddEffect(boss, 'minecraft:resistance', 72000, 1, true);  // 抗性提升 II
        udsdArenaV2AddEffect(boss, 'minecraft:strength', 72000, 9, true);    // 力量 X
        udsdArenaV2AddEffect(boss, 'minecraft:fire_resistance', 72000, 0, false);
        udsdArenaV2AddEffect(boss, 'spore:marker', 72000, 5, false);
    } else {
        udsdArenaV2AddEffect(boss, 'minecraft:speed', 72000, 3, true);       // 速度 IV
        udsdArenaV2AddEffect(boss, 'minecraft:jump_boost', 72000, 3, true);  // 跳跃提升 IV
        udsdArenaV2AddEffect(boss, 'minecraft:resistance', 72000, 1, true);  // 抗性提升 II
        udsdArenaV2AddEffect(boss, 'minecraft:strength', 72000, 9, true);    // 力量 X
        udsdArenaV2AddEffect(boss, 'minecraft:fire_resistance', 72000, 0, false);
        udsdArenaV2AddEffect(boss, 'spore:marker', 72000, 5, false);
    }

    udsdArenaV2EnsureFollowRange(boss);
    udsdArenaV2ScaleHealth(boss, udsdArenaV2BossHealthMultiplier(entry), defaultBase);
    // 直接赋予精确吸收量，不用药水等级近似；只在出生时发放一次。
    if (entry.difficulty === 'master' && !boss.persistentData.udsdArenaBossAbsorptionGranted) {
        let base = Number(boss.persistentData.udsdArenaBossOriginalBaseHealth);
        if (isFinite(base) && base > 0) {
            try {
                boss.setAbsorptionAmount(base * 2);
                boss.persistentData.udsdArenaBossAbsorptionGranted = true;
            } catch (e) {
                console.error('[UDSD][ArenaV2] 大师原型伤害吸收设置失败: ' + e);
            }
        }
    }
}

function udsdArenaV2SetStahlArmorPhase(boss, entry, now) {
    if (!boss || !entry) return;

    // 清除上一轮“狂暴恢复阶段”的全部近战强化。
    udsdArenaV2RemoveEffect(boss, 'minecraft:regeneration');
    udsdArenaV2RemoveEffect(boss, 'minecraft:speed');
    udsdArenaV2RemoveEffect(boss, 'minecraft:jump_boost');
    udsdArenaV2RemoveEffect(boss, 'minecraft:strength');

    // 装甲阶段：
    // 抗性 VI + 缓慢 IV + 缓降 II。
    //
    // 设计上这是一个高防御、低机动阶段，
    // 不再保留旧版速度 VI。
    udsdArenaV2AddEffect(
        boss,
        'minecraft:resistance',
        UDSD_ARENA_V2.STAHL_PHASE_TICKS + 20,
        5,
        true
    ); // 抗性 VI

    udsdArenaV2AddEffect(
        boss,
        'minecraft:slowness',
        UDSD_ARENA_V2.STAHL_PHASE_TICKS + 20,
        3,
        true
    ); // 缓慢 IV

    udsdArenaV2AddEffect(
        boss,
        'minecraft:slow_falling',
        UDSD_ARENA_V2.STAHL_PHASE_TICKS + 20,
        1,
        true
    ); // 缓降 II

    entry.stahlPhase = 'armor';
    entry.stahlPhaseEnds =
        Number(now) + UDSD_ARENA_V2.STAHL_PHASE_TICKS;

    // 每次重新进入装甲阶段，都从 5 秒后开始第一轮近卫增援。
    entry.nextStahlArmorSupport =
        Number(now) + UDSD_ARENA_V2.STAHL_ARMOR_SUPPORT_INTERVAL;
}

function udsdArenaV2SetStahlRegenPhase(boss, entry, now) {
    if (!boss || !entry) return;

    // 离开装甲阶段，移除防御/迟缓效果。
    udsdArenaV2RemoveEffect(boss, 'minecraft:resistance');
    udsdArenaV2RemoveEffect(boss, 'minecraft:slowness');
    udsdArenaV2RemoveEffect(boss, 'minecraft:slow_falling');

    // 狂暴恢复阶段：
    // 恢复 XII + 速度 VIII + 跳跃 VIII + 力量 XX。
    //
    // 原生命恢复为 VI，这里按“翻倍”提升到 XII。
    udsdArenaV2AddEffect(
        boss,
        'minecraft:regeneration',
        UDSD_ARENA_V2.STAHL_PHASE_TICKS + 20,
        11,
        true
    ); // 生命恢复 XII

    udsdArenaV2AddEffect(
        boss,
        'minecraft:speed',
        UDSD_ARENA_V2.STAHL_PHASE_TICKS + 20,
        7,
        true
    ); // 速度 VIII

    udsdArenaV2AddEffect(
        boss,
        'minecraft:jump_boost',
        UDSD_ARENA_V2.STAHL_PHASE_TICKS + 20,
        7,
        true
    ); // 跳跃提升 VIII

    udsdArenaV2AddEffect(
        boss,
        'minecraft:strength',
        UDSD_ARENA_V2.STAHL_PHASE_TICKS + 20,
        19,
        true
    ); // 力量 XX

    entry.stahlPhase = 'regen';
    entry.stahlPhaseEnds =
        Number(now) + UDSD_ARENA_V2.STAHL_PHASE_TICKS;

    // 离开装甲阶段立即停用装甲增援计时。
    entry.nextStahlArmorSupport = 0;
}


// ======================================================
// 巨刃原型：普通装甲 / 恢复相位事件
// ======================================================
function udsdArenaV2EnterStahlArmorPhase(
    server,
    state,
    boss,
    entry,
    now,
    emitEvent
) {
    udsdArenaV2SetStahlArmorPhase(boss, entry, now);
    udsdArenaV2EnsureColoredHighlight(server, boss, UDSD_ARENA_V2_TEAM_ARMORED);

    if (
        emitEvent === false ||
        !boss ||
        !boss.isAlive()
    ) {
        return;
    }

    udsdArenaV2BossSpeak(
        server,
        state,
        entry,
        '§c“软弱无力！”'
    );

    let center = udsdArenaV2BossCenter(boss);
    let level = boss.level;

    // 4 Wendigo
    // 迅捷 IV + 抗性 I
    udsdArenaV2SpawnSupportRingAt(
        server,
        entry.arenaId,
        level,
        center,
        'spore:wendigo',
        4,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
        0,
        1,
        mob => {
            udsdArenaV2AddEffect(
                mob,
                'minecraft:speed',
                72000,
                3,
                true
            );

            udsdArenaV2AddEffect(
                mob,
                'minecraft:resistance',
                72000,
                0,
                true
            );
        }
    );

    // 4 H-Vindicator
    // 迅捷 II + 抗性 II + 恢复 IV
    udsdArenaV2SpawnSupportRingAt(
        server,
        entry.arenaId,
        level,
        center,
        'spore:hvindicator',
        4,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
        0,
        1,
        mob => {
            udsdArenaV2AddEffect(
                mob,
                'minecraft:speed',
                72000,
                1,
                true
            );

            udsdArenaV2AddEffect(
                mob,
                'minecraft:resistance',
                72000,
                1,
                true
            );

            udsdArenaV2AddEffect(
                mob,
                'minecraft:regeneration',
                72000,
                3,
                true
            );
        }
    );
}

function udsdArenaV2EnterStahlRegenPhase(
    server,
    state,
    boss,
    entry,
    now,
    emitEvent
) {
    udsdArenaV2SetStahlRegenPhase(boss, entry, now);
    udsdArenaV2EnsureColoredHighlight(server, boss, UDSD_ARENA_V2_TEAM_PERSONAL);

    if (
        emitEvent === false ||
        !boss ||
        !boss.isAlive()
    ) {
        return;
    }

    udsdArenaV2BossSpeak(
        server,
        state,
        entry,
        '§d“如此孱弱，你造成的损伤不值一提！”'
    );

    let center = udsdArenaV2BossCenter(boss);
    let level = boss.level;

    // 4 Inquisitor
    // 抗性 IV
    udsdArenaV2SpawnSupportRingAt(
        server,
        entry.arenaId,
        level,
        center,
        'spore:inquisitor',
        4,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
        0,
        1,
        mob => {
            udsdArenaV2AddEffect(
                mob,
                'minecraft:resistance',
                72000,
                3,
                true
            );
        }
    );

    // 12 Gorgon
    // 迅捷 I + 力量 IV
    udsdArenaV2SpawnSupportRingAt(
        server,
        entry.arenaId,
        level,
        center,
        'spore:gorgon',
        12,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
        0,
        1,
        mob => {
            udsdArenaV2AddEffect(
                mob,
                'minecraft:speed',
                72000,
                0,
                true
            );

            udsdArenaV2AddEffect(
                mob,
                'minecraft:strength',
                72000,
                3,
                true
            );
        }
    );
}

function udsdArenaV2FindPersonalBossSpawn(level, owner, arena, profile, index) {
    // 第二阶段 Boss 的生成位置只以袭击开始时记录的 Tendril 锚点为准。
    // X / Z 各自独立随机偏移 -16 ~ +16 格，不再参考玩家当前位置。
    let anchorX = udsdArenaV2Finite(arena.anchorX, 0);
    let anchorY = udsdArenaV2Finite(arena.anchorY, 64);
    let anchorZ = udsdArenaV2Finite(arena.anchorZ, 0);

    // 最多重试 12 个不同随机 XZ 点；只调整 Y 以避免塞进方块，
    // 绝不回退到玩家附近。
    for (let attempt = 0; attempt < 12; attempt++) {
        let dx = udsdArenaV2RandomInt(-16, 16);
        let dz = udsdArenaV2RandomInt(-16, 16);
        let x = Math.floor(anchorX + dx) + 0.5;
        let z = Math.floor(anchorZ + dz) + 0.5;

        let baseY = Math.floor(anchorY) + (profile && profile.id === 'flying_hunter' ? 8 : 2);

        // 在 Tendril 原始 Y 附近向上有限寻找两格空气。
        for (let dy = 0; dy <= 8; dy++) {
            let y = baseY + dy;
            try {
                let b0 = level.getBlock(Math.floor(x), y, Math.floor(z));
                let b1 = level.getBlock(Math.floor(x), y + 1, Math.floor(z));
                if (
                    udsdArenaRewardIsAirLike(b0.id) &&
                    udsdArenaRewardIsAirLike(b1.id)
                ) {
                    return { x: x, y: y, z: z, dx: dx, dz: dz };
                }
            } catch (ignored) {
            }
        }
    }

    // 极端地形兜底仍然只使用 Tendril 锚点，不使用 owner 坐标。
    let fallbackDx = udsdArenaV2RandomInt(-16, 16);
    let fallbackDz = udsdArenaV2RandomInt(-16, 16);
    return {
        x: Math.floor(anchorX + fallbackDx) + 0.5,
        y: Math.floor(anchorY) + (profile && profile.id === 'flying_hunter' ? 12 : 4),
        z: Math.floor(anchorZ + fallbackDz) + 0.5,
        dx: fallbackDx,
        dz: fallbackDz
    };
}

function udsdArenaV2SpawnPersonalBoss(server, state, arena, participant, index, total, profileId) {
    let owner = udsdArenaV2FindPlayer(server, participant.uuid);
    if (!owner) return null;

    let profile = profileId ? udsdArenaV2BossProfile(profileId) : udsdArenaV2RandomBossProfile();
    let difficulty = udsdArenaV2DifficultySnapshot(owner);
    let level = server.getLevel(String(arena.dim));

    if (!level) {
        console.warn(`[UDSD][ArenaV2] 个人 Boss 生成失败：Arena 维度不可用 owner=${participant.name}`);
        return null;
    }

    let spawn = udsdArenaV2FindPersonalBossSpawn(
        level,
        owner,
        arena,
        profile,
        index
    );

    let boss = level.createEntity(profile.entity);
    if (!boss) {
        console.error(`[UDSD][ArenaV2] 无法创建 Boss entity=${profile.entity}`);
        return null;
    }

    let now = udsdArenaV2GameTime(level, server);
    let uuid = boss.uuid.toString();

    let anchorX = udsdArenaV2Finite(arena.anchorX, spawn.x);
    let anchorY = udsdArenaV2Finite(arena.anchorY, spawn.y);
    let anchorZ = udsdArenaV2Finite(arena.anchorZ, spawn.z);

    let entry = {
        uuid: uuid,
        arenaId: String(arena.id),
        profile: profile.id,
        entity: profile.entity,
        name: profile.name,
        ownerUuid: String(participant.uuid),
        ownerName: String(participant.name),
        difficulty: difficulty,

        // 每个个人 Boss 自己保存本轮 Arena 的完整开局参与者名单。
        participants: (arena.participants || []).map(p => ({
            uuid: String(p.uuid),
            name: String(p.name || '')
        })),

        dim: String(arena.dim),
        anchorX: anchorX,
        anchorY: anchorY,
        anchorZ: anchorZ,

        // 回拉点仍按 Arena 锚点记录，但实际值来自这次“玩家附近”的真实出生点。
        returnX: udsdArenaV2Finite(spawn.x, anchorX) - anchorX,
        returnY: udsdArenaV2Finite(spawn.y, anchorY) - anchorY,
        returnZ: udsdArenaV2Finite(spawn.z, anchorZ) - anchorZ,

        status: 'active',
        rewardGenerated: false,
        pendingDiscard: false,
        lostReported: false,

        lastX: udsdArenaV2Finite(spawn.x, anchorX),
        lastY: udsdArenaV2Finite(spawn.y, anchorY),
        lastZ: udsdArenaV2Finite(spawn.z, anchorZ),
        lastSeen: now,
        unloadedSince: 0,
        missingLoadedSince: 0,

        nextHowitzerStrike: 0,
        nextHowitzerCluster: 0,
        nextVerfallBusser: 0,
        nextVerfallAP: 0,
        reconstructedGrowthSpawned: 0,
        reconstructedGrowthThresholds: {},
        nextStormAA: 0,
        stormAARounds: UDSD_ARENA_V2.STORM_AA_ROUND_STEP,
        nextStormLightning: 0,
        nextSiegeLaunch: 0,
        nextSiegeVolley: 0,
        siegeAwaitingLanding: false,
        siegeLaunchStartedAt: 0,
        siegeAbsorptionGrants: 0,
        siegeBarrageQueue: 0,
        siegeBarrageRunning: false,
        siegeBarrageToken: 0,
        siegeBarrageStartedAt: 0,
        stahlPhase: '',
        stahlPhaseEnds: 0,
        completedAt: 0,
        cleanupAfter: 0
    };

    udsdArenaV2InitializeThresholdState(entry);

    if (profile.id === 'heavy_artillery') {
        entry.nextHowitzerStrike =
            now +
            UDSD_ARENA_V2.HOWITZER_STRIKE_BASE +
            udsdArenaV2RandomInt(
                UDSD_ARENA_V2.HOWITZER_STRIKE_JITTER_MIN,
                UDSD_ARENA_V2.HOWITZER_STRIKE_JITTER_MAX
            );

        entry.nextHowitzerCluster =
            now +
            udsdArenaV2RandomInt(
                UDSD_ARENA_V2.HOWITZER_CLUSTER_INTERVAL_MIN,
                UDSD_ARENA_V2.HOWITZER_CLUSTER_INTERVAL_MAX
            );
    } else if (profile.id === 'flying_hunter') {
        entry.nextVerfallBusser = now + UDSD_ARENA_V2.VERFALL_BUSSER_INTERVAL;
        entry.nextVerfallAP = now + UDSD_ARENA_V2.VERFALL_AP_INTERVAL;
    } else if (profile.id === 'storm') {
        entry.nextStormAA = now + UDSD_ARENA_V2.STORM_AA_INTERVAL;
    } else if (profile.id === 'siege') {
        entry.nextSiegeLaunch = now + 80;
        entry.nextSiegeVolley = now + UDSD_ARENA_V2.SIEGE_VOLLEY_INTERVAL;
    }

    state.bosses[uuid] = entry;

    let lock = state.locks[udsdArenaV2LockKey(arena.id, participant.uuid)];
    if (lock) {
        lock.phase = 'boss';
        lock.bossUuid = uuid;
        lock.bossName = profile.name;
        lock.active = true;
        lock.lastPunish = -999999;
    }

    boss.persistentData.udsdArenaPersonalBoss = true;
    boss.persistentData.udsdArenaV2BossUuid = uuid;
    udsdArenaV2TagOwnedEntity(boss, server, arena.id);
    boss.persistentData.udsdArenaV2OwnerUuid = String(participant.uuid);
    boss.persistentData.udsdArenaV2OwnerName = String(participant.name);
    boss.persistentData.udsdArenaV2Difficulty = difficulty;
    boss.persistentData.udsdArenaV2Profile = profile.id;
    boss.persistentData.udsdArenaV2ParticipantsJson = JSON.stringify(arena.participants || []);

    boss.setPosition(entry.lastX, entry.lastY, entry.lastZ);

    // 先存 registry，让 EntityEvents.spawned 能识别这个 Boss。
    udsdArenaV2SaveState(server, state);
    boss.spawn();

    if (
        !isFinite(Number(boss.x)) ||
        !isFinite(Number(boss.y)) ||
        !isFinite(Number(boss.z))
    ) {
        console.warn(
            `[UDSD][ArenaBoss] spawn后检测到非有限坐标，立即回拉 boss=${profile.name}` +
            ` owner=${participant.name}`
        );
        boss.setPosition(entry.lastX, entry.lastY, entry.lastZ);
    } else {
        entry.lastX = udsdArenaV2Finite(boss.x, entry.lastX);
        entry.lastY = udsdArenaV2Finite(boss.y, entry.lastY);
        entry.lastZ = udsdArenaV2Finite(boss.z, entry.lastZ);
    }

    udsdArenaV2ApplyBossBaseProfile(server, boss, entry);
    udsdArenaV2EnsureColoredHighlight(server, boss, UDSD_ARENA_V2_TEAM_PERSONAL);

    if (profile.id === 'storm') {
        try {
            // 1 小时雷暴；新的暴雨原型出现时会重新刷新时长。
            level.setWeatherParameters(0, 72000, true, true);
        } catch (e) {
            console.warn('[UDSD][ArenaV2] 暴雨原型强制雷暴失败: ' + e);
        }
        udsdArenaV2BossSpeak(server, state, entry, '§3“海潮翻涌！暴雨倾盆！”');
    }

    if (profile.id === 'assault') {
        udsdArenaV2EnterStahlArmorPhase(
            server,
            state,
            boss,
            entry,
            now,
            true
        );
    }

    owner.tell(
        Text.yellow(
            `❗[联合基地警告]袭击核心附近出现高危感染体原型${profile.name}，已锁定指挥官${participant.name}！`
        ).bold()
    );

    console.info(
        `[UDSD][ArenaBoss] SPAWN boss=${profile.name} type=${profile.entity} uuid=${uuid}` +
        ` owner=${participant.name} diff=${difficulty}` +
        ` pos=(${entry.lastX.toFixed(1)},${entry.lastY.toFixed(1)},${entry.lastZ.toFixed(1)})` +
        ` anchor=(${Number(arena.anchorX).toFixed(1)},${Number(arena.anchorY).toFixed(1)},${Number(arena.anchorZ).toFixed(1)})` +
        ` offsetXZ=(${Number(spawn.dx || 0)},${Number(spawn.dz || 0)})`
    );

    return entry;
}


// ======================================================
// Boss 增援 / 血线事件
// ======================================================
// 本轮全部二阶段 Boss 被正常击杀时只清理触手并完成 Arena；不再生成额外奖励桶。
function udsdArenaV2TryCleanupAfterPhase2Bosses(server, state, arena, loadedTendril) {
    if (!server || !state || !arena || arena.phase !== 'bosses') return false;
    if (arena.phase2CleanupResolved) return false;

    let bossUuids = Array.isArray(arena.phase2BossUuids) ? arena.phase2BossUuids : [];
    if (bossUuids.length <= 0) return false;

    for (let i = 0; i < bossUuids.length; i++) {
        let bossEntry = state.bosses[String(bossUuids[i])];
        if (!bossEntry || String(bossEntry.arenaId) !== String(arena.id) || bossEntry.status !== 'killed') {
            return false;
        }
    }

    let level = server.getLevel(String(arena.dim));
    if (!level) {
        arena.phase2CleanupPending = true;
        return true;
    }

    let tendril = loadedTendril || null;
    if (!tendril) {
        try { tendril = level.getEntity(String(arena.tendrilUuid)); } catch (ignored) { tendril = null; }
    }

    if (!tendril || !tendril.isAlive() || String(tendril.type) !== 'spore:arena_tendril') {
        if (!udsdArenaV2ChunkLoaded(level, arena.anchorX, arena.anchorY, arena.anchorZ)) {
            arena.phase2CleanupPending = true;
            return true;
        }

        // 触手已经由原生逻辑移除时只收束状态。
        arena.phase2CleanupResolved = true;
        arena.phase2CleanupPending = false;
        arena.phase = 'completed';
        arena.completedAt = udsdArenaV2GameTime(level, server);
        udsdArenaV2ClearArenaFireControllers(arena.id, state);
        return true;
    }

    // 先落盘一次性标志，再执行删除，避免同 Tick 多个死亡回调重复结算。
    arena.phase2CleanupResolved = true;
    arena.phase2CleanupPending = false;
    arena.phase = 'completed';
    arena.completedAt = udsdArenaV2GameTime(level, server);
    udsdArenaV2ClearArenaFireControllers(arena.id, state);
    udsdArenaV2SaveState(server, state);

    try {
        tendril.persistentData.udsdArenaV2TendrilCancelled = true;
        tendril.discard();
    } catch (e) {
        console.error(`[UDSD][ArenaV2] 二阶段全灭触手清理失败 arena=${arena.id}: ${e}`);
    }

    console.info(
        `[UDSD][ArenaV2] PHASE2_CLEANUP arena=${arena.id}` +
        ` bosses=${bossUuids.length} tendril=${arena.tendrilUuid}`
    );
    return true;
}

function udsdArenaV2RandomSquareRingOffset(inner, outer) {
    let inR = Math.max(
        0,
        udsdArenaV2Int(inner, 0)
    );

    let outR = Math.max(
        inR + 1,
        udsdArenaV2Int(outer, inR + 1)
    );

    // 不使用 sin / cos。
    // XZ 都限制在 ±outer；排除中心 ±inner 方形区域。
    for (let i = 0; i < 16; i++) {
        let dx = udsdArenaV2RandomInt(-outR, outR);
        let dz = udsdArenaV2RandomInt(-outR, outR);

        if (
            Math.abs(dx) > inR ||
            Math.abs(dz) > inR
        ) {
            return {
                dx: dx,
                dz: dz
            };
        }
    }

    return {
        dx: outR,
        dz: 0
    };
}

function udsdArenaV2BossCenter(boss) {
    return {
        x: udsdArenaV2Finite(
            boss ? boss.x : 0,
            0
        ),
        y: udsdArenaV2Finite(
            boss ? boss.y : 64,
            64
        ),
        z: udsdArenaV2Finite(
            boss ? boss.z : 0,
            0
        )
    };
}

function udsdArenaV2SpawnSupportRingAt(
    server,
    arenaId,
    level,
    center,
    mobId,
    count,
    inner,
    outer,
    yMin,
    yMax,
    configure
) {
    if (!level || !center) return [];

    let amount = Math.max(
        0,
        udsdArenaV2Int(count, 0)
    );

    let result = [];

    let spawned = 0;
    for (let i = 0; i < amount; i++) {
        try {
            let mob =
                level.createEntity(String(mobId));

            if (!mob) continue;

            let off =
                udsdArenaV2RandomSquareRingOffset(
                    inner,
                    outer
                );

            let dy =
                udsdArenaV2RandomInt(
                    yMin,
                    yMax
                );

            mob.setPosition(
                Number(center.x) + Number(off.dx),
                Number(center.y) + Number(dy),
                Number(center.z) + Number(off.dz)
            );

            udsdArenaV2TagOwnedEntity(mob, server, arenaId);
            mob.spawn();

            if (
                typeof configure === 'function'
            ) {
                try {
                    configure(mob, i);
                } catch (e) {
                    console.warn(
                        `[UDSD][ArenaV2] Boss 增援配置失败 ${mobId}: ${e}`
                    );
                }
            }

            result.push(mob);
        } catch (e) {
            console.warn(
                `[UDSD][ArenaV2] Boss 增援生成失败 ${mobId}: ${e}`
            );
        }
    }

    return result;
}

// 兼容旧调用点。
// 现在所有普通 Boss 增援统一在 Boss 周围 8~16 格外环。
function udsdArenaV2SpawnSupportNearBoss(
    level,
    boss,
    mobId,
    count,
    vertical
) {
    if (!boss) return [];
    let center =
        udsdArenaV2BossCenter(boss);

    center.y +=
        udsdArenaV2Finite(vertical, 0);

    return udsdArenaV2SpawnSupportRingAt(
        boss.server,
        boss.persistentData.udsdArenaV2ArenaId,
        level,
        center,
        mobId,
        count,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
        0,
        1,
        null
    );
}

function udsdArenaV2SpawnAdaptedSiegers(
    server,
    arenaId,
    level,
    center,
    count,
    extraResistance
) {
    return udsdArenaV2SpawnSupportRingAt(
        server,
        arenaId,
        level,
        center,
        'spore:sieger',
        count,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
        UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
        0,
        1,
        mob => {
            udsdArenaV2ActivateAdaptation(
                mob,
                server
            );

            if (extraResistance) {
                // 抗性 III
                udsdArenaV2AddEffect(
                    mob,
                    'minecraft:resistance',
                    72000,
                    2,
                    true
                );
            }
        }
    );
}


// ======================================================
// 飞龙三条血线：《重构增生体》
// ======================================================
function udsdArenaV2SpawnReconstructedGrowthAt(
    server,
    state,
    sourceEntry,
    level,
    x,
    y,
    z
) {
    if (
        !server ||
        !sourceEntry ||
        !level
    ) {
        return null;
    }

    try {
        let mob =
            level.createEntity('spore:verfall');

        if (!mob) return null;

        mob.setPosition(
            Number(x),
            Number(y),
            Number(z)
        );

        udsdArenaV2TagOwnedEntity(mob, server, sourceEntry.arenaId);
        mob.spawn();

        // 防止远离玩家时被原版自然清除；其复活资格只由源 Boss 是否存活决定。
        try {
            mob.setPersistenceRequired();
        } catch (ignored) {
        }

        // 最大生命值压到普通 Verfall 的 50%。
        try {
            let attr =
                mob.getAttribute(
                    UDSD_ARENA_V2_ATTRIBUTES.MAX_HEALTH
                );

            if (attr) {
                let base =
                    Number(attr.getBaseValue());

                if (
                    isFinite(base) &&
                    base > 0
                ) {
                    attr.setBaseValue(
                        Math.max(
                            1,
                            base * 0.5
                        )
                    );

                    mob.setHealth(
                        mob.getMaxHealth()
                    );
                }
            }
        } catch (e) {
            console.warn(
                `[UDSD][ArenaV2] 重构增生体半血设置失败: ${e}`
            );
        }

        try {
            mob.setCustomName(
                Text.of('《重构增生体》')
            );

            mob.setCustomNameVisible(true);
        } catch (ignored) {
        }

        mob.persistentData.udsdArenaReconstructedGrowth =
            true;

        mob.persistentData.udsdArenaReconstructedSourceBossUuid =
            String(sourceEntry.uuid);

        mob.persistentData.udsdArenaReconstructedArenaId =
            String(sourceEntry.arenaId);

        mob.persistentData.udsdArenaReconstructedDim =
            String(sourceEntry.dim);

        mob.persistentData.udsdArenaV2ParticipantsJson =
            JSON.stringify(
                udsdArenaV2EntryParticipants(
                    state,
                    sourceEntry
                )
            );

        udsdArenaV2EnsureHighlightTeams(server);

        udsdArenaV2EnsureColoredHighlight(
            server,
            mob,
            UDSD_ARENA_V2_TEAM_RECONSTRUCTED
        );

        return mob;
    } catch (e) {
        console.warn(
            `[UDSD][ArenaV2] 重构增生体生成失败: ${e}`
        );

        return null;
    }
}

function udsdArenaV2SpawnReconstructedGrowthGroup(
    server,
    state,
    entry,
    level,
    center,
    count
) {
    let amount = Math.max(
        0,
        udsdArenaV2Int(count, 0)
    );
    let spawned = 0;

    for (let i = 0; i < amount; i++) {
        let off =
            udsdArenaV2RandomSquareRingOffset(
                UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
                UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER
            );

        if (udsdArenaV2SpawnReconstructedGrowthAt(
            server,
            state,
            entry,
            level,
            Number(center.x) + off.dx,
            Number(center.y) +
                udsdArenaV2RandomInt(0, 4),
            Number(center.z) + off.dz
        )) spawned++;
    }

    return spawned;
}


// ======================================================
// 飞龙原型：猎群落雷与周期小口径 AP
// ======================================================
function udsdArenaV2SpawnVerfallHuntLightning(level, target, arenaId) {
    if (!level || !target || !target.isAlive()) return 0;
    let amount = udsdArenaV2RandomInt(
        UDSD_ARENA_V2.VERFALL_HUNT_LIGHTNING_MIN,
        UDSD_ARENA_V2.VERFALL_HUNT_LIGHTNING_MAX
    );
    let spawned = 0;
    for (let i = 0; i < amount; i++) {
        try {
            let lightning = level.createEntity('minecraft:lightning_bolt');
            if (!lightning) continue;
            let dx = udsdArenaV2RandomInt(
                -UDSD_ARENA_V2.VERFALL_HUNT_LIGHTNING_RADIUS,
                UDSD_ARENA_V2.VERFALL_HUNT_LIGHTNING_RADIUS
            );
            let dz = udsdArenaV2RandomInt(
                -UDSD_ARENA_V2.VERFALL_HUNT_LIGHTNING_RADIUS,
                UDSD_ARENA_V2.VERFALL_HUNT_LIGHTNING_RADIUS
            );
            lightning.setPosition(
                Math.floor(Number(target.x)) + dx + 0.5,
                Number(target.y),
                Math.floor(Number(target.z)) + dz + 0.5
            );
            udsdArenaV2TagOwnedEntity(lightning, target.server, arenaId);
            lightning.spawn();
            spawned++;
        } catch (e) {
            console.warn('[UDSD][ArenaV2] 飞龙原型猎群落雷生成失败: ' + e);
        }
    }
    return spawned;
}

function udsdArenaV2StrikeVerfallHuntTarget(server, state, entry) {
    if (!server || !state || !entry) return 0;
    let target = udsdArenaV2SelectPreferredParticipant(server, state, entry);
    if (!target) return 0;
    return udsdArenaV2SpawnVerfallHuntLightning(target.level, target, entry.arenaId);
}

function udsdArenaV2SpawnVerfallSmallAP(level, boss, target) {
    if (!level || !boss || !target || !boss.isAlive() || !target.isAlive()) return false;
    let source = { x: Number(boss.x), y: udsdArenaV2EntityEyeY(boss), z: Number(boss.z) };
    let aim = { x: Number(target.x), y: udsdArenaV2EntityEyeY(target), z: Number(target.z) };
    let dir = udsdArenaV2DirectionWithSpread(
        source,
        aim,
        UDSD_ARENA_V2.VERFALL_AP_SPREAD_DEGREES
    );
    if (!dir) return false;
    try {
        let shell = level.createEntity('superbwarfare:small_cannon_shell');
        if (!shell) return false;
        try { shell.setOwner(boss); } catch (ignored) {}
        shell.setGravity(0);
        let forward = udsdArenaV2ProjectileForwardOffset(boss);
        shell.setPosition(
            source.x + dir.x * forward,
            source.y + dir.y,
            source.z + dir.z * forward
        );
        shell.setMotion(
            dir.x * UDSD_ARENA_V2.VERFALL_AP_SPEED,
            dir.y * UDSD_ARENA_V2.VERFALL_AP_SPEED,
            dir.z * UDSD_ARENA_V2.VERFALL_AP_SPEED
        );
        udsdArenaV2TagBossEntity(shell, boss);
        global.udsdArmMobShot(shell, global.udsdArenaShotLife(source, aim, UDSD_ARENA_V2.VERFALL_AP_SPEED));
        shell.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 飞龙原型小口径 AP 生成失败: ' + e);
        return false;
    }
}

function udsdArenaV2StartVerfallAPVolley(server, state, entry) {
    if (!server || !state || !entry) return false;
    let target = udsdArenaV2SelectPreferredParticipant(server, state, entry);
    if (!target) return false;
    let shots = udsdArenaV2RandomInt(
        UDSD_ARENA_V2.VERFALL_AP_VOLLEY_MIN,
        UDSD_ARENA_V2.VERFALL_AP_VOLLEY_MAX
    );
    udsdArenaV2QueueFireWave(server, entry, {
        kind: 'verfall_ap',
        targetUuid: target.uuid.toString(),
        delay: 0,
        shots: udsdArenaV2FireShotPlan(
            shots,
            UDSD_ARENA_V2.VERFALL_AP_SHOT_INTERVAL,
            null
        )
    });
    console.info(
        `[UDSD][ArenaBoss] VERFALL_AP_VOLLEY boss=${entry.name}` +
        ` owner=${entry.ownerName} shots=${shots}`
    );
    return true;
}


// ======================================================
// 暴雨原型技能
// ======================================================
function udsdArenaV2StormPullTargets(boss) {
    if (!boss || !boss.isAlive()) return 0;

    let level = boss.level;
    let targets = [];
    try {
        let r = UDSD_ARENA_V2.STORM_PULL_RADIUS;
        let box = boss.getBoundingBox().inflate(r, r, r);
        level.getEntitiesWithin(box).forEach(entity => {
            if (!entity || !entity.isAlive() || entity.uuid.toString() === boss.uuid.toString()) return;

            let dx = Number(entity.x) - Number(boss.x);
            let dy = Number(entity.y) - Number(boss.y);
            let dz = Number(entity.z) - Number(boss.z);
            if (dx * dx + dy * dy + dz * dz > r * r) return;

            let type = String(entity.type);
            if (
                type === 'minecraft:player' ||
                type === 'touhou_little_maid:maid' ||
                type.startsWith('superbwarfare:') ||
                type.startsWith('dragonrise_reforge:')
            ) targets.push(entity);
        });
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 暴雨原型目标搜索失败: ' + e);
        return 0;
    }

    let lookX = 0;
    let lookZ = 1;
    try {
        // 通过守卫取朝向：Java Vec3 若是“实例为 null 的带类型对象”，
        // 直接读 look.x / look.z 会抛 NPE（详见 00_udsd_runtime_guard.js）
        let lookXZ = global.udsdSafeLookXZ(boss.getLookAngle());
        if (lookXZ) {
            lookX = lookXZ.x;
            lookZ = lookXZ.z;
        }
    } catch (ignored) {
    }

    let sideX = -lookZ;
    let sideZ = lookX;
    let front = 4.0;
    let baseY = Number(boss.y) + 0.25;
    let pulled = 0;
    targets.forEach((entity, index) => {
        try {
            // 在 Boss 面前横向错开，避免所有目标完全叠在同一点。
            let lane = (index % 7) - 3;
            let row = Math.floor(index / 7);
            entity.setPosition(
                Number(boss.x) + lookX * (front + row * 1.5) + sideX * lane * 1.25,
                baseY,
                Number(boss.z) + lookZ * (front + row * 1.5) + sideZ * lane * 1.25
            );
            entity.setMotion(0, 0, 0);

            let pulledType = String(entity.type);
            if (
                pulledType === 'minecraft:player' ||
                pulledType === 'touhou_little_maid:maid'
            ) {
                udsdArenaV2AddEffect(
                    entity,
                    'spore:mycelium_ef',
                    UDSD_ARENA_V2.STORM_PULL_DEBUFF_TICKS,
                    7,
                    true
                );
                udsdArenaV2AddEffect(
                    entity,
                    'spore:marker',
                    UDSD_ARENA_V2.STORM_PULL_DEBUFF_TICKS,
                    0,
                    true
                );
                udsdArenaV2AddEffect(
                    entity,
                    'spore:biled',
                    UDSD_ARENA_V2.STORM_PULL_DEBUFF_TICKS,
                    2,
                    true
                );
            }

            pulled++;
        } catch (ignored) {
        }
    });
    return pulled;
}

function udsdArenaV2SpawnStormLightning(level, target, count, arenaId) {
    if (!level || !target) return 0;
    let amount = Math.max(0, udsdArenaV2Int(count, 0));
    let spawned = 0;
    for (let i = 0; i < amount; i++) {
        try {
            let lightning = level.createEntity('minecraft:lightning_bolt');
            if (!lightning) continue;
            let off = udsdArenaV2RandomSquareRingOffset(1, UDSD_ARENA_V2.STORM_LIGHTNING_RADIUS);
            lightning.setPosition(
                Math.floor(Number(target.x) + off.dx) + 0.5,
                Number(target.y),
                Math.floor(Number(target.z) + off.dz) + 0.5
            );
            udsdArenaV2TagOwnedEntity(lightning, target.server, arenaId);
            lightning.spawn();
            spawned++;
        } catch (e) {
            console.warn('[UDSD][ArenaV2] 暴雨原型落雷生成失败: ' + e);
        }
    }
    return spawned;
}

function udsdArenaV2SpawnStormFallingSmallShell(level, boss, center, kind) {
    if (!level || !boss || !center || !boss.isAlive()) return false;
    try {
        let shell = level.createEntity('superbwarfare:small_cannon_shell');
        if (!shell) return false;
        try { shell.setOwner(boss); } catch (ignored) {}

        if (String(kind) === 'aa') {
            // SmallCannonShellEntity 的原生 AA 开关会在飞行路径上拦截其它射弹。
            try { shell.antiAir(true); } catch (ignored) {}
        } else {
            // SBW 没有独立的葡萄弹实体类型：用同一弹体的低爆炸、宽落点版本表达。
            shell.setDamageValue(40);
            shell.setExplosionDamageValue(20);
            shell.setExplosionRadiusValue(2);
        }

        shell.setGravity(0);
        let off = udsdArenaV2RandomSquareRingOffset(
            UDSD_ARENA_V2.BOSS_EVENT_RING_INNER,
            UDSD_ARENA_V2.BOSS_EVENT_RING_OUTER
        );
        shell.setPosition(
            Number(center.x) + Number(off.dx),
            Number(center.y) + UDSD_ARENA_V2.STORM_DROP_HEIGHT,
            Number(center.z) + Number(off.dz)
        );
        shell.setMotion(0, UDSD_ARENA_V2.STORM_AA_FALL_SPEED, 0);
        udsdArenaV2TagBossEntity(shell, boss);
        global.udsdArmMobShot(shell, 24, 0, String(kind) === 'aa');
        shell.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 暴雨原型高空小口径弹生成失败 kind=' + kind + ': ' + e);
        return false;
    }
}

function udsdArenaV2StartStormAABarrage(server, state, entry) {
    if (!server || !state || !entry) return false;
    let rounds = Math.max(
        UDSD_ARENA_V2.STORM_AA_ROUND_STEP,
        Math.min(
            UDSD_ARENA_V2.STORM_AA_MAX_ROUNDS,
            udsdArenaV2Int(entry.stormAARounds || entry.stormRocketRounds, 3)
        )
    );
    let participants = udsdArenaV2OnlineParticipants(server, state, entry, true, entry.dim);
    if (participants.length <= 0) return false;
    let level = server.getLevel(String(entry.dim));
    if (!level) return false;
    let initialBoss = null;
    try { initialBoss = level.getEntity(String(entry.uuid)); } catch (ignored) { initialBoss = null; }
    if (!initialBoss || !initialBoss.isAlive()) return false;
    let center = udsdArenaV2BossCenter(initialBoss);

    udsdArenaV2BossSpeak(server, state, entry, '§3“接受深渊之主的恩赐吧。”');
    let shotPlan = [];
    for (let round = 0; round < rounds; round++) {
        for (let shot = 0; shot < UDSD_ARENA_V2.STORM_AA_SHOTS_PER_ROUND; shot++) {
            let delay = round * UDSD_ARENA_V2.STORM_AA_ROUND_INTERVAL +
                shot * UDSD_ARENA_V2.STORM_AA_SHOT_INTERVAL;
            shotPlan.push({ offset: delay, ammo: 'aa' });
        }
    }
    udsdArenaV2QueueFireWave(server, entry, {
        kind: 'storm_falling',
        delay: 0,
        center: center,
        shots: shotPlan
    });

    entry.stormAARounds = Math.min(
        UDSD_ARENA_V2.STORM_AA_MAX_ROUNDS,
        rounds + UDSD_ARENA_V2.STORM_AA_ROUND_STEP
    );
    console.info(
        `[UDSD][ArenaBoss] STORM_AA_RAIN boss=${entry.name}` +
        ` owner=${entry.ownerName} rounds=${rounds} shots=${rounds * 3}`
    );
    return true;
}

function udsdArenaV2StartStormThresholdGrapeBarrage(server, state, entry, boss) {
    if (!server || !state || !entry || !boss || !boss.isAlive()) return false;
    let center = udsdArenaV2BossCenter(boss);
    let shots = UDSD_ARENA_V2.STORM_THRESHOLD_GRAPE_SHOTS;
    udsdArenaV2QueueFireWave(server, entry, {
        kind: 'storm_falling',
        delay: 0,
        center: center,
        shots: udsdArenaV2FireShotPlan(
            shots,
            UDSD_ARENA_V2.STORM_THRESHOLD_GRAPE_SHOT_INTERVAL,
            () => 'grape'
        )
    });
    console.info(
        `[UDSD][ArenaBoss] STORM_GRAPE_RAIN boss=${entry.name}` +
        ` owner=${entry.ownerName} shots=${shots}`
    );
    return true;
}

// ======================================================
// 破城原型技能
// ======================================================
function udsdArenaV2IsSiegeTarget(entity, boss) {
    if (!entity || !entity.isAlive()) return false;
    if (boss && entity.uuid.toString() === boss.uuid.toString()) return false;

    let type = String(entity.type);

    if (type === 'minecraft:player') return true;
    if (
        !type.startsWith('superbwarfare:') &&
        !type.startsWith('dragonrise_reforge:')
    ) {
        return false;
    }

    // 只接受 SBW VehicleEntity 及其龙之崛起子类。
    // 火箭、炮弹、航弹、地雷等虽然共用模组命名空间，但不继承载具基类，因此必定被排除。
    if (!UDSD_ARENA_V2_SBW_VEHICLE_CLASS) return false;
    try {
        let raw = entity.minecraftEntity ? entity.minecraftEntity : entity;
        return raw instanceof UDSD_ARENA_V2_SBW_VEHICLE_CLASS;
    } catch (ignored) {
        return false;
    }
}

function udsdArenaV2SelectSiegeTarget(level, boss, entry) {
    if (!level || !boss || !boss.isAlive() || !entry) return null;
    let radius = UDSD_ARENA_V2.SIEGE_TARGET_RADIUS;
    let anchorX = udsdArenaV2Finite(entry.anchorX, boss.x);
    let anchorY = udsdArenaV2Finite(entry.anchorY, boss.y);
    let anchorZ = udsdArenaV2Finite(entry.anchorZ, boss.z);
    let nearest = null;
    let nearestDistanceSq = radius * radius;
    try {
        let box = new UDSD_ARENA_V2_AABB(
            anchorX - radius,
            anchorY - radius,
            anchorZ - radius,
            anchorX + radius,
            anchorY + radius,
            anchorZ + radius
        );
        level.getEntitiesWithin(box).forEach(entity => {
            if (!udsdArenaV2IsSiegeTarget(entity, boss)) return;
            let dx = Number(entity.x) - anchorX;
            let dy = Number(entity.y) - anchorY;
            let dz = Number(entity.z) - anchorZ;
            let distanceSq = dx * dx + dy * dy + dz * dz;
            if (!isFinite(distanceSq) || distanceSq > nearestDistanceSq) return;
            nearest = entity;
            nearestDistanceSq = distanceSq;
        });
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 破城原型最近目标搜索失败: ' + e);
        return null;
    }
    return nearest;
}

function udsdArenaV2SelectSiegeProjectileTarget(level, boss) {
    if (!level || !boss || !boss.isAlive()) return null;
    let radius = UDSD_ARENA_V2.SIEGE_PROJECTILE_TARGET_RADIUS;
    let nearest = null;
    let nearestDistanceSq = radius * radius;
    try {
        let box = boss.getBoundingBox().inflate(radius, radius, radius);
        level.getEntitiesWithin(box).forEach(entity => {
            if (!udsdArenaV2IsSiegeTarget(entity, boss)) return;
            let dx = Number(entity.x) - Number(boss.x);
            let dy = Number(entity.y) - Number(boss.y);
            let dz = Number(entity.z) - Number(boss.z);
            let distanceSq = dx * dx + dy * dy + dz * dz;
            if (!isFinite(distanceSq) || distanceSq > nearestDistanceSq) return;
            nearest = entity;
            nearestDistanceSq = distanceSq;
        });
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 破城原型弹幕目标搜索失败: ' + e);
        return null;
    }
    return nearest;
}

function udsdArenaV2LaunchSiegeBoss(server, state, entry, boss, now) {
    if (!server || !state || !entry || !boss || !boss.isAlive()) return false;
    let target = udsdArenaV2SelectSiegeTarget(boss.level, boss, entry);
    if (!target) return false;

    let bossUuid = boss.uuid.toString();
    let targetUuid = target.uuid.toString();
    let thrustTicks = UDSD_ARENA_V2.SIEGE_LAUNCH_THRUST_TICKS;

    function applyLaunchThrust(currentBoss, currentTarget, step) {
        let dx = Number(currentTarget.x) - Number(currentBoss.x);
        let dy = udsdArenaV2EntityEyeY(currentTarget) - udsdArenaV2EntityEyeY(currentBoss);
        let dz = Number(currentTarget.z) - Number(currentBoss.z);
        let horizontal = Math.sqrt(dx * dx + dz * dz);
        if (!isFinite(horizontal) || !isFinite(dy) || horizontal < 0.001) return null;

        let horizontalSpeed = UDSD_ARENA_V2.SIEGE_LAUNCH_HORIZONTAL_SPEED;
        let vx = dx / horizontal * horizontalSpeed;
        let vz = dz / horizontal * horizontalSpeed;
        // 前半程保留拱形抬升，后半程持续按目标高度修正；空中目标同样可追上。
        let arcLift = step < Math.ceil(thrustTicks * 0.55) ? 0.55 : -0.10;
        let vy = Math.max(-1.5, Math.min(2.8, dy * 0.16 + arcLift));
        currentBoss.fallDistance = 0;
        currentBoss.setMotion(vx, vy, vz);
        return { vx: vx, vy: vy, vz: vz };
    }

    try {
        let initialMotion = applyLaunchThrust(boss, target, 0);
        if (!initialMotion) return false;

        // 起跳瞬间若锁定的是位置高于 Boss 的玩家，以 50% 概率追加一轮六发小口径 AA。
        let launchAA = false;
        if (
            String(target.type) === 'minecraft:player' &&
            Number(target.y) > Number(boss.y) &&
            Math.random() < UDSD_ARENA_V2.SIEGE_LAUNCH_AA_CHANCE
        ) {
            launchAA = udsdArenaV2StartSiegeLaunchAABarrage(server, entry, target);
        }

        // 单次 setMotion 会被 Leviathan 自身的移动控制器和空气阻力快速削弱。
        // 连续 18 tick 重新瞄准并推进，使最大 64 格节点索敌范围内的目标实际可达。
        for (let step = 1; step < thrustTicks; step++) {
            server.scheduleInTicks(step, () => {
                let currentState = udsdArenaV2LoadState(server);
                let currentEntry = currentState.bosses[bossUuid];
                if (!currentEntry || currentEntry.status !== 'active' || currentEntry.profile !== 'siege') return;
                let currentLevel = server.getLevel(String(currentEntry.dim));
                if (!currentLevel) return;
                let currentBoss = null;
                let currentTarget = null;
                try { currentBoss = currentLevel.getEntity(bossUuid); } catch (ignored) { currentBoss = null; }
                try { currentTarget = currentLevel.getEntity(targetUuid); } catch (ignored) { currentTarget = null; }
                if (!currentBoss || !currentBoss.isAlive() || !currentTarget || !currentTarget.isAlive()) return;
                if (!udsdArenaV2IsSiegeTarget(currentTarget, currentBoss)) return;
                applyLaunchThrust(currentBoss, currentTarget, step);
            });
        }

        entry.siegeAwaitingLanding = true;
        entry.siegeLaunchStartedAt = Number(now);
        entry.nextSiegeLaunch = Number(now) + UDSD_ARENA_V2.SIEGE_LAUNCH_INTERVAL;
        console.info(
            `[UDSD][ArenaBoss] SIEGE_LAUNCH boss=${entry.name}` +
            ` owner=${entry.ownerName} target=${String(target.username || target.type)}` +
            ` motion=(${initialMotion.vx.toFixed(2)},${initialMotion.vy.toFixed(2)},${initialMotion.vz.toFixed(2)})` +
            ` thrustTicks=${thrustTicks} launchAA=${launchAA}`
        );
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 破城原型弹射失败: ' + e);
        return false;
    }
}

function udsdArenaV2SiegeBossGrounded(boss) {
    if (!boss) return false;
    try {
        if (typeof boss.onGround === 'function') return Boolean(boss.onGround());
    } catch (ignored) {
    }
    try {
        return Boolean(boss.onGround);
    } catch (ignored) {
        return false;
    }
}

function udsdArenaV2SiegeStomp(level, boss, entry) {
    if (!level || !boss || !boss.isAlive()) return 0;
    let radius = UDSD_ARENA_V2.SIEGE_STOMP_RADIUS;
    let targets = [];
    try {
        let box = boss.getBoundingBox().inflate(radius, radius, radius);
        level.getEntitiesWithin(box).forEach(entity => {
            if (!entity || !entity.isAlive() || entity.uuid.toString() === boss.uuid.toString()) return;
            let type = String(entity.type);
            let softTarget = type === 'minecraft:player' || type === 'touhou_little_maid:maid';
            let assetTarget = type.startsWith('superbwarfare:') || type.startsWith('dragonrise_reforge:');
            if (!softTarget && !assetTarget) return;

            let dx = Number(entity.x) - Number(boss.x);
            let dy = Number(entity.y) - Number(boss.y);
            let dz = Number(entity.z) - Number(boss.z);
            if (dx * dx + dy * dy + dz * dz > radius * radius) return;
            targets.push({ entity: entity, soft: softTarget, dx: dx, dz: dz });
        });
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 破城原型践踏搜索失败: ' + e);
        return 0;
    }

    try {
        level.spawnParticles('minecraft:explosion_emitter', true, boss.x, boss.y + 0.5, boss.z, 3, 0, 0, 0, 0);
        level.spawnParticles('minecraft:cloud', true, boss.x, boss.y + 0.2, boss.z, 36, 4.0, 0.35, 4.0, 0.18);
        level.playSound(null, boss.x, boss.y, boss.z, 'minecraft:entity.generic.explode', 'hostile', 2.5, 0.65);
    } catch (ignored) {
    }

    let damaged = 0;
    targets.forEach(record => {
        let entity = record.entity;
        try {
            entity.attack(
                level.damageSources().generic(),
                record.soft
                    ? UDSD_ARENA_V2.SIEGE_STOMP_SOFT_DAMAGE
                    : UDSD_ARENA_V2.SIEGE_STOMP_ASSET_DAMAGE
            );

            let horizontal = Math.sqrt(record.dx * record.dx + record.dz * record.dz);
            let nx = horizontal > 0.001 ? record.dx / horizontal : 0;
            let nz = horizontal > 0.001 ? record.dz / horizontal : 0;
            entity.setMotion(
                nx * UDSD_ARENA_V2.SIEGE_STOMP_KNOCKBACK,
                UDSD_ARENA_V2.SIEGE_STOMP_UPWARD,
                nz * UDSD_ARENA_V2.SIEGE_STOMP_KNOCKBACK
            );
            damaged++;
        } catch (ignored) {
        }
    });

    console.info(
        `[UDSD][ArenaBoss] SIEGE_STOMP boss=${entry.name}` +
        ` owner=${entry.ownerName} targets=${damaged}`
    );
    return damaged;
}

function udsdArenaV2SpawnSiegeProjectile(level, boss, target, projectileKind, enhanced) {
    if (!level || !boss || !target || !boss.isAlive() || !target.isAlive()) return false;
    let sx = Number(boss.x);
    let sy = udsdArenaV2EntityEyeY(boss);
    let sz = Number(boss.z);
    let tx = Number(target.x);
    let ty = udsdArenaV2EntityEyeY(target);
    let tz = Number(target.z);
    let dir = udsdArenaV2DirectionWithSpread(
        { x: sx, y: sy, z: sz },
        { x: tx, y: ty, z: tz },
        UDSD_ARENA_V2.SIEGE_PROJECTILE_SPREAD_DEGREES
    );
    if (!dir) return false;
    let nx = dir.x;
    let ny = dir.y;
    let nz = dir.z;

    try {
        let isShell = String(projectileKind) === 'shell';
        let projectile = level.createEntity(
            isShell ? 'superbwarfare:cannon_shell' : 'superbwarfare:medium_rocket'
        );
        if (!projectile) return false;
        try { projectile.setOwner(boss); } catch (ignored) {}

        if (isShell) {
            if (UDSD_ARENA_V2_CANNON_SHELL_TYPE) {
                projectile.setType(UDSD_ARENA_V2_CANNON_SHELL_TYPE.AP);
            }
            projectile.setDamageValue(enhanced ? 300 : 180);
            projectile.setExplosionRadiusValue(enhanced ? 3 : 2);
            projectile.setExplosionDamageValue(enhanced ? 80 : 40);
            projectile.setGravity(0);
        } else {
            if (UDSD_ARENA_V2_MEDIUM_ROCKET_TYPE) {
                projectile.setType(UDSD_ARENA_V2_MEDIUM_ROCKET_TYPE.AP);
            }
            projectile.setDamageValue(enhanced ? 200 : 120);
            projectile.setExplosionRadiusValue(enhanced ? 3 : 2);
            projectile.setExplosionDamageValue(enhanced ? 80 : 40);
            projectile.setGravity(0);
        }

        let forward = 4.0;
        try {
            let bb = boss.getBoundingBox();
            forward = Math.max(4.0, Math.max(Number(bb.getXsize()), Number(bb.getZsize())) * 0.6 + 1.0);
        } catch (ignored) {
        }
        projectile.setPosition(sx + nx * forward, sy + ny * 1.5, sz + nz * forward);
        let speed = isShell ? UDSD_ARENA_V2.SIEGE_SHELL_SPEED : UDSD_ARENA_V2.SIEGE_ROCKET_SPEED;
        if (enhanced) speed *= 1.25;
        projectile.setMotion(nx * speed, ny * speed, nz * speed);
        udsdArenaV2TagBossEntity(projectile, boss);
        global.udsdArmMobShot(projectile, global.udsdArenaShotLife({ x: sx, y: sy, z: sz }, { x: tx, y: ty, z: tz }, speed));
        projectile.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 破城原型穿甲弹生成失败 kind=' + projectileKind + ': ' + e);
        return false;
    }
}

function udsdArenaV2SpawnSiegeSmallAP(level, boss, target) {
    if (!level || !boss || !target || !boss.isAlive() || !target.isAlive()) return false;
    let source = { x: Number(boss.x), y: udsdArenaV2EntityEyeY(boss), z: Number(boss.z) };
    let aim = { x: Number(target.x), y: udsdArenaV2EntityEyeY(target), z: Number(target.z) };
    let dir = udsdArenaV2DirectionWithSpread(
        source,
        aim,
        UDSD_ARENA_V2.SIEGE_PROJECTILE_SPREAD_DEGREES
    );
    if (!dir) return false;
    try {
        // small_cannon_shell 的原生默认弹种即小口径 AP。
        let shell = level.createEntity('superbwarfare:small_cannon_shell');
        if (!shell) return false;
        try { shell.setOwner(boss); } catch (ignored) {}
        shell.setGravity(0);
        let forward = udsdArenaV2ProjectileForwardOffset(boss);
        shell.setPosition(
            source.x + dir.x * forward,
            source.y + dir.y,
            source.z + dir.z * forward
        );
        shell.setMotion(
            dir.x * UDSD_ARENA_V2.SIEGE_SMALL_AP_SPEED,
            dir.y * UDSD_ARENA_V2.SIEGE_SMALL_AP_SPEED,
            dir.z * UDSD_ARENA_V2.SIEGE_SMALL_AP_SPEED
        );
        udsdArenaV2TagBossEntity(shell, boss);
        global.udsdArmMobShot(shell, global.udsdArenaShotLife(source, aim, UDSD_ARENA_V2.SIEGE_SMALL_AP_SPEED));
        shell.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 破城原型小口径 AP 生成失败: ' + e);
        return false;
    }
}

function udsdArenaV2SpawnSiegeSmallAA(level, boss, target) {
    if (!level || !boss || !target || !boss.isAlive() || !target.isAlive()) return false;
    let source = { x: Number(boss.x), y: udsdArenaV2EntityEyeY(boss), z: Number(boss.z) };
    let aim = { x: Number(target.x), y: udsdArenaV2EntityEyeY(target), z: Number(target.z) };
    let dir = udsdArenaV2DirectionWithSpread(
        source,
        aim,
        UDSD_ARENA_V2.SIEGE_PROJECTILE_SPREAD_DEGREES
    );
    if (!dir) return false;
    try {
        let shell = level.createEntity('superbwarfare:small_cannon_shell');
        if (!shell) return false;
        try { shell.setOwner(boss); } catch (ignored) {}
        try { shell.antiAir(true); } catch (ignored) {}
        shell.setGravity(0);
        let forward = udsdArenaV2ProjectileForwardOffset(boss);
        shell.setPosition(
            source.x + dir.x * forward,
            source.y + dir.y,
            source.z + dir.z * forward
        );
        shell.setMotion(
            dir.x * UDSD_ARENA_V2.SIEGE_LAUNCH_AA_SPEED,
            dir.y * UDSD_ARENA_V2.SIEGE_LAUNCH_AA_SPEED,
            dir.z * UDSD_ARENA_V2.SIEGE_LAUNCH_AA_SPEED
        );
        udsdArenaV2TagBossEntity(shell, boss);
        global.udsdArmMobShot(shell, global.udsdArenaShotLife(source, aim, UDSD_ARENA_V2.SIEGE_LAUNCH_AA_SPEED), 0, true);
        shell.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][ArenaV2] 破城原型起跳 AA 弹生成失败: ' + e);
        return false;
    }
}

function udsdArenaV2StartSiegeLaunchAABarrage(server, entry, target) {
    if (!server || !entry || !target || !target.isAlive()) return false;
    let shotsPerRound = UDSD_ARENA_V2.SIEGE_LAUNCH_AA_SHOTS_PER_ROUND;
    udsdArenaV2QueueFireWave(server, entry, {
        kind: 'siege_aa',
        targetUuid: target.uuid.toString(),
        delay: 0,
        shots: udsdArenaV2FireShotPlan(
            shotsPerRound,
            UDSD_ARENA_V2.SIEGE_LAUNCH_AA_SHOT_INTERVAL,
            null
        )
    });

    console.info(
        `[UDSD][ArenaBoss] SIEGE_LAUNCH_AA boss=${entry.name}` +
        ` owner=${entry.ownerName} target=${String(target.username)}` +
        ` rounds=1 shotsPerRound=${shotsPerRound}`
    );
    return true;
}

function udsdArenaV2StartSiegeVolley(server, state, entry, shotCount, enhanced, initialDelay) {
    if (!server || !state || !entry) return false;
    let level = server.getLevel(String(entry.dim));
    if (!level) return false;
    let boss = null;
    try { boss = level.getEntity(String(entry.uuid)); } catch (ignored) { boss = null; }
    if (!boss || !boss.isAlive()) return false;
    let target = udsdArenaV2SelectSiegeProjectileTarget(level, boss);
    if (!target) return false;

    let shots = Math.max(1, udsdArenaV2Int(shotCount, 1));
    let delayBase = Math.max(0, udsdArenaV2Int(initialDelay, 0));
    let shotInterval = enhanced
        ? UDSD_ARENA_V2.SIEGE_THRESHOLD_BARRAGE_SHOT_INTERVAL
        : UDSD_ARENA_V2.SIEGE_VOLLEY_SHOT_INTERVAL;

    udsdArenaV2QueueFireWave(server, entry, {
        kind: 'siege_volley',
        targetUuid: target.uuid.toString(),
        delay: delayBase,
        enhanced: enhanced,
        shots: udsdArenaV2FireShotPlan(shots, shotInterval, null)
    });

    console.info(
        `[UDSD][ArenaBoss] SIEGE_VOLLEY boss=${entry.name}` +
        ` owner=${entry.ownerName} shots=${shots} enhanced=${Boolean(enhanced)}` +
        ` delay=${delayBase}`
    );
    return true;
}

function udsdArenaV2StartNextSiegeThresholdBarrage(server, state, entry, initialDelay) {
    if (!server || !state || !entry || entry.status !== 'active' || entry.profile !== 'siege') return false;
    if (Math.max(0, udsdArenaV2Int(entry.siegeBarrageQueue, 0)) <= 0) {
        entry.siegeBarrageRunning = false;
        return false;
    }

    let shots = UDSD_ARENA_V2.SIEGE_THRESHOLD_BARRAGE_SHOTS;
    let interval = UDSD_ARENA_V2.SIEGE_THRESHOLD_BARRAGE_SHOT_INTERVAL;
    entry.siegeBarrageToken = Math.max(0, udsdArenaV2Int(entry.siegeBarrageToken, 0)) + 1;
    entry.siegeBarrageRunning = true;
    entry.siegeBarrageStartedAt = Number(server.tickCount || 0) + Math.max(0, udsdArenaV2Int(initialDelay, 0));

    udsdArenaV2QueueFireWave(server, entry, {
        kind: 'siege_small_ap',
        targetMode: 'siege_projectile',
        delay: initialDelay,
        shots: udsdArenaV2FireShotPlan(shots, interval, null),
        completion: 'siege_threshold',
        completionOffset: shots * interval
    });

    console.info(
        `[UDSD][ArenaBoss] SIEGE_SMALL_AP_BARRAGE boss=${entry.name}` +
        ` owner=${entry.ownerName} shots=${shots} durationTicks=${shots * interval}` +
        ` queued=${udsdArenaV2Int(entry.siegeBarrageQueue, 0)}`
    );
    return true;
}

function udsdArenaV2QueueSiegeThresholdBarrage(server, state, entry) {
    if (!server || !state || !entry) return 'failed';
    entry.siegeBarrageQueue = Math.max(0, udsdArenaV2Int(entry.siegeBarrageQueue, 0)) + 1;
    if (entry.siegeBarrageRunning === true) return 'queued';
    entry.siegeBarrageRunning = true;
    udsdArenaV2StartNextSiegeThresholdBarrage(
        server, state, entry, UDSD_ARENA_V2.SIEGE_THRESHOLD_BARRAGE_DELAY
    );
    return 'started';
}


// ======================================================
// 五系 Boss 血线
// ======================================================
function udsdArenaV2TriggerThreshold(
    server,
    state,
    entry,
    boss,
    thresholdKey,
    now
) {
    if (
        !entry ||
        !boss ||
        !boss.isAlive()
    ) {
        return;
    }

    let level = boss.level;
    let center =
        udsdArenaV2BossCenter(boss);

    let key =
        String(thresholdKey);


    // --------------------------------------------------
    // 重炮原型
    // --------------------------------------------------
    if (
        entry.profile === 'heavy_artillery'
    ) {
        if (key === '75') {
            udsdArenaV2BossSpeak(
                server,
                state,
                entry,
                '§c“这只是个开始！”'
            );

            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:howitzer',
                2,
                8,
                16,
                0,
                1,
                null
            );

            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:hindenburg',
                2,
                8,
                16,
                0,
                1,
                null
            );

            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:spitter',
                16,
                8,
                16,
                0,
                1,
                null
            );
        } else if (key === '50') {
            udsdArenaV2BossSpeak(
                server,
                state,
                entry,
                '§c“我的意志…再度…铸为炮膛！”'
            );

            // 保留原 50% 增援构成。
            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:howitzer',
                2,
                8,
                16,
                0,
                1,
                null
            );

            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:sieger',
                2,
                8,
                16,
                0,
                1,
                null
            );

            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:vanguard',
                1,
                8,
                16,
                0,
                1,
                null
            );
        } else if (key === '25') {
            udsdArenaV2BossSpeak(
                server,
                state,
                entry,
                '§4“与我一起走向毁灭的终点！”'
            );

            // 2 只适应 Sieger，抗性 III。
            udsdArenaV2SpawnAdaptedSiegers(
                server,
                entry.arenaId,
                level,
                center,
                2,
                true
            );

            // 2 只适应 Howitzer：
            // 迅捷 VI + 力量 VI + 凋零 VI。
            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:howitzer',
                2,
                8,
                16,
                0,
                1,
                mob => {
                    udsdArenaV2ActivateAdaptation(
                        mob,
                        server
                    );

                    udsdArenaV2AddEffect(
                        mob,
                        'minecraft:speed',
                        72000,
                        5,
                        true
                    );

                    udsdArenaV2AddEffect(
                        mob,
                        'minecraft:strength',
                        72000,
                        5,
                        true
                    );

                    udsdArenaV2AddEffect(
                        mob,
                        'minecraft:wither',
                        72000,
                        5,
                        true
                    );
                }
            );
        }

        console.info(
            `[UDSD][ArenaBoss] THRESHOLD boss=${entry.name}` +
            ` owner=${entry.ownerName}` +
            ` threshold=${key}% profile=heavy_artillery`
        );

        return;
    }


    // --------------------------------------------------
    // 破城原型
    // --------------------------------------------------
    if (entry.profile === 'siege') {
        let siegeLines = {
            '75': '§6“第一道防线，已经崩塌。”',
            '50': '§c“城墙保护不了你。”',
            '25': '§4“连同最后的堡垒一起粉碎！”'
        };
        udsdArenaV2BossSpeak(
            server,
            state,
            entry,
            siegeLines[key] || '§6“破城冲击，准备完成。”'
        );

        // 每次血线事件都把原版伤害吸收效果提高 60 级。
        // 原版每级提供 4 点吸收量，因此每次净增加 240 点缓冲生命；重复穿越血线同样生效。
        let absorptionGrants = Math.max(
            0,
            udsdArenaV2Int(entry.siegeAbsorptionGrants, 0)
        ) + 1;
        entry.siegeAbsorptionGrants = absorptionGrants;
        udsdArenaV2AddEffect(
            boss,
            'minecraft:absorption',
            72000,
            absorptionGrants * 60 - 1,
            true
        );

        // 血线技能不等待周期 CD，立即覆盖当前运动方向并再次发射。
        let launched = udsdArenaV2LaunchSiegeBoss(
            server,
            state,
            entry,
            boss,
            now
        );

        // 弹射 5 秒后开始 60 发 / 30 秒的小口径 AP 弹幕。
        // 多条血线快速连续触发时只增加队列，不允许多轮弹幕并行叠射。
        let barrageState = udsdArenaV2QueueSiegeThresholdBarrage(server, state, entry);
        console.info(
            `[UDSD][ArenaBoss] THRESHOLD boss=${entry.name}` +
            ` owner=${entry.ownerName} threshold=${key}% profile=siege` +
            ` absorptionAdded=240 grants=${absorptionGrants}` +
            ` launched=${launched} barrage=${barrageState}` +
            ` queued=${udsdArenaV2Int(entry.siegeBarrageQueue, 0)}`
        );
        return;
    }


    // --------------------------------------------------
    // 巨刃原型
    // --------------------------------------------------
    if (
        entry.profile === 'assault'
    ) {
        // 血线事件只修改 Boss 自身相位。
        // 不额外触发普通“软弱无力！”相位增援，
        // 防止一条血线同时叠两套刷怪事件。
        udsdArenaV2SetStahlArmorPhase(
            boss,
            entry,
            now
        );

        if (key === '75') {
            udsdArenaV2BossSpeak(
                server,
                state,
                entry,
                '§c“已构建适应性装甲，面对真菌心智的第一勇士！”'
            );

            udsdArenaV2StartStahlBombRun(
                server,
                entry,
                boss,
                strikeCenter => {
                    // 航弹结束后 4 适应 Sieger
                    // 迅捷 IV + 力量 VI
                    udsdArenaV2SpawnSupportRingAt(
                        server,
                        entry.arenaId,
                        level,
                        strikeCenter,
                        'spore:sieger',
                        4,
                        8,
                        16,
                        0,
                        1,
                        mob => {
                            udsdArenaV2ActivateAdaptation(
                                mob,
                                server
                            );

                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:speed',
                                72000,
                                3,
                                true
                            );

                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:strength',
                                72000,
                                5,
                                true
                            );
                        }
                    );
                }
            );
        } else if (key === '50') {
            udsdArenaV2BossSpeak(
                server,
                state,
                entry,
                '§c“感受腐化者的天火！”'
            );

            udsdArenaV2StartStahlBombRun(
                server,
                entry,
                boss,
                strikeCenter => {
                    // 4 Specter，永久隐身，
                    // 并保留隐身药水粒子。
                    udsdArenaV2SpawnSupportRingAt(
                        server,
                        entry.arenaId,
                        level,
                        strikeCenter,
                        'spore:specter',
                        4,
                        8,
                        16,
                        0,
                        4,
                        mob => {
                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:invisibility',
                                72000,
                                0,
                                true
                            );
                        }
                    );
                }
            );
        } else if (key === '25') {
            udsdArenaV2BossSpeak(
                server,
                state,
                entry,
                '§4“我的意志全数赋予钢铁！”'
            );

            udsdArenaV2StartStahlBombRun(
                server,
                entry,
                boss,
                strikeCenter => {
                    // 4 适应 Sieger
                    udsdArenaV2SpawnSupportRingAt(
                        server,
                        entry.arenaId,
                        level,
                        strikeCenter,
                        'spore:sieger',
                        4,
                        8,
                        16,
                        0,
                        1,
                        mob => {
                            udsdArenaV2ActivateAdaptation(
                                mob,
                                server
                            );

                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:speed',
                                72000,
                                3,
                                true
                            );

                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:strength',
                                72000,
                                5,
                                true
                            );
                        }
                    );

                    // 6 inf_contruct
                    // 抗性 IV + 恢复 XII
                    // 迅捷 IV + 力量 VI
                    udsdArenaV2SpawnSupportRingAt(
                        server,
                        entry.arenaId,
                        level,
                        strikeCenter,
                        'spore:inf_contruct',
                        6,
                        8,
                        16,
                        0,
                        1,
                        mob => {
                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:resistance',
                                72000,
                                3,
                                true
                            );

                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:regeneration',
                                72000,
                                11,
                                true
                            );

                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:speed',
                                72000,
                                3,
                                true
                            );

                            udsdArenaV2AddEffect(
                                mob,
                                'minecraft:strength',
                                72000,
                                5,
                                true
                            );
                        }
                    );
                }
            );
        }

        console.info(
            `[UDSD][ArenaBoss] THRESHOLD boss=${entry.name}` +
            ` owner=${entry.ownerName}` +
            ` threshold=${key}% profile=assault`
        );

        return;
    }


    // --------------------------------------------------
    // 暴雨原型
    // --------------------------------------------------
    if (entry.profile === 'storm') {
        let stormLines = {
            '75': '§3“接受深渊之主的恩赐吧。”',
            '50': '§3“你将在无尽的暴雨中沉沦。”',
            '25': '§1“来吧，和我一起沉入无尽的黑暗！”'
        };
        udsdArenaV2BossSpeak(
            server,
            state,
            entry,
            stormLines[key] || '§3“海潮翻涌！暴雨倾盆！”'
        );
        let pulled = udsdArenaV2StormPullTargets(boss);
        let grapeBarrage = udsdArenaV2StartStormThresholdGrapeBarrage(
            server,
            state,
            entry,
            boss
        );
        console.info(
            `[UDSD][ArenaBoss] THRESHOLD boss=${entry.name}` +
            ` owner=${entry.ownerName} threshold=${key}% profile=storm` +
            ` pulled=${pulled} grapeBarrage=${grapeBarrage}`
        );
        return;
    }


    // --------------------------------------------------
    // 飞龙原型
    // --------------------------------------------------

    let flyingLines = {
        '75': '§5“你的弹药每时每刻都在减少，而我的猎手无穷无尽！”',
        '50': '§5“一个倒下去，两个站起来！”',
        '25': '§4“心智的羽翼永垂不朽！”'
    };
    udsdArenaV2BossSpeak(
        server,
        state,
        entry,
        flyingLines[key] || '§5“猎群永不止息！”'
    );

    // 75 / 50 / 25 三条血线各自最多生成一个可复活的《重构增生体》。
    // 即使 Boss 回血后重复穿越同一血线，也不会突破每个 Boss 最多三个的上限。
    if (!entry.reconstructedGrowthThresholds) {
        entry.reconstructedGrowthThresholds = {};
    }
    let reconstructedTotal = Math.max(
        0,
        udsdArenaV2Int(entry.reconstructedGrowthSpawned, 0)
    );
    if (
        !entry.reconstructedGrowthThresholds[key] &&
        reconstructedTotal < 3
    ) {
        let reconstructed = udsdArenaV2SpawnReconstructedGrowthGroup(
            server,
            state,
            entry,
            level,
            center,
            1
        );

        if (reconstructed > 0) {
            entry.reconstructedGrowthThresholds[key] = true;
            entry.reconstructedGrowthSpawned = reconstructedTotal + reconstructed;
            udsdArenaV2AddEffect(
                boss,
                'minecraft:invisibility',
                UDSD_ARENA_V2.VERFALL_CLONE_SUMMON_INVIS_TICKS,
                0,
                true
            );
        }
    }

    let generation = udsdArenaV2CleanupGeneration(server);
    // 每条血线触发后第 30 / 60 秒各生成 12 个 Busser（总计 24 个）。
    // 技能一旦启动，后续波次不再因为玩家距离或 Boss 移动而取消。
    for (
        let wave = 1;
        wave <= UDSD_ARENA_V2.VERFALL_HUNT_WAVES;
        wave++
    ) {
        server.scheduleInTicks(
            wave * UDSD_ARENA_V2.VERFALL_HUNT_WAVE_INTERVAL,
            () => {
                if (generation !== udsdArenaV2CleanupGeneration(server)) return;
                let scheduledCenter = {
                    x: center.x,
                    y: center.y,
                    z: center.z
                };

                udsdArenaV2SpawnSupportRingAt(
                    server,
                    entry.arenaId,
                    level,
                    scheduledCenter,
                    'spore:busser',
                    UDSD_ARENA_V2.VERFALL_HUNT_WAVE_SIZE,
                    8,
                    16,
                    0,
                    8,
                    mob => {
                        udsdArenaV2AddEffect(
                            mob,
                            'minecraft:strength',
                            72000,
                            5,
                            true
                        );
                        udsdArenaV2AddEffect(
                            mob,
                            'minecraft:speed',
                            72000,
                            5,
                            true
                        );
                    }
                );

                // 每次猎群真正生成时，同时在一名参与玩家周围 2 格方形内随机落下 3~8 道闪电。
                let huntState = udsdArenaV2LoadState(server);
                let huntEntry = huntState.bosses[String(entry.uuid)];
                if (huntEntry) {
                    udsdArenaV2StrikeVerfallHuntTarget(server, huntState, huntEntry);
                }
            }
        );
    }

    console.info(
        `[UDSD][ArenaBoss] THRESHOLD boss=${entry.name}` +
        ` owner=${entry.ownerName}` +
        ` threshold=${key}% profile=flying_hunter` +
        ` reconstructed=${udsdArenaV2Int(entry.reconstructedGrowthSpawned, 0)}`
    );
}

function udsdArenaV2ProcessThresholds(server, state, entry, boss, now) {
    if (!entry.thresholds || !boss || !boss.isAlive()) return;

    let maxHealth = Number(boss.getMaxHealth());
    let health = Number(boss.getHealth());
    if (!isFinite(maxHealth) || maxHealth <= 0 || !isFinite(health)) return;

    let ratio = Math.max(0, Math.min(1, health / maxHealth));
    let keys = Object.keys(entry.thresholds);

    for (let i = 0; i < keys.length; i++) {
        let key = keys[i];
        let threshold = entry.thresholds[key];
        if (!threshold) continue;

        let target = Number(threshold.ratio);
        if (!isFinite(target)) continue;

        // 回血回到血线以上，重新武装。
        if (ratio > target) {
            threshold.armed = true;
            continue;
        }

        // 只有从血线上方再次穿越到下方时才消费 armed。
        if (threshold.armed === true) {
            threshold.armed = false;

            let nextAllowed = Number(threshold.nextAllowed || 0);
            if (!isFinite(nextAllowed)) nextAllowed = 0;

            if (now >= nextAllowed) {
                threshold.nextAllowed = now + UDSD_ARENA_V2.THRESHOLD_COOLDOWN;
                udsdArenaV2TriggerThreshold(server, state, entry, boss, key, now);
            }
        }
    }
}


// ======================================================
// Boss / 开场单位战区约束
// ======================================================
function udsdArenaV2WarpToAnchorIfNeeded(entity, dim, anchorX, anchorY, anchorZ, ox, oy, oz) {
    if (!entity || !entity.isAlive()) return;

    let dSq = udsdArenaV2HorizontalDistSq(
        entity.x, entity.z,
        anchorX, anchorZ
    );

    if (!isFinite(dSq) || dSq <= UDSD_ARENA_V2.BOUND_RADIUS * UDSD_ARENA_V2.BOUND_RADIUS) {
        return;
    }

    let level = entity.level;
    if (String(level.dimension) !== String(dim)) return;

    // 锚点区块没有自然加载时，不强制加载，也不误判。
    if (!udsdArenaV2ChunkLoaded(level, anchorX, anchorY, anchorZ)) return;

    try {
        entity.setPosition(
            Number(anchorX) + Number(ox || 0),
            Number(anchorY) + Number(oy || 0),
            Number(anchorZ) + Number(oz || 0)
        );
        try { entity.setMotion(0, 0, 0); } catch (ignored) {}
    } catch (e) {
        console.warn(`[UDSD][ArenaV2] 战区回拉失败 entity=${entity.type}: ${e}`);
    }
}

function udsdArenaV2ProcessOpeningBoundMobs(server, arena) {
    if (!arena || !arena.boundMobIds || arena.boundMobIds.length <= 0) return;

    let level = server.getLevel(String(arena.dim));
    if (!level) return;

    for (let i = 0; i < arena.boundMobIds.length; i++) {
        let uuid = arena.boundMobIds[i];
        let mob = null;

        try { mob = level.getEntity(String(uuid)); } catch (ignored) { mob = null; }
        if (!mob || !mob.isAlive()) continue;

        try {
            if (!mob.persistentData.udsdArenaV2Bound) continue;
            udsdArenaV2WarpToAnchorIfNeeded(
                mob,
                arena.dim,
                arena.anchorX,
                arena.anchorY,
                arena.anchorZ,
                mob.persistentData.udsdArenaV2ReturnX,
                mob.persistentData.udsdArenaV2ReturnY,
                mob.persistentData.udsdArenaV2ReturnZ
            );
        } catch (ignored) {
        }
    }
}


// ======================================================
// 反逃课
// ======================================================
function udsdArenaV2FinitePosition(entity) {
    return isFinite(Number(entity.x)) && isFinite(Number(entity.y)) && isFinite(Number(entity.z));
}

// 旧档的非法 Pos 通常会被原生 NBT 加载器跳过。补拦仍能进入世界的追击单位，
// 包括热重载前已生成的实体。只看真实坐标，不根据高度、距离或旧标记清理正常单位。
function udsdArenaV2RejectInvalidPosition(entity, type, data, event) {
    if (!type.startsWith('spore:')) return false;
    if (type !== 'spore:hollen' && !data.udsdFungalPursuit && !udsdArenaV2IsOwnedEntity(data)) return false;
    if (udsdArenaV2FinitePosition(entity)) return false;

    console.warn('[UDSD][ArenaV2] INVALID_POS type=' + type + ' uuid=' + entity.uuid +
        ' pos=' + [entity.x, entity.y, entity.z] + ' source=' + (event ? 'join' : 'loaded'));
    entity.discard();
    // KubeJS 的 cancel() 会直接结束回调。
    if (event) event.cancel();
    return true;
}

function udsdArenaV2SpawnGroundPunishers(level, player, arenaId) {
    if (!udsdArenaV2FinitePosition(player)) return;
    for (let i = 0; i < 2; i++) {
        try {
            let r = udsdArenaV2RandomInt(5, 10);
            // 本包 Rhino 未暴露圆周率常量。用完整一圈的弧度，保持均匀角度和 5～10 格半径。
            let angle = Math.random() * 6.283185307179586;
            let x = Number(player.x) + Math.cos(angle) * r;
            let y = Number(player.y);
            let z = Number(player.z) + Math.sin(angle) * r;
            if (!isFinite(x) || !isFinite(y) || !isFinite(z)) continue;

            let mob = level.createEntity('spore:hollen');
            if (!mob) continue;
            mob.setPosition(x, y, z);
            udsdArenaV2TagOwnedEntity(mob, player.server, arenaId);
            mob.spawn();
        } catch (ignored) {
        }
    }
}

function udsdArenaV2SpawnAirPunishers(level, player, arenaId) {
    if (!udsdArenaV2FinitePosition(player)) return;
    ['spore:gargoyle', 'spore:gargoyle', 'spore:busser', 'spore:busser'].forEach(id => {
        try {
            let mob = level.createEntity(id);
            if (!mob) return;

            mob.setPosition(
                Number(player.x) + (Math.random() * 4 - 2),
                Number(player.y) + 5 + Math.random() * 2,
                Number(player.z) + (Math.random() * 4 - 2)
            );
            udsdArenaV2TagOwnedEntity(mob, player.server, arenaId);
            mob.spawn();
        } catch (ignored) {
        }
    });
}

function udsdArenaV2ProcessLock(server, state, lock, now) {
    if (!lock || !lock.active) return false;

    let player = udsdArenaV2FindPlayer(server, lock.playerUuid);
    if (!player) {
        // Boss 阶段：只要 owner 不在线，就立即逻辑弃权。
        if (lock.phase === 'boss' && lock.bossUuid) {
            let entry = state.bosses[String(lock.bossUuid)];
            if (entry && entry.status === 'active') {
                udsdArenaV2ForfeitBoss(
                    server, state, entry, 'owner_offline',
                    true
                );
                return true;
            }
        }

        // 开场阶段离线：不再为该玩家生成个人 Boss。
        if (lock.phase === 'opening') {
            lock.active = false;
            lock.forfeited = true;
            return true;
        }

        return false;
    }

    let alive = false;
    try { alive = player.isAlive(); } catch (ignored) { alive = false; }

    if (!alive) {
        if (lock.wasAlive !== false) {
            lock.wasAlive = false;
            return true;
        }
        return false;
    }

    if (lock.wasAlive === false) {
        lock.wasAlive = true;
        lock.graceUntil = Number(now) + UDSD_ARENA_V2.RESPAWN_GRACE_TICKS;
        return true;
    }

    if (Number(now) < Number(lock.graceUntil || 0)) return false;

    let sameDim = String(player.level.dimension) === String(lock.dim);
    let escaped = false;
    let highEscape = false;

    if (!sameDim) {
        escaped = true;
    } else {
        let dSq = udsdArenaV2HorizontalDistSq(
            player.x, player.z,
            lock.anchorX, lock.anchorZ
        );

        let horizontalEscape =
            !isFinite(dSq) ||
            dSq > UDSD_ARENA_V2.PARTICIPANT_RADIUS * UDSD_ARENA_V2.PARTICIPANT_RADIUS;

        let lowEscape = Number(player.y) < Number(lock.anchorY) - 8;
        highEscape = Number(player.y) >= Number(lock.anchorY) + 24;

        escaped = horizontalEscape || lowEscape || highEscape;
    }

    if (!escaped) {
        if (Number(lock.lastPunish || -999999) !== -999999) {
            lock.lastPunish = -999999;
            return true;
        }
        return false;
    }

    let last = Number(lock.lastPunish || -999999);
    if (!isFinite(last)) last = -999999;
    if (Number(now) - last < UDSD_ARENA_V2.ESCAPE_PUNISH_COOLDOWN) return false;

    let punishLevel = player.level;
    if (sameDim && highEscape) {
        udsdArenaV2SpawnAirPunishers(punishLevel, player, lock.arenaId);
    } else {
        udsdArenaV2SpawnGroundPunishers(punishLevel, player, lock.arenaId);
    }

    lock.lastPunish = Number(now);
    return true;
}


// ======================================================
// Boss discard / 结算
// ======================================================
function udsdArenaV2ReportLost(server, entry, reason, unloadTicks) {
    if (!entry || entry.lostReported) return;
    entry.lostReported = true;

    let x = Math.floor(udsdArenaV2Finite(entry.lastX, entry.anchorX));
    let y = Math.floor(udsdArenaV2Finite(entry.lastY, entry.anchorY));
    let z = Math.floor(udsdArenaV2Finite(entry.lastZ, entry.anchorZ));

    udsdArenaV2Broadcast(
        server,
        Text.yellow(
            `[战报更新]位于${x} ${y} ${z}的真菌原型${entry.name}已脱离追踪。`
        )
    );

    console.warn(
        `[UDSD][ArenaBoss] DISCARD reason=${String(reason)}` +
        ` boss=${entry.name} type=${entry.entity} uuid=${entry.uuid}` +
        ` owner=${entry.ownerName} diff=${entry.difficulty}` +
        ` pos=(${x},${y},${z})` +
        ` unloaded=${Math.max(0, udsdArenaV2Int(unloadTicks, 0))}t`
    );
}

function udsdArenaV2ClearBossLock(state, entry) {
    if (!state || !entry) return;
    let key = udsdArenaV2LockKey(entry.arenaId, entry.ownerUuid);
    let lock = state.locks[key];
    if (lock) {
        lock.active = false;
        lock.resolved = true;
        lock.bossUuid = entry.uuid;
    }
}

function udsdArenaV2DiscardPersonalBoss(boss) {
    boss.persistentData.udsdArenaV2NoRewardDiscard = true;
    boss.discard();
}

function udsdArenaV2CommanderIsCurrent(state, entity) {
    let arena = state.arenas[String(entity.persistentData.udsdArenaV2ArenaId || '')];
    return Boolean(arena && arena.phase === 'opening' && !arena.commanderPendingDiscard &&
        String(arena.commanderUuid) === String(entity.uuid) &&
        String(arena.dim) === String(entity.level.dimension));
}

function udsdArenaV2SweepInvalidEntities(server, state) {
    server.getEntities().forEach(entity => {
        let type = String(entity.type);
        if (!type.startsWith('spore:')) return;

        let data = entity.persistentData;
        if (udsdArenaV2RejectInvalidPosition(entity, type, data, null)) return;
        let personalBoss = Boolean(data.udsdArenaPersonalBoss);
        let commander = Boolean(data.udsdArenaOpeningCommander);
        let cancelledTendril = type === 'spore:arena_tendril' && data.udsdArenaV2TendrilCancelled;
        if (!personalBoss && !commander && !cancelledTendril) return;

        // 已登记却带移除标志的旧残留也要再 discard 一次，触发已安装的注销回调。
        // 其余非存活实体交给正常死亡动画。
        if (!entity.isRemoved() && !entity.isAlive()) return;
        let uuid = String(entity.uuid);
        let entry = personalBoss ? state.bosses[uuid] : null;
        let invalidBoss = personalBoss && (!entry || entry.status !== 'active' || entry.pendingDiscard);
        let invalidCommander = commander && !udsdArenaV2CommanderIsCurrent(state, entity);
        if (!entity.isRemoved() && !invalidBoss && !invalidCommander && !cancelledTendril) return;

        if (personalBoss) {
            udsdArenaV2DiscardPersonalBoss(entity);
            if (entry) entry.pendingDiscard = false;
        } else {
            entity.discard();
        }
        console.info('[UDSD][ArenaV2] 移除已加载残留 uuid=' + uuid + ' type=' + type);
    });
}

function udsdArenaV2ForfeitBoss(server, state, entry, reason, shameMessage) {
    if (!entry || entry.status !== 'active') return;

    udsdArenaV2ClearBossFireController(entry.uuid, state);

    let level = server.getLevel(String(entry.dim));
    let now = level ? udsdArenaV2GameTime(level, server) : Number(server.tickCount || 0);

    entry.status = 'discarded';
    entry.pendingDiscard = true;
    entry.completedAt = now;
    entry.cleanupAfter = now + UDSD_ARENA_V2.CLEANUP_TOMBSTONE_TICKS;

    udsdArenaV2ClearBossLock(state, entry);

    if (shameMessage) {
        udsdArenaV2Broadcast(
            server,
            Text.darkRed(
                `[战报更新]指挥官${entry.ownerName}可耻的逃离了战场，真菌原型${entry.name}已失控并脱离追踪。`
            )
        );
    }

    let boss = null;
    if (level) {
        try { boss = level.getEntity(String(entry.uuid)); } catch (ignored) { boss = null; }
    }

    if (boss && (boss.isAlive() || boss.isRemoved())) {
        entry.lastX = Number(boss.x);
        entry.lastY = Number(boss.y);
        entry.lastZ = Number(boss.z);

        udsdArenaV2ReportLost(server, entry, reason, 0);

        udsdArenaV2DiscardPersonalBoss(boss);
        entry.pendingDiscard = false;
    } else {
        udsdArenaV2ReportLost(
            server,
            entry,
            reason,
            entry.unloadedSince > 0 ? now - entry.unloadedSince : 0
        );
    }
}

function udsdArenaV2ResolveBossDeath(server, state, entry, entity) {
    if (!entry || entry.status !== 'active') return;

    udsdArenaV2ClearBossFireController(entry.uuid, state);

    let level = entity.level;
    let now = udsdArenaV2GameTime(level, server);

    entry.status = 'killed';
    entry.completedAt = now;
    entry.cleanupAfter = now + UDSD_ARENA_V2.CLEANUP_TOMBSTONE_TICKS;
    entry.lastX = Number(entity.x);
    entry.lastY = Number(entity.y);
    entry.lastZ = Number(entity.z);

    udsdArenaV2ClearBossLock(state, entry);

    udsdArenaV2Broadcast(
        server,
        Text.green(
            `[战报更新]真菌原型${entry.name}已确认消灭，指挥官${entry.ownerName}已摆脱真菌锁定！` +
            '奖励由联合基地负责投送。'
        )
    );

    // 个人 Boss：正常死亡才生成奖励；discard / 超时路径不会进入这里。
    if (!entry.rewardGenerated) {
        try {
            if (!udsdArenaRewardGenerateBoss(server, level, entity, entry)) {
                console.error(
                    `[UDSD][ArenaReward] 个人 Boss 奖励生成失败 boss=${entry.name} owner=${entry.ownerName}`
                );
            }
        } catch (e) {
            console.error(`[UDSD][ArenaReward] 个人 Boss 奖励异常: ${e}`);
        }
    }

    console.info(
        `[UDSD][ArenaBoss] KILLED boss=${entry.name} uuid=${entry.uuid}` +
        ` owner=${entry.ownerName} diff=${entry.difficulty}` +
        ` pos=(${entry.lastX.toFixed(1)},${entry.lastY.toFixed(1)},${entry.lastZ.toFixed(1)})`
    );

    let arena = state.arenas[String(entry.arenaId)];
    if (arena) udsdArenaV2TryCleanupAfterPhase2Bosses(server, state, arena, null);
}


// ======================================================
// Commander 死亡 -> 个人 Boss
// ======================================================
function udsdArenaV2ResolvePlayerKiller(event) {
    if (!event || !event.source) return null;
    let candidates = [];

    try { candidates.push(event.source.getEntity()); } catch (ignored) {}
    try { candidates.push(event.source.getDirectEntity()); } catch (ignored) {}
    try { candidates.push(event.source.actual); } catch (ignored) {}
    try { candidates.push(event.source.player); } catch (ignored) {}

    for (let i = 0; i < candidates.length; i++) {
        let candidate = candidates[i];
        if (!candidate) continue;
        try {
            if (candidate.isPlayer && candidate.isPlayer()) return candidate;
        } catch (ignored) {
        }
        try {
            if (String(candidate.type) === 'minecraft:player') return candidate;
        } catch (ignored) {
        }
    }
    return null;
}

function udsdArenaV2SelectCommanderRewardRecipient(server, arena, killer) {
    if (killer) {
        return { player: killer, randomAssignment: false };
    }

    // 不能确认最终击杀者时，只从本轮开局参与名单中随机选择当前在线玩家。
    // 在线是读取其个人定居点持久数据并实际完成投送的必要条件。
    let candidates = [];
    (arena.participants || []).forEach(participant => {
        let player = udsdArenaV2FindPlayer(server, participant.uuid);
        if (player) candidates.push(player);
    });
    if (candidates.length <= 0) {
        return { player: null, randomAssignment: true };
    }
    return {
        player: candidates[udsdArenaV2RandomInt(0, candidates.length - 1)],
        randomAssignment: true
    };
}

function udsdArenaV2HandleCommanderDeath(server, state, arena, entity, killer) {
    if (!arena || arena.phase === 'bosses' || arena.phase === 'completed' || arena.phase === 'aborted') return;

    let level = entity.level;
    let now = udsdArenaV2GameTime(level, server);

    arena.phase = 'bosses';
    arena.commanderKilled = true;
    arena.commanderDeathTime = now;
    arena.commanderLastX = Number(entity.x);
    arena.commanderLastY = Number(entity.y);
    arena.commanderLastZ = Number(entity.z);
    arena.phase2BossUuids = [];
    arena.phase2CleanupPending = false;
    arena.phase2CleanupResolved = false;

    let rewardAssignment = udsdArenaV2SelectCommanderRewardRecipient(server, arena, killer);
    let rewardRecipient = rewardAssignment.player;
    arena.commanderRewardRecipientUuid = rewardRecipient
        ? rewardRecipient.uuid.toString()
        : '';
    arena.commanderRewardRecipientName = rewardRecipient
        ? String(rewardRecipient.username)
        : '';
    arena.commanderRewardAssignment = rewardAssignment.randomAssignment
        ? 'random_participant'
        : 'confirmed_killer';

    // 【强袭先锋】共享阶段奖励：4个2x2单层矿物桶，每格4~12。
    if (!arena.commanderRewardGenerated) {
        try {
            if (!udsdArenaRewardGenerateCommander(
                server,
                level,
                entity,
                arena,
                rewardRecipient,
                rewardAssignment.randomAssignment
            )) {
                console.error(
                    `[UDSD][ArenaReward] 【强袭先锋】奖励生成失败 arena=${arena.id}`
                );
            }
        } catch (e) {
            console.error(`[UDSD][ArenaReward] 【强袭先锋】奖励异常: ${e}`);
        }
    }

    // 先对所有仍在线且未弃权的开局参与者发送第二阶段提示。
    let eligible = [];
    (arena.participants || []).forEach(p => {
        let lock = state.locks[udsdArenaV2LockKey(arena.id, p.uuid)];
        let player = udsdArenaV2FindPlayer(server, p.uuid);
        if (!lock || !lock.active || lock.forfeited || !player) return;

        player.tell(Text.red('孢子……给了我……第二次生命！').bold());
        eligible.push(p);
    });

    for (let i = 0; i < eligible.length; i++) {
        let spawnedEntry = udsdArenaV2SpawnPersonalBoss(
            server,
            state,
            arena,
            eligible[i],
            i,
            eligible.length
        );
        if (spawnedEntry) arena.phase2BossUuids.push(String(spawnedEntry.uuid));
    }

    // 若某个 Boss 创建失败，为避免反逃课死锁，直接解除那名玩家。
    eligible.forEach(p => {
        let lock = state.locks[udsdArenaV2LockKey(arena.id, p.uuid)];
        if (lock && lock.active && lock.phase !== 'boss') {
            lock.active = false;
            lock.resolved = true;
            let player = udsdArenaV2FindPlayer(server, p.uuid);
            if (player) {
                player.tell(Text.yellow('[战报更新]高危感染体原型投放失败，真菌锁定已解除。'));
            }
        }
    });

    udsdArenaV2SaveState(server, state);

    console.info(
        `[UDSD][ArenaV2] Commander 已消灭，进入个人 Boss 阶段 arena=${arena.id}` +
        ` bosses=${eligible.length}` +
        ` rewardRecipient=${arena.commanderRewardRecipientName || 'none'}` +
        ` assignment=${arena.commanderRewardAssignment}`
    );
}


// ======================================================
// Boss 每秒处理
// ======================================================
function udsdArenaV2ProcessBoss(server, state, entry, now) {
    if (!entry) return false;

    // 已完成墓碑清理。
    if (entry.status !== 'active') {
        if (entry.cleanupAfter > 0 && now >= Number(entry.cleanupAfter)) {
            delete state.bosses[String(entry.uuid)];
            return true;
        }
        return false;
    }

    let level = server.getLevel(String(entry.dim));
    if (!level) return false;

    let boss = null;
    try { boss = level.getEntity(String(entry.uuid)); } catch (ignored) { boss = null; }

    if (!boss || !boss.isAlive()) {
        let chunkLoaded = udsdArenaV2ChunkLoaded(
            level,
            entry.lastX,
            entry.lastY,
            entry.lastZ
        );

        if (!chunkLoaded) {
            if (!entry.unloadedSince || Number(entry.unloadedSince) <= 0) {
                // lastSeen 每秒在实体加载时刷新，因此它比“首次发现缺失的当前 tick”
                // 更接近真实卸载起点。
                entry.unloadedSince = Number(entry.lastSeen || now);
                entry.missingLoadedSince = 0;
                return true;
            }

            let unloadedFor = Number(now) - Number(entry.unloadedSince);
            if (unloadedFor >= UDSD_ARENA_V2.BOSS_UNLOAD_TIMEOUT) {
                entry.status = 'discarded';
                entry.pendingDiscard = true;
                entry.completedAt = Number(now);
                entry.cleanupAfter = Number(now) + UDSD_ARENA_V2.CLEANUP_TOMBSTONE_TICKS;

                udsdArenaV2ClearBossLock(state, entry);
                udsdArenaV2ReportLost(server, entry, 'unloaded_timeout', unloadedFor);
                return true;
            }
            return false;
        }

        // 最后已知区块已经加载，但实体仍找不到。
        // 给 5 秒短宽限，之后按异常丢失处理，避免玩家永久锁定。
        entry.unloadedSince = 0;

        if (!entry.missingLoadedSince || Number(entry.missingLoadedSince) <= 0) {
            entry.missingLoadedSince = Number(now);
            return true;
        }

        if (Number(now) - Number(entry.missingLoadedSince) >= UDSD_ARENA_V2.LOADED_MISSING_GRACE) {
            entry.status = 'discarded';
            entry.pendingDiscard = true;
            entry.completedAt = Number(now);
            entry.cleanupAfter = Number(now) + UDSD_ARENA_V2.CLEANUP_TOMBSTONE_TICKS;

            udsdArenaV2ClearBossLock(state, entry);
            udsdArenaV2ReportLost(server, entry, 'missing_in_loaded_chunk', 0);
            return true;
        }

        return false;
    }

    // 正常加载：刷新最后状态。
    entry.lastX = Number(boss.x);
    entry.lastY = Number(boss.y);
    entry.lastZ = Number(boss.z);
    entry.lastSeen = Number(now);
    entry.unloadedSince = 0;
    entry.missingLoadedSince = 0;

    // 每秒只读校验一次；已进化时不会重复调用非幂等的 ActivateAdaptation。
    // 这同时覆盖区块重载、服务器重启和其它模组意外清除进化态的情况。
    if (entry.profile === 'storm') {
        udsdArenaV2EnsureAdapted(boss, server, 'storm_tick');
    }

    // 巨刃原型在抗性 VI（装甲相位）期间使用金色轮廓；其余个人 Boss 保持黄色。
    // 每秒补刷，避免 Glowing/team 被其它模组改写。
    let personalHighlightTeam = (
        entry.profile === 'assault' && entry.stahlPhase === 'armor'
    ) ? UDSD_ARENA_V2_TEAM_ARMORED : UDSD_ARENA_V2_TEAM_PERSONAL;
    udsdArenaV2EnsureColoredHighlight(server, boss, personalHighlightTeam);

    udsdArenaV2WarpToAnchorIfNeeded(
        boss,
        entry.dim,
        entry.anchorX,
        entry.anchorY,
        entry.anchorZ,
        entry.returnX,
        entry.returnY,
        entry.returnZ
    );

    // 破城原型的强化践踏只由本脚本的弹射落地触发。
    // Spore 通用增强脚本中原有的每 10 秒近身反载具伤害继续独立运行。
    if (
        entry.profile === 'siege' &&
        entry.siegeAwaitingLanding &&
        Number(now) - Number(entry.siegeLaunchStartedAt || 0) >= 5 &&
        udsdArenaV2SiegeBossGrounded(boss)
    ) {
        entry.siegeAwaitingLanding = false;
        udsdArenaV2SiegeStomp(level, boss, entry);
    }

    // ==================================================
    // 巨刃原型普通相位循环
    // ==================================================
    if (entry.profile === 'assault') {
        if (
            !entry.stahlPhase ||
            Number(now) >= Number(entry.stahlPhaseEnds || 0)
        ) {
            if (entry.stahlPhase === 'armor') {
                udsdArenaV2EnterStahlRegenPhase(
                    server,
                    state,
                    boss,
                    entry,
                    now,
                    true
                );
            } else {
                udsdArenaV2EnterStahlArmorPhase(
                    server,
                    state,
                    boss,
                    entry,
                    now,
                    true
                );
            }
        }
    }

    // 血线穿越
    udsdArenaV2ProcessThresholds(
        server,
        state,
        entry,
        boss,
        now
    );


    // ==================================================
    // 巨刃原型：装甲阶段周期近卫增援
    //
    // 每 5 秒：
    // 1 Protector：抗性 IV
    // 2 Nuclea：迅捷 II + 力量 VI
    //
    // 只在装甲阶段运行。
    // ==================================================
    if (
        entry.profile === 'assault' &&
        entry.stahlPhase === 'armor'
    ) {
        let nextSupport =
            Number(entry.nextStahlArmorSupport || 0);

        // 兼容已经存在于旧存档中的 Boss：
        // 如果没有这个新字段，就从当前时间重新计 5 秒。
        if (
            !isFinite(nextSupport) ||
            nextSupport <= 0
        ) {
            entry.nextStahlArmorSupport =
                Number(now) +
                UDSD_ARENA_V2.STAHL_ARMOR_SUPPORT_INTERVAL;
        } else if (
            Number(now) >= nextSupport
        ) {
            let center =
                udsdArenaV2BossCenter(boss);

            // 1 × Protector
            // 抗性提升 IV
            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:protector',
                1,
                UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
                UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
                0,
                1,
                mob => {
                    udsdArenaV2AddEffect(
                        mob,
                        'minecraft:resistance',
                        72000,
                        3,
                        true
                    );
                }
            );

            // 2 × Nuclea
            // 迅捷 II + 力量 VI
            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:nuclea',
                2,
                UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
                UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
                0,
                1,
                mob => {
                    udsdArenaV2AddEffect(
                        mob,
                        'minecraft:speed',
                        72000,
                        1,
                        true
                    );

                    udsdArenaV2AddEffect(
                        mob,
                        'minecraft:strength',
                        72000,
                        5,
                        true
                    );
                }
            );

            entry.nextStahlArmorSupport =
                Number(now) +
                UDSD_ARENA_V2.STAHL_ARMOR_SUPPORT_INTERVAL;

            console.info(
                `[UDSD][ArenaBoss] SUPPORT boss=${entry.name}` +
                ` owner=${entry.ownerName}` +
                ` phase=armor protector=1 nuclea=2`
            );
        }
    }


    // ==================================================
    // 重炮原型周期空袭
    // 30 秒基础 + 5~10 秒随机，即 35~40 秒。
    //
    // 能运行到这里已经说明：
    // Boss 当前加载且存活。
    // 不再依据玩家/Boss距离取消。
    // ==================================================
    if (
        entry.profile === 'heavy_artillery' &&
        Number(now) >= Number(entry.nextHowitzerStrike || 0)
    ) {
        udsdArenaV2HowitzerAirstrike(
            server,
            state,
            entry,
            boss
        );

        entry.nextHowitzerStrike =
            Number(now) +
            UDSD_ARENA_V2.HOWITZER_STRIKE_BASE +
            udsdArenaV2RandomInt(
                UDSD_ARENA_V2.HOWITZER_STRIKE_JITTER_MIN,
                UDSD_ARENA_V2.HOWITZER_STRIKE_JITTER_MAX
            );
    }

    // ==================================================
    // 重炮原型常规集束火箭
    //
    // 每 5~10 秒尝试一次。
    // 有同轮、同维度、在线存活参与者时：
    // 1~3 发；每发带随机角度散布，多发之间间隔 10 tick。
    // ==================================================
    if (
        entry.profile === 'heavy_artillery' &&
        Number(now) >= Number(entry.nextHowitzerCluster || entry.nextHowitzerFireball || 0)
    ) {
        if (
            udsdArenaV2StartHowitzerClusterVolley(
                server,
                state,
                entry,
                boss
            )
        ) {
            // 真正成功启动齐射后才重新计 5~10 秒 CD。
            entry.nextHowitzerCluster =
                Number(now) +
                udsdArenaV2RandomInt(
                    UDSD_ARENA_V2.HOWITZER_CLUSTER_INTERVAL_MIN,
                    UDSD_ARENA_V2.HOWITZER_CLUSTER_INTERVAL_MAX
                );
        }
    }

    // ==================================================
    // 飞龙原型周期 Busser
    //
    // 激活条件：
    // 1. 飞龙本体当前加载且存活；
    //    ——能执行到本函数这里就已经满足。
    //
    // 2. 本轮袭击参与玩家中至少一人当前在线存活。
    //
    // 不再要求必须是飞龙自己的 owner。
    // ==================================================
    if (
        entry.profile === 'flying_hunter' &&
        Number(now) >= Number(entry.nextVerfallBusser || 0)
    ) {
        let aliveRaidParticipants =
            udsdArenaV2OnlineParticipants(
                server,
                state,
                entry,
                true,
                null
            );

        if (aliveRaidParticipants.length > 0) {
            let count = entry.difficulty === 'master'
                ? udsdArenaV2RandomInt(5, 6)
                : udsdArenaV2RandomInt(3, 4);

            let center = udsdArenaV2BossCenter(boss);

            udsdArenaV2BossSpeak(
                server,
                state,
                entry,
                '§5“猎群的膜翼剌剌作响！”'
            );

            // 飞龙周围 XZ 8~16 格，
            // 高度 Boss Y ~ Y+8。
            udsdArenaV2SpawnSupportRingAt(
                server,
                entry.arenaId,
                level,
                center,
                'spore:busser',
                count,
                UDSD_ARENA_V2.BOSS_SUPPORT_RING_INNER,
                UDSD_ARENA_V2.BOSS_SUPPORT_RING_OUTER,
                0,
                8,
                mob => {
                    // 出生后 8 秒隐身。
                    udsdArenaV2AddEffect(
                        mob,
                        'minecraft:invisibility',
                        UDSD_ARENA_V2.VERFALL_BUSSER_INVIS_TICKS,
                        0,
                        true
                    );
                }
            );

            let huntLightning = udsdArenaV2StrikeVerfallHuntTarget(
                server,
                state,
                entry
            );

            entry.nextVerfallBusser =
                Number(now) +
                UDSD_ARENA_V2.VERFALL_BUSSER_INTERVAL;

            console.info(
                `[UDSD][ArenaBoss] SUPPORT boss=${entry.name}` +
                ` owner=${entry.ownerName}` +
                ` aliveRaidParticipants=${aliveRaidParticipants.length}` +
                ` busser=${count} lightning=${huntLightning}`
            );
        }

        // 没有任何同轮在线存活参与者：
        // 不消耗 30 秒 CD。
        // 下一次每秒状态机继续检查。
    }

    // 飞龙原型每 30 秒从自身位置向参与玩家发射 2~4 发小口径 AP。
    if (
        entry.profile === 'flying_hunter' &&
        Number(now) >= Number(entry.nextVerfallAP || 0)
    ) {
        if (udsdArenaV2StartVerfallAPVolley(server, state, entry)) {
            entry.nextVerfallAP = Number(now) + UDSD_ARENA_V2.VERFALL_AP_INTERVAL;
        }
    }

    // 暴雨原型每分钟从高空投送小口径 AA 弹雨。没有可用玩家时不消耗 CD。
    if (
        entry.profile === 'storm' &&
        Number(now) >= Number(entry.nextStormAA || entry.nextStormRocket || 0)
    ) {
        if (udsdArenaV2StartStormAABarrage(server, state, entry)) {
            entry.nextStormAA = Number(now) + UDSD_ARENA_V2.STORM_AA_INTERVAL;
        }
    }

    // 破城原型：缓慢步行，但每 10 秒主动向最近玩家或 SBW/龙之崛起载具、炮塔弹射。
    if (
        entry.profile === 'siege' &&
        Number(now) >= Number(entry.nextSiegeLaunch || 0)
    ) {
        udsdArenaV2LaunchSiegeBoss(server, state, entry, boss, now);
    }

    // 每 30 秒发射 6 发，均匀铺开约 15 秒；
    // 每发在中口径 AP 火箭和大口径 AP 炮弹之间随机，约 5° 散布。
    if (
        entry.profile === 'siege' &&
        Number(now) >= Number(entry.nextSiegeVolley || 0)
    ) {
        if (udsdArenaV2StartSiegeVolley(
            server,
            state,
            entry,
            UDSD_ARENA_V2.SIEGE_VOLLEY_SHOTS,
            false,
            0
        )) {
            entry.nextSiegeVolley = Number(now) + UDSD_ARENA_V2.SIEGE_VOLLEY_INTERVAL;
        }
    }

    return true;
}


// ======================================================
// Commander / Arena 每秒处理
// ======================================================
function udsdArenaV2AbortOpening(server, state, arena, reason, now) {
    if (!arena || arena.phase === 'bosses' || arena.phase === 'completed' || arena.phase === 'aborted') return;

    arena.phase = 'aborted';
    arena.abortReason = String(reason);
    arena.completedAt = Number(now);
    udsdArenaV2ClearArenaFireControllers(arena.id, state);

    (arena.participants || []).forEach(p => {
        let lock = state.locks[udsdArenaV2LockKey(arena.id, p.uuid)];
        if (lock && lock.active && lock.phase === 'opening') {
            lock.active = false;
            lock.resolved = true;
        }
    });

    console.warn(`[UDSD][ArenaV2] 开场阶段终止 arena=${arena.id} reason=${reason}`);
}

function udsdArenaV2ProcessCommander(server, state, arena, now) {
    if (!arena || arena.phase !== 'opening' || !arena.commanderUuid) return false;

    let level = server.getLevel(String(arena.dim));
    if (!level) return false;

    let commander = null;
    try { commander = level.getEntity(String(arena.commanderUuid)); } catch (ignored) { commander = null; }

    if (commander && commander.isAlive()) {
        // 【强袭先锋】永久红色高亮；每秒补刷。
        udsdArenaV2EnsureColoredHighlight(server, commander, UDSD_ARENA_V2_TEAM_COMMANDER);
        arena.commanderLastX = Number(commander.x);
        arena.commanderLastY = Number(commander.y);
        arena.commanderLastZ = Number(commander.z);
        arena.commanderLastSeen = Number(now);
        arena.commanderUnloadedSince = 0;
        arena.commanderMissingLoadedSince = 0;
        return true;
    }

    let loaded = udsdArenaV2ChunkLoaded(
        level,
        arena.commanderLastX,
        arena.commanderLastY,
        arena.commanderLastZ
    );

    if (!loaded) {
        if (!arena.commanderUnloadedSince || Number(arena.commanderUnloadedSince) <= 0) {
            arena.commanderUnloadedSince = Number(arena.commanderLastSeen || now);
            return true;
        }

        if (
            Number(now) - Number(arena.commanderUnloadedSince) >=
            UDSD_ARENA_V2.BOSS_UNLOAD_TIMEOUT
        ) {
            udsdArenaV2AbortOpening(server, state, arena, 'commander_unloaded_timeout', now);
            arena.commanderPendingDiscard = true;
            return true;
        }
        return false;
    }

    arena.commanderUnloadedSince = 0;

    if (!arena.commanderMissingLoadedSince || Number(arena.commanderMissingLoadedSince) <= 0) {
        arena.commanderMissingLoadedSince = Number(now);
        return true;
    }

    if (
        Number(now) - Number(arena.commanderMissingLoadedSince) >=
        UDSD_ARENA_V2.LOADED_MISSING_GRACE
    ) {
        // 正常死亡应由 death 事件在本宽限前切换到 bosses。
        udsdArenaV2AbortOpening(server, state, arena, 'commander_missing_loaded', now);
        arena.commanderPendingDiscard = true;
        return true;
    }

    return false;
}

function udsdArenaV2ProcessArena(server, state, arena, now) {
    if (!arena) return false;
    let changed = false;

    // 每秒直接检查已加载触手自身的绝对截止时间；没有时间戳的旧触手立即回收。
    try {
        let level = server.getLevel(String(arena.dim));
        let tendril = level && arena.tendrilUuid
            ? level.getEntity(String(arena.tendrilUuid))
            : null;
        if (tendril && tendril.isAlive()) {
            let record = state.tendrils[String(arena.tendrilUuid)];
            let entityExpiresAt = Number(tendril.persistentData.udsdArenaV2TendrilExpiresAt || 0);
            if (!isFinite(entityExpiresAt) || entityExpiresAt <= 0) {
                udsdArenaV2ExpireTendrilSilently(
                    server, state, tendril, record, now, 'loaded_tick', 'missing_timestamp'
                );
                return true;
            }

            let createdAt = record && typeof record === 'object'
                ? Number(record.createdAt || 0)
                : 0;
            let hardExpiresAt = createdAt > 0
                ? createdAt + UDSD_ARENA_V2.TENDRIL_TTL_TICKS
                : entityExpiresAt;
            let effectiveExpiresAt = Math.min(entityExpiresAt, hardExpiresAt);
            if (entityExpiresAt !== effectiveExpiresAt) {
                tendril.persistentData.udsdArenaV2TendrilExpiresAt = effectiveExpiresAt;
                changed = true;
            }

            if (Number(now) >= effectiveExpiresAt) {
                udsdArenaV2ExpireTendrilSilently(
                    server, state, tendril, record, now, 'loaded_tick', 'ttl_expired'
                );
                return true;
            }
        }
    } catch (e) {
        console.error(`[UDSD][ArenaV2] 触手强制巡检失败 arena=${String(arena.id || '')}: ${e}`);
    }

    if (arena.phase === 'preparing') {
        if (Number(now) >= Number(arena.openingDueTime || 0)) {
            if (udsdArenaV2SpawnOpeningArmy(server, state, arena)) changed = true;
        }
    }

    if (arena.phase === 'opening') {
        if (udsdArenaV2ProcessCommander(server, state, arena, now)) changed = true;
    }

    // 二阶段全灭判定只负责清理触手，不再关联任何额外奖励。
    if (arena.phase === 'bosses' && !arena.phase2CleanupResolved) {
        if (udsdArenaV2TryCleanupAfterPhase2Bosses(server, state, arena, null)) changed = true;
    }

    if (arena.phase === 'preparing' || arena.phase === 'opening') {
        udsdArenaV2ProcessOpeningBoundMobs(server, arena);
    }

    return changed;
}


// ======================================================
// 事件：Tendril 生成
// ======================================================
EntityEvents.spawned(event => {
    let entity = event.entity;
    let level = event.level;
    let server = event.server;

    if (!entity || !level || !server || level.isClientSide()) return;

    let data = entity.persistentData;
    let type = String(entity.type);
    if (udsdArenaV2RejectInvalidPosition(entity, type, data, event)) return;
    if (udsdArenaV2IsOwnedEntity(data) && data.getInt('udsdArenaV2CleanupGeneration') < udsdArenaV2CleanupGeneration(server)) {
        event.cancel();
        entity.discard();
        return;
    }

    // 脑块强袭蠕虫在区块/服务器重新加载后重新加入 tick 前保护表。
    if (
        type === 'spore:hohlfresser' &&
        entity.persistentData &&
        entity.persistentData.udsdArenaHohlfresserGuard
    ) {
        if (!global.udsdArenaHohlfresserGuards) global.udsdArenaHohlfresserGuards = {};
        global.udsdArenaHohlfresserGuards[entity.uuid.toString()] = {
            dim: String(level.dimension),
            arenaId: String(entity.persistentData.udsdArenaV2ArenaId || '')
        };
    }

    // 《重构增生体》重新加载时补刷黑色高亮。
    if (
        entity.persistentData &&
        entity.persistentData.udsdArenaReconstructedGrowth
    ) {
        udsdArenaV2EnsureHighlightTeams(server);

        udsdArenaV2EnsureColoredHighlight(
            server,
            entity,
            UDSD_ARENA_V2_TEAM_RECONSTRUCTED
        );

        return;
    }

    // 个人 Boss / Commander 重新加载残留自检。
    if (entity.persistentData && entity.persistentData.udsdArenaPersonalBoss) {
        let state = udsdArenaV2LoadState(server);
        let entry = state.bosses[entity.uuid.toString()];

        if (!entry || entry.status !== 'active' || entry.pendingDiscard) {
            event.cancel();
            udsdArenaV2DiscardPersonalBoss(entity);
            if (entry) entry.pendingDiscard = false;

            if (entry && entry.status === 'discarded' && !entry.lostReported) {
                udsdArenaV2ReportLost(server, entry, 'orphan_or_pending_reload', 0);
            } else if (!entry) {
                udsdArenaV2Broadcast(
                    server,
                    Text.yellow(
                        `[战报更新]位于${Math.floor(entity.x)} ${Math.floor(entity.y)} ${Math.floor(entity.z)}` +
                        `的真菌原型${String(entity.customName || entity.type)}已脱离追踪。`
                    )
                );
                console.warn(
                    `[UDSD][ArenaBoss] DISCARD reason=orphan_registry_missing uuid=${entity.uuid}` +
                    ` type=${entity.type} pos=(${Math.floor(entity.x)},${Math.floor(entity.y)},${Math.floor(entity.z)})`
                );
            }

            return;
        }

        // 重新加载时必须先判断它此前是否已经连续冻结超时，
        // 绝不能先刷新 lastSeen，否则会抹掉 2 分钟卸载证据。
        let reloadNow = udsdArenaV2GameTime(level, server);
        let lastKnown = Number(entry.lastSeen || 0);
        let unloadStart = Number(entry.unloadedSince || 0);
        let frozenFrom = unloadStart > 0 ? unloadStart : lastKnown;
        let frozenFor = frozenFrom > 0 ? reloadNow - frozenFrom : 0;

        if (frozenFor >= UDSD_ARENA_V2.BOSS_UNLOAD_TIMEOUT) {
            event.cancel();
            udsdArenaV2DiscardPersonalBoss(entity);
            entry.status = 'discarded';
            entry.pendingDiscard = false;
            entry.completedAt = reloadNow;
            entry.cleanupAfter = reloadNow + UDSD_ARENA_V2.CLEANUP_TOMBSTONE_TICKS;
            entry.lastX = Number(entity.x);
            entry.lastY = Number(entity.y);
            entry.lastZ = Number(entity.z);

            udsdArenaV2ClearBossLock(state, entry);
            udsdArenaV2ReportLost(server, entry, 'unloaded_timeout_on_reload', frozenFor);

            udsdArenaV2SaveState(server, state);
            return;
        }

        // 未超时才恢复为正常加载状态。
        entry.lastX = Number(entity.x);
        entry.lastY = Number(entity.y);
        entry.lastZ = Number(entity.z);
        entry.lastSeen = reloadNow;
        entry.unloadedSince = 0;
        entry.missingLoadedSince = 0;
        udsdArenaV2SaveState(server, state);
        return;
    }

    if (data.udsdArenaOpeningCommander && !udsdArenaV2CommanderIsCurrent(udsdArenaV2LoadState(server), entity)) {
        event.cancel();
        entity.discard();
        return;
    }

    if (type !== 'spore:arena_tendril') return;

    let state = udsdArenaV2LoadState(server);
    let tendrilUuid = entity.uuid.toString();
    let recorded = state.tendrils[tendrilUuid];
    let recordedId = udsdArenaV2TendrilArenaId(recorded);
    let existingId = String(entity.persistentData.udsdArenaV2ArenaId || '');
    let initialized = Boolean(entity.persistentData.udsdArenaV2TendrilInitialized);
    let cancelled = Boolean(entity.persistentData.udsdArenaV2TendrilCancelled);
    let knownTendril = Boolean(recorded || existingId || initialized || cancelled);
    let now = udsdArenaV2GameTime(level, server);
    let entityExpiresAt = Number(entity.persistentData.udsdArenaV2TendrilExpiresAt || 0);

    // 已登记、已初始化或旧取消触手必须携带截止时间；缺失即视为旧残留并静默删除。
    if (knownTendril && (!isFinite(entityExpiresAt) || entityExpiresAt <= 0)) {
        udsdArenaV2ExpireTendrilSilently(
            server, state, entity, recorded, now, 'entity_spawned', 'missing_timestamp'
        );
        udsdArenaV2SaveState(server, state);
        event.cancel();
        return;
    }

    if (recorded && typeof recorded === 'object') {
        let recordedCreatedAt = Number(recorded.createdAt || 0);
        if (!isFinite(recordedCreatedAt) || recordedCreatedAt <= 0) {
            udsdArenaV2ExpireTendrilSilently(
                server, state, entity, recorded, now, 'entity_spawned', 'missing_registry_timestamp'
            );
            udsdArenaV2SaveState(server, state);
            event.cancel();
            return;
        }

        let hardExpiresAt = recordedCreatedAt + UDSD_ARENA_V2.TENDRIL_TTL_TICKS;
        entityExpiresAt = Math.min(entityExpiresAt, hardExpiresAt);
        entity.persistentData.udsdArenaV2TendrilExpiresAt = entityExpiresAt;
    }

    if (knownTendril && Number(now) >= entityExpiresAt) {
        udsdArenaV2ExpireTendrilSilently(
            server, state, entity, recorded, now, 'entity_spawned', 'ttl_expired'
        );
        udsdArenaV2SaveState(server, state);
        event.cancel();
        return;
    }

    if (recordedId === 'cancelled' || cancelled) {
        event.cancel();
        entity.discard();
        return;
    }

    if (recorded) {
        let recordedArena = recordedId ? state.arenas[recordedId] : null;
        if (recordedArena && recordedArena.phase2CleanupPending) {
            if (udsdArenaV2TryCleanupAfterPhase2Bosses(server, state, recordedArena, entity)) {
                if (recordedArena.phase2CleanupResolved) event.cancel();
                udsdArenaV2SaveState(server, state);
            }
        }
        // 已登记触手只继续 Spore 自己的波次，绝不重新捕获参与者或创建 KJS 战斗。
        return;
    }

    // 初始化标记存在但注册表已丢失：静默回收，不允许重新点火。
    if (existingId || initialized) {
        udsdArenaV2ExpireTendrilSilently(
            server, state, entity, null, now, 'entity_spawned', 'orphan_registry_missing'
        );
        udsdArenaV2SaveState(server, state);
        event.cancel();
        return;
    }

    // 此处才是全新触手，为它建立实体侧绝对时间戳。
    entity.persistentData.udsdArenaV2TendrilCreatedAt = Number(now);
    entity.persistentData.udsdArenaV2TendrilExpiresAt =
        Number(now) + UDSD_ARENA_V2.TENDRIL_TTL_TICKS;

    let participants = udsdArenaV2CaptureParticipants(server, level, entity);
    let rejection = participants.length === 0 ? 'no_participants' :
        (udsdArenaV2RejectDuplicateTendril(entity, level) ? 'nearby_tendril' : '');
    if (rejection) {
        udsdArenaV2RecordTendril(state, tendrilUuid, 'cancelled', now);
        entity.persistentData.udsdArenaV2TendrilCancelled = true;
        entity.persistentData.putInt('udsdArenaV2CleanupGeneration', udsdArenaV2CleanupGeneration(server));
        entity.persistentData.udsdArenaV2TendrilExpiresAt =
            now + UDSD_ARENA_V2.TENDRIL_TTL_TICKS;
        udsdArenaV2SaveState(server, state);
        console.info('[UDSD][ArenaV2] CANCEL tendril=' + tendrilUuid + ' reason=' + rejection);
        // 同时阻止本次加入世界，避免只 discard 后仍被实体管理器登记。
        event.cancel();
        entity.discard();
        return;
    }

    let arenaId = 'ARENA_' + tendrilUuid;
    udsdArenaV2RecordTendril(state, tendrilUuid, arenaId, now);
    entity.persistentData.udsdArenaV2TendrilInitialized = true;
    entity.persistentData.udsdArenaV2TendrilExpiresAt =
        now + UDSD_ARENA_V2.TENDRIL_TTL_TICKS;

    let arena = {
        id: arenaId,
        tendrilUuid: entity.uuid.toString(),
        dim: String(level.dimension),
        anchorX: Number(entity.x),
        anchorY: Number(entity.y),
        anchorZ: Number(entity.z),

        createdAt: now,
        openingDueTime: now + UDSD_ARENA_V2.PREP_TICKS,
        phase: 'preparing',
        openingSpawned: false,

        participants: participants,
        boundMobIds: [],

        commanderUuid: '',
        commanderLastX: Number(entity.x),
        commanderLastY: Number(entity.y),
        commanderLastZ: Number(entity.z),
        commanderLastSeen: now,
        commanderUnloadedSince: 0,
        commanderMissingLoadedSince: 0,
        commanderPendingDiscard: false,
        commanderRewardGenerated: false
    };

    state.arenas[arenaId] = arena;

    participants.forEach(p => {
        state.locks[udsdArenaV2LockKey(arenaId, p.uuid)] = {
            arenaId: arenaId,
            playerUuid: String(p.uuid),
            playerName: String(p.name),
            phase: 'opening',
            bossUuid: '',
            bossName: '',
            active: true,
            resolved: false,
            forfeited: false,

            dim: String(level.dimension),
            anchorX: Number(entity.x),
            anchorY: Number(entity.y),
            anchorZ: Number(entity.z),

            wasAlive: true,
            graceUntil: 0,
            lastPunish: -999999
        };
    });

    udsdArenaV2TagOwnedEntity(entity, server, arenaId);
    entity.persistentData.udsdArenaV2ParticipantsJson = JSON.stringify(participants);
    entity.persistentData.udsdArenaV2AnchorX = Number(entity.x);
    entity.persistentData.udsdArenaV2AnchorY = Number(entity.y);
    entity.persistentData.udsdArenaV2AnchorZ = Number(entity.z);

    // Tendril 出现时，Y-1 层 3x3 强制侵蚀；唯一豁免基岩。
    udsdArenaV2CorruptGround(level, entity.x, entity.y, entity.z);

    let names = participants.map(p => p.name).join('，') || '未识别';
    udsdArenaV2Broadcast(
        server,
        Text.darkRed(
            `联合基地确认一场被人为启动的突袭，真菌已锁定目标：${names}。指定人员在战斗结束前脱离战区将遭到菌群追击。`
        ).bold()
    );

    participants.forEach(p => {
        let player = udsdArenaV2FindPlayer(server, p.uuid);
        if (player) {
            player.tell(Text.red('⚠ 20秒后主力菌群抵达，请立即完成战斗准备。').bold());
        }
    });

    udsdArenaV2SaveState(server, state);

    console.info(
        `[UDSD][ArenaV2] START arena=${arenaId}` +
        ` anchor=(${arena.anchorX.toFixed(1)},${arena.anchorY.toFixed(1)},${arena.anchorZ.toFixed(1)})` +
        ` participants=${participants.map(p => p.name).join(',')}`
    );
});


// ======================================================
// 事件：暴雨原型受伤落雷
// ======================================================
EntityEvents.hurt(event => {
    let entity = event.entity;
    let server = event.server;
    if (!entity || !server || event.level.isClientSide()) return;
    if (!entity.persistentData || !entity.persistentData.udsdArenaPersonalBoss) return;
    if (String(entity.persistentData.udsdArenaV2Profile || '') !== 'storm') return;

    let state = udsdArenaV2LoadState(server);
    let entry = state.bosses[entity.uuid.toString()];
    if (!entry || entry.status !== 'active' || entry.profile !== 'storm') return;
    let now = udsdArenaV2GameTime(event.level, server);
    let nextAllowed = Number(entry.nextStormLightning || 0);
    if (isFinite(nextAllowed) && now < nextAllowed) return;

    let target = null;
    try {
        let attacker = event.source.getEntity();
        if (
            attacker && attacker.isAlive() && String(attacker.type) === 'minecraft:player' &&
            String(attacker.level.dimension) === String(entry.dim)
        ) target = attacker;
    } catch (ignored) {
    }

    if (!target) {
        let players = udsdArenaV2OnlineParticipants(server, state, entry, true, entry.dim);
        if (players.length <= 0) return;
        target = players[udsdArenaV2RandomInt(0, players.length - 1)];
    }

    // 先落 CD，再生成闪电，避免闪电链伤害造成事件递归。
    entry.nextStormLightning = now + UDSD_ARENA_V2.STORM_LIGHTNING_COOLDOWN;
    let count = udsdArenaV2RandomInt(
        UDSD_ARENA_V2.STORM_LIGHTNING_MIN,
        UDSD_ARENA_V2.STORM_LIGHTNING_MAX
    );
    let spawned = udsdArenaV2SpawnStormLightning(event.level, target, count, entry.arenaId);
    udsdArenaV2SaveState(server, state);
    console.info(
        `[UDSD][ArenaBoss] STORM_LIGHTNING boss=${entry.name}` +
        ` target=${target.username || target.uuid} lightning=${spawned}`
    );
});


// ======================================================
// 事件：死亡
// ======================================================
EntityEvents.death(event => {
    let entity = event.entity;
    let server = event.server;
    if (!entity || !server || event.level.isClientSide()) return;

    let state = udsdArenaV2LoadState(server);

    if (
        String(entity.type) === 'spore:hohlfresser' &&
        entity.persistentData &&
        entity.persistentData.udsdArenaHohlfresserGuard &&
        global.udsdArenaHohlfresserGuards
    ) {
        delete global.udsdArenaHohlfresserGuards[entity.uuid.toString()];
    }

    // 玩家死亡时立即把所有有效 Arena 锁记为“等待返场”。
    // 这样即使玩家很快复活，也不会因为一秒轮询刚好没看到尸体而漏掉 30 秒宽限。
    if (entity.isPlayer && entity.isPlayer()) {
        let playerUuid = entity.uuid.toString();
        let changed = udsdArenaV2ClearPlayerFireControllers(playerUuid, state);
        let keys = Object.keys(state.locks);
        for (let i = 0; i < keys.length; i++) {
            let lock = state.locks[keys[i]];
            if (!lock || !lock.active || String(lock.playerUuid) !== playerUuid) continue;
            lock.wasAlive = false;
            changed = true;
        }
        if (changed) udsdArenaV2SaveState(server, state);
        return;
    }

    // ==================================================
    // 飞龙原型：《重构增生体》死亡
    // ==================================================
    if (
        entity.persistentData &&
        entity.persistentData.udsdArenaReconstructedGrowth
    ) {
        let sourceBossUuid = String(
            entity.persistentData.udsdArenaReconstructedSourceBossUuid || ''
        );

        let sourceArenaId = String(
            entity.persistentData.udsdArenaReconstructedArenaId || ''
        );

        let sourceDim = String(
            entity.persistentData.udsdArenaReconstructedDim ||
            event.level.dimension
        );

        let deathX = Number(entity.x);
        let deathY = Number(entity.y);
        let deathZ = Number(entity.z);

        server.scheduleInTicks(
            UDSD_ARENA_V2.RECONSTRUCT_RESPAWN_TICKS,
            () => {
                let currentState = udsdArenaV2LoadState(server);

                let sourceEntry =
                    currentState.bosses[String(sourceBossUuid)];

                // 飞龙原型逻辑必须仍然 active。
                if (
                    !sourceEntry ||
                    sourceEntry.status !== 'active' ||
                    sourceEntry.profile !== 'flying_hunter' ||
                    String(sourceEntry.arenaId) !== sourceArenaId ||
                    String(sourceEntry.dim) !== sourceDim
                ) {
                    return;
                }

                let sourceLevel = server.getLevel(sourceDim);
                if (!sourceLevel) return;

                // 只查询已经加载的原型。
                // 不为复活增生体强制加载飞龙所在区块。
                let sourceBoss = null;

                try {
                    sourceBoss =
                        sourceLevel.getEntity(String(sourceBossUuid));
                } catch (ignored) {
                    sourceBoss = null;
                }

                // 原型卸载、丢失或已经死亡：
                // 全部视为“不在场”，增生体不会复活。
                if (!sourceBoss || !sourceBoss.isAlive()) return;

                let reborn = udsdArenaV2SpawnReconstructedGrowthAt(
                    server,
                    currentState,
                    sourceEntry,
                    sourceLevel,
                    deathX,
                    deathY,
                    deathZ
                );

                if (!reborn) return;

                // 每个复制体成功复活时，飞龙本体获得 1 分钟隐身与生命恢复 IV。
                udsdArenaV2AddEffect(
                    sourceBoss,
                    'minecraft:invisibility',
                    UDSD_ARENA_V2.VERFALL_CLONE_REBORN_BUFF_TICKS,
                    0,
                    true
                );
                udsdArenaV2AddEffect(
                    sourceBoss,
                    'minecraft:regeneration',
                    UDSD_ARENA_V2.VERFALL_CLONE_REBORN_BUFF_TICKS,
                    3,
                    true
                );

                udsdArenaV2BossSpeak(
                    server,
                    currentState,
                    sourceEntry,
                    '§5“我的猎手再度归来！”'
                );
            }
        );

        return;
    }

    // Personal Boss 死亡
    if (entity.persistentData && entity.persistentData.udsdArenaPersonalBoss) {
        let entry = state.bosses[entity.uuid.toString()];
        if (!entry || entry.status !== 'active' || entry.pendingDiscard ||
            entity.persistentData.udsdArenaV2NoRewardDiscard) return;

        udsdArenaV2ResolveBossDeath(server, state, entry, entity);
        udsdArenaV2SaveState(server, state);
        return;
    }

    // Opening Commander 死亡
    if (entity.persistentData && entity.persistentData.udsdArenaOpeningCommander) {
        let arenaId = String(entity.persistentData.udsdArenaV2ArenaId || '');
        let arena = state.arenas[arenaId];
        if (!arena) return;

        let killer = udsdArenaV2ResolvePlayerKiller(event);
        udsdArenaV2HandleCommanderDeath(server, state, arena, entity, killer);
        return;
    }
});


// ======================================================
// 事件：玩家离线
// ======================================================
PlayerEvents.loggedOut(event => {
    let player = event.player;
    let server = event.server;
    if (!player || !server) return;

    let uuid = player.uuid.toString();
    let state = udsdArenaV2LoadState(server);

    let changed = udsdArenaV2ClearPlayerFireControllers(uuid, state);
    let keys = Object.keys(state.locks);

    for (let i = 0; i < keys.length; i++) {
        let lock = state.locks[keys[i]];
        if (!lock || !lock.active || String(lock.playerUuid) !== uuid) continue;

        if (lock.phase === 'boss' && lock.bossUuid) {
            let entry = state.bosses[String(lock.bossUuid)];
            if (entry && entry.status === 'active') {
                udsdArenaV2ForfeitBoss(server, state, entry, 'owner_logout', true);
                changed = true;
            } else {
                lock.active = false;
                lock.resolved = true;
                changed = true;
            }
        } else {
            // 第一阶段退出：直接放弃本人后续 Boss 资格，避免离线状态永久锁定。
            lock.active = false;
            lock.forfeited = true;
            changed = true;
        }
    }

    if (changed) udsdArenaV2SaveState(server, state);
});


// ======================================================
// 每秒状态机
// ======================================================
let udsdArenaV2CheckLoadedPositions = true;
ServerEvents.tick(event => {
    try {
    let server = event.server;
    if (udsdArenaV2CheckLoadedPositions) {
        udsdArenaV2CheckLoadedPositions = false;
        server.getEntities().forEach(entity => {
            let type = String(entity.type);
            if (type.startsWith('spore:')) udsdArenaV2RejectInvalidPosition(entity, type, entity.persistentData, null);
        });
    }
    let serverTick = Number(server.tickCount || 0);
    udsdArenaV2ProcessFireControllers(server);
    if (serverTick % 20 !== 0) return;

    let state = udsdArenaV2LoadState(server);
    let changed = false;
    let registryNow = udsdArenaV2GameTime(null, server);
    if (udsdArenaV2PruneTendrils(server, state, registryNow)) changed = true;
    if (serverTick % 600 === 40) udsdArenaV2SweepInvalidEntities(server, state);

    // 以各自维度 gameTime 处理 Arena；不存在维度时略过。
    let arenaIds = Object.keys(state.arenas);
    for (let i = 0; i < arenaIds.length; i++) {
        let arena = state.arenas[arenaIds[i]];
        if (!arena) continue;

        let level = server.getLevel(String(arena.dim));
        if (!level) continue;

        let now = udsdArenaV2GameTime(level, server);
        if (udsdArenaV2ProcessArena(server, state, arena, now)) changed = true;
    }

    let bossIds = Object.keys(state.bosses);
    for (let i = 0; i < bossIds.length; i++) {
        let entry = state.bosses[bossIds[i]];
        if (!entry) continue;

        let level = server.getLevel(String(entry.dim));
        if (!level) continue;

        let now = udsdArenaV2GameTime(level, server);
        if (udsdArenaV2ProcessBoss(server, state, entry, now)) changed = true;
    }

    // 每玩家独立反逃课。使用各自锚点维度 gameTime。
    let lockKeys = Object.keys(state.locks);
    for (let i = 0; i < lockKeys.length; i++) {
        let lock = state.locks[lockKeys[i]];
        if (!lock || !lock.active) continue;

        let level = server.getLevel(String(lock.dim));
        if (!level) continue;

        let now = udsdArenaV2GameTime(level, server);
        if (udsdArenaV2ProcessLock(server, state, lock, now)) changed = true;
    }

    // 状态体量非常小；每秒统一落盘，保证卸载计时/相位/CD在崩服后也尽量可恢复。
    // 即使本秒没有显式状态转换，Boss lastSeen/lastXYZ 也需要持久化。
    udsdArenaV2SaveState(server, state);

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/spore_arena_boss_logic.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

// ======================================================
// 创造模式测试道具：随机召唤 Arena 二阶段 Boss
//
// 物品：kubejs:arena_phase2_boss_tester
//
// 设计：
// 1) 不伪造普通 /summon Boss，而是建立一个最小测试 Arena，
//    然后直接调用正式的 udsdArenaV2SpawnPersonalBoss()。
// 2) 因此血量倍率、技能、血线、台词、奖励、卸载判定等
//    全部继续走正式二阶段 Boss 状态机。
// 3) 创造模式不消耗；其它模式只有成功生成后才消耗 1 个。
// ======================================================
const UDSD_ARENA_V2_TEST_ITEM =
    'kubejs:arena_phase2_boss_tester';

ItemEvents.rightClicked(event => {
    let player = event.player;
    let server = event.server;
    let stack = event.item;

    if (!player || !server || !stack) return;

    if (
        String(stack.id) !==
        UDSD_ARENA_V2_TEST_ITEM
    ) {
        return;
    }

    try {
        if (player.level.isClientSide()) return;
    } catch (ignored) {
    }

    let level = player.level;

    // --------------------------------------------------
    // 防止一次右键因为事件链重复触发两次。
    // 这里只做 5 tick 极短防抖，不是实际使用 CD。
    // --------------------------------------------------
    let now =
        udsdArenaV2GameTime(
            level,
            server
        );

    let lastUse =
        Number(
            player.persistentData
                .udsdArenaBossTesterLastUse ||
            -999999
        );

    if (
        isFinite(lastUse) &&
        Number(now) - lastUse < 5
    ) {
        return;
    }

    player.persistentData
        .udsdArenaBossTesterLastUse =
        Number(now);


    let entry = udsdArenaV2SpawnTestBoss(server, player);
    if (!entry) {
        player.tell(Text.red('[Arena测试] 二阶段原型投放失败，道具未消耗。'));
        return;
    }
    if (!player.isCreative()) {
        try {
            stack.count = Math.max(0, Number(stack.count) - 1);
        } catch (e) {
            console.warn('[UDSD][ArenaBossTest] 测试道具消费失败 player=' + player.username + ': ' + e);
        }
    }
});

function udsdArenaV2SpawnTestBoss(server, player, profileId) {
    let level = player.level;
    let now = udsdArenaV2GameTime(level, server);

    // --------------------------------------------------
    // 建立一个最小的“测试 Arena”。
    //
    // 锚点直接使用玩家当前坐标。
    // 参与者只有使用道具的玩家本人。
    // 不生成 Tendril / 强袭先锋 / 第一阶段。
    // --------------------------------------------------
    let state =
        udsdArenaV2LoadState(server);

    let playerUuid =
        player.uuid.toString();

    let playerName =
        String(player.username);

    let dim =
        String(level.dimension);

    let anchorX =
        udsdArenaV2Finite(
            player.x,
            0
        );

    let anchorY =
        udsdArenaV2Finite(
            player.y,
            64
        );

    let anchorZ =
        udsdArenaV2Finite(
            player.z,
            0
        );

    let randomSuffix =
        udsdArenaV2RandomInt(
            100000,
            999999
        );

    let arenaId =
        `TEST_ARENA_${now}_${randomSuffix}_${playerUuid}`;

    let participant = {
        uuid: playerUuid,
        name: playerName
    };

    let arena = {
        id: arenaId,

        // 测试 Arena 没有 Tendril。
        tendrilUuid: '',

        dim: dim,

        anchorX: anchorX,
        anchorY: anchorY,
        anchorZ: anchorZ,

        createdAt: Number(now),
        openingDueTime: 0,

        // 直接进入二阶段。
        phase: 'bosses',
        openingSpawned: true,

        participants: [
            participant
        ],

        boundMobIds: [],

        commanderUuid: '',
        commanderLastX: anchorX,
        commanderLastY: anchorY,
        commanderLastZ: anchorZ,
        commanderLastSeen: Number(now),
        commanderUnloadedSince: 0,
        commanderMissingLoadedSince: 0,
        commanderPendingDiscard: false,
        commanderRewardGenerated: true,

        // 仅供人工/日志辨认。
        testArena: true,
        testOwnerUuid: playerUuid
    };

    state.arenas[arenaId] =
        arena;


    // --------------------------------------------------
    // 创建正式 Boss 锁。
    //
    // SpawnPersonalBoss() 会在 Boss 创建后把 bossUuid /
    // bossName 等字段补全。
    // --------------------------------------------------
    let lockKey =
        udsdArenaV2LockKey(
            arenaId,
            playerUuid
        );

    state.locks[lockKey] = {
        arenaId: arenaId,

        playerUuid: playerUuid,
        playerName: playerName,

        phase: 'boss',

        bossUuid: '',
        bossName: '',

        active: true,
        resolved: false,
        forfeited: false,

        dim: dim,

        anchorX: anchorX,
        anchorY: anchorY,
        anchorZ: anchorZ,

        wasAlive: true,

        // 测试 Boss 直接开始，不需要复活宽限。
        graceUntil: 0,

        lastPunish: -999999,

        testArena: true
    };


    // 道具随机选择原型，指令可指定原型。两者共用正式生成器。
    let entry = null;

    try {
        entry =
            udsdArenaV2SpawnPersonalBoss(
                server,
                state,
                arena,
                participant,
                0,
                1,
                profileId
            );
    } catch (e) {
        console.error(
            `[UDSD][ArenaBossTest] 二阶段 Boss 测试生成异常` +
            ` player=${playerName}: ${e}`
        );

        entry = null;
    }


    // --------------------------------------------------
    // 失败：
    // 删除刚创建的临时 Arena / lock。
    // 不消耗测试道具。
    // --------------------------------------------------
    if (!entry) {
        let bossUuid = state.locks[lockKey] && state.locks[lockKey].bossUuid;
        if (bossUuid) {
            let boss = level.getEntity(String(bossUuid));
            if (boss) boss.discard();
            udsdArenaV2ClearBossFireController(bossUuid);
            delete state.bosses[bossUuid];
        }
        delete state.arenas[arenaId];
        delete state.locks[lockKey];
        udsdArenaV2SaveState(server, state);
        return null;
    }

    // 测试标记只用于识别，不改变正式战斗流程。
    entry.testSpawn = true;
    entry.testArenaId = arenaId;

    try {
        let boss =
            level.getEntity(
                String(entry.uuid)
            );

        if (boss) {
            boss.persistentData
                .udsdArenaBossTestSpawn =
                true;
        }
    } catch (ignored) {
    }


    udsdArenaV2SaveState(
        server,
        state
    );


    // --------------------------------------------------
    // 使用者提示
    // --------------------------------------------------
    player.tell(
        Text.lightPurple(
            `[Arena测试] 已投放二阶段原型：${entry.name}`
        ).bold()
    );

    player.tell(
        Text.gray(
            `难度快照：${entry.difficulty}` +
            ` ｜ Arena：${arenaId}`
        )
    );


    console.info(
        `[UDSD][ArenaBossTest] SPAWN` +
        ` player=${playerName}` +
        ` boss=${entry.name}` +
        ` profile=${entry.profile}` +
        ` uuid=${entry.uuid}` +
        ` diff=${entry.difficulty}` +
        ` arena=${arenaId}`
    );


    // --------------------------------------------------
    // 测试 Arena 状态垃圾回收。
    //
    // 20 分钟后只在 Boss 已经不 active 时删除
    // 临时 arena / lock，避免连续测试永久堆积状态。
    //
    // 活着的测试 Boss 不会因此被删除。
    // --------------------------------------------------
    server.scheduleInTicks(
        UDSD_ARENA_V2
            .CLEANUP_TOMBSTONE_TICKS +
            20,
        () => {
            let currentState =
                udsdArenaV2LoadState(
                    server
                );

            let currentEntry =
                currentState.bosses[
                    String(entry.uuid)
                ];

            if (
                currentEntry &&
                currentEntry.status === 'active'
            ) {
                return;
            }

            let currentArena =
                currentState.arenas[
                    arenaId
                ];

            if (
                currentArena &&
                currentArena.testArena
            ) {
                delete currentState
                    .arenas[arenaId];
            }

            let currentLock =
                currentState.locks[
                    lockKey
                ];

            if (
                currentLock &&
                currentLock.testArena
            ) {
                delete currentState
                    .locks[lockKey];
            }

            udsdArenaV2SaveState(
                server,
                currentState
            );
        }
    );
    return entry;
}
