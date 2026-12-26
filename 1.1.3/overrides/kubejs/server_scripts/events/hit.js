// priority: 0
// 文件名: server_scripts/hit.js

// ==========================================
//           1. 袭击奖励配置表与里程碑
// ==========================================

const RAID_MISSION_LOOT_TABLE = [
    ['kubejs:smoke_arrow', 4], ['kubejs:deep_freeze_arrow', 4],
    ['kubejs:corrosive_arrow', 4], ['kubejs:trauma_arrow', 3],
    // Normal/Basic：完整机器、弹药、食物、大宗基础资源；移除深层科技中间产物
    ['minecraft:iron_block', 24],
    ['minecraft:copper_block', 24],
    ['minecraft:gold_block', 12],
    ['minecraft:redstone_block', 24],
    ['minecraft:lapis_block', 24],
    ['minecraft:diamond_block', 6],
    ['minecraft:coal_block', 24],
    ['minecraft:gunpowder', 64],
    ['immersiveengineering:storage_steel', 24],
    ['mekanism:block_osmium', 16],
    ['mekanism:block_tin', 16],
    ['mekanism:block_lead', 16],
    ['create:brass_block', 12],
    ['alexscaves:uranium', 32],
    ['alexscaves:sulfur_dust', 32],
    ['alexscaves:raw_scarlet_neodymium', 24],
    ['alexscaves:raw_azure_neodymium', 24],
    ['minecraft:cooked_beef', 24],
    ['minecraft:bread', 32],
    ['minecraft:golden_carrot', 16],
    ['minecraft:golden_apple', 4],
    ['create:builders_tea', 12],
    ['create:bar_of_chocolate', 12],
    ['superbwarfare:handgun_ammo_box', 8],
    ['superbwarfare:rifle_ammo_box', 8],
    ['superbwarfare:shotgun_ammo_box', 8],
    ['superbwarfare:sniper_ammo_box', 8],
    ['superbwarfare:heavy_ammo', 64],
    ['superbwarfare:grenade_40mm', 12],
    ['superbwarfare:hand_grenade', 4],
    ['superbwarfare:rgo_grenade', 4],
    ['superbwarfare:m18_smoke_grenade', 6],
    ['superbwarfare:claymore_mine', 4],
    ['superbwarfare:tm_62', 3],
    ['superbwarfare:ptkm_1r', 3],
    ['superbwarfare:blu_43_mine', 5],
    ['superbwarfare:mortar_shell', 12],
    ['superbwarfare:mortar_shell_wp', 8],
    ['superbwarfare:wp_head', 4],
    ['superbwarfare:small_shell_ap', 64],
    ['superbwarfare:small_shell_he', 48],
    ['superbwarfare:small_shell_gs', 32],
    ['superbwarfare:small_shell_aa', 32],
    ['superbwarfare:large_shell_ap', 6],
    ['superbwarfare:large_shell_he', 6],
    ['superbwarfare:large_shell_cm', 5],
    ['superbwarfare:large_shell_gs', 5],
    ['superbwarfare:large_shell_wp', 4],
    ['superbwarfare:rpg_rocket_standard', 4],
    ['superbwarfare:rpg_rocket_tbg', 4],
    ['superbwarfare:small_rocket', 20],
    ['superbwarfare:medium_rocket_ap', 4],
    ['superbwarfare:medium_rocket_he', 4],
    ['superbwarfare:medium_rocket_cm', 4],
    ['superbwarfare:javelin_missile', 3],
    ['superbwarfare:medium_anti_air_missile', 3],
    ['superbwarfare:medium_anti_ground_missile', 3],
    ['superbwarfare:swarm_drone', 3],
    ['superbwarfare:medium_aerial_bomb', 2],
    ['superbwarfare:common_material_pack', 3],
    ['superbwarfare:rare_material_pack', 2],
    ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:common_blueprint_data_chip', 1],
    ['superbwarfare:rare_blueprint_data_chip', 1],
    ['superbwarfare:data_chip_substrate', 3],
    ['mekanism:metallurgic_infuser', 1],
    ['mekanism:enrichment_chamber', 1],
    ['mekanism:crusher', 1],
    ['mekanism:purification_chamber', 1],
    ['mekanismgenerators:wind_generator', 1],
    ['create:mechanical_press', 1],
    ['create:mechanical_mixer', 1],
    ['create:deployer', 1],
    ['create:rotation_speed_controller', 1],
    ['immersiveengineering:thermoelectric_generator', 1],
    ['immersivepetroleum:gas_generator', 1],
    ['superbwarfare:thermal_imaging_goggles', 1],

    // --- S炮塔启动物资：进入 Normal 主奖池，但只放低价值材料/一级核心/回收件。---
    // 专属 S炮塔奖励槽仍然额外存在，因此这里的作用是“加快启动”，而不是取代专属槽。
    ['silence_s_defense_tower:precision_components_1', 4],
    ['silence_s_defense_tower:reinforcement_materials_1', 4],
    ['silence_s_defense_tower:pile_of_materials_1', 3],
    ['silence_s_defense_tower:nether_wart_sauce', 4],
    ['silence_s_defense_tower:advanced_part', 2],
    ['silence_s_defense_tower:aluminum_part', 2],
    ['silence_s_defense_tower:sturdy_part_1', 1],
    ['silence_s_defense_tower:welding_torch', 2],
    ['kubejs:st_turret_recovery_scrap', 2],
    ['silence_s_defense_tower:driving_core_1', 1],
    ['silence_s_defense_tower:acid_core_1', 1],
    ['silence_s_defense_tower:nether_core_1', 1],

    // Normal 袭击可直接缴获 T1 S炮塔成品。
    // 作用是加快 S炮塔体系启动，而不是跳过中后期核心科技树。
    ['silence_s_defense_tower:cannon_level1_p', 1],
    ['silence_s_defense_tower:crossbow_turret_level1_p', 1],
    ['silence_s_defense_tower:dart_launcher_level1_p', 1],
    ['silence_s_defense_tower:acid_eater_level1_p', 1],
    ['silence_s_defense_tower:acid_crossbow_turret_level1_p', 1],
    ['silence_s_defense_tower:hellraiser_level_1_p', 1],

    // --- Vinery 成品酒（普通）：袭击缴获的战利品（Base 表，所有难度都能出）---
    // 只取 26 种【发酵成品酒】中的普通款，不含葡萄汁/苹果汁等原料。
    // 高级酒（需多步/多酒合成的）放在 RAID_MID_MATERIAL_TABLE，见该表尾部。
    // 单瓶酒作为战利品按原给量（8~4 瓶）投放；回收车只收酒托盘，
    // 避免成为稳定刷分来源。酒【托盘】不进入任何奖励表，只由战地回收车回收。
    ['vinery:red_wine', 8],
    ['vinery:noir_wine', 6],
    ['vinery:apple_cider', 6],
    ['vinery:apple_wine', 6],
    ['vinery:mead', 6],
    ['vinery:cherry_wine', 6],
    ['vinery:glowing_wine', 4],
    ['vinery:eiswein', 4]

    // 大宗奖励由 udsdRaidAppendBulkItems 分档发放。
];

const RAID_MID_MATERIAL_TABLE = [
    // Expert/Master材料池：科技中间产物、IE工程块、存储原件、载具部件与KJS核心
    ['create:electron_tube', 16],
    ['create:precision_mechanism', 8],
    ['create:polished_rose_quartz', 16],
    ['immersiveengineering:component_iron', 16],
    ['immersiveengineering:component_electronic', 16],
    ['immersiveengineering:component_electronic_adv', 8],
    ['immersiveengineering:duroplast', 24],
    ['immersiveengineering:insulating_glass', 24],
    ['immersiveengineering:light_engineering', 4],
    ['immersiveengineering:heavy_engineering', 2],
    ['immersiveengineering:rs_engineering', 2],
    ['mekanism:basic_control_circuit', 12],
    ['mekanism:advanced_control_circuit', 6],
    ['mekanism:elite_control_circuit', 3],
    ['mekanism:ultimate_control_circuit', 1],
    ['mekanism:alloy_infused', 16],
    ['mekanism:alloy_reinforced', 8],
    ['mekanism:alloy_atomic', 4],
    ['mekanism:ingot_refined_obsidian', 6],
    ['mekanism:enriched_refined_obsidian', 8],
    ['refinedstorage:4k_storage_part', 1],
    ['ae2:cell_component_4k', 1],
    ['appflux:core_4k', 1],
    ['alexscaves:polymer_plate', 12],
    ['superbwarfare:epic_material_pack', 1],
    ['superbwarfare:medium_armament_module', 1],
    ['superbwarfare:epic_blueprint_data_chip', 1],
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
    ['kubejs:fire_control_core', 1],
    ['kubejs:stabilizer_core', 1],
    ['create_tank_defenses:quartz_plate', 12],
    ['superbwarfare:large_battery_pack', 1],
    ['superbwarfare:laser_unit', 2],
    ['superbwarfare:heavy_armament_module', 1],
    ['kubejs:radar_core', 1],
    ['kubejs:avionics_core', 1],
    ['kubejs:ai_targeting_core', 1],
    ['kubejs:power_management_core', 1],

    // --- S炮塔 Expert 主材料池：允许直接获得更高级的原件/维护件/二级核心。---
    // 功能型插件仍主要由每箱额外的 2 个 S炮塔专属槽提供，避免主军工奖池被插件完全占据。
    ['silence_s_defense_tower:precision_components_1', 8],
    ['silence_s_defense_tower:precision_components_2', 4],
    ['silence_s_defense_tower:reinforcement_materials_1', 8],
    ['silence_s_defense_tower:reinforcement_materials_2', 4],
    ['silence_s_defense_tower:advanced_part', 4],
    ['silence_s_defense_tower:aluminum_part', 4],
    ['silence_s_defense_tower:sturdy_part_1', 3],
    ['silence_s_defense_tower:welding_torch', 3],
    ['silence_s_defense_tower:emergency_maintenance_2', 2],
    ['silence_s_defense_tower:soul', 6],
    ['silence_s_defense_tower:electric_arc_1', 3],
    ['kubejs:st_turret_recovery_scrap', 4],
    ['silence_s_defense_tower:driving_core_2', 1],
    ['silence_s_defense_tower:acid_core_2', 1],
    ['silence_s_defense_tower:nether_core_2', 1],

    // Expert/Master 中级军工池：允许直接缴获二级科技阶段的 S炮塔成品。
    // 这些塔的原生配方使用二级核心，或属于明确的二级炮塔型号；三级/四级塔仍不进入该池。
    ['silence_s_defense_tower:cannon_level2_p', 1],
    ['silence_s_defense_tower:crossbow_turret_leavl2_p', 1],
    ['silence_s_defense_tower:dart_launcher_level2_p', 1],
    ['silence_s_defense_tower:acid_eater_level2_p', 1],
    ['silence_s_defense_tower:acid_crossbow_turret_level2_p', 1],
    ['silence_s_defense_tower:hellraiser_level_2_p', 1],
    ['silence_s_defense_tower:ice_cannon_level1_p', 1],
    ['silence_s_defense_tower:healing_pylon_level1_p', 1],
    ['silence_s_defense_tower:healing_pylon_level2_p', 1],

    // --- Vinery 高级酒（Expert/Master 专属）---
    // 分池依据：这 4 种在原生配方里需要多步或多酒合成（例如 Jellie 需要三种酒、
    // Mojang诺耶需要红葡萄酒作原料），属于"高级酒"，因此只进中级材料池，
    // 不出现在 Base 表里。
    ['vinery:kelp_cider', 4],
    ['vinery:jo_special_mixture', 3],
    ['vinery:bottle_mojang_noir', 3],
    ['vinery:jellie_wine', 3]

    // 大宗奖励由 udsdRaidAppendBulkItems 分档发放。
];

const RAID_CRASH_CARGO_TABLE = [
    // Master：真正的战略资产池。Mixed3 与 Ace 都会从这里抽取。
    ['superbwarfare:boost_research_module', 1, 1], ['superbwarfare:directional_research_module', 1, 1],
    ['superbwarfare:effective_research_module', 1, 1], ['superbwarfare:enlargement_research_module', 1, 1],
    ['superbwarfare:superb_blueprint_data_chip', 1, 1], ['superbwarfare:virtual_blueprint_data_chip', 1, 1],
    ['superbwarfare:superb_material_pack', 1, 1],
    ['kubejs:antibacterial_antidepressant_sweet_feast', 1, 1], ['kubejs:industrial_antibacterial_sweet_meal', 1, 1],
    ['superbwarfare:functional_perk_data_chip', 1, 1], ['superbwarfare:ammo_perk_data_chip', 1, 1],
    ['superbwarfare:damage_perk_data_chip', 1, 1], ['superbwarfare:ancient_cpu', 1, 2],
    ['mekanism:pellet_antimatter', 1, 2], ['mekanism:pellet_plutonium', 1, 2],
    ['mekanism:pellet_polonium', 1, 2], ['mekanism:meka_tool', 1, 1],
    ['mekanism:antiprotonic_nucleosynthesizer', 1, 1], ['mekanism:quantum_entangloporter', 1, 1],
    ['mekanism:qio_drive_array', 1, 1],
    ['ae2:cell_component_256k', 1, 1], ['appflux:core_256m', 1, 1],
    ['rsinfinitybooster:dimension_card', 1, 1],
    ['superbwarfare:lucky_container', 1, 1], ['superbwarfare:small_container', 1, 1],
    ['superbwarfare:heavy_armament_module', 1, 1], ['superbwarfare:dps_generator_deployer', 1, 1], ['superbwarfare:biogas_generator', 1, 1], ['superbwarfare:fumo_25', 1, 1],
    ['alexscaves:extinction_spear', 1, 1], ['alexscaves:sea_staff', 1, 1],
    ['alexscaves:dreadbow', 1, 1], ['alexscaves:magic_conch', 1, 1],
    ['kubejs:jungle_beast_beacon_arrow', 1, 2], ['kubejs:deep_sea_guard_beacon_arrow', 1, 2],
    ['alexscaves:totem_of_possession', 1, 1], ['alexscaves:nuclear_bomb', 1, 1],
    ['alexscaves:radiant_essence', 1, 1], ['alexscaves:pure_darkness', 1, 1],
    ['minecraft:nether_star', 1, 2],
    ['minecraft:enchanted_golden_apple', 1, 2], ['minecraft:elytra', 1, 1],
    ['kubejs:expert_token', 1, 1], ['kubejs:master_token', 1, 1], ['kubejs:endgame_token', 1, 1],
    ['kubejs:creative_fluid_core', 1, 1], ['createbigcannons:creative_autocannon_ammo_container', 1, 1],
    ['kubejs:call_dive_bombing', 1, 1], ['kubejs:call_joint_artillery', 1, 1],
    ['kubejs:call_bomber_strike', 1, 1], ['kubejs:call_fighter_strike', 1, 1],
    ['kubejs:call_attack_aircraft_he_strafe', 1, 1], ['kubejs:call_attack_helicopter_area_suppression', 1, 1],
    ['kubejs:call_mortar_battery', 1, 1], ['kubejs:call_minefield_at', 1, 1],
    ['kubejs:fungal_battle_standard', 1, 1],
    // Master 战略资产池加入 S炮塔高级插件/护甲；工业券复读提高权重，但仍需右键承担真菌截击风险。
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

    // Master 允许直接出现高级/功能型 S炮塔插件。
    ['silence_s_defense_tower:power_chip_2', 1, 1],
    ['silence_s_defense_tower:tactical_chip_2', 1, 1],
    ['silence_s_defense_tower:quick_loading_2', 1, 1],
    ['silence_s_defense_tower:strong_acidity_2', 1, 1],
    ['silence_s_defense_tower:overload_2', 1, 1],
    ['silence_s_defense_tower:overclock', 1, 1],
    ['silence_s_defense_tower:rubber_band_1', 1, 1],
    ['silence_s_defense_tower:magic_shield_2', 1, 1],
    ['silence_s_defense_tower:blood_arrow_2', 1, 1],
    ['silence_s_defense_tower:blood_magic_2', 1, 1],
    ['silence_s_defense_tower:arcane_missiles_2', 1, 1],
    ['silence_s_defense_tower:ball_lightning_2', 1, 1],
    ['silence_s_defense_tower:particle_barrier_2', 1, 1],
    ['silence_s_defense_tower:dry_ice_4', 1, 1],
    ['silence_s_defense_tower:battery_2', 1, 1],
    ['silence_s_defense_tower:shield_generator_2', 1, 1],
    ['silence_s_defense_tower:fury_chip_2', 1, 1],
    ['silence_s_defense_tower:fracture_3', 1, 1],
    ['silence_s_defense_tower:molotov_cocktail_3', 1, 1],
    ['silence_s_defense_tower:cruel_soul_3', 1, 1],
    ['silence_s_defense_tower:bloodthirsty_soul_3', 1, 1],
    ['silence_s_defense_tower:enmity_3', 1, 1],
    ['silence_s_defense_tower:speed_force_2', 1, 1],
    ['silence_s_defense_tower:pact_of_blood_3', 1, 1],
    ['silence_s_defense_tower:weeping_soul_3', 1, 1],
    ['silence_s_defense_tower:soul_container_3', 1, 1],
    ['silence_s_defense_tower:ancient_virus_2', 1, 1],
    ['silence_s_defense_tower:brand_new_3', 1, 1],
    ['silence_s_defense_tower:strafing_1', 1, 1],
    ['silence_s_defense_tower:bursts_1', 1, 1],
    ['silence_s_defense_tower:multishot_1', 1, 1],

];

/* 旧装备箱、战略箱共用的 0.1% 地基分支已停用。大师第 6 波结算使用独立的高级标准地基池。
const RAID_TACTICAL_FOUNDATION_SUFFIXES = [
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
    'stone_bricks', 'smooth_stone'
];

const RAID_TACTICAL_FOUNDATION_REWARD_TABLE = [];
[
    'tactical_foundation_generator_',
    'tactical_foundation_generator_cost_control_',
    'tactical_foundation_generator_height_patch_'
].forEach(prefix => {
    RAID_TACTICAL_FOUNDATION_SUFFIXES.forEach(suffix => {
        RAID_TACTICAL_FOUNDATION_REWARD_TABLE.push([`kubejs:${prefix}${suffix}`, 1, 1]);
    });
});

// Expert 装备槽与 Master 战略槽均使用独立 0.1% 门槛，避免 90 个条目抬高总体概率。
const RAID_TACTICAL_FOUNDATION_CHANCE = 0.001;
*/

const RAID_BLUEPRINT_TABLE = [
    // UDSD 工业蓝图袋：普通物品，无需正式袭击奖励桶传递 NBT。
    // 权重 4：与现有中档武器蓝图同级，可进入 Expert 与 Master 的蓝图箱。
    ['kubejs:unidentified_blueprint_bag_infantry', 1, 4],
    ['kubejs:unidentified_blueprint_bag_heavy_weapons', 1, 4],
    ['kubejs:unidentified_blueprint_bag_vehicle', 1, 4],
    ['kubejs:unidentified_blueprint_bag_electronics', 1, 4],
    ['kubejs:unidentified_blueprint_bag_defense', 1, 4],
    ['superbwarfare:bocek_blueprint', 1, 1], ['superbwarfare:super_star_shooter_blueprint', 1, 1],
    ['superbwarfare:minigun_blueprint', 1, 1], ['superbwarfare:m_2_hb_blueprint', 1, 1],
    ['superbwarfare:ql_1031_blueprint', 1, 1], ['superbwarfare:secondary_cataclysm_blueprint', 1, 1],
    ['superbwarfare:aa_12_blueprint', 1, 1], ['superbwarfare:javelin_blueprint', 1, 1],
    ['superbwarfare:ntw_20_blueprint', 1, 1],
    ['superbwarfare:m_60_blueprint', 1, 4], ['superbwarfare:rpk_blueprint', 1, 4],
    ['superbwarfare:devotion_blueprint', 1, 4], ['superbwarfare:insidious_blueprint', 1, 4],
    ['superbwarfare:vector_blueprint', 1, 4], ['superbwarfare:qbz_191_blueprint', 1, 4],
    ['superbwarfare:trachelium_blueprint', 1, 4], ['superbwarfare:mk_14_blueprint', 1, 4],
    ['superbwarfare:sentinel_blueprint', 1, 4], ['superbwarfare:svd_blueprint', 1, 4],
    ['superbwarfare:m_98b_blueprint', 1, 4], ['superbwarfare:awm_blueprint', 1, 4],
    ['superbwarfare:igla_9k38_blueprint', 1, 4],
    ['superbwarfare:m_79_blueprint', 1, 10], ['superbwarfare:hunting_rifle_blueprint', 1, 10],
    ['superbwarfare:k_98_blueprint', 1, 10], ['superbwarfare:ak_47_blueprint', 1, 10],
    ['superbwarfare:ak_12_blueprint', 1, 10], ['superbwarfare:sks_blueprint', 1, 10],
    ['superbwarfare:m_4_blueprint', 1, 10], ['superbwarfare:hk_416_blueprint', 1, 10],
    ['superbwarfare:qbz_95_blueprint', 1, 10], ['superbwarfare:m_870_blueprint', 1, 10],
    ['superbwarfare:marlin_blueprint', 1, 10], ['superbwarfare:rpg_blueprint', 1, 10],
    ['superbwarfare:mosin_nagant_blueprint', 1, 10], ['superbwarfare:mp_5_blueprint', 1, 10]
];

const RAID_BONUS_EQUIPMENT_TABLE = [
    // Expert：从这里开始直接出现战略科研资产、Premium 级物品与载具箱。
    // --- 九种芯片 / Ancient CPU / 四研究模块 ---
    ['superbwarfare:common_blueprint_data_chip', 1], ['superbwarfare:rare_blueprint_data_chip', 1],
    ['superbwarfare:epic_blueprint_data_chip', 1], ['superbwarfare:legendary_blueprint_data_chip', 1],
    ['superbwarfare:superb_blueprint_data_chip', 1], ['superbwarfare:virtual_blueprint_data_chip', 1],
    ['superbwarfare:superb_material_pack', 1],
    ['kubejs:antibacterial_antidepressant_sweet_feast', 1], ['kubejs:industrial_antibacterial_sweet_meal', 1],
    ['superbwarfare:functional_perk_data_chip', 1], ['superbwarfare:ammo_perk_data_chip', 1],
    ['superbwarfare:damage_perk_data_chip', 1], ['superbwarfare:ancient_cpu', 1],
    ['superbwarfare:boost_research_module', 1], ['superbwarfare:directional_research_module', 1],
    ['superbwarfare:effective_research_module', 1], ['superbwarfare:enlargement_research_module', 1],

    // --- 核工业与高级存储 ---
    ['mekanism:pellet_antimatter', 1], ['mekanism:pellet_polonium', 1], ['mekanism:pellet_plutonium', 1],
    ['mekanism:reprocessed_fissile_fragment', 2], ['mekanism:antiprotonic_nucleosynthesizer', 1],
    ['mekanism:quantum_entangloporter', 1], ['mekanism:ultimate_energy_cube', 1],
    ['mekanism:ultimate_induction_provider', 1], ['mekanism:ultimate_induction_cell', 1],
    ['ae2:cell_component_64k', 1], ['ae2:cell_component_256k', 1],
    ['refinedstorage:64k_storage_part', 1], ['appflux:core_64k', 1], ['appflux:core_256k', 1],

    // --- Alex / Spore 稀有科研资源 ---
    ['alexscaves:pure_darkness', 1], ['alexscaves:amber_curiosity', 1],
    ['alexscaves:radiant_essence', 1], ['alexscaves:fissile_core', 1],
    ['alexscaves:immortal_embryo', 1], ['alexscaves:ominous_catalyst', 1],
    ['alexscaves:holocoder', 1], ['alexscaves:tectonic_shard', 2],
    ['alexscaves:magic_conch', 1], ['alexscaves:totem_of_possession', 1],
    ['spore:frozen_tumor', 1], ['spore:vigil_eye', 1], ['spore:brain_remnants', 1],
    ['spore:hyperbolized_liver', 1], ['spore:fins', 1], ['spore:ligaments', 1],
    ['spore:amalgamated_heart', 1], ['spore:acidic_gland', 1],

    // --- 高级军备与部署器 ---
    ['superbwarfare:heavy_armament_module', 1], ['superbwarfare:shortcut_pack', 1],
    ['superbwarfare:tow_deployer', 1], ['superbwarfare:mortar_deployer', 1],
    ['superbwarfare:dps_generator_deployer', 1], ['superbwarfare:biogas_generator', 1], ['superbwarfare:fumo_25', 1],
    ['superbwarfare:thermal_imaging_goggles', 1], ['superbwarfare:drone', 1],

    // --- 载具/蓝图容器：生成函数会为这些物品补正确 BlockEntityTag ---
    ['superbwarfare:lucky_container', 1], ['superbwarfare:small_container', 1],

    // --- 高级机器与有价值但不一定“毕业”的成品 ---
    ['mekanism:hdpe_elytra', 1], ['mekanism:atomic_disassembler', 1],
    ['mekanism:jetpack_armored', 1], ['mekanism:free_runners_armored', 1],
    ['mekanism_turrets:elite_laser_turret', 1], ['immersiveengineering:railgun', 1],
    ['rsinfinitybooster:infinity_card', 1], ['superbwarfare:legendary_material_pack', 1],
    // 兼容用高级装备池同步加入 S炮塔内容。
    ['kubejs:st_defense_industry_voucher', 1],
    ['silence_s_defense_tower:blind_box_1', 1],
    ['silence_s_defense_tower:power_chip_2', 1],
    ['silence_s_defense_tower:quick_loading_2', 1],
    ['silence_s_defense_tower:overclock', 1],
    ['silence_s_defense_tower:lightning_chain_2', 1],
    ['silence_s_defense_tower:explosives_2', 1],
    ['silence_s_defense_tower:armor_piercing_cartridge_2', 1],

];

// ==========================================
//   Expert 正式袭击奖励分层
// ==========================================
// 第 2~3 波：禁止高级蓝图、终局科研资产、Heavy/Superb/Virtual 等明显越级物资。
// 第 4 波：作为 Expert 封顶波，允许少量 Perk / Superb / Virtual / 下界之星等“Master 过渡资产”，
//           但只从独立小池中少量抽取，绝不直接进入完整 Master 战略资产池。
// RAID_BONUS_EQUIPMENT_TABLE 保留作兼容池，不再直接用于 Expert 里程碑奖励。
const RAID_EXPERT_EARLY_MATERIAL_BLACKLIST = [
    'immersiveengineering:component_electronic_adv',
    'mekanism:elite_control_circuit',
    'mekanism:ultimate_control_circuit',
    'mekanism:alloy_atomic',
    'superbwarfare:epic_material_pack',
    'superbwarfare:medium_armament_module',
    'superbwarfare:epic_blueprint_data_chip',
    'superbwarfare:large_battery_pack',
    'superbwarfare:laser_unit',
    'superbwarfare:heavy_armament_module',
    'kubejs:radar_core',
    'kubejs:avionics_core',
    'kubejs:ai_targeting_core',
    'kubejs:power_management_core'
];

const RAID_EXPERT_LATE_MATERIAL_BLACKLIST = [
    'mekanism:ultimate_control_circuit',
    'superbwarfare:heavy_armament_module'
];

const RAID_EXPERT_EARLY_MATERIAL_TABLE = RAID_MID_MATERIAL_TABLE.filter(entry =>
    !RAID_EXPERT_EARLY_MATERIAL_BLACKLIST.includes(entry[0])
);

const RAID_EXPERT_LATE_MATERIAL_TABLE = RAID_MID_MATERIAL_TABLE.filter(entry =>
    !RAID_EXPERT_LATE_MATERIAL_BLACKLIST.includes(entry[0])
).concat([
    // 第4波额外开放少量真正的后期 S炮塔生产资产；仍不是高级核心直掉。
    ['silence_s_defense_tower:welding_torch_2', 1],
    ['silence_s_defense_tower:large_container', 1],
    ['silence_s_defense_tower:blind_box_1', 1]
]);

const RAID_EXPERT_EARLY_EQUIPMENT_TABLE = [
    ['superbwarfare:common_blueprint_data_chip', 1],
    ['superbwarfare:rare_blueprint_data_chip', 1],
    ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:thermal_imaging_goggles', 1],
    ['superbwarfare:drone', 1],
    ['superbwarfare:tow_deployer', 1],
    ['superbwarfare:mortar_deployer', 1],
    ['mekanism:free_runners_armored', 1],
];

const RAID_EXPERT_LATE_EQUIPMENT_TABLE = [
    ['superbwarfare:common_blueprint_data_chip', 1],
    ['superbwarfare:rare_blueprint_data_chip', 1],
    ['superbwarfare:epic_blueprint_data_chip', 1],
    ['superbwarfare:legendary_blueprint_data_chip', 1],
    ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:medium_armament_module', 1],
    ['superbwarfare:shortcut_pack', 1],
    ['superbwarfare:tow_deployer', 1],
    ['superbwarfare:mortar_deployer', 1],
    ['superbwarfare:dps_generator_deployer', 1],
    ['superbwarfare:biogas_generator', 1],
    ['superbwarfare:fumo_25', 1],
    ['superbwarfare:thermal_imaging_goggles', 1],
    ['superbwarfare:drone', 1],
    ['mekanism:jetpack_armored', 1],
    ['mekanism:free_runners_armored', 1],
];

// 第 4 波专属的 Master 过渡池。
// 采用重复条目作为简单权重：Perk / Superb 较常见，Virtual 较稀有，下界之星最稀有。
// 完整第 4 波只会从该池抽 3 次（装备箱1次 + 后勤箱2次），强度显著低于 Master 的 Mixed3 / Ace。
const RAID_EXPERT_LATE_MASTER_BRIDGE_TABLE = [
    ['superbwarfare:functional_perk_data_chip', 1],
    ['superbwarfare:functional_perk_data_chip', 1],
    ['superbwarfare:functional_perk_data_chip', 1],
    ['superbwarfare:functional_perk_data_chip', 1],
    ['superbwarfare:ammo_perk_data_chip', 1],
    ['superbwarfare:ammo_perk_data_chip', 1],
    ['superbwarfare:ammo_perk_data_chip', 1],
    ['superbwarfare:ammo_perk_data_chip', 1],
    ['superbwarfare:damage_perk_data_chip', 1],
    ['superbwarfare:damage_perk_data_chip', 1],
    ['superbwarfare:damage_perk_data_chip', 1],
    ['superbwarfare:damage_perk_data_chip', 1],

    ['superbwarfare:superb_blueprint_data_chip', 1],
    ['superbwarfare:superb_blueprint_data_chip', 1],
    ['superbwarfare:superb_blueprint_data_chip', 1],
    ['superbwarfare:virtual_blueprint_data_chip', 1],
    ['superbwarfare:virtual_blueprint_data_chip', 1],
    ['superbwarfare:superb_material_pack', 1],
    ['superbwarfare:superb_material_pack', 1],
    ['superbwarfare:virtual_material_pack', 1],
    ['superbwarfare:ancient_cpu', 1],
    ['superbwarfare:ancient_cpu', 1],

    // 困难封顶波仅在该小型过渡池中极低频率出现载具投保凭证。
    ['kubejs:vehicle_insurance_voucher', 1],
    // Expert 封顶波允许极低频率提前取得下界之星；Master 池仍保留其 1~2 个版本。
    ['minecraft:nether_star', 1],
];

// ==========================================
//   S炮塔专属袭击附加槽
//
// 设计：不再把 S炮塔内容混入 Normal/Expert 的通用奖池，避免稀释原有军工奖励。
// Normal 每个里程碑箱额外 1 格；Expert 每个里程碑箱额外 2 格。
// 第三个参数是抽取权重；功能插件/科技升级在 Expert 池中故意保持很低权重。
// ==========================================
function udsdBuildWeightedRaidPool(defs) {
    let pool = [];
    for (let i = 0; i < defs.length; i++) {
        let def = defs[i];
        if (!def || def.length < 2) continue;
        let weight = Math.max(1, Math.floor(Number(def[2] || 1)));
        for (let n = 0; n < weight; n++) {
            pool.push([def[0], def[1]]);
        }
    }
    return pool;
}

const RAID_S_NORMAL_BONUS_POOL = udsdBuildWeightedRaidPool([
    // 基础材料约占绝大多数；一整轮 Normal 通常只会拿到 3 格 S炮塔内容。
    ['silence_s_defense_tower:precision_components_1', 3, 18],
    ['silence_s_defense_tower:reinforcement_materials_1', 3, 18],
    ['silence_s_defense_tower:pile_of_materials_1', 2, 12],
    ['silence_s_defense_tower:nether_wart_sauce', 3, 12],
    ['silence_s_defense_tower:advanced_part', 2, 10],
    ['silence_s_defense_tower:aluminum_part', 2, 10],
    ['silence_s_defense_tower:welding_torch', 1, 8],
    ['silence_s_defense_tower:sturdy_part_1', 1, 4],

    // Core I 与基础数值插件只作低频惊喜，不承担主要获取途径。
    ['silence_s_defense_tower:driving_core_1', 1, 1],
    ['silence_s_defense_tower:acid_core_1', 1, 1],
    ['silence_s_defense_tower:nether_core_1', 1, 1],
    ['silence_s_defense_tower:power_chip_1', 1, 2],
    ['silence_s_defense_tower:tactical_chip_1', 1, 2],
    ['silence_s_defense_tower:quick_loading_1', 1, 2],
    ['silence_s_defense_tower:emergency_maintenance_1', 1, 2],
    ['silence_s_defense_tower:armor_piercing_cartridge_1', 1, 2]
]);

const RAID_S_EXPERT_EARLY_BONUS_POOL = udsdBuildWeightedRaidPool([
    // 第2~3波：两格 S炮塔奖励主要仍是材料与普通强化。
    ['silence_s_defense_tower:precision_components_1', 4, 18],
    ['silence_s_defense_tower:precision_components_2', 2, 14],
    ['silence_s_defense_tower:reinforcement_materials_1', 4, 18],
    ['silence_s_defense_tower:reinforcement_materials_2', 2, 14],
    ['silence_s_defense_tower:advanced_part', 3, 12],
    ['silence_s_defense_tower:aluminum_part', 3, 12],
    ['silence_s_defense_tower:sturdy_part_1', 2, 10],
    ['silence_s_defense_tower:welding_torch', 2, 8],
    ['silence_s_defense_tower:emergency_maintenance_2', 1, 6],
    ['silence_s_defense_tower:soul', 2, 12],
    ['silence_s_defense_tower:electric_arc_1', 1, 6],

    // 常规数值插件：比功能插件明显常见。
    ['silence_s_defense_tower:power_chip_1', 1, 3],
    ['silence_s_defense_tower:tactical_chip_1', 1, 3],
    ['silence_s_defense_tower:quick_loading_1', 1, 3],
    ['silence_s_defense_tower:strong_acidity_1', 1, 2],
    ['silence_s_defense_tower:overload_1', 1, 2],
    ['silence_s_defense_tower:emergency_maintenance_1', 1, 3],
    ['silence_s_defense_tower:armor_piercing_cartridge_1', 1, 3],

    // 功能插件：每种只有 1 权重；整段 Expert 前期通常也就偶尔见到一件。
    ['silence_s_defense_tower:electric_field_diffusion', 1, 1],
    ['silence_s_defense_tower:pulse', 1, 1],
    ['silence_s_defense_tower:living_lightning_1', 1, 1],
    ['silence_s_defense_tower:strafing_1', 1, 1],
    ['silence_s_defense_tower:bursts_1', 1, 1],
    ['silence_s_defense_tower:multishot_1', 1, 1],
    ['silence_s_defense_tower:particle_barrier_1', 1, 1],
    ['silence_s_defense_tower:shield_generator_1', 1, 1],

    // 全局科技升级材料同样是极低概率。
    ['silence_s_defense_tower:technology_damage_2', 1, 1],
    ['silence_s_defense_tower:technology_speed_2', 1, 1],
    ['silence_s_defense_tower:technology_health_2', 1, 1],
    ['silence_s_defense_tower:technology_heal_2', 1, 1]
]);

const RAID_S_EXPERT_LATE_BONUS_POOL = udsdBuildWeightedRaidPool([
    // 第4波：高级材料仍然占大多数。
    ['silence_s_defense_tower:precision_components_2', 3, 22],
    ['silence_s_defense_tower:reinforcement_materials_2', 3, 22],
    ['silence_s_defense_tower:sturdy_part_1', 3, 16],
    ['silence_s_defense_tower:emergency_maintenance_2', 2, 12],
    ['silence_s_defense_tower:welding_torch_2', 1, 5],
    ['silence_s_defense_tower:soul', 3, 18],
    ['silence_s_defense_tower:electric_arc_1', 2, 10],
    ['silence_s_defense_tower:large_container', 1, 5],

    // 二级数值插件：低权重。
    ['silence_s_defense_tower:power_chip_2', 1, 3],
    ['silence_s_defense_tower:tactical_chip_2', 1, 3],
    ['silence_s_defense_tower:quick_loading_2', 1, 3],
    ['silence_s_defense_tower:strong_acidity_2', 1, 2],
    ['silence_s_defense_tower:overload_2', 1, 2],
    ['silence_s_defense_tower:armor_piercing_cartridge_2', 1, 2],
    ['silence_s_defense_tower:cold_wind_2', 1, 2],

    // 功能插件：允许出现，但每种只有 1 权重。
    ['silence_s_defense_tower:overclock', 1, 1],
    ['silence_s_defense_tower:rubber_band_1', 1, 1],
    ['silence_s_defense_tower:magic_shield_2', 1, 1],
    ['silence_s_defense_tower:arcane_missiles_1', 1, 1],
    ['silence_s_defense_tower:ball_lightning_1', 1, 1],
    ['silence_s_defense_tower:particle_barrier_1', 1, 1],
    ['silence_s_defense_tower:shield_generator_1', 1, 1],
    ['silence_s_defense_tower:lightning_chain_1', 1, 1],
    ['silence_s_defense_tower:explosives_1', 1, 1],
    ['silence_s_defense_tower:strafing_1', 1, 1],
    ['silence_s_defense_tower:bursts_1', 1, 1],
    ['silence_s_defense_tower:multishot_1', 1, 1],

    // 科技升级与防御工业券：极低权重。
    ['silence_s_defense_tower:technology_damage_2', 1, 1],
    ['silence_s_defense_tower:technology_speed_2', 1, 1],
    ['silence_s_defense_tower:technology_health_2', 1, 1],
    ['silence_s_defense_tower:technology_heal_2', 1, 1],
    ['kubejs:st_defense_industry_voucher', 1, 1]
]);

// ==== 击杀里程碑与对应空投箱映射配置（按当前 7 波真实兵力同步） ====
const RAID_MILESTONES = [
    // 第 1 波：Normal / 89 mobs
    { kills: 27, diff: 1, wave: 1, type: 'combat', food: 6, ammo: 5, consumable: 2, calls: 1, turrets: 0, title: "[支援] 一级战斗补给", msg: "第1波约30%" },
    { kills: 54, diff: 1, wave: 1, type: 'combat', food: 6, ammo: 5, consumable: 2, calls: 1, turrets: 1, title: "[支援] 一级战斗补给", msg: "第1波约61%" },
    { kills: 74, diff: 1, wave: 1, type: 'settlement', title: "[结算] 普通防线发展物资", msg: "第1波约83%" },

    // 第 2 波：Expert / 116 mobs；前1波累计89。
    { kills: 123, diff: 2, wave: 2, type: 'combat', food: 5, ammo: 7, consumable: 3, calls: 1, turrets: 0, title: "[支援] 困难战斗补给", msg: "第2波约29%" },
    { kills: 154, diff: 2, wave: 2, type: 'combat', food: 5, ammo: 6, consumable: 4, calls: 1, turrets: 1, title: "[支援] 困难战斗补给", msg: "第2波约56%" },
    { kills: 185, diff: 2, wave: 2, type: 'settlement', title: "[结算] 第二波军工发展物资", msg: "第2波约83%" },

    // 第 3 波：Expert / 155 mobs，前2波累计205。
    { kills: 243, diff: 2, wave: 3, type: 'combat', food: 4, ammo: 7, consumable: 4, calls: 1, turrets: 1, title: "[支援] 困难战斗补给", msg: "第3波约25%" },
    { kills: 271, diff: 2, wave: 3, type: 'combat', food: 4, ammo: 8, consumable: 4, calls: 1, turrets: 0, title: "[支援] 困难战斗补给", msg: "第3波约43%" },
    { kills: 299, diff: 2, wave: 3, type: 'combat', food: 4, ammo: 7, consumable: 4, calls: 1, turrets: 1, title: "[支援] 困难战斗补给", msg: "第3波约61%" },
    { kills: 333, diff: 2, wave: 3, type: 'settlement', title: "[结算] 第三波军工发展物资", msg: "第3波约83%" },

    // 第 4 波：Expert / 189 mobs，前3波累计360。
    { kills: 368, diff: 2, wave: 4, type: 'combat', food: 3, ammo: 8, consumable: 5, calls: 1, turrets: 1, title: "[支援] 困难战斗补给", msg: "第4波约4%" },
    { kills: 396, diff: 2, wave: 4, type: 'combat', food: 3, ammo: 8, consumable: 6, calls: 0, turrets: 0, title: "[支援] 困难战斗补给", msg: "第4波约19%" },
    { kills: 423, diff: 2, wave: 4, type: 'combat', food: 3, ammo: 8, consumable: 5, calls: 1, turrets: 1, title: "[支援] 困难战斗补给", msg: "第4波约33%" },
    { kills: 449, diff: 2, wave: 4, type: 'combat', food: 3, ammo: 8, consumable: 5, calls: 0, turrets: 0, title: "[支援] 困难战斗补给", msg: "第4波约47%" },
    { kills: 483, diff: 2, wave: 4, type: 'combat', food: 3, ammo: 9, consumable: 5, calls: 1, turrets: 0, title: "[支援] 困难战斗补给", msg: "第4波约65%" },
    { kills: 518, diff: 2, wave: 4, type: 'settlement', title: "[结算] 困难防线阶段奖励", msg: "第4波约84%" },

    // 第 5 波：Master / 321 mobs，前4波累计549。
    { kills: 637, diff: 3, wave: 5, type: 'combat', building: 'combat', food: 2, ammo: 9, consumable: 7, calls: 2, turrets: 2, title: "[支援] 大师战斗补给", msg: "第5波约27%" },
    { kills: 730, diff: 3, wave: 5, type: 'combat', food: 2, ammo: 9, consumable: 7, calls: 3, turrets: 2, title: "[支援] 大师战斗补给", msg: "第5波约56%" },
    { kills: 813, diff: 3, wave: 5, type: 'settlement', title: "[结算] 第五波战略发展物资", msg: "第5波约82%" },

    // 第 6 波：Master / 380 mobs，前5波累计870。
    { kills: 930, diff: 3, wave: 6, type: 'combat', food: 1, ammo: 10, consumable: 8, calls: 2, turrets: 2, title: "[支援] 大师战斗补给", msg: "第6波约16%" },
    { kills: 1052, diff: 3, wave: 6, type: 'combat', food: 1, ammo: 10, consumable: 8, calls: 3, turrets: 2, title: "[支援] 大师战斗补给", msg: "第6波约48%" },
    { kills: 1173, diff: 3, wave: 6, type: 'settlement', title: "[结算] 第六波战略发展物资", msg: "第6波约80%" },

    // 第 7 波：Master / 446 mobs，前6波累计1250。
    { kills: 1309, diff: 3, wave: 7, type: 'combat', food: 1, ammo: 11, consumable: 8, calls: 2, turrets: 2, title: "[支援] 大师战斗补给", msg: "第7波约13%" },
    { kills: 1462, diff: 3, wave: 7, type: 'combat', food: 1, ammo: 11, consumable: 8, calls: 3, turrets: 2, title: "[支援] 大师战斗补给", msg: "第7波约48%" },
    { kills: 1604, diff: 3, wave: 7, type: 'settlement', title: "[结算] 大师防线最终奖励", msg: "第7波约79%" }
];

// ==== 正式袭击奖励进度：改用 Majrusz UndeadArmy 每波真实剩余单位数 ====
// 当前 majruszsdifficulty.json mobs 数：89 / 116 / 155 / 189 / 321 / 380 / 446。
// 阈值保持原有百分比节奏，并按新波次规模重新换算。
const RAID_MILESTONE_PROGRESS = [
    { wave: 1, ratio: 27 / 89 }, { wave: 1, ratio: 54 / 89 }, { wave: 1, ratio: 74 / 89 },
    { wave: 2, ratio: 34 / 116 }, { wave: 2, ratio: 65 / 116 }, { wave: 2, ratio: 96 / 116 },
    { wave: 3, ratio: 38 / 155 }, { wave: 3, ratio: 66 / 155 }, { wave: 3, ratio: 94 / 155 }, { wave: 3, ratio: 128 / 155 },
    { wave: 4, ratio: 8 / 189 }, { wave: 4, ratio: 36 / 189 }, { wave: 4, ratio: 63 / 189 },
    { wave: 4, ratio: 89 / 189 }, { wave: 4, ratio: 123 / 189 }, { wave: 4, ratio: 158 / 189 },
    { wave: 5, ratio: 88 / 321 }, { wave: 5, ratio: 181 / 321 }, { wave: 5, ratio: 264 / 321 },
    { wave: 6, ratio: 60 / 380 }, { wave: 6, ratio: 182 / 380 }, { wave: 6, ratio: 303 / 380 },
    { wave: 7, ratio: 59 / 446 }, { wave: 7, ratio: 212 / 446 }, { wave: 7, ratio: 354 / 446 }
];

// ==========================================
//   新版袭击奖励池：战中补给 / 波次结算完全分流
// ==========================================
// 数组格式统一为 [物品ID, 单格最大数量]。同一池内重复条目表示提高抽取权重。

const RAID_FOOD_COMMON_POOL = [
    ['minecraft:cooked_beef', 16], ['minecraft:cooked_porkchop', 16],
    ['minecraft:cooked_chicken', 16], ['minecraft:cooked_mutton', 16],
    ['minecraft:cooked_rabbit', 12], ['minecraft:cooked_cod', 16],
    ['minecraft:cooked_salmon', 16], ['minecraft:bread', 24],
    ['minecraft:baked_potato', 24], ['minecraft:carrot', 24],
    ['minecraft:golden_carrot', 12], ['minecraft:beetroot_soup', 6],
    ['minecraft:mushroom_stew', 6], ['minecraft:rabbit_stew', 6],
    ['create:builders_tea', 12], ['create:bar_of_chocolate', 12],
    ['alexscaves:cooked_dinosaur_chop', 12], ['alexscaves:dinosaur_nugget', 24],
    ['alexscaves:deep_sea_sushi_roll', 12], ['alexscaves:slam', 12],
    ['alexscaves:spelunkie', 12], ['alexscaves:cooked_trilocaris_tail', 12],
    ['alexscaves:cooked_radgill', 12], ['alexscaves:cooked_lanternfish', 12],
    ['alexscaves:cooked_tripodfish', 12], ['alexscaves:cooked_mussel', 12],
    ['vinery:red_wine', 6], ['vinery:noir_wine', 6],
    ['vinery:apple_cider', 6], ['vinery:apple_wine', 6],
    ['vinery:mead', 6], ['vinery:cherry_wine', 6],
    ['vinery:glowing_wine', 4], ['vinery:eiswein', 4]
];

// 困难/大师会把本池追加到通用池。八种常见酒在两个池中同时存在，故高难度权重自然提高。
const RAID_FOOD_ADVANCED_POOL = [
    ['minecraft:golden_apple', 4], ['minecraft:enchanted_golden_apple', 1],
    ['kubejs:antibacterial_antidepressant_sweet_feast', 1],
    ['kubejs:industrial_antibacterial_sweet_meal', 1],
    ['vinery:aegis_wine', 4], ['vinery:apple_cider', 6], ['vinery:apple_wine', 6],
    ['vinery:bolvar_wine', 4], ['vinery:bottle_mojang_noir', 4], ['vinery:chenet_wine', 4],
    ['vinery:cherry_wine', 6], ['vinery:chorus_wine', 4], ['vinery:clark_wine', 4],
    ['vinery:creepers_crush', 4], ['vinery:cristel_wine', 4], ['vinery:eiswein', 4],
    ['vinery:glowing_wine', 4], ['vinery:jellie_wine', 4], ['vinery:jo_special_mixture', 4],
    ['vinery:kelp_cider', 4], ['vinery:lilitu_wine', 4], ['vinery:magnetic_wine', 4],
    ['vinery:mead', 6], ['vinery:mellohi_wine', 4], ['vinery:noir_wine', 6],
    ['vinery:red_wine', 6], ['vinery:solaris_wine', 4], ['vinery:stal_wine', 4],
    ['vinery:strad_wine', 4], ['vinery:villagers_fright', 4]
];

const RAID_AMMO_NORMAL_POOL = [
    ['kubejs:smoke_arrow', 4], ['kubejs:deep_freeze_arrow', 4],
    ['kubejs:corrosive_arrow', 4], ['kubejs:trauma_arrow', 4],
    ['superbwarfare:handgun_ammo_box', 8], ['superbwarfare:rifle_ammo_box', 8],
    ['superbwarfare:shotgun_ammo_box', 8], ['superbwarfare:sniper_ammo_box', 8],
    ['superbwarfare:heavy_ammo', 64],
    ['superbwarfare:small_shell_ap', 64], ['superbwarfare:small_shell_he', 48],
    ['superbwarfare:small_shell_gs', 32], ['superbwarfare:small_shell_aa', 32],
    ['superbwarfare:rpg_rocket_standard', 4], ['superbwarfare:rpg_rocket_tbg', 4],
    ['superbwarfare:small_rocket', 20], ['superbwarfare:potion_mortar_shell', 12]
];

// 困难弹药扩展池是完整独立池：保留枪械弹药、小口径炮弹和基础火箭，同时加入重型弹药。
const RAID_AMMO_EXPERT_POOL = RAID_AMMO_NORMAL_POOL.concat([
    ['kubejs:high_explosive_arrow', 6], ['kubejs:shock_arrow', 4], ['kubejs:mine_arrow', 3],
    ['superbwarfare:grenade_40mm', 12], ['superbwarfare:mortar_shell', 12],
    ['superbwarfare:mortar_shell_wp', 8],
    ['superbwarfare:large_shell_ap', 6], ['superbwarfare:large_shell_he', 6],
    ['superbwarfare:large_shell_cm', 5], ['superbwarfare:large_shell_gs', 5],
    ['superbwarfare:large_shell_wp', 4],
    ['superbwarfare:medium_rocket_ap', 4], ['superbwarfare:medium_rocket_he', 4],
    ['superbwarfare:medium_rocket_cm', 4],
    ['superbwarfare:javelin_missile', 3], ['superbwarfare:medium_anti_air_missile', 3],
    ['superbwarfare:medium_anti_ground_missile', 3], ['superbwarfare:large_anti_ground_missile', 2],
    ['superbwarfare:swarm_drone', 3],
    ['superbwarfare:small_aerial_bomb', 4], ['superbwarfare:medium_aerial_bomb', 2]
]);

const RAID_CONSUMABLE_POOL = [
    ['superbwarfare:medical_kit', 6], ['superbwarfare:hand_grenade', 6],
    ['superbwarfare:rgo_grenade', 6], ['superbwarfare:m18_smoke_grenade', 8],
    ['superbwarfare:claymore_mine', 6], ['superbwarfare:tm_62', 4],
    ['superbwarfare:ptkm_1r', 4], ['superbwarfare:blu_43_mine', 6],
    ['superbwarfare:c4_bomb', 4], ['superbwarfare:vehicle_reset_kit', 2]
];

const RAID_TACTICAL_CALL_POOL = [
    ['kubejs:call_fighter_strike', 1], ['kubejs:call_attack_aircraft_he_strafe', 1],
    ['kubejs:call_attack_helicopter_area_suppression', 1], ['kubejs:call_bomber_strike', 1],
    ['kubejs:call_mortar_battery', 1], ['kubejs:call_heavy_mortar', 1],
    ['kubejs:call_joint_artillery', 1], ['kubejs:call_minefield_ap', 1],
    ['kubejs:call_minefield_at', 1], ['kubejs:call_dive_bombing', 1],
    ['kubejs:call_airborne_squad', 1], ['kubejs:call_airborne_elite', 1],
    // 临近基地派遣新交易员：所有难度的战斗补给均可出现。
    ['kubejs:trader_insurance_voucher', 1]
];

const RAID_S_TURRET_NORMAL_POOL = [
    ['silence_s_defense_tower:cannon_level1_p', 1], ['silence_s_defense_tower:crossbow_turret_level1_p', 1],
    ['silence_s_defense_tower:dart_launcher_level1_p', 1], ['silence_s_defense_tower:acid_eater_level1_p', 1],
    ['silence_s_defense_tower:acid_crossbow_turret_level1_p', 1], ['silence_s_defense_tower:hellraiser_level_1_p', 1],
    ['silence_s_defense_tower:cannon_level2_p', 1], ['silence_s_defense_tower:crossbow_turret_leavl2_p', 1],
    ['silence_s_defense_tower:ice_cannon_level1_p', 1], ['silence_s_defense_tower:healing_pylon_level1_p', 1],
    ['silence_s_defense_tower:dart_launcher_level2_p', 1], ['silence_s_defense_tower:acid_eater_level2_p', 1],
    ['silence_s_defense_tower:acid_crossbow_turret_level2_p', 1], ['silence_s_defense_tower:acid_mortar_level1_p', 1],
    ['silence_s_defense_tower:hellraiser_level_2_p', 1], ['silence_s_defense_tower:healing_pylon_level2_p', 1]
];

const RAID_S_TURRET_HIGH_POOL = [
    ['silence_s_defense_tower:cannon_level3_p', 1], ['silence_s_defense_tower:heavy_crossbow_turret_p', 1],
    ['silence_s_defense_tower:giant_dart_launcher_level1_p', 1], ['silence_s_defense_tower:hurricane_crossbow_turret_level1_p', 1],
    ['silence_s_defense_tower:rapid_electro_turret_level1_p', 1], ['silence_s_defense_tower:sentry_gun_level1_p', 1],
    ['silence_s_defense_tower:submarine_p', 1], ['silence_s_defense_tower:candy_turret_level1_p', 1],
    ['silence_s_defense_tower:tesla_electric_tower', 1], ['silence_s_defense_tower:acid_eater_level3_p', 1],
    ['silence_s_defense_tower:acid_mortar_level2_p', 1], ['silence_s_defense_tower:acid_robot_factory_p', 1],
    ['silence_s_defense_tower:hellraiser_level_3_p', 1], ['silence_s_defense_tower:sticky_bomb_battery_p', 1],
    ['silence_s_defense_tower:tyrant_cannon_level1_p', 1], ['silence_s_defense_tower:soul_crossbow_turret_1_p', 1],
    ['silence_s_defense_tower:healing_pylon_level3_p', 1],
    ['silence_s_defense_tower:cannon_level4_p', 1], ['silence_s_defense_tower:ball_lightning_gennerator_p', 1],
    ['silence_s_defense_tower:plasma_turret_p', 1], ['silence_s_defense_tower:plasma_rail_turret_p', 1],
    ['silence_s_defense_tower:black_hole_generator_p', 1], ['silence_s_defense_tower:firework_launcher_p', 1],
    ['silence_s_defense_tower:giant_dart_launcher_level2_p', 1], ['silence_s_defense_tower:candy_turret_level2_p', 1],
    ['silence_s_defense_tower:bow_robot_factory_p', 1], ['silence_s_defense_tower:bomb_robot_factory', 1],
    ['silence_s_defense_tower:hurricane_crossbow_turret_level2_p', 1], ['silence_s_defense_tower:rapid_electro_turret_level2_p', 1],
    ['silence_s_defense_tower:sentry_gun_level2_p', 1], ['silence_s_defense_tower:hellraiser_level_4_p', 1],
    ['silence_s_defense_tower:amethyst_cannon_p', 1], ['silence_s_defense_tower:tyrant_cannon_level2_p', 1],
    ['silence_s_defense_tower:soul_crossbow_turret_2_p', 1], ['silence_s_defense_tower:cloud_cannon_p', 1],
    ['silence_s_defense_tower:healing_pylon_level4_p', 1]
];

const RAID_SBW_BLUEPRINT_NORMAL_POOL = [
    ['superbwarfare:glock_17_blueprint', 1], ['superbwarfare:mp_443_blueprint', 1],
    ['superbwarfare:marlin_blueprint', 1], ['superbwarfare:taser_blueprint', 1],
    ['superbwarfare:m_1911_blueprint', 1], ['superbwarfare:glock_18_blueprint', 1],
    ['superbwarfare:m_79_blueprint', 1], ['superbwarfare:m_4_blueprint', 1],
    ['superbwarfare:sks_blueprint', 1], ['superbwarfare:m_870_blueprint', 1],
    ['superbwarfare:ak_47_blueprint', 1], ['superbwarfare:k_98_blueprint', 1],
    ['superbwarfare:mosin_nagant_blueprint', 1], ['superbwarfare:m_2_hb_blueprint', 1],
    ['superbwarfare:hk_416_blueprint', 1], ['superbwarfare:ak_12_blueprint', 1],
    ['superbwarfare:qbz_95_blueprint', 1], ['superbwarfare:rpg_blueprint', 1],
    ['superbwarfare:hunting_rifle_blueprint', 1], ['superbwarfare:mp_5_blueprint', 1]
];

const RAID_SBW_BLUEPRINT_EXPERT_POOL = [
    ['superbwarfare:bocek_blueprint', 1], ['superbwarfare:rpk_blueprint', 1],
    ['superbwarfare:vector_blueprint', 1], ['superbwarfare:mk_14_blueprint', 1],
    ['superbwarfare:m_60_blueprint', 1], ['superbwarfare:svd_blueprint', 1],
    ['superbwarfare:m_98b_blueprint', 1], ['superbwarfare:devotion_blueprint', 1],
    ['superbwarfare:insidious_blueprint', 1], ['superbwarfare:qbz_191_blueprint', 1],
    ['superbwarfare:awm_blueprint', 1], ['superbwarfare:igla_9k38_blueprint', 1],
    ['superbwarfare:sentinel_blueprint', 1], ['superbwarfare:aa_12_blueprint', 1],
    ['superbwarfare:ntw_20_blueprint', 1], ['superbwarfare:minigun_blueprint', 1],
    ['superbwarfare:javelin_blueprint', 1], ['superbwarfare:mk_42_blueprint', 1],
    ['superbwarfare:mle_1934_blueprint', 1], ['superbwarfare:annihilator_blueprint', 1],
    ['superbwarfare:hpj_11_blueprint', 1], ['superbwarfare:bl_132_blueprint', 1]
];

// 超级星星炮蓝图已转入珍贵池，其余蓝图沿用原有权重。
const RAID_SBW_BLUEPRINT_MASTER_POOL = [
    ['superbwarfare:aa_12_blueprint', 1], ['superbwarfare:ntw_20_blueprint', 1],
    ['superbwarfare:minigun_blueprint', 1], ['superbwarfare:javelin_blueprint', 1],
    ['superbwarfare:mk_42_blueprint', 1], ['superbwarfare:mle_1934_blueprint', 1],
    ['superbwarfare:annihilator_blueprint', 1], ['superbwarfare:hpj_11_blueprint', 1],
    ['superbwarfare:bl_132_blueprint', 1],
    ['superbwarfare:trachelium_blueprint', 1], ['superbwarfare:trachelium_blueprint', 1], ['superbwarfare:trachelium_blueprint', 1],
    ['superbwarfare:secondary_cataclysm_blueprint', 1], ['superbwarfare:secondary_cataclysm_blueprint', 1],
    ['superbwarfare:secondary_cataclysm_blueprint', 1],
    ['superbwarfare:ql_1031_blueprint', 1], ['superbwarfare:ql_1031_blueprint', 1], ['superbwarfare:ql_1031_blueprint', 1]
];

const RAID_IE_BLUEPRINT_BAG_POOL = [
    ['kubejs:unidentified_blueprint_bag_infantry', 1],
    ['kubejs:unidentified_blueprint_bag_heavy_weapons', 1],
    ['kubejs:unidentified_blueprint_bag_vehicle', 1],
    ['kubejs:unidentified_blueprint_bag_electronics', 1],
    ['kubejs:unidentified_blueprint_bag_defense', 1]
];

const RAID_SBW_MATERIAL_NORMAL_POOL = [
    ['superbwarfare:data_chip_substrate', 3],
    ['superbwarfare:common_blueprint_data_chip', 1], ['superbwarfare:rare_blueprint_data_chip', 1],
    ['superbwarfare:common_material_pack', 3], ['superbwarfare:rare_material_pack', 2],
    ['superbwarfare:light_armament_module', 1], ['superbwarfare:medium_armament_module', 1],
    ['kubejs:fire_control_core', 1], ['kubejs:stabilizer_core', 1], ['kubejs:radar_core', 1],
    ['kubejs:avionics_core', 1], ['kubejs:ai_targeting_core', 1], ['kubejs:power_management_core', 1],
    ['superbwarfare:wp_head', 4], ['superbwarfare:cannon_core', 1], ['superbwarfare:laser_unit', 2]
];

const RAID_SBW_MATERIAL_FULL_POOL = RAID_SBW_MATERIAL_NORMAL_POOL.concat([
    ['superbwarfare:epic_blueprint_data_chip', 1], ['superbwarfare:legendary_blueprint_data_chip', 1],
    ['superbwarfare:virtual_blueprint_data_chip', 1],
    ['superbwarfare:functional_perk_data_chip', 1], ['superbwarfare:ammo_perk_data_chip', 1],
    ['superbwarfare:damage_perk_data_chip', 1], ['superbwarfare:ancient_cpu', 1],
    ['superbwarfare:epic_material_pack', 2], ['superbwarfare:legendary_material_pack', 1],
    ['superbwarfare:virtual_material_pack', 1],
    ['superbwarfare:heavy_armament_module', 1],
    // 实际 Perk 只进入困难/大师的完整军工材料池；生成时两级随机，单次数量固定为 1。
    ['__udsd_random_sbw_perk__', 1],
    ['superbwarfare:boost_research_module', 1], ['superbwarfare:directional_research_module', 1],
    ['superbwarfare:effective_research_module', 1], ['superbwarfare:enlargement_research_module', 1]
]);

// SBW 可研究 Perk。每次命中特殊入口时先等概率选类别，再在类别内等概率选具体模组。
// 不能把三个数组直接合并，否则条目较多的伤害类会天然获得更高类别概率。
const RAID_SBW_PERK_TYPE_AMMO_POOL = [
    ['superbwarfare:ap_bullet', 1], ['superbwarfare:jhp_bullet', 1],
    ['superbwarfare:he_bullet', 1], ['superbwarfare:silver_bullet', 1],
    // beast_bullet 虽在 Paxi 的 ammo Perk 标签内，但属于创造模式专用道具，永久排除。
    ['superbwarfare:poisonous_bullet', 1], ['superbwarfare:longer_wire', 1],
    ['superbwarfare:incendiary_bullet', 1], ['superbwarfare:micro_missile', 1],
    ['superbwarfare:cupid_arrow', 1], ['superbwarfare:riot_bullet', 1],
    ['superbwarfare:phase_penetrating_bullet', 1], ['superbwarfare:blade_bullet', 1],
    ['superbwarfare:phosphorus_flame_bullet', 1]
];

const RAID_SBW_PERK_TYPE_DAMAGE_POOL = [
    ['superbwarfare:kill_clip', 1], ['superbwarfare:gutshot_straight', 1],
    ['superbwarfare:killing_tally', 1], ['superbwarfare:head_seeker', 1],
    ['superbwarfare:monster_hunter', 1], ['superbwarfare:volt_overload', 1],
    ['superbwarfare:desperado', 1], ['superbwarfare:vorpal_weapon', 1],
    ['superbwarfare:magnificent_howl', 1], ['superbwarfare:firefly', 1],
    ['superbwarfare:fair_means', 1], ['superbwarfare:high_impact_reserves', 1],
    ['superbwarfare:one_two_punch', 1], ['superbwarfare:brain_storm', 1],
    ['superbwarfare:battle_of_wits', 1]
];

const RAID_SBW_PERK_TYPE_FUNCTIONAL_POOL = [
    ['superbwarfare:heal_clip', 1], ['superbwarfare:fourth_times_charm', 1],
    ['superbwarfare:subsistence', 1], ['superbwarfare:field_doctor', 1],
    ['superbwarfare:regeneration', 1], ['superbwarfare:turbo_charger', 1],
    ['superbwarfare:powerful_attraction', 1], ['superbwarfare:intelligent_chip', 1],
    ['superbwarfare:backpack_linked_magazine', 1], ['superbwarfare:powerful_cooler', 1],
    ['superbwarfare:cast_no_shadows', 1]
];

const RAID_SBW_PERK_CATEGORY_POOLS = [
    RAID_SBW_PERK_TYPE_AMMO_POOL,
    RAID_SBW_PERK_TYPE_DAMAGE_POOL,
    RAID_SBW_PERK_TYPE_FUNCTIONAL_POOL
];

const RAID_S_FINISHED_TURRET_IDS = RAID_S_TURRET_NORMAL_POOL.concat(RAID_S_TURRET_HIGH_POOL).map(entry => entry[0]);

function udsdBuildSTurretMaterialPool() {
    let result = [];
    let seen = {};
    let sources = [RAID_MISSION_LOOT_TABLE, RAID_MID_MATERIAL_TABLE, RAID_CRASH_CARGO_TABLE,
        RAID_S_NORMAL_BONUS_POOL, RAID_S_EXPERT_EARLY_BONUS_POOL, RAID_S_EXPERT_LATE_BONUS_POOL];
    for (let source of sources) {
        if (!Array.isArray(source)) continue;
        for (let entry of source) {
            if (!entry || !entry[0]) continue;
            let id = String(entry[0]);
            let allowed = id.indexOf('silence_s_defense_tower:') === 0 ||
                id === 'kubejs:st_turret_recovery_scrap' ||
                id === 'kubejs:st_defense_industry_voucher' ||
                id === 'kubejs:st_technology_recovery_crate';
            if (!allowed || RAID_S_FINISHED_TURRET_IDS.includes(id) || seen[id]) continue;
            seen[id] = true;
            result.push([id, Math.max(1, Number(entry[1] || 1))]);
        }
    }
    return result;
}

const RAID_S_TURRET_MATERIAL_POOL = udsdBuildSTurretMaterialPool();
// 普通波只抽基础零件和一阶核心，避免从合并材料池抽出高阶插件、工业券和盲盒。
const RAID_S_NORMAL_PARTS = [
    'precision_components_1', 'reinforcement_materials_1', 'pile_of_materials_1',
    'nether_wart_sauce', 'advanced_part', 'aluminum_part', 'sturdy_part_1', 'welding_torch',
    'driving_core_1', 'acid_core_1', 'nether_core_1'
].map(id => 'silence_s_defense_tower:' + id);
const RAID_S_NORMAL_MATERIAL_POOL = RAID_S_TURRET_MATERIAL_POOL.filter(entry =>
    RAID_S_NORMAL_PARTS.includes(entry[0]) || entry[0] === 'kubejs:st_turret_recovery_scrap'
);

const RAID_ADVANCED_EXPERT_POOL = [
    ['minecraft:netherite_scrap', 2], ['minecraft:netherite_upgrade_smithing_template', 1],
    ['mekanism:reprocessed_fissile_fragment', 4], ['mekanism:pellet_polonium', 2],
    ['mekanism:pellet_plutonium', 2], ['ae2:cell_component_64k', 1],
    ['ae2:cell_component_256k', 1], ['refinedstorage:64k_storage_part', 1],
    ['appflux:core_64k', 1], ['appflux:core_256k', 1], ['appflux:core_256m', 1],
    ['rsinfinitybooster:infinity_card', 1], ['rsinfinitybooster:dimension_card', 1],
    ['mekanism:basic_tier_installer', 2], ['mekanism:advanced_tier_installer', 2],
    ['mekanism:elite_tier_installer', 1], ['minecraft:nether_star', 1],
    ['alexscaves:radiant_essence', 1], ['alexscaves:pure_darkness', 1],
    ['alexscaves:fissile_core', 1], ['alexscaves:immortal_embryo', 1]
];

const RAID_ADVANCED_MASTER_POOL = [
    ['majruszsdifficulty:enderium_shard', 2],
    ['kubejs:jungle_beast_beacon_arrow', 2], ['kubejs:deep_sea_guard_beacon_arrow', 2],
    ['mekanism:pellet_antimatter', 2], ['mekanism:pellet_polonium', 2],
    ['mekanism:pellet_plutonium', 2], ['mekanism:reprocessed_fissile_fragment', 4],
    ['ae2:cell_component_256k', 1], ['ae2:spatial_cell_component_128', 1],
    ['refinedstorage:64k_storage_part', 1], ['refinedstorage:4096k_fluid_storage_part', 1],
    ['appflux:core_256k', 1], ['appflux:core_256m', 1],
    ['rsinfinitybooster:infinity_card', 1], ['rsinfinitybooster:dimension_card', 1],
    ['mekanism:ultimate_tier_installer', 1], ['minecraft:nether_star', 2],
    ['alexscaves:radiant_essence', 1], ['alexscaves:pure_darkness', 1],
    ['alexscaves:fissile_core', 1], ['alexscaves:immortal_embryo', 1],
    ['alexscaves:ominous_catalyst', 1], ['alexscaves:tectonic_shard', 2]
];

// 不包含 small_container / lucky_container。按普通有放回抽取，龙蛋可在同一箱重复出现。
const RAID_PRECIOUS_POOL = [
    // 大师八次珍贵抽取。卓越材料包、卓越芯片与超级星星炮蓝图仅在此池发放。
    ['superbwarfare:ancient_cpu', 1], ['superbwarfare:superb_material_pack', 1],
    ['superbwarfare:superb_blueprint_data_chip', 1], ['superbwarfare:virtual_material_pack', 1],
    ['superbwarfare:virtual_blueprint_data_chip', 1], ['superbwarfare:super_star_shooter_blueprint', 1],
    ['mekanism:pellet_antimatter', 1], ['mekanism:pellet_polonium', 1],
    ['mekanism:pellet_plutonium', 1], ['majruszsdifficulty:enderium_ingot', 1],
    ['majruszsdifficulty:enderium_upgrade_smithing_template', 1],
    ['superbwarfare:dps_generator_deployer', 1], ['minecraft:elytra', 1],
    ['minecraft:dragon_egg', 1], ['alexscaves:extinction_spear', 1],
    ['alexscaves:sea_staff', 1], ['alexscaves:dreadbow', 1],
    ['alexscaves:magic_conch', 1], ['alexscaves:totem_of_possession', 1],
    ['alexscaves:nuclear_bomb', 1],
    // 两种载具投保凭证均按普通珍贵资产权重出现。
    ['kubejs:vehicle_insurance_voucher_basic', 1],
    ['kubejs:vehicle_insurance_voucher', 1]
];

// 正式袭击胜利只结算一次。基础名单也供困难每日任务和长期防守复用。
const UDSD_RAID_BUILDING_TITLE = '防线重建 · 建筑部署凭证';
const UDSD_RAID_BUILDING_BASIC = [
    'kubejs:surface_bunker_token',
    'kubejs:thermoelectric_plant_token',
    'kubejs:mek_triple_ore_plant_token',
    'kubejs:mek_steel_workshop_token',
    'kubejs:villager_iron_factory_token',
    'kubejs:create_ore_starter_token',
    'kubejs:create_gravel_iron_token',
    'kubejs:field_hospital_token',
    'kubejs:solar_array_token',
    'kubejs:bio_reactor_plant_token'
];
// 仅扩展普通胜利池，不增加普通日常发放，也不重复计入困难池。
const UDSD_RAID_NORMAL_BUILDINGS = UDSD_RAID_BUILDING_BASIC.concat([
    'kubejs:ammo_assembly_line_token', 'kubejs:small_medium_ammo_factory_token',
    'kubejs:infantry_demolition_factory_token', 'kubejs:landmine_factory_token',
    'kubejs:create_mineral_workshop_token'
]);

// weight 用于困难首抽。大师胜利池只收录标明 masterTier 的设施及单独抽取的聚变反应堆核心。
const UDSD_RAID_BUILDING_ADVANCED = [
    { id: 'kubejs:mek_melon_power_plant_token', weight: 4 },
    { id: 'kubejs:vehicle_maintenance_center_token', weight: 4 },
    { id: 'kubejs:diesel_generator_plant_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:create_mineral_workshop_token', weight: 4 },
    { id: 'kubejs:munitions_factory_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:ammo_assembly_line_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:large_ammo_factory_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:infantry_demolition_factory_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:landmine_factory_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:turbine_power_center_token', weight: 4, masterTier: 'high' },
    { id: 'kubejs:fissile_fuel_factory_token', weight: 4, masterTier: 'high' },
    { id: 'kubejs:mek_brine_center_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:create_brine_workshop_token', weight: 4 },
    { id: 'kubejs:blaze_cake_factory_token', weight: 4 },
    { id: 'kubejs:arc_steel_plant_token', weight: 4, masterTier: 'high' },
    { id: 'kubejs:fungal_material_recovery_token', weight: 4, masterTier: 'high' },
    { id: 'kubejs:bauxite_synthesis_plant_token', weight: 4, masterTier: 'high' },
    { id: 'kubejs:small_medium_ammo_factory_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:ie_ore_plant_small_token', weight: 4 },
    { id: 'kubejs:oil_refinery_plant_token', weight: 4, masterTier: 'high' },
    { id: 'kubejs:ore_processing_plant_token', weight: 3, masterTier: 'high' },
    { id: 'kubejs:gas_turbine_plant_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:solar_tower_token', weight: 4, masterTier: 'mid' },
    { id: 'kubejs:fission_reactor_token', weight: 4, masterTier: 'high' },
    { id: 'kubejs:fusion_reactor_token', weight: 4, masterOnly: true },
    { id: 'kubejs:create_gel_refinery_token', weight: 4, masterTier: 'high' },
    { id: 'kubejs:ie_ore_plant_full_token', weight: 3, masterTier: 'high' }
];
const UDSD_RAID_MASTER_MID = UDSD_RAID_BUILDING_ADVANCED.filter(e => e.masterTier === 'mid').map(e => e.id);
const UDSD_RAID_MASTER_HIGH = UDSD_RAID_BUILDING_ADVANCED.filter(e => e.masterTier === 'high').map(e => e.id);
// 聚变反应堆核心沿用改版前的 4/106，剩余概率在其他高级设施间均分。
const UDSD_RAID_MASTER_FUSION_CHANCE = 4 / 106;

// 困难第二张有 1/8 概率在两种防御塔中等概率抽取，余下 7/8 补发不重复的生产设施。
const UDSD_RAID_EXPERT_TOWERS = ['kubejs:xhg_towner_token', 'kubejs:laser_defense_tower_token'];
const UDSD_RAID_EXPERT_OPTIONS = UDSD_RAID_BUILDING_ADVANCED.filter(e => !e.masterOnly).map(e => e.id);
const UDSD_RAID_EXPERT_REINFORCEMENTS = UDSD_RAID_BUILDING_BASIC.concat(UDSD_RAID_EXPERT_OPTIONS)
    .filter(id => id !== 'kubejs:surface_bunker_token' && id !== 'kubejs:field_hospital_token' &&
        id !== 'kubejs:vehicle_maintenance_center_token');

// 困难长期防守保留早期工坊，大师不再补发。聚变反应堆核心不进被动池。
global.udsdLongDefenseBuildings = UDSD_RAID_EXPERT_REINFORCEMENTS.concat([
    'kubejs:early_create_workshop_token',
    'kubejs:armored_hall_32_token', 'kubejs:armored_hall_48_token',
    'kubejs:floating_industrial_platform_token'
]);
global.udsdMasterLongDefenseBuildings = global.udsdLongDefenseBuildings.filter(id => id !== 'kubejs:early_create_workshop_token');

// 大师仅在第 5 波第一份战中补给加一格。沿用里程碑待发记录，重试不重复抽取。
const UDSD_RAID_MASTER_FIELD_BUILDINGS = [
    'kubejs:rapid_autocannon_token', 'kubejs:rapid_heavy_cannon_token',
    'kubejs:artillery_battery_token', 'kubejs:emp_tower_token',
    'kubejs:laser_defense_tower_token', 'kubejs:xhg_towner_token'
];

// 只在每日任务实际结算时读取。装甲塔维持袭击专属，聚变反应堆核心保留大师限制。
global.udsdDailyExpertBuildings = UDSD_RAID_BUILDING_BASIC.concat(UDSD_RAID_EXPERT_OPTIONS, [
    'kubejs:early_create_workshop_token', 'kubejs:armored_hall_32_token', 'kubejs:armored_hall_48_token',
    'kubejs:rapid_autocannon_token', 'kubejs:rapid_heavy_cannon_token', 'kubejs:artillery_battery_token',
    'kubejs:emp_tower_token', 'kubejs:laser_defense_tower_token', 'kubejs:radar_station_token',
    'kubejs:floating_industrial_platform_token', 'kubejs:advanced_fortress_token'
]);

// 大师第 6 波第 27 格固定抽 1 件。强化、要塞两档标准装甲地基与主防线铺设器等权。
// 下界钢地基仍只由脑块 Boss 特级奖励发放。
const RAID_MASTER_STANDARD_FOUNDATION_POOL = [
    ['kubejs:tactical_foundation_generator_steel_reinforced_armor_block', 1],
    ['kubejs:tactical_foundation_generator_washed_steel_reinforced_armor_block', 1],
    ['kubejs:tactical_foundation_generator_steel_fortified_armor_block', 1],
    ['kubejs:tactical_foundation_generator_washed_steel_fortified_armor_block', 1],
    ['kubejs:tactical_foundation_generator_titanium_reinforced_armor_block', 1],
    ['kubejs:tactical_foundation_generator_washed_titanium_reinforced_armor_block', 1],
    ['kubejs:tactical_foundation_generator_titanium_fortified_armor_block', 1],
    ['kubejs:tactical_foundation_generator_washed_titanium_fortified_armor_block', 1],
    ['kubejs:joint_base_mainline_foundation_deployer', 1]
];

const RAID_SETTLEMENT_CONFIG = {
    1: { sMaterial: 11, bulk: 10, blueprint: 2, sbwMaterial: 4, bags: 0, advanced: 0, precious: 0, lucky: 0 },
    2: { sMaterial: 5, bulk: 6, blueprint: 3, sbwMaterial: 7, bags: 2, advanced: 1, precious: 0, lucky: 0 },
    3: { sMaterial: 5, bulk: 5, blueprint: 3, sbwMaterial: 7, bags: 2, advanced: 2, precious: 0, lucky: 0 },
    4: { sMaterial: 5, bulk: 4, blueprint: 3, sbwMaterial: 7, bags: 2, advanced: 2, precious: 0, lucky: 1 },
    5: { sMaterial: 5, bulk: 3, blueprint: 2, sbwMaterial: 7, bags: 1, advanced: 5, precious: 2, lucky: 1 },
    6: { sMaterial: 4, bulk: 2, blueprint: 2, sbwMaterial: 7, bags: 1, advanced: 6, precious: 3, lucky: 1 },
    // 第7波为 endgame_token 与 1CEWOOD 纪念道具各保留一个固定槽。
    7: { sMaterial: 4, bulk: 2, blueprint: 1, sbwMaterial: 6, bags: 1, advanced: 7, precious: 3, lucky: 1 }
};

// ==========================================
//           2. 辅助函数
// ==========================================
// [Bugfix] 动态坐标进入 Java BlockPos / AABB 前的统一安全层。
// 维度切换、下线回调或损坏的 persistentData 可能产生 NaN；禁止把 NaN 传给 Java int/double 构造器。
function udsdSafeFiniteNumber(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null;
    let n = Number(value);
    return isFinite(n) ? n : null;
}

// [Bugfix V2] 所有动态 BlockPos 统一经过有限数校验与安全构造。
// Rhino 在 Java 构造器重载解析阶段遇到 NaN/Infinity 会直接抛异常，
// 因此必须在真正构造 BlockPos 前再次兜底，而不能只依赖上游锚点校验。
function udsdSafeBlockPos(x, y, z) {
    let sx = udsdSafeFiniteNumber(x);
    let sy = udsdSafeFiniteNumber(y);
    let sz = udsdSafeFiniteNumber(z);
    if (sx === null || sy === null || sz === null) return null;

    sx = Math.floor(sx);
    sy = Math.floor(sy);
    sz = Math.floor(sz);
    if (!isFinite(sx) || !isFinite(sy) || !isFinite(sz)) return null;

    try {
        let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
        return new BlockPos(sx, sy, sz);
    } catch (e) {
        return null;
    }
}

function udsdSafePlayerPosition(player) {
    if (!player) return null;
    try {
        let x = udsdSafeFiniteNumber(player.getX());
        let y = udsdSafeFiniteNumber(player.getY());
        let z = udsdSafeFiniteNumber(player.getZ());
        if (x !== null && y !== null && z !== null) return { x: x, y: y, z: z };
    } catch (e) {}

    let x = udsdSafeFiniteNumber(player.x);
    let y = udsdSafeFiniteNumber(player.y);
    let z = udsdSafeFiniteNumber(player.z);
    if (x === null || y === null || z === null) return null;
    return { x: x, y: y, z: z };
}

function udsdSafeSettlementPosition(player) {
    if (!player || !player.persistentData || !player.persistentData.hasSettlement) return null;
    let pData = player.persistentData;
    let x = udsdSafeFiniteNumber(pData.settlementX);
    let y = udsdSafeFiniteNumber(pData.settlementY);
    let z = udsdSafeFiniteNumber(pData.settlementZ);
    if (x === null || y === null || z === null) return null;
    return { x: x, y: y, z: z, dim: String(pData.settlementDim || 'minecraft:overworld') };
}

function udsdSafeRaidAnchor(player) {
    let settlement = udsdSafeSettlementPosition(player);
    if (settlement) return settlement;
    let pos = udsdSafePlayerPosition(player);
    if (!pos) return null;
    let dim = 'minecraft:overworld';
    try { dim = player.getLevel().dimension.toString(); } catch (e) {}
    return { x: pos.x, y: pos.y, z: pos.z, dim: dim };
}

function udsdIsAirLikeBlock(blockId) {
    return blockId === 'minecraft:air' || blockId === 'minecraft:cave_air' || blockId === 'minecraft:void_air';
}

// ==========================================
//   正式袭击测试追踪：仅管理员可见
// ==========================================
// 全服开关存放在 server.persistentData，默认关闭，重启后保持设置。
// /UDSD raidtrace on|off|status
function udsdRaidTraceEnabled(server) {
    if (!server || !server.persistentData) return false;
    return server.persistentData.getBoolean('udsdRaidTraceEnabled');
}

// 使用玩家自己的 CommandSourceStack 判定 permission level 2；
// 若某些兼容环境无法创建 Source，则回退到原版 OP 列表。
function udsdRaidTraceCanReceive(player) {
    if (!player) return false;
    try {
        let source = player.createCommandSourceStack();
        if (source) return source.hasPermission(2);
    } catch (e) {}
    try {
        return player.hasPermissions(2);
    } catch (e) {}
    return false;
}

function udsdRaidTraceOwnerName(owner) {
    if (owner === null || owner === undefined) return '?';
    if (typeof owner === 'string') return owner;
    try { if (owner.username) return String(owner.username); } catch (e) {}
    return String(owner);
}

// 只在关键状态变化时调用，禁止在每 5 tick 的常规轮询中无条件调用。
function udsdRaidTrace(server, owner, stage, details) {
    if (!udsdRaidTraceEnabled(server)) return;
    let ownerName = udsdRaidTraceOwnerName(owner);
    let detailText = details === null || details === undefined ? '' : String(details);
    server.players.forEach(admin => {
        if (!udsdRaidTraceCanReceive(admin)) return;
        admin.tell([
            Text.darkGray('[UDSD RaidTrace] '),
            Text.aqua(String(stage || 'STATE')),
            Text.gray(` owner=${ownerName}${detailText ? ' | ' + detailText : ''}`)
        ]);
    });
}

function udsdPlaceSupplyBarrel(level, x, y, z, title, items, strongEffects) {
    if (!level || !Array.isArray(items)) return false;
    let pos = udsdSafeBlockPos(x, y, z);
    if (!pos || !level.isLoaded(pos)) return false;

    try {
        let block = level.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
        block.set('minecraft:barrel');
        block.mergeEntityData({
            Items: items,
            CustomName: `{"text":"${title}","color":"yellow"}`
        });

        let px = Math.floor(x) + 0.5;
        let py = Math.floor(y);
        let pz = Math.floor(z) + 0.5;
        level.spawnParticles('minecraft:campfire_signal_smoke', false, px, py + 1, pz, 0, 0.2, 0, 0.1, strongEffects ? 100 : 35);
        level.spawnParticles('minecraft:glow', false, px, py + 2, pz, 0, 0, 0, 0.5, strongEffects ? 40 : 15);
        level.playSound(null, px, py, pz, 'minecraft:entity.lightning_bolt.thunder', 'master', strongEffects ? 0.5 : 0.25, 1.0);
        return true;
    } catch (e) {
        console.error(`[联合基地补给错误] 放置 ${title} 木桶失败: ` + e);
        return false;
    }
}

// 原定居点空投：只负责把“已经生成好的同一批 items”放到目标列，不再在内部重新 roll 奖励。
function udsdSpawnAirdropWithItems(level, targetX, targetZ, title, items) {
    if (!level) return false;
    let safeX = udsdSafeFiniteNumber(targetX);
    let safeZ = udsdSafeFiniteNumber(targetZ);
    if (safeX === null || safeZ === null) return false;

    let x = Math.floor(safeX);
    let z = Math.floor(safeZ);
    let loadPos = udsdSafeBlockPos(x, 64, z);
    if (!loadPos || !level.isLoaded(loadPos)) return false;

    let y = -1;
    let maxY = Number(level.getMaxBuildHeight());
    let minY = Number(level.getMinBuildHeight());
    if (!isFinite(maxY) || !isFinite(minY)) return false;

    for (let testY = Math.floor(maxY) - 1; testY > Math.floor(minY); testY--) {
        let blockId = level.getBlock(x, testY, z).id;
        if (!udsdIsAirLikeBlock(blockId)) {
            y = testY + 1;
            break;
        }
    }
    if (y === -1) y = Math.max(64, Math.floor(minY) + 1);
    if (title === UDSD_RAID_BUILDING_TITLE) return udsdPlaceRaidBuildingBarrel(level, x, y, z, items);
    return udsdPlaceSupplyBarrel(level, x, y, z, title, items, true);
}

// 用户要求的最终兜底：原空投无法生成时，直接把同一个奖励木桶刷到玩家当前位置附近。
// 不覆盖玩家脚下已有的机器/方块；优先脚部空气格，其次头顶与周围 3x3 空气格。
function udsdPlaceSupplyAtPlayer(player, title, items) {
    if (!player || !player.isAlive()) return false;
    let pos = udsdSafePlayerPosition(player);
    if (!pos) return false;

    let level = player.getLevel();
    let bx = Math.floor(pos.x);
    let by = Math.floor(pos.y);
    let bz = Math.floor(pos.z);
    let candidates = [
        [0, 0, 0], [0, 1, 0],
        [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
        [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1],
        [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1]
    ];

    for (let c of candidates) {
        let x = bx + c[0], y = by + c[1], z = bz + c[2];
        let blockPos = udsdSafeBlockPos(x, y, z);
        if (!blockPos || !level.isLoaded(blockPos)) continue;
        let id = level.getBlock(x, y, z).id;
        if (!udsdIsAirLikeBlock(id)) continue;
        if (udsdPlaceSupplyBarrel(level, x, y, z, title, items, false)) {
            player.tell(Text.yellow(`⚠ 原定空投点不可用，【${title}】已直接投送到你当前位置。`));
            return true;
        }
    }
    return false;
}

function udsdTryDeliverRaidItems(player, title, items) {
    if (!player || !Array.isArray(items)) return false;
    let pData = player.persistentData;
    let server = player.server;
    let playerDim = player.getLevel().dimension.toString();
    let settlement = udsdSafeSettlementPosition(player);

    // 优先定居点；定居点维度异常/不一致时直接使用玩家所在位置作为主空投列。
    if (settlement && settlement.dim === playerDim) {
        if (udsdSpawnAirdropWithItems(player.getLevel(), settlement.x, settlement.z, title, items)) {
            udsdRaidTrace(server, player, 'DROP', `${title} -> settlement (${Math.floor(settlement.x)},${Math.floor(settlement.z)})`);
            return true;
        }
    } else {
        let p = udsdSafePlayerPosition(player);
        if (p && udsdSpawnAirdropWithItems(player.getLevel(), p.x, p.z, title, items)) {
            udsdRaidTrace(server, player, 'DROP', `${title} -> player-column (${Math.floor(p.x)},${Math.floor(p.z)})`);
            return true;
        }
    }

    // 事务式兜底：仍然使用同一个 items，不重新抽奖。
    let fallback = udsdPlaceSupplyAtPlayer(player, title, items);
    if (fallback) {
        udsdRaidTrace(server, player, 'DROP_FALLBACK', `${title} -> player-nearby`);
        return true;
    }
    udsdRaidTrace(server, player, 'DROP_FAIL', `${title} -> no valid barrel position; transaction retained`);
    return false;
}

// 保留兼容包装，供本文件其他旧调用安全使用。
function spawnAirdropSupply(level, targetX, targetZ, title, lootGenFn) {
    let items;
    try {
        items = lootGenFn();
    } catch (e) {
        console.error(`[联合基地补给错误] 生成 ${title} 物品时发生崩溃: ` + e);
        return false;
    }
    return udsdSpawnAirdropWithItems(level, targetX, targetZ, title, items);
}

function getWeightedBlueprintByMode(mode) {
    let weightSum = 0;
    for (let b of RAID_BLUEPRINT_TABLE) {
        let weight = Number(b[2] || 0);
        if (mode === 'expert_early' && weight <= 1) continue;
        if (mode === 'expert_late' && weight <= 1) weight *= 0.25;
        weightSum += weight;
    }
    if (weightSum <= 0) return RAID_BLUEPRINT_TABLE[RAID_BLUEPRINT_TABLE.length - 1][0];

    let rand = Math.random() * weightSum;
    for (let b of RAID_BLUEPRINT_TABLE) {
        let weight = Number(b[2] || 0);
        if (mode === 'expert_early' && weight <= 1) continue;
        if (mode === 'expert_late' && weight <= 1) weight *= 0.25;
        rand -= weight;
        if (rand <= 0) return b[0];
    }
    return RAID_BLUEPRINT_TABLE[RAID_BLUEPRINT_TABLE.length - 1][0];
}

function getWeightedBlueprint() {
    return getWeightedBlueprintByMode('master');
}

// 奖品仍随机抽取，槽位按 0~26 填入。即使只剩一格也不得漏掉固定奖。
function udsdRaidNextSlot(used) {
    for (let slot = 0; slot < 27; slot++) {
        if (used.includes(slot)) continue;
        used.push(slot);
        return slot;
    }
    return -1;
}

function udsdRaidRandomEntry(pool) {
    if (!Array.isArray(pool) || pool.length <= 0) return null;
    return pool[Math.floor(Math.random() * pool.length)];
}

function udsdRaidPickStrategicEntry() {
    return udsdRaidRandomEntry(RAID_CRASH_CARGO_TABLE);
}

function udsdRaidPickEquipmentEntry(pool) {
    return udsdRaidRandomEntry(pool);
}

function udsdRaidEntryCount(entry) {
    if (!entry) return 1;
    let max = Number(entry[1] || 1);
    if (!isFinite(max) || max < 1) max = 1;
    return 1 + Math.floor(Math.random() * max);
}

function genBlueprintBoxItems(mode, count) {
    let arr = [];
    let used = [];
    let draws = Math.max(1, Math.min(27, Number(count || 1)));
    for (let i = 0; i < draws; i++) {
        let slot = udsdRaidNextSlot(used);
        if (slot < 0) break;
        arr.push({ id: getWeightedBlueprintByMode(mode), Count: 1, Slot: slot });
    }
    return arr;
}

function buildRaidRewardStack(entry, count, slot) {
    // 特殊入口不会作为物品ID写入箱子：每次调用都重新随机类别与类别内的具体 Perk。
    if (entry && entry[0] === '__udsd_random_sbw_perk__') {
        let categoryPool = udsdRaidRandomEntry(RAID_SBW_PERK_CATEGORY_POOLS);
        let perkEntry = udsdRaidRandomEntry(categoryPool);
        if (perkEntry) entry = perkEntry;
        count = 1;
    }
    let stack = { id: entry[0], Count: count, Slot: slot };

    // 载具箱与蓝图箱需要 BlockEntityTag，否则只是一个没有目标池的空容器。
    if (entry[0] === 'superbwarfare:lucky_container') {
        stack.tag = {
            BlockEntityTag: {
                Icon: 'superbwarfare:textures/gui/vehicle/type/civilian.png',
                Location: 'superbwarfare:mobile_vehicles',
                id: 'superbwarfare:lucky_container'
            }
        };
    } else if (entry[0] === 'superbwarfare:small_container') {
        stack.tag = {
            BlockEntityTag: {
                LootTable: 'superbwarfare:containers/blueprints',
                id: 'superbwarfare:small_container'
            }
        };
    }
    return stack;
}

function getMixedItemsFromPools(basicCount, materialCount, equipmentCount, materialPool, equipmentPool) {
    let arr = [];
    let used = [];
    let matPool = Array.isArray(materialPool) && materialPool.length > 0 ? materialPool : RAID_MID_MATERIAL_TABLE;
    let eqPool = Array.isArray(equipmentPool) && equipmentPool.length > 0 ? equipmentPool : RAID_BONUS_EQUIPMENT_TABLE;

    for (let i = 0; i < equipmentCount; i++) {
        let entry = udsdRaidPickEquipmentEntry(eqPool);
        if (!entry) break;
        let slot = udsdRaidNextSlot(used);
        if (slot < 0) break;
        arr.push(buildRaidRewardStack(entry, udsdRaidEntryCount(entry), slot));
    }
    for (let i = 0; i < materialCount; i++) {
        let entry = udsdRaidRandomEntry(matPool);
        if (!entry) break;
        let slot = udsdRaidNextSlot(used);
        if (slot < 0) break;
        arr.push(buildRaidRewardStack(entry, udsdRaidEntryCount(entry), slot));
    }
    for (let i = 0; i < basicCount; i++) {
        let entry = udsdRaidRandomEntry(RAID_MISSION_LOOT_TABLE);
        if (!entry) break;
        let slot = udsdRaidNextSlot(used);
        if (slot < 0) break;
        arr.push(buildRaidRewardStack(entry, udsdRaidEntryCount(entry), slot));
    }
    return arr;
}

function udsdRaidAppendPoolItems(arr, pool, count) {
    if (!Array.isArray(arr) || !Array.isArray(pool) || pool.length <= 0) return arr;
    // 里程碑从空数组开始，战中、结算和固定奖都沿用同一递增槽位。
    for (let i = 0; i < count && arr.length < 27; i++) {
        let entry = udsdRaidRandomEntry(pool);
        if (!entry) break;
        arr.push(buildRaidRewardStack(entry, udsdRaidEntryCount(entry), arr.length));
    }
    return arr;
}

function udsdRaidAppendBulkItems(arr, count, diff) {
    let tiers = diff >= 3 ? ['common', 'medium', 'rare'] : ['common', 'medium'];
    for (let i = 0; i < count && arr.length < 27; i++) {
        let reward = diff >= 2 ? global.udsdRollRecyclableReward(tiers, 1, 1)
            : global.udsdRollNormalSingleReward();
        if (!reward) throw new Error('大宗物资池不可用，保留本次里程碑待重试');
        arr.push({ id: reward.id, Count: reward.Count, Slot: arr.length });
    }
    return arr;
}

function getMixedItemsArr(basicCount, materialCount, equipmentCount) {
    return getMixedItemsFromPools(basicCount, materialCount, equipmentCount, RAID_MID_MATERIAL_TABLE, RAID_BONUS_EQUIPMENT_TABLE);
}

function genExpertEarlyEquipmentItems() {
    // 21 格，偏成品装备；总量低于后勤箱。
    return getMixedItemsFromPools(8, 8, 5, RAID_EXPERT_EARLY_MATERIAL_TABLE, RAID_EXPERT_EARLY_EQUIPMENT_TABLE);
}
function genExpertEarlyMixedItems() {
    // 25 格通用奖励 + 2 格 S炮塔专属奖励，由里程碑统一追加。
    return getMixedItemsFromPools(12, 11, 2, RAID_EXPERT_EARLY_MATERIAL_TABLE, RAID_EXPERT_EARLY_EQUIPMENT_TABLE);
}
function genExpertLateEquipmentItems() {
    // 第 4 波装备箱：21 格常规 Expert 高阶奖励 + 1 格 Master 过渡资产。
    let arr = getMixedItemsFromPools(6, 8, 7, RAID_EXPERT_LATE_MATERIAL_TABLE, RAID_EXPERT_LATE_EQUIPMENT_TABLE);
    return udsdRaidAppendPoolItems(arr, RAID_EXPERT_LATE_MASTER_BRIDGE_TABLE, 1);
}
function genExpertLateMixedItems() {
    // 降低困难封顶波高价值资产密度：只追加 1 格 Master 过渡资产。
    let arr = getMixedItemsFromPools(9, 10, 4, RAID_EXPERT_LATE_MATERIAL_TABLE, RAID_EXPERT_LATE_EQUIPMENT_TABLE);
    return udsdRaidAppendPoolItems(arr, RAID_EXPERT_LATE_MASTER_BRIDGE_TABLE, 1);
}

function genAceBoxItems() {
    let items = [];
    items.push({ id: 'superbwarfare:lucky_container', Count: 1, Slot: 0, tag: { BlockEntityTag: { Icon: "superbwarfare:textures/gui/vehicle/type/civilian.png", Location: "superbwarfare:mobile_vehicles", id: "superbwarfare:lucky_container" } } });
    items.push({ id: 'superbwarfare:small_container', Count: 6, Slot: 1, tag: { BlockEntityTag: { LootTable: "superbwarfare:containers/blueprints", id: "superbwarfare:small_container" } } });
    
    for(let i = 0; i < 8; i++) {
        // 【已修复拼写错误】：RAID_CRASH_CARGO_TABLE
        let entry = udsdRaidPickStrategicEntry();
        let count = 1;
        if (entry.length === 3) count = Math.floor(Math.random() * (entry[2] - entry[1] + 1)) + entry[1];
        else count = 1 + Math.floor(Math.random() * entry[1]);
        
        items.push(buildRaidRewardStack(entry, count, items.length));
    }
    return items;
}

// ==== 新增：用于后期波次的高级混合战备箱 ====
function genMixed3BoxItems() {
    let arr = [];
    arr.push({ id: getWeightedBlueprint(), Count: 1, Slot: 0 });
    for (let i = 0; i < 6; i++) {
        let entry = udsdRaidPickStrategicEntry();
        arr.push(buildRaidRewardStack(entry, udsdRaidEntryCount(entry), arr.length));
    }
    udsdRaidAppendPoolItems(arr, RAID_MID_MATERIAL_TABLE, 12);
    udsdRaidAppendPoolItems(arr, RAID_MISSION_LOOT_TABLE, 8);
    return arr;
}

// ==========================================
//   难度晋升：真菌冲击资格战（不使用 undeadarmy）
// ==========================================
const UDSD_TRIAL_UUID = Java.loadClass('java.util.UUID');
const UDSD_TRIAL_EVOLVED_POOL = [
    'spore:knight',
    'spore:busser',       // Phayres
    'spore:scavenger',
    'spore:slasher',
    'spore:spitter',
    'spore:volatile',
    'spore:gorgon',
    'spore:brute',
    'spore:gargoyle',
    'spore:conductor'
];

// Normal -> Expert：进化体为主，少量混入超进化体。
const UDSD_TRIAL_EXPERT_HYPER_POOL = [
    'spore:inquisitor',
    'spore:brot',
    'spore:hollen',
    'spore:wendigo'
];

// 晋升 Master：超进化体为主，同时保留一部分进化体填充战线。
const UDSD_TRIAL_MASTER_HYPER_POOL = [
    'spore:inquisitor',
    'spore:brot',
    'spore:hollen',
    'spore:grober',
    'spore:wendigo',
    'spore:ogre',
    'spore:hvindicator',  // Axtwerfer
    'spore:hevoker'       // Hexenmeister
];

const UDSD_TRIAL_CALAMITY_POOL = [
    'spore:sieger',
    'spore:howitzer',
    'spore:stahl',
    'spore:hohlfresser',
    'spore:gazenbreacher',
    'spore:kraken',
    'spore:leviathan',
    'spore:hindenburg',
    'spore:verfall'
];

function udsdTrialRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function udsdTrialHorizontalDistanceSq(x1, z1, x2, z2) {
    let dx = Number(x1) - Number(x2);
    let dz = Number(z1) - Number(z2);
    return dx * dx + dz * dz;
}

function udsdTrialIsAirMob(id) {
    return id === 'spore:busser' ||
           id === 'spore:scavenger' ||
           id === 'spore:gargoyle' ||
           id === 'spore:hindenburg' ||
           id === 'spore:verfall';
}

// 晋升战没有总时限，但会持续施加空中压力：每 3 分钟在玩家正上方投放一批飞行单位。
// 初始高度为玩家 Y + 48；若该高度仍被天花板遮挡，则沿同一 X/Z 继续向上寻找直到可以直视天空。
// 本机制只在玩家当前自然加载的区域生成实体，不进行任何 getChunk / forceload / setChunkForced。
const UDSD_TRIAL_AIR_REINFORCEMENT_INTERVAL = 3600; // 3 分钟

function udsdTrialGetGameTime(level, server) {
    try {
        let t = Number(level.time);
        if (isFinite(t)) return t;
    } catch (e) {}
    let fallback = Number(server ? server.tickCount : 0);
    return isFinite(fallback) ? fallback : 0;
}

function udsdFindTrialOpenSkyY(level, player) {
    if (!level || !player) return null;

    let px = udsdSafeFiniteNumber(player.getX());
    let py = udsdSafeFiniteNumber(player.getY());
    let pz = udsdSafeFiniteNumber(player.getZ());
    if (px === null || py === null || pz === null) return null;

    let x = Math.floor(px);
    let z = Math.floor(pz);
    let maxBuildY = Number(level.getMaxBuildHeight());
    let minBuildY = Number(level.getMinBuildHeight());
    if (!isFinite(maxBuildY) || !isFinite(minBuildY)) return null;

    // 从玩家正上方 48 格开始。给大型飞行实体预留顶部空间。
    let startY = Math.floor(py + 48);
    let maxY = Math.floor(maxBuildY) - 12;
    startY = Math.max(Math.floor(minBuildY) + 4, Math.min(maxY, startY));

    for (let y = startY; y <= maxY; y++) {
        let pos = udsdSafeBlockPos(x, y, z);
        if (!pos) return null;

        try {
            // canSeeSky 只做可见性查询，不会主动加载新区块；这里的 X/Z 就是玩家当前所在列。
            if (level.canSeeSky(pos)) return y;
        } catch (e) {
            // 极少数映射环境若 canSeeSky 不可用，则退化为检查该点自身为空气并从世界顶部向下确认无遮挡。
            let id = String(level.getBlock(x, y, z).id);
            if (!udsdIsAirLikeBlock(id)) continue;

            let clear = true;
            for (let sy = y + 1; sy < Math.floor(maxBuildY); sy++) {
                if (!udsdIsAirLikeBlock(String(level.getBlock(x, sy, z).id))) {
                    clear = false;
                    break;
                }
            }
            if (clear) return y;
        }
    }
    return null;
}

function udsdSpawnTrialAirReinforcement(server, player) {
    if (!server || !player || !player.isAlive()) return 0;
    let pData = player.persistentData;
    if (!pData.difficultyTrialActive) return 0;

    let dim = String(pData.difficultyTrialDim || '');
    if (player.getLevel().dimension.toString() !== dim) return 0;

    let level = server.getLevel(dim);
    if (!level) return 0;

    let baseY = udsdFindTrialOpenSkyY(level, player);
    if (baseY === null) {
        player.setStatusMessage(Text.yellow('⚠ 真菌空中增援正在逼近，但当前纵向空间无法确认露天天空。'));
        return 0;
    }

    let px = Number(player.getX());
    let pz = Number(player.getZ());
    if (!isFinite(px) || !isFinite(pz)) return 0;

    let wave = [
        'spore:gargoyle', 'spore:gargoyle', 'spore:gargoyle',
        'spore:scavenger',
        'spore:busser', 'spore:busser', 'spore:busser', 'spore:busser'
    ];
    if (String(pData.difficultyTrialTarget || '') === 'master') {
        wave.push('spore:hindenburg');
    }

    let spawned = 0;
    for (let i = 0; i < wave.length; i++) {
        let mobId = wave[i];
        let mob = level.createEntity(mobId);
        if (!mob) continue;

        // 仍以“玩家正上方”作为中心，只做很小的水平散布，避免多个大型实体完全重叠。
        let spread = mobId === 'spore:hindenburg' ? 6 : 4;
        let sx = px + (Math.random() * spread * 2 - spread);
        let sz = pz + (Math.random() * spread * 2 - spread);
        let sy = baseY + Math.random() * 3 + (mobId === 'spore:hindenburg' ? 6 : 0);

        mob.setPosition(sx, sy, sz);
        mob.spawn();
        spawned++;
    }

    if (spawned > 0) {
        player.setStatusMessage(Text.darkRed(`⚠ 真菌空中增援抵达：本轮 ${spawned} 个飞行单位正在从你正上方进入战区！`));
        player.playSound('minecraft:entity.phantom.ambient', 1.0, 0.7);
    }
    return spawned;
}

// ==========================================
// 晋升战生成点：只使用当前自然加载区域，绝不主动加载/强加载区块
// ==========================================
// 核心固定相对“登记定居点”生成；玩家使用 Token 时站在哪一侧不再参与落点计算。
// 为配合模拟距离 8，仍保留切比雪夫距离（空心正方形）88~96 格的选点带。
// [Bugfix] 玩家出界判定使用的是“定居点水平欧氏距离 128 格”，因此仅限制 96 格正方形会让
// 对角线候选达到约 135.8 格，出现“核心本身在战区外，玩家前往核心反而判出界”的矛盾。
// 核心与脚本补员现在同时要求位于定居点水平 120 格以内，为 128 格玩家边界保留至少 8 格余量。
const UDSD_TRIAL_CORE_MIN_SQUARE_RADIUS = 88;
const UDSD_TRIAL_CORE_MAX_SQUARE_RADIUS = 96;
const UDSD_TRIAL_MAX_SETTLEMENT_SQUARE_RADIUS = 96;
const UDSD_TRIAL_SAFE_HORIZONTAL_RADIUS = 120;

// 玩家实际战区仍是以登记定居点为圆心的水平 128 格圆。
// [QoL] 玩家短暂冲出边界时不再立即判败，而是给予 30 秒返回窗口。
// 计时使用世界 gameTime，避免服务器重启后 server.tickCount 回绕造成误判。
const UDSD_TRIAL_BATTLEFIELD_RADIUS = 128;
const UDSD_TRIAL_OUT_OF_BOUNDS_GRACE_TICKS = 600; // 30 秒

// 只查询“当前是否已自然加载”，本函数本身不会触发区块加载。
function udsdTrialIsPointLoaded(level, x, y, z) {
    if (!level) return false;
    let pos = udsdSafeBlockPos(x, y, z);
    if (!pos) return false;
    try {
        return level.isLoaded(pos);
    } catch (e) {
        return false;
    }
}

// 给定一个已经自然加载的 X/Z 列，寻找该列最高的非空气方块，实体生成在其正上方。
// 不再要求 3x3 地面、4 格净空；只排除“最高表面本身就是水/岩浆”的列。
function udsdFindHighestTrialSurface(level, x, z, yHint) {
    x = Math.floor(Number(x));
    z = Math.floor(Number(z));
    if (!isFinite(x) || !isFinite(z)) return null;

    let minBuildY = Number(level.getMinBuildHeight());
    let maxBuildY = Number(level.getMaxBuildHeight());
    if (!isFinite(minBuildY) || !isFinite(maxBuildY)) return null;

    let probeY = udsdSafeFiniteNumber(yHint);
    if (probeY === null) probeY = 64;
    probeY = Math.max(Math.floor(minBuildY) + 1, Math.min(Math.floor(maxBuildY) - 2, Math.floor(probeY)));
    if (!udsdTrialIsPointLoaded(level, x, probeY, z)) return null;

    let top = Math.floor(maxBuildY) - 2;
    let bottom = Math.floor(minBuildY);
    for (let y = top; y >= bottom; y--) {
        let id = String(level.getBlock(x, y, z).id);
        if (udsdIsAirLikeBlock(id)) continue;

        // 海面/岩浆湖顶面不是核心安全落点；直接换另一根柱。
        if (id === 'minecraft:water' || id === 'minecraft:lava') return null;

        return { x: x + 0.5, y: y + 1, z: z + 0.5 };
    }
    return null;
}

function udsdShuffleTrialCandidates(array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let tmp = array[i];
        array[i] = array[j];
        array[j] = tmp;
    }
    return array;
}

// 核心落点：定居点中心外 88~96 格“空心正方形”边带。
// 这里按 4 格步长铺满候选点，再随机打乱；只从当前自然加载的候选列中取最高表面。
// 这意味着不会因为候选点没加载而主动 getChunk / forceload。
function udsdFindTrialCoreSpawn(level, settlementX, settlementY, settlementZ) {
    settlementX = udsdSafeFiniteNumber(settlementX);
    settlementY = udsdSafeFiniteNumber(settlementY);
    settlementZ = udsdSafeFiniteNumber(settlementZ);
    if (settlementX === null || settlementY === null || settlementZ === null) return null;

    let cx = Math.floor(settlementX);
    let cz = Math.floor(settlementZ);
    let candidates = [];

    let pushCandidate = (x, z) => {
        // 用最终实体中心点（x+0.5/z+0.5）计算空心正方形距离，确保真实位置也严格落在 88~96 内。
        let centerX = x + 0.5;
        let centerZ = z + 0.5;
        let squareDistance = Math.max(
            Math.abs(centerX - settlementX),
            Math.abs(centerZ - settlementZ)
        );
        if (squareDistance < UDSD_TRIAL_CORE_MIN_SQUARE_RADIUS || squareDistance > UDSD_TRIAL_CORE_MAX_SQUARE_RADIUS) return;

        // [Bugfix] 额外使用与玩家“128 格出界判定”相同的水平欧氏距离体系。
        // 核心最多只能位于 120 格圆内，避免对角线候选自身落在玩家合法战区之外。
        if (
            udsdTrialHorizontalDistanceSq(
                centerX,
                centerZ,
                settlementX,
                settlementZ
            ) > UDSD_TRIAL_SAFE_HORIZONTAL_RADIUS * UDSD_TRIAL_SAFE_HORIZONTAL_RADIUS
        ) {
            return;
        }

        candidates.push({ x: x, z: z });
    };

    for (let r = UDSD_TRIAL_CORE_MIN_SQUARE_RADIUS; r <= UDSD_TRIAL_CORE_MAX_SQUARE_RADIUS; r++) {
        for (let offset = -r; offset <= r; offset += 4) {
            pushCandidate(cx + r, cz + offset);
            pushCandidate(cx - r, cz + offset);
            pushCandidate(cx + offset, cz + r);
            pushCandidate(cx + offset, cz - r);
        }
    }

    udsdShuffleTrialCandidates(candidates);

    for (let candidate of candidates) {
        let pos = udsdFindHighestTrialSurface(level, candidate.x, candidate.z, settlementY);
        if (pos) return pos;
    }
    return null;
}

// 普通晋升战单位仍围绕核心出现，但任何候选点都必须同时：
// 1. 留在定居点 96 格空心正方形以内（保持原模拟距离约束）；
// 2. 留在定居点水平 120 格圆内（与核心共享 8 格战区安全余量）。
// 同样只使用已经自然加载的列，不主动加载任何区块。
function udsdFindTrialWaveSpawn(level, coreX, coreY, coreZ, minRadius, maxRadius, airborne, settlementX, settlementZ) {
    coreX = udsdSafeFiniteNumber(coreX);
    coreY = udsdSafeFiniteNumber(coreY);
    coreZ = udsdSafeFiniteNumber(coreZ);
    settlementX = udsdSafeFiniteNumber(settlementX);
    settlementZ = udsdSafeFiniteNumber(settlementZ);
    if (coreX === null || coreY === null || coreZ === null) return null;

    let useSettlementLimit = settlementX !== null && settlementZ !== null;
    let minR = Math.max(0, Number(minRadius) || 0);
    let maxR = Math.max(minR, Number(maxRadius) || minR);

    for (let attempt = 0; attempt < 64; attempt++) {
        let angle = Math.random() * 6.283185307179586;
        let radius = minR + Math.random() * (maxR - minR);
        let x = Math.floor(coreX + Math.cos(angle) * radius);
        let z = Math.floor(coreZ + Math.sin(angle) * radius);
        if (!isFinite(x) || !isFinite(z)) continue;

        if (useSettlementLimit) {
            let spawnCenterX = x + 0.5;
            let spawnCenterZ = z + 0.5;
            let squareDistance = Math.max(
                Math.abs(spawnCenterX - settlementX),
                Math.abs(spawnCenterZ - settlementZ)
            );
            if (squareDistance > UDSD_TRIAL_MAX_SETTLEMENT_SQUARE_RADIUS) continue;

            // [Bugfix] 补员也不能刷到 128 格玩家战区之外，否则玩家追击脚本生成的敌人时仍可能被判逃离。
            if (
                udsdTrialHorizontalDistanceSq(
                    spawnCenterX,
                    spawnCenterZ,
                    settlementX,
                    settlementZ
                ) > UDSD_TRIAL_SAFE_HORIZONTAL_RADIUS * UDSD_TRIAL_SAFE_HORIZONTAL_RADIUS
            ) {
                continue;
            }
        }

        let surface = udsdFindHighestTrialSurface(level, x, z, coreY);
        if (!surface) continue;

        if (airborne) {
            surface.y += udsdTrialRandomInt(10, 18);
            let maxBuildY = Number(level.getMaxBuildHeight());
            if (isFinite(maxBuildY)) surface.y = Math.min(surface.y, Math.floor(maxBuildY) - 4);
        }
        return surface;
    }

    // 极端情况下直接尝试核心所在列；核心本身已经通过 96 格正方形 + 120 格水平圆双重限制。
    // 这里不会加载新区块。
    let fallback = udsdFindHighestTrialSurface(level, Math.floor(coreX), Math.floor(coreZ), coreY);
    if (fallback && airborne) {
        fallback.y += 12;
        let maxBuildY = Number(level.getMaxBuildHeight());
        if (isFinite(maxBuildY)) fallback.y = Math.min(fallback.y, Math.floor(maxBuildY) - 4);
    }
    return fallback;
}

function udsdSpawnTrialEntity(level, mobId, centerX, centerY, centerZ, calamity, settlementX, settlementZ) {
    let airborne = udsdTrialIsAirMob(mobId);
    let pos = udsdFindTrialWaveSpawn(
        level,
        centerX,
        centerY,
        centerZ,
        calamity ? 14 : 6,
        calamity ? 28 : 20,
        airborne,
        settlementX,
        settlementZ
    );
    if (!pos) return false;

    let mob = level.createEntity(mobId);
    if (!mob) return false;

    let spawnY = pos.y;
    if (mobId === 'spore:hindenburg' || mobId === 'spore:verfall') spawnY += 8;

    mob.setPosition(pos.x, spawnY, pos.z);
    mob.spawn();
    return true;
}

function udsdTrialCoreMatches(core, ownerName, trialId) {
    if (global.udsdEntityTypeId(core) !== 'spore:hivetumor') return false;
    let data = core.persistentData;
    return Boolean(data.udsdDifficultyTrialCore) &&
        String(data.udsdDifficultyTrialOwner || '') === ownerName &&
        String(data.udsdDifficultyTrialId || '') === trialId;
}

function udsdFindLoadedTrialCore(level, ownerName, trialId, pData) {
    if (!level || !ownerName || !trialId) return null;
    let uuid = String(pData.difficultyTrialCoreUuid || '');
    if (uuid) {
        let core = level.getEntity(UDSD_TRIAL_UUID.fromString(uuid));
        return udsdTrialCoreMatches(core, ownerName, trialId) && core.isAlive() ? core : null;
    }

    // 兼容更新前已经开打的晋升战。旧存档没有核心 UUID，首次找到后补记。
    let core = null;
    level.getEntities().forEach(entity => {
        if (!core && udsdTrialCoreMatches(entity, ownerName, trialId) && entity.isAlive()) core = entity;
    });
    if (core) pData.difficultyTrialCoreUuid = String(core.uuid);
    return core;
}

function udsdGetActiveTrialCoreOwner(server, core, level) {
    let data = core.persistentData;
    let owner = String(data.udsdDifficultyTrialOwner || '');
    let trialId = String(data.udsdDifficultyTrialId || '');
    let player = owner && trialId ? server.getPlayer(owner) : null;
    if (!player || !level) return null;

    let pData = player.persistentData;
    let expectedUuid = String(pData.difficultyTrialCoreUuid || '');
    let valid = pData.difficultyTrialActive &&
        String(pData.difficultyTrialId || '') === trialId &&
        String(pData.difficultyTrialDim || '') === String(level.dimension) &&
        (!expectedUuid || expectedUuid === String(core.uuid));
    return valid ? player : null;
}

function udsdRemoveTrialCore(core, reason) {
    core.discard();
    console.info('[晋升战] 清理冲击核心 uuid=' + core.uuid + ' reason=' + reason);
}

// 实体注册前拒绝失效核心，区块重新加载也会触发此事件。
EntityEvents.spawned('spore:hivetumor', event => {
    let core = event.entity;
    if (!event.server || !core.persistentData.udsdDifficultyTrialCore) return;
    if (udsdGetActiveTrialCoreOwner(event.server, core, event.level)) return;

    event.cancel();
    udsdRemoveTrialCore(core, 'invalid_on_join');
});

function udsdSweepInvalidTrialCores(server) {
    // getEntities() 是已加载实体的快照，也包含仍被追踪的已移除实体。
    server.getEntities().forEach(core => {
        if (global.udsdEntityTypeId(core) !== 'spore:hivetumor' || !core.persistentData.udsdDifficultyTrialCore) return;
        if (core.isRemoved() || (core.isAlive() && !udsdGetActiveTrialCoreOwner(server, core, core.level))) {
            udsdRemoveTrialCore(core, 'loaded_sweep');
        }
    });
}

// ==========================================
// 晋升战补员人口门槛：只限制“晋升战脚本自己的补员”
// ==========================================
const UDSD_TRIAL_REINFORCE_BASE = 30;
const UDSD_TRIAL_REINFORCE_RADIUS = 128;

// 这里只负责统计玩家附近现存的 Spore 生物。
// 注意：自然刷新、hivetumor 原生召唤、其他事件生成的生物都不会被拦截或删除；
// 它们只会影响“晋升战脚本本轮是否允许补员”的判断。
function udsdTrialIsCountedSporeMob(entity) {
    if (!entity || !entity.isAlive()) return false;

    let id = global.udsdEntityTypeId(entity);
    if (!id.startsWith('spore:')) return false;
    if (id === 'spore:scent') return false;

    try {
        let MobClass = Java.loadClass('net.minecraft.world.entity.Mob');
        if (entity instanceof MobClass) return true;
    } catch (e) {}

    try {
        if (typeof entity.getHealth === 'function' && typeof entity.getMaxHealth === 'function') {
            return Number(entity.getMaxHealth()) > 0;
        }
    } catch (e) {}

    return false;
}

function udsdGetNearbyTrialSporeMobs(level, player, radius) {
    let pos = udsdSafePlayerPosition(player);
    let r = udsdSafeFiniteNumber(radius);
    if (!pos || r === null || r < 0) return [];

    let AABBClass = Java.loadClass('net.minecraft.world.phys.AABB');
    let minY = level.getMinBuildHeight() - 16;
    let maxY = level.getMaxBuildHeight() + 16;
    let box = new AABBClass(
        pos.x - r, minY, pos.z - r,
        pos.x + r, maxY, pos.z + r
    );

    return level.getEntitiesWithin(box).filter(entity => {
        if (!udsdTrialIsCountedSporeMob(entity)) return false;
        return udsdTrialHorizontalDistanceSq(pos.x, pos.z, entity.x, entity.z) <= r * r;
    });
}

function udsdGetTrialSporePopulation(level, player) {
    return udsdGetNearbyTrialSporeMobs(level, player, UDSD_TRIAL_REINFORCE_RADIUS).length;
}

function udsdSpawnDifficultyTrialWave(server, player, triggerReason, forceFirstWave) {
    let pData = player.persistentData;
    if (!pData.difficultyTrialActive) return 0;

    let target = String(pData.difficultyTrialTarget || '');
    let dim = String(pData.difficultyTrialDim || player.getLevel().dimension.toString());
    let level = server.getLevel(dim);
    if (!level) return 0;

    let cx = Number(pData.difficultyTrialCenterX);
    let cy = Number(pData.difficultyTrialCenterY);
    let cz = Number(pData.difficultyTrialCenterZ);
    let sx = Number(pData.difficultyTrialSettlementX);
    let sz = Number(pData.difficultyTrialSettlementZ);
    if (!isFinite(cx) || !isFinite(cy) || !isFinite(cz)) return 0;
    if (!isFinite(sx)) sx = cx;
    if (!isFinite(sz)) sz = cz;

    // “30”不是硬实体上限，而是补员门槛。
    // 每次成功补员后，把门槛抬到本波结束后的实际总人口：
    // 例如 29 -> 一整波刷完变成 35，则下一次必须先降到 35 以下才允许再次补员。
    let currentPopulation = udsdGetTrialSporePopulation(level, player);
    let reinforceThreshold = Number(pData.difficultyTrialReinforceThreshold || UDSD_TRIAL_REINFORCE_BASE);
    if (!isFinite(reinforceThreshold) || reinforceThreshold < UDSD_TRIAL_REINFORCE_BASE) {
        reinforceThreshold = UDSD_TRIAL_REINFORCE_BASE;
    }

    if (!forceFirstWave && currentPopulation >= reinforceThreshold) {
        if (triggerReason === 'hurt') {
            player.setStatusMessage(Text.darkRed(`⚠ 真菌冲击核心受到攻击，但附近菌群尚未跌破补员线 ${reinforceThreshold}，本轮没有新的增援。`));
        }
        return 0;
    }

    let minCount = target === 'master' ? 8 : 4;
    let maxCount = target === 'master' ? 16 : 12;
    let requestedCount = udsdTrialRandomInt(minCount, maxCount);
    let spawned = 0;

    // 一旦本轮被允许，就完整生成整波，不做“剩余名额裁剪”。
    // 因此 29 只时完全可以一波后达到 35、40 等；脚本不会 discard 任何超额单位。
    for (let i = 0; i < requestedCount; i++) {
        let mobId;
        if (target === 'master') {
            let useHyper = Math.random() < 0.60;
            let pool = useHyper ? UDSD_TRIAL_MASTER_HYPER_POOL : UDSD_TRIAL_EVOLVED_POOL;
            mobId = pool[Math.floor(Math.random() * pool.length)];
        } else {
            let useHyper = Math.random() < 0.20;
            let pool = useHyper ? UDSD_TRIAL_EXPERT_HYPER_POOL : UDSD_TRIAL_EVOLVED_POOL;
            mobId = pool[Math.floor(Math.random() * pool.length)];
        }

        if (udsdSpawnTrialEntity(level, mobId, cx, cy, cz, false, sx, sz)) spawned++;
    }

    // Master 每一波额外带 1 个随机灾厄，不计入上面的 8-16 个常规单位。
    if (target === 'master') {
        let calamity = UDSD_TRIAL_CALAMITY_POOL[Math.floor(Math.random() * UDSD_TRIAL_CALAMITY_POOL.length)];
        if (udsdSpawnTrialEntity(level, calamity, cx, cy, cz, true, sx, sz)) spawned++;
    }

    // 记录“本波结束后的实际总人口”作为下一次补员门槛，最低仍为 30。
    // 这样开始晋升时即使已经有 30+ 只 Spore，也会强制刷出第一波，随后立刻进入停补状态。
    let afterPopulation = udsdGetTrialSporePopulation(level, player);
    pData.difficultyTrialReinforceThreshold = Math.max(UDSD_TRIAL_REINFORCE_BASE, afterPopulation);

    if (triggerReason === 'initial') {
        player.setStatusMessage(Text.red(`⚠ 联合基地撤离完成，真菌先头部队已经抵达！（首波生成 ${spawned} 个单位，当前补员线 ${pData.difficultyTrialReinforceThreshold}）`));
    } else if (triggerReason === 'hurt') {
        player.setStatusMessage(Text.darkRed(`⚠ 真菌冲击核心受到攻击，菌群追加了一波援军！（本次生成 ${spawned} 个单位，新的补员线 ${pData.difficultyTrialReinforceThreshold}）`));
    }

    return spawned;
}

function udsdClearDifficultyTrialState(pData) {
    pData.difficultyTrialActive = false;
    pData.difficultyTrialTarget = '';
    pData.difficultyTrialId = '';
    pData.difficultyTrialCoreUuid = '';
    pData.difficultyTrialKills = 0;
    pData.difficultyTrialRequiredKills = 0;
    pData.difficultyTrialDim = '';
    pData.difficultyTrialCenterX = 0;
    pData.difficultyTrialCenterY = 0;
    pData.difficultyTrialCenterZ = 0;
    pData.difficultyTrialSettlementX = 0;
    pData.difficultyTrialSettlementY = 0;
    pData.difficultyTrialSettlementZ = 0;
    pData.difficultyTrialReinforceThreshold = 0;
    pData.difficultyTrialNextHurtWave = 0;
    pData.difficultyTrialCoreInvisibleChecks = 0;
    pData.difficultyTrialLastCoreVisibilityCheckTick = 0;
    pData.difficultyTrialNextAirReinforcementGameTime = 0;
    pData.difficultyTrialOutOfBoundsSinceGameTime = 0;
    pData.difficultyTrialOutOfBoundsWarned = false;
}

function udsdFinishDifficultyTrial(server, player, success, reason) {
    let pData = player.persistentData;
    if (!pData.difficultyTrialActive) return;

    let target = String(pData.difficultyTrialTarget || '');
    let kills = Number(pData.difficultyTrialKills || 0);
    let required = Number(pData.difficultyTrialRequiredKills || 0);
    let dim = String(pData.difficultyTrialDim || '');
    let trialId = String(pData.difficultyTrialId || '');

    // 先关活动标记，防止重复结算。未加载的核心会在重新注册时由 spawned 检查拒绝。
    pData.difficultyTrialActive = false;

    try {
        let core = udsdFindLoadedTrialCore(dim ? server.getLevel(dim) : null, String(player.username), trialId, pData);
        if (core) udsdRemoveTrialCore(core, 'trial_finished');
    } catch (error) {
        console.warn('[晋升战] 结算时清理核心失败，交由巡检回收 trial=' + trialId + ': ' + error);
    }

    if (success) {
        pData.difficultyLevel = target;
        server.runCommandSilent(`gamestage ${target} ${player.username}`);

        player.tell(Text.green("✔ 暂时击溃了闻声而来的真菌部队，剩余的真菌生物群龙无首陷入混乱。"));
        if (target === 'expert') {
            player.tell(Text.red("✔ 专家科技许可与补给评级现已正式生效。"));
            server.tell(Text.red(`✔ [系统播报] ${player.username} 的定居点已在真菌冲击中维持防线，区域评级正式提升至【专家 (Expert)】。`));
        } else if (target === 'master') {
            player.tell(Text.lightPurple("✔ 大师科技许可与补给评级现已正式生效。"));
            server.tell(Text.lightPurple(`✔ [系统播报] ${player.username} 的定居点已在灾厄级真菌冲击中维持防线，区域评级正式提升至【大师 (Master)】。`));
        }
        player.playSound('minecraft:entity.player.levelup', 1.0, 0.8);
    } else {
        player.tell(Text.darkRed(`✖ 难度晋升失败：${reason || '防线未能维持。'}`));
        player.tell(Text.gray(`本次冲击战果：${kills}/${required}。原有科技许可与补给评级保持不变；已消耗的 Token 不返还。`));
        player.playSound('minecraft:entity.ender_dragon.growl', 1.0, 0.7);
    }

    // 晋升战不再拥有任何区块加载/强加载状态，结算时只清理自身战斗数据。
    udsdClearDifficultyTrialState(pData);
}

// 由 tactical_items_logic.js 在玩家使用 Expert / Master Token 时调用。
global.startDifficultyTrial = function(server, player, targetDifficulty) {
    let pData = player.persistentData;
    let current = String(pData.difficultyLevel || 'normal');
    let target = String(targetDifficulty || '');

    if (pData.difficultyTrialActive) {
        player.tell(Text.red("⚠ 你的定居点已经处于真菌冲击中，无法再次调整难度。"));
        return false;
    }
    if (pData.activeRaid) {
        player.tell(Text.red("⚠ 正式袭击尚未结束，联合基地拒绝在交战期间重新划定防区等级。"));
        return false;
    }

    // Expert 只能从 Normal 晋升；Master 可以从 Normal 或 Expert 直接申请。
    let validUpgrade =
        (target === 'expert' && current === 'normal') ||
        (target === 'master' && (current === 'normal' || current === 'expert'));
    if (!validUpgrade) {
        player.tell(Text.red("⚠ 当前难度无法通过该 Token 进行晋升。"));
        return false;
    }

    // 晋升战必须绑定一个已经登记的定居点。
    if (!pData.hasSettlement) {
        player.tell(Text.red("⚠ 未检测到已登记定居点。难度晋升必须在固定防区内进行，本次 Token 未消耗。"));
        return false;
    }

    let dim = String(pData.settlementDim || 'minecraft:overworld');
    let level = server.getLevel(dim);
    if (!level) {
        player.tell(Text.red("⚠ 无法定位你的定居点维度，难度调整已取消。"));
        return false;
    }

    let settlementX = Number(pData.settlementX);
    let settlementY = Number(pData.settlementY);
    let settlementZ = Number(pData.settlementZ);
    if (!isFinite(settlementX) || !isFinite(settlementY) || !isFinite(settlementZ)) {
        player.tell(Text.red("⚠ 定居点坐标数据无效，本次 Token 未消耗。"));
        return false;
    }

    let playerDim = player.getLevel().dimension.toString();
    if (
        playerDim !== dim ||
        udsdTrialHorizontalDistanceSq(player.x, player.z, settlementX, settlementZ) >
            UDSD_TRIAL_BATTLEFIELD_RADIUS * UDSD_TRIAL_BATTLEFIELD_RADIUS
    ) {
        player.tell(Text.red(`⚠ 难度晋升必须在已登记定居点水平 ${UDSD_TRIAL_BATTLEFIELD_RADIUS} 格范围内发起。请返回防区后再次使用 Token。`));
        return false;
    }

    // 冲击核心只以“登记定居点”为锚点：先在 88~96 格空心正方形边带中选取，
    // 再额外要求水平欧氏距离 <=120 格，确保核心本身始终位于玩家 128 格防区边界以内。
    // 只使用当前自然加载的某一列，并直接放到该列最高处。玩家站在哪个方向不参与落点计算。
    // 绝不 getChunk、forceload 或 setChunkForced。
    let tumorPos = udsdFindTrialCoreSpawn(level, settlementX, settlementY, settlementZ);
    if (!tumorPos) {
        player.tell(Text.red("⚠ 定居点 88–96 格外圈且水平 120 格安全战区内，当前没有可直接使用的自然加载地表。本次 Token 未消耗，请确认定居点周边区域处于正常模拟范围内后重试。"));
        return false;
    }

    let tumor = level.createEntity('spore:hivetumor');
    if (!tumor) {
        player.tell(Text.red("⚠ 无法生成 spore:hivetumor，本次 Token 未消耗。请检查 Spore 模组实体注册。"));
        return false;
    }

    let trialId = `DIFF_${server.tickCount}_${player.username}`;

    // 先登记本场晋升状态，再把核心加入世界。
    // 这样 EntityEvents.spawned 的残留核心保险可以可靠地区分“刚生成的有效核心”和“旧存档残留核心”。
    pData.difficultyTrialActive = true;
    pData.difficultyTrialTarget = target;
    pData.difficultyTrialId = trialId;
    pData.difficultyTrialCoreUuid = String(tumor.uuid);
    pData.difficultyTrialKills = 0;
    pData.difficultyTrialRequiredKills = target === 'master' ? 120 : 60;
    pData.difficultyTrialDim = dim;
    pData.difficultyTrialCenterX = tumorPos.x;
    pData.difficultyTrialCenterY = tumorPos.y;
    pData.difficultyTrialCenterZ = tumorPos.z;
    pData.difficultyTrialSettlementX = settlementX;
    pData.difficultyTrialSettlementY = settlementY;
    pData.difficultyTrialSettlementZ = settlementZ;
    pData.difficultyTrialReinforceThreshold = UDSD_TRIAL_REINFORCE_BASE;
    pData.difficultyTrialNextHurtWave = 0;
    pData.difficultyTrialCoreInvisibleChecks = 0;
    pData.difficultyTrialLastCoreVisibilityCheckTick = Number(server.tickCount || 0);
    pData.difficultyTrialOutOfBoundsSinceGameTime = 0;
    pData.difficultyTrialOutOfBoundsWarned = false;
    pData.difficultyTrialNextAirReinforcementGameTime = udsdTrialGetGameTime(level, server) + UDSD_TRIAL_AIR_REINFORCEMENT_INTERVAL;

    tumor.setPosition(tumorPos.x, tumorPos.y, tumorPos.z);
    tumor.customName = Text.darkRed('真菌冲击核心');
    tumor.customNameVisible = true;
    tumor.persistentData.udsdDifficultyTrialCore = true;
    tumor.persistentData.udsdDifficultyTrialOwner = player.username;
    tumor.persistentData.udsdDifficultyTrialId = trialId;
    tumor.spawn();

    let coreSquareDistance = Math.max(
        Math.abs(tumorPos.x - settlementX),
        Math.abs(tumorPos.z - settlementZ)
    );
    let coreHorizontalDistance = Math.sqrt(
        udsdTrialHorizontalDistanceSq(
            tumorPos.x,
            tumorPos.z,
            settlementX,
            settlementZ
        )
    );
    console.info(
        `[晋升战] 袭击核心已生成 @ (${tumorPos.x.toFixed(1)}, ${tumorPos.y.toFixed(1)}, ${tumorPos.z.toFixed(1)})` +
        ` | 方形距离=${coreSquareDistance.toFixed(1)} 水平距离=${coreHorizontalDistance.toFixed(1)}`
    );

    // 全程高亮 + 抗性提升 IV（amplifier 3）。tick 检测还会持续刷新，防止效果被意外清除。
    tumor.potionEffects.add('minecraft:glowing', 999999, 0);
    tumor.potionEffects.add('minecraft:resistance', 999999, 3);

    // 晋升状态已在核心 spawn() 前完成登记；这里直接进入首波生成。

    // 首波永远强制生成一次。即使晋升开始时附近已经超过 30 个 Spore，也照常刷完整首波；
    // 刷完后会把“本波结束后的总人口”记录为补员线，之后只有跌破该数值才允许受伤触发的新补员。
    udsdSpawnDifficultyTrialWave(server, player, 'initial', true);

    server.tell(Text.darkRed(`⚠ [全服警报] 联合基地部队正撤离该区域，${player.username} 的定居点即将面临真菌冲击。`));
    player.tell(Text.yellow(`【防区状态】晋升至 ${target === 'master' ? '大师 (Master)' : '专家 (Expert)'} 的科技许可与补给评级暂未生效。`));
    player.tell(Text.yellow(`摧毁【真菌冲击核心】蜂巢肿瘤，或在防区内累计消灭 ${pData.difficultyTrialRequiredKills} 个 Spore 生物，即可稳定防线。`));
    player.tell(Text.darkGray("死亡、跨维度或下线会使晋升立即失败；离开定居点水平 128 格防区时会先收到警告，只有连续 30 秒未返回才判定逃离。冲击核心每 30 秒校验一次，连续 8 次不可见会持续警告，第 9 次仍不可见将判定丢失目标。晋升战没有总时限，但每 3 分钟会有一批空中增援从你正上方进入战区。"));
    player.playSound('minecraft:entity.wither.spawn', 1.0, 0.6);
    return true;
};

// 蜂巢肿瘤受伤：额外刷一波，独立 60 秒 CD。
EntityEvents.hurt('spore:hivetumor', event => {
    // 炮兵友军弹不算作蜂巢肿瘤受伤，避免无伤流弹误触发晋升战补员。
    let artilleryDirect = null;
    try { artilleryDirect = event.source.getDirectEntity(); } catch (e) {}
    if (artilleryDirect) {
        let isFriendlyArtilleryProjectile = false;
        try { isFriendlyArtilleryProjectile = artilleryDirect.persistentData.getBoolean('udsdSporeArtilleryProjectile'); } catch (e) {}
        if (isFriendlyArtilleryProjectile) return;
    }

    let tumor = event.entity;
    if (!tumor.persistentData.udsdDifficultyTrialCore) return;

    let player = udsdGetActiveTrialCoreOwner(event.server, tumor, event.level);
    if (!player) return;

    let pData = player.persistentData;

    let now = event.server.tickCount;
    let next = Number(pData.difficultyTrialNextHurtWave || 0);
    if (now < next) return;

    // 只有真正成功补出一波时才进入 60 秒 CD。
    // 若因为当前人口仍高于补员线而被阻挡，则不会浪费 CD；等人口下降后再次攻击核心即可立刻触发。
    let spawned = udsdSpawnDifficultyTrialWave(event.server, player, 'hurt', false);
    if (spawned > 0) {
        pData.difficultyTrialNextHurtWave = now + 1200;
    }
});

// 死亡统计：不再要求“本次脚本生成”的专属标记；只要活动玩家附近水平 128 格内有 Spore 生物死亡就计入战果。
EntityEvents.death(event => {
    let entity = event.entity;
    let typeStr = global.udsdEntityTypeId(entity);
    if (!typeStr.startsWith('spore:')) return;

    let eData = entity.persistentData;
    if (eData.udsdDifficultyTrialCore) {
        let owner = udsdGetActiveTrialCoreOwner(event.server, entity, event.level);
        if (owner) udsdFinishDifficultyTrial(event.server, owner, true, '真菌冲击核心已被摧毁');
        // 核心死亡本身用于直接完成对应晋升，不再额外计入其他玩家的普通战果。
        return;
    }

    let deathDim = entity.level.dimension.toString();
    let ex = Number(entity.x);
    let ez = Number(entity.z);

    event.server.players.forEach(player => {
        let pData = player.persistentData;
        if (!pData.difficultyTrialActive) return;
        if (player.getLevel().dimension.toString() !== deathDim) return;
        if (udsdTrialHorizontalDistanceSq(player.x, player.z, ex, ez) > 128 * 128) return;

        pData.difficultyTrialKills = Number(pData.difficultyTrialKills || 0) + 1;
        let kills = Number(pData.difficultyTrialKills);
        let required = Number(pData.difficultyTrialRequiredKills || 0);

        if (kills >= required) {
            udsdFinishDifficultyTrial(event.server, player, true, '真菌冲击部队已遭受无法维持攻势的损失');
        } else if (kills % 10 === 0) {
            player.setStatusMessage(Text.gray(`真菌冲击战果：${kills}/${required}`));
        }
    });
});

// 玩家死亡直接判定晋升失败。
EntityEvents.death(event => {
    let entity = event.entity;
    if (!entity.isPlayer || !entity.isPlayer()) return;
    if (entity.persistentData.difficultyTrialActive) {
        udsdFinishDifficultyTrial(event.server, entity, false, '指挥官阵亡，联合基地拒绝提升该防区等级。');
    }
});

// 核心存在性检测与防逃离检测（不主动加载区块）。
// 玩家跨维度/离开防区仍按 1 秒频率检查；核心本体则严格每 30 秒检查一次。
// 核心所在区块未加载与“区块已加载但找不到核心”统一记为一次不可见。
// 找回核心后累计次数立即清零；前 8 次只警告，第 9 次仍不可见才判定丢失目标。
ServerEvents.tick(event => {
    try {
    let server = event.server;
    let now = Number(server.tickCount || 0);
    if (now % 20 !== 0) return;
    if (now % 600 === 20) udsdSweepInvalidTrialCores(server);

    server.players.forEach(player => {
        let pData = player.persistentData;
        if (!pData.difficultyTrialActive) return;

        let dim = String(pData.difficultyTrialDim || '');
        let sx = Number(pData.difficultyTrialSettlementX);
        let sz = Number(pData.difficultyTrialSettlementZ);
        let trialId = String(pData.difficultyTrialId || '');
        let playerDim = player.getLevel().dimension.toString();

        // 跨维度直接失败。
        if (playerDim !== dim) {
            udsdFinishDifficultyTrial(server, player, false, '指挥官离开了定居点所在维度，防区失去有效抵抗。');
            return;
        }

        let level = server.getLevel(dim);
        if (!level) {
            udsdFinishDifficultyTrial(server, player, false, '真菌冲击核心所在维度已无法访问。');
            return;
        }

        // 晋升战不设总超时；所有长时间状态统一使用世界 gameTime，
        // 避免服务器重启后 server.tickCount 回绕造成计时紊乱。
        let trialGameTime = udsdTrialGetGameTime(level, server);

        // [QoL] 水平出界改为“警告 -> 30 秒连续出界 -> 失败”。
        // 只要玩家在倒计时结束前重新进入 128 格圆内，本次出界记录立即清零；
        // 之后若再次出界，会重新获得完整 30 秒返回窗口。跨维度仍然立即失败。
        let outsideBattlefield =
            udsdTrialHorizontalDistanceSq(player.x, player.z, sx, sz) >
            UDSD_TRIAL_BATTLEFIELD_RADIUS * UDSD_TRIAL_BATTLEFIELD_RADIUS;

        let outSince = Number(pData.difficultyTrialOutOfBoundsSinceGameTime || 0);
        if (!isFinite(outSince) || outSince < 0 || trialGameTime < outSince) {
            outSince = 0;
            pData.difficultyTrialOutOfBoundsSinceGameTime = 0;
            pData.difficultyTrialOutOfBoundsWarned = false;
        }

        if (outsideBattlefield) {
            if (outSince <= 0) {
                outSince = trialGameTime;
                pData.difficultyTrialOutOfBoundsSinceGameTime = outSince;
                pData.difficultyTrialOutOfBoundsWarned = true;

                player.tell(
                    Text.red(
                        `⚠ [防区警告] 你已离开定居点水平 ${UDSD_TRIAL_BATTLEFIELD_RADIUS} 格防区！` +
                        `请在 30 秒内返回，否则本次晋升将判定失败。`
                    )
                );
                player.playSound('minecraft:block.note_block.bass', 1.0, 0.7);
            }

            let elapsedOutside = Math.max(0, trialGameTime - outSince);
            let remainingTicks = UDSD_TRIAL_OUT_OF_BOUNDS_GRACE_TICKS - elapsedOutside;

            if (remainingTicks <= 0) {
                udsdFinishDifficultyTrial(
                    server,
                    player,
                    false,
                    `指挥官连续 30 秒位于定居点水平 ${UDSD_TRIAL_BATTLEFIELD_RADIUS} 格防区之外，联合基地判定其逃离战区。`
                );
                return;
            }

            let remainingSeconds = Math.max(1, Math.ceil(remainingTicks / 20));
            player.setStatusMessage(
                Text.red(
                    `⚠ 已离开晋升战防区：请返回 ${UDSD_TRIAL_BATTLEFIELD_RADIUS} 格范围内，剩余 ${remainingSeconds} 秒`
                )
            );
        } else if (outSince > 0 || pData.difficultyTrialOutOfBoundsWarned) {
            pData.difficultyTrialOutOfBoundsSinceGameTime = 0;
            pData.difficultyTrialOutOfBoundsWarned = false;
            player.tell(Text.green('✔ 已重新进入晋升战防区，逃离判定已取消。'));
            player.playSound('minecraft:block.note_block.pling', 0.8, 1.4);
        }

        // 晋升战不设总超时；只要仍在进行，每 3 分钟从玩家正上方追加一次空中压力。
        let nextAirReinforcement = Number(pData.difficultyTrialNextAirReinforcementGameTime || 0);
        if (!isFinite(nextAirReinforcement) || nextAirReinforcement <= 0) {
            pData.difficultyTrialNextAirReinforcementGameTime = trialGameTime + UDSD_TRIAL_AIR_REINFORCEMENT_INTERVAL;
        } else if (trialGameTime >= nextAirReinforcement) {
            udsdSpawnTrialAirReinforcement(server, player);
            // 不补发离线/卡顿期间错过的多轮，当前时点重新开始下一轮 3 分钟计时。
            pData.difficultyTrialNextAirReinforcementGameTime = trialGameTime + UDSD_TRIAL_AIR_REINFORCEMENT_INTERVAL;
        }

        // 核心存在性只每 600 tick（30 秒）检查一次。
        // 使用“上次检查 tick”而不是全局取模，确保每场晋升都是从开始时计时；
        // 服务器重启导致 tickCount 回绕时，只重新建立计时基准，不会误判不可见。
        let lastCoreCheck = Number(pData.difficultyTrialLastCoreVisibilityCheckTick || 0);
        if (!isFinite(lastCoreCheck) || lastCoreCheck < 0 || now < lastCoreCheck) {
            pData.difficultyTrialLastCoreVisibilityCheckTick = now;
            return;
        }
        if (now - lastCoreCheck < 600) return;
        pData.difficultyTrialLastCoreVisibilityCheckTick = now;

        let core = udsdFindLoadedTrialCore(level, String(player.username), trialId, pData);
        if (!core) {
            let invisibleChecks = Number(pData.difficultyTrialCoreInvisibleChecks || 0) + 1;
            if (!isFinite(invisibleChecks) || invisibleChecks < 1) invisibleChecks = 1;
            pData.difficultyTrialCoreInvisibleChecks = invisibleChecks;

            // 前 8 次只提示，不进行任何胜负结算。
            if (invisibleChecks <= 8) {
                player.tell(Text.yellow(`警告，连续 ${invisibleChecks} 次未定位到冲击核心，第 9 次仍无法定位将判定为丢失目标！`));
                return;
            }

            // 第 9 次判定仍然不可见才真正失败。
            udsdFinishDifficultyTrial(
                server,
                player,
                false,
                '连续 9 次未定位到冲击核心，联合基地判定已经丢失目标。'
            );
            return;
        }

        // 只要某次 30 秒检查重新找到核心，之前所有不可见累计立即清零。
        let previousInvisibleChecks = Number(pData.difficultyTrialCoreInvisibleChecks || 0);
        if (previousInvisibleChecks > 0) {
            pData.difficultyTrialCoreInvisibleChecks = 0;
            player.tell(Text.green('✔ 已重新定位冲击核心，累计不可见次数已清零。'));
        }

        // 找得到核心时刷新高亮和抗性提升 IV。
        // 700 tick 略长于 30 秒监测周期，避免效果在两次校验之间出现空档。
        core.potionEffects.add('minecraft:glowing', 700, 0);
        core.potionEffects.add('minecraft:resistance', 700, 3);
    });

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/hit.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

// ==========================================
//   正式袭击：Majrusz UndeadArmy 状态驱动
// ==========================================
// 1. 不再用玩家亲手击杀作为正式袭击奖励进度。
// 2. 通过 UndeadArmyHelper 直接绑定本次军团，并读取 currentWave / mobsLeft / phase。
// 3. participants 仅由 Majrusz 自己用于多人规模修正，绝不用于奖励归属。
// 4. 奖励归属固定为触发本次正式袭击的 owner。

let UDSD_UNDEAD_ARMY_API_CACHE = null;
let UDSD_UNDEAD_ARMY_API_FAILED = false;

function udsdGetUndeadArmyApi() {
    if (UDSD_UNDEAD_ARMY_API_CACHE) return UDSD_UNDEAD_ARMY_API_CACHE;
    if (UDSD_UNDEAD_ARMY_API_FAILED) return null;
    try {
        UDSD_UNDEAD_ARMY_API_CACHE = {
            Helper: Java.loadClass('com.majruszsdifficulty.undeadarmy.UndeadArmyHelper'),
            Direction: Java.loadClass('com.majruszsdifficulty.undeadarmy.UndeadArmy$Direction'),
            Optional: Java.loadClass('java.util.Optional')
        };
        return UDSD_UNDEAD_ARMY_API_CACHE;
    } catch (e) {
        UDSD_UNDEAD_ARMY_API_FAILED = true;
        console.error('[UDSD袭击] 无法加载 Majrusz UndeadArmy API: ' + e);
        return null;
    }
}

function udsdJavaListSize(list) {
    if (!list) return 0;
    try { return Number(list.size()); } catch (e) {}
    try { return Number(list.length); } catch (e) {}
    return 0;
}

function udsdJavaListGet(list, index) {
    if (!list) return null;
    try { return list.get(index); } catch (e) {}
    try { return list[index]; } catch (e) {}
    return null;
}

function udsdGetJavaBlockPosCoords(pos) {
    if (!pos) return null;
    try {
        let x = udsdSafeFiniteNumber(pos.getX());
        let y = udsdSafeFiniteNumber(pos.getY());
        let z = udsdSafeFiniteNumber(pos.getZ());
        if (x !== null && y !== null && z !== null) return { x: Math.floor(x), y: Math.floor(y), z: Math.floor(z) };
    } catch (e) {}
    return null;
}

function udsdGetArmyState(army) {
    try {
        if (!army || !army.phase || !army.phase.state) return '';
        return String(army.phase.state.toString());
    } catch (e) {
        return '';
    }
}

// 正式军团只由 KJS 显式创建和绑定；原生击杀触发已在模组配置中关闭。
function udsdHitSafeText(value) {
    try { return String(value); } catch (e) { return '<unprintable>'; }
}

function udsdHitLogError(scope, error, context) {
    let contextText = '';
    if (context) {
        try {
            let parts = [];
            Object.keys(context).forEach(key => {
                parts.push(`${key}=${udsdHitSafeText(context[key])}`);
            });
            if (parts.length > 0) contextText = ' | ' + parts.join(', ');
        } catch (ignored) {}
    }

    console.error(`[UDSD袭击][${scope}] ${udsdHitSafeText(error)}${contextText}`);

    try {
        if (error && error.stack) {
            console.error(`[UDSD袭击][${scope}] JS stack:\n${udsdHitSafeText(error.stack)}`);
        }
    } catch (ignored) {}

    try {
        let javaError = error && error.javaException ? error.javaException : null;
        if (javaError) {
            console.error(`[UDSD袭击][${scope}] Java exception: ${udsdHitSafeText(javaError)}`);
            let trace = javaError.getStackTrace ? javaError.getStackTrace() : null;
            if (trace) {
                let length = Number(trace.length);
                if (!isFinite(length) && trace.size) length = Number(trace.size());
                if (!isFinite(length)) length = 0;
                length = Math.min(Math.floor(length), 64);
                for (let i = 0; i < length; i++) {
                    let frame = trace[i];
                    if (frame === undefined && trace.get) frame = trace.get(i);
                    console.error(`[UDSD袭击][${scope}]    at ${udsdHitSafeText(frame)}`);
                }
            }
            let cause = javaError.getCause ? javaError.getCause() : null;
            if (cause && cause !== javaError) {
                console.error(`[UDSD袭击][${scope}] Caused by: ${udsdHitSafeText(cause)}`);
            }
        }
    } catch (ignored) {}
}

function udsdRaidGameTime(server) {
    try {
        let level = server.getLevel('minecraft:overworld');
        let t = Number(level.time);
        if (isFinite(t)) return t;
    } catch (e) {}
    return Number(server.tickCount || 0);
}


// ==========================================
//   正式袭击冷却 V2：gameTime 为唯一真实时间轴
// ==========================================
// 设计：
// 1. globalRaidCooldownUntilGameTime：全服袭击锁，只限制“是否允许出现下一场正式袭击”。
// 2. raidCooldownUntilGameTime：真正的个人战后冷却，只写给本次袭击/惩罚的 owner。
// 3. 旧字段 globalRaidCooldown / raidCooldownUntil 仅保留为“当前 server.tickCount 时间轴上的显示镜像”，
//    兼容战术终端或其他尚未迁移的脚本读取；游戏逻辑不再依赖它们。
// 4. 首次加载新版时会尝试迁移仍然合理的旧冷却。
//    明显超过旧设计最大时长的值会视为“服务器重启造成的陈旧绝对 tick”并直接清除。
const UDSD_GLOBAL_RAID_LOCK_MAX_TICKS = 144000; // 旧设计最大：正式军团期间 2 小时
const UDSD_PERSONAL_RAID_COOLDOWN_TICKS = 72000; // 战后个人冷却：1 小时
const UDSD_RAID_COUNTDOWN_PENALTY_THREAT = 50;
const UDSD_ACTIVE_RAID_ESCAPE_THREAT = 49;
const UDSD_FORMAL_RAID_BATTLEFIELD_HALF_SIZE = 128;
const UDSD_FORMAL_RAID_OUT_OF_BOUNDS_GRACE_TICKS = 1200; // 60 秒
const UDSD_FORMAL_RAID_OBSERVER_CHECK_INTERVAL = 100; // 5 秒
const UDSD_FORMAL_RAID_OBSERVER_MAX_INVALID_CHECKS = 6; // 第 6 次连续非法检查时失败
const UDSD_FORMAL_RAID_OBSERVER_MAX_XZ_OFFSET = 64;
const UDSD_FORMAL_RAID_OBSERVER_MAX_Y_OFFSET = 32;

function udsdRaidSafeTickCount(server) {
    let tick = Number(server ? server.tickCount : 0);
    return isFinite(tick) && tick >= 0 ? tick : 0;
}

function udsdEnsureGlobalRaidCooldownV2(server) {
    if (!server || !server.persistentData) return 0;
    let sData = server.persistentData;
    let nowGameTime = udsdRaidGameTime(server);
    let nowTick = udsdRaidSafeTickCount(server);

    if (!sData.getBoolean('udsdGlobalRaidCooldownV2Migrated')) {
        let legacyUntil = Number(sData.globalRaidCooldown || 0);
        let legacyRemaining = isFinite(legacyUntil) ? legacyUntil - nowTick : 0;

        // 只迁移“在当前 server.tickCount 时间轴上仍然合理”的旧值。
        // 如果因为重启造成 6 小时、10 小时之类的异常剩余，直接丢弃。
        if (legacyRemaining > 0 && legacyRemaining <= UDSD_GLOBAL_RAID_LOCK_MAX_TICKS) {
            sData.globalRaidCooldownUntilGameTime = nowGameTime + legacyRemaining;
        } else {
            sData.globalRaidCooldownUntilGameTime = 0;
        }
        sData.udsdGlobalRaidCooldownV2Migrated = true;
    }

    let until = Number(sData.globalRaidCooldownUntilGameTime || 0);
    if (!isFinite(until) || until <= nowGameTime) {
        sData.globalRaidCooldownUntilGameTime = 0;
        sData.globalRaidCooldown = nowTick;
        return 0;
    }

    let remaining = Math.max(0, until - nowGameTime);
    // 旧字段只做兼容镜像，始终转换回“本次服务器运行”的 tickCount。
    sData.globalRaidCooldown = nowTick + remaining;
    return remaining;
}

function udsdSetGlobalRaidCooldown(server, durationTicks) {
    if (!server || !server.persistentData) return;
    let duration = Number(durationTicks || 0);
    if (!isFinite(duration) || duration < 0) duration = 0;

    let nowGameTime = udsdRaidGameTime(server);
    let nowTick = udsdRaidSafeTickCount(server);
    server.persistentData.udsdGlobalRaidCooldownV2Migrated = true;
    server.persistentData.globalRaidCooldownUntilGameTime = duration > 0 ? nowGameTime + duration : 0;
    server.persistentData.globalRaidCooldown = nowTick + duration;
}

function udsdClearGlobalRaidCooldown(server) {
    server.persistentData.udsdRaidCountdownLockUntilGameTime = 0;
    server.persistentData.udsdRaidCountdownEpoch = Number(server.persistentData.udsdRaidCountdownEpoch || 0) + 1;
    udsdSetGlobalRaidCooldown(server, 0);
}

function udsdGetGlobalRaidCooldownRemaining(server) {
    // 到期tick仍保留集结席位，直到同步的开战回调接管，避免另一个玩家抢占。
    let countdownUntil = Number(server.persistentData.udsdRaidCountdownLockUntilGameTime || 0);
    if (countdownUntil > 0) {
        if (udsdRaidGameTime(server) <= countdownUntil + 200) {
            return Math.max(1, udsdEnsureGlobalRaidCooldownV2(server));
        }
        // 回调丢失（例如集结中重载脚本）时，10秒宽限后释放并作废旧回调。
        server.persistentData.udsdRaidCountdownLockUntilGameTime = 0;
        server.persistentData.udsdRaidCountdownEpoch = Number(server.persistentData.udsdRaidCountdownEpoch || 0) + 1;
    }
    // 交战锁按真实状态保活，避免长时间战斗耗尽时间戳后并发开战。
    let active = false;
    server.players.forEach(player => { if (player.persistentData.activeRaid) active = true; });
    if (active && !(server.persistentData.endgame && server.persistentData.endgame.active)) {
        udsdSetGlobalRaidCooldown(server, 144000);
    }
    return udsdEnsureGlobalRaidCooldownV2(server);
}

function udsdEnsurePlayerRaidCooldownV2(server, player) {
    if (!server || !player || !player.persistentData) return 0;
    let pData = player.persistentData;
    let nowGameTime = udsdRaidGameTime(server);
    let nowTick = udsdRaidSafeTickCount(server);

    if (!pData.getBoolean('udsdPersonalRaidCooldownV2Migrated')) {
        let legacyUntil = Number(pData.raidCooldownUntil || 0);
        let legacyRemaining = isFinite(legacyUntil) ? legacyUntil - nowTick : 0;

        // 旧版会在“别人的正式袭击开始”时给所有在线玩家写 2 小时个人冷却。
        // 新版个人冷却合法最大值只有 1 小时，因此：
        // - activeRaid 玩家不迁移旧个人锁（正式军团本身由全局锁约束）；
        // - 0~1 小时的旧值视为可能是真实战后冷却并迁移；
        // - >1 小时的旧值视为旧版全服误写或重启陈旧值，直接清除。
        if (!pData.activeRaid &&
            legacyRemaining > 0 &&
            legacyRemaining <= UDSD_PERSONAL_RAID_COOLDOWN_TICKS) {
            pData.raidCooldownUntilGameTime = nowGameTime + legacyRemaining;
        } else {
            pData.raidCooldownUntilGameTime = 0;
        }
        pData.udsdPersonalRaidCooldownV2Migrated = true;
    }

    let until = Number(pData.raidCooldownUntilGameTime || 0);
    if (!isFinite(until) || until <= nowGameTime) {
        pData.raidCooldownUntilGameTime = 0;
        pData.raidCooldownUntil = nowTick;
        return 0;
    }

    let remaining = Math.max(0, until - nowGameTime);
    pData.raidCooldownUntil = nowTick + remaining;
    return remaining;
}

function udsdSetPlayerRaidCooldown(server, player, durationTicks) {
    if (!server || !player || !player.persistentData) return;
    let duration = Number(durationTicks || 0);
    if (!isFinite(duration) || duration < 0) duration = 0;

    let nowGameTime = udsdRaidGameTime(server);
    let nowTick = udsdRaidSafeTickCount(server);
    let pData = player.persistentData;

    pData.udsdPersonalRaidCooldownV2Migrated = true;
    pData.raidCooldownUntilGameTime = duration > 0 ? nowGameTime + duration : 0;
    pData.raidCooldownUntil = nowTick + duration;
}

function udsdClearPlayerRaidCooldown(server, player) {
    udsdSetPlayerRaidCooldown(server, player, 0);
}

function udsdGetPlayerRaidCooldownRemaining(server, player) {
    return udsdEnsurePlayerRaidCooldownV2(server, player);
}

// 每秒同步一次旧字段镜像。
// 这样即使战术终端仍然使用 “raidCooldownUntil - server.tickCount” 显示，
// 也会得到正确剩余时间；服务器重启后最多 1 秒即可自动修正旧异常值。
ServerEvents.tick(event => {
    try {
    let server = event.server;
    let tick = udsdRaidSafeTickCount(server);
    if (tick % 20 !== 0) return;

    udsdGetGlobalRaidCooldownRemaining(server);
    server.players.forEach(player => {
        udsdGetPlayerRaidCooldownRemaining(server, player);
        if (global.udsdCheckThreatRaid) global.udsdCheckThreatRaid(server, player);
    });

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/hit.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

// ==========================================
//   正式袭击出生线氛围感染者
// ==========================================
// 独立定义，不直接引用 endgame.js 的同名内容，方便两套事件后续分别调整。
const UDSD_RAID_AMBIENT_INFECTED = [
    'spore:inf_human',
    'spore:inf_husk',
    'spore:inf_villager',
    'spore:inf_wanderer',
    'spore:inf_pillager',
    'spore:inf_vindicator',
    'spore:inf_witch',
    'spore:inf_evoker'
];
const UDSD_RAID_AMBIENT_INTERVAL_TICKS = 600; // 30 秒
const UDSD_RAID_AMBIENT_LIFETIME_TICKS = 300; // 15 秒
const UDSD_RAID_AMBIENT_SPAWN_RADIUS = 81; // area_radius(96) - 15

function udsdRaidAmbientGroupSize(player) {
    let diff = String(player.persistentData.raidInitialDifficulty || player.persistentData.difficultyLevel || 'normal');
    if (diff === 'master') return 16 + Math.floor(Math.random() * 9); // 16~24
    if (diff === 'expert') return 8 + Math.floor(Math.random() * 5);  // 8~12
    return 2 + Math.floor(Math.random() * 3);                         // 2~4
}

function udsdRaidAmbientDirection(pData) {
    let name = String(pData.raidArmyDirection || '').toUpperCase();
    if (name === 'EAST') return { x: 1, z: 0 };
    if (name === 'WEST') return { x: -1, z: 0 };
    if (name === 'SOUTH') return { x: 0, z: 1 };
    if (name === 'NORTH') return { x: 0, z: -1 };
    return null;
}

function udsdTrySpawnRaidAmbientInfected(server, player, army) {
    if (!server || !player || !army || !player.persistentData.activeRaid) return 0;
    let pData = player.persistentData;
    let state = udsdGetArmyState(army);
    if (state !== 'WAVE_PREPARING' && state !== 'WAVE_ONGOING') return 0;

    let now = udsdRaidGameTime(server);
    let next = Number(pData.raidAmbientNextSpawnGameTime || 0);
    if (!isFinite(next) || next <= 0 || now < next - UDSD_RAID_AMBIENT_INTERVAL_TICKS) {
        pData.raidAmbientNextSpawnGameTime = now + UDSD_RAID_AMBIENT_INTERVAL_TICKS;
        return 0;
    }
    if (now < next) return 0;

    // 先提交下一次时间，再尝试生成；即使本轮地形不合适，也不会每 5 tick 重试。
    pData.raidAmbientNextSpawnGameTime = now + UDSD_RAID_AMBIENT_INTERVAL_TICKS;
    let direction = udsdRaidAmbientDirection(pData);
    let bx = udsdSafeFiniteNumber(pData.raidArmyX);
    let by = udsdSafeFiniteNumber(pData.raidArmyY);
    let bz = udsdSafeFiniteNumber(pData.raidArmyZ);
    if (!direction || bx === null || by === null || bz === null) return 0;

    let level = server.getLevel('minecraft:overworld');
    if (!level) return 0;
    let centerX = bx + direction.x * UDSD_RAID_AMBIENT_SPAWN_RADIUS;
    let centerZ = bz + direction.z * UDSD_RAID_AMBIENT_SPAWN_RADIUS;
    let sideX = -direction.z;
    let sideZ = direction.x;
    let requested = udsdRaidAmbientGroupSize(player);
    let spawned = 0;

    for (let i = 0; i < requested; i++) {
        let lateral = Math.random() * 48 - 24;
        let depth = Math.random() * 16 - 8;
        let sx = Math.floor(centerX + sideX * lateral + direction.x * depth);
        let sz = Math.floor(centerZ + sideZ * lateral + direction.z * depth);
        let pos = udsdFindHighestTrialSurface(level, sx, sz, by);
        if (!pos) continue;

        let mobId = UDSD_RAID_AMBIENT_INFECTED[Math.floor(Math.random() * UDSD_RAID_AMBIENT_INFECTED.length)];
        try {
            let mob = level.createEntity(mobId);
            if (!mob) continue;
            mob.mergeNbt({ NoAI: 1 });
            mob.setPosition(pos.x, pos.y, pos.z);
            mob.spawn();
            spawned++;
            server.scheduleInTicks(UDSD_RAID_AMBIENT_LIFETIME_TICKS, () => {
                try { if (mob && mob.isAlive()) mob.discard(); } catch (ignored) {}
            });
        } catch (e) {
            udsdHitLogError('RaidAmbientSpawn', e, { mob: mobId, x: sx, z: sz });
        }
    }
    return spawned;
}

function udsdBindRaidArmy(player, army) {
    if (!player || !army) return false;
    let coords = udsdGetJavaBlockPosCoords(army.position);
    if (!coords) return false;
    let pData = player.persistentData;
    pData.raidArmyBound = true;
    pData.raidArmyX = coords.x;
    pData.raidArmyY = coords.y;
    pData.raidArmyZ = coords.z;
    pData.raidArmyDirection = army.direction ? String(army.direction.toString()) : '';
    pData.raidArmyMissingChecks = 0;
    return true;
}

function udsdFindBoundRaidArmy(player, armiesOverride) {
    if (!player || !player.persistentData.raidArmyBound) return null;
    let pData = player.persistentData;
    let bx = udsdSafeFiniteNumber(pData.raidArmyX);
    let by = udsdSafeFiniteNumber(pData.raidArmyY);
    let bz = udsdSafeFiniteNumber(pData.raidArmyZ);
    if (bx === null || by === null || bz === null) return null;

    let api = udsdGetUndeadArmyApi();
    if (!api) return null;
    let armies = armiesOverride || api.Helper.getUndeadArmies();
    let size = udsdJavaListSize(armies);
    for (let i = 0; i < size; i++) {
        let army = udsdJavaListGet(armies, i);
        if (!army) continue;
        let pos = udsdGetJavaBlockPosCoords(army.position);
        if (!pos) continue;
        if (pos.x === Math.floor(bx) && pos.y === Math.floor(by) && pos.z === Math.floor(bz)) return army;
    }
    return null;
}

function udsdFinishBoundRaidArmy(player, armyOverride) {
    let army = armyOverride || udsdFindBoundRaidArmy(player, null);
    if (!army) return false;
    try {
        army.finish();
        return true;
    } catch (e) {
        console.error(`[UDSD袭击] 无法停止 ${player.username} 绑定的 UndeadArmy: ` + e);
        return false;
    }
}

function udsdClearRaidTracking(pData) {
    pData.raidArmyBound = false;
    pData.raidArmyX = 0;
    pData.raidArmyY = 0;
    pData.raidArmyZ = 0;
    pData.raidArmyDirection = '';
    pData.raidArmyMissingChecks = 0;
    pData.raidAmbientNextSpawnGameTime = 0;
    pData.raidArmyObservedWave = 0;
    pData.raidArmyWaveStartSize = 0;
    pData.raidArmyWaveLastRemaining = 0;
    pData.raidArmyCurrentProgress = 0;
    pData.raidArmyTailBelowSince = 0;
    pData.raidArmyTailBelowWave = 0;
    pData.raidArmyTailCleanupWave = 0;
    pData.raidArmyVanguardClearedWave = 0;
    pData.raidArmyCompletedLosses = 0;
    pData.raidArmyLastCommittedWave = 0;
    pData.raidArmyLastState = '';
    pData.raidArmyVictoryConfirmed = false;
    pData.raidBuildingRewardJson = '';
    pData.raidPendingRewardIndex = -1;
    pData.raidPendingRewardJson = '';
    pData.raidStartSource = '';
    pData.raidOutOfBoundsSinceGameTime = 0;
    pData.raidOutOfBoundsWarned = false;
    pData.raidPenaltyAnchorX = 0;
    pData.raidPenaltyAnchorY = 0;
    pData.raidPenaltyAnchorZ = 0;
    pData.raidPenaltyAnchorDim = '';
    pData.raidObserverUuid = '';
    pData.raidObserverDim = '';
    pData.raidObserverSettlementX = 0;
    pData.raidObserverSettlementY = 0;
    pData.raidObserverSettlementZ = 0;
    pData.raidObserverLastX = 0;
    pData.raidObserverLastY = 0;
    pData.raidObserverLastZ = 0;
    pData.raidObserverInvalidChecks = 0;
    // 清除上一版分离计数，避免旧存档残留产生歧义。
    pData.raidObserverMissingChecks = 0;
    pData.raidObserverOutOfBoundsChecks = 0;
    pData.raidObserverFailureCommitted = false;
    pData.raidObserverHurtAlertUntilGameTime = 0;
    pData.raidObserverDefenseTime = 0;
    pData.raidObserverGuardUuidsJson = '[]';
    pData.raidRewardsBlocked = false;
}

function udsdRetryRaidGuards(server, player) {
    let pending = server.persistentData.getCompound('udsdRaidGuardCleanup');
    let ids = [], clean = true;
    pending.getAllKeys().forEach(key => {
        if (pending.getString(key) === String(player.uuid)) ids.push(String(key));
    });
    ids.forEach(id => {
        try {
            let guard = server.getLevel('minecraft:overworld').getEntity(id);
            if (!guard) return;
            if (String(guard.type) !== 'minecraft:iron_golem' || !guard.persistentData.udsdFormalRaidObserverGuard ||
                String(guard.persistentData.udsdFormalRaidObserverOwner) !== String(player.uuid)) {
                pending.remove(id);
                console.warn('[UDSD袭击] 卫队身份不符，已保留实体 ' + id);
                clean = false;
                return;
            }
            guard.discard();
            if (!guard.isAlive()) pending.remove(id);
            else clean = false;
        } catch (error) { clean = false; console.error('[UDSD袭击] 卫队待重试 ' + id + ' ' + error); }
    });
    if (pending.isEmpty()) server.persistentData.remove('udsdRaidGuardCleanup');
    return clean;
}

EntityEvents.spawned('minecraft:iron_golem', event => {
    let server = event.server, guard = event.entity;
    if (!server || !guard.persistentData.udsdFormalRaidObserverGuard) return;
    let owner = String(guard.persistentData.udsdFormalRaidObserverOwner || '');
    if (!owner) return;
    let pending = server.persistentData.getCompound('udsdRaidGuardCleanup'), id = String(guard.uuid);
    // 新卫队按玩家和袭击序号识别，长时间卸载后也不依赖逐个 UUID 的队列。
    let wave = guard.persistentData.getInt('udsdRaidGuardWave');
    let closed = server.persistentData.getCompound('udsdRaidGuardClosed').getInt(owner);
    if (!(wave > 0 && wave <= closed) && pending.getString(id) !== owner) return;
    try {
        guard.discard();
        event.cancel();
        pending.remove(id);
        if (pending.isEmpty()) server.persistentData.remove('udsdRaidGuardCleanup');
    } catch (error) { console.error('[UDSD袭击] 卫队回收异常 ' + id + ' ' + error); }
});

function udsdRaidObserverQueue(server) {
    let raw = String(server.persistentData.udsdRaidObserverCleanupJson || '[]');
    let entries = JSON.parse(raw);
    if (!Array.isArray(entries)) throw new Error('观察员清理队列格式错误');
    return entries;
}

// 独立保存待清理观察员。玩家的袭击字段可以立即清空，下一场袭击不会覆盖旧坐标。
function udsdRetryRaidObservers(server, player) {
    let state = server.persistentData;
    if (!state.udsdRaidObserverCleanupJson || state.udsdRaidObserverCleanupJson === '[]') return true;
    let pending = udsdRaidObserverQueue(server), clean = true;
    let remaining = pending.filter(entry => {
        if (!entry || !entry.uuid) return false;
        if (player && entry.owner && String(player.uuid) !== entry.owner) return true;
        try {
            let level = server.getLevel(String(entry.dim || 'minecraft:overworld'));
            if (!level) throw new Error('观察员维度不可用');
            let observer = level.getEntity(String(entry.uuid));
            if (observer) {
                let tags = observer.persistentData;
                if (String(observer.type) !== 'minecraft:villager' || !tags.udsdFormalRaidObserver ||
                    (entry.owner && entry.owner !== String(tags.udsdFormalRaidObserverOwner))) {
                    console.warn('[UDSD袭击] 观察员身份不符，已保留实体 ' + entry.uuid);
                    clean = false;
                    return false;
                }
                observer.discard();
                if (observer.isAlive()) throw new Error('观察员未移除');
                return false;
            }
            let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
            return !level.isLoaded(new BlockPos(Math.floor(entry.x), Math.floor(entry.y), Math.floor(entry.z)));
        } catch (error) {
            clean = false;
            if (player || server.tickCount % 1200 === 0) console.error('[UDSD袭击] 观察员清理待重试 ' + entry.uuid + ' ' + error);
            return true;
        }
    });
    if (remaining.length !== pending.length) state.udsdRaidObserverCleanupJson = JSON.stringify(remaining);
    return clean;
}

function udsdCleanupFormalRaidObserver(player) {
    if (!player || !player.persistentData) return;
    let pData = player.persistentData;
    let uuid = String(pData.raidObserverUuid || '');
    let dim = String(pData.raidObserverDim || 'minecraft:overworld');
    // 卫队和观察员使用独立队列。卫队可离开原区块，因此按 UUID 在重载时清理。
    let server = player.server;
    let wave = pData.getInt('raidObserverGuardWave');
    if (wave > 0) {
        let closed = server.persistentData.getCompound('udsdRaidGuardClosed'), owner = String(player.uuid);
        closed.putInt(owner, Math.max(wave, closed.getInt(owner)));
        server.persistentData.put('udsdRaidGuardClosed', closed);
        pData.remove('raidObserverGuardWave');
    }
    let pending = server.persistentData.getCompound('udsdRaidGuardCleanup');
    let guards = [], clean = true;
    try { guards = JSON.parse(String(pData.raidObserverGuardUuidsJson || '[]')); }
    catch (error) { clean = false; console.error('[UDSD袭击] 卫队登记损坏 ' + error); }
    if (Array.isArray(guards)) guards.forEach(id => {
        if (id) pending.putString(String(id), String(player.uuid));
    });
    if (!pending.isEmpty()) {
        server.persistentData.put('udsdRaidGuardCleanup', pending);
        if (!udsdRetryRaidGuards(server, player)) clean = false;
    }
    try {
        if (uuid) {
            let queue = udsdRaidObserverQueue(server);
            if (!queue.some(entry => entry && entry.uuid === uuid)) {
                let coord = axis => {
                    let v = pData['raidObserverLast' + axis];
                    return Number(v == null ? pData['raidObserverSettlement' + axis] || 0 : v);
                };
                queue.push({uuid:uuid, dim:dim, owner:String(player.uuid), x:coord('X'), y:coord('Y'), z:coord('Z')});
                server.persistentData.udsdRaidObserverCleanupJson = JSON.stringify(queue);
            }
            // 只有队列落入服务器数据后才移交指针，避免自动复查完成后仍残留玩家字段。
            pData.raidObserverUuid = '';
        }
        if (!udsdRetryRaidObservers(server, player)) clean = false;
    } catch (error) {
        console.error('[UDSD袭击] 观察员登记异常 ' + error);
        return false;
    }
    return clean;
}

ServerEvents.tick(event => {
    let server = event.server;
    if (server.tickCount % 20 !== 0) return;
    try { udsdRetryRaidObservers(server, null); }
    catch (error) {
        if (server.tickCount % 1200 === 0) console.error('[UDSD袭击] 观察员队列不可读 ' + error);
    }
    if (server.tickCount % 1200 === 0) {
        if (typeof global.udsdPruneCleanupIds === 'function') global.udsdPruneCleanupIds(server, 'udsdRaidGuardCleanup');
    }
});

function udsdRegisterRaidSettlementAtPlayer(player) {
    let pos = udsdSafePlayerPosition(player);
    if (!pos) return null;
    let pData = player.persistentData;
    pData.settlementX = Math.floor(pos.x);
    pData.settlementY = Math.floor(pos.y);
    pData.settlementZ = Math.floor(pos.z);
    pData.settlementDim = 'minecraft:overworld';
    pData.hasSettlement = true;
    pData.lastMissionSuccess = false;
    pData.udsdSettlementDefenseTime = 0;
    return udsdSafeSettlementPosition(player);
}

function udsdFormalRaidDefenseTime(player) {
    let value = Number(player && player.persistentData ? player.persistentData.udsdSettlementDefenseTime : 0);
    if (!isFinite(value) || value < 0) value = 0;
    return Math.floor(value);
}

function udsdSpawnFormalRaidObserverGuards(player, observer, defenseTime) {
    let uuids = [];
    if (!player || !observer || defenseTime < 7) return uuids;
    let level = observer.level;
    let wave = player.server.persistentData.getCompound('udsdRaidGuardClosed').getInt(String(player.uuid)) + 1;
    player.persistentData.putInt('raidObserverGuardWave', wave);
    let offsets = [[2, 0], [-2, 0], [0, 2], [0, -2]];
    offsets.forEach(offset => {
        try {
            let guard = level.createEntity('minecraft:iron_golem');
            if (!guard) return;
            guard.setPosition(Number(observer.x) + offset[0], Number(observer.y), Number(observer.z) + offset[1]);
            guard.setCustomName(Text.white('观察员卫队傀儡'));
            guard.setCustomNameVisible(true);
            guard.persistentData.udsdFormalRaidObserverGuard = true;
            guard.persistentData.putInt('udsdRaidGuardWave', wave);
            guard.persistentData.udsdFormalRaidObserverOwner = String(player.uuid);
            let maxHealth = guard.getAttribute('minecraft:generic.max_health');
            if (maxHealth) maxHealth.setBaseValue(200.0);
            guard.setHealth(200.0);
            guard.spawn();
            if (guard.isAlive()) uuids.push(guard.uuid.toString());
        } catch (e) {
            udsdHitLogError('SpawnFormalRaidObserverGuard', e, { player: player.username });
        }
    });
    return uuids;
}

function udsdSpawnFormalRaidObserver(player, settlement) {
    if (!player || !settlement || settlement.dim !== 'minecraft:overworld') return null;
    let level = player.server.getLevel('minecraft:overworld');
    if (!level) return null;
    try {
        let defenseTime = udsdFormalRaidDefenseTime(player);
        let observer = level.createEntity('minecraft:villager');
        if (!observer) return null;
        observer.setPosition(Math.floor(settlement.x) + 0.5, Math.floor(settlement.y) + 1, Math.floor(settlement.z) + 0.5);
        observer.setCustomName(Text.gold('【前线观察员】'));
        observer.setCustomNameVisible(true);
        observer.persistentData.udsdFormalRaidObserver = true;
        observer.persistentData.udsdFormalRaidObserverOwner = String(player.uuid);
        observer.persistentData.udsdSettlementDefenseTimeSnapshot = defenseTime;
        let extraHealth = defenseTime >= 5 ? 200 : (defenseTime >= 3 ? 50 : 0);
        let totalHealth = 100 + extraHealth;
        let maxHealth = observer.getAttribute('minecraft:generic.max_health');
        if (maxHealth) maxHealth.setBaseValue(totalHealth);
        observer.setHealth(totalHealth);
        observer.potionEffects.add('minecraft:slowness', 999999, 255, false, false);
        observer.potionEffects.add('minecraft:glowing', 999999, 0, false, false);
        observer.potionEffects.add('minecraft:resistance', 3000, 5, false, false);
        if (defenseTime >= 9) {
            observer.potionEffects.add('minecraft:regeneration', 999999, 1, false, false);
        }
        if (defenseTime > 9) {
            let absorptionAmplifier = Math.min(249, (defenseTime - 9) * 10 - 1);
            observer.potionEffects.add('minecraft:absorption', 36000, absorptionAmplifier, false, false);
        }
        observer.spawn();
        if (!observer.isAlive()) {
            observer.discard();
            return null;
        }
        player.persistentData.raidObserverDefenseTime = defenseTime;
        player.persistentData.raidObserverGuardUuidsJson = JSON.stringify(
            udsdSpawnFormalRaidObserverGuards(player, observer, defenseTime)
        );
        return observer;
    } catch (e) {
        udsdHitLogError('SpawnFormalRaidObserver', e, { player: player.username });
        return null;
    }
}

function udsdNotifyFormalRaidObserverHurt(server, owner) {
    if (!server || !owner || !owner.persistentData.activeRaid) return;
    let pData = owner.persistentData;
    let now = udsdRaidGameTime(server);
    let cooldownUntil = Number(pData.raidObserverHurtAlertUntilGameTime || 0);
    if (isFinite(cooldownUntil) && now < cooldownUntil) return;
    pData.raidObserverHurtAlertUntilGameTime = now + 200;

    let sx = Number(pData.raidObserverSettlementX);
    let sz = Number(pData.raidObserverSettlementZ);
    server.players.forEach(player => {
        let isOwner = String(player.uuid) === String(owner.uuid);
        let inBattlefield = false;
        try {
            inBattlefield = player.getLevel().dimension.toString() === 'minecraft:overworld' &&
                Math.abs(Number(player.x) - sx) <= UDSD_FORMAL_RAID_BATTLEFIELD_HALF_SIZE &&
                Math.abs(Number(player.z) - sz) <= UDSD_FORMAL_RAID_BATTLEFIELD_HALF_SIZE;
        } catch (e) {}
        if (isOwner || inBattlefield) player.tell(Text.red('前线观察员遭到攻击！'));
    });
}

function udsdFailFormalRaidByObserver(server, player, reason) {
    if (!server || !player) return false;
    let pData = player.persistentData;
    if (!pData.activeRaid || pData.raidObserverFailureCommitted) return false;
    pData.raidObserverFailureCommitted = true;
    pData.raidRewardsBlocked = true;
    pData.raidPendingRewardIndex = -1;
    pData.raidPendingRewardJson = '';
    let army = udsdFindBoundRaidArmy(player, null);
    udsdFinishBoundRaidArmy(player, army);
    server.tell(Text.darkRed(`⚠ [定居点失守] ${player.username} 的前线观察员${reason}，本次正式袭击立即失败！`));
    udsdFinalizeFormalRaid(server, player, 'observer_lost');
    return true;
}

function udsdCheckFormalRaidObserver(server, player) {
    let pData = player.persistentData;
    if (!pData.activeRaid) return false;
    let uuid = String(pData.raidObserverUuid || '');
    if (!uuid) return udsdFailFormalRaidByObserver(server, player, '记录丢失');
    let level = server.getLevel(String(pData.raidObserverDim || 'minecraft:overworld'));
    if (!level) return udsdFailFormalRaidByObserver(server, player, '所在维度丢失');

    let observer = level.getEntity(uuid);
    if (observer) {
        if (!observer.isAlive()) return udsdFailFormalRaidByObserver(server, player, '已经阵亡');
        pData.raidObserverLastX = Number(observer.x);
        pData.raidObserverLastY = Number(observer.y);
        pData.raidObserverLastZ = Number(observer.z);
        let dx = Math.abs(Number(observer.x) - Number(pData.raidObserverSettlementX));
        let dy = Math.abs(Number(observer.y) - Number(pData.raidObserverSettlementY));
        let dz = Math.abs(Number(observer.z) - Number(pData.raidObserverSettlementZ));
        if (dx > UDSD_FORMAL_RAID_OBSERVER_MAX_XZ_OFFSET ||
            dy > UDSD_FORMAL_RAID_OBSERVER_MAX_Y_OFFSET ||
            dz > UDSD_FORMAL_RAID_OBSERVER_MAX_XZ_OFFSET) {
            let invalidChecks = Number(pData.raidObserverInvalidChecks || 0) + 1;
            pData.raidObserverInvalidChecks = invalidChecks;
            if (invalidChecks >= UDSD_FORMAL_RAID_OBSERVER_MAX_INVALID_CHECKS) {
                return udsdFailFormalRaidByObserver(server, player, '已被击飞或离开战区');
            }
            player.tell(Text.yellow(
                `⚠ 前线观察员已离开合法防区（X:${dx.toFixed(1)}/64，Y:${dy.toFixed(1)}/32，Z:${dz.toFixed(1)}/64），` +
                `连续非法检查 ${invalidChecks}/${UDSD_FORMAL_RAID_OBSERVER_MAX_INVALID_CHECKS}。`
            ));
            return true;
        }
        if (Number(pData.raidObserverInvalidChecks || 0) > 0) {
            pData.raidObserverInvalidChecks = 0;
            player.tell(Text.green('✔ 前线观察员本次检查合法，连续非法计数已清除。'));
        }
        return true;
    }

    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    let lastX = Number(pData.raidObserverLastX || pData.raidObserverSettlementX);
    let lastY = Number(pData.raidObserverLastY || pData.raidObserverSettlementY);
    let lastZ = Number(pData.raidObserverLastZ || pData.raidObserverSettlementZ);
    let loaded = level.isLoaded(new BlockPos(Math.floor(lastX), Math.floor(lastY), Math.floor(lastZ)));
    if (loaded) return udsdFailFormalRaidByObserver(server, player, '在已加载战区内失去生命体征');

    let invalidChecks = Number(pData.raidObserverInvalidChecks || 0) + 1;
    pData.raidObserverInvalidChecks = invalidChecks;
    if (invalidChecks >= UDSD_FORMAL_RAID_OBSERVER_MAX_INVALID_CHECKS) {
        return udsdFailFormalRaidByObserver(server, player, '连续失联，所在战区未加载');
    }
    player.tell(Text.yellow(`⚠ 前线观察员所在区域未加载，连续非法检查 ${invalidChecks}/${UDSD_FORMAL_RAID_OBSERVER_MAX_INVALID_CHECKS}。`));
    return true;
}

global.udsdResetFormalRaidForAdmin = function(player) {
    let data = player.persistentData;
    if (data.raidArmyBound) {
        let api = udsdGetUndeadArmyApi();
        if (!api) return false;
        let army = udsdFindBoundRaidArmy(player, api.Helper.getUndeadArmies());
        if (army && !udsdFinishBoundRaidArmy(player, army)) return false;
    }
    let observersClean = udsdCleanupFormalRaidObserver(player);
    let retry = {};
    if (!observersClean && data.raidObserverUuid) {
        ['Uuid','Dim','LastX','LastY','LastZ','SettlementX','SettlementY','SettlementZ'].forEach(field => {
            let key = 'raidObserver' + field;
            if (data[key] != null) retry[key] = data[key];
        });
    }
    data.activeRaid = false;
    data.dailyJobPaused = false;
    data.raidPhaseEnd = 0;
    data.raidKills = 0;
    data.raidDropProgress = 0;
    data.tokenReceived = false;
    udsdClearRaidTracking(data);
    if (!observersClean) {
        Object.keys(retry).forEach(key => { data[key] = retry[key]; });
        return 'cleanup_pending';
    }
    return true;
};

function udsdGetDifficultyNumber(player) {
    let diff = String(player.persistentData.difficultyLevel || 'normal');
    return diff === 'master' ? 3 : (diff === 'expert' ? 2 : 1);
}

function udsdGetRaidMaxWave(player) {
    let diff = String(player.persistentData.raidInitialDifficulty || player.persistentData.difficultyLevel || 'normal');
    return diff === 'master' ? 7 : (diff === 'expert' ? 4 : 1);
}

// 只对低于开战时玩家难度的先锋波次启用援助；不修改军团波次编号或 phase。
function udsdIsLowerDifficultyRaidWave(player, wave) {
    if (!isFinite(wave) || wave < 1 || wave > 7) return false;
    let diff = String(player.persistentData.raidInitialDifficulty || player.persistentData.difficultyLevel || 'normal');
    let playerTier = diff === 'master' ? 3 : (diff === 'expert' ? 2 : 1);
    let waveTier = wave === 1 ? 1 : (wave <= 4 ? 2 : 3);
    return playerTier > waveTier;
}

function udsdGenerateMilestoneItems(milestone) {
    let items = [];
    let diff = Number(milestone.diff || 1);
    let wave = Number(milestone.wave || 1);

    if (milestone.type === 'combat') {
        let foodPool = diff >= 2 ? RAID_FOOD_COMMON_POOL.concat(RAID_FOOD_ADVANCED_POOL) : RAID_FOOD_COMMON_POOL;
        let ammoPool = diff >= 2 ? RAID_AMMO_EXPERT_POOL : RAID_AMMO_NORMAL_POOL;
        let turretPool = diff >= 2 ? RAID_S_TURRET_HIGH_POOL : RAID_S_TURRET_NORMAL_POOL;
        udsdRaidAppendPoolItems(items, foodPool, Number(milestone.food || 0));
        udsdRaidAppendPoolItems(items, ammoPool, Number(milestone.ammo || 0));
        udsdRaidAppendPoolItems(items, RAID_CONSUMABLE_POOL, Number(milestone.consumable || 0));
        udsdRaidAppendPoolItems(items, RAID_TACTICAL_CALL_POOL, Number(milestone.calls || 0));
        udsdRaidAppendPoolItems(items, turretPool, Number(milestone.turrets || 0));
        if (diff === 3 && milestone.building === 'combat') {
            items.push({ id: udsdRaidRandomEntry(UDSD_RAID_MASTER_FIELD_BUILDINGS), Count: 1, Slot: items.length });
        }
        return items;
    }

    if (milestone.type !== 'settlement') return items;
    let config = RAID_SETTLEMENT_CONFIG[wave];
    if (!config) return items;

    let blueprintPool = wave === 1 ? RAID_SBW_BLUEPRINT_NORMAL_POOL :
        (wave >= 5 ? RAID_SBW_BLUEPRINT_MASTER_POOL : RAID_SBW_BLUEPRINT_EXPERT_POOL);
    let sbwMaterialPool = wave === 1 ? RAID_SBW_MATERIAL_NORMAL_POOL : RAID_SBW_MATERIAL_FULL_POOL;
    let advancedPool = wave >= 5 ? RAID_ADVANCED_MASTER_POOL : RAID_ADVANCED_EXPERT_POOL;

    // 普通结算只使用低级蓝图、过滤后的 SBW 军工物资、S炮塔材料和大宗材料。
    // 困难起开放完整军工池、未鉴定工业蓝图袋和高级物资；大师减少蓝图/大宗，增加高阶和珍贵奖励。
    udsdRaidAppendPoolItems(items, diff === 1 ? RAID_S_NORMAL_MATERIAL_POOL : RAID_S_TURRET_MATERIAL_POOL, config.sMaterial);
    udsdRaidAppendBulkItems(items, config.bulk, diff);
    udsdRaidAppendPoolItems(items, blueprintPool, config.blueprint);
    udsdRaidAppendPoolItems(items, sbwMaterialPool, config.sbwMaterial);
    udsdRaidAppendPoolItems(items, RAID_IE_BLUEPRINT_BAG_POOL, config.bags);
    udsdRaidAppendPoolItems(items, advancedPool, config.advanced);
    udsdRaidAppendPoolItems(items, RAID_PRECIOUS_POOL, config.precious);

    // 幸运载具箱只固定出现在困难第4波与大师第5~7波结算箱；不进入随机珍贵池。
    if (config.lucky > 0) udsdRaidAppendPoolItems(items, [['superbwarfare:lucky_container', 1]], config.lucky);

    // 大师首波固定发放终局之战启动信标；末波保留终局凭证，并追加 1CEWOOD 纪念道具。
    if (diff >= 3 && wave === 5) {
        udsdRaidAppendPoolItems(items, [['kubejs:endgame_activator', 1]], 1);
    } else if (diff === 3 && wave === 6) {
        udsdRaidAppendPoolItems(items, RAID_MASTER_STANDARD_FOUNDATION_POOL, 1);
    } else if (diff >= 3 && wave === 7) {
        udsdRaidAppendPoolItems(items, [['kubejs:endgame_token', 1]], 1);
        udsdRaidAppendPoolItems(items, [['kubejs:1cewood_highest_respect', 1]], 1);
    }

    return items;
}

function udsdGetPendingMilestoneItems(pData, index, milestone) {
    let pendingIndex = Number(pData.raidPendingRewardIndex);
    let json = String(pData.raidPendingRewardJson || '');
    if (pendingIndex === index && json) {
        try {
            let parsed = JSON.parse(json);
            if (Array.isArray(parsed)) return parsed;
        } catch (e) {}
    }

    let items = udsdGenerateMilestoneItems(milestone);
    pData.raidPendingRewardIndex = index;
    try { pData.raidPendingRewardJson = JSON.stringify(items); }
    catch (e) { pData.raidPendingRewardJson = ''; }
    return items;
}

function udsdClearPendingMilestone(pData) {
    pData.raidPendingRewardIndex = -1;
    pData.raidPendingRewardJson = '';
}

function udsdMilestoneReached(pData, index) {
    let def = RAID_MILESTONE_PROGRESS[index];
    if (!def) return false;
    let wave = Number(pData.raidArmyObservedWave || 0);
    let progress = Number(pData.raidArmyCurrentProgress || 0);
    if (!isFinite(wave) || !isFinite(progress)) return false;
    if (wave > def.wave) return true;
    if (wave < def.wave) return false;
    return progress + 1e-6 >= def.ratio;
}

function udsdMilestoneExtraNote(index) {
    if (index === 2) return '⚠ 第 1 阶段防线奖励已全部投送；后续支援需要专家级及以上防区。';
    if (index === 5) return '⚠ 第 2 阶段防线奖励已全部投送。';
    if (index === 9) return '⚠ 第 3 阶段防线奖励已全部投送。';
    if (index === 15) return '⚠ 专家级防线奖励已全部派发；后续王牌支援需要大师级防区。';
    if (index === 18) return '⚠ 第 5 阶段防线奖励已全部投送。';
    if (index === 21) return '⚠ 第 6 阶段防线奖励已全部投送。';
    if (index === 24) return '⚠ 所有防线里程碑奖励已全部投送。';
    return '';
}

// 返回 true 表示当前所有“已经达到”的里程碑都已完成投递/跳过；false 表示仍有待重试的事务。
function udsdProcessRaidMilestones(player) {
    let pData = player.persistentData;
    if (pData.getBoolean('raidRewardsBlocked')) return false;
    if (pData.getBoolean('raidTokenUsed')) return true;
    if (pData.raidDropProgress === undefined) pData.raidDropProgress = 0;

    while (Number(pData.raidDropProgress) < RAID_MILESTONES.length) {
        let index = Number(pData.raidDropProgress);
        if (!udsdMilestoneReached(pData, index)) break;

        let milestone = RAID_MILESTONES[index];
        let progressDef = RAID_MILESTONE_PROGRESS[index];
        let diffNum = udsdGetDifficultyNumber(player);

        // 即使尚未达到援助门槛也不投送先锋波次奖励（第4波首档奖励早于10%）。
        // 跳过历史里程碑时同步丢弃待投事务，防止清波后补发低难度奖励。
        if (udsdIsLowerDifficultyRaidWave(player, progressDef.wave)) {
            pData.raidDropProgress = index + 1;
            udsdClearPendingMilestone(pData);
            udsdRaidTrace(player.server, player, 'REWARD_SKIP', `#${index + 1} wave=${progressDef.wave} | lower-difficulty vanguard`);
            continue;
        }

        if (diffNum < milestone.diff) {
            player.tell(Text.darkGray(`[基地通讯] 第 ${progressDef.wave} 波战果已达到高阶支援门槛，但当前阵地难度不足以获取【${milestone.title}】，已跳过本轮空投。`));
            udsdRaidTrace(player.server, player, 'REWARD_SKIP', `#${index + 1} wave=${progressDef.wave} ${milestone.title} | difficulty gate`);
            pData.raidDropProgress = index + 1;
            udsdClearPendingMilestone(pData);
            continue;
        }

        let items;
        try {
            items = udsdGetPendingMilestoneItems(pData, index, milestone);
        } catch (e) {
            console.error(`[UDSD袭击] 生成里程碑 ${index} 奖励失败: ` + e);
            udsdRaidTrace(player.server, player, 'REWARD_ERROR', `#${index + 1} ${milestone.title} | generator exception`);
            return false;
        }

        if (!udsdTryDeliverRaidItems(player, milestone.title, items)) {
            return false;
        }

        pData.raidDropProgress = index + 1; // 只有木桶真实落地后才提交事务
        udsdClearPendingMilestone(pData);
        let pct = Math.round(progressDef.ratio * 100);
        udsdRaidTrace(player.server, player, 'REWARD_COMMIT', `#${index + 1} wave=${progressDef.wave} progress~${pct}% ${milestone.title}`);
        player.tell(Text.green(`✔ [补给送达] 第 ${progressDef.wave} 波清剿进度达到约 ${pct}%！【${milestone.title}】已投送。`));
        let note = udsdMilestoneExtraNote(index);
        if (note) player.tell(Text.yellow(note));
    }
    return true;
}

function udsdUpdateRaidArmyProgress(player, army) {
    let pData = player.persistentData;
    let state = udsdGetArmyState(army);
    let previousState = String(pData.raidArmyLastState || '');
    let currentWave = Number(army.currentWave || 0);
    let remaining = udsdJavaListSize(army.mobsLeft);
    if (!isFinite(currentWave) || currentWave < 0) currentWave = 0;
    if (!isFinite(remaining) || remaining < 0) remaining = 0;

    pData.raidArmyLastState = state;
    if (state !== previousState && (state === 'UNDEAD_DEFEATED' || state === 'UNDEAD_WON' || state === 'FINISHED')) {
        udsdRaidTrace(player.server, player, 'PHASE', `${previousState || 'NONE'} -> ${state} | wave=${currentWave} remaining=${remaining}`);
    }

    // WAVE_PREPARING 时 currentWave 仍表示“刚刚结束的波次”；首次准备阶段 currentWave=0。
    if (state === 'WAVE_PREPARING') {
        let observed = Number(pData.raidArmyObservedWave || 0);
        let committed = Number(pData.raidArmyLastCommittedWave || 0);
        let startSize = Number(pData.raidArmyWaveStartSize || 0);
        if (currentWave > 0 && observed === currentWave && committed < currentWave && startSize > 0) {
            pData.raidArmyCompletedLosses = Number(pData.raidArmyCompletedLosses || 0) + startSize;
            pData.raidArmyLastCommittedWave = currentWave;
            pData.raidKills = Number(pData.raidArmyCompletedLosses || 0);
            pData.raidArmyCurrentProgress = 1;
            udsdRaidTrace(player.server, player, 'WAVE_CLEAR', `wave=${currentWave} size=${startSize} totalLosses=${Number(pData.raidKills || 0)}`);
        }
        return;
    }

    if (state === 'WAVE_ONGOING') {
        let observed = Number(pData.raidArmyObservedWave || 0);
        if (observed !== currentWave) {
            pData.raidArmyObservedWave = currentWave;
            pData.raidArmyWaveStartSize = Math.max(1, remaining);
            pData.raidArmyWaveLastRemaining = remaining;
            pData.raidArmyCurrentProgress = 0;
            udsdRaidTrace(player.server, player, 'WAVE_START', `wave=${currentWave}/${udsdGetRaidMaxWave(player)} size=${Math.max(1, remaining)} state=${state}`);
        }

        let startSize = Math.max(1, Number(pData.raidArmyWaveStartSize || remaining || 1));
        let losses = Math.max(0, Math.min(startSize, startSize - remaining));
        pData.raidArmyWaveLastRemaining = remaining;
        pData.raidArmyCurrentProgress = Math.max(0, Math.min(1, losses / startSize));
        pData.raidKills = Number(pData.raidArmyCompletedLosses || 0) + losses;
        return;
    }

    if (state === 'UNDEAD_DEFEATED') {
        let observed = Number(pData.raidArmyObservedWave || currentWave || 0);
        let committed = Number(pData.raidArmyLastCommittedWave || 0);
        let startSize = Number(pData.raidArmyWaveStartSize || 0);
        pData.raidArmyObservedWave = Math.max(observed, currentWave);
        pData.raidArmyCurrentProgress = 1;
        if (currentWave > 0 && committed < currentWave && startSize > 0) {
            pData.raidArmyCompletedLosses = Number(pData.raidArmyCompletedLosses || 0) + startSize;
            pData.raidArmyLastCommittedWave = currentWave;
        }
        pData.raidKills = Number(pData.raidArmyCompletedLosses || 0);
        pData.raidArmyVictoryConfirmed = true;
        return;
    }

    if (state === 'UNDEAD_WON') {
        let startSize = Math.max(1, Number(pData.raidArmyWaveStartSize || remaining || 1));
        let losses = Math.max(0, Math.min(startSize, startSize - remaining));
        pData.raidArmyCurrentProgress = Math.max(0, Math.min(1, losses / startSize));
        pData.raidKills = Number(pData.raidArmyCompletedLosses || 0) + losses;
    }
}

// ==========================================
//   低难度先锋援助：实际清剿10%后由原生逻辑完成本波
// ==========================================
const UDSD_RAID_VANGUARD_CLEAR_RATIO = 0.10;

function udsdTryAutoClearRaidVanguard(server, player, army) {
    if (!server || !player || !army) return false;
    let pData = player.persistentData;
    let wave = Number(army.currentWave || 0);
    let startSize = Number(pData.raidArmyWaveStartSize || 0);
    let remaining = udsdJavaListSize(army.mobsLeft);
    if (!pData.activeRaid || udsdGetArmyState(army) !== 'WAVE_ONGOING' ||
        !udsdIsLowerDifficultyRaidWave(player, wave) ||
        Number(pData.raidArmyObservedWave || 0) !== wave ||
        !isFinite(startSize) || startSize <= 0 || remaining <= 0 || remaining > startSize ||
        Number(pData.raidArmyVanguardClearedWave || 0) === wave) return false;

    let threshold = Math.max(1, Math.ceil(startSize * UDSD_RAID_VANGUARD_CLEAR_RATIO));
    if (startSize - remaining < threshold) return false;
    try {
        army.killAllMobs();
        pData.raidArmyVanguardClearedWave = wave;
        udsdResetRaidTailCandidate(pData);
        udsdRaidTrace(server, player, 'VANGUARD_CLEAR', `wave=${wave} losses=${startSize - remaining}/${startSize} threshold=${threshold} assisted=${remaining}`);
        let raidDifficulty = String(pData.raidInitialDifficulty || pData.difficultyLevel || 'normal');
        let difficultyLabel = raidDifficulty === 'master' ? '大师' : (raidDifficulty === 'expert' ? '专家' : '普通');
        let firstRewardWave = raidDifficulty === 'master' ? 5 : (raidDifficulty === 'expert' ? 2 : 1);
        player.tell(Text.aqua(`【联合基地增援】您目前处于当前【${difficultyLabel}】防区等级，联合基地已为您清理袭击中的诱饵部队。`));
        player.tell(Text.yellow(`你已清剿本波 10% 的敌军，联合基地现已接管剩余 ${remaining} 个目标；因此本波会提前结束，且不投放里程碑奖励箱。`));
        player.tell(Text.lightPurple(`当前防区的奖励波次将从第 ${firstRewardWave} 波开始，请准备防守真菌主力部队。`));
        return true;
    } catch (e) {
        udsdHitLogError('RaidVanguardCleanup', e, { wave: wave, remaining: remaining, startSize: startSize });
        return false;
    }
}

// ==========================================
//   正式袭击尾兵兜底：原生 killAllMobs 推进波次
// ==========================================
// Majrusz 1.9.10 的 WaveController 只在 mobsLeft 为空时推进到下一波；
// killAllMobs() 会击杀当前仍加载的军团单位并清空 mobsLeft，随后由模组自己的
// WAVE_ONGOING -> WAVE_PREPARING / UNDEAD_DEFEATED 流程完成推进。
//
// 为避免正常战斗中误清尾兵，必须同时满足：
// 1. 当前处于 WAVE_ONGOING，且已经记录到可靠的本波初始规模；
// 2. 剩余数量不超过 3%（至少容许 2 只地形卡怪）；
// 3. mobsLeft 中没有灾厄级单位，也没有本波 Boss；
// 4. 上述状态连续保持 30 秒。
const UDSD_RAID_TAIL_RATIO = 0.03;
const UDSD_RAID_TAIL_MIN_COUNT = 2;
const UDSD_RAID_TAIL_GRACE_TICKS = 600;

let UDSD_RAID_ENTITY_TYPE_REGISTRY = null;

function udsdRaidMobInfoTypeId(mobInfo) {
    if (!mobInfo || !mobInfo.type) return '';
    try {
        if (!UDSD_RAID_ENTITY_TYPE_REGISTRY) {
            let BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
            UDSD_RAID_ENTITY_TYPE_REGISTRY = BuiltInRegistries.ENTITY_TYPE;
        }
        let key = UDSD_RAID_ENTITY_TYPE_REGISTRY.getKey(mobInfo.type);
        return key ? String(key.toString()) : '';
    } catch (e) {
        return '';
    }
}

function udsdRaidHasProtectedTail(army) {
    let size = udsdJavaListSize(army ? army.mobsLeft : null);
    for (let i = 0; i < size; i++) {
        let mobInfo = udsdJavaListGet(army.mobsLeft, i);
        if (!mobInfo) continue;

        // 配置中明确指定的每波 Boss 永远不能被尾兵机制跳过。
        try { if (mobInfo.isBoss === true) return true; } catch (e) {}

        // 灾厄可能既是波次 Boss，也可能作为普通编队成员出现，因此按实体类型再保护一次。
        let typeId = udsdRaidMobInfoTypeId(mobInfo);
        if (!typeId) return true; // 无法确认类型时采取保守策略，不清场。
        if (UDSD_TRIAL_CALAMITY_POOL.includes(typeId)) return true;
    }
    return false;
}

function udsdResetRaidTailCandidate(pData) {
    pData.raidArmyTailBelowSince = 0;
    pData.raidArmyTailBelowWave = 0;
}

function udsdTryAutoClearRaidTail(server, player, army) {
    if (!server || !player || !army) return false;
    let pData = player.persistentData;
    let state = udsdGetArmyState(army);
    let wave = Number(army.currentWave || 0);
    let startSize = Number(pData.raidArmyWaveStartSize || 0);
    let remaining = udsdJavaListSize(army.mobsLeft);

    if (state !== 'WAVE_ONGOING' || wave <= 0 || startSize <= 0 || remaining <= 0) {
        udsdResetRaidTailCandidate(pData);
        return false;
    }

    let threshold = Math.max(UDSD_RAID_TAIL_MIN_COUNT, Math.floor(startSize * UDSD_RAID_TAIL_RATIO));
    if (remaining > threshold || udsdRaidHasProtectedTail(army)) {
        udsdResetRaidTailCandidate(pData);
        return false;
    }

    let now = udsdRaidGameTime(server);
    let candidateWave = Number(pData.raidArmyTailBelowWave || 0);
    let belowSince = Number(pData.raidArmyTailBelowSince || 0);
    if (candidateWave !== wave || belowSince <= 0 || !isFinite(belowSince)) {
        pData.raidArmyTailBelowWave = wave;
        pData.raidArmyTailBelowSince = now;
        udsdRaidTrace(server, player, 'TAIL_WAIT', `wave=${wave} remaining=${remaining}/${startSize} threshold=${threshold} grace=30s`);
        return false;
    }

    if (now - belowSince < UDSD_RAID_TAIL_GRACE_TICKS) return false;
    if (Number(pData.raidArmyTailCleanupWave || 0) === wave) return false;

    try {
        // 先把奖励进度提交到 100%，防止监听顺序导致本 tick 的末档奖励遗漏。
        pData.raidArmyCurrentProgress = 1;
        pData.raidArmyWaveLastRemaining = 0;
        pData.raidKills = Number(pData.raidArmyCompletedLosses || 0) + startSize;
        pData.raidArmyTailCleanupWave = wave;

        army.killAllMobs();
        udsdResetRaidTailCandidate(pData);
        udsdRaidTrace(server, player, 'TAIL_CLEAR', `wave=${wave} cleared=${remaining} start=${startSize} threshold=${threshold}`);
        player.tell(Text.yellow(`【联合基地通讯】第 ${wave} 波仅余 ${remaining}/${startSize} 个失联单位，且灾厄与波次首领均已消灭；已按军团原生流程完成战场扫尾。`));
        return true;
    } catch (e) {
        udsdResetRaidTailCandidate(pData);
        udsdHitLogError('RaidTailCleanup', e, { wave: wave, remaining: remaining, startSize: startSize });
        return false;
    }
}

// ==========================================
//   异维度刷袭击反制 V2：只绑定“当前这一轮战后冷却”
// ==========================================
// 设计原则：
// 1. 不记录“玩家历史上曾经因为异维度增加过威胁”这种永久事实。
// 2. 每次本玩家真正进入新的战后冷却时生成一个 cooldown epoch，并清空上一轮异维度记录。
// 3. settlement_dimension_pressure.js 只有在这个 epoch 尚未过期时增加威胁，才把同一个 epoch 写回。
// 4. triggerSporeRaid() 只有在同一个 epoch 尚未过期时被再次调用，才为这一次 120 秒倒计时武装惩罚。
// 5. 倒计时武装本身只有 130 秒寿命；即使取消/掉线，也绝不会污染很久以后的正常袭击。
// 使用世界 gameTime 而不是 server.tickCount 保存窗口，避免服务器重启后 tickCount 归零导致旧标记“复活”。
function udsdClearLegacyOffworldRaidFarmFlags(pData) {
    if (!pData) return;
    // 清理上一版错误实现可能已经写进玩家 NBT 的永久标记。
    // 新逻辑完全不会读取这些字段。
    pData.udsdOffworldThreatRaised = false;
    pData.udsdOffworldThreatRaisedAt = 0;
    pData.udsdOffworldThreatRaisedDuringRaidCooldown = false;
    pData.udsdOffworldRaidPenaltyCandidate = false;
}

function udsdBeginOffworldRaidFarmCooldownWindow(server, player, durationTicks) {
    if (!server || !player) return;
    let pData = player.persistentData;
    udsdClearLegacyOffworldRaidFarmFlags(pData);
    let now = udsdRaidGameTime(server);
    let duration = Number(durationTicks || 72000);
    if (!isFinite(now) || !isFinite(duration) || duration <= 0) return;

    let epoch = Number(pData.udsdRaidFarmCooldownEpoch || 0) + 1;
    if (!isFinite(epoch) || epoch < 1) epoch = 1;

    pData.udsdRaidFarmCooldownEpoch = epoch;
    pData.udsdRaidFarmCooldownUntilGameTime = now + duration;

    // 新冷却开始时，上一轮所有“异维度来源”与“待惩罚倒计时”全部作废。
    pData.udsdRaidFarmOffworldEpoch = 0;
    pData.udsdRaidFarmOffworldThreatAdded = 0;
    pData.udsdRaidFarmPenaltyPendingEpoch = 0;
    pData.udsdRaidFarmPenaltyPendingUntilGameTime = 0;
}

function udsdPrepareOffworldRaidFarmPenalty(server, player) {
    if (!server || !player) return false;
    let pData = player.persistentData;
    // 即使玩家世界曾经运行过错误的 V1，也先把旧永久标记抹掉。
    udsdClearLegacyOffworldRaidFarmFlags(pData);
    let now = udsdRaidGameTime(server);
    let epoch = Number(pData.udsdRaidFarmCooldownEpoch || 0);
    let until = Number(pData.udsdRaidFarmCooldownUntilGameTime || 0);
    let offworldEpoch = Number(pData.udsdRaidFarmOffworldEpoch || 0);

    let valid = isFinite(now) && isFinite(epoch) && isFinite(until) &&
                epoch > 0 && offworldEpoch === epoch && now < until;

    if (!valid) {
        // 过期/跨轮的记录只做惰性清理，不可能触发惩罚。
        if (!isFinite(until) || now >= until || offworldEpoch !== epoch) {
            pData.udsdRaidFarmOffworldEpoch = 0;
            pData.udsdRaidFarmOffworldThreatAdded = 0;
        }
        pData.udsdRaidFarmPenaltyPendingEpoch = 0;
        pData.udsdRaidFarmPenaltyPendingUntilGameTime = 0;
        return false;
    }

    // 只把“这一次 120 秒袭击倒计时”武装起来。
    // 130 秒寿命用于覆盖调度误差；取消后不会遗留到未来袭击。
    pData.udsdRaidFarmPenaltyPendingEpoch = epoch;
    pData.udsdRaidFarmPenaltyPendingUntilGameTime = now + 2600;
    return true;
}

// 已建立军团的处罚票据独立持久化；不再受倒计时130秒有效期约束。
// 新一轮个人冷却只重置来源窗口，不删除旧的未投送处罚。
function udsdReadOffworldPenaltyDeliveries(player) {
    try {
        let deliveries = JSON.parse(String(player.persistentData.udsdRaidFarmPenaltyDeliveriesJson || '[]'));
        if (!Array.isArray(deliveries)) throw new Error('反刷处罚队列不是数组');
        return deliveries;
    } catch (e) {
        udsdHitLogError('ReadOffworldPenaltyDeliveries', e, { player: player.username });
        return null; // 不覆盖损坏记录，避免静默丢弃处罚。
    }
}

function udsdQueueOffworldRaidFarmPenalty(server, player) {
    let pData = player.persistentData;
    let epoch = Number(pData.udsdRaidFarmCooldownEpoch || 0);
    let until = Number(pData.udsdRaidFarmPenaltyPendingUntilGameTime || 0);
    if (!(epoch > 0) || Number(pData.udsdRaidFarmPenaltyPendingEpoch || 0) !== epoch ||
        !isFinite(until) || udsdRaidGameTime(server) > until) return false;
    let deliveries = udsdReadOffworldPenaltyDeliveries(player);
    if (!deliveries) return false;
    if (deliveries.some(entry => Number(entry.epoch) === epoch)) return true;
    let pos = {
        x: udsdSafeFiniteNumber(pData.raidArmyX),
        y: udsdSafeFiniteNumber(pData.raidArmyY),
        z: udsdSafeFiniteNumber(pData.raidArmyZ)
    };
    if (pos.x === null || pos.y === null || pos.z === null) pos = udsdSafePlayerPosition(player);
    if (!pos) return false;
    deliveries.push({
        epoch: epoch, x: pos.x, y: pos.y, z: pos.z,
        calamity: UDSD_TRIAL_CALAMITY_POOL[Math.floor(Math.random() * UDSD_TRIAL_CALAMITY_POOL.length)],
        tumorDone: false, calamityDone: false, nextRetry: 0
    });
    pData.udsdRaidFarmPenaltyDeliveriesJson = JSON.stringify(deliveries);
    player.tell(Text.darkPurple('☠ [反复刷取警报] 本轮战后冷却内的异维度威胁累积引来了额外反制：1个蜂巢肿瘤与1个灾厄级单位正在投送，失败单位会补投。'));
    return true;
}

function udsdConsumeOffworldRaidFarmPenalty(server, player, delivery) {
    if (!server || !player || !delivery || delivery.consumed || !delivery.tumorDone || !delivery.calamityDone) return false;
    let pData = player.persistentData;
    let epoch = Number(delivery.epoch);
    if (!(epoch > 0)) return false;
    // 只提交这一张已全部投送的票据，不能清掉新一轮冷却/集结的记录。
    if (Number(pData.udsdRaidFarmPenaltyPendingEpoch || 0) === epoch) {
        pData.udsdRaidFarmPenaltyPendingEpoch = 0;
        pData.udsdRaidFarmPenaltyPendingUntilGameTime = 0;
    }
    if (Number(pData.udsdRaidFarmOffworldEpoch || 0) === epoch) {
        pData.udsdRaidFarmOffworldEpoch = 0;
        pData.udsdRaidFarmOffworldThreatAdded = 0;
    }
    delivery.consumed = true;
    return true;
}

function udsdSpawnOffworldPenaltyUnit(level, player, delivery, key, mobId, calamity, save) {
    if (delivery[key + 'Done']) return true;
    try {
        // spawn回调即使抛错，已加入世界的同UUID单位也不应再生成一份。
        let uuid = delivery[key + 'UUID'];
        if (uuid && level.getEntity(String(uuid))) {
            delivery[key + 'Done'] = true;
            save();
            return true;
        }
        let airborne = udsdTrialIsAirMob(mobId);
        let pos = udsdFindTrialWaveSpawn(level, delivery.x, delivery.y, delivery.z,
            calamity ? 14 : 6, calamity ? 28 : 20, airborne);
        if (!pos) pos = {
            x: delivery.x + (calamity ? -8 : 6),
            y: delivery.y + (airborne ? 12 : 0),
            z: delivery.z + (calamity ? -8 : 6)
        };
        let blockPos = udsdSafeBlockPos(pos.x, pos.y, pos.z);
        if (!blockPos || !level.isLoaded(blockPos)) return false;
        let mob = level.createEntity(mobId);
        if (!mob) return false;
        let spawnY = pos.y + ((mobId === 'spore:hindenburg' || mobId === 'spore:verfall') ? 8 : 0);
        mob.setPosition(pos.x, spawnY, pos.z);
        mob.persistentData.udsdOffworldRaidFarmPenalty = true;
        delivery[key + 'UUID'] = String(mob.uuid);
        save();
        mob.spawn();
        if (!level.getEntity(String(mob.uuid))) return false;
        delivery[key + 'Done'] = true;
        save();
        return true;
    } catch (e) {
        udsdHitLogError('SpawnOffworldPenaltyUnit', e, { player: player.username, mob: mobId, epoch: delivery.epoch });
        // 同步生成监听器可能在实体加入世界后抛错；当场确认成功，
        // 不能等5秒后单位被玩家击杀了，再误当缺失补出第二只。
        try {
            let uuid = delivery[key + 'UUID'];
            if (uuid && level.getEntity(String(uuid))) {
                delivery[key + 'Done'] = true;
                save();
                return true;
            }
        } catch (ignored) {}
        return false;
    }
}

function udsdSpawnOffworldRaidFarmPenalty(server, player) {
    if (!server || !player || !player.isAlive()) return false;
    if (server.persistentData.endgame && server.persistentData.endgame.active) return false;
    let deliveries = udsdReadOffworldPenaltyDeliveries(player);
    if (!deliveries || deliveries.length === 0) return false;
    // 每位玩家每次最多处理一张到期票据；失败轮转，避免旧区块未加载
    // 导致新战区的所有后续处罚永久排在队头后面。
    let now = udsdRaidGameTime(server);
    let index = -1;
    for (let i = 0; i < deliveries.length; i++) {
        if (Number(deliveries[i].nextRetry || 0) <= now) { index = i; break; }
    }
    if (index < 0) return false;
    let delivery = deliveries[index];
    let level = server.getLevel('minecraft:overworld');
    if (!level) return false;
    let save = () => { player.persistentData.udsdRaidFarmPenaltyDeliveriesJson = JSON.stringify(deliveries); };
    delivery.nextRetry = now + 100; // 5秒后只补缺失单位，不使用递归延迟任务。
    save();
    udsdSpawnOffworldPenaltyUnit(level, player, delivery, 'tumor', 'spore:hivetumor', false, save);
    udsdSpawnOffworldPenaltyUnit(level, player, delivery, 'calamity', String(delivery.calamity), true, save);
    if (!udsdConsumeOffworldRaidFarmPenalty(server, player, delivery)) {
        deliveries.splice(index, 1);
        deliveries.push(delivery);
        save();
        return false;
    }
    deliveries.splice(index, 1);
    save();
    player.tell(Text.darkRed(`反刷处罚已完整投送：1个蜂巢肿瘤、1个灾厄级单位 ${delivery.calamity}。`));
    udsdRaidTrace(server, player, 'OFFWORLD_FARM_PENALTY', `epoch=${delivery.epoch} all units delivered`);
    return true;
}

ServerEvents.tick(event => {
    if (event.server.tickCount % 100 !== 0) return;
    event.server.players.forEach(player => {
        let queue = String(player.persistentData.udsdRaidFarmPenaltyDeliveriesJson || '[]');
        if (queue !== '[]') udsdSpawnOffworldRaidFarmPenalty(event.server, player);
    });
});

function udsdApplyRaidCooldown(server, player) {
    // 仅解除本场集结/交战锁；常规战后只给 owner 一小时个人冷却。
    udsdClearGlobalRaidCooldown(server);
    global.udsdSetThreat(player, 0, false);
    udsdSetPlayerRaidCooldown(server, player, UDSD_PERSONAL_RAID_COOLDOWN_TICKS);
    udsdBeginOffworldRaidFarmCooldownWindow(server, player, UDSD_PERSONAL_RAID_COOLDOWN_TICKS);
}

// 困难首张按原权重抽取，排除大师专属的聚变反应堆核心。
function udsdPickRaidAdvancedBuilding() {
    let eligible = UDSD_RAID_BUILDING_ADVANCED.filter(entry => !entry.masterOnly);
    let total = 0;
    for (let entry of eligible) total += entry.weight;
    let roll = Math.floor(Math.random() * total);
    for (let entry of eligible) {
        if (roll < entry.weight) return entry.id;
        roll -= entry.weight;
    }
    return eligible[eligible.length - 1].id;
}

function udsdRollRaidBuildings(difficulty) {
    let items = [];
    if (difficulty === 'expert') {
        let primary = udsdPickRaidAdvancedBuilding();
        let options = UDSD_RAID_EXPERT_REINFORCEMENTS.filter(id => id !== primary);
        items.push({ id: primary, Count: 1, Slot: 13 });
        let extra = udsdRaidRandomEntry(Math.random() < 0.125 ? UDSD_RAID_EXPERT_TOWERS : options);
        items.push({ id: extra, Count: 1, Slot: 14 });
    } else if (difficulty === 'master') {
        let high = Math.random() < UDSD_RAID_MASTER_FUSION_CHANCE
            ? 'kubejs:fusion_reactor_token' : udsdRaidRandomEntry(UDSD_RAID_MASTER_HIGH);
        items.push({ id: high, Count: 1, Slot: 13 });
        items.push({ id: udsdRaidRandomEntry(UDSD_RAID_MASTER_MID), Count: 1, Slot: 14 });
    } else {
        items.push({ id: udsdRaidRandomEntry(UDSD_RAID_NORMAL_BUILDINGS), Count: 1, Slot: 13 });
    }
    return items;
}

// 只在定居点上方空格另放重建木桶，不进入里程碑木桶的抽槽和声光流程。
function udsdPlaceRaidBuildingBarrel(level, x, y, z, pending) {
    if (y < level.getMinBuildHeight() || y >= level.getMaxBuildHeight()) return false;
    let block = level.getBlock(x, y, z);
    if (!udsdIsAirLikeBlock(block.id)) return false;
    block.set('minecraft:barrel');
    block = level.getBlock(x, y, z);
    if (String(block.id) !== 'minecraft:barrel' || !block.entity) return false;
    try {
        block.mergeEntityData({
            Items: pending,
            CustomName: JSON.stringify({ text: UDSD_RAID_BUILDING_TITLE, color: 'yellow' })
        });
    } catch (error) {
        // 部分写入后出现异常时仍回读，避免已经入桶的凭证再发一次。
        console.warn('[正式袭击] 重建木桶写入异常，正在核对库存：' + error);
    }
    try {
        let stored = block.entity.saveWithFullMetadata().getList('Items', 10);
        for (let i = stored.size() - 1; i >= 0; i--) {
            let stack = stored.getCompound(i);
            for (let j = pending.length - 1; j >= 0; j--) {
                let entry = pending[j];
                if (Number(stack.getByte('Slot')) === entry.Slot && String(stack.getString('id')) === entry.id &&
                    Number(stack.getByte('Count')) === entry.Count) pending.splice(j, 1);
            }
        }
    } catch (error) {
        // 部分脚本环境不开放原生 ListTag 方法，按唯一物品 ID 复核。
        let saved = String(block.entityData);
        for (let j = pending.length - 1; j >= 0; j--) {
            if (saved.includes('"' + pending[j].id + '"')) pending.splice(j, 1);
        }
    }
    return pending.length === 0;
}

function udsdIssueRaidBuildings(player) {
    let data = player.persistentData;
    if (!data.activeRaid || !data.raidArmyVictoryConfirmed || data.getBoolean('raidRewardsBlocked') || data.getBoolean('raidTokenUsed')) return;
    // 复用一次结算的抽签结果。[] 表示凭证已经发放，结算其余步骤重试时不补抽。
    let saved = String(data.raidBuildingRewardJson || '');
    let pending;
    try { if (saved) pending = JSON.parse(saved); } catch (ignored) {}
    if (!Array.isArray(pending)) pending = udsdRollRaidBuildings(String(data.raidInitialDifficulty || data.difficultyLevel || 'normal'));
    if (!pending.length) return;
    data.raidBuildingRewardJson = JSON.stringify(pending);
    let count = pending.length;
    try {
        let settlement = udsdSafeSettlementPosition(player);
        let level = player.getLevel();
        if (settlement && settlement.dim === String(level.dimension)) {
            udsdSpawnAirdropWithItems(level, settlement.x, settlement.z, UDSD_RAID_BUILDING_TITLE, pending);
        }
    } catch (error) {
        console.warn('[正式袭击] 重建木桶不可用，直接发放待交付凭证：' + error);
    }
    data.raidBuildingRewardJson = JSON.stringify(pending);
    // 无法落桶时直接交付，满背包的余量由 KubeJS 掉在玩家身旁。
    let direct = pending.length;
    while (pending.length) {
        player.give(Item.of(pending[0].id, 1));
        pending.shift();
        data.raidBuildingRewardJson = JSON.stringify(pending);
    }
    let note = direct ? '已直接发放 ' + direct + ' 张，背包已满时请在脚边拾取。' : '';
    if (count > direct) note = '定居点重建木桶内有 ' + (count - direct) + ' 张。' + note;
    player.tell(Text.gold('★ [建筑部署凭证] ' + note));
}

function udsdFinalizeFormalRaid(server, player, result) {
    let pData = player.persistentData;
    if (!pData.activeRaid) return;

    udsdRaidTrace(server, player, 'END', `result=${result} wave=${Number(pData.raidArmyObservedWave || 0)} losses=${Number(pData.raidKills || 0)} drops=${Number(pData.raidDropProgress || 0)}/${RAID_MILESTONES.length}`);

    if (result === 'victory') {
        try {
            udsdIssueRaidBuildings(player);
        } catch (error) {
            // 凭证交付异常不能中断原有的胜利播报、观察员回收与冷却结算。
            console.error('[正式袭击] ' + player.username + ' 重建凭证交付异常，待发=' + pData.raidBuildingRewardJson + '，原因=' + error);
        }
        server.tell(Text.green(`✔ [系统播报] ${player.username} 的防线已经彻底击溃本次真菌军团！`));
        player.tell(Text.gold(`★ 正式袭击胜利。军团累计实际损失：${Number(pData.raidKills || 0)}。`));
        player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 1.0);
    } else if (result === 'defeat') {
        server.tell(Text.darkRed(`⚠ [系统播报] ${player.username} 的防线未能在时限内消灭当前军团，真菌取得了本次攻势的主动权。`));
        player.tell(Text.darkRed('✖ 正式袭击防守失败，未达到的后续奖励全部取消。'));
    } else if (result === 'ceasefire') {
        player.tell(Text.gray('✔ 停战协议已完成，本次正式袭击结束；后续奖励已取消。'));
    } else if (result === 'missing') {
        player.tell(Text.red('⚠ 无法继续定位绑定的 Majrusz 军团。本次袭击状态已安全结束，避免错误串联其他玩家军团。'));
    } else if (result === 'observer_lost') {
        player.tell(Text.darkRed('✖ 前线观察员失守，定居点沦陷；所有尚未投送的袭击奖励已取消。'));
    }

    udsdCleanupFormalRaidObserver(player);
    pData.activeRaid = false;
    pData.dailyJobPaused = false;
    pData.raidPhaseEnd = 0;
    pData.raidArmyVictoryConfirmed = false;
    udsdApplyRaidCooldown(server, player);
    udsdClearRaidTracking(pData);
}

function udsdTryStartBoundUndeadArmy(player, forcedDirectionName) {
    let api = udsdGetUndeadArmyApi();
    if (!api) return { success: false, reason: 'api' };
    let pos = udsdSafePlayerPosition(player);
    if (!pos) return { success: false, reason: 'position' };
    let attackPos = udsdSafeBlockPos(pos.x, pos.y, pos.z);
    if (!attackPos) return { success: false, reason: 'position' };

    try {
        let existing = api.Helper.findNearestUndeadArmy(attackPos);
        if (existing) return { success: false, reason: 'existing' };
    } catch (e) {}

    let requestedDirection = String(forcedDirectionName || '').toUpperCase();
    let validDirections = ['EAST', 'WEST', 'NORTH', 'SOUTH'];
    let directionNames;
    if (validDirections.indexOf(requestedDirection) >= 0) {
        // 定向信标只尝试使用时冻结的方向；失败时不偷偷改从别处来袭。
        directionNames = [requestedDirection];
    } else {
        directionNames = validDirections.slice();
        directionNames.sort(() => Math.random() - 0.5);
    }
    for (let name of directionNames) {
        try {
            let direction = api.Direction.valueOf(name);
            let ok = api.Helper.tryToSpawn(attackPos, api.Optional.of(direction));
            if (!ok) continue;
            let army = api.Helper.findNearestUndeadArmy(attackPos);
            if (!army) return { success: false, reason: 'bind' };
            if (!udsdBindRaidArmy(player, army)) return { success: false, reason: 'bind' };
            return { success: true, army: army, direction: name.toLowerCase() };
        } catch (e) {
            udsdHitLogError('TryStartBoundUndeadArmy', e, {
                player: player ? player.username : '?',
                direction: name,
                attackX: pos.x,
                attackY: pos.y,
                attackZ: pos.z
            });
        }
    }
    return { success: false, reason: 'spawn' };
}

// 正式袭击过程中难度必须保持不变。
function checkRaidCheating(player, server) {
    let pData = player.persistentData;
    if (!pData.activeRaid) return true;

    let currentDiff = String(pData.difficultyLevel || 'normal');
    let initialDiff = String(pData.raidInitialDifficulty || 'normal');
    if (currentDiff === initialDiff) return true;

    let army = udsdFindBoundRaidArmy(player, null);
    udsdRaidTrace(server, player, 'ABORT', `difficulty changed ${initialDiff} -> ${currentDiff}`);
    udsdFinishBoundRaidArmy(player, army);
    udsdCleanupFormalRaidObserver(player);
    pData.activeRaid = false;
    pData.dailyJobPaused = false;
    pData.raidTokenUsed = true;
    // 保留降级处罚的99威胁，但封住个人一小时内普通来源增长/立即重开。
    // 先提交结束与冷却，再生成处罚单位，避免刷怪异常跳过冷却。
    udsdClearGlobalRaidCooldown(server);
    udsdSetPlayerRaidCooldown(server, player, UDSD_PERSONAL_RAID_COOLDOWN_TICKS);
    udsdBeginOffworldRaidFarmCooldownWindow(server, player, UDSD_PERSONAL_RAID_COOLDOWN_TICKS);
    udsdClearRaidTracking(pData);
    player.tell(Text.darkRed('⚠ [最高警报] 侦测到战场难度等级中途发生变更！联合基地切断所有奖励并强制终止本次正式袭击。'));
    player.tell(Text.darkPurple('☠ 联合基地的撤离引来了更为恐怖的存在……一个蜂巢肿瘤在你的阵地附近生根了！'));

    try {
        let anchor = udsdSafeRaidAnchor(player);
        if (anchor) {
            let homeLevel = server.getLevel(anchor.dim);
            if (homeLevel) {
                let spawnPos = null;
                for (let i = 0; i < 20; i++) {
                    let dist = 10 + Math.random() * 20;
                    let angle = Math.random() * 6.283185307179586;
                    let sx = Math.floor(anchor.x + Math.cos(angle) * dist);
                    let sz = Math.floor(anchor.z + Math.sin(angle) * dist);
                    let loadedPos = udsdSafeBlockPos(sx, 64, sz);
                    if (!loadedPos || !homeLevel.isLoaded(loadedPos)) continue;
                    for (let sy = homeLevel.getMaxBuildHeight() - 1; sy > homeLevel.getMinBuildHeight(); sy--) {
                        let id = homeLevel.getBlock(sx, sy, sz).id;
                        if (!udsdIsAirLikeBlock(id)) { spawnPos = { x: sx, y: sy + 1, z: sz }; break; }
                    }
                    if (spawnPos) break;
                }
                if (spawnPos) {
                    let tumor = homeLevel.createEntity('spore:hivetumor');
                    if (tumor) { tumor.setPosition(spawnPos.x, spawnPos.y, spawnPos.z); tumor.spawn(); }
                }
            }
        }
    } catch (e) {
        udsdHitLogError('DifficultyChangePenalty', e, { player: player.username });
    }
    return false;
}

// 在惩罚刷怪点所在区块未加载时临时强加载；生成完成后恢复原强加载状态。
// 已自然加载或原本就被强加载的区块不会被本逻辑卸载。
let UDSD_RAID_CHUNK_POS_CLASS = null;
function udsdWithTemporaryRaidChunk(level, x, z, action) {
    if (!level || !action) return false;
    let blockPos = udsdSafeBlockPos(Math.floor(x), 64, Math.floor(z));
    if (!blockPos) return false;

    let chunkX = Math.floor(Number(x) / 16);
    let chunkZ = Math.floor(Number(z) / 16);
    let addedForceLoad = false;

    try {
        if (!level.isLoaded(blockPos)) {
            if (!UDSD_RAID_CHUNK_POS_CLASS) {
                UDSD_RAID_CHUNK_POS_CLASS = Java.loadClass('net.minecraft.world.level.ChunkPos');
            }
            let chunkKey = UDSD_RAID_CHUNK_POS_CLASS.asLong(chunkX, chunkZ);
            let alreadyForced = false;
            try { alreadyForced = level.getForcedChunks().contains(chunkKey); } catch (e) {}
            if (!alreadyForced) {
                level.setChunkForced(chunkX, chunkZ, true);
                addedForceLoad = true;
            }
            // 强加载票据登记后同步取得区块，确保回调执行前目标地形可读。
            level.getChunk(chunkX, chunkZ);
        }
        return action() === true;
    } catch (e) {
        udsdHitLogError('TemporaryRaidChunk', e, { chunkX: chunkX, chunkZ: chunkZ });
        return false;
    } finally {
        if (addedForceLoad) {
            try {
                level.setChunkForced(chunkX, chunkZ, false);
            } catch (e) {
                udsdHitLogError('TemporaryRaidChunkRelease', e, { chunkX: chunkX, chunkZ: chunkZ });
            }
        }
    }
}

function udsdSpawnRaidPenaltyMobNearAnchor(level, anchor, mobType, minDistance, maxDistance) {
    if (!level || !anchor || !mobType) return false;
    let minDist = Number(minDistance || 0);
    let maxDist = Number(maxDistance || minDist);

    for (let i = 0; i < 20; i++) {
        let dist = minDist + Math.random() * Math.max(0, maxDist - minDist);
        let angle = Math.random() * 6.283185307179586;
        let sx = Math.floor(anchor.x + Math.cos(angle) * dist);
        let sz = Math.floor(anchor.z + Math.sin(angle) * dist);
        if (!isFinite(sx) || !isFinite(sz)) continue;
        let spawned = udsdWithTemporaryRaidChunk(level, sx, sz, () => {
            let spawnY = null;
            for (let sy = level.getMaxBuildHeight() - 1; sy > level.getMinBuildHeight(); sy--) {
                let id = level.getBlock(sx, sy, sz).id;
                if (!udsdIsAirLikeBlock(id)) {
                    spawnY = sy + 1;
                    break;
                }
            }
            if (spawnY === null) return false;

            let mob = level.createEntity(mobType);
            if (!mob) return false;
            mob.setPosition(sx + 0.5, spawnY, sz + 0.5);
            mob.spawn();
            return true;
        });
        if (spawned) return true;
    }
    return false;
}

function udsdRaidEscapePenaltyEntities(difficulty) {
    if (difficulty === 'master') {
        return ['spore:proto', 'spore:howitzer', 'spore:verfall', 'spore:verfall'];
    }
    if (difficulty === 'expert') {
        return ['spore:proto', 'spore:sieger', 'spore:sieger'];
    }
    return ['spore:mound', 'spore:mound', 'spore:mound', 'spore:mound'];
}

function udsdRaidCountdownHomePenaltyEntities(difficulty) {
    if (difficulty === 'master') return ['spore:proto', 'spore:howitzer'];
    if (difficulty === 'expert') return ['spore:proto'];
    return ['spore:mound', 'spore:mound', 'spore:mound', 'spore:mound'];
}

function udsdSpawnRaidPenaltyEntities(server, anchor, entities, minDistance, maxDistance) {
    if (!server || !anchor) return 0;
    let level = server.getLevel(anchor.dim);
    if (!level) return 0;
    let spawned = 0;
    entities.forEach(mobType => {
        if (udsdSpawnRaidPenaltyMobNearAnchor(level, anchor, mobType, minDistance, maxDistance)) spawned++;
    });
    return spawned;
}

function udsdSpawnRaidEscapePenalty(server, anchor, difficulty) {
    return udsdSpawnRaidPenaltyEntities(server, anchor, udsdRaidEscapePenaltyEntities(difficulty), 64, 112);
}

function udsdStoredRaidPenaltyAnchor(player) {
    if (!player || !player.persistentData) return null;
    let pData = player.persistentData;
    let x = udsdSafeFiniteNumber(pData.raidPenaltyAnchorX);
    let y = udsdSafeFiniteNumber(pData.raidPenaltyAnchorY);
    let z = udsdSafeFiniteNumber(pData.raidPenaltyAnchorZ);
    let dim = String(pData.raidPenaltyAnchorDim || '');
    if (x === null || y === null || z === null || !dim) return null;
    return { x: x, y: y, z: z, dim: dim };
}

// 下线 = 逃离防区。停止“绑定军团”，绝不靠 participants/最近玩家猜军团。
function udsdApplyRaidLogoutEscape(server, player) {
    let pData = player.persistentData;
    let playerName = player.username;
    let diff = String(pData.difficultyLevel || 'normal');
    let boundArmy = udsdFindBoundRaidArmy(player, null);
    udsdRaidTrace(server, player, 'ABORT', 'player left server / battlefield during active raid');
    udsdFinishBoundRaidArmy(player, boundArmy);

    // 优先使用开战时冻结的主世界锚点，避免无定居点玩家跨维度后把惩罚刷到新维度。
    let raidAnchor = udsdStoredRaidPenaltyAnchor(player) || udsdSafeRaidAnchor(player);
    server.tell(Text.darkRed(`⚠ [全服播报] ${playerName} 在正式袭击期间离开战区！按【逃离防区】处理。`));

    let spawned = udsdSpawnRaidEscapePenalty(server, raidAnchor, diff);
    udsdRaidTrace(server, player, 'ESCAPE_PENALTY', `difficulty=${diff} spawned=${spawned}/${udsdRaidEscapePenaltyEntities(diff).length}`);

    udsdCleanupFormalRaidObserver(player);
    pData.activeRaid = false;
    pData.dailyJobPaused = false;
    pData.raidTokenUsed = true;
    pData.raidPhaseEnd = 0;
    udsdApplyRaidCooldown(server, player);
    // 逃离正式军团后不归零：保留 49 威胁，等待一小时冷却结束后继续累积。
    global.udsdSetThreat(player, UDSD_ACTIVE_RAID_ESCAPE_THREAT, false);
    udsdClearRaidTracking(pData);
}

function triggerSporeRaid(server, player, currentTick) {
    let pData = player.persistentData;
    if (pData.difficultyTrialActive || pData.activeRaid) return false;
    if (global.udsdThreatEndgameBlocked(server)) return false;
    if (udsdGetGlobalRaidCooldownRemaining(server) > 0 || udsdGetPlayerRaidCooldownRemaining(server, player) > 0) return false;

    if (player.getLevel().dimension.toString() !== 'minecraft:overworld') {
        if (Number(pData.udsdThreat || 0) > 99) pData.udsdThreat = 99;
        return false;
    }

    // 定向信标的方向在使用瞬间冻结，并立即从临时字段取走。
    // 后续 120 秒集结期间即使玩家转身，也不会改变本次军团的来袭方向。
    let forcedRaidDirection = String(pData.udsdNextRaidForcedDirection || '').toUpperCase();
    pData.udsdNextRaidForcedDirection = '';
    if (['EAST', 'WEST', 'NORTH', 'SOUTH'].indexOf(forcedRaidDirection) < 0) {
        forcedRaidDirection = '';
    }

    // 必须在下面覆盖 globalRaidCooldown 之前检查。
    // 这里检查的不是“历史访问过异维度”，而是：
    // 当前玩家自己的上一轮战后冷却 epoch 是否还没结束，并且这个 epoch 内确实发生过异维度威胁增长。
    let offworldFarmPenaltyArmed = udsdPrepareOffworldRaidFarmPenalty(server, player);
    // 固定本次倒计时的主世界锚点；无定居点玩家中途跨维度时，处罚仍回到触发点执行。
    let countdownAnchor = udsdSafeRaidAnchor(player);

    global.udsdSetThreat(player, 99, false);
    // 供沦陷区部署凭证识别正式袭击的 120 秒集结阶段。
    // 使用主世界 gameTime，避免服务器重启后 server.tickCount 回绕造成永久锁定。
    pData.udsdRaidCountdownUntilGameTime = udsdRaidGameTime(server) + 2400;
    let countdownEpoch = Number(server.persistentData.udsdRaidCountdownEpoch || 0) + 1;
    server.persistentData.udsdRaidCountdownEpoch = countdownEpoch;
    server.persistentData.udsdRaidCountdownLockUntilGameTime = pData.udsdRaidCountdownUntilGameTime;
    udsdSetGlobalRaidCooldown(server, 2400);
    let playerName = player.username;
    udsdRaidTrace(server, player, 'TRIGGER', `countdown=120s diff=${String(pData.difficultyLevel || 'normal')} hasSettlement=${!!pData.hasSettlement} offworldFarmPenalty=${offworldFarmPenaltyArmed}`);

    server.tell(Text.darkRed(`⚠ [全服警报] 警告！检测到玩家 ${playerName} 所在区域真菌攻势正在集结！`));
    server.tell(Text.gold('预计 120 秒后抵达……全服正式袭击集结锁定120秒。')); 
    server.players.forEach(p => p.playSound('minecraft:entity.wither.ambient'));

    let schedulePositionCheck = (delayTicks, timeStr) => {
        server.scheduleInTicks(delayTicks, () => {
            if (Number(server.persistentData.udsdRaidCountdownEpoch || 0) !== countdownEpoch) return;
            let targetPlayer = server.getPlayer(playerName);
            if (!targetPlayer || !targetPlayer.isAlive()) return;
            let tData = targetPlayer.persistentData;
            let current = udsdSafePlayerPosition(targetPlayer);
            if (!current) return;
            if (tData.hasSettlement) {
                let settlement = udsdSafeSettlementPosition(targetPlayer);
                if (!settlement) {
                    targetPlayer.tell(Text.red('⚠ 定居点坐标数据异常；请重新登记定居点。'));
                    return;
                }
                let dX = Math.abs(Math.floor(current.x) - Math.floor(settlement.x));
                let dY = Math.abs(Math.floor(current.y) - Math.floor(settlement.y));
                let dZ = Math.abs(Math.floor(current.z) - Math.floor(settlement.z));
                let isValid = dX <= 64 && dZ <= 64 && dY <= 96;
                let statusText = isValid ? Text.green('合法（防线已确认）') : Text.red('不合法（倒计时结束时仍不合法将触发定居点沦陷惩罚）');
                if (current.y > 130 || current.y < 0 || settlement.y > 130 || settlement.y < 0) statusText = Text.darkRed('高度非法（倒计时结束后触发惩罚攻击）');
                targetPlayer.tell([Text.aqua(`【联合基地通讯】距离袭击爆发还有 ${timeStr}！\n`), Text.yellow(`真菌正在涌向你位于 X:${Math.floor(settlement.x)}, Y:${Math.floor(settlement.y)}, Z:${Math.floor(settlement.z)} 的定居点。\n`), Text.white('你当前的位置判定为：'), statusText]);
            } else {
                targetPlayer.tell(Text.aqua(`【联合基地通讯】距离袭击爆发还有 ${timeStr}！真菌已锁定你的个人坐标，请就地建立防线！`));
            }
        });
    };

    schedulePositionCheck(1200, '60 秒');
    schedulePositionCheck(1800, '30 秒');

    server.scheduleInTicks(2400, () => {
        if (Number(server.persistentData.udsdRaidCountdownEpoch || 0) !== countdownEpoch) return;
        server.persistentData.udsdRaidCountdownLockUntilGameTime = 0;
        pData.udsdRaidCountdownUntilGameTime = 0;
        // 终局可能在这120秒内启动，不能覆盖其全服锁或再建立正式军团。
        if (global.udsdThreatEndgameBlocked(server)) return;
        let targetPlayer = server.getPlayer(playerName);
        if (!targetPlayer || !targetPlayer.isAlive()) {
            udsdRaidTrace(server, playerName, 'CANCEL', 'countdown ended but owner is offline/dead');
            udsdClearGlobalRaidCooldown(server);
            return;
        }

        if (targetPlayer.getLevel().dimension.toString() !== 'minecraft:overworld') {
            let tData = targetPlayer.persistentData;
            let diff = String(tData.difficultyLevel || 'normal');
            let anchor = udsdSafeSettlementPosition(targetPlayer) || countdownAnchor;
            let countdownEntities = udsdRaidCountdownHomePenaltyEntities(diff);
            let spawned = udsdSpawnRaidPenaltyEntities(server, anchor, countdownEntities, 0, 68);
            udsdRaidTrace(server, targetPlayer, 'PUNISH', `countdown-left-overworld dimension=${targetPlayer.getLevel().dimension.toString()} spawned=${spawned}`);
            server.tell(Text.darkRed(`⚠ [全服播报] ${playerName} 在攻势抵达前逃离主世界，防区无人值守，真菌长驱直入！`));
            udsdApplyRaidCooldown(server, targetPlayer);
            let penaltyCompleted = spawned === countdownEntities.length;
            tData.udsdThreat = penaltyCompleted ? UDSD_RAID_COUNTDOWN_PENALTY_THREAT : 99;
            if (penaltyCompleted) {
                targetPlayer.tell(Text.darkRed(`✖ 逃离主世界处罚：正式袭击已取消，防区遭到惩罚部队攻击，威胁度锁定为 ${UDSD_RAID_COUNTDOWN_PENALTY_THREAT}。`));
            } else {
                targetPlayer.tell(Text.yellow(`⚠ 逃离主世界处罚怪物仅生成 ${spawned}/${countdownEntities.length}，惩罚未完整执行；威胁度保持 99。`));
            }
            return;
        }

        let tData = targetPlayer.persistentData;
        let current = udsdSafePlayerPosition(targetPlayer);
        if (!current) {
            tData.udsdThreat = 99;
            udsdRaidTrace(server, targetPlayer, 'CANCEL', 'invalid player coordinates at countdown end');
            udsdClearGlobalRaidCooldown(server);
            return;
        }

        let pX = Math.floor(current.x), pY = Math.floor(current.y), pZ = Math.floor(current.z);
        let settlement = tData.hasSettlement ? udsdSafeSettlementPosition(targetPlayer) : null;
        let isInvalidHeight = pY > 130 || pY < 0;
        let heightReason = pY > 130 ? 'high' : 'low';
        let isAwayFromHome = false;
        if (settlement) {
            if (!isInvalidHeight && (settlement.y > 130 || settlement.y < 0)) {
                isInvalidHeight = true;
                heightReason = settlement.y > 130 ? 'high' : 'low';
            }
            if (Math.abs(pX - Math.floor(settlement.x)) > 64 || Math.abs(pZ - Math.floor(settlement.z)) > 64 || Math.abs(pY - Math.floor(settlement.y)) > 96) isAwayFromHome = true;
        }

        // 保留原来的高度逃课惩罚；此分支不创建 Majrusz 正式军团。
        if (isInvalidHeight) {
            udsdRaidTrace(server, targetPlayer, 'PUNISH', `invalid-height y=${pY} reason=${heightReason}`);
            server.tell(Text.darkRed(`⚠ [全服播报] ${playerName} 的防守位置高度非法，菌群直接发动惩罚打击！`));
            let diff = String(tData.difficultyLevel || 'normal');
            let isMaster = diff === 'master', isExpert = diff === 'expert';
            let level = targetPlayer.getLevel();
            let groundMobs = isMaster ? ['spore:proto', 'spore:proto'] : (isExpert ? ['spore:hivetumor', 'spore:hivetumor'] : ['spore:hivetumor']);
            let penaltySpawned = 0;
            let penaltyExpected = groundMobs.length;
            groundMobs.forEach(mobType => {
                let mob = level.createEntity(mobType);
                if (mob) {
                    mob.setPosition(pX + (Math.random() - 0.5) * 32, pY, pZ + (Math.random() - 0.5) * 32);
                    mob.spawn();
                    penaltySpawned++;
                }
            });
            if (heightReason === 'high') {
                let flyCount = isMaster ? 24 : (isExpert ? 8 : 4);
                penaltyExpected += flyCount * 2;
                for (let i = 0; i < flyCount; i++) {
                    ['spore:gargoyle', 'spore:busser'].forEach(id => {
                        let mob = level.createEntity(id);
                        if (mob) {
                            mob.setPosition(pX + (Math.random() - 0.5) * 64, pY + 10 + Math.random() * 10, pZ + (Math.random() - 0.5) * 64);
                            mob.spawn();
                            penaltySpawned++;
                        }
                    });
                }
            } else {
                let count = isMaster ? 4 : (isExpert ? 2 : 1);
                penaltyExpected += count;
                for (let i = 0; i < count; i++) {
                    let mob = level.createEntity('spore:hohlfresser');
                    if (mob) {
                        mob.setPosition(pX + (Math.random() - 0.5) * 64, pY, pZ + (Math.random() - 0.5) * 64);
                        mob.spawn();
                        penaltySpawned++;
                    }
                }
            }
            udsdApplyRaidCooldown(server, targetPlayer);
            let heightPenaltyCompleted = penaltySpawned === penaltyExpected;
            tData.udsdThreat = heightPenaltyCompleted ? UDSD_RAID_COUNTDOWN_PENALTY_THREAT : 99;
            if (heightPenaltyCompleted) {
                targetPlayer.tell(Text.darkRed(`✖ 高度逃课处罚已执行，威胁度锁定为 ${UDSD_RAID_COUNTDOWN_PENALTY_THREAT}。`));
            } else {
                targetPlayer.tell(Text.yellow(`⚠ 高度处罚怪物仅生成 ${penaltySpawned}/${penaltyExpected}，惩罚未完整执行；威胁度保持 99。`));
            }
            return;
        }

        // 保留原来的“定居点无人值守”惩罚。
        if (settlement && isAwayFromHome) {
            udsdRaidTrace(server, targetPlayer, 'PUNISH', `away-from-settlement player=(${pX},${pY},${pZ}) settlement=(${Math.floor(settlement.x)},${Math.floor(settlement.y)},${Math.floor(settlement.z)})`);
            server.tell(Text.darkRed(`⚠ [全服播报] ${playerName} 的定居点无人值守，真菌长驱直入！`));
            let diff = String(tData.difficultyLevel || 'normal');
            let countdownEntities = udsdRaidCountdownHomePenaltyEntities(diff);
            let spawned = udsdSpawnRaidPenaltyEntities(server, settlement, countdownEntities, 0, 68);
            udsdRaidTrace(server, targetPlayer, 'COUNTDOWN_HOME_PENALTY', `difficulty=${diff} spawned=${spawned}/${countdownEntities.length}`);
            udsdApplyRaidCooldown(server, targetPlayer);
            let homePenaltyCompleted = spawned === countdownEntities.length;
            tData.udsdThreat = homePenaltyCompleted ? UDSD_RAID_COUNTDOWN_PENALTY_THREAT : 99;
            if (homePenaltyCompleted) {
                targetPlayer.tell(Text.darkRed(`✖ 定居点无人值守处罚已执行，威胁度锁定为 ${UDSD_RAID_COUNTDOWN_PENALTY_THREAT}。`));
            } else {
                targetPlayer.tell(Text.yellow(`⚠ 定居点处罚怪物仅生成 ${spawned}/${countdownEntities.length}，惩罚未完整执行；威胁度保持 99。`));
            }
            return;
        }

        // ===== 真正的正式袭击：直接调用 Majrusz API，并绑定唯一军团 =====
        let result = udsdTryStartBoundUndeadArmy(targetPlayer, forcedRaidDirection);
        if (!result.success) {
            tData.udsdThreat = 99;
            udsdClearGlobalRaidCooldown(server);
            udsdRaidTrace(server, targetPlayer, 'START_FAIL', `reason=${result.reason || 'unknown'}`);
            if (forcedRaidDirection) {
                targetPlayer.tell(Text.red('⚠ 该方向无法激活袭击。'));
                targetPlayer.statusMessage = Text.red('该方向无法激活袭击');
                return;
            }
            let reason = result.reason === 'existing' ? '附近已经存在另一支 Undead Army' : 'Majrusz 当前条件不允许创建军团';
            targetPlayer.tell(Text.yellow(`⚠ ${reason}，本次正式袭击没有错误接管其他军团。威胁保持 99；条件恢复后，威胁度再次达到100即可重试。`));
            return;
        }

        // 无登记定居点时，以正式开战瞬间的玩家脚下为定居点，并立即生成唯一的前线观察员。
        let raidSettlement = udsdSafeSettlementPosition(targetPlayer);
        if (!raidSettlement) raidSettlement = udsdRegisterRaidSettlementAtPlayer(targetPlayer);
        let observer = udsdSpawnFormalRaidObserver(targetPlayer, raidSettlement);
        if (!observer) {
            udsdFinishBoundRaidArmy(targetPlayer, result.army);
            udsdClearRaidTracking(tData);
            tData.udsdThreat = 99;
            udsdClearGlobalRaidCooldown(server);
            targetPlayer.tell(Text.red('⚠ 前线观察员无法部署，本次正式袭击未能建立；威胁度保持 99。'));
            return;
        }

        tData.raidTokenUsed = false;
        tData.activeRaid = true;
        tData.dailyJobPaused = true;
        tData.raidKills = 0;
        tData.raidDropProgress = 0;
        tData.tokenReceived = false;
        tData.raidInitialDifficulty = String(tData.difficultyLevel || 'normal');
        tData.raidStartGameTime = udsdRaidGameTime(server);
        tData.raidAmbientNextSpawnGameTime = tData.raidStartGameTime + UDSD_RAID_AMBIENT_INTERVAL_TICKS;
        tData.raidPhaseEnd = 0; // 旧版时间判定停用；胜负由 Majrusz phase 决定
        tData.raidArmyObservedWave = 0;
        tData.raidArmyWaveStartSize = 0;
        tData.raidArmyWaveLastRemaining = 0;
        tData.raidArmyCurrentProgress = 0;
        tData.raidArmyTailBelowSince = 0;
        tData.raidArmyTailBelowWave = 0;
        tData.raidArmyTailCleanupWave = 0;
        tData.raidArmyVanguardClearedWave = 0;
        tData.raidArmyCompletedLosses = 0;
        tData.raidArmyLastCommittedWave = 0;
        tData.raidArmyLastState = udsdGetArmyState(result.army);
        tData.raidArmyVictoryConfirmed = false;
        tData.raidBuildingRewardJson = '';
        tData.raidPendingRewardIndex = -1;
        tData.raidPendingRewardJson = '';
        tData.raidStartSource = 'formal';
        tData.raidOutOfBoundsSinceGameTime = 0;
        tData.raidOutOfBoundsWarned = false;
        tData.raidObserverUuid = observer.uuid.toString();
        tData.raidObserverDim = 'minecraft:overworld';
        tData.raidObserverSettlementX = Number(raidSettlement.x);
        tData.raidObserverSettlementY = Number(raidSettlement.y);
        tData.raidObserverSettlementZ = Number(raidSettlement.z);
        tData.raidObserverLastX = Number(observer.x);
        tData.raidObserverLastY = Number(observer.y);
        tData.raidObserverLastZ = Number(observer.z);
        tData.raidObserverInvalidChecks = 0;
        tData.raidObserverMissingChecks = 0;
        tData.raidObserverOutOfBoundsChecks = 0;
        tData.raidObserverFailureCommitted = false;
        tData.raidObserverHurtAlertUntilGameTime = 0;
        tData.raidRewardsBlocked = false;
        let formalPenaltyAnchor = udsdSafeRaidAnchor(targetPlayer);
        if (formalPenaltyAnchor) {
            tData.raidPenaltyAnchorX = formalPenaltyAnchor.x;
            tData.raidPenaltyAnchorY = formalPenaltyAnchor.y;
            tData.raidPenaltyAnchorZ = formalPenaltyAnchor.z;
            tData.raidPenaltyAnchorDim = formalPenaltyAnchor.dim;
        }

        // 正式军团存续期间保持全服袭击锁；结束后释放全服锁，仅 owner 进入个人冷却。
        // 只消费启动者自己的威胁度，不清空其他在线玩家的进度。
        udsdSetGlobalRaidCooldown(server, 144000);
        global.udsdSetThreat(targetPlayer, UDSD_ACTIVE_RAID_ESCAPE_THREAT, false);

        // 先完成军团状态和交战锁，再执行可能同步触发其他事件的实体生成。
        // 有效票据持久化后，两类处罚单位全部投送成功才消费。
        if (udsdQueueOffworldRaidFarmPenalty(server, targetPlayer)) {
            udsdSpawnOffworldRaidFarmPenalty(server, targetPlayer);
        }

        udsdRaidTrace(server, targetPlayer, 'BOUND', `army=(${tData.raidArmyX},${tData.raidArmyY},${tData.raidArmyZ}) dir=${result.direction} state=${tData.raidArmyLastState || '?'} diff=${tData.raidInitialDifficulty}`);
        server.tell(Text.red(`⚠ [全服播报] ${playerName} 的正式袭击已经建立；Majrusz 军团从 [${result.direction}] 方向进入战区。`));
        targetPlayer.tell(Text.aqua('【联合基地通讯】正式袭击奖励现在直接读取 Majrusz 军团的真实波次与剩余单位；炮塔、载具、爆炸和友军击杀都会计入战线推进。'));
        targetPlayer.tell(Text.yellow('【先锋清剿】低于当前防区难度的波次，清剿达到 10% 后由联合基地完成扫荡；这些波次不投送奖励。'));
        targetPlayer.tell(Text.lightPurple(`【战役规模】当前难度预计最多 ${udsdGetRaidMaxWave(targetPlayer)} 波；每波奖励按该波真实兵力比例触发。`));
    });
    return true;
}

// 正式袭击监视器：每 5 tick 读取一次 Majrusz 内部状态，开销极低，且不会注册不可卸载的 Java listener。
ServerEvents.tick(event => {
    try {
    let server = event.server;
    if (server.tickCount % 5 !== 0) return;

    // 没有任何自定义正式袭击时完全不碰 Majrusz API，避免常驻轮询。
    let activePlayers = [];
    server.players.forEach(p => { if (p.persistentData.activeRaid) activePlayers.push(p); });
    if (activePlayers.length === 0) return;

    // 观察员检查不依赖 Majrusz API；即使 API 临时不可用，保护目标仍然必须生效。
    activePlayers.forEach(player => {
        let pData = player.persistentData;
        if (server.tickCount % UDSD_FORMAL_RAID_OBSERVER_CHECK_INTERVAL === 0) {
            udsdCheckFormalRaidObserver(server, player);
        }
    });
    activePlayers = activePlayers.filter(player => player.persistentData.activeRaid);
    if (activePlayers.length === 0) return;

    let api = udsdGetUndeadArmyApi();
    if (!api) return;
    let armies = api.Helper.getUndeadArmies();

    activePlayers.forEach(player => {
        let pData = player.persistentData;

        // 正式袭击只能驻留主世界；中途跨维度按逃离防区处理。
        if (player.getLevel().dimension.toString() !== 'minecraft:overworld') {
            udsdRaidTrace(server, player, 'ABORT', `left overworld during active raid -> ${player.getLevel().dimension.toString()}`);
            udsdApplyRaidLogoutEscape(server, player);
            return;
        }

        // 正式袭击采用以登记定居点为中心的水平 ±128 格方形战区。
        // 连续离开 60 秒才按下线/跨维度同等处罚；返回战区会立即清除本次计时。
        let settlement = udsdSafeSettlementPosition(player);
        if (settlement && settlement.dim === 'minecraft:overworld') {
            let outsideBattlefield =
                Math.abs(Number(player.getX()) - settlement.x) > UDSD_FORMAL_RAID_BATTLEFIELD_HALF_SIZE ||
                Math.abs(Number(player.getZ()) - settlement.z) > UDSD_FORMAL_RAID_BATTLEFIELD_HALF_SIZE;
            let raidNow = udsdRaidGameTime(server);
            let outSince = Number(pData.raidOutOfBoundsSinceGameTime || 0);
            if (!isFinite(outSince) || outSince < 0 || raidNow < outSince) {
                outSince = 0;
                pData.raidOutOfBoundsSinceGameTime = 0;
                pData.raidOutOfBoundsWarned = false;
            }

            if (outsideBattlefield) {
                if (outSince <= 0) {
                    outSince = raidNow;
                    pData.raidOutOfBoundsSinceGameTime = raidNow;
                    pData.raidOutOfBoundsWarned = true;
                    player.tell(Text.red(`⚠ [战区警告] 你已离开定居点水平 ±${UDSD_FORMAL_RAID_BATTLEFIELD_HALF_SIZE} 格方形战区！请在 60 秒内返回，否则按逃离防区处罚。`));
                    player.playSound('minecraft:block.note_block.bass', 1.0, 0.7);
                }

                let remainingTicks = UDSD_FORMAL_RAID_OUT_OF_BOUNDS_GRACE_TICKS - Math.max(0, raidNow - outSince);
                if (remainingTicks <= 0) {
                    udsdRaidTrace(server, player, 'ABORT', `outside formal battlefield for 60s settlement=(${settlement.x},${settlement.z})`);
                    udsdApplyRaidLogoutEscape(server, player);
                    return;
                }
                player.setStatusMessage(Text.red(`⚠ 已离开正式袭击战区：请返回定居点水平 ±${UDSD_FORMAL_RAID_BATTLEFIELD_HALF_SIZE} 格范围，剩余 ${Math.max(1, Math.ceil(remainingTicks / 20))} 秒`));
            } else if (outSince > 0 || pData.raidOutOfBoundsWarned) {
                pData.raidOutOfBoundsSinceGameTime = 0;
                pData.raidOutOfBoundsWarned = false;
                player.tell(Text.green('✔ 已重新进入正式袭击战区，逃离判定已取消。'));
                player.playSound('minecraft:block.note_block.pling', 0.8, 1.4);
            }
        }

        // 停战凭证由 tactical_items_logic.js 先写 raidTokenUsed=true；这里将它作为最高优先级结束条件。
        if (pData.getBoolean('raidTokenUsed')) {
            let army = udsdFindBoundRaidArmy(player, armies);
            udsdFinishBoundRaidArmy(player, army);
            udsdFinalizeFormalRaid(server, player, 'ceasefire');
            return;
        }

        if (!checkRaidCheating(player, server)) return;

        // 胜利已由 UNDEAD_DEFEATED 确认，但如果某个奖励木桶极端情况下仍无法落地，继续事务重试再最终结算。
        if (pData.raidArmyVictoryConfirmed) {
            if (udsdProcessRaidMilestones(player)) udsdFinalizeFormalRaid(server, player, 'victory');
            return;
        }

        let army = udsdFindBoundRaidArmy(player, armies);
        if (!army) {
            let missing = Number(pData.raidArmyMissingChecks || 0) + 1;
            pData.raidArmyMissingChecks = missing;
            if (missing === 1) udsdRaidTrace(server, player, 'BIND_LOST', `army=(${pData.raidArmyX},${pData.raidArmyY},${pData.raidArmyZ}) waiting up to 10s`);
            // 5 tick/次，40 次约 10 秒。宁可安全取消，也不自动绑定其他玩家军团。
            if (missing >= 40) {
                udsdRaidTrace(server, player, 'BIND_ABORT', 'army still missing after 10s');
                udsdFinalizeFormalRaid(server, player, 'missing');
            }
            return;
        }
        pData.raidArmyMissingChecks = 0;

        udsdUpdateRaidArmyProgress(player, army);
        udsdTryAutoClearRaidVanguard(server, player, army);
        if (!udsdIsLowerDifficultyRaidWave(player, Number(army.currentWave || 0))) {
            udsdTryAutoClearRaidTail(server, player, army);
        }
        let state = udsdGetArmyState(army);

        udsdProcessRaidMilestones(player);

        if (state === 'UNDEAD_DEFEATED') {
            pData.raidArmyVictoryConfirmed = true;
            if (udsdProcessRaidMilestones(player)) udsdFinalizeFormalRaid(server, player, 'victory');
            return;
        }
        if (state === 'UNDEAD_WON') {
            udsdFinalizeFormalRaid(server, player, 'defeat');
            return;
        }
        if (state === 'FINISHED') {
            // 非停战、非胜负状态下被外部管理员 stop：安全结束，不冒充胜利。
            udsdFinalizeFormalRaid(server, player, 'missing');
            return;
        }

        // 所有胜负/中止条件均已在上方提交后，才允许本轮氛围感染者刷新。
        // 生成控制不使用递归延迟任务，因此袭击结束后不会遗留下一轮生成回调。
        udsdTrySpawnRaidAmbientInfected(server, player, army);
    });

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/hit.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

EntityEvents.hurt('minecraft:villager', event => {
    let entity = event.entity;
    if (!entity || !entity.persistentData.udsdFormalRaidObserver) return;
    let ownerUuid = String(entity.persistentData.udsdFormalRaidObserverOwner || '');
    event.server.players.forEach(player => {
        if (String(player.uuid) !== ownerUuid) return;
        if (!player.persistentData.activeRaid) return;
        if (String(player.persistentData.raidObserverUuid || '') !== String(entity.uuid)) return;
        udsdNotifyFormalRaidObserverHurt(event.server, player);
    });
});

EntityEvents.death(event => {
    let entity = event.entity;
    if (!entity) return;
    if (entity.persistentData.udsdFormalRaidObserverGuard) {
        let id = String(entity.uuid), state = event.server.persistentData;
        let pending = state.getCompound('udsdRaidGuardCleanup');
        pending.remove(id);
        if (pending.isEmpty()) state.remove('udsdRaidGuardCleanup');
        event.server.players.forEach(player => {
            if (String(player.uuid) !== String(entity.persistentData.udsdFormalRaidObserverOwner)) return;
            let data = player.persistentData;
            try {
                let ids = JSON.parse(String(data.raidObserverGuardUuidsJson || '[]'));
                if (Array.isArray(ids)) data.raidObserverGuardUuidsJson = JSON.stringify(ids.filter(v => v !== id));
            } catch (error) { console.warn('[UDSD袭击] 卫队登记损坏 ' + error); }
        });
        return;
    }
    if (!entity.persistentData.udsdFormalRaidObserver) return;
    let ownerUuid = String(entity.persistentData.udsdFormalRaidObserverOwner || '');
    event.server.players.forEach(player => {
        if (String(player.uuid) !== ownerUuid) return;
        if (String(player.persistentData.raidObserverUuid || '') !== String(entity.uuid)) return;
        udsdFailFormalRaidByObserver(event.server, player, '已经阵亡');
    });
});


// ==========================================
//           3. 核心机制
// ==========================================
// 死亡计数统一由 00_threat_system.js 处理；普通真菌绝不触发袭击。
global.udsdCheckThreatRaid = function(server, player) {
    let data = player.persistentData;
    if (Number(data.udsdThreat || 0) < 100 || data.activeRaid || data.difficultyTrialActive) return false;
    if (global.udsdThreatEndgameBlocked(server)) return false;
    if (udsdGetGlobalRaidCooldownRemaining(server) > 0 || udsdGetPlayerRaidCooldownRemaining(server, player) > 0) return false;
    return triggerSporeRaid(server, player, server.tickCount);
};

// 供纪念道具等外部脚本使用的通用定向袭击入口。
// 只负责复用正式袭击校验、威胁度与冷却事务；界面文本和物品冷却由调用方处理。
global.udsdTriggerDirectedFormalRaid = function(player, directionName) {
    if (!player || !player.server) return { success: false, reason: 'no_player' };

    let server = player.server;
    let pData = player.persistentData;
    let direction = String(directionName || '').toUpperCase();
    if (['EAST', 'WEST', 'NORTH', 'SOUTH'].indexOf(direction) < 0) {
        return { success: false, reason: 'direction' };
    }
    if (player.getLevel().dimension.toString() !== 'minecraft:overworld') {
        return { success: false, reason: 'dimension' };
    }
    if (pData.difficultyTrialActive) return { success: false, reason: 'trial' };
    if (pData.activeRaid || udsdGetGlobalRaidCooldownRemaining(server) > 0) {
        return { success: false, reason: 'raid' };
    }
    if (global.udsdThreatEndgameBlocked(server)) {
        return { success: false, reason: 'endgame' };
    }

    let oldThreat = Number(pData.udsdThreat || 0);
    let oldPersonalCooldown = udsdGetPlayerRaidCooldownRemaining(server, player);
    pData.udsdNextRaidForcedDirection = direction;
    udsdClearPlayerRaidCooldown(server, player);
    global.udsdSetThreat(player, 100, true);

    if (!global.udsdCheckThreatRaid(server, player)) {
        pData.udsdNextRaidForcedDirection = '';
        global.udsdSetThreat(player, oldThreat, false);
        udsdSetPlayerRaidCooldown(server, player, oldPersonalCooldown);
        return { success: false, reason: 'trigger' };
    }
    return { success: true, direction: direction };
};

ServerEvents.tick(event => {
    try {
    let tick = event.server.tickCount;
    // 将检测间隔从 3600 tick (3分钟) 修改为 6000 tick (5分钟)
    if (tick % 6000 === 0) {
        event.server.players.forEach(player => {
            let pData = player.persistentData;
            if (pData.udsdThreat > 50) {
                let diff = pData.difficultyLevel || 'normal';
                // 修改触发概率：大师 45% (0.45)，专家 25% (0.25)，普通 10% (0.10)
                let triggerChance = (diff === 'master') ? 0.45 : (diff === 'expert' ? 0.25 : 0.10);

                if (Math.random() < triggerChance) {
                    let patrolAnchor = udsdSafeRaidAnchor(player);
                    if (!patrolAnchor) return;
                    let cx = Math.floor(patrolAnchor.x);
                    let cy = Math.floor(patrolAnchor.y);
                    let cz = Math.floor(patrolAnchor.z);
                    let targetDim = patrolAnchor.dim;
                    let level = event.server.getLevel(targetDim);
                    if (!level) return;

                    let maxBuildHeight = level.getMaxBuildHeight ? level.getMaxBuildHeight() : 320;
                    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
                    let spawnPos = null;

                    for (let i = 0; i < 20; i++) {
                        let axis = Math.random() < 0.5;
                        let primary = (64 + Math.random() * 64) * (Math.random() < 0.5 ? 1 : -1);
                        let secondary = Math.random() * 128 * (Math.random() < 0.5 ? 1 : -1);
                        let dx = axis ? primary : secondary;
                        let dz = axis ? secondary : primary;

                        let x = Math.floor(cx + dx);
                        let z = Math.floor(cz + dz);

                        let loadedPos = udsdSafeBlockPos(x, 64, z);
                        if (!loadedPos || !level.isLoaded(loadedPos)) continue;

                        let minY = cy + 96;
                        if (minY >= maxBuildHeight) minY = maxBuildHeight - 2; 
                        let y = Math.floor(minY + Math.random() * Math.max(1, maxBuildHeight - minY));

                        let blockId = level.getBlock(x, y, z).id;
                        if (blockId === 'minecraft:air' || blockId === 'minecraft:cave_air' || blockId === 'minecraft:void_air') {
                            spawnPos = { x: x, y: y, z: z }; 
                            break;
                        }
                    }

                    let spawnConfigs = { 'spore:busser': 1 };
                    if (diff === 'expert') {
                        spawnConfigs = { 'spore:busser': 8, 'spore:gargoyle': 4 };
                    } else if (diff === 'master') {
                        spawnConfigs = { 'spore:busser': 12, 'spore:gargoyle': 8, 'spore:hindenburg': 2 };
                    }
                    
                    let totalToSpawn = 0;
                    for (let key in spawnConfigs) totalToSpawn += spawnConfigs[key];

                    let spawned = 0;

                    if (spawnPos) {
                        for (let mobType in spawnConfigs) {
                            let count = spawnConfigs[mobType];
                            for (let j = 0; j < count; j++) {
                                let mob = level.createEntity(mobType);
                                if (mob) { 
                                    // 稍微扩大一点散布范围，防止兴登堡和石像鬼生成时互相卡住
                                    mob.setPosition(spawnPos.x + (Math.random() * 8 - 4), spawnPos.y, spawnPos.z + (Math.random() * 8 - 4)); 
                                    mob.spawn(); 
                                    spawned++;
                                }
                            }
                        }
                    }

                    if (spawned > 0) {
                        player.tell(Text.darkRed(`⚠ [高危警报] 你的高威胁度引来了真菌高空巡逻部队！`));
                    }
                    
                    let failedToSpawn = totalToSpawn - spawned;
                    if (failedToSpawn > 0) {
                        let added = global.udsdAddThreat(player, failedToSpawn, 99, false);
                        if(spawned === 0) player.tell(Text.darkRed('⚠ [高危警报] 你的高威胁度引来了真菌高空巡逻部队！'));
                        player.tell(Text.yellow(`⚠ [基地支援] 巡逻单位生成失败 ${failedToSpawn} 个，区域威胁度增加 ${added} 点（该来源最多累计到99）。`));
                    }
                }
            }
        });
    }

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/hit.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

function udsdShowDifficultyTrialStatus(source, player) {
    let server = source.server, data = player.persistentData;
    let difficulty = String(data.difficultyLevel || 'normal');
    let majDifficulty = '未知';
    try {
        majDifficulty = String(Java.loadClass('com.majruszsdifficulty.gamestage.GameStageHelper').getGameStage(player).getId());
    } catch (ignored) {}
    source.sendSuccess(Text.gold(player.username + ' | KJS ' + difficulty + ' | Maj ' + majDifficulty +
        ' | 威胁 ' + Number(data.udsdThreat || 0) + ' | 晋升战 ' + (data.difficultyTrialActive ? '进行中' : '无')), false);
    if (!data.difficultyTrialActive) return 1;

    let dim = String(data.difficultyTrialDim);
    let level = server.getLevel(dim);
    let id = String(data.difficultyTrialId);
    let core = udsdFindLoadedTrialCore(level, String(player.username), id, data);
    let centerX = core ? Number(core.x) : Number(data.difficultyTrialCenterX);
    let centerY = core ? Number(core.y) : Number(data.difficultyTrialCenterY);
    let centerZ = core ? Number(core.z) : Number(data.difficultyTrialCenterZ);
    let seconds = ticks => Math.max(0, Math.ceil(ticks / 20));
    let gameTime = udsdTrialGetGameTime(level, server);
    let outsideSince = Number(data.difficultyTrialOutOfBoundsSinceGameTime || 0);
    let outside = outsideSince > 0 ? seconds(outsideSince + UDSD_TRIAL_OUT_OF_BOUNDS_GRACE_TICKS - gameTime) + '秒' : '未计时';
    let coreInfo = core ? String(core.uuid) + '（血量 ' + core.getHealth() + '）' : '当前未发现已加载核心';
    source.sendSuccess(Text.gray('试炼 ' + id + ' → ' + data.difficultyTrialTarget + ' | ' + dim +
        ' | 核心 [' + [centerX, centerY, centerZ].join(', ') + '] ' + coreInfo), false);
    source.sendSuccess(Text.gray('击杀 ' + data.difficultyTrialKills + '/' + data.difficultyTrialRequiredKills +
        ' | 补员线 ' + data.difficultyTrialReinforceThreshold +
        ' | 核心不可见 ' + Number(data.difficultyTrialCoreInvisibleChecks || 0) + '/9' +
        ' | 越界宽限 ' + outside + ' | 空中增援约 ' + seconds(Number(data.difficultyTrialNextAirReinforcementGameTime || 0) - gameTime) + '秒'), false);
    return 1;
}

function udsdRunDifficultyTrialCommand(source, player, difficulty) {
    if (!player) {
        source.sendFailure(Text.red('请指定在线玩家。'));
        return 0;
    }
    if (difficulty) {
        if (!global.startDifficultyTrial(source.server, player, difficulty)) {
            source.sendFailure(Text.red('未能开启 ' + player.username + ' 的晋升试炼，原因已发送给目标玩家。'));
            return 0;
        }
    } else {
        if (!player.persistentData.difficultyTrialActive) {
            source.sendFailure(Text.yellow(player.username + ' 没有进行中的晋升试炼。'));
            return 0;
        }
        udsdFinishDifficultyTrial(source.server, player, false, '管理员取消了本场晋升试炼。');
    }
    source.sendSuccess(Text.green((difficulty ? '已开启 ' : '已取消 ') + player.username + ' 的晋升试炼。'), false);
    return 1;
}

function udsdSetOperatorDifficultyStage(source, stage, threat) {
    let player = source.getPlayer();
    if (!player || !player.isCreative()) {
        source.sendFailure(Text.red('此指令需要由创造模式玩家执行。'));
        return 0;
    }
    let server = source.server, data = player.persistentData;
    let countdownUntil = Number(server.persistentData.udsdRaidCountdownLockUntilGameTime || 0);
    let raidInProgress = countdownUntil > 0 && udsdRaidGameTime(server) <= countdownUntil + 200;
    server.players.forEach(online => { if (online.persistentData.activeRaid) raidInProgress = true; });
    if (data.difficultyTrialActive || raidInProgress ||
        global.udsdThreatEndgameBlocked(server)) {
        source.sendFailure(Text.red('试炼、正式袭击集结、正式袭击或终局锁定期间无法快速切换难度。'));
        return 0;
    }
    try {
        let helper = Java.loadClass('com.majruszsdifficulty.gamestage.GameStageHelper');
        if (!helper.isPerPlayerDifficultyEnabled()) {
            source.sendFailure(Text.red('Maj 未启用个人难度，请检查其配置。'));
            return 0;
        }
        // Maj's command returns zero even on success. Verify the actual player stage before updating KJS.
        server.runCommandSilent('gamestage ' + stage + ' ' + player.username);
        if (!helper.getGameStage(player).is(stage)) {
            source.sendFailure(Text.red('Maj 未确认切换到 ' + stage + '，本次快速切换失败。'));
            return 0;
        }
        data.difficultyLevel = stage;
        global.udsdSetThreat(player, threat, false);
        source.sendSuccess(Text.green('KJS 与 Maj 个人难度均为 ' + stage + '，威胁度已设为 ' + threat + '。'), false);
        return 1;
    } catch (error) {
        source.sendFailure(Text.red('难度同步失败：' + error));
        return 0;
    }
}

ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    const EntityArgument = Java.loadClass('net.minecraft.commands.arguments.EntityArgument');
    const trialStart = Commands.literal('start');
    ['expert', 'master'].forEach(stage => {
        trialStart.then(Commands.literal(stage)
            .executes(ctx => udsdRunDifficultyTrialCommand(ctx.source, ctx.source.getPlayer(), stage))
            .then(Commands.argument('player', EntityArgument.player())
                .executes(ctx => udsdRunDifficultyTrialCommand(ctx.source, EntityArgument.getPlayer(ctx, 'player'), stage))));
    });
    const sendRaidTraceStatus = source => {
        let enabled = udsdRaidTraceEnabled(source.server);
        source.sendSuccess(enabled ? Text.green('UDSD RaidTrace 当前：ON') : Text.gray('UDSD RaidTrace 当前：OFF'), false);
        return 1;
    };
    event.register(
        Commands.literal('UDSD')
            .then(Commands.literal('trial')
                .requires(src => src.hasPermission(2))
                .then(Commands.literal('status').then(Commands.argument('player', EntityArgument.player())
                    .executes(ctx => udsdShowDifficultyTrialStatus(ctx.source, EntityArgument.getPlayer(ctx, 'player')))))
                .then(trialStart)
                .then(Commands.literal('cancel')
                    .executes(ctx => udsdRunDifficultyTrialCommand(ctx.source, ctx.source.getPlayer()))
                    .then(Commands.argument('player', EntityArgument.player())
                        .executes(ctx => udsdRunDifficultyTrialCommand(ctx.source, EntityArgument.getPlayer(ctx, 'player'))))))
            .then(Commands.literal('op_difficultystage').requires(src => src.hasPermission(2))
                .then(Commands.literal('1').executes(ctx => udsdSetOperatorDifficultyStage(ctx.source, 'normal', 0)))
                .then(Commands.literal('2').executes(ctx => udsdSetOperatorDifficultyStage(ctx.source, 'expert', 50)))
                .then(Commands.literal('3').executes(ctx => udsdSetOperatorDifficultyStage(ctx.source, 'master', 99))))
            .then(Commands.literal('testspore')
                .requires(src => src.hasPermission(2))
                .executes(ctx => {
                    let player = ctx.source.player;
                    if (!player) return 0;
                    if (global.udsdThreatEndgameBlocked(player.server)) {
                        player.tell(Text.red('终局作战或终局冷却期间无法设置测试威胁度。'));
                        return 0;
                    }
                    global.udsdSetThreat(player, 99, true);
                    // 保留全服集结/交战锁，防止测试指令并发启动军团。
                    udsdClearPlayerRaidCooldown(player.server, player);
                    player.tell(Text.green('✔ 威胁度已设为99，个人袭击冷却已清除；肉囊节点死亡释放的支援孢气将增加1点威胁度。')); 
                    return 1;
                })
            )
            .then(Commands.literal('raiddebug')
                .requires(src => src.hasPermission(2))
                .executes(ctx => {
                    let player = ctx.source.player;
                    if (!player) return 0;
                    let pData = player.persistentData;
                    let army = udsdFindBoundRaidArmy(player, null);
                    let state = army ? udsdGetArmyState(army) : String(pData.raidArmyLastState || 'NONE');
                    let wave = Number(pData.raidArmyObservedWave || 0);
                    let startSize = Number(pData.raidArmyWaveStartSize || 0);
                    let remaining = army ? udsdJavaListSize(army.mobsLeft) : Number(pData.raidArmyWaveLastRemaining || 0);
                    let progress = Number(pData.raidArmyCurrentProgress || 0) * 100;
                    let nextIndex = Number(pData.raidDropProgress || 0);
                    let nextDef = RAID_MILESTONE_PROGRESS[nextIndex];
                    player.tell(Text.aqua('===== UDSD Raid Debug ====='));
                    player.tell(Text.gray(`activeRaid=${!!pData.activeRaid}  bound=${!!pData.raidArmyBound}  armyFound=${!!army}`));
                    let globalCdRemain = udsdGetGlobalRaidCooldownRemaining(player.server);
                    let personalCdRemain = udsdGetPlayerRaidCooldownRemaining(player.server, player);
                    player.tell(Text.gray(`cooldown: global=${Math.floor(globalCdRemain / 20)}s personal=${Math.floor(personalCdRemain / 20)}s (gameTime V2)`));
                    player.tell(Text.gray(`phase=${state}  wave=${wave}/${udsdGetRaidMaxWave(player)}  start=${startSize}  remaining=${remaining}`));
                    player.tell(Text.gray(`waveProgress=${progress.toFixed(1)}%  raidKills(actualLosses)=${Number(pData.raidKills || 0)}`));
                    player.tell(Text.gray(`dropProgress=${nextIndex}/${RAID_MILESTONES.length}  tokenReceived=${!!pData.tokenReceived}  tokenUsed=${!!pData.raidTokenUsed}`));
                    let farmNow = udsdRaidGameTime(player.server);
                    let farmEpoch = Number(pData.udsdRaidFarmCooldownEpoch || 0);
                    let farmUntil = Number(pData.udsdRaidFarmCooldownUntilGameTime || 0);
                    let farmOffEpoch = Number(pData.udsdRaidFarmOffworldEpoch || 0);
                    let farmRemain = Math.max(0, farmUntil - farmNow);
                    player.tell(Text.gray(`offworldFarm: epoch=${farmEpoch} offworldEpoch=${farmOffEpoch} cooldownRemain=${Math.floor(farmRemain / 20)}s added=${Number(pData.udsdRaidFarmOffworldThreatAdded || 0)}`));
                    if (nextDef) player.tell(Text.gray(`nextReward: wave ${nextDef.wave} @ ${(nextDef.ratio * 100).toFixed(1)}%`));
                    if (pData.raidArmyBound) player.tell(Text.gray(`armyPos=${pData.raidArmyX},${pData.raidArmyY},${pData.raidArmyZ} dir=${pData.raidArmyDirection || '?'}`));
                    return 1;
                })
            )
            .then(Commands.literal('raidtrace')
                .requires(src => src.hasPermission(2))
                .executes(ctx => sendRaidTraceStatus(ctx.source))
                .then(Commands.literal('on').executes(ctx => {
                    let source = ctx.source, server = source.server;
                    server.persistentData.putBoolean('udsdRaidTraceEnabled', true);
                    source.sendSuccess(Text.green('✔ UDSD RaidTrace 已开启。正式袭击关键状态将广播给权限等级 2 及以上的在线管理员。'), false);
                    udsdRaidTrace(server, source.player || 'console', 'TRACE', 'enabled');
                    return 1;
                }))
                .then(Commands.literal('off').executes(ctx => {
                    ctx.source.server.persistentData.putBoolean('udsdRaidTraceEnabled', false);
                    ctx.source.sendSuccess(Text.gray('✔ UDSD RaidTrace 已关闭。'), false);
                    return 1;
                }))
                .then(Commands.literal('status').executes(ctx => sendRaidTraceStatus(ctx.source)))
            )
    );
});

ItemEvents.rightClicked('kubejs:fungal_battle_standard', event => {
    let player = event.player;
    let server = event.server;
    let currentTick = server.tickCount;
    let globalCooldownRemaining = udsdGetGlobalRaidCooldownRemaining(server);

    if (player.getLevel().dimension.toString() !== 'minecraft:overworld') {
        player.tell(Text.red("⚠ 真菌战旗只能在主世界建立有效战区，当前维度无法触发正式袭击。"));
        player.playSound('minecraft:entity.villager.no');
        return;
    }

    if (player.persistentData.difficultyTrialActive) {
        player.tell(Text.red("⚠ 当前定居点正在承受难度晋升引发的真菌冲击，无法同时使用真菌战旗启动正式袭击。"));
        return;
    }

    if (globalCooldownRemaining > 0) {
        player.tell(Text.red("⚠ 联合基地警告：当前区域正处于袭击集结或交战期，军旗无法产生共鸣！"));
        return; 
    }

    if (global.udsdThreatEndgameBlocked(server)) {
        player.tell(Text.red('终局作战或终局冷却期间无法使用真菌战旗。'));
        return;
    }
    let mound = player.level.createEntity('spore:mound');
    if (!mound) { player.tell(Text.red('肉囊节点生成失败，战旗未消耗。')); return; }
    mound.setPosition(player.getX(), player.getY(), player.getZ());
    mound.spawn();
    if (!mound.isAlive()) { player.tell(Text.red('肉囊节点未能生成，战旗未消耗。')); return; }
    if (!player.isCreative()) event.item.count--;
    global.udsdSetThreat(player, 99, true);
    udsdClearPlayerRaidCooldown(server, player);

    player.tell(Text.darkRed("☠ 你将军旗刺入大地，泥土下翻涌而出的是浓烈的真菌气息..."));
    player.tell(Text.yellow("⚠ 联合基地警告：威胁度已设为99。击杀真菌可以降低附近敌人密度；击杀肉囊节点会释放支援孢气，增加1点威胁度。"));
    player.playSound('minecraft:entity.wither.ambient');
});

PlayerEvents.loggedOut(event => {
    let player = event.player;
    let server = event.server;
    let pData = player.persistentData;
    // 难度晋升冲击：下线即判失败，Token 不返还；对应冲击核心由统一结算逻辑清理。
    if (pData.difficultyTrialActive) {
        udsdFinishDifficultyTrial(server, player, false, '指挥官在真菌冲击期间离线，防区失去指挥。');
    }

    // 正式袭击：不再清零冷却“白嫖逃课”，而是强制停止军团并按现有逃离防区惩罚结算。
    if (pData.activeRaid) {
        udsdApplyRaidLogoutEscape(server, player);
    }
});
