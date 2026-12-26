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
    // Expert/Master材料池：保留繁琐中间产物，并加入被Normal移出的存储原件/工程块
    ['minecraft:iron_ingot', 64],
    ['minecraft:copper_ingot', 64],
    ['minecraft:gold_ingot', 32],
    ['minecraft:redstone', 64],
    ['minecraft:lapis_lazuli', 64],
    ['minecraft:diamond', 12],
    ['minecraft:emerald', 16],
    ['minecraft:coal_block', 16],
    ['minecraft:iron_block', 16],
    ['minecraft:copper_block', 16],
    ['minecraft:gold_block', 8],
    ['minecraft:redstone_block', 16],
    ['minecraft:lapis_block', 16],
    ['minecraft:diamond_block', 4],
    ['create:zinc_ingot', 48],
    ['create:andesite_alloy', 64],
    ['create:brass_ingot', 32],
    ['create:polished_rose_quartz', 16],
    ['create:electron_tube', 16],
    ['create:precision_mechanism', 8],
    ['immersiveengineering:ingot_steel', 32],
    ['immersiveengineering:component_iron', 24],
    ['immersiveengineering:component_electronic', 16],
    ['immersiveengineering:component_electronic_adv', 8],
    ['immersiveengineering:duroplast', 32],
    ['immersiveengineering:insulating_glass', 32],
    ['mekanism:ingot_osmium', 32],
    ['mekanism:ingot_tin', 32],
    ['mekanism:ingot_lead', 32],
    ['mekanism:alloy_infused', 32],
    ['mekanism:alloy_reinforced', 16],
    ['mekanism:alloy_atomic', 8],
    ['mekanism:ingot_refined_obsidian', 8],
    ['mekanism:basic_control_circuit', 16],
    ['mekanism:advanced_control_circuit', 8],
    ['mekanism:elite_control_circuit', 4],
    ['mekanism:ultimate_control_circuit', 2],
    ['mekanism:enriched_tin', 32],
    ['mekanism:enriched_redstone', 32],
    ['mekanism:enriched_gold', 24],
    ['mekanism:enriched_diamond', 16],
    ['mekanism:enriched_refined_obsidian', 8],
    ['minecraft:ender_pearl', 6],
    ['minecraft:blaze_rod', 6],
    ['minecraft:netherite_scrap', 3],
    ['minecraft:echo_shard', 2],
    ['alexscaves:uranium', 48],
    ['alexscaves:sulfur_dust', 48],
    ['alexscaves:toxic_paste', 32],
    ['alexscaves:marine_snow', 32],
    ['alexscaves:bioluminesscence', 24],
    ['alexscaves:pearl', 8],
    ['alexscaves:sea_glass_shards', 32],
    ['alexscaves:floater', 24],
    ['alexscaves:guano', 32],
    ['alexscaves:moth_dust', 32],
    ['alexscaves:peppermint_powder', 32],
    ['alexscaves:pewen_sap', 32],
    ['alexscaves:raw_scarlet_neodymium', 32],
    ['alexscaves:raw_azure_neodymium', 32],
    ['alexscaves:polymer_plate', 12],
    ['alexscaves:dark_tatters', 4],
    ['alexscaves:occult_gem', 3],
    ['alexscaves:tesla_bulb', 3],
    ['alexscaves:notor_gizmo', 4],
    ['superbwarfare:data_chip_substrate', 3],
    ['superbwarfare:common_blueprint_data_chip', 1],
    ['superbwarfare:rare_blueprint_data_chip', 1],
    ['superbwarfare:epic_blueprint_data_chip', 1],
    ['superbwarfare:common_material_pack', 3],
    ['superbwarfare:rare_material_pack', 2],
    ['superbwarfare:epic_material_pack', 1],
    ['superbwarfare:lead_block', 16],
    ['superbwarfare:silver_block', 16],
    ['superbwarfare:tungsten_block', 8],
    ['superbwarfare:cemented_carbide_block', 8],
    ['appflux:core_4k', 1],
    ['refinedstorage:4k_storage_part', 1],
    ['refinedstorage:16k_storage_part', 1],
    ['ae2:cell_component_4k', 1],
    ['ae2:cell_component_16k', 1],
    ['immersiveengineering:light_engineering', 4],
    ['immersiveengineering:heavy_engineering', 2],
    ['immersiveengineering:rs_engineering', 2],
    // S炮塔通用工业材料。
    ['silence_s_defense_tower:precision_components_1', 8],
    ['silence_s_defense_tower:precision_components_2', 4],
    ['silence_s_defense_tower:reinforcement_materials_1', 8],
    ['silence_s_defense_tower:reinforcement_materials_2', 4],
    ['silence_s_defense_tower:pile_of_materials_1', 6],
    ['silence_s_defense_tower:advanced_part', 6],
    ['silence_s_defense_tower:aluminum_part', 6],
    ['silence_s_defense_tower:sturdy_part_1', 4],

];

// --------------------------------------------------------------------------------
// 分类 2: 弹药与补给 (Ammo & Supplies)
// 包含 CBC/超级武器的弹药、炮弹、地雷、手雷以及战时补给包
// --------------------------------------------------------------------------------
const DAILY_COMMON_AMMO_TABLE = [
    ['kubejs:smoke_arrow', 4], ['kubejs:deep_freeze_arrow', 4], ['kubejs:corrosive_arrow', 4],
    ['kubejs:trauma_arrow', 3], ['kubejs:shock_arrow', 3], ['kubejs:high_explosive_arrow', 3], ['kubejs:mine_arrow', 2],
    // --- 常规弹药与爆炸物 ---
    ['minecraft:gunpowder', 64], ['createbigcannons:machine_gun_round', 64],
    ['createbigcannons:powder_charge', 16],
    ['createbigcannons:he_shell', 8], ['createbigcannons:ap_shot', 8], ['createbigcannons:shrapnel_shell', 8],
    ['createbigcannons:congealed_nitro', 24],
    ['superbwarfare:handgun_ammo_box', 4], ['superbwarfare:rifle_ammo_box', 4],
    ['superbwarfare:shotgun_ammo_box', 4], ['superbwarfare:sniper_ammo_box', 4],
    ['superbwarfare:heavy_ammo', 64], ['superbwarfare:grenade_40mm', 16],
    ['superbwarfare:hand_grenade', 4], ['superbwarfare:rgo_grenade', 4],
    ['superbwarfare:m18_smoke_grenade', 6], ['superbwarfare:claymore_mine', 4],
    ['superbwarfare:tm_62', 3], ['superbwarfare:ptkm_1r', 3], ['superbwarfare:blu_43_mine', 5],

    // --- 0.8.9 新弹种 ---
    ['superbwarfare:mortar_shell', 12], ['superbwarfare:mortar_shell_wp', 8], ['superbwarfare:wp_head', 4],
    ['superbwarfare:small_shell_ap', 48], ['superbwarfare:small_shell_he', 32],
    ['superbwarfare:small_shell_gs', 24], ['superbwarfare:small_shell_aa', 24],
    ['superbwarfare:large_shell_ap', 6], ['superbwarfare:large_shell_he', 6],
    ['superbwarfare:large_shell_cm', 5], ['superbwarfare:large_shell_gs', 5],
    ['superbwarfare:large_shell_wp', 4],
    ['superbwarfare:rpg_rocket_standard', 4], ['superbwarfare:rpg_rocket_tbg', 4],
    ['superbwarfare:small_rocket', 20]
];

// 困难与大师保留原来的 52 项弹药分布。
const AMMO_AND_SUPPLIES_TABLE = DAILY_COMMON_AMMO_TABLE.concat([
    ['superbwarfare:medium_rocket_ap', 4],
    ['superbwarfare:medium_rocket_he', 4], ['superbwarfare:medium_rocket_cm', 4],
    ['superbwarfare:javelin_missile', 3], ['superbwarfare:medium_anti_air_missile', 3],
    ['superbwarfare:medium_anti_ground_missile', 3], ['superbwarfare:large_anti_ground_missile', 2],
    ['superbwarfare:swarm_drone', 3], ['superbwarfare:medium_aerial_bomb', 2],
    ['cbc_nukes:nuke_shell', 1]
]);

// 普通保留核炮弹一份权重。九种常规 CBC 弹药各占四份，替代制导导弹、无人机等高级火力。
const DAILY_CBC_AMMO_TABLE = [
    ['createbigcannons:solid_shot', 8], ['createbigcannons:ap_shell', 4],
    ['createbigcannons:smoke_shell', 6], ['createbigcannons:fluid_shell', 4],
    ['createbigcannons:bag_of_grapeshot', 4], ['createbigcannons:drop_mortar_shell', 4],
    ['createbigcannons:mortar_stone_projectile', 8],
    ['createbigcannons:ap_autocannon_round', 16], ['createbigcannons:flak_autocannon_round', 16]
];
const DAILY_NORMAL_AMMO_TABLE = DAILY_COMMON_AMMO_TABLE.concat(
    DAILY_CBC_AMMO_TABLE, DAILY_CBC_AMMO_TABLE, DAILY_CBC_AMMO_TABLE, DAILY_CBC_AMMO_TABLE,
    [['cbc_nukes:nuke_shell', 1]]
);
const DAILY_FIELD_SUPPLIES_TABLE = [
    ['superbwarfare:medical_kit', 2], ['minecraft:cooked_beef', 12],
    ['minecraft:golden_carrot', 8], ['create:builders_tea', 4],
    ['minecraft:torch', 32], ['minecraft:leather', 12], ['minecraft:string', 16],
    ['create:shaft', 12], ['create:cogwheel', 12], ['create:large_cogwheel', 6],
    ['create:fluid_pipe', 8], ['immersiveengineering:component_iron', 3]
];

// --------------------------------------------------------------------------------
// 分类 3: 机器与核心组件 (Machines)
// 包含各类发电机、加工设备、存储元件及高端模块
// --------------------------------------------------------------------------------
const MACHINES_TABLE = [
    // Normal机器池只保留完整功能机器/发电设备；不再混入RS/AE存储原件和载具模块
    ['mekanismgenerators:heat_generator', 1],
    ['mekanismgenerators:bio_generator', 1],
    ['mekanismgenerators:wind_generator', 1],
    ['mekanism:metallurgic_infuser', 1],
    ['mekanism:enrichment_chamber', 1],
    ['mekanism:crusher', 1],
    ['mekanism:basic_energy_cube', 1],
    ['mekanism:osmium_compressor', 1],
    ['mekanism:combiner', 1],
    ['mekanism:purification_chamber', 1],
    ['create:millstone', 1],
    ['create:mechanical_press', 1],
    ['create:encased_fan', 1],
    ['create:mechanical_drill', 1],
    ['create:mechanical_saw', 1],
    ['create:mechanical_harvester', 1],
    ['create:deployer', 1],
    ['create:mechanical_mixer', 1],
    ['create:mechanical_pump', 1],
    ['create:rotation_speed_controller', 1],
    ['create:mechanical_arm', 1],
    ['immersiveengineering:thermoelectric_generator', 1],
    ['immersiveengineering:charging_station', 1],
    ['immersiveengineering:capacitor_lv', 1],
    ['immersiveengineering:capacitor_mv', 1],
    ['immersivepetroleum:gas_generator', 1],

    // S炮塔 T1 成品：Normal 的“日常机器”可以直接拿到最基础防御塔，帮助新定居点快速建立自动防线。
    // 这里只放真正处于一级核心科技阶段的炮塔，不把同名 Level 1 但实际需要三级/四级核心的高级塔混进来。
    ['silence_s_defense_tower:cannon_level1_p', 1],
    ['silence_s_defense_tower:crossbow_turret_level1_p', 1],
    ['silence_s_defense_tower:dart_launcher_level1_p', 1],
    ['silence_s_defense_tower:acid_eater_level1_p', 1],
    ['silence_s_defense_tower:acid_crossbow_turret_level1_p', 1],
    ['silence_s_defense_tower:hellraiser_level_1_p', 1],
];

const DAILY_EARLY_MATERIALS_TABLE = [
    // Normal专用：基础矿物/基础合金/基础军工材料，不含深层科技中间产物
    ['minecraft:iron_ingot', 64],
    ['minecraft:copper_ingot', 64],
    ['minecraft:gold_ingot', 32],
    ['minecraft:redstone', 64],
    ['minecraft:lapis_lazuli', 64],
    ['minecraft:diamond', 10],
    ['minecraft:emerald', 12],
    ['minecraft:coal_block', 16],
    ['minecraft:iron_block', 12],
    ['minecraft:copper_block', 12],
    ['minecraft:gold_block', 6],
    ['minecraft:redstone_block', 12],
    ['minecraft:lapis_block', 12],
    ['create:zinc_ingot', 40],
    ['create:andesite_alloy', 40],
    ['create:brass_ingot', 24],
    ['immersiveengineering:ingot_steel', 24],
    ['mekanism:ingot_osmium', 24],
    ['mekanism:ingot_tin', 24],
    ['mekanism:ingot_lead', 24],
    ['minecraft:ender_pearl', 4],
    ['minecraft:blaze_rod', 4],
    ['alexscaves:uranium', 24],
    ['alexscaves:sulfur_dust', 24],
    ['alexscaves:toxic_paste', 16],
    ['alexscaves:raw_scarlet_neodymium', 16],
    ['alexscaves:raw_azure_neodymium', 16],
    ['superbwarfare:common_material_pack', 2],
    ['superbwarfare:data_chip_substrate', 2],
    // Normal 主动每日任务可获得 S炮塔低阶材料，但不直接掉高级插件。
    ['silence_s_defense_tower:precision_components_1', 4],
    ['silence_s_defense_tower:reinforcement_materials_1', 4],
    ['silence_s_defense_tower:pile_of_materials_1', 3],
    ['silence_s_defense_tower:nether_wart_sauce', 4],
    ['silence_s_defense_tower:advanced_part', 3],
    ['silence_s_defense_tower:aluminum_part', 3],
    ['silence_s_defense_tower:welding_torch', 1]
    // 普通追加格只从单件白名单抽取。
];

const DAILY_VEHICLE_MATERIALS_TABLE = [
    // Expert开始出现：载具结构件、履带、动力件、火控/稳定核心
    ['immersiveengineering:plate_duroplast', 24],
    ['create:sturdy_sheet', 16],
    ['create_tank_defenses:ceramic_plate', 16],
    ['create_tank_defenses:thermal_conductive_plate', 12],
    ['superbwarfare:cemented_carbide_ingot', 12],
    ['superbwarfare:track', 2],
    ['superbwarfare:wheel', 6],
    ['superbwarfare:motor', 2],
    ['superbwarfare:large_motor', 1],
    ['superbwarfare:propeller', 2],
    ['superbwarfare:large_propeller', 1],
    ['superbwarfare:small_battery_pack', 1],
    ['superbwarfare:medium_battery_pack', 1],
    ['superbwarfare:cannon_core', 1],
    ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:medium_armament_module', 1],
    ['kubejs:fire_control_core', 1],
    ['kubejs:stabilizer_core', 1],
    ['kubejs:ai_targeting_core', 1],
    // Expert 每日任务加入 S炮塔中期工业组件。
    ['silence_s_defense_tower:precision_components_1', 6],
    ['silence_s_defense_tower:precision_components_2', 3],
    ['silence_s_defense_tower:reinforcement_materials_1', 6],
    ['silence_s_defense_tower:reinforcement_materials_2', 3],
    ['silence_s_defense_tower:advanced_part', 5],
    ['silence_s_defense_tower:aluminum_part', 5],
    ['silence_s_defense_tower:sturdy_part_1', 4],
    ['silence_s_defense_tower:welding_torch', 2],
    ['silence_s_defense_tower:soul', 3],

];

const DAILY_ADVANCED_VEHICLE_MATERIALS_TABLE = [
    // Master重点出现：高级载具材料、重型模块、雷达/航电/AI/能源核心
    ['create_tank_defenses:quartz_plate', 12],
    ['create_tank_defenses:thermal_conductive_plate', 24],
    ['superbwarfare:cemented_carbide_ingot', 20],
    ['superbwarfare:track', 4],
    ['superbwarfare:large_motor', 2],
    ['superbwarfare:large_battery_pack', 1],
    ['superbwarfare:cannon_core', 2],
    ['superbwarfare:laser_unit', 2],
    ['superbwarfare:heavy_armament_module', 1],
    ['kubejs:fire_control_core', 2],
    ['kubejs:stabilizer_core', 2],
    ['kubejs:radar_core', 1],
    ['kubejs:avionics_core', 1],
    ['kubejs:ai_targeting_core', 1],
    ['kubejs:power_management_core', 1],
    // Master 每日任务高级 S炮塔材料；普通盲盒仅低频出现。
    ['silence_s_defense_tower:precision_components_2', 5],
    ['silence_s_defense_tower:reinforcement_materials_2', 4],
    ['silence_s_defense_tower:emergency_maintenance_2', 2],
    ['silence_s_defense_tower:welding_torch_2', 1],
    ['silence_s_defense_tower:electric_arc_1', 2],
    ['silence_s_defense_tower:welding_torch_2', 1],
    ['silence_s_defense_tower:soul', 4],
    ['silence_s_defense_tower:blind_box_1', 1],

];




// --------------------------------------------------------------------------------
// 表 3: 战地回收车（物资车）高分段专用奖励表 (完全剔除机器)
// 适用任务: coalition_trade (评分 >= 20 触发的大宗结算)
// --------------------------------------------------------------------------------
const TRUCK_MISSION_LOOT_TABLE = [
    ['kubejs:high_explosive_arrow', 6], ['kubejs:shock_arrow', 4], ['kubejs:mine_arrow', 3],
    ['kubejs:smoke_arrow', 6], ['kubejs:trauma_arrow', 4],
    // 高分回收车：大宗材料 + 载具结构材料
    ['minecraft:iron_block', 32],
    ['minecraft:copper_block', 32],
    ['minecraft:gold_block', 16],
    ['minecraft:redstone_block', 32],
    ['minecraft:lapis_block', 32],
    ['minecraft:diamond_block', 8],
    ['immersiveengineering:storage_steel', 24],
    ['immersiveengineering:storage_uranium', 12],
    ['immersiveengineering:storage_electrum', 16],
    ['immersiveengineering:storage_constantan', 16],
    ['mekanism:block_osmium', 24],
    ['mekanism:block_tin', 24],
    ['mekanism:block_lead', 24],
    ['mekanism:block_steel', 24],
    ['mekanism:block_uranium', 16],
    ['mekanism:alloy_infused', 32],
    ['mekanism:alloy_reinforced', 16],
    ['mekanism:alloy_atomic', 8],
    ['create:brass_block', 16],
    ['create:andesite_alloy_block', 24],
    ['create:precision_mechanism', 8],
    ['immersiveengineering:component_electronic_adv', 8],
    ['mekanism:elite_control_circuit', 6],
    ['mekanism:ultimate_control_circuit', 3],
    ['alexscaves:uranium', 48],
    ['alexscaves:raw_scarlet_neodymium', 32],
    ['alexscaves:raw_azure_neodymium', 32],
    ['alexscaves:polymer_plate', 16],
    ['minecraft:ender_pearl', 8],
    ['minecraft:blaze_rod', 8],
    ['minecraft:netherite_scrap', 4],
    ['superbwarfare:data_chip_substrate', 4],
    ['superbwarfare:common_blueprint_data_chip', 1],
    ['superbwarfare:rare_blueprint_data_chip', 1],
    ['superbwarfare:epic_blueprint_data_chip', 1],
    ['superbwarfare:handgun_ammo_box', 8],
    ['superbwarfare:rifle_ammo_box', 8],
    ['superbwarfare:shotgun_ammo_box', 8],
    ['superbwarfare:sniper_ammo_box', 8],
    ['superbwarfare:heavy_ammo', 64],
    ['superbwarfare:small_shell_ap', 64],
    ['superbwarfare:small_shell_he', 48],
    ['superbwarfare:mortar_shell', 16],
    ['superbwarfare:mortar_shell_wp', 12],
    ['superbwarfare:large_shell_he', 8],
    ['superbwarfare:large_shell_wp', 6],
    ['immersiveengineering:plate_duroplast', 32],
    ['create:sturdy_sheet', 24],
    ['create_tank_defenses:ceramic_plate', 24],
    ['create_tank_defenses:thermal_conductive_plate', 16],
    ['superbwarfare:cemented_carbide_ingot', 16],
    // 高分战地回收车可回收 S炮塔工业材料。
    ['silence_s_defense_tower:precision_components_1', 8],
    ['silence_s_defense_tower:precision_components_2', 4],
    ['silence_s_defense_tower:reinforcement_materials_1', 8],
    ['silence_s_defense_tower:reinforcement_materials_2', 4],
    ['silence_s_defense_tower:advanced_part', 6],
    ['silence_s_defense_tower:aluminum_part', 6],

];

// --------------------------------------------------------------------------------
// 表 4: 战地回收车（物资车）高分段附加组件表 (完全剔除机器)
// 适用任务: coalition_trade (配合表3一起发放，提供线圈、马达等二级组件)
// --------------------------------------------------------------------------------
const TRUCK_BONUS_MATERIAL_TABLE = [
    // 高分回收车附加组件：工业组件 + 载具部件 + 六种KJS核心
    ['immersiveengineering:light_engineering', 6],
    ['immersiveengineering:heavy_engineering', 4],
    ['immersiveengineering:rs_engineering', 4],
    ['immersiveengineering:radiator', 6],
    ['immersiveengineering:tesla_coil', 2],
    ['immersiveengineering:capacitor_mv', 2],
    ['immersiveengineering:capacitor_hv', 1],
    ['createaddition:electric_motor', 3],
    ['createaddition:alternator', 3],
    ['create:blaze_burner', 3],
    ['create:rotation_speed_controller', 2],
    ['create:mechanical_arm', 2],
    ['mekanism:basic_energy_cube', 3],
    ['mekanism:ultimate_energy_cube', 1],
    ['mekanism:advanced_tier_installer', 3],
    ['mekanism:elite_tier_installer', 2],
    ['mekanism:ultimate_tier_installer', 1],
    ['mekanism:hdpe_elytra', 1],
    ['superbwarfare:light_armament_module', 2],
    ['superbwarfare:medium_armament_module', 2],
    ['superbwarfare:heavy_armament_module', 1],
    ['superbwarfare:shortcut_pack', 2],
    ['superbwarfare:tow_deployer', 1],
    ['superbwarfare:mortar_deployer', 1],
    ['superbwarfare:thermal_imaging_goggles', 1],
    ['superbwarfare:ancient_cpu', 1],
    ['superbwarfare:rare_blueprint_data_chip', 1],
    ['superbwarfare:epic_blueprint_data_chip', 1],
    ['superbwarfare:legendary_blueprint_data_chip', 1],
    ['refinedstorage:64k_storage_part', 1],
    ['ae2:cell_component_64k', 1],
    ['appflux:core_64k', 1],
    ['superbwarfare:medium_rocket_ap', 4],
    ['superbwarfare:medium_rocket_he', 4],
    ['superbwarfare:medium_rocket_cm', 4],
    ['superbwarfare:javelin_missile', 3],
    ['superbwarfare:medium_anti_air_missile', 3],
    ['superbwarfare:medium_anti_ground_missile', 3],
    ['superbwarfare:large_anti_ground_missile', 2],
    ['superbwarfare:swarm_drone', 3],
    ['superbwarfare:medium_aerial_bomb', 3],
    ['immersiveengineering:plate_duroplast', 24],
    ['create:sturdy_sheet', 16],
    ['create_tank_defenses:ceramic_plate', 16],
    ['create_tank_defenses:thermal_conductive_plate', 12],
    ['superbwarfare:cemented_carbide_ingot', 12],
    ['superbwarfare:track', 2],
    ['superbwarfare:wheel', 6],
    ['superbwarfare:motor', 2],
    ['superbwarfare:large_motor', 1],
    ['superbwarfare:propeller', 2],
    ['superbwarfare:large_propeller', 1],
    ['superbwarfare:small_battery_pack', 1],
    ['superbwarfare:medium_battery_pack', 1],
    ['superbwarfare:cannon_core', 1],
    ['kubejs:fire_control_core', 1],
    ['kubejs:stabilizer_core', 1],
    ['create_tank_defenses:quartz_plate', 12],
    ['superbwarfare:large_battery_pack', 1],
    ['superbwarfare:laser_unit', 2],
    ['kubejs:radar_core', 1],
    ['kubejs:avionics_core', 1],
    ['kubejs:ai_targeting_core', 1],
    ['kubejs:power_management_core', 1],
    // 高分回收车附加 S炮塔维护件，并以低概率给 1 张防御工业券。
    ['silence_s_defense_tower:sturdy_part_1', 4],
    ['silence_s_defense_tower:welding_torch', 3],
    ['silence_s_defense_tower:emergency_maintenance_2', 2],
    ['silence_s_defense_tower:electric_arc_1', 2],
    ['silence_s_defense_tower:soul', 4],
    ['silence_s_defense_tower:blind_box_1', 1],
    ['kubejs:st_defense_industry_voucher', 1],

];

// --------------------------------------------------------------------------------
// 表 5: 大师任务箱及回收车使用的特级资产池。
// 坠机与干员回收在下方独立筛选。这里的重复权重和数量仍供原有奖励使用。
// --------------------------------------------------------------------------------
const PREMIUM_REWARD_TABLE = [
    ['kubejs:jungle_beast_beacon_arrow', 1, 2],
    ['kubejs:deep_sea_guard_beacon_arrow', 1, 2],
    // 未鉴定蓝图袋不携带 NBT，可安全经过每日任务、坠机和干员回收的现有奖励流程。
    ['kubejs:unidentified_blueprint_bag_infantry', 1, 1],
    ['kubejs:unidentified_blueprint_bag_heavy_weapons', 1, 1],
    ['kubejs:unidentified_blueprint_bag_vehicle', 1, 1],
    ['kubejs:unidentified_blueprint_bag_electronics', 1, 1],
    ['kubejs:unidentified_blueprint_bag_defense', 1, 1],
    // --- SBW 0.8.9 核心科研资产：四模块正常混在 Premium 中，不单独保底 ---
    ['superbwarfare:common_blueprint_data_chip', 1, 1],
    ['superbwarfare:rare_blueprint_data_chip', 1, 1],
    ['superbwarfare:epic_blueprint_data_chip', 1, 1],
    ['superbwarfare:legendary_blueprint_data_chip', 1, 1],
    ['superbwarfare:superb_blueprint_data_chip', 1, 1],
    // 新增高价值战略物资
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
    ['superbwarfare:ancient_cpu', 1, 1], ['superbwarfare:heavy_armament_module', 1, 1],
    ['superbwarfare:dps_generator_deployer', 1, 1], ['superbwarfare:biogas_generator', 1, 1], ['superbwarfare:tow_deployer', 1, 1],
    ['superbwarfare:mortar_deployer', 1, 1], ['superbwarfare:fumo_25', 1, 1],
    ['superbwarfare:thermal_imaging_goggles', 1, 1], ['superbwarfare:super_star_shooter_blueprint', 1, 1],

    // --- 高级核工业 / 存储 / 电力资产 ---
    ['mekanism:pellet_antimatter', 1, 1], ['mekanism:pellet_plutonium', 1, 1],
    ['mekanism:pellet_polonium', 1, 1], ['mekanism:reprocessed_fissile_fragment', 1, 1],
    ['mekanism:antiprotonic_nucleosynthesizer', 1, 1], ['mekanism:quantum_entangloporter', 1, 1],
    ['mekanism:qio_drive_array', 1, 1], ['mekanism:ultimate_induction_provider', 1, 1],
    ['mekanism:ultimate_induction_cell', 1, 1], ['mekanism:meka_tool', 1, 1],
    ['mekanism:atomic_disassembler', 1, 1], ['mekanism:jetpack_armored', 1, 1],
    ['mekanism:free_runners_armored', 1, 1], ['mekanism:hdpe_elytra', 1, 1],
    ['mekanism:module_gyroscopic_stabilization_unit', 1, 1],
    ['mekanism:module_magnetic_attraction_unit', 1, 1], ['mekanism:module_geiger_unit', 1, 1],
    ['mekanism:module_jetpack_unit', 1, 1], ['mekanism:module_radiation_shielding_unit', 1, 1],
    ['mekanism:module_laser_dissipation_unit', 1, 1], ['mekanism:module_energy_unit', 1, 1],
    ['ae2:cell_component_256k', 1, 1], ['ae2:spatial_cell_component_16', 1, 1],
    ['ae2:spatial_cell_component_128', 1, 1], ['appflux:core_256k', 1, 1],
    ['appflux:core_256m', 1, 1], ['refinedstorage:64k_storage_part', 1, 1],
    ['refinedstorage:4096k_fluid_storage_part', 1, 1], ['rsinfinitybooster:infinity_card', 1, 1],
    ['rsinfinitybooster:dimension_card', 1, 1],

    // --- Alex's Caves 顶级探索/科研奖励 ---
    ['alexscaves:holocoder', 1, 1], ['alexscaves:fissile_core', 1, 1],
    ['alexscaves:pure_darkness', 1, 1], ['alexscaves:amber_curiosity', 1, 1],
    ['alexscaves:radiant_essence', 1, 1], ['alexscaves:immortal_embryo', 1, 1],
    ['alexscaves:ominous_catalyst', 1, 1], ['alexscaves:tectonic_shard', 1, 1],
    ['alexscaves:extinction_spear', 1, 1], ['alexscaves:dreadbow', 1, 1],
    ['alexscaves:sea_staff', 1, 1], ['alexscaves:magic_conch', 1, 1],
    ['alexscaves:totem_of_possession', 1, 1], ['alexscaves:raygun', 1, 1],
    ['alexscaves:ortholance', 1, 1], ['alexscaves:galena_gauntlet', 1, 1],
    ['alexscaves:resistor_shield', 1, 1], ['alexscaves:submarine', 1, 1],
    ['alexscaves:nuclear_bomb', 1, 1],

    // --- Spore 高价值科研材料/装备 ---
    ['spore:cdu', 1, 1], ['spore:pci', 1, 1], ['spore:frozen_tumor', 1, 1],
    ['spore:vigil_eye', 1, 1], ['spore:brain_remnants', 1, 1],
    ['spore:hyperbolized_liver', 1, 1], ['spore:fins', 1, 1], ['spore:ligaments', 1, 1],
    ['spore:amalgamated_heart', 1, 1], ['spore:acidic_gland', 1, 1],
    ['spore:symbiotic_reagent', 1, 1], ['spore:cryogenic_reagent', 1, 1],
    ['spore:gastric_reagent', 1, 1], ['spore:corrosive_reagent', 1, 1],
    ['spore:serrated_reagent', 1, 1], ['spore:voracious_reagent', 1, 1],

    // --- 战术呼叫、净化设备与高阶奖励 ---
    ['kubejs:call_dive_bombing', 1, 1], ['kubejs:call_joint_artillery', 1, 1],
    ['kubejs:call_mortar_battery', 1, 1], ['kubejs:call_bomber_strike', 1, 1],
    ['kubejs:call_fighter_strike', 1, 1], ['kubejs:call_minefield_ap', 1, 1],
    ['kubejs:call_attack_aircraft_he_strafe', 1, 1], ['kubejs:call_attack_helicopter_area_suppression', 1, 1],
    ['kubejs:call_minefield_at', 1, 1], ['kubejs:material_recovery_requester', 1, 1],
    ['kubejs:biological_spore_bait', 1, 1], ['kubejs:undead_killall_token', 1, 1],
    ['kubejs:fungal_battle_standard', 1, 1], ['kubejs:reusable_terraformer_sil', 1, 1],
    ['kubejs:area_spore_absorber', 1, 1], ['kubejs:industrial_purification_tower', 1, 1],
    ['kubejs:area_pollution_cracker', 1, 1], ['kubejs:area_infection_cracker', 1, 1],
    ['kubejs:base_portable_gas_scrubber', 1, 1], ['kubejs:base_cryogenic_spore_sweeper', 1, 1],

    // --- 有价值但故意保留一定“污染/meme”，防止特级供货员连续抽出大量同一核心资产 ---
    ['minecraft:nether_star', 1, 1], ['minecraft:dragon_egg', 1, 1], ['minecraft:elytra', 1, 1],
    ['minecraft:trident', 1, 1], ['minecraft:enchanted_golden_apple', 1, 1],
    ['minecraft:beacon', 1, 1], ['minecraft:heart_of_the_sea', 1, 1], ['minecraft:echo_shard', 1, 1],
    ['ae2:calculation_processor_press', 1, 1], ['ae2:engineering_processor_press', 1, 1],
    ['ae2:logic_processor_press', 1, 1], ['ae2:silicon_press', 1, 1], ['ae2:name_press', 1, 1],
    ['ae2:fluix_upgrade_smithing_template', 1, 1], ['minecraft:netherite_upgrade_smithing_template', 1, 1],
    ['mekanism:dictionary', 1, 1], ['mekanism:electric_bow', 1, 1],
    ['sophisticatedbackpacks:advanced_jukebox_upgrade', 1, 1],
    ['sophisticatedbackpacks:advanced_pump_upgrade', 1, 1],
    ['create_connected:empty_fan_catalyst', 1, 1],
    // S炮塔 Premium 奖励。工业券复读 4 次提高主动任务中的出现权重。
    ['kubejs:st_defense_industry_voucher', 1, 1],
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
    ['silence_s_defense_tower:heavy_armor_2', 1, 1],
    ['silence_s_defense_tower:nano_armor', 1, 1],
    ['silence_s_defense_tower:soul_eater_2', 1, 1],
    ['silence_s_defense_tower:amethyst_armor_2', 1, 1],

];

// 普通回收车不发终极储能件。提交目录、计分和降威胁沿用原规则。
const DAILY_NORMAL_TRADE_TABLE = PREMIUM_REWARD_TABLE.filter(entry =>
    entry[0] !== 'mekanism:ultimate_induction_cell' && entry[0] !== 'mekanism:ultimate_induction_provider'
);

// 各难度坠机与干员共用一个待交目标池。只筛选目标，不改回收车或大师箱。
const RETRIEVAL_ALEXSCAVES_ITEMS = [
    'alexscaves:pure_darkness', 'alexscaves:radiant_essence', 'alexscaves:immortal_embryo',
    'alexscaves:ominous_catalyst', 'alexscaves:tectonic_shard', 'alexscaves:nuclear_bomb',
    'alexscaves:extinction_spear', 'alexscaves:dreadbow', 'alexscaves:sea_staff',
    'alexscaves:magic_conch', 'alexscaves:totem_of_possession', 'alexscaves:raygun',
    'alexscaves:ortholance', 'alexscaves:galena_gauntlet', 'alexscaves:resistor_shield'
];
const RETRIEVAL_EXCLUDED_ITEMS = [
    'superbwarfare:common_blueprint_data_chip', 'superbwarfare:common_material_pack',
    'superbwarfare:mortar_deployer',
    'kubejs:material_recovery_requester', 'kubejs:st_defense_industry_voucher',
    'kubejs:st_technology_recovery_crate',
    // 存储与扩展。AE2 压印模板、MEK 能源设备仍是独立类别。
    'ae2:cell_component_256k', 'ae2:spatial_cell_component_16', 'ae2:spatial_cell_component_128',
    'appflux:core_256k', 'appflux:core_256m', 'refinedstorage:64k_storage_part',
    'refinedstorage:4096k_fluid_storage_part', 'rsinfinitybooster:infinity_card',
    'rsinfinitybooster:dimension_card'
];
const RETRIEVAL_TARGET_REWARD_TABLE = PREMIUM_REWARD_TABLE.filter(entry => {
    let id = entry[0];
    if (id.startsWith('alexscaves:')) return RETRIEVAL_ALEXSCAVES_ITEMS.includes(id);
    return !RETRIEVAL_EXCLUDED_ITEMS.includes(id) &&
        !id.startsWith('kubejs:call_') && !id.startsWith('silence_s_defense_tower:') &&
        !id.startsWith('kubejs:tactical_foundation_generator_cost_control_');
}).map(entry => [entry[0], 1, 1]).concat([
    ['majruszsdifficulty:enderium_upgrade_smithing_template', 1, 1],
    ['kubejs:trader_insurance_voucher', 1, 1],
    ['kubejs:vehicle_insurance_voucher', 1, 1],
    ['ud_drop_collector:biomass_collector', 1, 1],
    ['ud_drop_collector:data_collector', 1, 1],
    ['kubejs:joint_base_mainline_foundation_deployer', 1, 1]
]);

// 目标不走特级奖励的 1% 成本控制地基分支。
function udsdPickRetrievalTarget(context) {
    let pool = RETRIEVAL_TARGET_REWARD_TABLE;
    let entry = pool[Math.floor(Math.random() * pool.length)];
    return sanitizeDailyJobItemId(entry ? entry[0] : 'minecraft:air', context);
}

// 大师任务箱与回收车的独立地基分支只允许成本控制型地基。
// 同时排除强化黑曜石、致密方铅矿、强化荧石、硬质合金块和下界合金块等资源方块。
const DAILY_COST_CONTROL_FOUNDATION_SUFFIXES = [
    'cinder_block', 'daub_frame', 'slag_brick',
    'concrete', 'concrete_leaded',
    'lab_block', 'lab_block1', 'lab_block2', 'lab_block3',
    'obsidian', 'bricks', 'scrap_metal', 'scrap_metal_plate', 'end_stone',
    'stone_bricks', 'smooth_stone'
];

const DAILY_COST_CONTROL_FOUNDATION_TABLE = DAILY_COST_CONTROL_FOUNDATION_SUFFIXES.map(suffix => [
    `kubejs:tactical_foundation_generator_cost_control_${suffix}`, 1, 1
]);

// 独立低概率入口，避免 16 种地基直接加入均匀 Premium 池后合计概率过高。
const DAILY_COST_CONTROL_FOUNDATION_CHANCE = 0.01;

function pickDailyPremiumRewardEntry(normalPool, allowFoundation) {
    let pool = Array.isArray(normalPool) && normalPool.length > 0 ? normalPool : PREMIUM_REWARD_TABLE;
    if (allowFoundation !== false && Math.random() < DAILY_COST_CONTROL_FOUNDATION_CHANCE) {
        return DAILY_COST_CONTROL_FOUNDATION_TABLE[Math.floor(Math.random() * DAILY_COST_CONTROL_FOUNDATION_TABLE.length)];
    }
    return pool[Math.floor(Math.random() * pool.length)];
}

// --------------------------------------------------------------------------------
// 表 6: 常规高难度附加组件表 (包含部分机器和高级组件)
// 适用任务: 高难度的日常任务（非物资车）额外调用的表
// --------------------------------------------------------------------------------
const BONUS_MATERIAL_TABLE = [
    // 高难度附加池：高级工业资产 + 载具部件/核心
    ['immersiveengineering:heavy_engineering', 3],
    ['immersiveengineering:rs_engineering', 3],
    ['immersiveengineering:tesla_coil', 2],
    ['immersiveengineering:capacitor_hv', 1],
    ['immersiveengineering:turret_chem', 1],
    ['immersiveengineering:turret_gun', 1],
    ['immersivepetroleum:gas_generator', 1],
    ['createaddition:electric_motor', 2],
    ['createaddition:alternator', 2],
    ['create:rotation_speed_controller', 1],
    ['create:mechanical_arm', 1],
    ['mekanism:ultimate_energy_cube', 1],
    ['mekanism:elite_tier_installer', 2],
    ['mekanism:ultimate_tier_installer', 1],
    ['mekanismgenerators:advanced_solar_generator', 1],
    ['mekanismgenerators:gas_burning_generator', 1],
    ['mekanism_turrets:elite_laser_turret', 1],
    ['superbwarfare:ancient_cpu', 1],
    ['superbwarfare:epic_blueprint_data_chip', 1],
    ['superbwarfare:legendary_blueprint_data_chip', 1],
    ['superbwarfare:thermal_imaging_goggles', 1],
    ['superbwarfare:heavy_armament_module', 1],
    ['superbwarfare:shortcut_pack', 1],
    ['superbwarfare:tow_deployer', 1],
    ['superbwarfare:mortar_deployer', 1],
    ['alexscaves:pure_darkness', 1],
    ['alexscaves:amber_curiosity', 1],
    ['alexscaves:radiant_essence', 1],
    ['alexscaves:fissile_core', 1],
    ['alexscaves:immortal_embryo', 1],
    ['alexscaves:ominous_catalyst', 1],
    ['spore:hyperbolized_liver', 1],
    ['spore:fins', 1],
    ['spore:ligaments', 1],
    ['spore:amalgamated_heart', 1],
    ['spore:acidic_gland', 1],
    ['refinedstorage:64k_storage_part', 1],
    ['ae2:cell_component_64k', 1],
    ['appflux:core_64k', 1],
    ['mekanism:pellet_polonium', 1],
    ['mekanism:pellet_plutonium', 1],
    ['immersiveengineering:plate_duroplast', 24],
    ['create:sturdy_sheet', 16],
    ['create_tank_defenses:ceramic_plate', 16],
    ['create_tank_defenses:thermal_conductive_plate', 12],
    ['superbwarfare:cemented_carbide_ingot', 12],
    ['superbwarfare:track', 2],
    ['superbwarfare:wheel', 6],
    ['superbwarfare:motor', 2],
    ['superbwarfare:large_motor', 1],
    ['superbwarfare:propeller', 2],
    ['superbwarfare:large_propeller', 1],
    ['superbwarfare:small_battery_pack', 1],
    ['superbwarfare:medium_battery_pack', 1],
    ['superbwarfare:cannon_core', 1],
    ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:medium_armament_module', 1],
    ['kubejs:fire_control_core', 1],
    ['kubejs:stabilizer_core', 1],
    ['create_tank_defenses:quartz_plate', 12],
    ['superbwarfare:large_battery_pack', 1],
    ['superbwarfare:laser_unit', 2],
    ['kubejs:radar_core', 1],
    ['kubejs:avionics_core', 1],
    ['kubejs:ai_targeting_core', 1],
    ['kubejs:power_management_core', 1],
    // 高难度主动任务 S炮塔附加池。
    ['silence_s_defense_tower:precision_components_2', 4],
    ['silence_s_defense_tower:reinforcement_materials_2', 3],
    ['silence_s_defense_tower:emergency_maintenance_2', 2],
    ['silence_s_defense_tower:electric_arc_1', 2],
    ['silence_s_defense_tower:soul', 4],
    ['silence_s_defense_tower:blind_box_1', 1],
    ['kubejs:st_defense_industry_voucher', 1],

];

// --------------------------------------------------------------------------------
// 表 7: 联合基地低分兜底基础表
// 适用任务: coalition_trade (评分低时的兜底奖励)
// corpse_retrieve 在下方派生自己的垃圾表，避免怪物战利品反向进入基地奖励。
// --------------------------------------------------------------------------------
const TRUCK_REQUEST_TABLE = [
    // 低分兜底：只给基础资源、军需和低阶材料，不直接给深层科技中间产物
    ['minecraft:iron_ingot', 32],
    ['minecraft:copper_ingot', 32],
    ['minecraft:gold_ingot', 16],
    ['minecraft:redstone', 48],
    ['minecraft:lapis_lazuli', 48],
    ['minecraft:diamond', 6],
    ['immersiveengineering:ingot_steel', 24],
    ['create:andesite_alloy', 32],
    ['create:brass_ingot', 16],
    ['alexscaves:uranium', 24],
    ['alexscaves:sulfur_dust', 24],
    ['alexscaves:toxic_paste', 16],
    ['alexscaves:raw_scarlet_neodymium', 16],
    ['alexscaves:raw_azure_neodymium', 16],
    ['minecraft:ender_pearl', 3],
    ['minecraft:blaze_rod', 3],
    ['superbwarfare:handgun_ammo_box', 3],
    ['superbwarfare:rifle_ammo_box', 3],
    ['superbwarfare:shotgun_ammo_box', 3],
    ['superbwarfare:sniper_ammo_box', 3],
    ['superbwarfare:heavy_ammo', 32],
    ['superbwarfare:grenade_40mm', 8],
    ['superbwarfare:mortar_shell', 8],
    ['superbwarfare:mortar_shell_wp', 4],
    ['superbwarfare:small_shell_ap', 24],
    ['superbwarfare:small_shell_he', 16],
    ['superbwarfare:common_material_pack', 2],
    ['superbwarfare:rare_material_pack', 1],
    ['superbwarfare:data_chip_substrate', 2],
    ['spore:gas_mask', 1],
    ['kubejs:biological_spore_bait', 1],
    ['minecraft:coal', 32],
    ['create:zinc_ingot', 16],
    ['mekanism:ingot_osmium', 16],
    ['mekanism:ingot_tin', 16],
    // 干员回收“遗留杂物”与低分物资回收均可抽到蓝图袋；五类袋覆盖全部 UDSD 蓝图。
    ['kubejs:unidentified_blueprint_bag_infantry', 1],
    ['kubejs:unidentified_blueprint_bag_heavy_weapons', 1],
    ['kubejs:unidentified_blueprint_bag_vehicle', 1],
    ['kubejs:unidentified_blueprint_bag_electronics', 1],
    ['kubejs:unidentified_blueprint_bag_defense', 1],
];

// 干员回收 Boss 的附属“垃圾表”独立于联合基地低分兜底奖励。
// documents 只能从被感染干员的遗留物资中取得，不能被回收车当作基地奖励发放。
const CORPSE_RETRIEVE_JUNK_TABLE = TRUCK_REQUEST_TABLE.concat([
    ['spore:documents', 1]

    // 干员回收副产物里的托盘/包装流体同样走统一回收池，不放在本表。
]);

// --------------------------------------------------------------------------------
// 表 8: 求援需求清单 (注意：这不是奖励！)
// 适用任务: supply_truck (紧急物资求援任务时，生成NPC索要的物品清单)
// --------------------------------------------------------------------------------
const SUPPLY_TRUCK_REQUESTS = [
    // 坦克防御复合板材
    ['create_tank_defenses:carbon_plate', 2, 8],
    ['create_tank_defenses:ceramic_plate', 2, 8],
    ['create_tank_defenses:quartz_plate', 2, 8],
    ['create_tank_defenses:electrical_conductive_plate', 2, 8],
    ['create_tank_defenses:thermal_conductive_plate', 2, 8],

    ['createadditionallogistics:lazy_shaft', 4, 16], ['createadditionallogistics:lazy_cogwheel', 4, 16], 
    ['createadditionallogistics:lazy_large_cogwheel', 2, 8], ['createadditionallogistics:flexible_shaft', 2, 8], 
    ['create:fluid_pipe', 4, 16], ['create:spout', 1, 2], ['create:encased_fan', 1, 2], 
    ['create:gearbox', 1, 4], ['create:millstone', 1, 1], ['create:smart_chute', 1, 2], 
    ['create:deployer', 1, 1], ['refinedstorage:construction_core', 1, 2], 
    ['refinedstorage:destruction_core', 1, 2], ['refinedstorage:basic_processor', 1, 4], 
    ['refinedstorage:improved_processor', 1, 4], ['refinedstorage:advanced_processor', 1, 2], 
    ['appflux:energy_processor', 1, 4], ['superbwarfare:ancient_cpu', 1, 1],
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
    ['createbigcannons:packed_guncotton', 2, 8], ['superbwarfare:high_energy_explosives', 1, 4],

    // 军用弹药与炮弹；请求的是散装弹药本体，不是弹药箱。
    ['superbwarfare:small_shell_ap', 8, 32], ['superbwarfare:small_shell_he', 8, 32],
    ['superbwarfare:small_shell_gs', 8, 32], ['superbwarfare:small_shell_aa', 8, 32],
    ['kubejs:primed_small_shell_propellant', 8, 32],
    ['superbwarfare:heavy_ammo', 16, 64], ['superbwarfare:grenade_40mm', 4, 16],
    ['superbwarfare:small_rocket', 4, 16],
    ['superbwarfare:rpg_rocket_standard', 1, 4], ['superbwarfare:rpg_rocket_tbg', 1, 4],
    ['superbwarfare:mortar_shell', 4, 16], ['superbwarfare:mortar_shell_wp', 2, 8],
    ['superbwarfare:potion_mortar_shell', 1, 4],
    ['superbwarfare:large_shell_ap', 2, 8], ['superbwarfare:large_shell_he', 2, 8],
    ['superbwarfare:large_shell_cm', 2, 8], ['superbwarfare:large_shell_gs', 2, 8],
    ['superbwarfare:large_shell_wp', 1, 4], ['superbwarfare:medium_aerial_bomb', 1, 2],
    ['superbwarfare:medium_rocket_ap', 1, 4], ['superbwarfare:medium_rocket_he', 1, 4],
    ['superbwarfare:medium_rocket_cm', 1, 4],
    ['superbwarfare:handgun_ammo', 32, 128], ['superbwarfare:rifle_ammo', 32, 128],
    ['superbwarfare:shotgun_ammo', 16, 64], ['superbwarfare:sniper_ammo', 16, 64],
    ['superbwarfare:taser_electrode', 8, 32]

    // 包装流体不再写在本清单里：它们属于「联合基地指定回收物资」，统一从
    // 00_udsd_pallet_reward_pool.js 的稀有度池抽取（物资车每次必定有 1 项来自该池）。
];

// 仅任务标准箱有此判定。普通与困难都只抽一次，类型数量不改变总概率。
const DAILY_NORMAL_WORKSHOPS = [
    'kubejs:early_create_workshop_token', 'kubejs:create_ore_starter_token',
    'kubejs:create_gravel_iron_token', 'kubejs:villager_iron_factory_token',
    'kubejs:mek_steel_workshop_token'
];

function udsdRollDailyBuilding(difficulty) {
    // 困难 9 种随机任务中 8 种发标准箱，按全部完成折合每 15 次任务一张。
    let chance = difficulty === 'expert' ? 0.075 : 0.005;
    if (difficulty === 'master' || Math.random() >= chance) return null;
    let pool = difficulty === 'expert' ? global.udsdDailyExpertBuildings : DAILY_NORMAL_WORKSHOPS;
    if (!pool || !pool.length) return null;
    return { id: pool[Math.floor(Math.random() * pool.length)], Count: 1 };
}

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
// [Bugfix] 日常任务目标物品合法性保护。
// 删除模组/物品改名后，Item.of(失效ID) 会成为空 ItemStack；
// 任何 Premium 目标一旦失效，统一替换为下界之星，避免坠机/干员回收出现“空气 x1”。
function sanitizeDailyJobItemId(itemId, context) {
    const fallback = 'minecraft:nether_star';
    let rawId = String(itemId || '');
    if (!rawId || rawId === 'minecraft:air') {
        console.warn(`[DailyJob][ItemFallback] ${context || 'unknown'} 目标为空/空气，改用 ${fallback}。raw=${rawId}`);
        return fallback;
    }

    try {
        let stack = Item.of(rawId);
        if (!stack || stack.isEmpty() || String(stack.id) === 'minecraft:air') {
            console.warn(`[DailyJob][ItemFallback] ${context || 'unknown'} 目标物品不存在，改用 ${fallback}。raw=${rawId}`);
            return fallback;
        }
    } catch (e) {
        console.warn(`[DailyJob][ItemFallback] ${context || 'unknown'} 目标物品解析失败，改用 ${fallback}。raw=${rawId}, error=${e}`);
        return fallback;
    }

    return rawId;
}

function getDisplayName(itemId) {
    let stack = Item.of(itemId);
    let name = Text.translate(stack.getItem().getDescriptionId());
    if (itemId.startsWith('ae2:')) return name.append(Text.gray(" (AE)"));
    if (itemId.startsWith('refinedstorage:')) return name.append(Text.gray(" (RS)"));
    return name;
}

const UDSD_MISSION_ENTITY_REGISTRY_KEY = 'udsdMissionEntityRegistryV1';

function udsdLoadMissionEntityRegistry(server) {
    if (!server) return [];
    try {
        let raw = server.persistentData.getString(UDSD_MISSION_ENTITY_REGISTRY_KEY);
        if (!raw) return [];
        let parsed = JSON.parse(String(raw));
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.error(`[UDSD][DailyJob] 读取任务实体注册表失败，已使用空注册表: ${e}`);
        return [];
    }
}

function udsdSaveMissionEntityRegistry(server, entries) {
    if (!server) return;
    try {
        server.persistentData.putString(
            UDSD_MISSION_ENTITY_REGISTRY_KEY,
            JSON.stringify(Array.isArray(entries) ? entries : [])
        );
        return true;
    } catch (e) {
        console.error(`[UDSD][DailyJob] 保存任务实体注册表失败: ${e}`);
    }
}

function udsdRegisterMissionEntity(entity, serverOverride) {
    if (!entity) return;
    let server = serverOverride || entity.server || (entity.level ? entity.level.server : null);
    if (!server) return;

    let uuid = entity.uuid ? entity.uuid.toString() : '';
    if (!uuid) return;

    let entries = udsdLoadMissionEntityRegistry(server);
    let next = [];
    for (let i = 0; i < entries.length; i++) {
        let old = entries[i];
        if (!old || String(old.uuid || '') === uuid) continue;
        next.push(old);
    }

    next.push({
        uuid: uuid,
        dim: String(entity.level.dimension),
        ownerUUID: String(entity.persistentData.ownerUUID || ''),
        missionType: String(entity.persistentData.missionType || ''),
        expireTime: Number(entity.persistentData.expireTime || 0)
    });
    udsdSaveMissionEntityRegistry(server, next);
}

function udsdUnregisterMissionEntity(server, uuid) {
    if (!server || !uuid) return;
    let target = String(uuid);
    let entries = udsdLoadMissionEntityRegistry(server);
    let next = entries.filter(entry => entry && String(entry.uuid || '') !== target);
    if (next.length !== entries.length) udsdSaveMissionEntityRegistry(server, next);
}

function udsdDiscardMissionEntity(entity) {
    if (!entity) return;
    let server = entity.server || (entity.level ? entity.level.server : null);
    if (entity.isAlive()) entity.discard();
    if (entity.isAlive()) {
        if (entity.persistentData && String(entity.persistentData.missionType) === 'coalition_trade')
            throw new Error('回收车任务实体未移除 ' + entity.uuid);
        return;
    }
    if (server && entity.uuid) udsdUnregisterMissionEntity(server, entity.uuid.toString());
}

function markMissionEntity(entity, player, type) {
    if (!entity) return;
    entity.persistentData.isMissionEntity = true;
    entity.persistentData.ownerUUID = player.uuid.toString();
    entity.persistentData.missionType = type;
    entity.persistentData.expireTime = type === 'coalition_trade' ? 0 : Date.now() + 900000;
    udsdRegisterMissionEntity(entity, player.server);
}

// --------------------------------------------------------------------------------
// [Bugfix] SuperbWarfare 载具库存 NBT 兼容层
// 某些载具的 Inventory 是 CompoundTag: {Items:[...], Size:102}，而不是可直接遍历的 ListTag。
// 统一解包为真正的 Items 列表，并用索引遍历规避 Rhino 对 Java/NBT 容器 .forEach() 的兼容问题。
// --------------------------------------------------------------------------------
function getEntityInventoryItems(nbt) {
    if (!nbt) return null;

    try {
        if (nbt.contains("Items")) {
            return nbt.get("Items");
        }

        if (nbt.contains("Inventory")) {
            let inventoryTag = nbt.get("Inventory");
            if (!inventoryTag) return null;

            // SuperbWarfare truck: Inventory = {Items:[...], Size:102}
            if (typeof inventoryTag.contains === 'function' && inventoryTag.contains("Items")) {
                return inventoryTag.get("Items");
            }

            // 兼容少数直接把 Inventory 写成 ListTag 的实体。
            return inventoryTag;
        }
    } catch (e) {
        console.error(`[DailyJob] 读取载具库存 NBT 失败: ${e}`);
    }

    return null;
}

function forEachNbtItemTag(listTag, callback) {
    if (!listTag || !callback) return;

    // Minecraft ListTag / Java List：优先使用 size() + get(i)，最稳定。
    if (typeof listTag.size === 'function' && typeof listTag.get === 'function') {
        let size = listTag.size();
        for (let i = 0; i < size; i++) {
            callback(listTag.get(i), i);
        }
        return;
    }

    // 兼容 KubeJS 转换后的 JS Array / array-like。
    if (typeof listTag.length === 'number') {
        for (let i = 0; i < listTag.length; i++) {
            callback(listTag[i], i);
        }
        return;
    }

    // 最后的兼容兜底；不会再对 CompoundTag 直接调用 forEach。
    if (typeof listTag.forEach === 'function') {
        listTag.forEach(callback);
    }
}

function findMissionSurface(level, centerX, centerZ, minRadius, maxRadius, circular) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    try {
        let cx = Math.floor(centerX);
        let cz = Math.floor(centerZ);
        let minSq = minRadius * minRadius;
        let maxSq = maxRadius * maxRadius;
        for (let i = 0; i < 20; i++) {
            let x, z;
            if (circular) {
                let angle = Math.random() * UDSD_TRADE_FULL_TURN;
                let radius = Math.sqrt(minSq + Math.random() * (maxSq - minSq));
                x = Math.floor(cx + Math.cos(angle) * radius);
                z = Math.floor(cz + Math.sin(angle) * radius);
                let dx = x + 0.5 - cx, dz = z + 0.5 - cz;
                let distance = dx * dx + dz * dz;
                if (!(distance >= minSq && distance <= maxSq)) continue;
            } else {
                let range = maxRadius - minRadius;
                let dirX = Math.random() < 0.5 ? -1 : 1;
                let dirZ = Math.random() < 0.5 ? -1 : 1;
                let dx = dirX * (minRadius + Math.random() * range);
                let dz = dirZ * (minRadius + Math.random() * range);
                x = Math.floor(cx + dx);
                z = Math.floor(cz + dz);
            }
            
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
function drawItemsFromTableSafe(table, times, nbtArray) {
    if (!table || table.length === 0) return;
    for (let i = 0; i < times && nbtArray.length < 27; i++) {
        let randomEntry = table[Math.floor(Math.random() * table.length)];
        let itemId = randomEntry[0];
        let maxCount = typeof randomEntry[1] === 'number' ? randomEntry[1] : 1;
        let count = 1 + Math.floor(Math.random() * maxCount);
        // 抽取物资后直接写入下一格，整箱共用同一个列表。
        nbtArray.push(`{Slot:${nbtArray.length}b, id:"${itemId}", Count:${count}b}`);
    }
}

// --------------------------------------------------------------------------------
// 辅助与生成函数：动态按分类配比生成物资箱 (最终稳定版)
// --------------------------------------------------------------------------------

// --------------------------------------------------------------------------------
// 每日任务奖励箱统一门禁与随机配额
// --------------------------------------------------------------------------------
function udsdDailyJobsDisabled(data) {
    // 旧存档没有开关时默认开启。兼容原来的数值型 NBT。
    return data.contains('dailyJobEnabled') && data.getInt('dailyJobEnabled') === 0;
}

function udsdRevokeDailyCompletion(data) {
    data.putBoolean('lastMissionSuccess', false);
    // 已出车的自动任务仍可结算货款。即使先重新开启，延迟到达的结算也不能恢复资格。
    if (data.activeMissionId === 'coalition_trade' || data.tradeSettlementJson) {
        data.putBoolean('udsdTradeDailyCancelled', true);
    }
}

function udsdSetDailyResult(data, success) {
    data.putBoolean('lastMissionSuccess', !!success && !udsdDailyJobsDisabled(data));
}

function isDailyJobRewardLocked(player) {
    if (!player || !player.persistentData) return true;
    return udsdDailyJobsDisabled(player.persistentData) || !player.persistentData.getBoolean('lastMissionSuccess');
}

function spawnDeniedDailyJobRewardBox(level, x, y, z, player) {
    let bx = Math.floor(x); let by = Math.floor(y); let bz = Math.floor(z);
    let block = level.getBlock(bx, by, bz);
    block.set('minecraft:barrel');
    block.mergeEntityData({
        Items: [{ id: 'alexscaves:guano', Count: 1, Slot: 13 }],
        CustomName: '{"text":"[联合基地] 拒绝访问","color":"red"}'
    });
    level.playSound(null, bx, by, bz, 'minecraft:block.chest.locked', 'master', 1.0, 1.0);
    if (player) {
        player.tell(Text.red("⛔ 每日任务尚未完成，联合基地拒绝发放奖励物资。"));
    }
}

function drawWeightedMissionItems(weightedTables, totalRolls, nbtArray) {
    let totalWeight = 0;
    weightedTables.forEach(entry => totalWeight += entry.weight);
    if (totalWeight <= 0) return;

    for (let i = 0; i < totalRolls; i++) {
        let roll = Math.random() * totalWeight;
        let selectedTable = weightedTables[weightedTables.length - 1].table;

        for (let j = 0; j < weightedTables.length; j++) {
            roll -= weightedTables[j].weight;
            if (roll < 0) {
                selectedTable = weightedTables[j].table;
                break;
            }
        }
        drawItemsFromTableSafe(selectedTable, 1, nbtArray);
    }
}

function spawnMissionRewardBox(level, x, y, z, player) {
    try {
        let bx = Math.floor(x); let by = Math.floor(y); let bz = Math.floor(z);

        // 所有奖励箱统一受每日任务完成状态限制。
        if (isDailyJobRewardLocked(player)) {
            spawnDeniedDailyJobRewardBox(level, bx, by, bz, player);
            return;
        }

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

        let nbtArray = []; 

        // 普通 3~10 格，困难 3~27 格，大师固定 27 格。大师不再额外抽取放不下的托盘。
        let extraRewards = [];
        if (diffStr === 'master') {
            // Master：不再用“机器堆满箱子”的方式奖励。
            // 10格通用中高阶材料 + 6格载具材料 + 4格高级载具核心/组件 + 6格弹药 + 1格Premium。
            drawItemsFromTableSafe(MATERIALS_AND_BLOCKS_TABLE, 10, nbtArray);
            drawItemsFromTableSafe(DAILY_VEHICLE_MATERIALS_TABLE, 6, nbtArray);
            drawItemsFromTableSafe(DAILY_ADVANCED_VEHICLE_MATERIALS_TABLE, 4, nbtArray);
            drawItemsFromTableSafe(AMMO_AND_SUPPLIES_TABLE, 6, nbtArray);

            if (typeof PREMIUM_REWARD_TABLE !== 'undefined') {
                let pEntry = pickDailyPremiumRewardEntry(PREMIUM_REWARD_TABLE, true);
                let pId = sanitizeDailyJobItemId(pEntry[0], 'master_reward_box');
                let pCount = 1;
                if (pEntry.length >= 3) {
                    pCount = Math.floor(Math.random() * (pEntry[2] - pEntry[1] + 1)) + pEntry[1];
                } else {
                    pCount = pEntry[1] || 1;
                }
                if (nbtArray.length < 27) {
                    nbtArray.push(`{Slot:${nbtArray.length}b, id:"${pId}", Count:${pCount}b}`);
                }
            }
        } else if (diffStr === 'expert') {
            let totalRolls = 3 + Math.floor(Math.random() * 25); // 3~27
            let building = udsdRollDailyBuilding('expert');
            if (building) {
                // 满箱时预留最后一格，避免凭证被截断。
                totalRolls = Math.min(totalRolls, 26);
                extraRewards.push(building);
            }
            // Expert：约2/3权重转向材料与繁琐载具部件；完整机器仍有，但比Normal少。
            drawWeightedMissionItems([
                { table: MATERIALS_AND_BLOCKS_TABLE, weight: 12 },
                { table: DAILY_VEHICLE_MATERIALS_TABLE, weight: 5 },
                { table: AMMO_AND_SUPPLIES_TABLE, weight: 6 },
                { table: MACHINES_TABLE, weight: 3 }
            ], totalRolls, nbtArray);
        } else {
            let totalRolls = 3 + Math.floor(Math.random() * 8);
            // 前三格保证类别覆盖。额外格加入现场补给，减少整机堆积。
            drawItemsFromTableSafe(DAILY_EARLY_MATERIALS_TABLE, 1, nbtArray);
            drawItemsFromTableSafe(DAILY_NORMAL_AMMO_TABLE, 1, nbtArray);
            drawItemsFromTableSafe(MACHINES_TABLE, 1, nbtArray);
            drawWeightedMissionItems([
                { table: DAILY_EARLY_MATERIALS_TABLE, weight: 3 },
                { table: DAILY_NORMAL_AMMO_TABLE, weight: 2 },
                { table: MACHINES_TABLE, weight: 2 },
                { table: DAILY_FIELD_SUPPLIES_TABLE, weight: 3 }
            ], totalRolls - 3, nbtArray);
            if (Math.random() < 0.02) extraRewards.push(global.udsdRollNormalSingleReward());
            let workshop = udsdRollDailyBuilding('normal');
            if (workshop) extraRewards.push(workshop);
        }

        if (diffStr === 'expert' && nbtArray.length + extraRewards.length < 27) {
            let pallet = global.udsdTryRecyclableReward(0.10, ['common', 'medium', 'rare'], 1, 1);
            if (pallet) extraRewards.push(pallet);
        }
        extraRewards.forEach(entry => {
            if (nbtArray.length < 27) {
                nbtArray.push(`{Slot:${nbtArray.length}b, id:"${entry.id}", Count:${entry.Count}b}`);
            }
        });

        let boxName = '{"text":"[联合基地] 基础补给","color":"gray"}';
        if (diffStr === 'expert') boxName = '{"text":"[联合基地] 战术补给","color":"gold"}';
        if (diffStr === 'master') boxName = '{"text":"[联合基地] 战略物资 (包含高阶组件)","color":"light_purple"}';

        let itemsString = `[${nbtArray.join(',')}]`;

        let server = player ? player.server : Utils.server;
        if (server) {
            server.runCommandSilent(`execute in ${level.dimension} run data merge block ${bx} ${by} ${bz} {CustomName:'${boxName}', Items:${itemsString}}`);
        }

        if (player) {
            player.tell(Text.green(`✔ [任务完成] 补给箱已发放，本箱包含 ${nbtArray.length} 格物资。`));
        }
    } catch (e) {
        console.error("[任务箱生成错误] " + e);
        if (player) player.tell(Text.red(`[系统故障] 物资箱生成出错: ${e}`));
    }
}

// ==========================================
//        物资车计分与物品级经济
// ==========================================

const UDSD_VINERY_WINE_PALLETS = {
    'vinery:red_wine':                'kubejs:pallet_wine_red',
    'vinery:noir_wine':               'kubejs:pallet_wine_noir',
    'vinery:strad_wine':              'kubejs:pallet_wine_strad',
    'vinery:cherry_wine':             'kubejs:pallet_wine_cherry',
    'vinery:cristel_wine':            'kubejs:pallet_wine_cristel',
    'vinery:lilitu_wine':             'kubejs:pallet_wine_lilitu',
    'vinery:jo_special_mixture':      'kubejs:pallet_wine_jo_special_mixture',
    'vinery:bolvar_wine':             'kubejs:pallet_wine_bolvar',
    'vinery:chorus_wine':             'kubejs:pallet_wine_chorus',
    'vinery:magnetic_wine':           'kubejs:pallet_wine_magnetic',
    'vinery:stal_wine':               'kubejs:pallet_wine_stal',
    'vinery:chenet_wine':             'kubejs:pallet_wine_chenet',
    'vinery:bottle_mojang_noir':      'kubejs:pallet_wine_bottle_mojang_noir',
    'vinery:glowing_wine':            'kubejs:pallet_wine_glowing',
    'vinery:solaris_wine':            'kubejs:pallet_wine_solaris',
    'vinery:mellohi_wine':            'kubejs:pallet_wine_mellohi',
    'vinery:jellie_wine':             'kubejs:pallet_wine_jellie',
    'vinery:clark_wine':              'kubejs:pallet_wine_clark',
    'vinery:villagers_fright':        'kubejs:pallet_wine_villagers_fright',
    'vinery:creepers_crush':          'kubejs:pallet_wine_creepers_crush',
    'vinery:kelp_cider':              'kubejs:pallet_wine_kelp_cider',
    'vinery:aegis_wine':              'kubejs:pallet_wine_aegis',
    'vinery:eiswein':                 'kubejs:pallet_wine_eiswein',
    'vinery:apple_wine':              'kubejs:pallet_wine_apple_wine',
    'vinery:apple_cider':             'kubejs:pallet_wine_apple_cider',
    'vinery:mead':                    'kubejs:pallet_wine_mead'
};


// 物资车：明确物品目录、半档市场及统一结算。由 patch_coalition_trade.cjs 写入 dailyjob.js。
const UDSD_TRADE_RULES = {
    normal: { name: '普通', success: 1, cap: 100, mobsMin: 4, mobsMax: 6 },
    expert: { name: '困难', success: 5, cap: 300, mobsMin: 8, mobsMax: 10 },
    master: { name: '大师', success: 10, cap: 1000, mobsMin: 12, mobsMax: 16 }
};
// 在定居点80格边界外投放；不再围绕物资车，避免向定居点内侧偏移。
const UDSD_TRADE_SPAWN_RADIUS = { min: 80, max: 88 };
// Rhino 2001.2.3 does not expose Math.PI.
const UDSD_TRADE_FULL_TURN = 6.283185307179586;
const UDSD_TRADE_RETRY_TICKS = 100;
const UDSD_TRADE_ERROR_LIMIT = 18;
const UDSD_TRADE_MISSING_RETRIES = 18;
const UDSD_TRADE_DELIVERY_ATTEMPTS = 24;

function udsdTradeCatalog() {
    let catalog = {};
    (global.udsdRecyclableRewardAll || []).forEach(raw => {
        let id = String(raw);
        if (id.indexOf('kubejs:pallet_') === 0) catalog[id] = 4; // 单位：0.05分
        if (id.indexOf('kubejs:packaged_') === 0) catalog[id] = 2;
    });
    Object.keys(UDSD_VINERY_WINE_PALLETS).forEach(id => {
        catalog[UDSD_VINERY_WINE_PALLETS[id]] = 4;
    });
    if (Object.keys(catalog).length < 30) throw new Error('物资回收目录尚未加载');
    return catalog;
}

function udsdTradeMarket(server) {
    if (!server.persistentData.udsdItemMarket) server.persistentData.udsdItemMarket = {};
    return server.persistentData.udsdItemMarket;
}

function udsdTradeMultiplier(market, id) {
    let value = market.contains(id) ? market.getDouble(id) : 1;
    return [0, 0.5, 1, 1.5, 2].includes(value) ? value : 1;
}

function udsdTradeSnapshot(server) {
    let market = udsdTradeMarket(server), result = {};
    Object.keys(udsdTradeCatalog()).forEach(id => { result[id] = udsdTradeMultiplier(market, id); });
    return result;
}

// 新闻每次抽取1～3个具体物品；只广播确实改变的物品。
function udsdTradeNews(server, inflation) {
    let ids = Object.keys(udsdTradeCatalog()), changes = [];
    let market = udsdTradeMarket(server);
    let count = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count && ids.length; i++) {
        let id = ids.splice(Math.floor(Math.random() * ids.length), 1)[0];
        let before = udsdTradeMultiplier(market, id);
        let after = inflation ? (before >= 1.5 ? 2 : 1.5) : 0.5;
        if (before === after) continue;
        market.putDouble(id, after);
        changes.push({ id: id, value: after });
    }
    let message = Text.gold('[今日物价变动] ');
    if (!changes.length) message.append(Text.gray('无物品产生变动。'));
    changes.forEach((entry, index) => {
        if (index) message.append(Text.gray('、'));
        message.append(getDisplayName(entry.id)).append(Text.yellow(` ×${entry.value.toFixed(1)}`));
    });
    server.tell(message);
}

global.triggerBadNewsInflation = server => udsdTradeNews(server, true);
global.triggerGoodNewsDeflation = server => udsdTradeNews(server, false);

function udsdTradeShowPrices(player) {
    let market = udsdTradeMarket(player.server), catalog = udsdTradeCatalog();
    let useSnapshot = player.isCrouching() && player.persistentData.activeMissionId === 'coalition_trade';
    let snapshot = useSnapshot ? JSON.parse(String(player.persistentData.tradePricesJson)) : null;
    let ids = Object.keys(catalog).filter(id => (snapshot ? snapshot[id] : udsdTradeMultiplier(market, id)) !== 1).sort();
    let pageCount = Math.max(1, Math.ceil(ids.length / 12));
    let page = Number(player.persistentData.tradePricePage || 0) % pageCount;
    player.persistentData.tradePricePage = page + 1;
    player.tell(Text.gold(`[联合基地${useSnapshot ? '本车锁定' : '实时'}物价 ${page + 1}/${pageCount}] 仅显示非×1.0物品`));
    ids.slice(page * 12, page * 12 + 12).forEach(id => {
        let multiplier = snapshot ? snapshot[id] : udsdTradeMultiplier(market, id);
        player.tell(getDisplayName(id).append(Text.yellow(` ×${multiplier.toFixed(1)} | 单件 ${(catalog[id] * 0.05 * multiplier).toFixed(2)}分`)));
    });
    if (!ids.length) player.tell(Text.gray('目前所有物品均为标准价格。'));
    player.tell(Text.gray('再次使用翻页；蹲下使用查看当前车的锁定报价。'));
}

// 货箱全部消耗；每个ID只将前50分计入总分，单品溢分独立转颗粒。
function calculateTradeValue(truck, server, settlementInventory) {
    let rules = UDSD_TRADE_RULES[String(truck.persistentData.tradeDifficulty)] || UDSD_TRADE_RULES.normal;
    let catalog = udsdTradeCatalog();
    let prices = JSON.parse(String(truck.persistentData.tradePricesJson));
    let groups = {}, order = [], tags = [];
    let inventory = settlementInventory || getEntityInventoryItems(truck.nbt);
    if (!inventory) throw new Error('无法读取物资车库存，已保留车辆等待重试');
    forEachNbtItemTag(inventory, tag => {
        let id = String(tag.getString('id')), count = Math.max(0, tag.getInt('Count'));
        if (!count) return;
        if (settlementInventory) tags.push(String(tag));
        if (!groups[id]) { groups[id] = 0; order.push(id); }
        groups[id] += count;
    });
    let result = { totalScore: 0, units: 0, xp: 0, excessUnits: 0, counts: {}, rawUnits: {}, inflated: [], rules: rules, inventoryFingerprint: settlementInventory ? JSON.stringify(tags) : null };
    let cappedSum = 0;
    order.forEach(id => {
        let multiplier = Number(prices[id]);
        let unit = catalog[id] && isFinite(multiplier) ? catalog[id] * multiplier : 0;
        let raw = groups[id] * Math.max(0, unit);
        result.counts[id] = groups[id];
        result.rawUnits[id] = raw;
        cappedSum += Math.min(raw, 1000);
        result.excessUnits += Math.max(0, raw - 1000);
        if (multiplier > 1 && raw > 1000) result.inflated.push(id);
    });
    result.units = Math.min(cappedSum, rules.cap * 20);
    result.capDiscardedUnits = Math.max(0, cappedSum - result.units);
    result.totalScore = result.units / 20;
    let outcome = udsdTradeOutcome(result);
    result.rewardRemainderUnits = outcome.remainderUnits;
    result.xp = outcome.xp;
    return result;
}

function udsdTradeThreatReduction(score) {
    if (score >= 100) return 20;
    let eligibleScore = Math.max(0, score - 10);
    return Math.floor(20 * Math.log(1 + eligibleScore / 20) / Math.log(5.5));
}

function udsdTradeOutcome(result) {
    let success = result.totalScore > result.rules.success;
    let spentUnits = result.units >= 6000 ? 6000 + Math.floor((result.units - 6000) / 2000) * 2000
        : result.units >= 2000 ? 2000 + Math.floor((result.units - 2000) / 1000) * 1000
        : Math.floor(result.units / 500) * 500;
    let remainder = success ? result.units - spentUnits : 0;
    return {
        success: success,
        rolls: success ? Math.floor(Math.min(result.units, 2000) / 500)
            + Math.floor(Math.max(0, Math.min(result.units, 6000) - 2000) / 1000)
            + Math.floor(Math.max(0, result.units - 6000) / 2000) : 0,
        remainderUnits: remainder,
        xp: success ? Math.floor(((result.excessUnits || 0) + remainder) / 20) : 0
    };
}

function udsdTradeRewardItems(rolls, xp, difficulty) {
    let items = [];
    let available = difficulty === 'expert' || difficulty === 'master' ? PREMIUM_REWARD_TABLE : DAILY_NORMAL_TRADE_TABLE;
    for (let i = 0; i < rolls; i++) {
        let entry = pickDailyPremiumRewardEntry(available, true);
        let count = entry.length >= 3 ? entry[1] + Math.floor(Math.random() * (entry[2] - entry[1] + 1)) : (entry[1] || 1);
        let id = sanitizeDailyJobItemId(entry[0], 'coalition_trade_premium');
        // 尊重物品实际堆叠上限，战术地基保持单件。
        let max = String(id).indexOf('kubejs:tactical_foundation_generator_') === 0 ? 1 : Math.max(1, Math.min(64, Item.of(id).getMaxStackSize()));
        while (count > 0) {
            let size = Math.min(max, count);
            items.push(`{id:${JSON.stringify(id)},Count:${size}b}`);
            count -= size;
        }
    }
    while (xp > 0) {
        let size = Math.min(64, xp);
        items.push(`{id:"create:experience_nugget",Count:${size}b}`);
        xp -= size;
    }
    return items;
}

function udsdTradeClearState(player) {
    let data = player.persistentData;
    ['activeMissionId', 'activeTruckUUID', 'activeVillagerUUID', 'tradeTimer', 'tradePricesJson',
        'tradeSettlementJson', 'tradeSettlementLastWarning', 'tradeSettlementFailures', 'tradeSettlementFailureTick',
        'udsdTradeOutputStarted',
        'udsdTradeManualCall', 'udsdTradeDailyCancelled'].forEach(key => data.remove(key));
    data.missionTimer = 0;
    data.missionCheckTimer = MISSION_CONFIG.checkInterval;
    udsdResetMissionVisibilityState(data);
}

// 强制终止不走结算，不补发、不回滚已写入的奖励和市场价格。先解锁，载具接口异常也不能卡住任务。
function udsdAbortPlayerMission(player, admin) {
    let data = player.persistentData, server = player.server;
    let trade = data.activeMissionId === 'coalition_trade' || !!data.tradeSettlementJson;
    let manual = data.getBoolean('udsdTradeManualCall');
    let truckId = String(data.activeTruckUUID || '');
    let ids = [truckId, String(data.activeVillagerUUID || '')];
    if (admin) ids.push(String(data.activeHeliUUID || ''), String(data.activeFugitiveUUID || ''));
    let receipt = truckId || String(data.udsdTradeThreatReceipt || '');
    if (data.tradeSettlementJson) {
        try {
            let plan = JSON.parse(String(data.tradeSettlementJson));
            receipt = truckId || String(plan.id || receipt);
            manual = manual || !!plan.manualCall;
        } catch (ignored) {} // 损坏的清单也必须能清掉。
    }
    if (admin || !manual) data.putBoolean('lastMissionSuccess', false);
    udsdTradeClearState(player);
    if (admin) {
        ['activeHeliUUID', 'activeFugitiveUUID', 'crashExplosionTimer', 'crashTargetX', 'crashTargetY',
            'crashTargetZ', 'corpseTargetItem', 'corpseTargetCount', 'forceNextMission'].forEach(key => data.remove(key));
        data.putBoolean('forceCallUsed', false);
    }
    if (trade && receipt) server.persistentData.getCompound('udsdTradePriceReceipts').remove(receipt);
    ['udsdTradeThreatReceipt', 'udsdTradeThreatBefore', 'udsdTradeThreatReduction'].forEach(key => data.remove(key));

    let owner = String(player.uuid);
    let entries = udsdLoadMissionEntityRegistry(server);
    let pending = {}, registered = {};
    entries.forEach(entry => {
        if (entry && entry.uuid) registered[entry.uuid] = true;
        if (!entry || !entry.uuid || String(entry.ownerUUID) !== owner ||
            (!admin && entry.missionType !== 'coalition_trade')) return;
        pending[entry.uuid] = entry;
    });
    ids.forEach(id => {
        if (!id || registered[id]) return;
        registered[id] = true;
        let tradeUnit = trade && (id === truckId || id === ids[1]);
        let entry = {uuid:id, ownerUUID:owner, dim:'minecraft:overworld',
            missionType:tradeUnit ? 'coalition_trade' : 'unknown',
            expireTime:tradeUnit ? 0 : Date.now() + 900000};
        pending[id] = entry;
        entries.push(entry);
    });
    let keys = Object.keys(pending);
    if (!keys.length) return true;
    // 先登记撤销意图。卸载的回收车撤销登记后由 spawned 清除。
    keys.forEach(id => { pending[id].cancelled = true; });
    let clean = udsdSaveMissionEntityRegistry(server, entries);
    let keep = entries.filter(entry => {
        if (!entry || pending[entry.uuid] !== entry) return true;
        let entity;
        try { entity = udsdLookupCancelledUnit(server, entry); }
        catch (error) {
            clean = false;
            console.error('[UDSD] 任务实体查询失败，保留撤销登记 ' + entry.uuid + ' ' + error);
            return true;
        }
        if (!entity) return entry.missionType !== 'coalition_trade';
        if (udsdDiscardCancelledUnit(entity, entry)) return false;
        clean = false;
        return true;
    });
    if (keep.length !== entries.length && !udsdSaveMissionEntityRegistry(server, keep)) clean = false;
    return clean;
}

// 查询异常和确实未加载必须分开。前者即使 expireTime 为 0 也要继续复查。
function udsdLookupCancelledUnit(server, entry) {
    let level = server.getLevel(entry.dim || 'minecraft:overworld');
    if (!level) throw new Error('任务维度不可用');
    return level.getEntity(String(entry.uuid));
}

function udsdOwnTradeUnit(entity, owner, type) {
    let tags = entity.persistentData;
    return tags && tags.isMissionEntity && String(tags.ownerUUID) === String(owner) &&
        String(tags.missionType) === 'coalition_trade' && String(entity.type) === type;
}

function udsdDiscardCancelledUnit(entity, entry) {
    try {
        let tags = entity.persistentData;
        if (!tags || !tags.isMissionEntity || String(tags.ownerUUID) !== String(entry.ownerUUID) ||
            (entry.missionType === 'coalition_trade' && !udsdOwnTradeUnit(entity, entry.ownerUUID, 'superbwarfare:truck') &&
                !udsdOwnTradeUnit(entity, entry.ownerUUID, 'minecraft:villager'))) {
            console.warn('[UDSD] 任务归属无法确认，保留待核实登记 ' + entry.uuid);
            return false;
        }
        if (entry.missionType === 'coalition_trade' && typeof entity.clearContent === 'function') {
            try { entity.clearContent(); }
            catch (error) { console.warn('[UDSD] 清空库存失败，继续移除车辆 ' + entry.uuid + ' ' + error); }
        }
        entity.discard();
        return !entity.isAlive();
    } catch (error) {
        console.error('[UDSD] 任务实体移除失败 ' + entry.uuid + ' ' + error);
        return false;
    }
}

global.udsdResetDailyMissionForAdmin = player => udsdAbortPlayerMission(player, true);

function udsdTradeTruckDestroyed(truck) {
    return truck && (!truck.isAlive() || (typeof truck.getHealth === 'function' && truck.getHealth() <= 0));
}

function udsdAbortTrade(player, reason) {
    udsdAbortPlayerMission(player, false);
    player.tell(Text.red('[回收车失败] ' + reason));
    return false;
}

function udsdTradeWaitForVehicle(player, plan) {
    plan.missingChecks = Math.max(0, Number(plan.missingChecks) || 0) + 1;
    if (plan.missingChecks >= UDSD_TRADE_MISSING_RETRIES) {
        return udsdAbortTrade(player, '回收车或专员在扣货前失联，已结束待结算任务。');
    }
    player.persistentData.tradeSettlementJson = JSON.stringify(plan);
    if (plan.missingChecks === 1) player.tell(Text.yellow('回收车或专员暂时失联，等待区块恢复。'));
    return false;
}

function udsdTradePrepareRewardBlocks(level, plan) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    let blocks = [], missing = [], occupied = {};
    // 前面已经发过的桶可能被拆走，后续补选位置也不能与其记录重叠。
    for (let i = 0; i < plan.outputIndex; i++) {
        let pos = plan.outputs[i].pos;
        if (pos) occupied[[pos.x, pos.y, pos.z].join(',')] = true;
    }
    for (let i = plan.outputIndex; i < plan.outputs.length; i++) {
        let output = plan.outputs[i], pos = output.pos;
        if (!pos) {
            missing.push(i);
            continue;
        }
        // Check every destination before materializing any reward in this batch.
        if (!level.isLoaded(new BlockPos(pos.x, pos.y, pos.z))) {
            throw new Error('请加载奖励位置所在区块，坐标 ' + [pos.x, pos.y, pos.z].join(', '));
        }
        let block = level.getBlock(pos.x, pos.y, pos.z);
        let usable = block.id === 'minecraft:air';
        if (block.id === 'minecraft:barrel') {
            let barrel = block.entity;
            if (!barrel) throw new Error('奖励木桶实体暂不可用');
            let tags = barrel.getPersistentData(), marker = plan.id + ':' + i;
            usable = tags.getString('udsdTradeOutput') === marker;
        }
        if (usable) {
            blocks[i] = block;
            occupied[[pos.x, pos.y, pos.z].join(',')] = true;
        } else {
            output.pos = null;
            missing.push(i);
        }
    }
    if (!missing.length) return blocks;

    let loaded = {};
    let maxY = Math.min(plan.y + 8, level.getMaxBuildHeight() - 1);
    let minY = Math.max(plan.y, level.getMinBuildHeight());
    let width = 11, area = width * width;
    let total = Math.max(0, maxY - minY + 1) * area;
    let start = plan.rewardScanIndex || 0;
    let end = Math.min(total, start + 192);
    let next = 0;
    for (let i = start; i < end; i++) {
        let y = minY + Math.floor(i / area);
        let x = plan.x - 5 + Math.floor((i % area) / width);
        let z = plan.z - 5 + i % width;
        if (occupied[[x, y, z].join(',')]) continue;
        let chunk = (x >> 4) + ',' + (z >> 4);
        if (loaded[chunk] === undefined) loaded[chunk] = level.isLoaded(new BlockPos(x, y, z));
        if (!loaded[chunk]) continue;
        let block = level.getBlock(x, y, z);
        if (block.id !== 'minecraft:air') continue;
        let index = missing[next++];
        plan.outputs[index].pos = { x: x, y: y, z: z };
        blocks[index] = block;
        if (next === missing.length) return blocks;
    }
    plan.rewardScanIndex = end < total ? end : 0;
    if (end >= total) throw new Error('请加载回收车结算位置并在附近留出奖励木桶空位，坐标 ' + [plan.x, plan.y, plan.z].join(', '));
    return null;
}

function udsdTradePlaceReward(level, plan, block, data) {
    let output = plan.outputs[plan.outputIndex];
    let marker = plan.id + ':' + plan.outputIndex;
    if (block.id === 'minecraft:barrel' && block.entity.getPersistentData().getString('udsdTradeOutput') === marker) {
        return;
    }
    let items = output.items.map((snbt, index) => {
        let tag = NBT.toTagCompound(snbt);
        tag.putByte('Slot', index);
        return String(tag);
    });
    let payload = NBT.toTagCompound('{Items:[' + items.join(',') + '],CustomName:' +
        JSON.stringify(JSON.stringify({ text: output.name, color: 'light_purple' })) + '}');
    if (block.id === 'minecraft:air') {
        block.set('minecraft:barrel');
        let pos = output.pos;
        block = level.getBlock(pos.x, pos.y, pos.z);
        if (block.id !== 'minecraft:barrel' || !block.entity) throw new Error('奖励木桶放置失败');
    }
    // 先在玩家数据登记，不依赖可被拆走的木桶。保存清单进度后再移除。
    data.putString('udsdTradeOutputStarted', marker);
    try {
        block.mergeEntityData(payload);
    } catch (writeError) {
        // 仅在同一次同步调用内，能确认新桶仍为空时恢复为可重试。下一刻的空桶不能证明未发放。
        let empty = false;
        try { empty = block.entity.saveWithFullMetadata().getList('Items', 10).size() === 0; }
        catch (ignored) {}
        if (empty && block.id === 'minecraft:barrel') {
            block.set('minecraft:air');
            data.remove('udsdTradeOutputStarted');
        }
        throw writeError;
    }
    let barrel = block.entity;
    // Compare the saved slots by item ID and count. Item loading can add mod-specific NBT.
    let actual = barrel.saveWithFullMetadata().getList('Items', 10);
    let expected = payload.getList('Items', 10);
    if (actual.size() !== expected.size()) throw new Error('奖励木桶库存写入不完整');
    for (let i = 0; i < expected.size(); i++) {
        let wanted = expected.getCompound(i), stored = actual.getCompound(i);
        if (stored.getByte('Slot') !== wanted.getByte('Slot') ||
            stored.getString('id') !== wanted.getString('id') || stored.getByte('Count') !== wanted.getByte('Count')) {
            throw new Error('奖励木桶库存回读与清单不符');
        }
    }
    let tags = barrel.getPersistentData();
    tags.putString('udsdTradeOutput', marker);
    barrel.setChanged();
}

function udsdTradeValidatePlan(plan, data) {
    if (!plan || typeof plan.id !== 'string' || !plan.id || plan.id.length > 64 || !plan.result || !plan.result.rules ||
        !Number.isFinite(plan.result.totalScore) || !Array.isArray(plan.result.inflated) ||
        !plan.outcome || typeof plan.outcome.success !== 'boolean' || typeof plan.cargoTaken !== 'boolean' ||
        !Array.isArray(plan.outputs) || !Number.isInteger(plan.outputIndex) || plan.outputIndex < 0 ||
        (plan.deliveryFailed ? plan.outputs.length !== 0 : plan.outputIndex > plan.outputs.length) ||
        (!plan.cargoTaken && (plan.outputIndex !== 0 || plan.effectsDone || plan.deliveryFailed)) ||
        (plan.effectsDone && plan.outputIndex < plan.outputs.length) ||
        (data.activeTruckUUID && String(data.activeTruckUUID) !== plan.id)) {
        throw new Error('结算清单或发放进度异常，已停止投放');
    }
    let result = plan.result, rules = result.rules, outcome = plan.outcome;
    if (plan.version !== 3 || !result.rawUnits || typeof result.rawUnits !== 'object' || Array.isArray(result.rawUnits) ||
        !Number.isFinite(rules.cap) || rules.cap <= 0 || !Number.isFinite(rules.success) || rules.success < 0 ||
        !Number.isFinite(result.units) || result.units < 0 || result.units > rules.cap * 20 ||
        result.totalScore !== result.units / 20 || !Number.isFinite(result.excessUnits) || result.excessUnits < 0 ||
        ![plan.x, plan.y, plan.z].every(n => Number.isInteger(n)) ||
        (plan.manualCall !== undefined && typeof plan.manualCall !== 'boolean') ||
        (plan.deliveryAttempts !== undefined && (!Number.isInteger(plan.deliveryAttempts) || plan.deliveryAttempts < 0)) ||
        (plan.rewardScanIndex !== undefined && (!Number.isInteger(plan.rewardScanIndex) || plan.rewardScanIndex < 0 || plan.rewardScanIndex >= 1089)) ||
        (plan.effectsDone !== undefined && typeof plan.effectsDone !== 'boolean') ||
        (plan.deliveryFailed !== undefined && typeof plan.deliveryFailed !== 'boolean') ||
        (plan.deliveryFailed && !(plan.deliveryAttempts >= UDSD_TRADE_DELIVERY_ATTEMPTS)) ||
        (plan.unconfirmed !== undefined && (!Number.isInteger(plan.unconfirmed) || plan.unconfirmed < 0 || plan.unconfirmed > plan.outputIndex))) {
        throw new Error('结算计分或状态参数异常');
    }
    let capped = 0, excess = 0;
    Object.keys(result.rawUnits).forEach(id => {
        let raw = result.rawUnits[id];
        if (!Number.isFinite(raw) || raw < 0) throw new Error('供货明细分数异常');
        capped += Math.min(1000, raw);
        excess += Math.max(0, raw - 1000);
    });
    if (result.units !== Math.min(capped, rules.cap * 20) || result.excessUnits !== excess)
        throw new Error('供货明细与总分不一致');
    let expected = udsdTradeOutcome(result);
    if (expected.success !== outcome.success || expected.rolls !== outcome.rolls || expected.remainderUnits !== outcome.remainderUnits ||
        expected.xp !== result.xp || expected.xp !== outcome.xp ||
        (!plan.deliveryFailed && (plan.outputs.length > 0) !== (expected.rolls > 0 || expected.xp > 0))) {
        throw new Error('结算成绩与奖励不一致，已停止发放');
    }
    let positions = {}, stacks = 0;
    for (let i = 0; i < plan.outputs.length; i++) {
        let out = plan.outputs[i];
        if (!out || (i < plan.outputIndex && !out.pos) || !Array.isArray(out.items) || !out.items.length || out.items.length > 27 ||
            out.items.some(item => typeof item !== 'string' || !item) ||
            (out.pos && ![out.pos.x, out.pos.y, out.pos.z].every(n => Number.isInteger(n)))) {
            throw new Error('奖励桶内容或坐标异常');
        }
        stacks += out.items.length;
        if (out.pos) {
            let pos = out.pos, key = [pos.x, pos.y, pos.z].join(',');
            if (positions[key] || Math.abs(pos.x - plan.x) > 5 || Math.abs(pos.z - plan.z) > 5 ||
                pos.y < plan.y || pos.y > plan.y + 8) throw new Error('奖励位置重复或超出投放范围');
            positions[key] = true;
        }
    }
    if (!plan.deliveryFailed && stacks < expected.rolls + Math.ceil(expected.xp / 64))
        throw new Error('奖励物品堆数不足');
}

// 仅作管理员核查，不是补发队列。保留最近 16 条，限制每条大小，重试时按车和桶去重。
function udsdTradeRecordReview(player, plan, reason) {
    let data = player.persistentData, output = plan.outputs[plan.outputIndex];
    let key = plan.id + ':' + plan.outputIndex;
    try {
        let list = [];
        try { list = JSON.parse(data.getString('udsdTradeReviewJson') || '[]'); } catch (ignored) {}
        if (!Array.isArray(list)) list = [];
        list = list.filter(entry => entry && entry.key !== key).slice(-15);
        list.push({key:key, time:Date.now(), reason:reason, pos:output && output.pos ? {x:output.pos.x, y:output.pos.y, z:output.pos.z} : null,
            remaining:plan.outputs.length - plan.outputIndex,
            items:output ? output.items.map(item => item.slice(0, 192)) : []});
        // NBT 字符串有字节数上限，按每 UTF-16 单元最多 3 字节保守计。
        let encoded = JSON.stringify(list);
        while (encoded.length > 16000 && list.length > 1) {
            list.shift();
            encoded = JSON.stringify(list);
        }
        if (encoded.length > 16000) {
            list[0].items = [];
            encoded = JSON.stringify(list);
        }
        data.putString('udsdTradeReviewJson', encoded);
    } catch (error) { console.error('[UDSD] 无法保存核查记录 ' + key + ' ' + error); }
    console.warn('[UDSD] 回收车核查 player=' + player.uuid + ' output=' + key +
        ' reason=' + reason + ' pos=' + JSON.stringify(output && output.pos));
}

// 一次只写一个桶。上次写入开始后若无法确认结果，记录位置供核查，其他桶照常处理。
function udsdTradeResumeOutput(player, plan) {
    let data = player.persistentData;
    let marker = data.getString('udsdTradeOutputStarted');
    if (!marker) return;
    if (!plan || !plan.cargoTaken) throw new Error('存在未核实的奖励记录，禁止重新扣货');
    if (marker === plan.id + ':' + plan.outputIndex && plan.outputIndex < plan.outputs.length) {
        udsdTradeRecordReview(player, plan, 'uncertain');
        plan.unconfirmed = (Number(plan.unconfirmed) || 0) + 1;
        plan.outputIndex++;
    } else if (!plan.deliveryFailed && marker !== plan.id + ':' + (plan.outputIndex - 1)) {
        throw new Error('奖励写入凭据与进度不符');
    }
    // 上一次写清单本身也可能报错。无论内存下标有没有推进，都先写清单再清凭据。
    data.tradeSettlementJson = JSON.stringify(plan);
    data.remove('udsdTradeOutputStarted');
}

function udsdFinishTrade(player) {
    let data = player.persistentData, server = player.server;
    let plan = data.tradeSettlementJson ? JSON.parse(String(data.tradeSettlementJson)) : null;
    if (data.tradeSettlementJson) udsdTradeValidatePlan(plan, data);
    let level = server.getLevel('minecraft:overworld');
    if (!level) throw new Error('主世界暂不可用');
    udsdTradeResumeOutput(player, plan);
    let truck = data.activeTruckUUID ? level.getEntity(String(data.activeTruckUUID)) : null;
    let villager = data.activeVillagerUUID ? level.getEntity(String(data.activeVillagerUUID)) : null;
    if (truck && !udsdOwnTradeUnit(truck, player.uuid, 'superbwarfare:truck')) {
        if (!plan || !plan.cargoTaken) throw new Error('回收车归属不符，停止扣货');
        console.warn('[UDSD] 跳过非本单车辆 ' + truck.uuid);
        truck = null;
    }
    if (villager && !udsdOwnTradeUnit(villager, player.uuid, 'minecraft:villager')) {
        if (!plan || !plan.cargoTaken) throw new Error('回收专员归属不符，停止扣货');
        console.warn('[UDSD] 跳过非本单专员 ' + villager.uuid);
        villager = null;
    }
    if (!plan || !plan.cargoTaken) {
        let hasReceipt = plan && truck && truck.persistentData.getString('udsdTradeCargoReceipt') === plan.id;
        if (!hasReceipt) {
            if (udsdTradeTruckDestroyed(truck) || (villager && !villager.isAlive())) {
                return udsdAbortTrade(player, '回收车已损毁或专员已死亡。');
            }
            if (!truck || !villager) {
                if (plan) return udsdTradeWaitForVehicle(player, plan);
                if (data.tradeTimer > 0) return false;
                throw new Error('回收车或专员未加载，无法建立结算清单');
            }
        }
        if (plan && plan.missingChecks) {
            plan.missingChecks = 0;
            data.tradeSettlementJson = JSON.stringify(plan);
        }
        let nbt = truck.nbt;
        let inventory = getEntityInventoryItems(nbt);
        if (!inventory) throw new Error('无法读取待扣除货物，已保留任务等待重试');
        let currentTags = [];
        forEachNbtItemTag(inventory, tag => { if (tag.getInt('Count') > 0) currentTags.push(String(tag)); });
        if (!plan || (!hasReceipt && JSON.stringify(currentTags) !== plan.result.inventoryFingerprint)) {
            let result = calculateTradeValue(truck, server, inventory), outcome = udsdTradeOutcome(result);
            let rewardItems = udsdTradeRewardItems(outcome.rolls, result.xp, String(truck.persistentData.tradeDifficulty));
            plan = {
                version: 3, id: String(truck.uuid), x: truck.blockX, y: truck.blockY, z: truck.blockZ,
                result: result, outcome: outcome, outputs: [], outputIndex: 0, cargoTaken: false, effectsDone: false,
                manualCall: data.getBoolean('udsdTradeManualCall')
            };
            for (let i = 0; i < rewardItems.length; i += 27) {
                plan.outputs.push({ name: '[联合基地] 特级供货员奖励与经验颗粒', items: rewardItems.slice(i, i + 27), pos: null });
            }
            udsdTradeValidatePlan(plan, data);
            data.tradeSettlementJson = JSON.stringify(plan);
        }
        if (!hasReceipt || currentTags.length) {
            let persistent = truck.persistentData.copy();
            persistent.putString('udsdTradeCargoReceipt', plan.id);
            let payload = { KubeJSPersistentData: persistent };
            if (nbt.contains('Items')) payload.Items = [];
            else {
                let inv = nbt.get('Inventory');
                if (inv && typeof inv.contains === 'function' && inv.contains('Items')) {
                    let copy = inv.copy();
                    copy.put('Items', NBT.toTagCompound('{Items:[]}').get('Items'));
                    payload.Inventory = copy;
                } else payload.Inventory = [];
            }
            truck.mergeNbt(payload);
            inventory = getEntityInventoryItems(truck.nbt);
            if (!inventory) throw new Error('扣货后无法回读物资车库存');
            let cargoRemaining = false;
            forEachNbtItemTag(inventory, tag => { if (tag.getInt('Count') > 0) cargoRemaining = true; });
            if (cargoRemaining) throw new Error('物资车库存未能清空，已保存结算清单等待重试');
        }
        if (truck.persistentData.getString('udsdTradeCargoReceipt') !== plan.id) throw new Error('扣货凭据未能保存，已保留结算等待检查');
        plan.cargoTaken = true;
        delete plan.result.inventoryFingerprint;
        data.tradeSettlementJson = JSON.stringify(plan);
    }
    if (truck && truck.isAlive()) udsdDiscardMissionEntity(truck);
    if (villager && villager.isAlive()) udsdDiscardMissionEntity(villager);
    if (plan.outputIndex < plan.outputs.length) {
        let deliveryError = null;
        // Allow about two minutes of online retries, including several full searches of the area.
        plan.deliveryAttempts = Math.max(0, Number(plan.deliveryAttempts) || 0) + 1;
        try {
            let blocks = udsdTradePrepareRewardBlocks(level, plan);
            if (blocks) {
                // Same server callback: the prepared chunks cannot unload between barrels.
                data.tradeSettlementJson = JSON.stringify(plan);
                while (plan.outputIndex < plan.outputs.length) {
                    udsdTradePlaceReward(level, plan, blocks[plan.outputIndex], data);
                    plan.outputIndex++;
                    data.tradeSettlementJson = JSON.stringify(plan);
                    data.remove('udsdTradeOutputStarted');
                }
            }
        } catch (error) {
            deliveryError = error;
            udsdTradeResumeOutput(player, plan);
            if (plan.unconfirmed) console.warn('[UDSD] 回收车投放异常 ' + error);
        }
        if (plan.outputIndex < plan.outputs.length) {
            if (plan.deliveryAttempts >= UDSD_TRADE_DELIVERY_ATTEMPTS) {
                udsdTradeRecordReview(player, plan, 'delivery_limit');
                plan.deliveryFailed = true;
                plan.outputs = [];
                delete plan.rewardScanIndex;
            }
            data.tradeSettlementJson = JSON.stringify(plan);
            if (!plan.deliveryFailed) {
                // 投放阶段沿用独立的 24 次上限，不能被通用异常计数提前截断。
                if (deliveryError) udsdTradeWarn(player, false, String(deliveryError));
                return false;
            }
        }
    }
    let manualCall = plan.manualCall || data.getBoolean('udsdTradeManualCall');
    if (!plan.effectsDone) {
        if (data.getString('udsdTradeThreatReceipt') !== plan.id) {
            let before = global.udsdThreatNumber(data.udsdThreat);
            let reduction = plan.outcome.success ? udsdTradeThreatReduction(plan.result.totalScore) : 0;
            global.udsdSetThreat(player, Math.max(0, before - reduction), false, plan.id);
        }
        plan.actualReduction = Number(data.udsdTradeThreatReduction || 0);
        if (data.contains('udsdTradeThreatBefore')) plan.threatBefore = Number(data.udsdTradeThreatBefore);
        plan.marketTargets = {};
        plan.result.inflated.forEach(id => {
            let receipt = server.persistentData.getCompound('udsdTradePriceReceipts').getCompound(plan.id);
            if (!receipt.contains(id)) {
                let before = udsdTradeMultiplier(udsdTradeMarket(server), id);
                let target = before > 1 ? Math.max(1, before - 0.5) : before;
                let update = { udsdItemMarket: {}, udsdTradePriceReceipts: {} };
                update.udsdItemMarket[id] = target;
                update.udsdTradePriceReceipts[plan.id] = {};
                update.udsdTradePriceReceipts[plan.id][id] = { before: before, target: target };
                // 价格和本次任务该品种的回落凭据同写，其他玩家/新闻再改价也不会被重试覆盖。
                server.persistentData.merge(NBT.toTagCompound(update));
                receipt = server.persistentData.getCompound('udsdTradePriceReceipts').getCompound(plan.id);
            }
            let applied = receipt.getCompound(id);
            if (applied.getDouble('before') > applied.getDouble('target')) plan.marketTargets[id] = applied.getDouble('target');
        });
        if (!manualCall && !data.getBoolean('udsdTradeDailyCancelled')) {
            udsdSetDailyResult(data, plan.outcome.success);
            data.lastCompletedMissionId = 'coalition_trade';
        }
        plan.effectsDone = true;
        data.tradeSettlementJson = JSON.stringify(plan);
    }
    // 发奖及账务已完成。即使格式化物品名称或发送提示失败，也不能再次进入结算。
    udsdTradeClearState(player);
    server.persistentData.getCompound('udsdTradePriceReceipts').remove(plan.id);
    let label = (manualCall ? '回收车结算' : '任务') + (plan.outcome.success ? '成功' : '失败');
    let rewardSummary = plan.deliveryFailed ? '奖励投放失败，未投放的奖励已取消。' :
        '特级奖励 ' + plan.outcome.rolls + ' 份，溢分经验颗粒 ' + plan.result.xp + ' 个。';
    if (plan.unconfirmed) rewardSummary = '已确认投放 ' + (plan.outputIndex - plan.unconfirmed) + ' 桶，另有 ' +
        plan.unconfirmed + ' 桶写入结果待核实，未自动补发，请联系管理员。' + (plan.deliveryFailed ? '其余未投放奖励已取消。' : '');
    else if (plan.deliveryFailed && plan.outputIndex > 0) rewardSummary += '此前已发放 ' + plan.outputIndex + ' 个木桶。';
    player.tell(Text.of(`[${label}] 供货 ${plan.result.totalScore.toFixed(2)}/${plan.result.rules.cap} 分（成功需 >${plan.result.rules.success}）；${rewardSummary}`).color(plan.outcome.success ? 'green' : 'red'));
    if (plan.outcome.success) {
        let change = Number.isFinite(plan.threatBefore) ? `（${plan.threatBefore} → ${plan.threatBefore - plan.actualReduction}）` : '';
        player.tell(Text.green(`本次供货使你的个人威胁度减少 ${plan.actualReduction} 点${change}。`));
    }
    Object.keys(plan.marketTargets).forEach(id => player.tell(getDisplayName(id).append(Text.yellow(` 全服价格回落至 ×${plan.marketTargets[id].toFixed(1)}`))));
    return true;
}

function udsdTradeWarn(player, immediate, message) {
    let data = player.persistentData, now = player.server.tickCount;
    let last = data.tradeSettlementLastWarning;
    if (immediate || !Number.isFinite(last) || now < last || now - last >= 300) {
        data.tradeSettlementLastWarning = now;
        player.tell(Text.red('[物资车结算等待] ' + message));
    }
}

function udsdTryTradeSettlement(player, immediate) {
    let state = player.persistentData, now = player.server.tickCount;
    let last = state.tradeSettlementFailureTick;
    if (Number.isFinite(last) && now >= last && now - last < UDSD_TRADE_RETRY_TICKS) {
        if (immediate) player.tell(Text.yellow('回收车刚刚结算失败，请稍后重试。'));
        return false;
    }
    try {
        return udsdFinishTrade(player);
    } catch (error) {
        let data = player.persistentData;
        if (!data.tradeSettlementJson && data.activeMissionId !== 'coalition_trade') {
            console.error('[UDSD] 回收车已结束，收尾提示异常 ' + error);
            return true;
        }
        // 独立于 JSON 保存，清单解析失败、尚未生成清单和重登都不会重置次数。
        let failures = Math.max(0, data.getInt('tradeSettlementFailures')) + 1;
        data.tradeSettlementFailureTick = now;
        data.putInt('tradeSettlementFailures', failures);
        if (failures >= UDSD_TRADE_ERROR_LIMIT) {
            console.error('[UDSD] 回收车结算终止 player=' + player.uuid + ' truck=' + data.activeTruckUUID + ' error=' + error);
            return udsdAbortTrade(player, '结算异常达到上限，任务已解除。车内货物不返还，已投放奖励保留，未投放部分取消。');
        }
        udsdTradeWarn(player, immediate, failures + '/' + UDSD_TRADE_ERROR_LIMIT + '，达到上限将终止并移除车辆。' + error);
        return false;
    }
}

function udsdTradeEnemyPosition(level, center, radius) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    // 旧存档可能只有定居点 X/Z，或某个坐标以无法转为 JS Number 的 NBT 值存在。
    // BlockPos 会把 NaN 转成 java.lang.Integer 并直接抛错，因此在进入 Java 前统一收口。
    let centerX = Number(center && center.x), centerYNumber = Number(center && center.y), centerZ = Number(center && center.z);
    if (!isFinite(centerX) || !isFinite(centerZ)) return null;
    if (!isFinite(centerYNumber)) centerYNumber = 64;
    let minSq = radius.min * radius.min;
    let maxSq = radius.max * radius.max;
    let centerY = Math.floor(centerYNumber);
    for (let attempt = 0; attempt < 20; attempt++) {
        let angle = Math.random() * UDSD_TRADE_FULL_TURN;
        let radius = Math.sqrt(minSq + Math.random() * (maxSq - minSq));
        let x = Math.floor(centerX + Math.cos(angle) * radius), z = Math.floor(centerZ + Math.sin(angle) * radius);
        let distance = (x + 0.5 - centerX) * (x + 0.5 - centerX) + (z + 0.5 - centerZ) * (z + 0.5 - centerZ);
        if (!(distance >= minSq && distance <= maxSq)) continue;
        if (!level.isLoaded(new BlockPos(x, centerY, z))) continue;
        for (let y = centerY + 8; y >= centerY - 8; y--) {
            let floor = level.getBlock(x, y - 1, z);
            if (floor.id.indexOf('air') >= 0 || /water|lava|leaves|log|ice/.test(String(floor.id))) continue;
            if (!floor.blockState.isSolid()) continue;
            if (level.getBlock(x, y, z).id !== 'minecraft:air' || level.getBlock(x, y + 1, z).id !== 'minecraft:air' || level.getBlock(x, y + 2, z).id !== 'minecraft:air') continue;
            return { x: x + 0.5, y: y, z: z + 0.5 };
        }
    }
    return null;
}

const UDSD_DAILY_JOB_SPORE_MOBS = ['spore:stalker', 'spore:spitter', 'spore:slasher'];

function udsdSpawnDailyJobSpore(level, x, y, z) {
    let id = UDSD_DAILY_JOB_SPORE_MOBS[Math.floor(Math.random() * UDSD_DAILY_JOB_SPORE_MOBS.length)];
    let mob = level.createEntity(id);
    if (!mob) return;
    mob.setPosition(x, y, z);
    mob.spawn();
}

function udsdTradeSpawnEnemies(player, truck, rules, source) {
    let data = player.persistentData;
    if (source === 'manual' && !data.getBoolean('forceCallUsed') && Math.random() >= 0.20) return;
    player.tell(Text.yellow('附近可能有被吸引的真菌敌人。'));
    let playerX = Number(player.x), playerZ = Number(player.z);
    let truckX = Number(truck && truck.x), truckY = Number(truck && truck.y), truckZ = Number(truck && truck.z);
    let settlementX = Number(data.settlementX), settlementY = Number(data.settlementY), settlementZ = Number(data.settlementZ);
    let hasSettlement = !!data.hasSettlement;
    let centerX = hasSettlement ? settlementX : playerX;
    let centerZ = hasSettlement ? settlementZ : playerZ;
    // X/Z 无效时，以物资车为基准随机向任一方向偏移 16～24 格的整数距离。
    // 每次任务只计算一次，确保本轮所有菌群共用同一投放中心。
    if (!isFinite(centerX)) centerX = truckX + (Math.random() < 0.5 ? -1 : 1) * (16 + Math.floor(Math.random() * 9));
    if (!isFinite(centerZ)) centerZ = truckZ + (Math.random() < 0.5 ? -1 : 1) * (16 + Math.floor(Math.random() * 9));
    // 菌群高度不再回退到玩家：优先有效的定居点 Y，其次物资车 Y，最终安全高度 64。
    let centerY = hasSettlement && isFinite(settlementY) ? settlementY : (isFinite(truckY) ? truckY : 64);
    // 未登记定居点的手动/管理呼叫，以呼叫时玩家位置为中心，仍不跟随车辆。
    let center = { x: centerX, y: centerY, z: centerZ };
    let count = rules.mobsMin + Math.floor(Math.random() * (rules.mobsMax - rules.mobsMin + 1));
    for (let i = 0; i < count; i++) {
        let pos = udsdTradeEnemyPosition(player.level, center, UDSD_TRADE_SPAWN_RADIUS);
        if (pos) udsdSpawnDailyJobSpore(player.level, pos.x, pos.y, pos.z);
    }
}


function spawnCrashBarrel(level, x, y, z, cargoItem, cargoCount) {
    cargoItem = sanitizeDailyJobItemId(cargoItem, 'crash_barrel');
    let bx = Math.floor(x); let by = Math.floor(y); let bz = Math.floor(z);
    let block = level.getBlock(bx, by, bz);
    block.set('minecraft:barrel');
    let nbtItems = [{ id: cargoItem, Count: cargoCount, Slot: 13 }];
    block.mergeEntityData({ Items: nbtItems, CustomName: '{"text":"[坠毁货物] 必须回收","color":"red"}' });
    level.spawnParticles('minecraft:campfire_signal_smoke', false, bx + 0.5, by + 1, bz + 0.5, 0, 0.1, 0, 0.1, 20);
}

function spawnHostageRewardBarrel(level, x, y, z, player) {
    if (isDailyJobRewardLocked(player)) {
        spawnDeniedDailyJobRewardBox(level, x, y, z, player);
        return;
    }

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

    // Expert/Master 的奖励箱至少保留 3 个物品格。
    let diffStr = player && player.persistentData ? (player.persistentData.difficultyLevel || 'normal') : 'normal';
    if (diffStr === 'expert' || diffStr === 'master') {
        nbtItems.push({
            id: 'superbwarfare:small_container', Count: 1, Slot: 13,
            tag: { BlockEntityTag: { LootTable: "superbwarfare:containers/blueprints", id: "superbwarfare:small_container" } }
        });
    }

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


// --------------------------------------------------------------------------------
// [Bugfix] 击杀类每日任务统一完成入口
// 1) 任务完成只认“当前活动任务类型”，避免 death/tick 同一时刻重复结算。
// 2) 战斗类奖励固定抬高 6 格（位于玩家建议的 5~8 格范围内），避免灾厄死亡后生成的
//    拆方块怪物第一时间把木桶打掉；固定高度也保证多箱奖励保持整齐。
// --------------------------------------------------------------------------------
function udsdCompleteEliminationMission(player, entity, type) {
    if (!player || !entity) return false;

    let data = player.persistentData;
    if (String(data.activeMissionId || '') !== String(type || '')) return false;

    // 击杀已经成立，先解锁每日任务奖励门禁。
    udsdSetDailyResult(data, true);

    let level = player.level;
    let rewardBaseY = Math.min(entity.blockY + 6, level.getMaxBuildHeight() - 2);

    if (type === 'execute_calamity') {
        spawnMissionRewardBox(level, entity.blockX, rewardBaseY, entity.blockZ, player);
        spawnMissionRewardBox(level, entity.blockX + 1, rewardBaseY, entity.blockZ, player);
        spawnHostageRewardBarrel(level, entity.blockX, rewardBaseY + 1, entity.blockZ, player);
    } else {
        spawnMissionRewardBox(level, entity.blockX, rewardBaseY, entity.blockZ, player);
    }

    player.tell(Text.aqua(`📦 战斗奖励已投放至目标死亡点上方（Y=${rewardBaseY}）。`));

    data.lastCompletedMissionId = type;
    data.missionCheckTimer = MISSION_CONFIG.checkInterval;
    data.remove('activeMissionId');
    data.remove('activeFugitiveUUID');
    data.missionTimer = 0;
    data.putBoolean('forceCallUsed', false);
    return true;
}

// ==========================================
//           3. 任务注册表
// ==========================================

// 保留原版 /summon 的装备初始化，只登记本次召出的援兵。管理员撤销任务时按归属清理。
function udsdSummonMissionGuard(player, level, id, x, y, z, fireproof) {
    let tag = 'udsd_guard_' + String(player.uuid) + '_' + String(player.server.tickCount);
    let summoned = player.server.runCommandSilent(`execute in ${level.dimension} positioned ${x} ${y} ${z} summon ${id} run tag @s add ${tag}`);
    if (!summoned) return;
    let Box = Java.loadClass('net.minecraft.world.phys.AABB');
    let box = new Box(x - 2, y - 2, z - 2, x + 2, y + 2, z + 2);
    level.getEntitiesWithin(box).forEach(mob => {
        if (String(mob.type) !== id || !mob.tags.contains(tag)) return;
        mob.removeTag(tag);
        markMissionEntity(mob, player, 'mission_guard');
        if (fireproof) mob.potionEffects.add('minecraft:fire_resistance', 2400, 0, true, false);
    });
}

const MISSION_REGISTRY = {
    'supply_truck': {
        minDifficulty: 1, 
        customRadius: { min: 64, max: 75 },
        onStart: (player, level, pos) => {
            let entity = level.createEntity('superbwarfare:truck');
            entity.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
            
            // 清单共 3~9 项，其中 1 项固定来自"联合基地指定回收物资"池（托盘/包装流体，常见档 1~6 个）；
            // 玩家只需提交其中 1~4 项，且需求项 ≤ 清单项-1（清单里至少留一项可以不交）。
            let typeCount = Math.floor(Math.random() * 7) + 3;
            let requiredCompletions = Math.floor(Math.random() * 4) + 1;
            requiredCompletions = Math.max(1, Math.min(requiredCompletions, typeCount - 1));

            let requests = []; let usedIndices = [];

            // 必定 1 项回收物资：直接写进清单，不再"替换"已有的需求项。
            if (typeof global.udsdRollRecyclableReward === 'function') {
                let recyclableRequest = global.udsdRollRecyclableReward(['common'], 1, 6);
                if (recyclableRequest) {
                    requests.push({ item: recyclableRequest.id, count: Math.max(1, recyclableRequest.Count) });
                }
            }

            if (typeof SUPPLY_TRUCK_REQUESTS !== 'undefined') {
                for (let i = requests.length; i < typeCount; i++) {
                    let idx;
                    do { idx = Math.floor(Math.random() * SUPPLY_TRUCK_REQUESTS.length); } while (usedIndices.includes(idx));
                    usedIndices.push(idx);
                    let entry = SUPPLY_TRUCK_REQUESTS[idx];
                    let rawCount = Math.floor(Math.random() * (entry[2] - entry[1] + 1)) + entry[1];
                    let count = Math.max(1, rawCount); 
                    requests.push({ item: entry[0], count: count });
                }
            } else if (requests.length === 0) {
                requests.push({ item: 'minecraft:iron_ingot', count: 8 });
            }
            typeCount = requests.length;
            requiredCompletions = Math.max(1, Math.min(requiredCompletions, Math.max(1, typeCount - 1)));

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
            if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity);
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
            if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity);
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'crash_retrieve': {
        minDifficulty: 1, customRadius: { min: 85, max: 110 },
        onStart: (player, level, posA) => {
            let cargoItem = udsdPickRetrievalTarget('crash_retrieve');
            let cargoCount = 1;

            let spawnY = Math.min(level.getMaxBuildHeight(), posA.y + 30); 
            let heli = level.createEntity('superbwarfare:ah_6');
            heli.setPosition(posA.x + 0.5, spawnY, posA.z + 0.5); heli.setMotion(0, -0.5, 0); 
            heli.setCustomName(Text.of("[失控] 运输直升机").red()); heli.setCustomNameVisible(true);
            markMissionEntity(heli, player, 'crash_retrieve'); heli.spawn();

            spawnCrashBarrel(level, posA.x, posA.y, posA.z, cargoItem, cargoCount);

            let mobCount = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < mobCount; i++) {
                let offsetX = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 3);
                let offsetZ = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 3);
                udsdSpawnDailyJobSpore(level, posA.x + 0.5 + offsetX, posA.y + 1, posA.z + 0.5 + offsetZ);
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
            if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity);
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'coalition_trade': {
        minDifficulty: 1, customRadius: { min: 85, max: 112 },
        onStart: (player, level, pos, source) => {
             let difficulty = String(player.persistentData.difficultyLevel || 'normal');
             let rules = UDSD_TRADE_RULES[difficulty] || UDSD_TRADE_RULES.normal;
             let prices = JSON.stringify(udsdTradeSnapshot(player.server));
             let truck = level.createEntity('superbwarfare:truck');
             truck.persistentData.tradeDifficulty = difficulty;
             truck.persistentData.tradePricesJson = prices;
             truck.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
             truck.setCustomName(Text.of("[联合基地] 战地回收车").gold()); truck.setCustomNameVisible(true);
             markMissionEntity(truck, player, 'coalition_trade'); truck.spawn();
             player.persistentData.activeTruckUUID = truck.uuid.toString();
             
             let villager = level.createEntity('minecraft:villager');
             villager.setPosition(pos.x + 0.5, pos.y + 1, pos.z + 0.5);
             villager.mergeNbt({ Silent: 1 }); 
             villager.setCustomName(Text.of("回收专员").yellow()); villager.setCustomNameVisible(true);
             villager.potionEffects.add('minecraft:slowness', 999999, 255, false, false); 
             villager.potionEffects.add('minecraft:resistance', 999999, 1, false, false); 
             markMissionEntity(villager, player, 'coalition_trade'); villager.spawn();
             player.persistentData.activeVillagerUUID = villager.uuid.toString();
             if (!level.getEntity(truck.uuid) || !level.getEntity(villager.uuid)) throw new Error('物资车或回收专员投放失败');

             player.persistentData.activeTruckUUID = truck.uuid.toString();
             player.persistentData.activeVillagerUUID = villager.uuid.toString();
             player.persistentData.tradeTimer = 6000;
             
             player.tell(Text.gold(`[不定项交易] 资源回收车抵达！坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
             player.tell(Text.gray(`   (将托盘货物与包装流体放入车辆，五分钟后统一结算)`));

             player.persistentData.tradePricesJson = prices;
             player.tell(Text.gold(`[供货规则] ${rules.name}：成功需超过 ${rules.success} 分，上限 ${rules.cap} 分；25分首奖，25～100分每25分一份，100～300分部分每50分一份，300分以上部分每100分一份。`));
             player.tell(Text.gray('仅接收目录内托盘与包装流体；托盘0.2分，包装流体0.1分，乘本车锁定倍率。单品最多计50分，超出每满1分转1个经验颗粒；所有入车货物一律消耗、不返还，×0只计0分；单品溢分不进总分，未满下一奖励档的有效余分也换颗粒。'));
             player.tell(Text.gray('空车或供货不足将失败。'));
             // 附加菌群投放异常不回滚已确认到位的回收车和专员。
             try {
                 udsdTradeSpawnEnemies(player, truck, rules, source || 'natural');
             } catch (err) {
                 console.warn('[DailyJob] 回收车附加菌群投放中断 player=' + player.username + ': ' + err);
             }
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            let truck = player.level.getEntity(player.persistentData.activeTruckUUID);
            let villager = player.level.getEntity(player.persistentData.activeVillagerUUID);
            if (truck && truck.isAlive()) udsdDiscardMissionEntity(truck);
            if (villager && villager.isAlive()) udsdDiscardMissionEntity(villager);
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
            
            player.tell(Text.darkRed(`[致命威胁] 警告！在附近发现超进化体感染生物！`));
            player.tell(Text.red(`   坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
            player.tell(Text.yellow(`   指挥部命令：在它造成更大破坏前立刻将其歼灭！`));
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] 超进化体已失去踪迹，区域威胁等级上升。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity);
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
                udsdSummonMissionGuard(player, level, id, Number(mx), sy, Number(mz), false);
            };
            
            spawnGuard('spore:umarmed', 2, 2); spawnGuard('spore:usurper', -2, 2); spawnGuard('spore:usurper', 2, -2); spawnGuard('spore:delusioner', -2, -2); 

            player.server.scheduleInTicks(1, event => {
                let stillActive = player.persistentData.activeMissionId === 'eliminate_vigil';
                let AABB = Java.loadClass('net.minecraft.world.phys.AABB');
                let box = new AABB(pos.x - 10, pos.y - 10, pos.z - 10, pos.x + 10, pos.y + 10, pos.z + 10);
                level.getEntitiesWithin(box).forEach(ent => {
                    if (ent.tags && ent.tags.contains(tempTag)) {
                        if (!stillActive) { ent.discard(); return; }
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
        onFail: (player, entity) => { if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity); }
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
                    udsdSummonMissionGuard(player, level, id, Number(sx), sy, Number(sz), true);
                }
            };
            
            spawnEnemy('immersiveengineering:commando', 4); spawnEnemy('immersiveengineering:bulwark', 2); spawnEnemy('immersiveengineering:fusilier', 8);
            
            player.tell(Text.darkRed(`[绝密行动] 发现被叛军主力包围的携带有我方蓝图的技术人员！`));
            player.tell(Text.red(`   坐标: `).append(Text.aqua(`[x:${Math.floor(pos.x)}, y:${Math.floor(pos.y)}, z:${Math.floor(pos.z)}]`)));
            player.tell(Text.yellow(`   指挥部：已通过轨道空投为VIP提供了一层硬化护盾 (90秒)。请立刻前往构筑防线，并在护盾失效后死守阵地！坚持5分钟！`));
        },
        onInteract: () => false,
        onFail: (player, entity) => {
            player.tell(Text.red("[任务失败] VIP阵亡。在你完成下个任务前，联合基地会拒绝你的每日物资请求。"));
            if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity);
            player.persistentData.lastMissionSuccess = false;
        }
    },
    'corpse_retrieve': {
        minDifficulty: 2, 
        customRadius: { min: 85, max: 110 },
        onStart: (player, level, posA) => {
            let targetItem = udsdPickRetrievalTarget('corpse_retrieve');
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
                        markMissionEntity(m, player, 'mission_guard');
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
            if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity);
            player.persistentData.lastMissionSuccess = false;
        }
    },
'execute_calamity': {
        minDifficulty: 3, customRadius: { min: 96, max: 112 },
        onStart: (player, level, pos) => {
            // 大师难度“击杀灾厄生物”任务候选池
            let bosses = [
                'spore:sieger',
                'spore:gazenbreacher',
                'spore:howitzer',
                'spore:hohlfresser',
                'spore:kraken',
                'spore:stahl',
                'spore:leviathan',
                'spore:verfall'
            ];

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
            if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity);
            player.persistentData.lastMissionSuccess = false;
        }
    }
};

// ==========================================
//           4. 核心逻辑
// ==========================================

// ------------------------------------------
// 运输/回收类任务关键单位：30 秒一次的“连续不可见”容错
// 适用：物资车、战地回收车、坠机回收撤离点、干员尸体回收撤离点。
// 连续第 3 次不可见才失败；如果明确收到关键单位死亡事件则立即失败。
// crash_retrieve 的坠毁直升机不是关键单位：飞机死亡/卸载/丢失都不影响任务。
// ------------------------------------------
const UDSD_MISSION_VISIBILITY_INTERVAL = 600; // 30 秒
const UDSD_MISSION_VISIBILITY_FAIL_COUNT = 3;
const UDSD_MISSION_VISIBILITY_TYPES = [
    'supply_truck',
    'coalition_trade',
    'crash_retrieve',
    'corpse_retrieve'
];

function udsdMissionUsesVisibilityGrace(missionId) {
    return UDSD_MISSION_VISIBILITY_TYPES.includes(String(missionId || ''));
}

function udsdResetMissionVisibilityState(data) {
    if (!data) return;
    data.remove('missionCriticalMissingChecks');
    data.remove('missionCriticalVisibilityTimer');
}

function udsdInitMissionVisibilityState(data) {
    if (!data) return;
    data.missionCriticalMissingChecks = 0;
    data.missionCriticalVisibilityTimer = UDSD_MISSION_VISIBILITY_INTERVAL;
}

function udsdGetMissionCriticalRefs(data) {
    let missionId = String(data.activeMissionId || '');
    let refs = [];

    if (!udsdMissionUsesVisibilityGrace(missionId)) return refs;

    // 四类任务都以卡车/撤离车作为关键任务单位。
    if (data.activeTruckUUID) {
        refs.push({ uuid: String(data.activeTruckUUID), label: missionId === 'coalition_trade' ? '回收车' : '运输/撤离车' });
    }

    // 这三类任务还要求现场村民存活；supply_truck 本身没有村民。
    if ((missionId === 'coalition_trade' || missionId === 'crash_retrieve' || missionId === 'corpse_retrieve') && data.activeVillagerUUID) {
        refs.push({ uuid: String(data.activeVillagerUUID), label: '现场人员' });
    }

    // 注意：crash_retrieve 的 activeHeliUUID 故意不加入这里。
    return refs;
}

function udsdGetEntityByUuidSafe(level, uuid) {
    if (!level || !uuid) return null;
    try { return level.getEntity(String(uuid)); } catch (e) { return null; }
}

function udsdCleanupTransportMissionEntities(player, keepCrashHeli) {
    if (!player) return;
    let data = player.persistentData;
    let level = data.activeMissionId === 'coalition_trade' ? player.server.getLevel('minecraft:overworld') : player.level;

    let truck = udsdGetEntityByUuidSafe(level, data.activeTruckUUID);
    let villager = udsdGetEntityByUuidSafe(level, data.activeVillagerUUID);
    let heli = udsdGetEntityByUuidSafe(level, data.activeHeliUUID);

    if (data.activeMissionId === 'coalition_trade' && truck && typeof truck.clearContent === 'function') truck.clearContent();
    if (truck && truck.isAlive()) udsdDiscardMissionEntity(truck);
    if (villager && villager.isAlive()) udsdDiscardMissionEntity(villager);
    if (!keepCrashHeli && heli && heli.isAlive()) udsdDiscardMissionEntity(heli);
}

function udsdFailTransportMission(player, reason) {
    if (!player) return false;
    let data = player.persistentData;
    let missionId = String(data.activeMissionId || '');
    if (!udsdMissionUsesVisibilityGrace(missionId)) return false;

    // 失败时沿用旧逻辑清理剩余任务实体；坠机本体此时也可以被回收清理。
    if (data.tradeSettlementJson) return false;
    let manualCall = missionId === 'coalition_trade' && data.getBoolean('udsdTradeManualCall');
    let message = reason || '关键任务单位失去信号。';
    player.tell(Text.red((manualCall ? '[回收车失败] ' : '[任务失败] ') + message +
        (manualCall ? '' : ' 在你完成下个任务前，联合基地会拒绝你的每日物资请求。')));
    if (missionId === 'coalition_trade') {
        udsdAbortPlayerMission(player, false);
        return true;
    }
    udsdCleanupTransportMissionEntities(player, false);
    if (!manualCall) data.lastMissionSuccess = false;
    data.missionCheckTimer = MISSION_CONFIG.checkInterval;
    data.remove('activeMissionId');
    data.remove('activeTruckUUID');
    data.remove('activeHeliUUID');
    data.remove('activeVillagerUUID');
    data.remove('tradeTimer');
    data.remove('crashExplosionTimer');
    data.remove('crashTargetX');
    data.remove('crashTargetY');
    data.remove('crashTargetZ');
    data.missionTimer = 0;
    udsdResetMissionVisibilityState(data);
    return true;
}

// 每秒被主循环调用，但只有计时归零时才真正查询一次关键单位。
// 返回：'not_due' / 'visible' / 'invisible' / 'failed'
function udsdTickTransportMissionVisibility(server, player) {
    let data = player.persistentData;
    let missionId = String(data.activeMissionId || '');
    if (!udsdMissionUsesVisibilityGrace(missionId)) return 'not_due';

    let timer = Number(data.missionCriticalVisibilityTimer);
    if (!isFinite(timer) || timer <= 0 || timer > UDSD_MISSION_VISIBILITY_INTERVAL) {
        timer = UDSD_MISSION_VISIBILITY_INTERVAL;
    }
    timer -= 20;
    data.missionCriticalVisibilityTimer = timer;
    if (timer > 0) return 'not_due';
    data.missionCriticalVisibilityTimer = UDSD_MISSION_VISIBILITY_INTERVAL;

    let refs = udsdGetMissionCriticalRefs(data);
    if (refs.length === 0) {
        // 理论上不应出现；把“没有任何关键 UUID”也视为一次不可见，而不是瞬间失败。
        refs.push({ uuid: '', label: '关键任务单位' });
    }

    let invisibleLabels = [];
    for (let ref of refs) {
        let entity = udsdGetEntityByUuidSafe(player.level, ref.uuid);

        // 如果实体对象仍可取得但明确已经死亡，属于“检测到死亡”，立即失败。
        if (entity && !entity.isAlive()) {
            udsdFailTransportMission(player, `${ref.label}已确认损毁/死亡。`);
            return 'failed';
        }

        // getEntity 返回 null 时无法区分“区块未加载”和“实体暂时不在实体表”；
        // 两种情况都按用户要求只累计不可见次数，不立即失败。
        if (!entity) invisibleLabels.push(ref.label);
    }

    if (invisibleLabels.length === 0) {
        let oldMissing = Number(data.missionCriticalMissingChecks || 0);
        if (oldMissing > 0) {
            player.statusMessage = Text.green('✔ 任务关键单位已重新进入目标区域监测范围，不可见计数已清零。');
        }
        data.missionCriticalMissingChecks = 0;
        return 'visible';
    }

    let missing = Number(data.missionCriticalMissingChecks || 0) + 1;
    if (!isFinite(missing) || missing < 1) missing = 1;
    data.missionCriticalMissingChecks = missing;

    if (missing >= UDSD_MISSION_VISIBILITY_FAIL_COUNT) {
        udsdFailTransportMission(player, `关键任务单位连续 ${missing} 次不可见，联合基地判定目标已经丢失。`);
        return 'failed';
    }

    let labelText = invisibleLabels.join('、');
    player.statusMessage = Text.red(`⚠ 警告，${labelText}在目标区域累计 ${missing} 次不可见，第3次不可见将判定任务失败！`);
    return 'invisible';
}

// 坠机回收成功结算时，不直接把仍存在的飞机静默删除。
// 先用爆炸伤害尝试触发 SuperbWarfare 自己的载具损毁/爆炸流程；
// 两 Tick 后如果飞机居然还活着，再直接 discard() 作为最终清理兜底。
function udsdDestroyCrashHeliByDamage(player) {
    if (!player || !player.persistentData.activeHeliUUID) return false;
    let uuid = String(player.persistentData.activeHeliUUID);
    let heli = udsdGetEntityByUuidSafe(player.level, uuid);
    if (!heli || !heli.isAlive()) return false;

    let server = player.server;
    server.runCommandSilent(`damage ${uuid} 100000 minecraft:explosion`);

    server.scheduleInTicks(2, () => {
        let current = udsdGetEntityByUuidSafe(player.level, uuid);
        if (current && current.isAlive()) {
            udsdDiscardMissionEntity(current);
        }
    });
    return true;
}

// 兼容更新前已经生成的旧坠机任务：原目标物品若因删模组而失效，会静默改为下界之星。
// 尽量在原坠机点把同数量下界之星补回货桶；全过程不向玩家发送“任务修复”广播。
function repairActiveCrashFallbackCargo(player, count) {
    if (!player || String(player.persistentData.activeMissionId || '') !== 'crash_retrieve') return;

    let data = player.persistentData;
    let x = Number(data.crashTargetX);
    let y = Number(data.crashTargetY);
    let z = Number(data.crashTargetZ);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;

    let bx = Math.floor(x);
    let by = Math.floor(y);
    let bz = Math.floor(z);
    let block = player.level.getBlock(bx, by, bz);
    let blockId = String(block.id || '');
    let airLike = blockId === 'minecraft:air' || blockId === 'minecraft:cave_air' || blockId === 'minecraft:void_air';

    // 只恢复原货桶或已经变成空气的位置，绝不覆盖玩家后来放置的其他方块。
    if (blockId === 'minecraft:barrel' || airLike) {
        if (blockId !== 'minecraft:barrel') block.set('minecraft:barrel');
        let safeCount = Math.max(1, Math.min(64, Number(count) || 1));
        block.mergeEntityData({
            Items: [{ id: 'minecraft:nether_star', Count: safeCount, Slot: 13 }],
            CustomName: '{"text":"[坠毁货物] 任务修复补发","color":"light_purple"}'
        });
        console.warn(`[DailyJob][CrashRepair] 已在 (${bx},${by},${bz}) 为 ${player.username} 补发 minecraft:nether_star x${safeCount}`);
    } else {
    }
}

function checkTruckAndProcess(player, truckEntity) {
    let requests = [];
    if (truckEntity.persistentData.requestsJson) {
        try { requests = JSON.parse(truckEntity.persistentData.requestsJson); } catch (e) { return; }
    } else if (truckEntity.persistentData.requests) {
        requests = truckEntity.persistentData.requests;
    }

    if (!requests || requests.length === 0) return;

    // 兼容已经生成、随后因删模组而失效的运输/回收任务。
    // 若请求目标已变为空物品，则在检查进度前把目标改为下界之星，并写回车辆数据。
    let repairedRequest = false;
    let repairedCrashCount = 1;
    requests.forEach(req => {
        let safeId = sanitizeDailyJobItemId(req.item, 'active_truck_request');
        if (safeId !== String(req.item || '')) {
            req.item = safeId;
            repairedCrashCount = Number(req.count) || 1;
            repairedRequest = true;
        }
    });
    if (repairedRequest) {
        try { truckEntity.persistentData.requestsJson = JSON.stringify(requests); } catch (e) {}
        repairActiveCrashFallbackCargo(player, repairedCrashCount);
    }

    let nbt = truckEntity.nbt;
    if (!nbt || (!nbt.contains("Items") && !nbt.contains("Inventory"))) return;

    let inventoryList = getEntityInventoryItems(nbt);
    if (!inventoryList) return;
    
    let requiredCompletions = truckEntity.persistentData.requiredCompletions || requests.length;
    let satisfiedCount = 0;

    requests.forEach(req => {
        let reqItem = req.item; let reqTotal = req.count; let currentFound = 0;
        forEachNbtItemTag(inventoryList, tag => { if (tag.getString("id") == reqItem) currentFound += tag.getInt("Count"); });
        if (currentFound >= reqTotal) satisfiedCount++;
    });

    let allSatisfied = satisfiedCount >= requiredCompletions; 
    let statusMsg = Text.of(`§e[进度: ${satisfiedCount}/${requiredCompletions}项] `);

    requests.forEach((req, index) => {
        let reqItem = req.item; let reqTotal = req.count; let currentFound = 0;
        forEachNbtItemTag(inventoryList, tag => { if (tag.getString("id") == reqItem) currentFound += tag.getInt("Count"); });

        let nameWithTag = getDisplayName(reqItem);
        let color = currentFound >= reqTotal ? "§a" : "§c";
        statusMsg.append(nameWithTag).append(Text.of(`: ${color}${currentFound}§7/§e${reqTotal} `));
        if (index < requests.length - 1) statusMsg.append(Text.of(" | "));
    });

    if (allSatisfied) {
        player.level.playSound(null, truckEntity.blockX, truckEntity.blockY, truckEntity.blockZ, 'minecraft:entity.player.levelup', 'master', 1.0, 1.0);
        player.level.playSound(null, truckEntity.blockX, truckEntity.blockY, truckEntity.blockZ, 'minecraft:entity.minecart.riding', 'master', 1.0, 0.5);
        
        // 任务判定已经完成，先解锁奖励，再生成箱子。
        udsdSetDailyResult(player.persistentData, true);
        spawnMissionRewardBox(player.level, truckEntity.blockX, truckEntity.blockY, truckEntity.blockZ, player);
        udsdDiscardMissionEntity(truckEntity);
        
        // 坠机回收：飞机本身不是任务成败条件；如果结算时仍能找到，就通过真实伤害将其击毁。
        if (player.persistentData.activeMissionId === 'crash_retrieve' && player.persistentData.activeHeliUUID) {
            udsdDestroyCrashHeliByDamage(player);
        }
        if (player.persistentData.activeVillagerUUID) { let villager = udsdGetEntityByUuidSafe(player.level, player.persistentData.activeVillagerUUID); if (villager && villager.isAlive()) udsdDiscardMissionEntity(villager); }


        // 【新增】记录上一次完成的任务类型
        if (player.persistentData.activeMissionId !== 'supply_truck') player.persistentData.putBoolean('forceCallUsed', false);
        player.persistentData.lastCompletedMissionId = player.persistentData.activeMissionId;

        player.persistentData.missionCheckTimer = MISSION_CONFIG.checkInterval;
        player.persistentData.remove('activeMissionId'); player.persistentData.remove('activeTruckUUID');
        player.persistentData.remove('activeHeliUUID'); player.persistentData.remove('activeVillagerUUID');
        udsdResetMissionVisibilityState(player.persistentData);
        player.persistentData.remove('missionTimer');
    } else {
        if (player.distanceToSqr(truckEntity) < 100) player.statusMessage = statusMsg;
    }
}

EntityEvents.spawned(event => {
    let e = event.entity;
    if (e.persistentData && e.persistentData.isMissionEntity) {
        let trade = String(e.persistentData.missionType) === 'coalition_trade';
        // Trade entities belong to a player task, so wall time cannot expire them.
        let record = udsdLoadMissionEntityRegistry(event.server).find(entry => entry && entry.uuid === String(e.uuid));
        if (trade && record && !record.cancelled) return;
        let expireTime = e.persistentData.expireTime;
        if (record && record.cancelled) {
            event.server.scheduleInTicks(1, () => {
                if (udsdDiscardCancelledUnit(e, record)) udsdUnregisterMissionEntity(event.server, record.uuid);
            });
        } else if (trade || !expireTime || Date.now() > expireTime) {
            event.server.scheduleInTicks(1, () => {
                if (e && e.isAlive()) udsdDiscardMissionEntity(e);
            });
        } else {
            // 新生成和区块重新加载的任务实体都自愈登记，避免注册表与实体状态脱节。
            udsdRegisterMissionEntity(e, event.server);
        }
    }
});

EntityEvents.death(event => {
    let e = event.entity;
    if (!e || !e.persistentData || !e.persistentData.isMissionEntity) return;
    udsdUnregisterMissionEntity(
        event.server || e.server || (e.level ? e.level.server : null),
        e.uuid.toString()
    );
});

// 仅在服务器启动时扫描一次主世界，用于迁移优化前已经存在的任务实体。
// 日常的 10 秒清理不再遍历世界实体表。
ServerEvents.loaded(event => {
    let server = event.server;
    let overworld = server.getLevel('minecraft:overworld');
    if (!overworld) return;

    let entries = udsdLoadMissionEntityRegistry(server);
    let byUuid = {};
    entries.forEach(entry => {
        if (entry && entry.uuid) byUuid[String(entry.uuid)] = entry;
    });

    let changed = false;
    overworld.getEntities().forEach(e => {
        if (!e || !e.persistentData || !e.persistentData.isMissionEntity || !e.uuid) return;
        if (String(e.persistentData.missionType) === 'coalition_trade') return;
        let uuid = e.uuid.toString();
        if (byUuid[uuid] && byUuid[uuid].cancelled) return;
        byUuid[uuid] = {
            uuid: uuid,
            dim: String(e.level.dimension),
            ownerUUID: String(e.persistentData.ownerUUID || ''),
            missionType: String(e.persistentData.missionType || ''),
            expireTime: Number(e.persistentData.expireTime || 0)
        };
        changed = true;
    });

    if (changed) udsdSaveMissionEntityRegistry(server, Object.keys(byUuid).map(uuid => byUuid[uuid]));
});

ServerEvents.tick(event => {
    try {
    if (event.server.tickCount % 200 === 0) {
        let server = event.server;
        let now = Date.now();
        let entries = udsdLoadMissionEntityRegistry(server);
        let next = [];
        let seen = {};
        let changed = false;
        let tradeOwners = null;

        for (let i = 0; i < entries.length; i++) {
            let entry = entries[i];
            let uuid = entry ? String(entry.uuid || '') : '';
            if (!uuid || seen[uuid]) {
                changed = true;
                continue;
            }
            seen[uuid] = true;

            if (entry.cancelled) {
                let unit;
                try { unit = udsdLookupCancelledUnit(server, entry); }
                catch (error) { next.push(entry); continue; }
                // 无法核实归属时保留登记交给管理员复查，避免每轮误删或刷屏。
                if (unit ? (!unit.persistentData || !unit.persistentData.isMissionEntity ||
                    String(unit.persistentData.ownerUUID) !== String(entry.ownerUUID) ||
                    !udsdDiscardCancelledUnit(unit, entry)) : Number(entry.expireTime) > now) next.push(entry);
                else changed = true;
                continue;
            }
            if (entry.missionType === 'coalition_trade') {
                if (!tradeOwners) {
                    tradeOwners = {};
                    server.players.forEach(player => { tradeOwners[String(player.uuid)] = player.persistentData; });
                }
                let owner = tradeOwners[entry.ownerUUID];
                if (!owner || (owner.activeMissionId === 'coalition_trade' &&
                    (String(owner.activeTruckUUID) === uuid || String(owner.activeVillagerUUID) === uuid))) {
                    next.push(entry);
                } else {
                    entry.cancelled = true;
                    changed = true;
                    try {
                        let orphan = udsdLookupCancelledUnit(server, entry);
                        if (orphan && !udsdDiscardCancelledUnit(orphan, entry)) next.push(entry);
                    } catch (error) { next.push(entry); }
                }
                continue;
            }

            let dim = String(entry.dim || 'minecraft:overworld');
            let expireTime = Number(entry.expireTime || 0);
            let level = server.getLevel(dim);
            let entity = null;
            if (level) {
                try { entity = level.getEntity(uuid); } catch (ignored) { entity = null; }
            }

            if (entity) {
                if (!entity.isAlive() || !entity.persistentData || !entity.persistentData.isMissionEntity) {
                    changed = true;
                    continue;
                }

                let entityExpireTime = Number(entity.persistentData.expireTime || 0);
                if (entityExpireTime !== expireTime) {
                    expireTime = entityExpireTime;
                    changed = true;
                }

                if (!expireTime || now > expireTime) {
                    if (entity.isAlive()) entity.discard();
                    changed = true;
                    continue;
                }

                next.push({
                    uuid: uuid,
                    dim: String(entity.level.dimension),
                    ownerUUID: String(entity.persistentData.ownerUUID || entry.ownerUUID || ''),
                    missionType: String(entity.persistentData.missionType || entry.missionType || ''),
                    expireTime: expireTime
                });
                continue;
            }

            // 未加载的实体暂时保留；一旦超时便移出注册表。
            // 它以后若随区块加载，spawned 事件仍会根据实体自身 expireTime 将其删除。
            if (!expireTime || now > expireTime) {
                changed = true;
                continue;
            }
            next.push(entry);
        }

        if (changed || next.length !== entries.length) {
            udsdSaveMissionEntityRegistry(server, next);
        }
    }

    } catch (error) {
        console.error('[UDSD] 每日任务实体登记清理异常 ' + error);
    }
    if (event.server.tickCount % 20 != 0) return;
    event.server.players.forEach(player => {
        try { udsdTickPlayerMission(event, player); }
        catch (error) {
            try { global.udsdLogTickError('events/dailyjob.js ' + player.username, error); }
            catch (ignored) { console.error('[UDSD] 每日任务异常 ' + player.username + ' ' + error); }
        }
    });
});

function udsdTickPlayerMission(event, player) {
        let data = player.persistentData;
        // 兼容脚本热重载时仍在线的旧存档玩家。手动车和待结算事务照常处理。
        if (udsdDailyJobsDisabled(data) && data.getBoolean('lastMissionSuccess')) udsdRevokeDailyCompletion(data);
        // Spread retry work across the five one-second slots in each retry interval.
        let retryDue = event.server.tickCount % UDSD_TRADE_RETRY_TICKS === (player.getId() % 5) * 20;
        if (data.tradeSettlementJson) {
            if (retryDue) udsdTryTradeSettlement(player);
            return;
        }
        if (player.level.dimension != 'minecraft:overworld') return;
        // 【新增】判断玩家是否处于袭击或终局之战的暂停状态
        let isDailyJobPaused = data.dailyJobPaused || event.server.persistentData.globalDailyJobPaused;
        if (typeof data.missionCheckTimer !== 'number' || isNaN(data.missionCheckTimer)) data.missionCheckTimer = MISSION_CONFIG.checkInterval;
        if (typeof data.missionTimer !== 'number' || isNaN(data.missionTimer)) data.missionTimer = 0;

        // 运输/回收类任务：关键单位不再因为一次 getEntity(null) 立刻失败。
        // 每 30 秒累计一次不可见；第 3 次连续不可见才失败。明确死亡则由 death 事件立即处理。
        if (udsdMissionUsesVisibilityGrace(data.activeMissionId) && !(data.activeMissionId === 'coalition_trade' && isDailyJobPaused)) {
            let visibilityState = udsdTickTransportMissionVisibility(event.server, player);
            if (visibilityState === 'failed') return;
        }

        if ((data.activeMissionId == 'supply_truck' || data.activeMissionId == 'crash_retrieve' || data.activeMissionId == 'corpse_retrieve') && data.activeTruckUUID) {
            let truck = udsdGetEntityByUuidSafe(player.level, data.activeTruckUUID);

            // 运输车/撤离车暂时不可见时只等待下一轮 30 秒监测，不再瞬间失败。
            if (truck && truck.isAlive()) {
                checkTruckAndProcess(player, truck);
            }
        }

        if (data.activeMissionId === 'coalition_trade') {
            let truck = udsdGetEntityByUuidSafe(player.level, data.activeTruckUUID);
            if (!Number.isFinite(data.tradeTimer)) data.tradeTimer = 6000;
            let expiresNow = data.tradeTimer > 0 && data.tradeTimer <= 20;
            if (data.tradeTimer > 0 && !isDailyJobPaused) data.tradeTimer = Math.max(0, data.tradeTimer - 20);
            if (data.tradeTimer <= 0 && !isDailyJobPaused) {
                if (expiresNow || retryDue) udsdTryTradeSettlement(player);
                return;
            }
            // 倒计时先推进。载具接口异常不能阻止到期后进入有重试上限的结算。
            let destroyed = false;
            try { destroyed = udsdTradeTruckDestroyed(truck); }
            catch (error) { return; }
            if (destroyed) {
                udsdFailTransportMission(player, '物资车已损毁，车内货物全部损失。');
                return;
            }
            if (truck && player.distanceToSqr(truck) <= 100) {
                try {
                    let result = calculateTradeValue(truck, event.server), outcome = udsdTradeOutcome(result);
                    player.statusMessage = Text.gold(`供货 ${result.totalScore.toFixed(2)}/${result.rules.cap} | 成功需 >${result.rules.success} | 特级奖励 ${outcome.rolls}份 | 溢分颗粒 ${result.xp} | 剩余 ${Math.max(0, Math.ceil(data.tradeTimer / 20))}秒`);
                } catch (error) {
                    player.statusMessage = Text.yellow('物资车库存或锁定报价暂无法读取');
                }
            }
            return;
        }

        if (data.activeMissionId === 'eliminate_fugitive' && data.activeFugitiveUUID) {
            let fugitive = player.level.getEntity(data.activeFugitiveUUID);
            if (fugitive && fugitive.isAlive()) handleFugitiveCombat(player, fugitive);
        }

        if (data.activeMissionId === 'eliminate_vigil' && data.activeFugitiveUUID) {
            let vigil = udsdGetEntityByUuidSafe(player.level, data.activeFugitiveUUID);

            // [Bugfix] “消灭观测体”任务不能把目标死亡本身判定为失败。
            // death 事件是主要成功入口；如果 tick 恰好先观察到“实体对象仍存在但已死亡”，
            // 则直接走同一个幂等完成函数。若暂时 getEntity(null)（钻地/区块切换/死亡移除窗口），
            // 不再立即判失败，而是等待 death 事件或最终任务超时。
            if (vigil && !vigil.isAlive()) {
                if (udsdCompleteEliminationMission(player, vigil, 'eliminate_vigil')) return;
            }
        }

        if (data.activeMissionId === 'protect_hostage') {
            let villager = player.level.getEntity(data.activeVillagerUUID);
            if (!villager || !villager.isAlive()) {
                player.tell(Text.red("[系统] 人质生命体征消失，任务失败。联合基地会拒绝你的每日物资请求。"));
                if (villager && villager.isAlive()) udsdDiscardMissionEntity(villager);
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
                udsdSetDailyResult(data, true);
                spawnMissionRewardBox(player.level, villager.blockX, villager.blockY, villager.blockZ, player);
                spawnHostageRewardBarrel(player.level, villager.blockX, villager.blockY + 1, villager.blockZ, player);
                udsdDiscardMissionEntity(villager);
                

                // 【新增】记录上一次完成的任务类型
                data.putBoolean('forceCallUsed', false);
                data.lastCompletedMissionId = 'protect_hostage';

                data.missionCheckTimer = MISSION_CONFIG.checkInterval;
                data.remove('activeMissionId'); data.remove('activeVillagerUUID'); data.missionTimer = 0;
                return; 
            }
        }
        
        if (data.activeMissionId) {
            if (!isDailyJobPaused) { // 【修改】仅在非暂停状态下增加时间
                data.missionTimer += 20;
            }
            if (data.missionTimer >= MISSION_CONFIG.duration && data.activeMissionId !== 'coalition_trade') {
                udsdTimeoutDailyMission(player);
            }
            return;
        }

        if (!udsdDailyJobsDisabled(data)) {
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
}

// 替换原有的 triggerMission 函数
function triggerMission(player, settlement, source) {
    if (player.persistentData.activeMissionId || player.persistentData.tradeSettlementJson) return false;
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

    let pos = findMissionSurface(player.level, settlement.x, settlement.z, minR, maxR, key === 'coalition_trade');
    
    // ==========================================
    // 新增：当 20 次寻路均未找到合法坐标时的处理
    // ==========================================
    if (!pos) {
        player.tell(Text.red("20次搜索内没有找到合法固态地面，任务目标丢失，任务失败"));
        player.tell(Text.red(key === "coalition_trade" ? "请确认目标区域的区块已加载，且有可用地表后重试。" : "请改善定居点附近地形状况后重试"));
        player.persistentData.lastMissionSuccess = false; // 记录失败惩罚
        return; 
    }
    
    return udsdStartDailyMission(player, key, pos, source || 'natural');
}

function udsdStartDailyMission(player, key, pos, source) {
    let data = player.persistentData;
    let manualCall = key === 'coalition_trade' && source === 'manual';
    if (!manualCall && udsdDailyJobsDisabled(data)) return false;
    try {
        if (key === 'coalition_trade') {
            data.remove('tradeSettlementFailures');
            data.remove('tradeSettlementFailureTick');
            data.remove('udsdTradeOutputStarted');
        }
        if (manualCall) data.putBoolean('udsdTradeManualCall', true);
        MISSION_REGISTRY[key].onStart(player, player.level, pos, source);
        data.activeMissionId = key;
        data.missionTimer = 0;
        if (udsdMissionUsesVisibilityGrace(key)) udsdInitMissionVisibilityState(data);
        else udsdResetMissionVisibilityState(data);
        return true;
    } catch (err) {
        udsdCleanupTransportMissionEntities(player, false);
        if (key === 'coalition_trade') udsdTradeClearState(player);
        if (!manualCall) data.lastMissionSuccess = false;
        player.tell(Text.red('任务启动失败: ' + err));
        return false;
    }
}

function udsdTimeoutDailyMission(player) {
    if (!safeClearMission(player)) return false;
    player.persistentData.missionCheckTimer = MISSION_CONFIG.checkInterval;
    player.tell(Text.red('[系统] 任务响应超时。'));
    return true;
}

// 统一安全清理与紧急结算。
function safeClearMission(player) {
    let data = player.persistentData;
    
    if (!data.activeMissionId && !data.tradeSettlementJson) return true;

    if (data.tradeSettlementJson) {
        player.tell(Text.yellow('回收车正在结算，系统会自动重试。'));
        return false;
    }
    if (data.activeMissionId === 'coalition_trade') {
        let completed = udsdTryTradeSettlement(player, true);
        if (!completed && data.tradeSettlementJson) player.tell(Text.yellow('回收车正在结算，系统会自动重试。'));
        else if (!completed && data.activeMissionId === 'coalition_trade') player.tell(Text.yellow('车辆或专员暂时不可见，待恢复后再结算。'));
        return completed;
    }

    data.lastMissionSuccess = false;
    ['activeTruckUUID', 'activeFugitiveUUID', 'activeHeliUUID', 'activeVillagerUUID'].forEach(key => {
        let entity = udsdGetEntityByUuidSafe(player.level, data[key]);
        if (entity && entity.isAlive()) udsdDiscardMissionEntity(entity);
        data.remove(key);
    });
    data.remove('activeMissionId');
    data.remove('tradeTimer');
    udsdResetMissionVisibilityState(data);
    data.missionTimer = 0;
    return true;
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

// 运输/回收类任务：如果关键卡车/村民被明确检测为死亡，立即失败。
// crash_retrieve 的运输直升机(activeHeliUUID)故意排除：飞机炸毁不影响任务。
EntityEvents.death(event => {
    let entity = event.entity;
    if (!entity || !entity.persistentData || !entity.persistentData.isMissionEntity) return;

    let ownerUUID = String(entity.persistentData.ownerUUID || '');
    if (!ownerUUID) return;

    let player = event.level.players.find(p => p.uuid.toString() == ownerUUID);
    if (!player && event.server) player = event.server.players.find(p => p.uuid.toString() == ownerUUID);
    if (!player) return;

    let data = player.persistentData;
    let missionId = String(data.activeMissionId || '');
    if (!udsdMissionUsesVisibilityGrace(missionId)) return;

    let deadUuid = String(entity.uuid);
    let isCriticalTruck = data.activeTruckUUID && deadUuid === String(data.activeTruckUUID);
    let isCriticalVillager = data.activeVillagerUUID && deadUuid === String(data.activeVillagerUUID) &&
        (missionId === 'coalition_trade' || missionId === 'crash_retrieve' || missionId === 'corpse_retrieve');

    if (!isCriticalTruck && !isCriticalVillager) return;

    let label = isCriticalTruck ? (missionId === 'coalition_trade' ? '回收车' : '运输/撤离车') : '现场人员';
    udsdFailTransportMission(player, `${label}已确认被摧毁/死亡。`);
});

EntityEvents.death(event => {
    let entity = event.entity;
    
    if (entity.persistentData && entity.persistentData.isMissionEntity) {
        let ownerUUID = entity.persistentData.ownerUUID;
        let type = entity.persistentData.missionType;
        let player = event.level.players.find(p => p.uuid.toString() == ownerUUID);
        if (!player && event.server) player = event.server.players.find(p => p.uuid.toString() == ownerUUID);

        if (type === 'corpse_retrieve_target') {
            let itemA = sanitizeDailyJobItemId(entity.persistentData.rewardItem, 'corpse_retrieve_drop');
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
                // 干员遗物保留探索布局：核心物资固定中央，杂物不放回抽取其余槽位。
                let slots = [0,1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23,24,25,26];
                for(let i = 0; i < randomCount && slots.length > 0; i++) {
                    if (typeof CORPSE_RETRIEVE_JUNK_TABLE !== 'undefined') {
                        let rEntry = CORPSE_RETRIEVE_JUNK_TABLE[Math.floor(Math.random() * CORPSE_RETRIEVE_JUNK_TABLE.length)];
                        let rId = rEntry[0];
                        let rMax = typeof rEntry[1] === 'number' ? rEntry[1] : 1;
                        let rCount = 1 + Math.floor(Math.random() * Math.min(64, rMax));
                        let slot = slots.splice(Math.floor(Math.random() * slots.length), 1)[0];
                        nbtArray.push(`{Slot:${slot}b, id:"${rId}", Count:${rCount}b}`);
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
            if (type === 'eliminate_fugitive' || type === 'eliminate_wendigo' || type === 'execute_calamity' || type === 'eliminate_vigil' || type === 'eliminate_delusioner') {
                // 统一通过幂等完成入口结算：修复观测体“死亡=失败”的竞态，同时把战斗奖励抬高 6 格。
                udsdCompleteEliminationMission(player, entity, type);
            }
        }
    }
});

ServerEvents.commandRegistry(event => {
    const { commands } = event;
    const EntityArgument = Java.loadClass('net.minecraft.commands.arguments.EntityArgument');
    
    const runMissionFor = (src, player, force) => {
        if (!player) {
            src.sendFailure(Text.red('请在游戏内执行，或使用 /UDSD dailyjob <玩家> 指定目标。'));
            return 0;
        }
        try {
            if (String(player.level.dimension) !== 'minecraft:overworld') {
                src.sendFailure(Text.red('只能在主世界为玩家指派每日任务。'));
                return 0;
            }
            let data = player.persistentData;
            if (udsdDailyJobsDisabled(data)) {
                src.sendFailure(Text.red('目标玩家已关闭每日任务，请先重新开启。'));
                return 0;
            }
            if (data.activeMissionId || data.tradeSettlementJson) {
                if (!force) {
                    src.sendFailure(Text.red('目标已有任务或待结算回收车。请等待结算，或用 /UDSD dailyjob force 尝试清理自己的当前任务。'));
                    return 0;
                }
                if (!safeClearMission(player)) {
                    src.sendFailure(Text.red('当前任务仍在处理，未启动新任务。'));
                    return 0;
                }
            }
            let center = data.hasSettlement ? { x: data.settlementX, z: data.settlementZ } : { x: player.x, z: player.z };
            data.missionCheckTimer = MISSION_CONFIG.checkInterval;
            if (!triggerMission(player, center)) {
                src.sendFailure(Text.red('每日任务启动失败。详细提示已发送给目标玩家。'));
                return 0;
            }
            src.sendSuccess(Text.green('已为 ' + player.username + ' 启动每日任务。'), true);
            return 1;
        } catch (error) {
            src.sendFailure(Text.red('任务启动出错：' + error));
            return 0;
        }
    };

    event.register(
        commands.literal('UDSD')
            .then(commands.literal('dailyjob')
                .requires(src => src.hasPermission(2))
                .executes(ctx => runMissionFor(ctx.source, ctx.source.getPlayer(), false))
                .then(commands.literal('force').executes(ctx => runMissionFor(ctx.source, ctx.source.getPlayer(), true)))
                .then(commands.argument('targetArg', EntityArgument.player())
                    .executes(ctx => runMissionFor(ctx.source, EntityArgument.getPlayer(ctx, 'targetArg'), true)))
            )
    );
});

const UDSD_TRADE_REQUESTER = 'kubejs:material_recovery_requester';

function udsdUseTradeRequester(event) {
    udsdRequestTradeVehicle(event.player, event.item);
    // KubeJS cancel() 通过 EventExit 结束回调，必须在业务处理之后调用。
    event.cancel();
}

function udsdRequestTradeVehicle(player, item) {
    if (player.getCooldowns().isOnCooldown(item.item)) return;
    if (String(player.level.dimension) !== 'minecraft:overworld') {
        player.tell(Text.red('只能在主世界呼叫物资回收车。'));
        return;
    }
    let data = player.persistentData;
    if (data.tradeSettlementJson) {
        player.tell(Text.yellow('上一辆回收车正在结算，完成后可再次呼叫。'));
        return;
    }
    if (data.activeMissionId === 'coalition_trade') {
        if (!safeClearMission(player) && (data.activeMissionId || data.tradeSettlementJson)) return;
    } else if (data.activeMissionId && !udsdTimeoutDailyMission(player)) {
        return;
    }
    let rules = MISSION_REGISTRY.coalition_trade.customRadius;
    let px = Number(player.x), py = Number(player.y), pz = Number(player.z);
    let x = Number(data.settlementX), z = Number(data.settlementZ);
    if (!data.hasSettlement || !Number.isFinite(x) || !Number.isFinite(z)) {
        x = px;
        z = pz;
    }
    let pos = findMissionSurface(player.level, x, z, rules.min, rules.max, true);
    if (!pos) {
        // 远处未加载时，在呼叫者附近找可用地表，避免为道具主动加载区块。
        let nearby = udsdTradeEnemyPosition(player.level, { x: px, y: py, z: pz }, { min: 12, max: 32 });
        if (nearby) pos = { x: Math.floor(nearby.x), y: nearby.y, z: Math.floor(nearby.z) };
    }
    if (!pos) {
        player.tell(Text.red('附近已加载区块内没有找到可用的回收车落点。'));
        return;
    }
    if (!udsdStartDailyMission(player, 'coalition_trade', pos, 'manual')) return;
    data.putBoolean('forceCallUsed', true);
    if (!player.isCreative()) item.count--;
    player.addItemCooldown(UDSD_TRADE_REQUESTER, 100);
    player.playSound('minecraft:block.beacon.activate');
    player.tell(Text.gold('请求器召来的回收车独立结算，不计入每日任务完成记录。'));
}

ItemEvents.rightClicked(UDSD_TRADE_REQUESTER, udsdUseTradeRequester);
BlockEvents.rightClicked(event => {
    if (event.item && String(event.item.id) === UDSD_TRADE_REQUESTER) udsdUseTradeRequester(event);
});

ItemEvents.rightClicked('kubejs:dailyjob_toggle_token', event => {
    let player = event.player; let data = player.persistentData;
    if (!udsdDailyJobsDisabled(data)) {
        data.putInt('dailyJobEnabled', 0);
        udsdRevokeDailyCompletion(data);
        player.tell(Text.yellow("每日任务已关闭，当前状态为未完成。回收车仍按已交物资结算。"));
        if (data.activeMissionId || data.tradeSettlementJson) safeClearMission(player);
    } else {
        // 兼容升级前已关闭但仍保留成功记录的玩家。
        udsdRevokeDailyCompletion(data);
        data.putInt('dailyJobEnabled', 1);
        player.tell(Text.green("每日任务已开启，完成新任务后恢复补给资格。"));
        data.missionCheckTimer = MISSION_CONFIG.checkInterval; 
    }
    player.addItemCooldown('kubejs:dailyjob_toggle_token', 20);
    event.cancel(); 
});
// ==========================================
//          新增物品交互与全局经济事件
// ==========================================

ItemEvents.rightClicked('kubejs:realtime_price_terminal', event => {
    event.cancel();
    event.player.addItemCooldown('kubejs:realtime_price_terminal', 10);
    try { udsdTradeShowPrices(event.player); }
    catch (error) { event.player.tell(Text.yellow('当前物价快照暂无法读取。')); }
});

// 登录时清理旧版关闭任务后保留的成功记录。
PlayerEvents.loggedIn(event => {
    let data = event.player.persistentData;
    if (udsdDailyJobsDisabled(data)) udsdRevokeDailyCompletion(data);
    else if (!data.contains('lastMissionSuccess')) data.putBoolean('lastMissionSuccess', false);

});
