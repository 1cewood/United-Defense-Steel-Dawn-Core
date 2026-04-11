// priority: 0
// 文件名: server_scripts/dailyjob.js

// ==========================================
//           1. 任务配置与战利品表
// ==========================================
// ==========================================
//           1. 任务配置与分类战利品表 (重构版)
// ==========================================

// --------------------------------------------------------------------------------
// 分类 1: 材料与方块 (Materials & Blocks)
// 包含所有基础矿物、锭、宝石、原版方块、Create建材、羊毛、玻璃、陶瓦等
// --------------------------------------------------------------------------------
const MATERIALS_AND_BLOCKS_TABLE = [
    // 稀有与异星材料
    ['alexscaves:uranium', 64], ['alexscaves:sulfur_dust', 64], ['alexscaves:cinder_brick', 64],
    ['alexscaves:toxic_paste', 64], ['alexscaves:marine_snow', 64], ['alexscaves:bioluminesscence', 32],
    ['alexscaves:pearl', 12], ['alexscaves:sea_glass_shards', 64], ['alexscaves:floater', 32],
    ['alexscaves:guano', 64], ['alexscaves:moth_dust', 64], ['alexscaves:dark_tatters', 4], 
    ['alexscaves:occult_gem', 4], ['alexscaves:pure_darkness', 4], ['alexscaves:peppermint_powder', 64], 
    ['alexscaves:sweet_tooth', 4], ['alexscaves:tesla_bulb', 4], ['alexscaves:notor_gizmo', 8], 
    ['alexscaves:pewen_sap', 48], ['alexscaves:pine_nuts', 12], ['alexscaves:tree_star', 12], 
    ['alexscaves:raw_scarlet_neodymium', 48], ['alexscaves:raw_azure_neodymium', 48],
    ['alexscaves:polymer_plate', 8], ['mekanism:fluorite_gem', 64],
    
    // 基础矿物与锭类
    ['minecraft:iron_ingot', 32], ['minecraft:gold_ingot', 32], ['minecraft:copper_ingot', 32],
    ['minecraft:redstone', 64], ['minecraft:lapis_lazuli', 64], ['minecraft:diamond', 8],
    ['create:zinc_ingot', 32], ['create:andesite_alloy', 32], ['create:brass_ingot', 16],
    ['immersiveengineering:ingot_steel', 16], ['mekanism:ingot_osmium', 16], ['mekanism:ingot_tin', 16],
    ['mekanism:ingot_lead', 16],

    // 原版与 Create 基础材料及方块 (64个)
    ['minecraft:dirt', 64], ['minecraft:coarse_dirt', 64], ['minecraft:podzol', 64],
    ['minecraft:cobblestone', 64], ['minecraft:stone', 64], ['minecraft:smooth_stone', 64],
    ['minecraft:andesite', 64], ['minecraft:polished_andesite', 64], ['minecraft:diorite', 64],
    ['minecraft:polished_diorite', 64], ['minecraft:granite', 64], ['minecraft:polished_granite', 64],
    ['minecraft:sand', 64], ['minecraft:red_sand', 64], ['minecraft:gravel', 64], 
    ['minecraft:clay', 64], ['minecraft:clay_ball', 64], ['minecraft:flint', 64],
    ['create:ochrum', 64], ['create:limestone', 64], ['create:crimsite', 64], 
    ['create:veridium', 64], ['minecraft:calcite', 64], ['create:scoria', 64], ['create:scorchia', 64],

    // 原木、木板与建筑方块 (64个)
    ['minecraft:oak_log', 64], ['minecraft:spruce_log', 64], ['minecraft:birch_log', 64],
    ['minecraft:jungle_log', 64], ['minecraft:acacia_log', 64], ['minecraft:dark_oak_log', 64],
    ['minecraft:oak_planks', 64], ['minecraft:spruce_planks', 64], ['minecraft:birch_planks', 64],
    ['minecraft:jungle_planks', 64], ['minecraft:acacia_planks', 64], ['minecraft:dark_oak_planks', 64],
    ['minecraft:bricks', 64], ['minecraft:stone_bricks', 64], ['minecraft:cracked_stone_bricks', 64],
    ['minecraft:mossy_stone_bricks', 64], ['minecraft:chiseled_stone_bricks', 64],
    ['minecraft:white_concrete', 64], ['minecraft:orange_concrete', 64], ['minecraft:magenta_concrete', 64],
    ['minecraft:light_blue_concrete', 64], ['minecraft:yellow_concrete', 64], ['minecraft:lime_concrete', 64],
    ['minecraft:pink_concrete', 64], ['minecraft:gray_concrete', 64], ['minecraft:light_gray_concrete', 64],
    ['minecraft:cyan_concrete', 64], ['minecraft:purple_concrete', 64], ['minecraft:blue_concrete', 64],
    ['minecraft:brown_concrete', 64], ['minecraft:green_concrete', 64], ['minecraft:red_concrete', 64],
    ['minecraft:black_concrete', 64], ['minecraft:snow_block', 64], ['minecraft:ice', 64], ['minecraft:packed_ice', 64],

    // 陶瓦与染色陶瓦 (24个)
    ['minecraft:terracotta', 24], ['minecraft:white_terracotta', 24], ['minecraft:orange_terracotta', 24], 
    ['minecraft:magenta_terracotta', 24], ['minecraft:light_blue_terracotta', 24], ['minecraft:yellow_terracotta', 24], 
    ['minecraft:lime_terracotta', 24], ['minecraft:pink_terracotta', 24], ['minecraft:gray_terracotta', 24], 
    ['minecraft:light_gray_terracotta', 24], ['minecraft:cyan_terracotta', 24], ['minecraft:purple_terracotta', 24], 
    ['minecraft:blue_terracotta', 24], ['minecraft:brown_terracotta', 24], ['minecraft:green_terracotta', 24], 
    ['minecraft:red_terracotta', 24], ['minecraft:black_terracotta', 24],

    // 带釉陶瓦 (24个)
    ['minecraft:white_glazed_terracotta', 24], ['minecraft:orange_glazed_terracotta', 24], ['minecraft:magenta_glazed_terracotta', 24], 
    ['minecraft:light_blue_glazed_terracotta', 24], ['minecraft:yellow_glazed_terracotta', 24], ['minecraft:lime_glazed_terracotta', 24], 
    ['minecraft:pink_glazed_terracotta', 24], ['minecraft:gray_glazed_terracotta', 24], ['minecraft:light_gray_glazed_terracotta', 24], 
    ['minecraft:cyan_glazed_terracotta', 24], ['minecraft:purple_glazed_terracotta', 24], ['minecraft:blue_glazed_terracotta', 24], 
    ['minecraft:brown_glazed_terracotta', 24], ['minecraft:green_glazed_terracotta', 24], ['minecraft:red_glazed_terracotta', 24], 
    ['minecraft:black_glazed_terracotta', 24],

    // 玻璃与染色玻璃 (24个)
    ['minecraft:glass', 24], ['minecraft:white_stained_glass', 24], ['minecraft:orange_stained_glass', 24], 
    ['minecraft:magenta_stained_glass', 24], ['minecraft:light_blue_stained_glass', 24], ['minecraft:yellow_stained_glass', 24], 
    ['minecraft:lime_stained_glass', 24], ['minecraft:pink_stained_glass', 24], ['minecraft:gray_stained_glass', 24], 
    ['minecraft:light_gray_stained_glass', 24], ['minecraft:cyan_stained_glass', 24], ['minecraft:purple_stained_glass', 24], 
    ['minecraft:blue_stained_glass', 24], ['minecraft:brown_stained_glass', 24], ['minecraft:green_stained_glass', 24], 
    ['minecraft:red_stained_glass', 24], ['minecraft:black_stained_glass', 24],

    // 羊毛 (16个)
    ['minecraft:white_wool', 16], ['minecraft:orange_wool', 16], ['minecraft:magenta_wool', 16], 
    ['minecraft:light_blue_wool', 16], ['minecraft:yellow_wool', 16], ['minecraft:lime_wool', 16], 
    ['minecraft:pink_wool', 16], ['minecraft:gray_wool', 16], ['minecraft:light_gray_wool', 16], 
    ['minecraft:cyan_wool', 16], ['minecraft:purple_wool', 16], ['minecraft:blue_wool', 16], 
    ['minecraft:brown_wool', 16], ['minecraft:green_wool', 16], ['minecraft:red_wool', 16], 
    ['minecraft:black_wool', 16],

    // 原版染料 (8个)
    ['minecraft:white_dye', 8], ['minecraft:orange_dye', 8], ['minecraft:magenta_dye', 8], 
    ['minecraft:light_blue_dye', 8], ['minecraft:yellow_dye', 8], ['minecraft:lime_dye', 8], 
    ['minecraft:pink_dye', 8], ['minecraft:gray_dye', 8], ['minecraft:light_gray_dye', 8], 
    ['minecraft:cyan_dye', 8], ['minecraft:purple_dye', 8], ['minecraft:blue_dye', 8], 
    ['minecraft:brown_dye', 8], ['minecraft:green_dye', 8], ['minecraft:red_dye', 8], 
    ['minecraft:black_dye', 8]
];

// --------------------------------------------------------------------------------
// 分类 2: 弹药与补给 (Ammo & Supplies)
// 包含 CBC/超级武器的弹药、炮弹、地雷、手雷以及战时补给包
// --------------------------------------------------------------------------------
// --------------------------------------------------------------------------------
// 分类 2: 弹药与补给 (Ammo & Supplies)
// 包含 CBC/超级武器的弹药、炮弹、地雷、手雷以及战时补给包和装甲方块
// --------------------------------------------------------------------------------
const AMMO_AND_SUPPLIES_TABLE = [
    // --- 原有配置 ---
    ['createbigcannons:powder_charge', 12], ['createbigcannons:machine_gun_round', 64],
    ['minecraft:gunpowder', 64], ['createbigcannons:he_shell', 4], ['createbigcannons:ap_shell', 4],
    ['createbigcannons:shrapnel_shell', 4], ['createbigcannons:drop_mortar_shell', 4],
    ['createbigcannons:ap_shot', 4], ['createbigcannons:congealed_nitro', 24],
    ['alexscaves:depth_charge', 24], 
    ['superbwarfare:handgun_ammo_box', 3], ['superbwarfare:rifle_ammo_box', 3],
    ['superbwarfare:shotgun_ammo_box', 3], ['superbwarfare:sniper_ammo_box', 3],
    ['superbwarfare:heavy_ammo', 48], ['superbwarfare:grenade_40mm', 12],
    ['superbwarfare:mortar_shell', 8], ['superbwarfare:ptkm_1r', 3],
    ['superbwarfare:claymore_mine', 3], ['superbwarfare:hand_grenade', 3], 
    ['superbwarfare:rgo_grenade', 3], ['superbwarfare:m18_smoke_grenade', 5],
    ['superbwarfare:common_material_pack', 2], ['superbwarfare:rare_material_pack', 1], 
    ['superbwarfare:epic_material_pack', 1],

    // --- 新增：特殊箭矢 (12~64个) ---
    ['minecraft:arrow', 64], ['minecraft:spectral_arrow', 64],
    ['alexscaves:seeking_arrow', 12], ['alexscaves:burrowing_arrow', 12],

    // --- 新增：补充火炮与CBC炮弹类 (4~12个) ---
    ['supplementaries:cannon', 4], ['createbigcannons:solid_shot', 4], 
    ['createbigcannons:mortar_stone', 4], ['createbigcannons:bag_of_grapeshot', 4], 
    ['createbigcannons:fluid_shell', 4], ['createbigcannons:smoke_shell', 4],
    ['create_tank_defenses:gunpowderbag', 12], ['cbc_nukes:nuke_shell', 1],

    // --- 新增：装甲与防御方块 (均为64个) ---
    ['create_tank_defenses:steel_armor_block', 64], 
    ['create_tank_defenses:steel_reinforced_armor_block', 64],
    ['create_tank_defenses:steel_composite_reactive_armor_block', 64],
    ['create_tank_defenses:steel_explosive_reactive_armor_block', 64],
    ['create_tank_defenses:steel_blast_glass', 64],
    ['create_tank_defenses:steel_reinforced_blast_glass', 64],
    ['create_tank_defenses:titanium_armor_block', 64],
    ['create_tank_defenses:titanium_reinforced_armor_block', 64],
    ['create_tank_defenses:titanium_composite_reactive_armor_block', 64],
    ['create_tank_defenses:titanium_explosive_reactive_armor_block', 64],

    // --- 新增：卓越前线高级导弹与火箭 (均为1个) ---
    ['superbwarfare:medium_aerial_bomb', 1], ['superbwarfare:large_anti_ground_missile', 1],
    ['superbwarfare:medium_anti_ground_missile', 1], ['superbwarfare:medium_anti_air_missile', 1],
    ['superbwarfare:javelin_missile', 1], ['superbwarfare:medium_rocket_cm', 1], 
    ['superbwarfare:medium_rocket_he', 1], ['superbwarfare:medium_rocket_ap', 1]
];

// --------------------------------------------------------------------------------
// 分类 3: 机器与核心组件 (Machines)
// 包含各类发电机、加工设备、存储元件及高端模块
// --------------------------------------------------------------------------------
const MACHINES_TABLE = [
    ['appflux:core_4k', 1], ['refinedstorage:4k_storage_part', 1], 
    ['refinedstorage:16k_storage_part', 1], ['refinedstorage:64k_storage_part', 1],
    ['ae2:cell_component_4k', 1], ['ae2:cell_component_16k', 1],
    ['mekanismgenerators:heat_generator', 1], ['mekanismgenerators:bio_generator', 1],
    ['mekanismgenerators:wind_generator', 1], ['mekanism:metallurgic_infuser', 1],
    ['mekanism:enrichment_chamber', 1], ['mekanism:crusher', 1], ['mekanism:basic_energy_cube', 1],
    ['create:millstone', 1], ['create:mechanical_press', 1], ['create:encased_fan', 1], 
    ['create:mechanical_drill', 1], ['create:mechanical_saw', 1], ['create:mechanical_harvester', 1],
    ['create:deployer', 1], ['immersiveengineering:thermoelectric_generator', 1],
    ['superbwarfare:medium_armament_module', 1], ['superbwarfare:light_armament_module', 1], 
    ['superbwarfare:heavy_armament_module', 1]
];




// --------------------------------------------------------------------------------
// 表 3: 战地回收车（物资车）高分段专用奖励表 (完全剔除机器)
// 适用任务: coalition_trade (评分 >= 20 触发的大宗结算)
// --------------------------------------------------------------------------------
const TRUCK_MISSION_LOOT_TABLE = [
    ['alexscaves:uranium', 64], ['alexscaves:sulfur_dust', 64], ['alexscaves:cinder_brick', 64],
    ['alexscaves:toxic_paste', 64], ['alexscaves:marine_snow', 64], ['alexscaves:bioluminesscence', 32],
    ['alexscaves:pearl', 12], ['alexscaves:sea_glass_shards', 64], ['alexscaves:floater', 32],
    ['alexscaves:depth_charge', 24], ['alexscaves:guano', 64], ['alexscaves:moth_dust', 64],
    ['alexscaves:dark_tatters', 4], ['alexscaves:occult_gem', 4], ['alexscaves:pure_darkness', 4],
    ['alexscaves:peppermint_powder', 64], ['alexscaves:sweet_tooth', 4], ['alexscaves:tesla_bulb', 4],
    ['alexscaves:notor_gizmo', 8], ['alexscaves:pewen_sap', 48], ['alexscaves:pine_nuts', 12],
    ['alexscaves:tree_star', 12], ['alexscaves:raw_scarlet_neodymium', 48], ['alexscaves:raw_azure_neodymium', 48],
    ['alexscaves:polymer_plate', 8],['mekanism:fluorite_gem', 64],
    ['createbigcannons:powder_charge', 12], ['createbigcannons:machine_gun_round', 64],
    ['minecraft:gunpowder', 64], ['createbigcannons:he_shell', 4], ['createbigcannons:ap_shell', 4],
    ['createbigcannons:shrapnel_shell', 4], ['createbigcannons:drop_mortar_shell', 4],
    ['createbigcannons:ap_shot', 4], ['createbigcannons:congealed_nitro', 24],
    ['appflux:core_4k', 1], ['refinedstorage:4k_storage_part', 1], 
    ['refinedstorage:16k_storage_part', 1], ['refinedstorage:64k_storage_part', 1],
    ['ae2:cell_component_4k', 1], ['ae2:cell_component_16k', 1],
    ['superbwarfare:handgun_ammo_box', 3], ['superbwarfare:rifle_ammo_box', 3],
    ['superbwarfare:shotgun_ammo_box', 3], ['superbwarfare:sniper_ammo_box', 3],
    ['superbwarfare:heavy_ammo', 48], ['superbwarfare:grenade_40mm', 12],
    ['superbwarfare:mortar_shell', 8], ['superbwarfare:ptkm_1r', 3],
    ['superbwarfare:claymore_mine', 3], ['superbwarfare:hand_grenade', 3], 
    ['superbwarfare:rgo_grenade', 3], ['superbwarfare:common_material_pack', 2], 
    ['superbwarfare:rare_material_pack', 1], ['superbwarfare:epic_material_pack', 1]
];

// --------------------------------------------------------------------------------
// 表 4: 战地回收车（物资车）高分段附加组件表 (完全剔除机器)
// 适用任务: coalition_trade (配合表3一起发放，提供线圈、马达等二级组件)
// --------------------------------------------------------------------------------
const TRUCK_BONUS_MATERIAL_TABLE = [
    ['immersiveengineering:light_engineering', 4], ['immersiveengineering:heavy_engineering', 2],
    ['immersiveengineering:rs_engineering', 2], ['immersiveengineering:radiator', 4], 
    ['immersiveengineering:tesla_coil', 2], ['immersiveengineering:capacitor_lv', 2],
    ['immersiveengineering:capacitor_mv', 1], ['immersiveengineering:capacitor_hv', 1],
    ['immersiveengineering:electric_lantern', 4], ['immersiveengineering:floodlight', 4],
    ['createaddition:electric_motor', 2], ['createaddition:alternator', 2],
    ['createaddition:tesla_coil', 2], ['create:blaze_burner', 2],
    ['create:brass_funnel', 2], ['create:rotation_speed_controller', 1],
    ['mekanism:basic_energy_cube', 2], ['mekanism:ultimate_energy_cube', 1], 
    ['mekanism:hdpe_elytra', 1], ['mekanism:basic_tier_installer', 4], 
    ['mekanism:advanced_tier_installer', 2], ['mekanism:elite_tier_installer', 1], 
    ['mekanism:ultimate_tier_installer', 1],
    ['superbwarfare:medium_armament_module', 1], ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:heavy_armament_module', 1], ['superbwarfare:shortcut_pack', 2],
    ['superbwarfare:tow_deployer', 1], ['superbwarfare:mortar_deployer', 1],
    ['superbwarfare:dps_generator_deployer', 1],
    ['superbwarfare:medium_rocket_ap', 3], ['superbwarfare:medium_rocket_he', 3],
    ['superbwarfare:medium_rocket_cm', 3], ['superbwarfare:javelin_missile', 3],
    ['superbwarfare:medium_anti_air_missile', 3], ['superbwarfare:medium_anti_ground_missile', 3],
    ['superbwarfare:large_anti_ground_missile', 3], ['superbwarfare:swarm_drone', 3],
    ['superbwarfare:medium_aerial_bomb', 3], ['superbwarfare:ap_5_inches', 3],
    ['superbwarfare:cm_5_inches', 3], ['superbwarfare:gs_5_inches', 3],
    ['superbwarfare:lunge_mine', 3], ['superbwarfare:rpg_rocket_tbg', 3],
    ['superbwarfare:rpg_rocket_standard', 3], ['superbwarfare:small_rocket', 16],
    ['superbwarfare:small_shell', 64], ['superbwarfare:heavy_ammo', 64],
    ['superbwarfare:common_material_pack', 2], ['superbwarfare:rare_material_pack', 1],
    ['superbwarfare:epic_material_pack', 1], ['superbwarfare:lead_block', 32], 
    ['superbwarfare:silver_block', 32], ['superbwarfare:tungsten_block', 8], 
    ['superbwarfare:cemented_carbide_block', 8], ['superbwarfare:handgun_ammo_box', 8], 
    ['superbwarfare:rifle_ammo_box', 8], ['superbwarfare:sniper_ammo_box', 8], 
    ['superbwarfare:shotgun_ammo_box', 8], ['superbwarfare:hand_grenade', 3], 
    ['superbwarfare:rgo_grenade', 3], ['superbwarfare:m18_smoke_grenade', 5], 
    ['superbwarfare:grenade_40mm', 6], ['superbwarfare:mortar_shell', 6], 
    ['superbwarfare:he_5_inches', 5], ['superbwarfare:claymore_mine', 3], 
    ['superbwarfare:tm_62', 2], ['superbwarfare:ptkm_1r', 2], ['superbwarfare:blu_43_mine', 4]
];

// --------------------------------------------------------------------------------
// 表 5: 统一特级资产池 (原 CORPSE_TARGET 和 CRASH_CARGO 合并去重)
// 适用任务: 1. corpse_retrieve (干员尸体必须带回的目标物品)
//           2. crash_retrieve (直升机坠毁必须带回的目标物品)
//           3. coalition_trade (评分 >= 200 触发的终极盲盒奖励)
// --------------------------------------------------------------------------------
const PREMIUM_REWARD_TABLE = [
    // 战术核心与模组包
    ['spore:cdu', 1, 1], ['alexscaves:holocoder', 1, 1], ['alexscaves:fissile_core', 1, 1],
    ['alexscaves:totem_of_possession', 1, 1], ['alexscaves:magic_conch', 1, 1],
    ['minecraft:echo_shard', 1, 1], ['superbwarfare:epic_material_pack', 1, 1],
    ['create:precision_mechanism', 1, 1], ['mekanism:basic_energy_cube', 1, 1],
    ['superbwarfare:dps_generator_deployer', 1, 1], ['superbwarfare:heavy_armament_module', 1, 1],
    
    // AE2 核心模板
    ['ae2:calculation_processor_press', 1, 1], ['ae2:engineering_processor_press', 1, 1],
    ['ae2:logic_processor_press', 1, 1], ['ae2:silicon_press', 1, 1],
    
    // KubeJS 自定义战术道具
    ['kubejs:call_dive_bombing', 1, 1], ['kubejs:call_joint_artillery', 1, 1],
    ['kubejs:call_mortar_battery', 1, 1], ['kubejs:call_bomber_strike', 1, 1],
    ['kubejs:call_fighter_strike', 1, 1], ['kubejs:call_minefield_ap', 1, 1],
    ['kubejs:call_minefield_at', 1, 1], ['kubejs:material_recovery_requester', 1, 1],
    ['kubejs:undead_killall_token', 1, 1], ['kubejs:fungal_battle_standard', 1, 1],
    ['kubejs:call_dive_bombing', 1, 1], ['kubejs:call_joint_artillery', 1, 1],
    ['kubejs:call_mortar_battery', 1, 1], ['kubejs:call_bomber_strike', 1, 1],
    ['kubejs:call_fighter_strike', 1, 1], ['kubejs:call_minefield_ap', 1, 1],
    ['kubejs:call_minefield_at', 1, 1], ['kubejs:material_recovery_requester', 1, 1],
    ['kubejs:undead_killall_token', 1, 1], ['kubejs:fungal_battle_standard', 1, 1],
    ['kubejs:call_dive_bombing', 1, 1], ['kubejs:call_joint_artillery', 1, 1],
    ['kubejs:call_mortar_battery', 1, 1], ['kubejs:call_bomber_strike', 1, 1],
    ['kubejs:call_fighter_strike', 1, 1], ['kubejs:call_minefield_ap', 1, 1],
    ['kubejs:call_minefield_at', 1, 1], ['kubejs:material_recovery_requester', 1, 1],
    ['kubejs:undead_killall_token', 1, 1], ['kubejs:fungal_battle_standard', 1, 1],
    
    // Mekanism 毕业装备及高级材料
    ['mekanism:electric_bow', 1, 1], ['mekanism:atomic_disassembler', 1, 1],
    ['mekanism:pellet_antimatter', 1, 1], ['mekanism:pellet_plutonium', 1, 1], 
    ['mekanism:pellet_polonium', 1, 1],
    
    // 创造与终极道具
    ['kubejs:creative_fluid_core', 1, 1], ['createbigcannons:creative_autocannon_ammo_container', 1, 1],
    
    // Spore 孢子感染系列 (已提取纯ID，去除了重复的cleaver)
    ['spore:pci', 1, 1], 
    ['spore:charred_syringe', 1, 1],['spore:vampiric_syringe', 1, 1],['spore:calcified_syringe', 1, 1],
    ['spore:bezerk_syringe', 1, 1],['spore:toxic_syringe', 1, 1],['spore:rotten_syringe', 1, 1],
    ['spore:reinforced_syringe', 1, 1],['spore:skeletal_syringe', 1, 1],['spore:drowned_syringe', 1, 1],
    ['spore:symbiotic_reagent', 1, 1],['spore:cryogenic_reagent', 1, 1],['spore:gastric_reagent', 1, 1],
    ['spore:corrosive_reagent', 1, 1],['spore:serrated_reagent', 1, 1],['spore:voracious_reagent', 1, 1]

];

// --------------------------------------------------------------------------------
// 表 6: 常规高难度附加组件表 (包含部分机器和高级组件)
// 适用任务: 高难度的日常任务（非物资车）额外调用的表
// --------------------------------------------------------------------------------
const BONUS_MATERIAL_TABLE = [
    ['immersiveengineering:light_engineering', 4], ['immersiveengineering:heavy_engineering', 2],
    ['immersiveengineering:rs_engineering', 2], ['immersiveengineering:generator', 4],
    ['immersiveengineering:radiator', 4], ['immersiveengineering:tesla_coil', 2],
    ['immersiveengineering:turret_chem', 2], ['immersiveengineering:turret_gun', 2],
    ['immersiveengineering:cloche', 2], ['immersiveengineering:capacitor_lv', 2],
    ['immersiveengineering:capacitor_mv', 1], ['immersiveengineering:capacitor_hv', 1],
    ['immersiveengineering:fluid_pump', 1], ['immersiveengineering:blastfurnace_preheater', 1],
    ['immersiveengineering:thermoelectric_generator', 1], ['immersiveengineering:electric_lantern', 4],
    ['immersiveengineering:charging_station', 1], ['immersiveengineering:floodlight', 4],
    ['immersivepetroleum:gas_generator', 1],
    ['createaddition:electric_motor', 2], ['createaddition:alternator', 2],
    ['createaddition:tesla_coil', 2], ['create:blaze_burner', 2],
    ['create:mechanical_press', 1], ['create:mechanical_mixer', 1],
    ['create:millstone', 1], ['create:encased_fan', 2],
    ['create:mechanical_pump', 2], ['create:steam_engine', 1],
    ['create:deployer', 2], ['create:mechanical_drill', 2],
    ['create:mechanical_saw', 2], ['create:mechanical_harvester', 2],
    ['create:rotation_speed_controller', 1], ['create:mechanical_arm', 1],
    ['create:brass_funnel', 2],
    ['mekanism:enrichment_chamber', 1], ['mekanism:osmium_compressor', 1],
    ['mekanism:combiner', 1], ['mekanism:crusher', 1],
    ['mekanism:metallurgic_infuser', 1], ['mekanism:purification_chamber', 1],
    ['mekanism:electric_pump', 1], ['mekanism:rotary_condensentrator', 1],
    ['mekanism:chemical_oxidizer', 1], ['mekanism:chemical_infuser', 1],
    ['mekanism:chemical_injection_chamber', 1], ['mekanism:electrolytic_separator', 1],
    ['mekanism:precision_sawmill', 1], ['mekanism:chemical_dissolution_chamber', 1],
    ['mekanism:chemical_washer', 1], ['mekanism:chemical_crystallizer', 1],
    ['mekanism:pressurized_reaction_chamber', 1], ['mekanism:nutritional_liquifier', 1],
    ['mekanism:solar_neutron_activator', 1], ['mekanism:resistive_heater', 1],
    ['mekanism:oredictionificator', 1], ['mekanism:fuelwood_heater', 1],
    ['mekanism:pigment_extractor', 1], ['mekanism:pigment_mixer', 1],
    ['mekanism:painting_machine', 1], ['mekanism:basic_energy_cube', 2],
    ['mekanism:ultimate_energy_cube', 1], ['mekanismgenerators:gas_burning_generator', 1],
    ['mekanismgenerators:heat_generator', 1], ['mekanismgenerators:bio_generator', 1],
    ['mekanismgenerators:advanced_solar_generator', 1], ['mekanismgenerators:wind_generator', 1],
    ['mekanism_turrets:elite_laser_turret', 2], ['mekanism:hdpe_elytra', 1],
    ['mekanism:basic_tier_installer', 4], ['mekanism:advanced_tier_installer', 2],
    ['mekanism:elite_tier_installer', 1], ['mekanism:ultimate_tier_installer', 1],
    ['superbwarfare:medium_armament_module', 1], ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:heavy_armament_module', 1], ['superbwarfare:shortcut_pack', 2],
    ['superbwarfare:tow_deployer', 1], ['superbwarfare:mortar_deployer', 1],
    ['superbwarfare:dps_generator_deployer', 1],
    ['superbwarfare:medium_rocket_ap', 3], ['superbwarfare:medium_rocket_he', 3],
    ['superbwarfare:medium_rocket_cm', 3], ['superbwarfare:javelin_missile', 3],
    ['superbwarfare:medium_anti_air_missile', 3], ['superbwarfare:medium_anti_ground_missile', 3],
    ['superbwarfare:large_anti_ground_missile', 3], ['superbwarfare:swarm_drone', 3],
    ['superbwarfare:medium_aerial_bomb', 3], ['superbwarfare:ap_5_inches', 3],
    ['superbwarfare:cm_5_inches', 3], ['superbwarfare:gs_5_inches', 3],
    ['superbwarfare:lunge_mine', 3], ['superbwarfare:rpg_rocket_tbg', 3],
    ['superbwarfare:rpg_rocket_standard', 3], ['superbwarfare:small_rocket', 16],
    ['superbwarfare:small_shell', 64], ['superbwarfare:heavy_ammo', 64],
    ['superbwarfare:common_material_pack', 2], ['superbwarfare:rare_material_pack', 1],
    ['superbwarfare:epic_material_pack', 1], ['superbwarfare:lead_block', 32], 
    ['superbwarfare:silver_block', 32], ['superbwarfare:tungsten_block', 8], 
    ['superbwarfare:cemented_carbide_block', 8], ['superbwarfare:handgun_ammo_box', 8], 
    ['superbwarfare:rifle_ammo_box', 8], ['superbwarfare:sniper_ammo_box', 8], 
    ['superbwarfare:shotgun_ammo_box', 8], ['superbwarfare:hand_grenade', 3], 
    ['superbwarfare:rgo_grenade', 3], ['superbwarfare:m18_smoke_grenade', 5], 
    ['superbwarfare:grenade_40mm', 6], ['superbwarfare:mortar_shell', 6], 
    ['superbwarfare:he_5_inches', 5], ['superbwarfare:claymore_mine', 3], 
    ['superbwarfare:tm_62', 2], ['superbwarfare:ptkm_1r', 2], ['superbwarfare:blu_43_mine', 4]
];

// --------------------------------------------------------------------------------
// 表 7: 杂项与加工产物表
// 适用任务: 1. coalition_trade (评分低时的兜底奖励)
//           2. corpse_retrieve (干员尸体Boss死亡时额外爆出的杂物)
// --------------------------------------------------------------------------------
const TRUCK_REQUEST_TABLE = [
    ['alexscaves:uranium', 64], ['alexscaves:sulfur_dust', 64], 
    ['alexscaves:toxic_paste', 64], ['alexscaves:marine_snow', 64], ['alexscaves:bioluminesscence', 32],
    ['alexscaves:pearl', 12], ['alexscaves:sea_glass_shards', 64], ['alexscaves:floater', 32],
    ['alexscaves:depth_charge', 24], ['alexscaves:guano', 64], ['alexscaves:moth_dust', 64],
    ['alexscaves:dark_tatters', 4], ['alexscaves:occult_gem', 4], ['alexscaves:pure_darkness', 4],
    ['alexscaves:peppermint_powder', 64], ['alexscaves:sweet_tooth', 4], ['fluxnetworks:flux_core', 2],
    ['minecraft:diamond', 12], ['alexscaves:tesla_bulb', 4], ['alexscaves:notor_gizmo', 8],
    ['alexscaves:holocoder', 1], ['alexscaves:telecore', 12], ['alexscaves:pewen_sap', 48],
    ['alexscaves:pine_nuts', 12], ['alexscaves:tree_star', 12], ['alexscaves:ancient_sapling', 12],
    ['alexscaves:pewen_sapling', 12], ['alexscaves:raw_scarlet_neodymium', 48], ['alexscaves:raw_azure_neodymium', 48],
    ['minecraft:blaze_rod', 24], ['minecraft:ender_pearl', 24], ['createbigcannons:powder_charge', 12],
    ['createbigcannons:he_shell', 4], ['createbigcannons:ap_shell', 4], ['createbigcannons:shrapnel_shell', 4], 
    ['createbigcannons:drop_mortar_shell', 4], ['createbigcannons:ap_shot', 4], ['createbigcannons:congealed_nitro', 24], 
    ['minecraft:netherite_scrap', 2], ['minecraft:golden_apple', 2], ['mekanism:alloy_infused', 32],
    ['mekanism:alloy_reinforced', 12], ['mekanism:alloy_atomic', 8], ['mekanism:ingot_refined_obsidian', 4],
    ['immersiveengineering:ingot_steel', 16], ['immersiveengineering:component_steel', 8], 
    ['create:brass_ingot', 16], ['create:polished_rose_quartz', 8], ['create:precision_mechanism', 4], 
    ['create:electron_tube', 8], ['alexscaves:azure_neodymium_ingot', 8], ['alexscaves:scarlet_neodymium_ingot', 8],
    ['alexscaves:polymer_plate', 8], ['alexscaves:green_soylent', 8], ['alexscaves:radon_bottle', 8],
    ['alexscaves:fissile_core', 1], ['alexscaves:slam', 8], ['create:andesite_alloy', 64],
    ['createadditionallogistics:lazy_shaft', 64], ['createadditionallogistics:lazy_cogwheel', 64], ['createadditionallogistics:lazy_large_cogwheel', 64],
    ['alexscaves:hazmat_block', 64], ['spore:container', 1], ['spore:scanner', 1], ['spore:gas_mask', 1], 
    ['spore:pci', 1],
    ['alexscaves:cinder_brick', 64],
    ['createbigcannons:machine_gun_round', 64],
    ['minecraft:gunpowder', 64],
    ['alexscaves:charred_remnant', 16], ['alexscaves:uranium_rod', 4], ['alexscaves:sundae', 4], 
    ['alexscaves:corrodent_teeth', 8], ['alexscaves:totem_of_possession', 1], ['alexscaves:darkened_apple', 4], 
    ['alexscaves:magic_conch', 1], ['alexscaves:sea_staff', 1], ['alexscaves:immortal_embryo', 1], 
    ['alexscaves:amber_curiosity', 1], ['alexscaves:ominous_catalyst', 1], ['alexscaves:tectonic_shard', 8], 
    ['alexscaves:extinction_spear', 1], ['create_connected:empty_fan_catalyst', 1],
    ['minecraft:coal_block', 64], ['minecraft:copper_block', 64], ['minecraft:redstone_block', 64],
    ['mekanism:block_salt', 64], ['mekanism:block_charcoal', 64],
    ['create:andesite_alloy_block', 64], 
    ['immersiveengineering:duroplast', 64], ['immersiveengineering:insulating_glass', 64],
    ['minecraft:iron_block', 32], ['minecraft:gold_block', 32], ['minecraft:lapis_block', 32],
    ['mekanism:block_bronze', 32], ['mekanism:block_osmium', 32], ['mekanism:block_tin', 32], 
    ['mekanism:block_lead', 32], ['mekanism:block_fluorite', 32],
    ['create:andesite_casing', 32], ['create:copper_casing', 32], ['create:railway_casing', 32],
    ['immersiveengineering:storage_aluminum', 32], ['immersiveengineering:storage_lead', 32], 
    ['immersiveengineering:storage_silver', 32], ['immersiveengineering:storage_nickel', 32],
    ['immersiveengineering:coil_lv', 32], ['immersiveengineering:light_engineering', 32], ['immersiveengineering:radiator', 32],
    ['minecraft:emerald_block', 16],
    ['mekanism:block_steel', 16], ['mekanism:block_uranium', 16],
    ['create:brass_casing', 16], ['create:brass_block', 16],
    ['immersiveengineering:storage_steel', 16], ['immersiveengineering:storage_uranium', 16], 
    ['immersiveengineering:storage_electrum', 16], ['immersiveengineering:storage_constantan', 16],
    ['immersiveengineering:coil_mv', 16], ['immersiveengineering:rs_engineering', 16], 
    ['minecraft:diamond_block', 8], ['minecraft:netherite_block', 2],
    ['mekanism:block_refined_obsidian', 8], ['mekanism:block_refined_glowstone', 8], ['mekanism:steel_casing', 8],
    ['immersiveengineering:coil_hv', 8], ['immersiveengineering:heavy_engineering', 8],
    ['create:blaze_cake', 8], ['create:honeyed_apple', 16], ['create:builders_tea', 16], 
    ['create:bar_of_chocolate', 16], ['alexscaves:dinosaur_chop', 16],
    ['minecraft:slime_block', 32], ['minecraft:honey_block', 32], 
    ['immersivepetroleum:paraffin_wax_block', 32], ['immersivepetroleum:petcoke_block', 64],
    ['refinedstorage:quartz_enriched_iron_block', 16], ['fluxnetworks:flux_block', 16], 
    ['expatternprovider:silicon_block', 32], ['create:rose_quartz_block', 32],
    ['alexscaves:block_of_azure_neodymium', 16], ['alexscaves:block_of_scarlet_neodymium', 16], 
    ['alexscaves:block_of_uranium', 16], ['alexscaves:block_of_pearl', 8], 
    ['createbigcannons:cast_iron_block', 32], ['createbigcannons:nethersteel_block', 8],
    ['immersiveengineering:component_iron', 16], ['immersiveengineering:component_electronic', 16], 
    ['immersiveengineering:component_electronic_adv', 8],
    ['mekanism:basic_control_circuit', 16], ['mekanism:advanced_control_circuit', 8], 
    ['mekanism:elite_control_circuit', 4], ['mekanism:ultimate_control_circuit', 2],
    ['mekanism:enriched_tin', 32], ['mekanism:enriched_carbon', 32], ['mekanism:enriched_redstone', 32], 
    ['mekanism:enriched_gold', 32], ['mekanism:enriched_diamond', 16], ['mekanism:enriched_refined_obsidian', 8],
    ['silence_s_defense_tower:driving_core_1', 4], ['silence_s_defense_tower:driving_core_2', 2], 
    ['silence_s_defense_tower:driving_core_3', 1], ['silence_s_defense_tower:driving_core_4', 1],
    ['silence_s_defense_tower:acid_core_1', 4], ['silence_s_defense_tower:acid_core_2', 2], 
    ['silence_s_defense_tower:acid_core_3', 1],
    ['silence_s_defense_tower:nether_core_1', 4], ['silence_s_defense_tower:nether_core_2', 2], 
    ['silence_s_defense_tower:nether_core_3', 1], ['silence_s_defense_tower:nether_core_4', 1]
];

// --------------------------------------------------------------------------------
// 表 8: 求援需求清单 (注意：这不是奖励！)
// 适用任务: supply_truck (紧急物资求援任务时，生成NPC索要的物品清单)
// --------------------------------------------------------------------------------
const SUPPLY_TRUCK_REQUESTS = [
    ['createadditionallogistics:lazy_shaft', 4, 16], ['createadditionallogistics:lazy_cogwheel', 4, 16], 
    ['createadditionallogistics:lazy_large_cogwheel', 2, 8], ['createadditionallogistics:flexible_shaft', 2, 8], 
    ['create:fluid_pipe', 4, 16], ['create:spout', 1, 2], ['create:encased_fan', 1, 2], 
    ['create:gearbox', 1, 4], ['create:millstone', 1, 1], ['create:smart_chute', 1, 2], 
    ['create:deployer', 1, 1], ['refinedstorage:construction_core', 1, 2], 
    ['refinedstorage:destruction_core', 1, 2], ['refinedstorage:basic_processor', 1, 4], 
    ['refinedstorage:improved_processor', 1, 4], ['refinedstorage:advanced_processor', 1, 2], 
    ['createaddition:electric_motor', 1, 1], ['createaddition:alternator', 1, 1], 
    ['immersiveengineering:component_iron', 2, 8], ['immersiveengineering:component_steel', 1, 4], 
    ['immersiveengineering:component_electronic', 1, 4], ['immersiveengineering:windmill_sail', 2, 8], 
    ['immersiveengineering:light_bulb', 2, 8], ['immersiveengineering:wirecoil_copper_ins', 2, 8], 
    ['immersiveengineering:wirecoil_electrum_ins', 2, 8], ['mekanism:basic_control_circuit', 1, 4], 
    ['mekanism:advanced_control_circuit', 1, 4], ['mekanism:elite_control_circuit', 1, 2], 
    ['mekanism:alloy_infused', 2, 8], ['mekanism:alloy_reinforced', 1, 4], ['mekanism:alloy_atomic', 1, 2], 
    ['mekanism:enriched_carbon', 2, 8], ['mekanism:enriched_redstone', 2, 8], 
    ['mekanism:enriched_diamond', 1, 4], ['mekanism:enriched_refined_obsidian', 1, 2], 
    ['mekanism:enriched_gold', 2, 8], ['mekanism:enriched_tin', 2, 8], ['mekanism:hdpe_sheet', 2, 8], 
    ['mekanism:dye_base', 2, 8], ['create:precision_mechanism', 1, 2], ['supplementaries:pancake', 4, 16], 
    ['minecraft:pumpkin_pie', 4, 16], ['minecraft:cookie', 8, 32], ['minecraft:cake', 1, 2], 
    ['minecraft:baked_potato', 8, 32], ['minecraft:bread', 8, 32], ['minecraft:fermented_spider_eye', 2, 8], 
    ['mekanism:electrolytic_core', 1, 2], ['ae2:logic_processor', 1, 4], ['ae2:calculation_processor', 1, 4], 
    ['ae2:engineering_processor', 1, 4], ['ae2:formation_core', 1, 2], ['ae2:annihilation_core', 1, 2], 
    ['minecraft:brick', 8, 32], ['minecraft:nether_brick', 8, 32], ['createaddition:biomass', 8, 32], 
    ['minecraft:shroomlight', 2, 8], ['minecraft:end_rod', 2, 8], 
    ['superbwarfare:common_material_pack', 1, 2], ['superbwarfare:rare_material_pack', 1, 1], 
    ['minecraft:gunpowder', 8, 32], ['createbigcannons:powder_charge', 2, 8], 
    ['createbigcannons:packed_guncotton', 2, 8], ['superbwarfare:high_energy_explosives', 1, 4]
];

const MISSION_CONFIG = {
    checkInterval: 600,  
    triggerChance: 0.8,  
    duration: 12000,     
    minRadius: 64,       
    maxRadius: 85        
};

// ==========================================
//           2. 辅助函数
// ==========================================
function getDisplayName(itemId) {
    let stack = Item.of(itemId);
    let name = Text.translate(stack.getItem().getDescriptionId());
    if (itemId.startsWith('ae2:')) return name.append(Text.gray(" (AE)"));
    if (itemId.startsWith('refinedstorage:')) return name.append(Text.gray(" (RS)"));
    return name;
}

function markMissionEntity(entity, player, type) {
    if (!entity) return;
    entity.persistentData.isMissionEntity = true;
    entity.persistentData.ownerUUID = player.uuid.toString();
    entity.persistentData.missionType = type;
    entity.persistentData.expireTime = Date.now() + 900000; 
}

function findMissionSurface(level, centerX, centerZ, minRadius, maxRadius) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    try {
        let cx = Math.floor(centerX);
        let cz = Math.floor(centerZ);
        // 修改为尝试 20 次
        for (let i = 0; i < 20; i++) {
            let range = maxRadius - minRadius;
            let dirX = Math.random() < 0.5 ? -1 : 1;
            let dirZ = Math.random() < 0.5 ? -1 : 1;
            let dx = dirX * (minRadius + Math.random() * range);
            let dz = dirZ * (minRadius + Math.random() * range);
            let x = Math.floor(cx + dx);
            let z = Math.floor(cz + dz);
            
            if (!level.isLoaded(new BlockPos(x, 64, z))) continue;
            
            let maxY = level.getMaxBuildHeight(); 
            let minY = level.getMinBuildHeight();
            for (let y = maxY; y > minY; y--) {
                let block = level.getBlock(x, y, z);
                let id = block.id;
                
                if (id != 'minecraft:air' && id != 'minecraft:void_air' && id != 'minecraft:cave_air') {
                    // ==========================================
                    // 新增：非法方块判定 (水、岩浆、冰、原木等，已允许树叶)
                    // ==========================================
                    if (id.includes('water') || id.includes('lava') || id.includes('ice') || block.hasTag('minecraft:logs')) {
                        break; // 只要地表方块是非法的，就直接跳出Y轴扫描，进入下一次20次的随机寻点
                    }

                    let targetY = y + 1;
                    if (level.getBlock(x, targetY, z).id == 'minecraft:air') {
                         return { x: x, y: targetY, z: z };
                    }
                    break; 
                }
            }
        }
    } catch (e) {
        console.error(`[Mission] 寻路失败: ${e}`);
    }
    return null; // 20次都没找到合适的位置，返回 null
}

// --------------------------------------------------------------------------------
// [新增] 独立的抽卡辅助函数 (放在外部，绝对免疫引擎内部作用域崩溃Bug)
// --------------------------------------------------------------------------------
function drawItemsFromTableSafe(table, times, usedSlots, nbtArray) {
    if (!table || table.length === 0) return;
    for (let i = 0; i < times; i++) {
        let randomEntry = table[Math.floor(Math.random() * table.length)];
        let itemId = randomEntry[0];
        let maxCount = typeof randomEntry[1] === 'number' ? randomEntry[1] : 1;
        let count = 1 + Math.floor(Math.random() * maxCount);
        
        // 寻找空槽位
        let slot = -1;
        for(let attempt = 0; attempt < 30; attempt++) {
            let s = Math.floor(Math.random() * 27);
            if (!usedSlots.includes(s)) { slot = s; usedSlots.push(s); break; }
        }
        if (slot === -1) {
            for (let s = 0; s < 27; s++) {
                if (!usedSlots.includes(s)) { slot = s; usedSlots.push(s); break; }
            }
        }
        // 拼装带 'b' (Byte) 后缀的严格 NBT 格式字符串
        if (slot !== -1) {
            nbtArray.push(`{Slot:${slot}b, id:"${itemId}", Count:${count}b}`);
        }
    }
}

// --------------------------------------------------------------------------------
// 辅助与生成函数：动态按分类配比生成物资箱 (最终稳定版)
// --------------------------------------------------------------------------------
function spawnMissionRewardBox(level, x, y, z, player) {
    try {
        let bx = Math.floor(x); let by = Math.floor(y); let bz = Math.floor(z);
        
        // 生成粒子和音效
        level.spawnParticles('minecraft:totem_of_undying', false, bx + 0.5, by + 1, bz + 0.5, 0, 0, 0, 1, 64);
        level.playSound(null, bx, by, bz, 'minecraft:ui.toast.challenge_complete', 'master', 1.0, 1.0);
        level.playSound(null, bx, by, bz, 'minecraft:entity.player.levelup', 'master', 0.5, 1.0);
        
        // 设置木桶
        let block = level.getBlock(bx, by, bz);
        block.set('minecraft:barrel'); 
        
        // 难度获取
        let diffStr = 'normal';
        if (player && player.persistentData && player.persistentData.difficultyLevel) {
            diffStr = player.persistentData.difficultyLevel;
        }

        let usedSlots = [];
        let nbtArray = []; 

        // ----------------------------------------------------
        // 【核心分配逻辑】 按难度分别从3个分类池子中抽卡 (调用外部安全函数)
        // ----------------------------------------------------
        if (diffStr === 'master') {
            // 难度 3: 12次材料，14次弹药，1次特级池
            drawItemsFromTableSafe(MATERIALS_AND_BLOCKS_TABLE, 12, usedSlots, nbtArray);
            drawItemsFromTableSafe(AMMO_AND_SUPPLIES_TABLE, 14, usedSlots, nbtArray);
            
            // 单独抽取一次特级表 (PREMIUM_REWARD_TABLE)
            if (typeof PREMIUM_REWARD_TABLE !== 'undefined') {
                let pEntry = PREMIUM_REWARD_TABLE[Math.floor(Math.random() * PREMIUM_REWARD_TABLE.length)];
                let pId = pEntry[0];
                let pCount = 1;
                if (pEntry.length >= 3) {
                    pCount = Math.floor(Math.random() * (pEntry[2] - pEntry[1] + 1)) + pEntry[1];
                } else {
                    pCount = pEntry[1] || 1;
                }
                let slot = -1;
                for (let s = 0; s < 27; s++) { if (!usedSlots.includes(s)) { slot = s; usedSlots.push(s); break; } }
                if (slot !== -1) nbtArray.push(`{Slot:${slot}b, id:"${pId}", Count:${pCount}b}`);
            }
        } else if (diffStr === 'expert') {
            // 难度 2: 14次材料，7次弹药，6次机器
            drawItemsFromTableSafe(MATERIALS_AND_BLOCKS_TABLE, 14, usedSlots, nbtArray);
            drawItemsFromTableSafe(AMMO_AND_SUPPLIES_TABLE, 7, usedSlots, nbtArray);
            drawItemsFromTableSafe(MACHINES_TABLE, 6, usedSlots, nbtArray);
        } else {
            // 难度 1 (默认): 4次材料，2次弹药，4次机器
            drawItemsFromTableSafe(MATERIALS_AND_BLOCKS_TABLE, 4, usedSlots, nbtArray);
            drawItemsFromTableSafe(AMMO_AND_SUPPLIES_TABLE, 2, usedSlots, nbtArray);
            drawItemsFromTableSafe(MACHINES_TABLE, 4, usedSlots, nbtArray);
        }

        // 根据难度修改箱子名称与颜色
        let boxName = '{"text":"[联合基地] 基础补给","color":"gray"}';
        if (diffStr === 'expert') boxName = '{"text":"[联合基地] 战术补给","color":"gold"}';
        if (diffStr === 'master') boxName = '{"text":"[联合基地] 战略物资 (包含高阶组件)","color":"light_purple"}';
        
        let itemsString = `[${nbtArray.join(',')}]`;
        
        // 核心写入，绕过引擎对象转换
        let server = player ? player.server : Utils.server;
        if (server) {
            server.runCommandSilent(`execute in ${level.dimension} run data merge block ${bx} ${by} ${bz} {CustomName:'${boxName}', Items:${itemsString}}`);
        }

        if (player) {
            player.tell(Text.green("✔ [任务完成] 物资已确认，补给箱发放！"));
            player.persistentData.lastMissionSuccess = true;
        }
    } catch (e) {
        console.error("[任务箱生成错误] " + e);
        if (player) player.tell(Text.red(`[系统故障] 物资箱生成出错: ${e}`));
    }
}

// ==========================================
//        物资分类评估与计分 (核心经济系统)
// ==========================================

const LUXURY_FOODS = [
    'minecraft:cake', 'createaddition:chocolate_cake', 'create:bar_of_chocolate',
    'create:chocolate_glazed_berries', 'createaddition:honey_cake',
    'alexscaves:sundae', 'alexscaves:primordial_soup', 'alexscaves:seething_stew'
];

const BASIC_KEYWORDS = ['ingot', 'plate', 'wire', 'alloy', 'gear', 'treated', 'electron_tube', 'dust'];

const CAT_NAMES = {
    1: "尖端与终极造物", 2: "特级享受食品", 3: "通用机械(Mek)",
    4: "沉浸工程(IE)", 5: "机械动力(Create)",
    6: "孢子生物样本", 7: "生存资源(常规食物)", 8: "基础材料与矿物块"
};

const ULTIMATE_MATERIALS = [
    'mekanism:pellet_antimatter',        
    'mekanism:pellet_plutonium',         
    'mekanism:pellet_polonium',          
    'alexscaves:tremorzilla_egg',        
    'createbigcannons:nethersteel_ingot' 
];

function evaluateItem(itemStack) {
    let id = itemStack.id;
    let mod = id.split(':')[0];
    
    let mult = 1;

    if (ULTIMATE_MATERIALS.includes(id)) return { cat: 1, base: 5.0, countMult: mult };
    
    if (LUXURY_FOODS.includes(id)) return { cat: 2, base: 2.0, countMult: mult };
    if (itemStack.isEdible() && id !== 'minecraft:rotten_flesh' && id !== 'minecraft:spider_eye') return { cat: 7, base: 0.1, countMult: mult };
    
    let isBasic = BASIC_KEYWORDS.some(kw => id.includes(kw));
    let isBlock = itemStack.hasTag('forge:storage_blocks');
    
    if (isBlock) mult = 9;
    
    if (isBasic || itemStack.hasTag('forge:gems') || isBlock) return { cat: 8, base: 0.01, countMult: mult };
    
    // 【修改点】：增加 Spore 武器的特判
    if (mod === 'spore' && !itemStack.hasTag('spore:amalgamated_biomass')) {
        // 含有 spore:weapons 标签的物品给予 0.5 分
        if (itemStack.hasTag('spore:weapons')) {
            return { cat: 6, base: 0.5, countMult: mult };
        }
        // 普通器官及杂物 0.1 分
        return { cat: 6, base: 0.1, countMult: mult };
    }
    
    if (mod === 'mekanism' || mod === 'mekanismgenerators') {
        let base = 1.0;
        if (id.includes('ultimate')) base = 5.0;
        else if (id.includes('elite')) base = 3.0;
        else if (id.includes('advanced')) base = 2.0;
        return { cat: 3, base: base, countMult: mult };
    }
    if (mod === 'immersiveengineering' || mod === 'immersivepetroleum') return { cat: 4, base: 1.0, countMult: mult };
    if (mod === 'create' || mod === 'createaddition' || mod === 'createbigcannons') return { cat: 5, base: 0.5, countMult: mult };

    return { cat: 0, base: 0, countMult: 1 };
}

function updateMarketMultipliers(server, submittedCounts) {
    if (!server.persistentData.marketMultipliers) {
        server.persistentData.marketMultipliers = { "1":1.0, "2":1.0, "3":1.0, "4":1.0, "5":1.0, "6":1.0, "7":1.0, "8":1.0 };
    }
    let mults = server.persistentData.marketMultipliers;

    let maxCat = -1;
    let maxCount = 0;
    for (let cat = 1; cat <= 8; cat++) {
        let count = submittedCounts[cat] || 0;
        if (count > maxCount) {
            maxCount = count;
            maxCat = cat;
        }
    }

    for (let cat = 1; cat <= 8; cat++) {
        let key = String(cat);
        let count = submittedCounts[cat] || 0;
        let currentMult = mults.contains(key) ? mults.getDouble(key) : 1.0;

        if (count === 0) {
            currentMult += 0.2; 
        } else {
            if (cat == maxCat && maxCount > 0) currentMult -= 0.1; 
            if (count > 16) currentMult -= 0.2;  
            if (count > 256) currentMult -= 0.2; 
        }
        
        currentMult = Math.max(0.2, Math.min(4.0, currentMult));
        mults.putDouble(key, Math.round(currentMult * 10) / 10);
    }
}

function calculateTradeValue(truckEntity, server) {
    if (!server.persistentData.marketMultipliers) {
        server.persistentData.marketMultipliers = { "1":1.0, "2":1.0, "3":1.0, "4":1.0, "5":1.0, "6":1.0, "7":1.0, "8":1.0 };
    }
    let mults = server.persistentData.marketMultipliers;
    
    let nbt = truckEntity.nbt;
    let result = { totalScore: 0.0, counts: {} };
    for(let i=1; i<=8; i++) result.counts[i] = 0;

    if (!nbt) return result;

    let inventoryList = null;
    if (nbt.contains("Items")) inventoryList = nbt.get("Items");
    else if (nbt.contains("Inventory")) inventoryList = nbt.get("Inventory");
    
    if (!inventoryList) return result;

    inventoryList.forEach(tag => {
        let itemId = tag.getString("id");
        let count = tag.getInt("Count");
        let itemStack = Item.of(itemId, count);

        let evalResult = evaluateItem(itemStack);
        if (evalResult.cat > 0) {
            let key = String(evalResult.cat);
            let currentMult = mults.contains(key) ? mults.getDouble(key) : 1.0;
            
            let actualCount = count * (evalResult.countMult || 1);
            let finalUnitValue = Math.max(0.001, evalResult.base * currentMult);
            
            result.totalScore += (finalUnitValue * actualCount);
            result.counts[evalResult.cat] += actualCount;
        }
    });
    return result;
}

function settleTradeAndSpawnBox(level, x, y, z, player, tradeResult) {
    let bx = Math.floor(x); let by = Math.floor(y); let bz = Math.floor(z);
    level.spawnParticles('minecraft:composter', false, bx + 0.5, by + 1, bz + 0.5, 0, 0, 0, 1, 64);
    level.playSound(null, bx, by, bz, 'minecraft:entity.villager.trade', 'master', 1.0, 1.0);

    let gScore = Math.floor(tradeResult.totalScore);
    
    if (player) {
        player.tell(Text.green(`[系统] 联合基地动态回收计分: ${tradeResult.totalScore.toFixed(2)}`));
    }

    if (gScore <= 0) {
        if (player) player.persistentData.lastMissionSuccess = true;
        return;
    }

    let allGeneralItems = [];
    function rollTableToList(table, times) {
        if (!table) return;
        for(let i=0; i<times; i++) {
            let entry = table[Math.floor(Math.random() * table.length)];
            let count = 1;
            if (entry.length === 3) {
                let min = entry[1];
                let max = entry[2];
                count = Math.floor(Math.random() * (max - min + 1)) + min;
            } else {
                let max = entry[1];
                count = 1 + Math.floor(Math.random() * max);
            }
            if (count > 64) count = 64; 
            allGeneralItems.push({ id: entry[0], Count: count });
        }
    }

    let lowTierRolls = (gScore >= 10) ? 3 : 1;
    let highTierRolls = Math.floor(gScore / 20);
    
    if (typeof TRUCK_REQUEST_TABLE !== 'undefined') rollTableToList(TRUCK_REQUEST_TABLE, lowTierRolls); 
    
    // 【核心修复】：战地回收车高评分不再抽取带机器的 MISSION_LOOT_TABLE，而是专用表
    if (highTierRolls > 0) {
        if (typeof TRUCK_MISSION_LOOT_TABLE !== 'undefined') rollTableToList(TRUCK_MISSION_LOOT_TABLE, highTierRolls * 2);
        if (typeof TRUCK_BONUS_MATERIAL_TABLE !== 'undefined') rollTableToList(TRUCK_BONUS_MATERIAL_TABLE, highTierRolls * 2);
    }

    let currentBarrelIndex = 0;
    for (let i = 0; i < allGeneralItems.length; i += 27) {
        let chunk = allGeneralItems.slice(i, i + 27);
        let nbtItems = chunk.map((item, index) => ({ id: item.id, Count: item.Count, Slot: index }));
        
        let targetY = by + currentBarrelIndex;
        if (targetY >= level.getMaxBuildHeight()) break; 

        let block = level.getBlock(bx, targetY, bz);
        block.set('minecraft:barrel');
        block.mergeEntityData({
            Items: nbtItems, 
            CustomName: `{"text":"[联合基地] 结算凭证 - 箱 ${currentBarrelIndex + 1}","color":"gold"}`
        });
        currentBarrelIndex++;
    }

    let premiumRolls = Math.floor(gScore / 200);
    if (premiumRolls > 0) {
        try {
            let diffStr = 'normal';
            if (player && player.persistentData && player.persistentData.difficultyLevel) {
                diffStr = player.persistentData.difficultyLevel;
            }

            let maxPremium = 27; 
            if (diffStr === 'expert') maxPremium = 54; 
            else if (diffStr === 'master') maxPremium = Infinity; 

            let actualPremiumRolls = premiumRolls;
            let excess = 0;

            if (premiumRolls > maxPremium) {
                excess = premiumRolls - maxPremium;
                actualPremiumRolls = maxPremium;
            }

            let premiumItems = [];
            // 【核心修复】：统一调用 PREMIUM_REWARD_TABLE
            if (typeof PREMIUM_REWARD_TABLE !== 'undefined') {
                for(let i = 0; i < actualPremiumRolls; i++) {
                    let entry = PREMIUM_REWARD_TABLE[Math.floor(Math.random() * PREMIUM_REWARD_TABLE.length)];
                    let count = 1;
                    if (entry.length >= 3) {
                        let min = entry[1]; let max = entry[2];
                        count = Math.floor(Math.random() * (max - min + 1)) + min;
                    } else {
                        count = entry[1] || 1;
                    }
                    if (count > 64) count = 64;
                    premiumItems.push({ id: entry[0], Count: count });
                }
            }

            let containerCount = actualPremiumRolls;
            while (containerCount > 0) {
                let pushCount = Math.min(64, containerCount);
                premiumItems.push({
                    id: 'superbwarfare:lucky_container',
                    Count: pushCount,
                    tag: { BlockEntityTag: { Icon: "superbwarfare:textures/gui/vehicle/type/civilian.png", Location: "superbwarfare:mobile_vehicles", id: "superbwarfare:lucky_container" } }
                });
                containerCount -= pushCount;
            }

            if (player) {
                player.tell(Text.of(`[嘉奖] 你的高额物资贡献引起了指挥部注意！已为你空投 ${actualPremiumRolls} 份特级战略物资与载具盲盒！`).color('light_purple'));
                if (excess > 0) {
                    let limitScore = maxPremium * 200;
                    player.tell(Text.red(`[权限警告] 您的权限不足以取得额外的 ${excess} 个特级奖励，您目前的奖励上限为 ${maxPremium}，即 ${limitScore} 分。请提高难度后再进行大宗提交。`));
                }
            }

            let pbx = bx + 1; 
            let currentPremiumBarrelIndex = 0;
            
            for (let i = 0; i < premiumItems.length; i += 27) {
                let chunk = premiumItems.slice(i, i + 27);
                let nbtItems = chunk.map((item, index) => {
                    let formattedItem = { id: item.id, Count: item.Count, Slot: index };
                    if (item.tag) formattedItem.tag = item.tag; 
                    return formattedItem;
                });
                
                let targetY = by + currentPremiumBarrelIndex;
                if (targetY >= level.getMaxBuildHeight()) break; 
                
                let block = level.getBlock(pbx, targetY, bz);
                block.set('minecraft:barrel');
                block.mergeEntityData({
                    Items: nbtItems,
                    CustomName: `{"text":"[联合基地] 特级供货员奖励 - 箱 ${currentPremiumBarrelIndex + 1}","color":"light_purple"}`
                });
                currentPremiumBarrelIndex++;
            }

        } catch (innerError) {
            console.error("[特级奖励生成错误] " + innerError);
            if (player) player.tell(Text.of(`[特级奖励生成错误] ${innerError}`).red());
        }
    }
    if (player) player.persistentData.lastMissionSuccess = true;
}

function spawnCrashBarrel(level, x, y, z, cargoItem, cargoCount) {
    let bx = Math.floor(x); let by = Math.floor(y); let bz = Math.floor(z);
    let block = level.getBlock(bx, by, bz);
    block.set('minecraft:barrel');
    let nbtItems = [{ id: cargoItem, Count: cargoCount, Slot: 13 }];
    block.mergeEntityData({ Items: nbtItems, CustomName: '{"text":"[坠毁货物] 必须回收","color":"red"}' });
    level.spawnParticles('minecraft:campfire_signal_smoke', false, bx + 0.5, by + 1, bz + 0.5, 0, 0.1, 0, 0.1, 20);
}

function spawnHostageRewardBarrel(level, x, y, z) {
    let block = level.getBlock(x, y, z);
    block.set('minecraft:barrel');
    
    let nbtItems = [];
    let bpCount = Math.floor(Math.random() * 5) + 1;
    nbtItems.push({
        id: 'superbwarfare:small_container', Count: bpCount, Slot: 11,
        tag: { BlockEntityTag: { LootTable: "superbwarfare:containers/blueprints", id: "superbwarfare:small_container" } }
    });

    let luckyTypes = [
        { loc: "superbwarfare:mobile_vehicles", icon: "superbwarfare:textures/gui/vehicle/type/civilian.png" },
        { loc: "superbwarfare:land_vehicles", icon: "superbwarfare:textures/gui/vehicle/type/land.png" },
        { loc: "superbwarfare:aircraft", icon: "superbwarfare:textures/gui/vehicle/type/aircraft.png" },
        { loc: "superbwarfare:controllable_turrets", icon: "superbwarfare:textures/gui/vehicle/type/defense.png" }
    ];
    let chosen = luckyTypes[Math.floor(Math.random() * luckyTypes.length)];
    nbtItems.push({
        id: 'superbwarfare:lucky_container', Count: 1, Slot: 15,
        tag: { BlockEntityTag: { Icon: chosen.icon, Location: chosen.loc, id: "superbwarfare:lucky_container" } }
    });
    
    block.mergeEntityData({ Items: nbtItems, CustomName: '{"text":"[绝密军备] 资产回收","color":"dark_purple"}' });
    level.spawnParticles('minecraft:glow', false, x + 0.5, y + 1, z + 0.5, 0, 0.1, 0, 0.1, 20);
}

function handleFugitiveCombat(player, fugitive) {
    if (player.server.tickCount % 30 == 0) { 
        if (player.distanceToSqr(fugitive) < 4096) { 
            let level = fugitive.level;
            for (let i = 0; i < 3; i++) {
                let arrow = level.createEntity('minecraft:arrow');
                arrow.setPosition(fugitive.x, fugitive.eyeY, fugitive.z);
                let targetX = player.x + (Math.random() - 0.5) * 2;
                let targetY = player.eyeY + (Math.random() - 0.5) * 1.5; 
                let targetZ = player.z + (Math.random() - 0.5) * 2;
                let dx = targetX - fugitive.x; let dy = targetY - fugitive.eyeY; let dz = targetZ - fugitive.z;
                let dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
                let speed = 3.2; 
                arrow.setMotion(dx / dist * speed, dy / dist * speed, dz / dist * speed);
                arrow.spawn();
            }
            level.playSound(null, fugitive.x, fugitive.y, fugitive.z, 'minecraft:entity.skeleton.shoot', 'hostile', 1.0, 1.0);
        }
    }
}

// ==========================================
//           3. 任务注册表
// ==========================================

const MISSION_REGISTRY = {
    'supply_truck': {
        minDifficulty: 1, 
        customRadius: { min: 64, max: 75 },
        onStart: (player, level, pos) => {
            let entity = level.createEntity('superbwarfare:truck');
            entity.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
            
            let typeCount = Math.floor(Math.random() * 4) + 3; 
            let requiredCompletions = Math.floor(Math.random() * 3) + 1; 
            requiredCompletions = Math.min(requiredCompletions, typeCount);

            let requests = []; let usedIndices = [];
            
            if (typeof SUPPLY_TRUCK_REQUESTS !== 'undefined') {
                for (let i = 0; i < typeCount; i++) {
                    let idx;
                    do { idx = Math.floor(Math.random() * SUPPLY_TRUCK_REQUESTS.length); } while (usedIndices.includes(idx));
                    usedIndices.push(idx);
                    let entry = SUPPLY_TRUCK_REQUESTS[idx];
                    let rawCount = Math.floor(Math.random() * (entry[2] - entry[1] + 1)) + entry[1];
                    let count = Math.max(1, rawCount); 
                    requests.push({ item: entry[0], count: count });
                }
            } else {
                requests.push({ item: 'minecraft:iron_ingot', count: 8 });
            }

            entity.setCustomName(Text.of(`[物资车] 需求 ${typeCount} 种物资`).gold());
            entity.setCustomNameVisible(true);
            markMissionEntity(entity, player, 'supply_truck');
            entity.persistentData.requestsJson = JSON.stringify(requests);
            entity.persistentData.requiredCompletions = requiredCompletions;
            entity.spawn();
            player.persistentData.activeTruckUUID = entity.uuid.toString();

            player.tell(Text.gold(`[紧急物资求援] 联合基地请求紧急物资补给，运输车已抵达坐标 `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
            player.tell(Text.gold(`请尽快筹措物资并保护运输车安全！本次任务要求提供 ${typeCount} 种物资中的任意 `).append(Text.red(`${requiredCompletions}`)).append(Text.gold(` 种（每项需满足全部数量）。`)));
            player.tell(Text.yellow(`📋 需求清单 (需挑 ${requiredCompletions} 项完成):`));
            requests.forEach(req => {
                let nameWithTag = getDisplayName(req.item);
                player.tell(Text.yellow(`   - `).append(nameWithTag).append(Text.yellow(` x${req.count}`)));
            });
        },
        onInteract: () => false, 
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 运输载具信号丢失。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) entity.discard();
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'eliminate_fugitive': {
        minDifficulty: 1, customRadius: { min: 48, max: 96 }, 
        onStart: (player, level, pos) => {
            let entity = level.createEntity('superbwarfare:senpai');
            entity.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
            entity.setItemSlot('head', 'minecraft:iron_helmet'); entity.setItemSlot('chest', 'minecraft:iron_chestplate');
            entity.setItemSlot('legs', 'minecraft:iron_leggings'); entity.setItemSlot('feet', 'minecraft:iron_boots');
            entity.setCustomName(Text.of("[通缉犯] 先辈").red()); entity.setCustomNameVisible(true);
            entity.mergeNbt({ Health: 50.0, Attributes: [{Name: "minecraft:generic.max_health", Base: 50.0}] });
            
            markMissionEntity(entity, player, 'eliminate_fugitive');
            entity.spawn();
            player.persistentData.activeFugitiveUUID = entity.uuid.toString();
            player.tell(Text.darkRed(`[紧急事件] 在基地附近发现武装逃犯！最后的已知坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 目标逃脱。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) entity.discard();
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'crash_retrieve': {
        minDifficulty: 1, customRadius: { min: 85, max: 110 },
        onStart: (player, level, posA) => {
            let cargoItem = 'minecraft:nether_star'; let cargoCount = 1;
            // 【核心修改】：现在使用 PREMIUM_REWARD_TABLE
            if (typeof PREMIUM_REWARD_TABLE !== 'undefined' && PREMIUM_REWARD_TABLE.length > 0) {
                 let entry = PREMIUM_REWARD_TABLE[Math.floor(Math.random() * PREMIUM_REWARD_TABLE.length)];
                 cargoItem = entry[0]; let min = entry[1]; let max = entry.length > 2 ? entry[2] : entry[1]; 
                 cargoCount = Math.floor(Math.random() * (max - min + 1)) + min;
            }

            let spawnY = Math.min(level.getMaxBuildHeight(), posA.y + 30); 
            let heli = level.createEntity('superbwarfare:ah_6');
            heli.setPosition(posA.x + 0.5, spawnY, posA.z + 0.5); heli.setMotion(0, -0.5, 0); 
            heli.setCustomName(Text.of("[失控] 运输直升机").red()); heli.setCustomNameVisible(true);
            markMissionEntity(heli, player, 'crash_retrieve'); heli.spawn();

            spawnCrashBarrel(level, posA.x, posA.y, posA.z, cargoItem, cargoCount);

            let sporeMobs = ['spore:stalker', 'spore:spitter', 'spore:slasher']; 
            let mobCount = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < mobCount; i++) {
                let mobId = sporeMobs[Math.floor(Math.random() * sporeMobs.length)];
                let mob = level.createEntity(mobId);
                if (mob) {
                    let offsetX = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 3);
                    let offsetZ = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 3);
                    mob.setPosition(posA.x + 0.5 + offsetX, posA.y + 1, posA.z + 0.5 + offsetZ); mob.spawn();
                }
            }

            let posB = findMissionSurface(level, posA.x, posA.z, 85, 112);
            if (!posB) posB = { x: posA.x + 85, y: posA.y, z: posA.z + 85 };

            let truck = level.createEntity('superbwarfare:truck');
            truck.setPosition(posB.x + 0.5, posB.y + 1, posB.z + 0.5); 
            truck.setCustomName(Text.of(`[撤离车] 等待货物`).gold()); truck.setCustomNameVisible(true);
            markMissionEntity(truck, player, 'supply_truck'); 
            truck.persistentData.requestsJson = JSON.stringify([{ item: cargoItem, count: cargoCount }]);
            truck.spawn();

            let villager = level.createEntity('minecraft:villager');
            villager.setPosition(posB.x + 0.5, posB.y + 1, posB.z + 0.5);
            villager.mergeNbt({ Silent: 1 }); 
            villager.setCustomName(Text.of("现场指挥官").yellow()); villager.setCustomNameVisible(true);
            villager.potionEffects.add('minecraft:slowness', 999999, 255, false, false); 
            villager.potionEffects.add('minecraft:resistance', 999999, 1, false, false); 
            markMissionEntity(villager, player, 'crash_retrieve'); villager.spawn();

            player.persistentData.activeTruckUUID = truck.uuid.toString();
            player.persistentData.activeHeliUUID = heli.uuid.toString();
            player.persistentData.activeVillagerUUID = villager.uuid.toString();
            player.persistentData.crashExplosionTimer = 15; 
            player.persistentData.crashTargetX = posA.x; player.persistentData.crashTargetY = posA.y; player.persistentData.crashTargetZ = posA.z;

            let nameWithTag = getDisplayName(cargoItem);
            player.tell(Text.gold(`[紧急任务] 运输直升机坠毁在基地附近！`));
            player.tell(Text.red(`    坠机点: `).append(Text.aqua(`[x:${Math.floor(posA.x)}, y:${Math.floor(posA.y)}, z:${Math.floor(posA.z)}]`)));
            player.tell(Text.green(`    撤离点: `).append(Text.aqua(`[x:${Math.floor(posB.x)}, y:${Math.floor(posB.y)}, z:${Math.floor(posB.z)}]`)));
            player.tell(Text.gold(`    📦 必须回收: `).append(nameWithTag.withStyle('light_purple')).append(Text.lightPurple(` x${cargoCount}`)));
            player.tell(Text.yellow(`   请回收货物并护送至撤离点！`));
        },
        onInteract: () => false, 
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 关键单位失去信号。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) entity.discard();
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'coalition_trade': {
        minDifficulty: 1, customRadius: { min: 64, max: 75 },
        onStart: (player, level, pos) => {
             let truck = level.createEntity('superbwarfare:truck');
             truck.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
             truck.setCustomName(Text.of("[联合基地] 战地回收车").gold()); truck.setCustomNameVisible(true);
             markMissionEntity(truck, player, 'coalition_trade'); truck.spawn();
             
             let villager = level.createEntity('minecraft:villager');
             villager.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
             villager.mergeNbt({ Silent: 1 }); 
             villager.setCustomName(Text.of("回收专员").yellow()); villager.setCustomNameVisible(true);
             villager.potionEffects.add('minecraft:slowness', 999999, 255, false, false); 
             villager.potionEffects.add('minecraft:resistance', 999999, 1, false, false); 
             markMissionEntity(villager, player, 'coalition_trade'); villager.spawn();

             player.persistentData.activeTruckUUID = truck.uuid.toString();
             player.persistentData.activeVillagerUUID = villager.uuid.toString();
             player.persistentData.tradeTimer = 6000;
             
             player.tell(Text.gold(`[不定项交易] 资源回收车抵达！坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
             player.tell(Text.gray(`   (该车辆回收生物样本、工厂材料、宝石及食物)`));
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            let truck = player.level.getEntity(player.persistentData.activeTruckUUID);
            let villager = player.level.getEntity(player.persistentData.activeVillagerUUID);
            if (truck && truck.isAlive()) truck.discard();
            if (villager && villager.isAlive()) villager.discard();
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'eliminate_wendigo': {
        minDifficulty: 2, customRadius: { min: 85, max: 105 },
        onStart: (player, level, pos) => {
            let entity = level.createEntity('spore:wendigo');
            entity.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
            entity.setCustomName(Text.of("[超进化体] 温迪戈").darkRed().bold()); entity.setCustomNameVisible(true);
            entity.mergeNbt({ Health: 150.0, Attributes: [{Name: "minecraft:generic.max_health", Base: 150.0}] });
            
            markMissionEntity(entity, player, 'eliminate_wendigo'); entity.spawn();
            player.persistentData.activeFugitiveUUID = entity.uuid.toString();
            
            try {
                let tumor = level.createEntity('spore:tumor');
                if (tumor) { 
                    tumor.setPosition(pos.x + 2.5, pos.y + 1, pos.z + 0.5); 
                    markMissionEntity(tumor, player, 'scenery_tumor'); 
                    tumor.spawn(); 
                } 
            } catch (e) { console.error("生成肉囊失败: " + e); }
            
            player.tell(Text.darkRed(`[致命威胁] 警告！在附近发现超进化体感染生物！`));
            player.tell(Text.red(`   坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
            player.tell(Text.yellow(`   指挥部命令：在它造成更大破坏前立刻将其歼灭！`));
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 超进化体已失去踪迹，区域威胁等级上升。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) entity.discard();
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'eliminate_vigil': {
        minDifficulty: 2, customRadius: { min: 64, max: 96 },
        onStart: (player, level, pos) => {
            let sx = (pos.x + 0.5).toFixed(2); let sy = Math.floor(pos.y + 1); let sz = (pos.z + 0.5).toFixed(2);
            let dim = level.dimension; 
            let tempTag = "vigil_temp_" + player.uuid.toString().substring(0, 8);
            player.server.runCommandSilent(`execute in ${dim} positioned ${sx} ${sy} ${sz} run summon spore:vigil ~ ~ ~ {Tags:["${tempTag}"]}`);
            
            let spawnGuard = (id, dx, dz) => {
                let mx = (pos.x + 0.5 + dx).toFixed(2); let mz = (pos.z + 0.5 + dz).toFixed(2);
                player.server.runCommandSilent(`execute in ${dim} positioned ${mx} ${sy} ${mz} run summon ${id} ~ ~ ~`);
            };
            
            spawnGuard('spore:umarmed', 2, 2); spawnGuard('spore:usurper', -2, 2); spawnGuard('spore:usurper', 2, -2); spawnGuard('spore:delusioner', -2, -2); 

            player.server.scheduleInTicks(1, event => {
                let AABB = Java.loadClass('net.minecraft.world.phys.AABB');
                let box = new AABB(pos.x - 10, pos.y - 10, pos.z - 10, pos.x + 10, pos.y + 10, pos.z + 10);
                level.getEntitiesWithin(box).forEach(ent => {
                    if (ent.tags && ent.tags.contains(tempTag)) {
                        ent.setCustomName(Text.of("[高危目标] 观测体").darkRed().bold()); ent.setCustomNameVisible(true);
                        markMissionEntity(ent, player, 'eliminate_vigil');
                        player.persistentData.activeFugitiveUUID = ent.uuid.toString();
                        ent.removeTag(tempTag);
                    }
                });
            });
            player.tell(Text.darkRed(`[紧急情报] 一个袭扰联合基地多月的观测体出现在了你附近！`));
            player.tell(Text.red(`   坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
            player.tell(Text.yellow(`   战报：它受到伤害后会钻地逃窜，务必在其逃走前将其消灭！`));
        },
        onInteract: () => false,
        onFail: (player, entity) => { if (entity && entity.isAlive()) entity.discard(); }
    },
    'protect_hostage': {
        minDifficulty: 2, customRadius: { min: 48, max: 96 }, 
        onStart: (player, level, pos) => {
            let villager = level.createEntity('minecraft:villager');
            villager.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
            villager.setCustomName(Text.of("[高价值目标] 被困人质").yellow()); villager.setCustomNameVisible(true);
            villager.potionEffects.add('minecraft:resistance', 1800, 5, false, false);
            villager.potionEffects.add('minecraft:slowness', 999999, 255, false, false);
            
            markMissionEntity(villager, player, 'protect_hostage'); villager.spawn();
            player.persistentData.activeVillagerUUID = villager.uuid.toString();
            
            let spawnEnemy = (id, count) => {
                for(let i=0; i<count; i++) {
                    let dirX = Math.random() < 0.5 ? -1 : 1; let dirZ = Math.random() < 0.5 ? -1 : 1;
                    let dx = dirX * (32 + Math.random() * 16); let dz = dirZ * (32 + Math.random() * 16);
                    let sx = (pos.x + dx).toFixed(2); let sy = Math.floor(pos.y + 1); let sz = (pos.z + dz).toFixed(2);
                    player.server.runCommandSilent(`summon ${id} ${sx} ${sy} ${sz}`);
                    player.server.runCommandSilent(`execute positioned ${sx} ${sy} ${sz} run effect give @e[type=${id},distance=..3] minecraft:fire_resistance 120 0 true`);
                }
            };
            
            spawnEnemy('immersiveengineering:commando', 4); spawnEnemy('immersiveengineering:bulwark', 2); spawnEnemy('immersiveengineering:fusilier', 8);
            
            player.tell(Text.darkRed(`[绝密行动] 发现被叛军主力包围的携带有我方蓝图的技术人员！`));
            player.tell(Text.red(`   坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
            player.tell(Text.yellow(`   指挥部：已通过轨道空投为人质提供了一层硬化护盾 (90秒)。请立刻前往构筑防线，并在护盾失效后死守阵地！坚持5分钟！`));
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 人质阵亡。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) entity.discard();
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'corpse_retrieve': {
        minDifficulty: 2, 
        customRadius: { min: 85, max: 110 },
        onStart: (player, level, posA) => {
            // 【核心修改】：现在使用 PREMIUM_REWARD_TABLE
            let targetEntry = PREMIUM_REWARD_TABLE[Math.floor(Math.random() * PREMIUM_REWARD_TABLE.length)];
            let targetItem = targetEntry[0];
            let targetCount = 1; 

            let corpse = level.createEntity('corpse:corpse');
            corpse.setPosition(posA.x + 0.5, posA.y + 1, posA.z + 0.5);
            corpse.mergeNbt({ CustomName: '{"text":"[失联干员躯壳]","color":"dark_red"}', CorpseName: "Unknown_Soldier" });
            markMissionEntity(corpse, player, 'corpse_scenery'); 
            corpse.spawn();

            let nuclea = level.createEntity('spore:nuclea');
            nuclea.setPosition(posA.x + 1, posA.y + 1, posA.z + 1);
            nuclea.setCustomName(Text.of("[高危个体] 被感染的干员").red().bold()); 
            nuclea.setCustomNameVisible(true);
            
            nuclea.setItemSlot('head', Item.of('minecraft:iron_helmet').enchant('minecraft:protection', 5));
            nuclea.setItemSlot('chest', Item.of('minecraft:iron_chestplate').enchant('minecraft:protection', 5));
            nuclea.setItemSlot('legs', Item.of('minecraft:iron_leggings').enchant('minecraft:protection', 5));
            nuclea.setItemSlot('feet', Item.of('minecraft:iron_boots').enchant('minecraft:protection', 5));
            
            nuclea.setItemSlot('mainhand', Item.of('mekanismtools:steel_paxel', '{Damage:0}').enchant('minecraft:sharpness', 6).enchant('minecraft:knockback', 4));
            nuclea.setItemSlot('offhand', Item.of('minecraft:bow').enchant('minecraft:power', 6).enchant('minecraft:flame', 1).enchant('minecraft:infinity', 1).enchant('minecraft:punch', 4));

            nuclea.potionEffects.add('minecraft:glowing', 999999, 0, false, false);
            nuclea.mergeNbt({ Attributes: [{Name: "minecraft:generic.max_health", Base: 150.0}], Health: 150.0 });
            
            markMissionEntity(nuclea, player, 'corpse_retrieve_target'); 
            nuclea.persistentData.putString('rewardItem', targetItem);
            nuclea.persistentData.putInt('rewardCount', targetCount);
            nuclea.spawn();

            player.persistentData.putString('corpseTargetItem', targetItem);
            player.persistentData.putInt('corpseTargetCount', targetCount);

            let spawnMob = (id, count) => {
                for(let i = 0; i < count; i++) {
                    let m = level.createEntity(id);
                    if(m) {
                        m.setPosition(posA.x + Math.random() * 4 - 2, posA.y + 1, posA.z + Math.random() * 4 - 2);
                        m.spawn();
                    }
                }
            };
            spawnMob('spore:gargoyle', 2);
            spawnMob('spore:protector', 1);

            let posB = findMissionSurface(level, posA.x, posA.z, 85, 112);
            if (!posB) posB = { x: posA.x + 85, y: posA.y, z: posA.z + 85 };

            let truck = level.createEntity('superbwarfare:truck');
            truck.setPosition(posB.x + 0.5, posB.y + 1, posB.z + 0.5); 
            truck.setCustomName(Text.of(`[撤离车] 等待战术物资`).gold()); truck.setCustomNameVisible(true);
            markMissionEntity(truck, player, 'supply_truck'); 
            truck.persistentData.requestsJson = JSON.stringify([{ item: targetItem, count: targetCount }]);
            truck.spawn();

            let villager = level.createEntity('minecraft:villager');
            villager.setPosition(posB.x + 0.5, posB.y + 1, posB.z + 0.5);
            villager.mergeNbt({ Silent: 1 }); 
            villager.setCustomName(Text.of("战地指挥官").yellow()); villager.setCustomNameVisible(true);
            villager.potionEffects.add('minecraft:slowness', 999999, 255, false, false); 
            markMissionEntity(villager, player, 'corpse_retrieve'); villager.spawn();

            player.persistentData.activeTruckUUID = truck.uuid.toString();
            player.persistentData.activeVillagerUUID = villager.uuid.toString();
            
            let nameWithTag = getDisplayName(targetItem);
            player.tell(Text.gold(`[联合基地指令] 侦测到失联干员最后出现的坐标，信号显示已被高能真菌生物包围！`));
            player.tell(Text.red(`    目标地点: `).append(Text.aqua(`[x:${Math.floor(posA.x)}, y:${Math.floor(posA.y)}, z:${Math.floor(posA.z)}]`)));
            player.tell(Text.green(`    撤离点: `).append(Text.aqua(`[x:${Math.floor(posB.x)}, y:${Math.floor(posB.y)}, z:${Math.floor(posB.z)}]`)));
            player.tell(Text.gold(`    📦 必须找回: `).append(nameWithTag.withStyle('light_purple')).append(Text.lightPurple(` x${targetCount}`)));
            player.tell(Text.yellow(`   消灭“被感染的干员”以夺回物资，并将其护送至撤离点！`));
        },
        onInteract: () => false, 
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 关键单位失去信号。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'eliminate_delusioner': {
        minDifficulty: 1, customRadius: { min: 48, max: 96 }, 
        onStart: (player, level, pos) => {
            let entity = level.createEntity('spore:delusioner');
            entity.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
            entity.setCustomName(Text.of("[致幻源头] 妄念魔").darkPurple().bold()); entity.setCustomNameVisible(true);
            entity.mergeNbt({PersistenceRequired: 1});
            
            markMissionEntity(entity, player, 'eliminate_delusioner'); entity.spawn();
            player.persistentData.activeFugitiveUUID = entity.uuid.toString();
            
            player.tell(Text.darkPurple(`[危险警报] 检测到真菌类器官体出现在附近！`));
            player.tell(Text.red(`   坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
            player.tell(Text.yellow(`   战报：检测到致幻剂成分，请注意敌方投射的幻象并使用药品抑制不良反应。`));
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 妄念魔信号已丢失。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) entity.discard();
            player.persistentData.lastMissionSuccess = false;
        }
    },
'execute_calamity': {
        minDifficulty: 3, customRadius: { min: 96, max: 112 },
        onStart: (player, level, pos) => {
            let bosses = ['spore:sieger', 'spore:gazenbreacher', 'spore:howitzer', 'spore:hohlfresser', 'spore:kraken', 'spore:stahl', 'spore:leviathan'];
            let bossId = bosses[Math.floor(Math.random() * bosses.length)];
            let entity = level.createEntity(bossId);
            
            entity.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
            entity.setCustomName(Text.of("[末日审判] 被重创的灾厄生物").darkPurple().bold()); entity.setCustomNameVisible(true);
            entity.mergeNbt({PersistenceRequired: 1});
            
            markMissionEntity(entity, player, 'execute_calamity'); entity.spawn();
            
            player.server.scheduleInTicks(1, event => {
                let e = level.getEntity(entity.uuid);
                if (e && e.isAlive()) { 
                    let maxHp = e.getMaxHealth(); 
                    e.setHealth(maxHp * 0.35); 
                }
            });
            player.persistentData.activeFugitiveUUID = entity.uuid.toString();
            
            player.tell(Text.darkPurple(`[最高指令] 兑现联合基地的审判！`));
            player.tell(Text.red(`   坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
            player.tell(Text.yellow(`   战报：一名被重创的灾厄生物出现在了你附近。务必在 10 分钟内将其彻底抹杀！否则其将逃离侦测范围！`));
            player.tell(Text.yellow(`   联合基地许诺为击杀灾厄生物的士兵双倍的奖赏！`));
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 灾厄生物脱离掌控，区域污染急剧恶化。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) entity.discard();
            player.persistentData.lastMissionSuccess = false;
        }
    }
};

// ==========================================
//           4. 核心逻辑
// ==========================================

function checkTruckAndProcess(player, truckEntity) {
    let requests = [];
    if (truckEntity.persistentData.requestsJson) {
        try { requests = JSON.parse(truckEntity.persistentData.requestsJson); } catch (e) { return; }
    } else if (truckEntity.persistentData.requests) {
        requests = truckEntity.persistentData.requests;
    }

    if (!requests || requests.length === 0) return;

    let nbt = truckEntity.nbt;
    if (!nbt || (!nbt.contains("Items") && !nbt.contains("Inventory"))) return;
    
    let inventoryList = [];
    if (nbt) {
        if (nbt.contains("Items")) inventoryList = nbt.get("Items");
        else if (nbt.contains("Inventory")) inventoryList = nbt.get("Inventory");
    }
    
    let requiredCompletions = truckEntity.persistentData.requiredCompletions || requests.length;
    let satisfiedCount = 0;

    requests.forEach(req => {
        let reqItem = req.item; let reqTotal = req.count; let currentFound = 0;
        inventoryList.forEach(tag => { if (tag.getString("id") == reqItem) currentFound += tag.getInt("Count"); });
        if (currentFound >= reqTotal) satisfiedCount++;
    });

    let allSatisfied = satisfiedCount >= requiredCompletions; 
    let statusMsg = Text.of(`§e[进度: ${satisfiedCount}/${requiredCompletions}项] `);

    requests.forEach((req, index) => {
        let reqItem = req.item; let reqTotal = req.count; let currentFound = 0;
        inventoryList.forEach(tag => { if (tag.getString("id") == reqItem) currentFound += tag.getInt("Count"); });

        let nameWithTag = getDisplayName(reqItem);
        let color = currentFound >= reqTotal ? "§a" : "§c";
        statusMsg.append(nameWithTag).append(Text.of(`: ${color}${currentFound}§7/§e${reqTotal} `));
        if (index < requests.length - 1) statusMsg.append(Text.of(" | "));
    });

    if (allSatisfied) {
        player.level.playSound(null, truckEntity.blockX, truckEntity.blockY, truckEntity.blockZ, 'minecraft:entity.player.levelup', 'master', 1.0, 1.0);
        player.level.playSound(null, truckEntity.blockX, truckEntity.blockY, truckEntity.blockZ, 'minecraft:entity.minecart.riding', 'master', 1.0, 0.5);
        
        spawnMissionRewardBox(player.level, truckEntity.blockX, truckEntity.blockY, truckEntity.blockZ, player);
        truckEntity.discard();
        
        if (player.persistentData.activeHeliUUID) { let heli = player.level.getEntity(player.persistentData.activeHeliUUID); if (heli && heli.isAlive()) heli.discard(); }
        if (player.persistentData.activeVillagerUUID) { let villager = player.level.getEntity(player.persistentData.activeVillagerUUID); if (villager && villager.isAlive()) villager.discard(); }

        player.persistentData.missionCheckTimer = MISSION_CONFIG.checkInterval;
        player.persistentData.remove('activeMissionId'); player.persistentData.remove('activeTruckUUID');
        player.persistentData.remove('activeHeliUUID'); player.persistentData.remove('activeVillagerUUID');
        player.persistentData.remove('missionTimer');
    } else {
        if (player.distanceToSqr(truckEntity) < 100) player.statusMessage = statusMsg;
    }
}

EntityEvents.spawned(event => {
    let e = event.entity;
    if (e.persistentData && e.persistentData.isMissionEntity) {
        let expireTime = e.persistentData.expireTime;
        if (!expireTime || Date.now() > expireTime) {
            event.server.scheduleInTicks(1, () => { if (e && e.isAlive()) e.discard(); });
        }
    }
});

ServerEvents.tick(event => {
    if (event.server.tickCount % 200 === 0) {
        let now = Date.now();
        let overworld = event.server.getLevel('minecraft:overworld');
        if (overworld) {
            overworld.getEntities().forEach(e => {
                if (e.persistentData && e.persistentData.isMissionEntity) {
                    let expireTime = e.persistentData.expireTime;
                    if (!expireTime || now > expireTime) e.discard();
                }
            });
        }
    }

    if (event.server.tickCount % 20 != 0) return;

    event.server.players.forEach(player => {
        if (player.level.dimension != 'minecraft:overworld') return;
        let data = player.persistentData;
        // 【新增】判断玩家是否处于袭击或终局之战的暂停状态
        let isDailyJobPaused = data.dailyJobPaused || event.server.persistentData.globalDailyJobPaused;
        if (typeof data.missionCheckTimer !== 'number' || isNaN(data.missionCheckTimer)) data.missionCheckTimer = MISSION_CONFIG.checkInterval;
        if (typeof data.missionTimer !== 'number' || isNaN(data.missionTimer)) data.missionTimer = 0;

        if ((data.activeMissionId == 'supply_truck' || data.activeMissionId == 'crash_retrieve' || data.activeMissionId == 'corpse_retrieve') && data.activeTruckUUID) {
            let truck = player.level.getEntity(data.activeTruckUUID);
            let failed = false;
            
            if (!truck || !truck.isAlive()) failed = true;
            
            if (data.activeMissionId == 'crash_retrieve') {
                let heli = player.level.getEntity(data.activeHeliUUID);
                let villager = player.level.getEntity(data.activeVillagerUUID);
                if (!heli || !heli.isAlive() || !villager || !villager.isAlive()) failed = true;
            }
            
            if (data.activeMissionId == 'corpse_retrieve') {
                let villager = player.level.getEntity(data.activeVillagerUUID);
                if (!villager || !villager.isAlive()) failed = true;
            }
            
            if (failed) {
                player.tell(Text.red("[系统] 任务单位信号丢失。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
                if (truck && truck.isAlive()) truck.discard();
                player.persistentData.lastMissionSuccess = false;
                data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                data.remove('activeMissionId'); data.remove('activeTruckUUID'); data.remove('activeHeliUUID'); data.remove('activeVillagerUUID'); data.missionTimer = 0;
                return;
            }
            checkTruckAndProcess(player, truck);
        }

        if (data.activeMissionId === 'coalition_trade') {
            let truck = player.level.getEntity(data.activeTruckUUID);
            let villager = player.level.getEntity(data.activeVillagerUUID);
            if (!truck || !truck.isAlive() || !villager || !villager.isAlive()) {
                player.tell(Text.red("[系统] 护送目标已确认死亡，任务失败。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
                if (truck && truck.isAlive()) truck.discard();
                if (villager && villager.isAlive()) villager.discard();
                player.persistentData.lastMissionSuccess = false;
                data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                data.activeMissionId = ''; data.activeTruckUUID = ''; data.activeVillagerUUID = ''; data.tradeTimer = 0;
                return;
            }
            
            if (typeof data.tradeTimer !== 'number' || isNaN(data.tradeTimer)) data.tradeTimer = 6000;
            // 【修正点】：增加 !isDailyJobPaused 拦截，在袭击/终局期间冻结物资车的独立撤离倒计时
            if (data.tradeTimer > 0 && !isDailyJobPaused) {
                data.tradeTimer -= 20;
                if (data.tradeTimer % 600 == 0) player.statusMessage = Text.of(`交易车撤离倒计时: ${Math.ceil(data.tradeTimer / 20)}秒`).gold();
                
                if (data.tradeTimer <= 0) {
                    let result = calculateTradeValue(truck, event.server);
                    let tx = truck.blockX; let ty = truck.blockY; let tz = truck.blockZ;
                    
                    truck.discard(); villager.discard();
                    data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                    data.activeMissionId = ''; data.activeTruckUUID = ''; data.activeVillagerUUID = ''; data.tradeTimer = 0;

                    if (result.totalScore > 0) {
                        player.tell(Text.green(`[任务完成] 交易车成功撤离！`));
                        try {
                            settleTradeAndSpawnBox(player.level, tx, ty, tz, player, result);
                            updateMarketMultipliers(event.server, result.counts);
                            player.tell(Text.yellow(`📊 联合基地大宗物资价格已产生最新波动，请通过终端查看。`));
                        } catch(e) {
                            console.error("[任务结算错误] " + e);
                            player.tell(Text.red("[系统警告] 你提交的物资量过于庞大导致底层结算崩溃！"));
                            player.persistentData.lastMissionSuccess = true; 
                        }
                    } else {
                        player.tell(Text.yellow("[任务结束] 车辆空载撤离。"));
                        player.persistentData.lastMissionSuccess = true;
                    }
                }
            }
        }

        if (data.activeMissionId === 'eliminate_fugitive' && data.activeFugitiveUUID) {
            let fugitive = player.level.getEntity(data.activeFugitiveUUID);
            if (fugitive && fugitive.isAlive()) handleFugitiveCombat(player, fugitive);
        }

        if (data.activeMissionId === 'eliminate_vigil' && data.activeFugitiveUUID) {
            let vigil = player.level.getEntity(data.activeFugitiveUUID);
            if (!vigil || !vigil.isAlive()) {
                player.tell(Text.red("[任务失败] 观测体生命信号消失。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
                player.persistentData.lastMissionSuccess = false;
                data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                data.remove('activeMissionId'); data.remove('activeFugitiveUUID'); data.missionTimer = 0;
                return; 
            }
        }

        if (data.activeMissionId === 'protect_hostage') {
            let villager = player.level.getEntity(data.activeVillagerUUID);
            if (!villager || !villager.isAlive()) {
                player.tell(Text.red("[系统] 人质生命体征消失，任务失败。联合基地会拒绝你的每日物资请求。"));
                if (villager && villager.isAlive()) villager.discard();
                player.persistentData.lastMissionSuccess = false;
                data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                data.remove('activeMissionId'); data.remove('activeVillagerUUID'); data.missionTimer = 0;
                return;
            }
            let timeLeft = 6000 - data.missionTimer;
            if (timeLeft > 0) {
                if (timeLeft % 600 === 0) player.statusMessage = Text.of(`救援直升机抵达倒计时: ${Math.ceil(timeLeft / 20)}秒`).gold();
            } else {
                player.tell(Text.green(`[任务完成] 救援直升机已抵达！人质成功撤离！`));
                spawnMissionRewardBox(player.level, villager.blockX, villager.blockY, villager.blockZ, player);
                spawnHostageRewardBarrel(player.level, villager.blockX, villager.blockY + 1, villager.blockZ);
                villager.discard();
                data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                data.remove('activeMissionId'); data.remove('activeVillagerUUID'); data.missionTimer = 0;
                player.persistentData.lastMissionSuccess = true;
                return; 
            }
        }
        
        if (data.activeMissionId) {
            if (!isDailyJobPaused) { // 【修改】仅在非暂停状态下增加时间
                data.missionTimer += 20;
            }
            if (data.missionTimer >= MISSION_CONFIG.duration && data.activeMissionId !== 'coalition_trade') {
                player.tell(Text.red("[系统] 任务响应超时。"));
                if (data.activeTruckUUID) { let e = player.level.getEntity(data.activeTruckUUID); if(e && e.isAlive()) e.discard(); }
                if (data.activeFugitiveUUID) { let e = player.level.getEntity(data.activeFugitiveUUID); if(e && e.isAlive()) e.discard(); }
                if (data.activeHeliUUID) { let e = player.level.getEntity(data.activeHeliUUID); if(e && e.isAlive()) e.discard(); }
                if (data.activeVillagerUUID) { let e = player.level.getEntity(data.activeVillagerUUID); if(e && e.isAlive()) e.discard(); }
                player.persistentData.lastMissionSuccess = false;
                data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                data.remove('activeMissionId'); data.remove('activeTruckUUID'); data.remove('activeFugitiveUUID'); data.remove('activeHeliUUID'); data.remove('activeVillagerUUID'); data.missionTimer = 0;
            }
            return;
        }

        if (data.dailyJobEnabled !== 0) {
            if (!isDailyJobPaused) { // 【修改】仅在非暂停状态下扣除触发冷却
                data.missionCheckTimer--;
                if (data.missionCheckTimer <= 0) {
                    data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                    if (Math.random() < MISSION_CONFIG.triggerChance || data.forceNextMission) {
                        if (data.hasSettlement) {
                            let settlement = { x: data.settlementX, y: data.settlementY, z: data.settlementZ };
                            triggerMission(player, settlement);
                        }
                    }
                }
            }
        }
    });
});

// 替换原有的 triggerMission 函数
function triggerMission(player, settlement) {
    if (player.level.dimension.toString() !== 'minecraft:overworld') {
        player.tell(Text.darkPurple("你并不处于现实维度... 联合基地无法为你指派任务。").italic());
        return; 
    }
    
    let key = '';
    if (player.persistentData.forceNextMission) {
        key = player.persistentData.forceNextMission;
        player.persistentData.remove('forceNextMission');
    } else {
        let diffStr = player.persistentData.difficultyLevel || 'normal';
        let currentDiffLevel = 1; 
        if (diffStr === 'expert') currentDiffLevel = 2;
        if (diffStr === 'master') currentDiffLevel = 3;

        let availableKeys = Object.keys(MISSION_REGISTRY).filter(k => {
            let reqDiff = MISSION_REGISTRY[k].minDifficulty || 1; 
            return currentDiffLevel >= reqDiff; 
        });
        key = availableKeys[Math.floor(Math.random() * availableKeys.length)];
    }

    let missionConfig = MISSION_REGISTRY[key];
    let minR = missionConfig.customRadius ? missionConfig.customRadius.min : MISSION_CONFIG.minRadius;
    let maxR = missionConfig.customRadius ? missionConfig.customRadius.max : MISSION_CONFIG.maxRadius;

    let pos = findMissionSurface(player.level, settlement.x, settlement.z, minR, maxR);
    
    // ==========================================
    // 新增：当 20 次寻路均未找到合法坐标时的处理
    // ==========================================
    if (!pos) {
        player.tell(Text.red("20次搜索内没有找到合法固态地面，任务目标丢失，任务失败"));
        player.tell(Text.red("请改善定居点附近地形状况后重试"));
        player.persistentData.lastMissionSuccess = false; // 记录失败惩罚
        return; 
    }
    
    if (missionConfig) {
        try {
            missionConfig.onStart(player, player.level, pos);
            player.persistentData.activeMissionId = key;
            player.persistentData.missionTimer = 0;
        } catch (err) { player.tell(Text.red("任务启动失败: " + err)); }
    }
}

// ==========================================
//           5. 事件监听器与命令
// ==========================================

ItemEvents.entityInteracted(event => {
    let { player, target } = event;
    if (player.mainHandItem.id == 'minecraft:stick' && target.persistentData.isMissionEntity) {
        let nbt = target.nbt;
        let keys = nbt ? nbt.getAllKeys() : "null";
        player.tell(Text.gray(`[调试] NBT Keys: ${keys}`));
        event.cancel();
    }
});

EntityEvents.death(event => {
    let entity = event.entity;
    
    if (entity.persistentData && entity.persistentData.isMissionEntity) {
        let ownerUUID = entity.persistentData.ownerUUID;
        let type = entity.persistentData.missionType;
        let player = event.level.players.find(p => p.uuid.toString() == ownerUUID);
        if (!player && event.server) player = event.server.players.find(p => p.uuid.toString() == ownerUUID);

        if (type === 'corpse_retrieve_target') {
            let itemA = entity.persistentData.rewardItem;
            let countA = entity.persistentData.rewardCount;
            
            let bx = Math.floor(entity.x); 
            let by = Math.floor(entity.y); 
            let bz = Math.floor(entity.z);
            let dim = entity.level.dimension;
            
            let block = entity.level.getBlock(bx, by, bz);
            block.set('minecraft:barrel');
            
            event.server.scheduleInTicks(1, () => {
                let nbtArray = [];
                nbtArray.push(`{Slot:13b, id:"${itemA}", Count:${countA}b}`);
                
                let randomCount = Math.floor(Math.random() * 6) + 3;
                let slots = [0,1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23,24,25,26]; 
                for(let i = 0; i < randomCount; i++) {
                    if (typeof TRUCK_REQUEST_TABLE !== 'undefined') {
                        let rEntry = TRUCK_REQUEST_TABLE[Math.floor(Math.random() * TRUCK_REQUEST_TABLE.length)];
                        let rId = rEntry[0];
                        let rMax = typeof rEntry[1] === 'number' ? rEntry[1] : 1;
                        let rCount = 1 + Math.floor(Math.random() * Math.min(64, rMax));
                        let sIdx = Math.floor(Math.random() * slots.length);
                        nbtArray.push(`{Slot:${slots.splice(sIdx, 1)[0]}b, id:"${rId}", Count:${rCount}b}`);
                    }
                }
                
                let itemsString = `[${nbtArray.join(',')}]`;
                event.server.runCommandSilent(`execute in ${dim} run data merge block ${bx} ${by} ${bz} {CustomName:'{"text":"[战术补给] 遗留物资","color":"gold"}', Items:${itemsString}}`);
                
                event.server.runCommandSilent(`execute in ${dim} run particle minecraft:totem_of_undying ${bx+0.5} ${by+1.5} ${bz+0.5} 0.5 0.5 0.5 0.1 50`);
                event.server.runCommandSilent(`execute in ${dim} run playsound minecraft:entity.player.levelup block @a ${bx} ${by} ${bz} 1 1`);
            });
            
            if(player) {
                player.tell(Text.green("✔ 成功击杀被感染的干员！遗留的物资木桶已掉落在地面，请即刻回收并前往撤离点！"));
            }
        }

        if (player) {
            if (type === 'eliminate_fugitive' || type === 'eliminate_wendigo' || type === 'execute_calamity'|| type === 'eliminate_vigil'|| type === 'eliminate_delusioner') {
                if (type === 'execute_calamity') {
                    // 【核心修复】：将第二个箱子的 null 替换为了 player
                    spawnMissionRewardBox(player.level, entity.blockX, entity.blockY, entity.blockZ, player);
                    spawnMissionRewardBox(player.level, entity.blockX + 1, entity.blockY, entity.blockZ, player); 
                    spawnHostageRewardBarrel(player.level, entity.blockX, entity.blockY + 1, entity.blockZ);
                } else {
                    spawnMissionRewardBox(player.level, entity.blockX, entity.blockY, entity.blockZ, player);
                }
                player.persistentData.missionCheckTimer = MISSION_CONFIG.checkInterval;
                player.persistentData.remove('activeMissionId'); player.persistentData.remove('activeFugitiveUUID');
                player.persistentData.lastMissionSuccess = true;
            }
        }
    }
});

ServerEvents.commandRegistry(event => {
    const { commands } = event;
    const EntityArgument = Java.loadClass('net.minecraft.commands.arguments.EntityArgument');
    
    const runMissionFor = (src, p, isForce) => {
        try {
            let data = p.persistentData;
            if (data.activeMissionId && !isForce) { src.sendFailure(Text.red(`⚠ 任务正在进行中！请先使用 '/dailyjob force'。`)); return; }

            if (isForce) {
                src.sendSuccess(Text.yellow("⚠ 正在强制清理..."), true);
                if (data.activeTruckUUID) { let e = p.level.getEntity(data.activeTruckUUID); if(e && e.isAlive()) e.discard(); }
                if (data.activeFugitiveUUID) { let e = p.level.getEntity(data.activeFugitiveUUID); if(e && e.isAlive()) e.discard(); }
                if (data.activeHeliUUID) { let e = p.level.getEntity(data.activeHeliUUID); if(e && e.isAlive()) e.discard(); }
                if (data.activeVillagerUUID) { let e = p.level.getEntity(data.activeVillagerUUID); if(e && e.isAlive()) e.discard(); }
            }

            data.remove('activeMissionId'); data.remove('activeTruckUUID'); data.remove('activeFugitiveUUID');
            data.remove('activeHeliUUID'); data.remove('activeVillagerUUID'); data.remove('tradeTimer');
            data.missionTimer = 0; data.missionCheckTimer = MISSION_CONFIG.checkInterval; 
            
            if (!data.hasSettlement) {
                src.sendSuccess(Text.yellow(`警告: 无定居点，使用当前位置。`), true);
                triggerMission(p, { x: p.x, z: p.z });
            } else {
                src.sendSuccess(Text.green(`正在触发任务...`), true);
                triggerMission(p, { x: data.settlementX, z: data.settlementZ });
            }
        } catch (err) { src.sendFailure(Text.red("出错: " + err)); }
    };

    event.register(
        commands.literal('dailyjob')
            .requires(src => src.hasPermission(2))
            .executes(ctx => { runMissionFor(ctx.source, ctx.source.getPlayerOrException(), false); return 1; })
            .then(commands.literal('force').executes(ctx => { runMissionFor(ctx.source, ctx.source.getPlayerOrException(), true); return 1; }))
            .then(commands.argument('targetArg', EntityArgument.player()).executes(ctx => { runMissionFor(ctx.source, EntityArgument.getPlayer(ctx, 'targetArg'), true); return 1; }))
    );
});

ItemEvents.rightClicked('kubejs:dailyjob_toggle_token', event => {
    let player = event.player; let data = player.persistentData;
    if (data.dailyJobEnabled === undefined) data.dailyJobEnabled = 1;

    if (data.dailyJobEnabled === 1) {
        data.dailyJobEnabled = 0;
        player.tell(Text.yellow("每日任务系统已停用，联合基地等你回来"));
        data.lastMissionSuccess = false;

        if (data.activeMissionId) {
            if (data.activeTruckUUID) { let e = player.level.getEntity(data.activeTruckUUID); if(e && e.isAlive()) e.discard(); }
            if (data.activeFugitiveUUID) { let e = player.level.getEntity(data.activeFugitiveUUID); if(e && e.isAlive()) e.discard(); }
            if (data.activeHeliUUID) { let e = player.level.getEntity(data.activeHeliUUID); if(e && e.isAlive()) e.discard(); }
            if (data.activeVillagerUUID) { let e = player.level.getEntity(data.activeVillagerUUID); if(e && e.isAlive()) e.discard(); }
            
            data.remove('activeMissionId'); data.remove('activeTruckUUID'); data.remove('activeFugitiveUUID');
            data.remove('activeHeliUUID'); data.remove('activeVillagerUUID'); data.missionTimer = 0;
        }
    } else {
        data.dailyJobEnabled = 1;
        player.tell(Text.green("每日任务系统已激活，联合基地感谢你的付出"));
        data.missionCheckTimer = MISSION_CONFIG.checkInterval; 
    }
    player.addItemCooldown('kubejs:dailyjob_toggle_token', 20);
    event.cancel(); 
});

// ==========================================
//          新增物品交互与全局经济事件
// ==========================================

ItemEvents.rightClicked('kubejs:realtime_price_terminal', event => {
    let server = event.server; 
    let player = event.player;
    
const CAT_LABELS = {
        1: "终极材料 (包含Mek靶丸, 哥斯拉蛋, 下界钢锭)", 
        2: "特级享受食品 (包含蛋糕,圣代,汤料等高级食物)", 
        3: "通用机械 Mek (包含MEK的各类机器，价格随等级浮动)",
        4: "沉浸工程 IE (包含IE装备，组件等)", 
        5: "机械动力 Create (包含机械动力的各类机器)",
        6: "孢子生物样本 (Spore生物掉落的器官与寄染装备)", 
        7: "生存资源 (常规食物如面包,烤肉)", 
        8: "基础材料 (锭/板/矿物块/宝石)"
    };

    const CAT_BASES = {
        1: "5.0", 
        2: "2.0", 
        3: "1.0~5.0 (随等级浮动)",
        4: "1.0", 
        5: "0.5", 
        6: "0.1(武器0.5)", 
        7: "0.1", 
        8: "0.01"
    };

    if (!server.persistentData.marketMultipliers) {
        server.persistentData.marketMultipliers = { "1":1.0, "2":1.0, "3":1.0, "4":1.0, "5":1.0, "6":1.0, "7":1.0, "8":1.0 };
    }
    let mults = server.persistentData.marketMultipliers;
    
    player.tell(Text.of("====== 📊 联合基地 实时大宗物价 ======").gold().bold());
    
    for (let i = 1; i <= 8; i++) {
        let key = String(i);
        let mVal = mults.contains(key) ? mults.getDouble(key) : 1.0;
        let m = mVal.toFixed(1);
        
        let color = "white"; 
        let arrow = "➖"; 
        
        if (mVal > 1.0) { color = "red"; arrow = "⬆"; } 
        else if (mVal < 1.0) { color = "green"; arrow = "⬇"; } 

        let baseStr = CAT_BASES[i];
        
        player.tell(Text.of(`[${i}] ${CAT_LABELS[i]}: `)
            .append(Text.of(`基础分: ${baseStr} | 当前倍率: x${m} ${arrow}`).color(color)));
    }
    
    player.tell(Text.of("======================================").gold().bold());
});

ItemEvents.rightClicked('kubejs:material_recovery_requester', event => {
    let player = event.player;
    if (player.persistentData.activeMissionId) {
        player.tell(Text.red("❌ 当前已有任务在进行中，无法发送调度信号！"));
        return;
    }
    player.persistentData.forceNextMission = 'coalition_trade';
    player.tell(Text.gold("✅ 高频信号已发送！联合基地已将下一次任务强制调度为【战地回收车】。"));
    player.playSound('minecraft:block.beacon.activate');
    player.addItemCooldown('kubejs:material_recovery_requester', 100);
    if (!player.isCreative()) event.item.count--;
});

// ==========================================
//          全局经济事件 (好坏新闻联动)
// ==========================================

global.triggerBadNewsInflation = (server) => {
    if (!server.persistentData.marketMultipliers) {
        server.persistentData.marketMultipliers = { "1":1.0, "2":1.0, "3":1.0, "4":1.0, "5":1.0, "6":1.0, "7":1.0, "8":1.0 };
    }
    let mults = server.persistentData.marketMultipliers;
    for (let cat = 1; cat <= 8; cat++) {
        let key = String(cat);
        let currentMult = mults.contains(key) ? mults.getDouble(key) : 1.0;
        // 核心修改：坏新闻涨价从 +0.2 改为 +0.1
        currentMult = Math.min(4.0, currentMult + 0.1); 
        mults.putDouble(key, Math.round(currentMult * 10) / 10);
    }
    server.tell(Text.red("📉 [经济预警] 受前线局势恶化影响，大宗物资紧缺，基地全面上调了所有物资的回收倍率！"));
};

global.triggerGoodNewsDeflation = (server) => {
    if (!server.persistentData.marketMultipliers) {
        server.persistentData.marketMultipliers = { "1":1.0, "2":1.0, "3":1.0, "4":1.0, "5":1.0, "6":1.0, "7":1.0, "8":1.0 };
    }
    let mults = server.persistentData.marketMultipliers;
    
    // 随机抽取 1 到 3 种物资类别进行降价
    let dropCount = Math.floor(Math.random() * 3) + 1; 
    let availableCats = [1, 2, 3, 4, 5, 6, 7, 8];
    let pickedCats = [];
    
    for (let i = 0; i < dropCount; i++) {
        let idx = Math.floor(Math.random() * availableCats.length);
        pickedCats.push(availableCats.splice(idx, 1)[0]);
    }

    const CAT_NAMES = {
        1: "尖端与终极造物", 2: "特级享受食品", 3: "通用机械(Mek)",
        4: "沉浸工程(IE)", 5: "机械动力(Create)",
        6: "孢子生物样本", 7: "生存资源(常规食物)", 8: "基础材料与矿物块"
    };

    let droppedNames = [];
    pickedCats.forEach(cat => {
        let key = String(cat);
        let currentMult = mults.contains(key) ? mults.getDouble(key) : 1.0;
        // 核心逻辑：降价 -0.2，最低跌至 0.2
        currentMult = Math.max(0.2, currentMult - 0.2); 
        mults.putDouble(key, Math.round(currentMult * 10) / 10);
        droppedNames.push(`[${CAT_NAMES[cat]}]`);
    });

    server.tell(Text.green(`📈 [市场利好] 联合基地运力溢出，部分大宗物资回收倍率下跌！本次下调类别：${droppedNames.join("、")}`));
};