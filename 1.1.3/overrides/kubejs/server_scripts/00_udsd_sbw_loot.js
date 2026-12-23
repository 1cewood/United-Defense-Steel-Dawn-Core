// priority: 0
// 文件名: server_scripts/00_udsd_sbw_loot.js
// 功能: 向原版箱子战利品表 / SBW 集装箱 / 孢子文档箱追加 SBW 弹药、炮弹、投掷物、芯片、材料包、零件等。
//
// 设计要点（与 SBW战利品表修改清单.md 对应）:
//   1) 保留卓越前线模组自身的 GLM 注入（sbwDoGenerateLoots 保持默认 true），
//      本文件只做「增量追加」，不做去重 —— 由此产生的掉落增量是预期的。
//   2) 核心目标：让本来就出弹药的箱子出更多弹药，避免进攻遗迹「弹药消耗 > 收益」。
//   3) 盒装弹药 1 盒 ≈ 30 发散装（霰弹/狙击盒为 12），故盒装池数量固定为 1，防止数量失控。
//   4) 芯片 / 材料包最高只到「传说(legendary)」；「卓越(superb)」「虚幻(virtual)」不投放。
//      唯一例外：minecraft:chests/ancient_city 单独投放卓越材料包。
//   5) 明确不投放：药水炮弹 potion_mortar_shell、维修工具 repair_tool、敌我识别装置 iff、
//      狗牌 dog_tag、矿物/粉末/锭、研发模块、军用护甲、枪械本体、近战与工具系列、
//      工事/功能/建材方块、无人机与部署器、创造/调试物品、perk 武器模组本体。
//      （例外：spore:chests/document_chest 按要求投放含 3 个武器模组芯片在内的全部芯片）
//   6) jungle_temple_dispenser（发射器）不修改，避免破坏遗迹结构中的发射器配置。
//
// 实装说明:
//   - 原版箱子表用 ServerEvents.chestLootTables，id 相对 "chests/" 目录书写
//     （例: 'minecraft:simple_dungeon' → minecraft:chests/simple_dungeon）。
//   - SBW 集装箱表不在 chests/ 目录下，改用 ServerEvents.genericLootTables 并按完整路径书写，
//     同时把 type 还原为 'minecraft:chest'（genericLootTables 会把它改写成 minecraft:generic）。
//   - rolls 默认即为 1（LootBuilderPool 构造时已设为 ConstantValue(1)），无需显式设置。
//   - 每个池互不挤占：同一张表追加 N 个池 = 各自独立抽 1 次。

// ===========================================================================
// 一、池库
// 每条格式: [物品ID, 权重, 最小数量, 最大数量]
//   最小数量省略 = 固定 1 个；最小==最大 = 固定该数量。
// ===========================================================================
const UDSD_SBW_POOLS = {

    // ---------------------------- 弹药 ----------------------------
    // 村庄民房：只给少量轻武器弹药
    AMMO_VILLAGE: [
        ['superbwarfare:handgun_ammo', 10, 8, 16],
        ['superbwarfare:rifle_ammo',   10, 8, 16],
        ['superbwarfare:shotgun_ammo',  6, 4, 8],
        ['superbwarfare:sniper_ammo',   4, 4, 8]
    ],
    // 标准散装弹药
    AMMO_LOOSE: [
        ['superbwarfare:handgun_ammo', 12, 32, 64],
        ['superbwarfare:rifle_ammo',   12, 32, 64],
        ['superbwarfare:shotgun_ammo', 10, 16, 32],
        ['superbwarfare:sniper_ammo',   8, 12, 24],
        ['superbwarfare:heavy_ammo',    6, 8, 16]
    ],
    // 高级散装弹药（军事/远古箱）
    AMMO_LOOSE_XL: [
        ['superbwarfare:handgun_ammo', 12, 48, 96],
        ['superbwarfare:rifle_ammo',   12, 48, 96],
        ['superbwarfare:shotgun_ammo', 10, 24, 48],
        ['superbwarfare:sniper_ammo',   8, 16, 32],
        ['superbwarfare:heavy_ammo',    8, 16, 32]
    ],
    // 盒装弹药：1 盒 ≈ 30 发散装，故数量固定为 1
    AMMO_BOXED: [
        ['superbwarfare:rifle_ammo_box',   20, 1],
        ['superbwarfare:shotgun_ammo_box', 17, 1],
        ['superbwarfare:handgun_ammo_box', 12, 1],
        ['superbwarfare:sniper_ammo_box',  10, 1]
    ],
    BOCEK_FIELD: [
        ['kubejs:smoke_arrow', 5, 2, 4],
        ['kubejs:deep_freeze_arrow', 4, 2, 4],
        ['kubejs:corrosive_arrow', 4, 2, 4],
        ['kubejs:trauma_arrow', 3, 2, 3]
    ],
    BOCEK_HEAVY: [
        ['kubejs:high_explosive_arrow', 4, 2, 4],
        ['kubejs:shock_arrow', 4, 2, 3],
        ['kubejs:mine_arrow', 3, 1, 2]
    ],
    BOCEK_COLD: [['kubejs:deep_freeze_arrow', 1, 2, 4]],
    BOCEK_JUNGLE: [['kubejs:jungle_beast_beacon_arrow', 1]],
    BOCEK_OCEAN: [['kubejs:deep_sea_guard_beacon_arrow', 1]],

    // ------------------------ 投掷物 / 爆炸物 ------------------------
    GRENADE: [
        ['superbwarfare:hand_grenade',      10, 1, 3],
        ['superbwarfare:rgo_grenade',        7, 1, 2],
        ['superbwarfare:m18_smoke_grenade',  5, 1, 2]
    ],
    MINE: [
        ['superbwarfare:claymore_mine', 6, 1, 3],
        ['superbwarfare:blu_43_mine',   5, 2, 4],
        ['superbwarfare:tm_62',         3, 1],
        ['superbwarfare:ptkm_1r',       3, 1],
        ['superbwarfare:lunge_mine',    3, 1, 2]
    ],
    MORTAR_40MM: [
        ['superbwarfare:grenade_40mm',    8, 2, 6],
        ['superbwarfare:mortar_shell',    8, 2, 6],
        ['superbwarfare:mortar_shell_wp', 4, 1, 3]
    ],
    C4: [
        ['superbwarfare:c4_bomb', 3, 1, 2]
    ],

    // ------------------------ 单兵火箭 ------------------------
    ROCKET_MANPACK: [
        ['superbwarfare:rpg_rocket_standard', 5, 1, 2],
        ['superbwarfare:rpg_rocket_tbg',      5, 1, 2],
        ['superbwarfare:javelin_missile',     2, 1]
    ],

    // ------------------- 载具炮弹 / 火箭 / 航弹 -------------------
    SMALL_SHELL: [
        ['superbwarfare:small_shell_ap', 8, 16, 32],
        ['superbwarfare:small_shell_he', 8, 16, 32],
        ['superbwarfare:small_shell_gs', 5, 8, 16],
        ['superbwarfare:small_shell_aa', 5, 8, 16],
        ['superbwarfare:small_rocket',   5, 8, 16]
    ],
    MEDIUM_ROCKET: [
        ['superbwarfare:medium_rocket_ap', 3, 2, 4],
        ['superbwarfare:medium_rocket_he', 3, 2, 4],
        ['superbwarfare:medium_rocket_cm', 3, 2, 4]
    ],
    LARGE_SHELL: [
        ['superbwarfare:large_shell_he', 3, 2, 4],
        ['superbwarfare:large_shell_ap', 3, 2, 4],
        ['superbwarfare:large_shell_cm', 1, 1, 2],
        ['superbwarfare:large_shell_gs', 1, 1, 2],
        ['superbwarfare:large_shell_wp', 1, 1, 2]
    ],
    // 可通过通用弹药转化生产线转为 SBW 大型炮弹的 CBC 弹体。
    CBC_LARGE_SHELL: [
        ['createbigcannons:ap_shot',        3, 4, 8],
        ['createbigcannons:he_shell',       3, 4, 8],
        ['createbigcannons:shrapnel_shell', 1, 2, 4]
    ],
    AIR_BOMB: [
        ['superbwarfare:small_aerial_bomb',          3, 2, 4],
        ['superbwarfare:medium_aerial_bomb',         2, 1, 2],
        ['superbwarfare:medium_anti_air_missile',    2, 1, 2],
        ['superbwarfare:medium_anti_ground_missile', 2, 1, 2],
        ['superbwarfare:large_anti_ground_missile',  1, 1]
    ],

    // ---------------------------- 芯片 ----------------------------
    // 档位规则：该表蓝图档位 + 更低档位；上限「传说」，不含卓越/虚幻，不含 3 个武器模组芯片
    CHIP_L1: [
        ['superbwarfare:data_chip_substrate',        10, 1, 2],
        ['superbwarfare:common_blueprint_data_chip',  8, 1]
    ],
    CHIP_L2: [
        ['superbwarfare:data_chip_substrate',        8, 1, 2],
        ['superbwarfare:common_blueprint_data_chip',  6, 1],
        ['superbwarfare:rare_blueprint_data_chip',    6, 1]
    ],
    CHIP_L3: [
        ['superbwarfare:data_chip_substrate',        6, 1, 2],
        ['superbwarfare:common_blueprint_data_chip',  5, 1],
        ['superbwarfare:rare_blueprint_data_chip',    5, 1],
        ['superbwarfare:epic_blueprint_data_chip',    5, 1]
    ],
    CHIP_L4: [
        ['superbwarfare:data_chip_substrate',          6, 1, 2],
        ['superbwarfare:common_blueprint_data_chip',    6, 1],
        ['superbwarfare:rare_blueprint_data_chip',      6, 1],
        ['superbwarfare:epic_blueprint_data_chip',      5, 1],
        ['superbwarfare:legendary_blueprint_data_chip', 4, 1]
    ],
    // 文档箱专用：在 CHIP_L4 基础上补 3 个武器模组芯片（仍不含卓越/虚幻）
    CHIP_DOC: [
        ['superbwarfare:data_chip_substrate',          6, 1, 2],
        ['superbwarfare:common_blueprint_data_chip',    6, 1],
        ['superbwarfare:rare_blueprint_data_chip',      6, 1],
        ['superbwarfare:epic_blueprint_data_chip',      5, 1],
        ['superbwarfare:legendary_blueprint_data_chip', 4, 1],
        ['superbwarfare:ammo_perk_data_chip',           5, 1],
        ['superbwarfare:functional_perk_data_chip',     5, 1],
        ['superbwarfare:damage_perk_data_chip',         5, 1]
    ],

    // --------------------------- 材料包 ---------------------------
    // 上限「传说」；卓越/虚幻不投放（ancient_city 的卓越材料包在下方单独处理）
    MATERIAL_PACK: [
        ['superbwarfare:common_material_pack',    20, 1, 2],
        ['superbwarfare:rare_material_pack',      14, 1],
        ['superbwarfare:epic_material_pack',       8, 1],
        ['superbwarfare:legendary_material_pack',  4, 1]
    ],
    MATERIAL_PACK_LIGHT: [
        ['superbwarfare:common_material_pack', 20, 1, 2],
        ['superbwarfare:rare_material_pack',   12, 1],
        ['superbwarfare:epic_material_pack',    6, 1]
    ],
    // containers/common 原生已有普通/稀有/史诗材料包，这里只补传说档
    MATERIAL_PACK_HIGH: [
        ['superbwarfare:legendary_material_pack', 4, 1]
    ],

    // ------------------------ 武装模块 / 部件 ------------------------
    ARMAMENT_MODULE: [
        ['superbwarfare:light_armament_module',  8, 1],
        ['superbwarfare:medium_armament_module', 5, 1],
        ['superbwarfare:heavy_armament_module',  3, 1]
    ],
    AMMO_PARTS: [
        ['superbwarfare:primer',                 10, 2, 4],
        ['superbwarfare:fusee',                   8, 2, 4],
        ['superbwarfare:grain',                   8, 4, 8],
        ['superbwarfare:high_energy_explosives',  6, 2, 4],
        ['superbwarfare:tungsten_rod',            6, 2, 4],
        ['superbwarfare:ap_head',                 4, 1, 2],
        ['superbwarfare:he_head',                 4, 1, 2],
        ['superbwarfare:cm_head',                 3, 1, 2],
        ['superbwarfare:gs_head',                 3, 1, 2],
        ['superbwarfare:wp_head',                 3, 1, 2],
        ['superbwarfare:cannon_core',             2, 1],
        ['superbwarfare:seeker',                  2, 1],
        ['superbwarfare:missile_engine',          2, 1]
    ],
    // 枪械零件（含按你的要求并入的迫击炮组件：迫击炮/炮管/座钣/炮架）
    GUN_PARTS: [
        ['superbwarfare:iron_barrel',               6, 1],
        ['superbwarfare:iron_action',               6, 1],
        ['superbwarfare:iron_spring',               6, 1],
        ['superbwarfare:iron_trigger',              6, 1],
        ['superbwarfare:steel_barrel',              5, 1],
        ['superbwarfare:steel_action',              5, 1],
        ['superbwarfare:steel_spring',              5, 1],
        ['superbwarfare:steel_trigger',             5, 1],
        ['superbwarfare:cemented_carbide_barrel',   3, 1],
        ['superbwarfare:cemented_carbide_action',   3, 1],
        ['superbwarfare:cemented_carbide_spring',   3, 1],
        ['superbwarfare:cemented_carbide_trigger',  3, 1],
        ['superbwarfare:netherite_barrel',          2, 1],
        ['superbwarfare:netherite_action',          2, 1],
        ['superbwarfare:netherite_spring',          2, 1],
        ['superbwarfare:netherite_trigger',         2, 1],
        ['superbwarfare:crystal_barrel',            1, 1],
        ['superbwarfare:crystal_action',            1, 1],
        ['superbwarfare:crystal_spring',            1, 1],
        ['superbwarfare:crystal_trigger',           1, 1],
        // ---- 迫击炮组件（归入枪械零件）----
        ['superbwarfare:mortar_deployer',           4, 1],
        ['superbwarfare:mortar_barrel',             4, 1],
        ['superbwarfare:mortar_base_plate',         4, 1],
        ['superbwarfare:mortar_bipod',              4, 1]
    ],
    GUN_PARTS_LIGHT: [
        ['superbwarfare:iron_barrel',   6, 1],
        ['superbwarfare:iron_action',   6, 1],
        ['superbwarfare:iron_spring',   6, 1],
        ['superbwarfare:iron_trigger',  6, 1],
        ['superbwarfare:steel_barrel',  5, 1],
        ['superbwarfare:steel_action',  5, 1],
        ['superbwarfare:steel_spring',  5, 1],
        ['superbwarfare:steel_trigger', 5, 1]
    ],

    // --------------------------- 消耗品 ---------------------------
    // 已剔除工具类（撬棍/拆弹器/遥控器/起爆器/工兵铲/损伤分析仪/火炮指示器）
    CONSUMABLE: [
        ['superbwarfare:armor_plate',               8, 1],
        ['superbwarfare:medical_kit',               8, 1],
        ['superbwarfare:cell',                      6, 1, 2],
        ['superbwarfare:battery',                   4, 1],
        ['superbwarfare:firing_parameters',         4, 1],
        ['superbwarfare:laser_unit',                3, 1],
        ['superbwarfare:shortcut_pack',             3, 1],
        ['superbwarfare:empty_perk',                3, 1],
        ['superbwarfare:thermal_imaging_goggles',   3, 1],
        ['superbwarfare:small_battery_pack',        3, 1],
        ['superbwarfare:parachute',                 2, 1],
        ['superbwarfare:vehicle_reset_kit',         2, 1],
        ['superbwarfare:medium_battery_pack',       2, 1],
        ['superbwarfare:large_battery_pack',        1, 1]
    ],
    CONSUMABLE_LIGHT: [
        ['superbwarfare:armor_plate', 8, 1],
        ['superbwarfare:medical_kit', 8, 1],
        ['superbwarfare:cell',        5, 1, 2],
        ['superbwarfare:battery',     3, 1]
    ],
    CONSUMABLE_ARMOR: [
        ['superbwarfare:armor_plate', 10, 1, 2],
        ['superbwarfare:medical_kit',  8, 1],
        ['superbwarfare:empty_perk',   3, 1]
    ],

    // ------------------------- 载具零件 / 杂项 -------------------------
    VEHICLE_PARTS: [
        ['superbwarfare:propeller',       4, 2, 4],
        ['superbwarfare:wheel',           4, 2, 4],
        ['superbwarfare:motor',           4, 1, 2],
        ['superbwarfare:track',           3, 1, 2],
        ['superbwarfare:large_propeller', 2, 1],
        ['superbwarfare:large_motor',     2, 1]
    ],
    MISC: [
        ['superbwarfare:taser_electrode', 3, 2, 4]
    ]
};

// ===========================================================================
// 二、模板（模板名 → 池名数组）
// ===========================================================================
const UDSD_SBW_TEMPLATES = {
    // ---- 村庄 ----
    V1_VILLAGE_HOUSE: ['AMMO_VILLAGE'],
    V2_ARMORER:       ['CONSUMABLE_ARMOR', 'GUN_PARTS_LIGHT', 'AMMO_VILLAGE'],
    V3_WEAPONSMITH:   ['AMMO_LOOSE', 'AMMO_BOXED', 'GRENADE', 'MINE', 'AMMO_PARTS',
                       'ARMAMENT_MODULE', 'GUN_PARTS', 'CONSUMABLE', 'CHIP_L1'],
    V4_TOOLSMITH:     ['GUN_PARTS', 'CONSUMABLE_LIGHT', 'AMMO_VILLAGE'],
    V5_SCHOLAR:       ['CHIP_L1', 'MATERIAL_PACK_LIGHT', 'CONSUMABLE_LIGHT'],

    // ---- 探索箱 ----
    E1_EXPLORE:       ['AMMO_LOOSE', 'AMMO_BOXED', 'GRENADE', 'MINE', 'MORTAR_40MM',
                       'C4', 'ROCKET_MANPACK', 'CHIP_L1', 'GUN_PARTS'],
    E2_EXPLORE_HIGH:  ['AMMO_LOOSE_XL', 'AMMO_BOXED', 'GRENADE', 'MINE', 'MORTAR_40MM',
                       'C4', 'ROCKET_MANPACK', 'SMALL_SHELL', 'CHIP_L2', 'GUN_PARTS', 'CONSUMABLE'],
    E4_IGLOO:         ['CHIP_L2', 'MATERIAL_PACK', 'AMMO_LOOSE_XL', 'CONSUMABLE'],
    E5_LIBRARY:       ['CHIP_L3', 'MATERIAL_PACK', 'AMMO_LOOSE_XL', 'AMMO_PARTS',
                       'ARMAMENT_MODULE', 'CONSUMABLE'],
    E6_MILITARY_TOP:  ['AMMO_LOOSE_XL', 'AMMO_BOXED', 'GRENADE', 'MINE', 'MORTAR_40MM',
                       'C4', 'ROCKET_MANPACK', 'SMALL_SHELL', 'MEDIUM_ROCKET', 'LARGE_SHELL',
                       'CBC_LARGE_SHELL', 'AIR_BOMB', 'ARMAMENT_MODULE', 'AMMO_PARTS', 'GUN_PARTS',
                       'CONSUMABLE', 'VEHICLE_PARTS', 'MISC', 'CHIP_L4', 'MATERIAL_PACK'],
    E7_BONUS:         ['AMMO_VILLAGE', 'CONSUMABLE_LIGHT'],

    // ---- 模组表 ----
    M1_SBW_COMMON:    ['MATERIAL_PACK_HIGH', 'AMMO_LOOSE', 'CHIP_L1'],
    M2_SBW_BLUEPRINT: ['CHIP_L4', 'GUN_PARTS', 'CONSUMABLE_LIGHT'],
    M3_SPORE_DOC:     ['CHIP_DOC', 'MATERIAL_PACK']
};

// ===========================================================================
// 三、表 → 模板映射
// 原版箱子表 id 相对 "chests/" 目录书写
// ===========================================================================
const UDSD_SBW_CHEST_TABLES = {
    // ---- V1 村庄民房（11 张，只给少量轻弹药）----
    'minecraft:village/village_plains_house': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_desert_house': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_savanna_house': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_snowy_house': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_taiga_house': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_butcher': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_fisher': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_fletcher': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_mason': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_shepherd': 'V1_VILLAGE_HOUSE',
    'minecraft:village/village_tannery': 'V1_VILLAGE_HOUSE',

    // ---- 村庄功能建筑（5 张）----
    'minecraft:village/village_armorer': 'V2_ARMORER',
    'minecraft:village/village_weaponsmith': 'V3_WEAPONSMITH',
    'minecraft:village/village_toolsmith': 'V4_TOOLSMITH',
    'minecraft:village/village_cartographer': 'V5_SCHOLAR',
    'minecraft:village/village_temple': 'V5_SCHOLAR',

    // ---- E1 普通探索箱（6 张）----
    'minecraft:abandoned_mineshaft': 'E1_EXPLORE',
    'minecraft:simple_dungeon': 'E1_EXPLORE',
    'minecraft:shipwreck_supply': 'E1_EXPLORE',
    'minecraft:ruined_portal': 'E1_EXPLORE',
    'minecraft:underwater_ruin_big': 'E1_EXPLORE',
    'minecraft:underwater_ruin_small': 'E1_EXPLORE',

    // ---- E2 高级探索箱（9 张）----
    'minecraft:desert_pyramid': 'E2_EXPLORE_HIGH',
    'minecraft:jungle_temple': 'E2_EXPLORE_HIGH',
    'minecraft:pillager_outpost': 'E2_EXPLORE_HIGH',
    'minecraft:woodland_mansion': 'E2_EXPLORE_HIGH',
    'minecraft:stronghold_corridor': 'E2_EXPLORE_HIGH',
    'minecraft:stronghold_crossing': 'E2_EXPLORE_HIGH',
    'minecraft:buried_treasure': 'E2_EXPLORE_HIGH',
    'minecraft:shipwreck_map': 'E2_EXPLORE_HIGH',
    'minecraft:shipwreck_treasure': 'E2_EXPLORE_HIGH',

    // ---- E4 / E5 / E7 ----
    'minecraft:igloo_chest': 'E4_IGLOO',
    'minecraft:stronghold_library': 'E5_LIBRARY',
    'minecraft:spawn_bonus_chest': 'E7_BONUS',

    // ---- E6 顶级军事 / 远古（8 张）----
    'minecraft:nether_bridge': 'E6_MILITARY_TOP',
    'minecraft:bastion_bridge': 'E6_MILITARY_TOP',
    'minecraft:bastion_hoglin_stable': 'E6_MILITARY_TOP',
    'minecraft:bastion_other': 'E6_MILITARY_TOP',
    'minecraft:bastion_treasure': 'E6_MILITARY_TOP',
    'minecraft:ancient_city': 'E6_MILITARY_TOP',
    'minecraft:ancient_city_ice_box': 'E6_MILITARY_TOP',
    'minecraft:end_city_treasure': 'E6_MILITARY_TOP',
    'kubejs:ruins_end_city': 'E6_MILITARY_TOP',

    // ---- 孢子文档箱（不在 minecraft 命名空间，但仍在 chests/ 目录下）----
    'spore:document_chest': 'M3_SPORE_DOC'

    // 注意：minecraft:jungle_temple_dispenser（发射器）按要求不改
};

// SBW 集装箱表：不在 chests/ 目录，需用 genericLootTables + 完整路径
const UDSD_SBW_GENERIC_TABLES = {
    'superbwarfare:containers/common': 'M1_SBW_COMMON',
    'superbwarfare:containers/blueprints': 'M2_SBW_BLUEPRINT'
};

// 单独抽取特种箭，避免稀释原有弹药。两类信标箭仅进入对应主题的箱子。
const UDSD_SBW_BOCEK_CHEST_POOLS = {
    'minecraft:village/village_fletcher': [['BOCEK_FIELD', 0.2]],
    'minecraft:village/village_weaponsmith': [['BOCEK_FIELD', 0.25]],
    'minecraft:abandoned_mineshaft': [['BOCEK_FIELD', 0.2]],
    'minecraft:simple_dungeon': [['BOCEK_FIELD', 0.2]],
    'minecraft:pillager_outpost': [['BOCEK_FIELD', 0.35], ['BOCEK_HEAVY', 0.25]],
    'minecraft:woodland_mansion': [['BOCEK_FIELD', 0.3], ['BOCEK_JUNGLE', 0.12]],
    'minecraft:jungle_temple': [['BOCEK_FIELD', 0.3], ['BOCEK_JUNGLE', 0.2]],
    'minecraft:igloo_chest': [['BOCEK_COLD', 0.35]],
    'minecraft:shipwreck_supply': [['BOCEK_FIELD', 0.25]],
    'minecraft:shipwreck_treasure': [['BOCEK_OCEAN', 0.15]],
    'minecraft:underwater_ruin_big': [['BOCEK_OCEAN', 0.15]],
    'minecraft:underwater_ruin_small': [['BOCEK_OCEAN', 0.08]],
    'minecraft:buried_treasure': [['BOCEK_OCEAN', 0.2]],
    'minecraft:bastion_treasure': [['BOCEK_HEAVY', 0.35]],
    'minecraft:ancient_city': [['BOCEK_HEAVY', 0.4]],
    'minecraft:ancient_city_ice_box': [['BOCEK_COLD', 0.35]],
    'minecraft:end_city_treasure': [['BOCEK_HEAVY', 0.4]],
    'kubejs:ruins_end_city': [['BOCEK_HEAVY', 0.4]],
    'spore:document_chest': [['BOCEK_FIELD', 0.25]],
    'kubejs:ie_guard_post_low': [['BOCEK_FIELD', 0.2]],
    'kubejs:ie_guard_post_medium': [['BOCEK_FIELD', 0.35], ['BOCEK_HEAVY', 0.2]]
};
const UDSD_SBW_BOCEK_BAG_POOLS = {
    'majruszsdifficulty:gameplay/treasure_bag_angler': ['BOCEK_OCEAN', 0.1],
    'majruszsdifficulty:gameplay/treasure_bag_pillager': ['BOCEK_HEAVY', 0.25],
    'majruszsdifficulty:gameplay/treasure_bag_undead_army': ['BOCEK_FIELD', 0.3]
};

// ===========================================================================
// 四、工具函数
// ===========================================================================

// 向 loot 追加若干池；池内按权重抽取，各池独立抽 1 次
function udsdAppendPools(loot, poolNames, chance) {
    poolNames.forEach(function (poolName) {
        const poolDef = UDSD_SBW_POOLS[poolName];
        if (!poolDef) {
            console.warn('[UDSD-SBW] 未知的池名: ' + poolName);
            return;
        }
        loot.addPool(function (pool) {
            // rolls 默认即为 1，无需设置
            if (chance != null) pool.addCondition({ condition: 'minecraft:random_chance', chance: chance });
            poolDef.forEach(function (entry) {
                const itemId = entry[0];
                const weight = entry[1];
                const min = entry[2];
                const max = entry[3];

                const added = pool.addItem(itemId, weight);
                if (min == null) return;   // 固定 1 个，无需 set_count

                let countProvider;
                if (max != null && max !== min) {
                    countProvider = { min: min, max: max };
                } else {
                    countProvider = min;
                }
                added.addFunction({
                    function: 'minecraft:set_count',
                    count: countProvider
                });
            });
        });
    });
}

// ===========================================================================
// 五、事件：原版箱子表 + 孢子文档箱
// ===========================================================================
ServerEvents.chestLootTables(function (event) {
    Object.keys(UDSD_SBW_CHEST_TABLES).forEach(function (tableId) {
        const templateName = UDSD_SBW_CHEST_TABLES[tableId];
        const poolNames = UDSD_SBW_TEMPLATES[templateName];
        if (!poolNames) {
            console.warn('[UDSD-SBW] 未知的模板名: ' + templateName + ' (表: ' + tableId + ')');
            return;
        }
        event.modify(tableId, function (loot) {
            udsdAppendPools(loot, poolNames);
        });
    });

    Object.keys(UDSD_SBW_BOCEK_CHEST_POOLS).forEach(function (tableId) {
        event.modify(tableId, function (loot) {
            UDSD_SBW_BOCEK_CHEST_POOLS[tableId].forEach(function (entry) {
                udsdAppendPools(loot, [entry[0]], entry[1]);
            });
        });
    });

    // ---- ancient_city 专属：古代处理器（40%，复刻模组 ancient_cpu_chest 逻辑）+ 卓越材料包 ----
    event.modify('minecraft:ancient_city', function (loot) {
        loot.addPool(function (pool) {
            pool.addCondition({ condition: 'minecraft:random_chance', chance: 0.4 });
            pool.addItem('superbwarfare:ancient_cpu', 1);
        });
        loot.addPool(function (pool) {
            pool.addItem('superbwarfare:superb_material_pack', 1);
        });
    });

    console.info('[UDSD-SBW] chestLootTables 已处理 ' + Object.keys(UDSD_SBW_CHEST_TABLES).length + ' 张表（含 ancient_city 专属追加）');
});

// ===========================================================================
// 六、事件：SBW 集装箱表（不在 chests/ 目录）
// genericLootTables 会把 type 改写成 minecraft:generic，这里在消费者内还原为 minecraft:chest
// ===========================================================================
ServerEvents.genericLootTables(function (event) {
    Object.keys(UDSD_SBW_GENERIC_TABLES).forEach(function (tableId) {
        const templateName = UDSD_SBW_GENERIC_TABLES[tableId];
        const poolNames = UDSD_SBW_TEMPLATES[templateName];
        if (!poolNames) {
            console.warn('[UDSD-SBW] 未知的模板名: ' + templateName + ' (表: ' + tableId + ')');
            return;
        }
        event.modify(tableId, function (loot) {
            loot.type = 'minecraft:chest';   // 还原原始 type
            udsdAppendPools(loot, poolNames);
            if (templateName === 'M1_SBW_COMMON') udsdAppendPools(loot, ['BOCEK_FIELD'], 0.25);
        });
    });

    Object.keys(UDSD_SBW_BOCEK_BAG_POOLS).forEach(function (tableId) {
        const entry = UDSD_SBW_BOCEK_BAG_POOLS[tableId];
        event.modify(tableId, function (loot) {
            loot.type = 'minecraft:gift';
            udsdAppendPools(loot, [entry[0]], entry[1]);
        });
    });

    console.info('[UDSD-SBW] genericLootTables 已处理 ' + Object.keys(UDSD_SBW_GENERIC_TABLES).length + ' 张 SBW 集装箱表');
});
