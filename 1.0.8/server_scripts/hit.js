// priority: 0
// 文件名: server_scripts/hit.js

// ==========================================
//           1. 袭击奖励配置表
// ==========================================

const RAID_MISSION_LOOT_TABLE = [
    // --- 原有基础物资 ---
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
    ['superbwarfare:common_material_pack', 2], ['superbwarfare:rare_material_pack', 1], ['superbwarfare:epic_material_pack', 1],
    ['superbwarfare:medium_armament_module', 1], ['superbwarfare:light_armament_module', 1], ['create:brass_ingot', 16],
    ['create:polished_rose_quartz', 8], ['create:precision_mechanism', 4], 
    ['create:electron_tube', 8], ['alexscaves:azure_neodymium_ingot', 8], ['alexscaves:scarlet_neodymium_ingot', 8],
    ['alexscaves:polymer_plate', 8], ['alexscaves:green_soylent', 8], ['alexscaves:radon_bottle', 8],
    ['alexscaves:fissile_core', 1], ['alexscaves:slam', 8], ['create:andesite_alloy', 64],
    ['createadditionallogistics:lazy_shaft', 64], ['createadditionallogistics:lazy_cogwheel', 64], ['createadditionallogistics:lazy_large_cogwheel', 64],
    ['alexscaves:hazmat_block', 64], ['spore:container', 2], ['spore:scanner', 2], ['spore:gas_mask', 2], 
    ['spore:pci', 2], ['spore:cdu', 1],

    ['alexscaves:cinder_brick', 64], ['alexscaves:cinder_brick', 64],
    ['createbigcannons:machine_gun_round', 64], ['createbigcannons:machine_gun_round', 64],
    ['minecraft:gunpowder', 64], ['minecraft:gunpowder', 64],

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
    ['superbwarfare:lead_block', 32], ['superbwarfare:silver_block', 32],

    ['minecraft:emerald_block', 16],
    ['mekanism:block_steel', 16], ['mekanism:block_uranium', 16],
    ['create:brass_casing', 16], ['create:brass_block', 16],
    ['immersiveengineering:storage_steel', 16], ['immersiveengineering:storage_uranium', 16], 
    ['immersiveengineering:storage_electrum', 16], ['immersiveengineering:storage_constantan', 16],
    ['immersiveengineering:coil_mv', 16], ['immersiveengineering:rs_engineering', 16], ['immersiveengineering:generator', 16],

    ['minecraft:diamond_block', 8], ['minecraft:netherite_block', 8],
    ['mekanism:block_refined_obsidian', 8], ['mekanism:block_refined_glowstone', 8], ['mekanism:steel_casing', 8],
    ['immersiveengineering:coil_hv', 8], ['immersiveengineering:heavy_engineering', 8],
    ['superbwarfare:tungsten_block', 8], ['superbwarfare:cemented_carbide_block', 8],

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

    ['superbwarfare:handgun_ammo_box', 8], ['superbwarfare:rifle_ammo_box', 8], 
    ['superbwarfare:sniper_ammo_box', 8], ['superbwarfare:shotgun_ammo_box', 8],
    ['superbwarfare:heavy_ammo', 64],

    ['superbwarfare:hand_grenade', 3], ['superbwarfare:rgo_grenade', 3], 
    ['superbwarfare:m18_smoke_grenade', 5],

    ['superbwarfare:grenade_40mm', 6], ['superbwarfare:mortar_shell', 6],
    ['superbwarfare:small_shell', 64],
    ['superbwarfare:he_5_inches', 5], ['superbwarfare:ap_5_inches', 5], 
    ['superbwarfare:cm_5_inches', 5], ['superbwarfare:gs_5_inches', 5],

    ['superbwarfare:rpg_rocket_standard', 3], ['superbwarfare:rpg_rocket_tbg', 3],
    ['superbwarfare:small_rocket', 16],
    ['superbwarfare:medium_rocket_ap', 4], ['superbwarfare:medium_rocket_he', 4], ['superbwarfare:medium_rocket_cm', 4],
    ['superbwarfare:javelin_missile', 4],
    ['superbwarfare:medium_anti_air_missile', 4], ['superbwarfare:medium_anti_ground_missile', 4],

    ['superbwarfare:claymore_mine', 3], ['superbwarfare:tm_62', 2], 
    ['superbwarfare:ptkm_1r', 2], ['superbwarfare:blu_43_mine', 4],
    ['superbwarfare:swarm_drone', 3], ['superbwarfare:medium_aerial_bomb', 2],

    ['silence_s_defense_tower:driving_core_1', 4], ['silence_s_defense_tower:driving_core_2', 2], 
    ['silence_s_defense_tower:driving_core_3', 1], ['silence_s_defense_tower:driving_core_4', 1],
    ['silence_s_defense_tower:acid_core_1', 4], ['silence_s_defense_tower:acid_core_2', 2], 
    ['silence_s_defense_tower:acid_core_3', 1],
    ['silence_s_defense_tower:nether_core_1', 4], ['silence_s_defense_tower:nether_core_2', 2], 
    ['silence_s_defense_tower:nether_core_3', 1], ['silence_s_defense_tower:nether_core_4', 1]
];

const RAID_CRASH_CARGO_TABLE = [
    ['minecraft:echo_shard', 1, 1], ['superbwarfare:dps_generator_deployer', 1, 1],   
    ['ae2:calculation_processor_press', 1, 1], ['ae2:engineering_processor_press', 1, 1], 
    ['ae2:logic_processor_press', 1, 1], ['ae2:silicon_press', 1, 1], ['ae2:name_press', 1, 1], 
    ['appflux:energy_processor_press', 1, 1], ['minecraft:netherite_upgrade_smithing_template', 1, 1], 
    ['ae2:fluix_upgrade_smithing_template', 1, 1], ['ae2:creative_energy_cell', 1, 1], 
    ['alexscaves:tree_star', 1, 1], ['kubejs:expert_token', 1, 1], ['kubejs:master_token', 1, 1], 
    ['majruszsdifficulty:enderium_upgrade_smithing_template', 1, 1], ['minecraft:heart_of_the_sea', 1, 1],       
    ['mekanism:pellet_antimatter', 1, 1], ['mekanism:pellet_plutonium', 1, 1], ['mekanism:pellet_polonium', 1, 1],  
    ['minecraft:enchanted_golden_apple', 1, 1], ['immersivepetroleum:gas_generator', 1, 1],       
    ['immersivepetroleum:auto_lubricator', 1, 1], ['superbwarfare:shortcut_pack', 1, 1],       
    ['superbwarfare:fumo_25', 1, 1], ['alexscaves:extinction_spear', 1, 1], ['alexscaves:sea_staff', 1, 1],       
    ['alexscaves:dreadbow', 1, 1], ['minecraft:beacon', 1, 1], ['alexscaves:magic_conch', 1, 1],    
    ['alexscaves:totem_of_possession', 1, 1], ['rsinfinitybooster:infinity_card', 1, 1],    
    ['superbwarfare:drone', 1, 1], ['rsinfinitybooster:dimension_card', 1, 1],         
    ['alexscaves:nuclear_bomb', 1, 1], ['create:creative_blaze_cake', 1, 1],   
    ['createbigcannons:creative_autocannon_ammo_container', 1, 1], ['torchmaster:megatorch', 1, 1],     
    ['minecraft:nether_star', 1, 1], ['immersiveengineering:railgun', 1, 1],    
    ['superbwarfare:legendary_material_pack', 1, 1], ['superbwarfare:tow_deployer', 1, 1],    
    ['superbwarfare:mortar_deployer', 1, 1], ['kubejs:undead_killall_token', 1, 1],   
    ['ae2:cell_component_256k', 1, 1],  ['ae2:cell_component_64k', 1, 1],  
    ['appflux:core_256k', 1, 1],  ['appflux:core_64k', 1, 1],  
    ['mekanism:ultimate_induction_provider', 1, 1],  ['mekanism:ultimate_induction_cell', 1, 1],  
    ['kubejs:undead_stop_token', 1, 1], ['superbwarfare:heavy_armament_module', 1, 1]            
];

const RAID_BLUEPRINT_TABLE = [
    ['superbwarfare:bocek_blueprint', 1, 1], ['superbwarfare:aurelia_sceptre_blueprint', 1, 1],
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
    ['appflux:core_4k', 1], ['refinedstorage:4k_storage_part', 1], 
    ['refinedstorage:16k_storage_part', 1], ['refinedstorage:64k_storage_part', 1],
    ['ae2:cell_component_4k', 1], ['ae2:cell_component_16k', 1],
    ['mekanism:basic_tier_installer', 4], ['mekanism:advanced_tier_installer', 2],
    ['mekanism:elite_tier_installer', 1], ['mekanism:ultimate_tier_installer', 1],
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
    ['superbwarfare:medium_armament_module', 1], ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:heavy_armament_module', 1], ['superbwarfare:shortcut_pack', 2],
    ['superbwarfare:tow_deployer', 1], ['superbwarfare:mortar_deployer', 1],
    ['superbwarfare:dps_generator_deployer', 1]
];


// ==========================================
//           2. 辅助函数
// ==========================================
function spawnAirdropSupply(level, targetX, targetZ, title, lootGenFn) {
    let x = Math.floor(targetX);
    let z = Math.floor(targetZ);
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    
    if (!level.isLoaded(new BlockPos(x, 64, z))) {
        return false;
    }

    let y = -1;
    for (let testY = level.getMaxBuildHeight(); testY > level.getMinBuildHeight(); testY--) {
        let blockId = level.getBlock(x, testY, z).id;
        if (blockId !== 'minecraft:air' && blockId !== 'minecraft:cave_air' && blockId !== 'minecraft:void_air') {
            y = testY + 1;
            break;
        }
    }
    if (y === -1) y = 64; 

    let block = level.getBlock(x, y, z);
    block.set('minecraft:barrel');
    
    let items = lootGenFn();
    block.mergeEntityData({
        Items: items,
        CustomName: `{"text":"${title}","color":"yellow"}`
    });

    level.spawnParticles('minecraft:campfire_signal_smoke', false, x + 0.5, y + 1, z + 0.5, 0, 0.2, 0, 0.1, 100);
    level.spawnParticles('minecraft:glow', false, x + 0.5, y + 2, z + 0.5, 0, 0, 0, 0.5, 40);
    level.playSound(null, x, y, z, 'minecraft:entity.lightning_bolt.thunder', 'master', 0.5, 1.0);

    return true; 
}

function getWeightedBlueprint() {
    let weightSum = 0;
    for (let b of RAID_BLUEPRINT_TABLE) weightSum += b[2];
    let rand = Math.random() * weightSum;
    for (let b of RAID_BLUEPRINT_TABLE) {
        rand -= b[2];
        if (rand <= 0) return b[0];
    }
    return RAID_BLUEPRINT_TABLE[0][0];
}

function getMixedItemsArr(basicCount, equipmentCount) {
    let arr = [];
    let used = [];
    
    for(let i = 0; i < equipmentCount; i++) {
        let entry = RAID_BONUS_EQUIPMENT_TABLE[Math.floor(Math.random() * RAID_BONUS_EQUIPMENT_TABLE.length)];
        let itemCount = 1 + Math.floor(Math.random() * (typeof entry[1] === 'number' ? entry[1] : 1));
        let slot = -1;
        for(let attempt = 0; attempt < 20; attempt++) {
            let s = Math.floor(Math.random() * 27);
            if (!used.includes(s)) { slot = s; used.push(s); break; }
        }
        if (slot !== -1) arr.push({ id: entry[0], Count: itemCount, Slot: slot });
    }

    for(let i = 0; i < basicCount; i++) {
        let entry = RAID_MISSION_LOOT_TABLE[Math.floor(Math.random() * RAID_MISSION_LOOT_TABLE.length)];
        let itemCount = 1 + Math.floor(Math.random() * (typeof entry[1] === 'number' ? entry[1] : 1));
        let slot = -1;
        for(let attempt = 0; attempt < 20; attempt++) {
            let s = Math.floor(Math.random() * 27);
            if (!used.includes(s)) { slot = s; used.push(s); break; }
        }
        if (slot !== -1) arr.push({ id: entry[0], Count: itemCount, Slot: slot });
    }
    return arr;
}

function genAceBoxItems() {
    let items = [];
    items.push({ id: 'superbwarfare:lucky_container', Count: 1, Slot: 0, tag: { BlockEntityTag: { Icon: "superbwarfare:textures/gui/vehicle/type/civilian.png", Location: "superbwarfare:mobile_vehicles", id: "superbwarfare:lucky_container" } } });
    items.push({ id: 'superbwarfare:small_container', Count: 6, Slot: 1, tag: { BlockEntityTag: { LootTable: "superbwarfare:containers/blueprints", id: "superbwarfare:small_container" } } });
    
    let usedSlots = [0, 1];
    for(let i = 0; i < 8; i++) {
        let entry = RAID_CRASH_CARGO_TABLE[Math.floor(Math.random() * RAID_CRASH_CARGO_TABLE.length)];
        let count = 1;
        if (entry.length === 3) count = Math.floor(Math.random() * (entry[2] - entry[1] + 1)) + entry[1];
        else count = 1 + Math.floor(Math.random() * entry[1]);
        
        let slot = -1;
        for(let attempt = 0; attempt < 20; attempt++) {
            let s = Math.floor(Math.random() * 27);
            if (!usedSlots.includes(s)) {
                slot = s;
                usedSlots.push(s);
                break;
            }
        }
        if (slot !== -1) {
            items.push({ id: entry[0], Count: count, Slot: slot });
        }
    }
    return items;
}

// ==== 新增：防作弊惩罚全局校验函数 ====
function checkRaidCheating(player, server) {
    let pData = player.persistentData;
    if (!pData.activeRaid) return true;

    let currentDiff = pData.difficultyLevel || 'normal';
    let initialDiff = pData.raidInitialDifficulty || 'normal';

    if (currentDiff !== initialDiff) {
        pData.activeRaid = false; // 熔断
        pData.dailyJobPaused = false; // 【新增】恢复每日任务
        player.tell(Text.darkRed("⚠ [最高警报] 侦测到战场难度等级中途发生变更！联合基地已紧急切断所有空投连接，并强制中止防御结算！"));
        player.tell(Text.darkPurple("☠ 联合基地的撤离引来了更为恐怖的存在... 一个蜂巢肿瘤在你的阵地附近生根了！"));
        server.runCommandSilent(`execute as ${player.username} at ${player.username} run undeadarmy stop`);

        let tX = pData.hasSettlement ? Math.floor(pData.settlementX) : Math.floor(player.getBlockX());
        let tY = pData.hasSettlement ? Math.floor(pData.settlementY) : Math.floor(player.getBlockY());
        let tZ = pData.hasSettlement ? Math.floor(pData.settlementZ) : Math.floor(player.getBlockZ());
        let dim = pData.hasSettlement ? (pData.settlementDim || 'minecraft:overworld') : player.getLevel().getDimension().toString();
        
        let homeLevel = server.getLevel(dim);
        if (homeLevel) {
            let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
            let spawnPos = null;
            for(let i = 0; i < 20; i++) {
                let dist = 10 + Math.random() * 20; 
                let angle = Math.random() * 2 * Math.PI;
                let sx = Math.floor(tX + Math.cos(angle) * dist);
                let sz = Math.floor(tZ + Math.sin(angle) * dist);
                if (!homeLevel.isLoaded(new BlockPos(sx, 64, sz))) continue;
                for(let sy = homeLevel.getMaxBuildHeight(); sy > homeLevel.getMinBuildHeight(); sy--) {
                    let blockId = homeLevel.getBlock(sx, sy, sz).id;
                    if (blockId !== 'minecraft:air' && blockId !== 'minecraft:cave_air' && blockId !== 'minecraft:void_air') {
                        spawnPos = {x: sx, y: sy + 1, z: sz}; break;
                    }
                }
                if (spawnPos) break;
            }
            if (!spawnPos) spawnPos = {x: tX + 10, y: Math.max(tY, 64), z: tZ + 10}; 
            
            // 刷出蜂巢肿瘤 (hive_tumor) 或替代物进行惩罚
            let tumor = homeLevel.createEntity('spore:tumor'); 
            if (!tumor) tumor = homeLevel.createEntity('spore:mound'); // 保底兜底
            if (tumor) {
                tumor.setPosition(spawnPos.x, spawnPos.y, spawnPos.z);
                tumor.spawn();
            }
        }
        return false;
    }
    return true;
}

ItemEvents.rightClicked('kubejs:undead_stop_token', event => {
    let player = event.player;
    player.persistentData.raidTokenUsed = true;
    player.persistentData.dailyJobPaused = false; // 【新增】恢复每日任务
    player.tell(Text.yellow("⚠ 已发送停战信号！后续的所有生存奖励空投已被取消。"));
    event.server.runCommandSilent(`execute as ${player.username} at ${player.username} run undeadarmy stop`);
});

// ==========================================
//           3. 核心机制
// ==========================================
EntityEvents.death(event => {
    const { entity, source } = event;

    if (!source || !source.player) return;
    
    let player = source.player;
    let server = player.server; 
    let targetType = entity.getType().toString();

    if (targetType.startsWith('spore:')) {
        let pData = player.persistentData;
        let currentTick = server.tickCount; 

        if (pData.activeRaid && pData.raidPhaseEnd && currentTick < pData.raidPhaseEnd) {
            
            // ==== 新增：击杀结算时的难度校验 ====
            if (!checkRaidCheating(player, server)) return;

            if (!pData.tokenReceived) {
                pData.raidKills = (pData.raidKills || 0) + 1;
                
                if (pData.raidKills % 15 === 0 && pData.raidKills < 45) {
                    player.tell(Text.gray(`当前凭证获取进度: ${pData.raidKills}/45`));
                }

                if (pData.raidKills >= 45) {
                    pData.tokenReceived = true; 
                    
                    let dropX = pData.hasSettlement ? Math.floor(pData.settlementX) : Math.floor(player.getBlockX());
                    let dropZ = pData.hasSettlement ? Math.floor(pData.settlementZ) : Math.floor(player.getBlockZ());
                    
                    let success = spawnAirdropSupply(player.getLevel(), dropX, dropZ, "[关键物资] 停战凭证", () => {
                        return [{ id: 'kubejs:undead_stop_token', Count: 1, Slot: 13 }];
                    });
                    
                    if (success) {
                        player.playSound('minecraft:entity.player.levelup');
                        player.tell(Text.aqua("【联合基地通讯】战果卓越！包含【停战凭证】的空投木桶已送达你的阵地！呼叫支援部队意味着停止袭击，但你也将放弃后续空投奖励！"));
                    } else {
                        player.tell(Text.red("⚠ 联合基地无法定位空投坐标，【停战凭证】已直接发送至终端！"));
                        player.give('kubejs:undead_stop_token');
                        player.playSound('minecraft:entity.player.levelup');
                    }
                }
            }
        }

        let globalCooldown = server.persistentData.globalRaidCooldown || 0;
        if (currentTick < globalCooldown) return;

        if (pData.raidCooldownUntil && currentTick < pData.raidCooldownUntil) return; 

        pData.sporeKills = (pData.sporeKills || 0) + 1;

        if (pData.sporeKills % 20 === 0 && pData.sporeKills < 500) {
            player.setStatusMessage(Text.gray(`当前真菌威胁等级: ${pData.sporeKills}/500`));
        }

        if (pData.sporeKills === 300) {
            server.tell(Text.darkRed(`⚠ ${player.username} 被真菌心智盯上了！`));
            player.tell(Text.yellow("【联合基地警告】你的定居点已被真菌标记，请做好防守准备！"));
            player.playSound('minecraft:entity.ender_dragon.growl'); 
        }

        if (pData.sporeKills >= 500) {
            pData.sporeKills = 499; 
            server.persistentData.globalRaidCooldown = currentTick + 2400; 

            let playerName = player.username;

            server.tell(Text.darkRed(`⚠ [全服警报] 警告！检测到玩家 ${playerName} 所在区域真菌攻势正在集结！`));
            server.tell(Text.gold("预计 120 秒后抵达... 全服威胁暂时锁定 120 秒！"));
            
            server.players.forEach(p => {
                p.playSound('minecraft:entity.wither.ambient');
            });

            let schedulePositionCheck = (delayTicks, timeStr) => {
                server.scheduleInTicks(delayTicks, (cb) => {
                    let targetPlayer = server.getPlayer(playerName);
                    if (targetPlayer && targetPlayer.isAlive()) {
                        let tData = targetPlayer.persistentData;
                        if (tData.hasSettlement) {
                            let currX = Math.floor(targetPlayer.getBlockX());
                            let currY = Math.floor(targetPlayer.getBlockY());
                            let currZ = Math.floor(targetPlayer.getBlockZ());
                            let sX = Math.floor(tData.settlementX);
                            let sY = Math.floor(tData.settlementY);
                            let sZ = Math.floor(tData.settlementZ);
                            
                            let dX = Math.abs(currX - sX);
                            let dY = Math.abs(currY - sY);
                            let dZ = Math.abs(currZ - sZ);
                            
                            let isValid = (dX <= 64 && dZ <= 64 && dY <= 96);
                            let statusText = isValid ? Text.green("合法 (防线已确认)") : Text.red("不合法 (警告：倒计时结束时若仍不合法，将触发定居点沦陷惩罚！)");
                            
                            targetPlayer.tell([
                                Text.aqua(`【联合基地通讯】距离袭击爆发还有 ${timeStr}！\n`), 
                                Text.yellow(`${targetPlayer.username}，真菌正在涌向你位于 X:${sX}, Y:${sY}, Z:${sZ} 的定居点。\n请确保在定居点水平 64 格、垂直 96 格范围内防守。\n`), 
                                Text.white("你当前的位置判定为："), statusText
                            ]);
                        } else {
                            targetPlayer.tell(Text.aqua(`【联合基地通讯】距离袭击爆发还有 ${timeStr}！真菌已锁定你的个人坐标，请就地建立防线！`));
                        }
                    }
                });
            };

            schedulePositionCheck(1200, "60 秒");
            schedulePositionCheck(1800, "30 秒");

            server.scheduleInTicks(2400, (callback) => {
                let targetPlayer = server.getPlayer(playerName);
                let eventSuccess = false;
                
                let clearedCount = 0;
                let hostilesToClear = [
                    'minecraft:zombie', 'minecraft:drowned', 'minecraft:skeleton', 'minecraft:spider',
                    'minecraft:cave_spider', 'minecraft:husk', 'minecraft:stray', 'minecraft:phantom',
                    'minecraft:slime', 'minecraft:guardian', 'minecraft:zombie_villager', 'minecraft:creeper',
                    'minecraft:enderman', 'minecraft:witch'
                ];
                
                server.getEntities().forEach(e => {
                    let type = e.getType().toString();
                    if ((hostilesToClear.includes(type) || type.startsWith('alexscaves:')) && !e.hasCustomName()) {
                        e.discard();
                        clearedCount++;
                    }
                });
                
                if (clearedCount > 0) {
                    server.tell(Text.yellow(`【联合基地情报】真菌生物已摧毁了附近的怪物群落，${clearedCount} 个游荡的怪物被消灭，并在未来的很长时间内无法恢复到原来的数量水平。`));
                }

                if (targetPlayer && targetPlayer.isAlive()) {
                    eventSuccess = true; 
                    
                    let targetData = targetPlayer.persistentData;
                    let level = targetPlayer.getLevel();
                    
                    let pX = Math.floor(targetPlayer.getBlockX());
                    let pY = Math.floor(targetPlayer.getBlockY());
                    let pZ = Math.floor(targetPlayer.getBlockZ());
                    
                    let isAwayFromHome = false;
                    if (targetData.hasSettlement) {
                        let distX = Math.abs(pX - Math.floor(targetData.settlementX));
                        let distY = Math.abs(pY - Math.floor(targetData.settlementY));
                        let distZ = Math.abs(pZ - Math.floor(targetData.settlementZ));
                        if (distX > 64 || distZ > 64 || distY > 96) isAwayFromHome = true;
                    }

                    if (isAwayFromHome) {
                        server.tell(Text.darkRed(`⚠ [全服播报] ${playerName} 的定居点无人值守，真菌长驱直入！`));
                        
                        let cx = Math.floor(targetData.settlementX);
                        let cz = Math.floor(targetData.settlementZ);
                        let targetDim = targetData.settlementDim || 'minecraft:overworld';
                        let homeLevel = server.getLevel(targetDim);
                        
                        if (homeLevel) {
                            let diff = targetData.difficultyLevel || 'normal';
                            let entitiesToSpawn = [];
                            if (diff === 'master') entitiesToSpawn.push('spore:proto', 'spore:howitzer'); 
                            else if (diff === 'expert') entitiesToSpawn.push('spore:proto'); 
                            else entitiesToSpawn.push('spore:mound', 'spore:mound', 'spore:mound', 'spore:mound'); 
                            
                            let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
                            entitiesToSpawn.forEach(mobType => {
                                let spawnPos = null;
                                for(let i = 0; i < 20; i++) {
                                    let dist = 64 + Math.random() * (112 - 64);
                                    let angle = Math.random() * 2 * Math.PI;
                                    let sx = Math.floor(cx + Math.cos(angle) * dist);
                                    let sz = Math.floor(cz + Math.sin(angle) * dist);
                                    if (!homeLevel.isLoaded(new BlockPos(sx, 64, sz))) continue;
                                    for(let sy = homeLevel.getMaxBuildHeight(); sy > homeLevel.getMinBuildHeight(); sy--) {
                                        let blockId = homeLevel.getBlock(sx, sy, sz).id;
                                        if (blockId !== 'minecraft:air' && blockId !== 'minecraft:cave_air' && blockId !== 'minecraft:void_air') {
                                            spawnPos = {x: sx, y: sy + 1, z: sz}; break;
                                        }
                                    }
                                    if (spawnPos) break;
                                }
                                if (spawnPos) {
                                    let mob = homeLevel.createEntity(mobType);
                                    if (mob) { mob.setPosition(spawnPos.x, spawnPos.y, spawnPos.z); mob.spawn(); }
                                }
                            });
                        }
                    } 
                    else {
                        let directions = ['east', 'west', 'north', 'south'];
                        directions.sort(() => Math.random() - 0.5); 

                        let success = false;
                        let successDir = "";

                        for (let dir of directions) {
                            let result = server.runCommandSilent(`execute as ${playerName} at ${playerName} run undeadarmy start ${dir}`);
                            if (result == 1) { success = true; successDir = dir; break; }
                        }

                        server.tell(Text.red(`⚠ [全服播报] 本次袭击使用的是 ${playerName} 的难度等级，位置为 X:${pX}, Y:${pY}, Z:${pZ}。`));

                        if (success) {
                            targetPlayer.tell(Text.red(`⚔ 侦测到真菌大军从 [${successDir}]方向袭来！`));
                        } else {
                            targetPlayer.tell(Text.yellow("⚠ 常规部队无法进入该地形..."));
                            targetPlayer.tell(Text.darkRed("⚠ 警告：侦测到高空生物质反应！真菌正在进行特种空投！"));
                            let diffStr = targetData.difficultyLevel || 'normal';
                            let fallbackEntities = [];
                            if (diffStr === 'master') fallbackEntities.push('spore:proto', 'spore:hindenburg', 'spore:hindenburg', 'spore:hindenburg', 'spore:hindenburg', 'spore:howitzer', 'spore:howitzer');
                            else if (diffStr === 'expert') fallbackEntities.push('spore:proto', 'spore:hindenburg', 'spore:hindenburg');
                            else fallbackEntities.push('spore:mound', 'spore:mound', 'spore:mound', 'spore:mound');
                            
                            fallbackEntities.forEach(mobType => {
                                let dist = 15 + Math.random() * 20; let angle = Math.random() * 2 * Math.PI;
                                let dx = Math.cos(angle) * dist; let dz = Math.sin(angle) * dist;
                                let spawnY = mobType === 'spore:hindenburg' ? pY + 15 : pY;
                                let mob = level.createEntity(mobType);
                                if (mob) { mob.setPosition(pX + dx, spawnY, pZ + dz); mob.spawn(); }
                            });
                        }

                        targetPlayer.persistentData.raidTokenUsed = false; 
                        targetPlayer.persistentData.activeRaid = true;
                        targetPlayer.persistentData.dailyJobPaused = true; // 【新增】暂停该玩家每日任务
                        targetPlayer.persistentData.raidKills = 0;
                        targetPlayer.persistentData.tokenReceived = false;
                        
                        // ==== 新增：记录开始袭击时的难度 ====
                        targetPlayer.persistentData.raidInitialDifficulty = targetData.difficultyLevel || 'normal'; 
                        
                        let currentRaidTick = server.tickCount;
                        targetPlayer.persistentData.raidPhaseEnd = currentRaidTick + 144000; 

                        let dropTargetX = targetData.hasSettlement ? Math.floor(targetData.settlementX) : pX;
                        let dropTargetZ = targetData.hasSettlement ? Math.floor(targetData.settlementZ) : pZ;
                        
                        let playerDiffText = targetData.difficultyLevel || 'normal';
                        let diffNum = playerDiffText === 'master' ? 3 : (playerDiffText === 'expert' ? 2 : 1);

                        // === 开场全局提示更新 ===
                        targetPlayer.tell(Text.aqua("【联合基地通讯】基地会根据您的难度实时提供支援。所有指挥官将在 5 分钟获得基础补给，10 分钟获得停战凭证。"));
                        targetPlayer.tell(Text.yellow("【联合基地通讯】专家及以上难度：12、15、17、20 分钟将连续投送包含【绝密蓝图】、【成套军工机械】与【王牌核心】的豪华物资！此后每 10 分钟循环投送混合军工补给！"));
                        targetPlayer.tell(Text.lightPurple("【联合基地通讯】大师难度专属：若防线坚守至 60、90、120 分钟，将额外获得史诗级【里程碑王牌奖励】！击杀45名敌人或坚守10分钟可呼叫停战。"));

                        let scheduleAlert = (ticks, msg, reqDiff) => {
                            server.scheduleInTicks(ticks, (cb) => {
                                let p = server.getPlayer(playerName);
                                if (p && p.isAlive() && p.persistentData.activeRaid) {
                                    if (!checkRaidCheating(p, server)) return;
                                    if (p.persistentData.raidTokenUsed !== true && diffNum >= reqDiff) {
                                        p.tell(Text.gold(msg));
                                    }
                                }
                            });
                        };

                        // === 预警小助手更新 ===
                        scheduleAlert(3600, "⏳ 【联合基地通讯】距离第 5 分钟的【一级基础补给】还有 2 分钟，请务必保护好定居点！", 1);
                        scheduleAlert(10800, "⏳ 【联合基地通讯】专家级增援接近中！距离第 12 分钟的【绝密蓝图箱】仅剩 3 分钟！", 2);
                        scheduleAlert(15600, "⏳ 【联合基地通讯】高价值目标进入轨道！距离 15 分钟的【战备机器】与 17 分钟的【王牌核心】空投即将到来，顶住压力！", 2);
                        scheduleAlert(33600, "⏳ 【联合基地通讯】即将进入持久战阶段！距离 30 分钟的【战区混合军工补给】还有 2 分钟！此后每 10 分钟都将有一轮空投！", 2);
                        scheduleAlert(69600, "⏳ 【联合基地通讯】令人敬畏的坚持... 距离 60 分钟的【大师里程碑王牌箱】仅剩 2 分钟！", 3);
                        scheduleAlert(105600, "⏳ 【联合基地通讯】难以置信的防线... 距离 90 分钟的【大师里程碑王牌箱】仅剩 2 分钟！", 3);
                        scheduleAlert(141600, "⏳ 【联合基地通讯】真菌大军即将枯竭！距离最终的 120 分钟【大师里程碑王牌箱】仅剩 2 分钟！", 3);

                        // 【5 分钟】一级战斗补给
                        server.scheduleInTicks(6000, (cb) => {
                            let p = server.getPlayer(playerName);
                            if (p && p.isAlive() && p.persistentData.activeRaid) {
                                if (!checkRaidCheating(p, server)) return;
                                if (p.persistentData.raidTokenUsed !== true && diffNum >= 1) {
                                    let success = spawnAirdropSupply(p.getLevel(), dropTargetX, dropTargetZ, "[支援] 一级战斗补给", () => getMixedItemsArr(15, 0));
                                    if (success) p.tell(Text.green("✔ [补给送达] 坚守 5 分钟！包含基础材料的【一级战斗物资补给】已空投！"));
                                }
                            }
                        });

                        // 【10 分钟】保底停战凭证
                        server.scheduleInTicks(12000, (cb) => {
                            let p = server.getPlayer(playerName);
                            if (p && p.isAlive() && p.persistentData.activeRaid) {
                                if (!checkRaidCheating(p, server)) return;
                                if (!p.persistentData.tokenReceived) {
                                    p.persistentData.tokenReceived = true;
                                    let success = spawnAirdropSupply(p.getLevel(), dropTargetX, dropTargetZ, "[关键物资] 停战凭证", () => [{ id: 'kubejs:undead_stop_token', Count: 1, Slot: 13 }]);
                                    if (success) {
                                        p.playSound('minecraft:entity.player.levelup');
                                        p.tell(Text.aqua("【联合基地通讯】增援就绪！包含【停战凭证】的空投已送达，使用将放弃后续所有奖励！"));
                                    } else {
                                        p.give('kubejs:undead_stop_token');
                                        p.playSound('minecraft:entity.player.levelup');
                                    }
                                }
                            }
                        });

                        // 【12 分钟】绝密蓝图
                        server.scheduleInTicks(14400, (cb) => {
                            let p = server.getPlayer(playerName);
                            if (p && p.isAlive() && p.persistentData.activeRaid) {
                                if (!checkRaidCheating(p, server)) return;
                                if (p.persistentData.raidTokenUsed !== true && diffNum >= 2) {
                                    let success = spawnAirdropSupply(p.getLevel(), dropTargetX, dropTargetZ, "[军工] 绝密蓝图补给", () => {
                                        let arr = [];
                                        let used = [];
                                        while (used.length < 3) {
                                            let s = Math.floor(Math.random() * 27);
                                            if (!used.includes(s)) {
                                                arr.push({ id: getWeightedBlueprint(), Count: 1, Slot: s });
                                                used.push(s);
                                            }
                                        }
                                        return arr;
                                    });
                                    if (success) p.tell(Text.green("✔ [补给送达] 坚守 12 分钟！包含 3 张随机武器的【绝密蓝图补给】已空投！"));
                                }
                            }
                        });

                        // 【15 分钟】二级战备物资补给
                        server.scheduleInTicks(18000, (cb) => {
                            let p = server.getPlayer(playerName);
                            if (p && p.isAlive() && p.persistentData.activeRaid) {
                                if (!checkRaidCheating(p, server)) return;
                                if (p.persistentData.raidTokenUsed !== true && diffNum >= 2) {
                                    let success = spawnAirdropSupply(p.getLevel(), dropTargetX, dropTargetZ, "[战备] 二级装备与物资", () => getMixedItemsArr(20, 7));
                                    if (success) p.tell(Text.green("✔ [补给送达] 坚守 15 分钟！混有高科技发电设备与机器的【二级战备物资】已部署！"));
                                }
                            }
                        });

                        // 【17 分钟】王牌补给箱
                        server.scheduleInTicks(20400, (cb) => {
                            let p = server.getPlayer(playerName);
                            if (p && p.isAlive() && p.persistentData.activeRaid) {
                                if (!checkRaidCheating(p, server)) return;
                                if (p.persistentData.raidTokenUsed !== true && diffNum >= 2) {
                                    let success = spawnAirdropSupply(p.getLevel(), dropTargetX, dropTargetZ, "[王牌] 截获核心物资", () => genAceBoxItems());
                                    if (success) p.tell(Text.gold("★ [王牌送达] 坚守 17 分钟！高阶【王牌补给】空投成功，查收创造级与极品核心部件！"));
                                }
                            }
                        });

                        // 【20 分钟】后勤战备补给
                        server.scheduleInTicks(24000, (cb) => {
                            let p = server.getPlayer(playerName);
                            if (p && p.isAlive() && p.persistentData.activeRaid) {
                                if (!checkRaidCheating(p, server)) return;
                                if (p.persistentData.raidTokenUsed !== true && diffNum >= 2) {
                                    let success = spawnAirdropSupply(p.getLevel(), dropTargetX, dropTargetZ, "[后勤] 联合防线战备箱", () => getMixedItemsArr(20, 7));
                                    if (success) p.tell(Text.green("✔ [补给送达] 坚守 20 分钟！丰厚的【联合防线战备箱】已空投！(包含机器与材料)"));
                                }
                            }
                        });

                        // 【30 分钟 ~ 120 分钟循环阵列】
                        for (let min = 30; min <= 120; min += 10) {
                            let ticksToWait = min * 1200;
                            
                            server.scheduleInTicks(ticksToWait, (cb) => {
                                let p = server.getPlayer(playerName);
                                if (p && p.isAlive() && p.persistentData.activeRaid) {
                                    if (!checkRaidCheating(p, server)) return;
                                    if (p.persistentData.raidTokenUsed !== true && diffNum >= 2) {
                                        let success = spawnAirdropSupply(p.getLevel(), dropTargetX, dropTargetZ, "[战区] 混合军工补给", () => {
                                            let arr = [];
                                            let used = [];
                                            
                                            let bpSlot = Math.floor(Math.random() * 27);
                                            arr.push({ id: getWeightedBlueprint(), Count: 1, Slot: bpSlot });
                                            used.push(bpSlot);
                                            
                                            for(let i = 0; i < 6; i++) {
                                                let entry = RAID_BONUS_EQUIPMENT_TABLE[Math.floor(Math.random() * RAID_BONUS_EQUIPMENT_TABLE.length)];
                                                let itemCount = 1 + Math.floor(Math.random() * (typeof entry[1] === 'number' ? entry[1] : 1));
                                                let slot = -1;
                                                for(let attempt = 0; attempt < 20; attempt++) {
                                                    let s = Math.floor(Math.random() * 27);
                                                    if (!used.includes(s)) { slot = s; used.push(s); break; }
                                                }
                                                if (slot !== -1) arr.push({ id: entry[0], Count: itemCount, Slot: slot });
                                            }

                                            for(let i = 0; i < 20; i++) {
                                                let entry = RAID_MISSION_LOOT_TABLE[Math.floor(Math.random() * RAID_MISSION_LOOT_TABLE.length)];
                                                let itemCount = 1 + Math.floor(Math.random() * (typeof entry[1] === 'number' ? entry[1] : 1));
                                                let slot = -1;
                                                for(let attempt = 0; attempt < 20; attempt++) {
                                                    let s = Math.floor(Math.random() * 27);
                                                    if (!used.includes(s)) { slot = s; used.push(s); break; }
                                                }
                                                if (slot !== -1) arr.push({ id: entry[0], Count: itemCount, Slot: slot });
                                            }
                                            return arr;
                                        });
                                        if (success) p.tell(Text.green(`✔ [补给送达] 成功防守 ${min} 分钟！包含蓝图、机器与海量材料的【战区混合军工补给】已空投！`));
                                    }
                                }
                            });

                            if (min === 60 || min === 90 || min === 120) {
                                server.scheduleInTicks(ticksToWait + 20, (cb) => {
                                    let p = server.getPlayer(playerName);
                                    if (p && p.isAlive() && p.persistentData.activeRaid) {
                                        if (!checkRaidCheating(p, server)) return;
                                        if (p.persistentData.raidTokenUsed !== true && diffNum >= 3) {
                                            let success = spawnAirdropSupply(p.getLevel(), dropTargetX, dropTargetZ, "[终极] 大师里程碑奖励", () => genAceBoxItems());
                                            if (success) p.tell(Text.gold(`🌟 [最高殊荣] 惊人的毅力！！防线坚守了 ${min} 分钟，联合基地投下了【大师里程碑王牌奖励】！！！`));
                                        }
                                    }
                                });
                            }
                        }
                    }
                } 

                if (eventSuccess) {
                    let endTick = server.tickCount;
                    server.persistentData.globalRaidCooldown = endTick + 72000; 
                    
                    server.players.forEach(p => {
                        p.persistentData.sporeKills = 0; 
                        p.persistentData.raidCooldownUntil = endTick + 72000;
                        p.persistentData.dailyJobPaused = false; // 【新增】恢复每日任务
                    });
                    server.tell(Text.green("✔ [系统播报] 威胁已降临，全服威胁计数器已清零并进入 60 分钟休眠期。"));
                } else {
                    server.tell(Text.darkPurple(`⚠ [系统播报] ${playerName} 似乎逃过了他命定的审判，但真菌大军依然在世界中游荡。`));
                }
            });
        }
    }
});

ServerEvents.tick(event => {
    let tick = event.server.tickCount;
    if (tick % 3600 === 0) {
        event.server.players.forEach(player => {
            let pData = player.persistentData;
            if (pData.sporeKills > 300) {
                let diff = pData.difficultyLevel || 'normal';
                let triggerChance = (diff === 'master') ? 0.80 : (diff === 'expert' ? 0.40 : 0.20);

                if (Math.random() < triggerChance) {
                    let cx = pData.hasSettlement ? Math.floor(pData.settlementX) : Math.floor(player.getX());
                    let cy = pData.hasSettlement ? Math.floor(pData.settlementY) : Math.floor(player.getY());
                    let cz = pData.hasSettlement ? Math.floor(pData.settlementZ) : Math.floor(player.getZ());
                    let targetDim = pData.hasSettlement ? (pData.settlementDim || 'minecraft:overworld') : player.getLevel().getDimension().toString();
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

                        if (!level.isLoaded(new BlockPos(x, 64, z))) continue;

                        let minY = cy + 96;
                        if (minY >= maxBuildHeight) minY = maxBuildHeight - 2; 
                        let y = Math.floor(minY + Math.random() * Math.max(1, maxBuildHeight - minY));

                        let blockId = level.getBlock(x, y, z).id;
                        if (blockId === 'minecraft:air' || blockId === 'minecraft:cave_air' || blockId === 'minecraft:void_air') {
                            spawnPos = { x: x, y: y, z: z }; 
                            break;
                        }
                    }

                    let spawnCount = (diff === 'master') ? 12 : (diff === 'expert' ? 4 : 1);
                    let spawned = 0;

                    if (spawnPos) {
                        for (let j = 0; j < spawnCount; j++) {
                            let busser = level.createEntity('spore:busser');
                            if (busser) { 
                                busser.setPosition(spawnPos.x + (Math.random() * 2 - 1), spawnPos.y, spawnPos.z + (Math.random() * 2 - 1)); 
                                busser.spawn(); 
                                spawned++;
                            }
                        }
                    }

                    if (spawned > 0) {
                        player.tell(Text.darkRed(`⚠ [高危警报] 你的高威胁度引来了真菌高空巡逻部队！`));
                    }
                    
                    let failedToSpawn = spawnCount - spawned;
                    if (failedToSpawn > 0) {
                        pData.sporeKills += failedToSpawn;
                        if(spawned === 0) player.tell(Text.darkRed(`⚠ [高危警报] 你的高威胁度引来了真菌高空巡逻部队！`));
                        player.tell(Text.yellow(`⚠ [基地支援] 区域无人值守，联合基地支援已部署，敌对生物已清除！(威胁度 +${failedToSpawn})`));
                    }
                }
            }
        });
    }
});

ServerEvents.commandRegistry(event => {
    const { commands: Commands, arguments: Arguments } = event;
    event.register(
        Commands.literal('testspore')
            .requires(src => src.hasPermission(2)) 
            .executes(ctx => {
                let player = ctx.source.player;
                if (!player) return 0;
                player.persistentData.sporeKills = 499;
                player.server.persistentData.globalRaidCooldown = 0;
                player.persistentData.raidCooldownUntil = 0;
                player.tell(Text.green('✔ 已将威胁度设置为 499，并清除冷却。'));
                return 1;
            })
    );
});

ItemEvents.rightClicked('kubejs:fungal_battle_standard', event => {
    let player = event.player;
    let server = event.server;
    let currentTick = server.tickCount;
    let globalCooldown = server.persistentData.globalRaidCooldown || 0;

    if (currentTick < globalCooldown) {
        player.tell(Text.red("⚠ 联合基地警告：当前区域正处于袭击交战或战后压制期，军旗无法产生共鸣！"));
        return; 
    }

    if (!player.isCreative()) {
        event.item.count--;
    }

    player.persistentData.sporeKills = 499;
    server.persistentData.globalRaidCooldown = 0;
    player.persistentData.raidCooldownUntil = 0;

    player.tell(Text.darkRed("☠ 你将军旗刺入大地，泥土下翻涌而出的是浓烈的真菌气息..."));
    player.tell(Text.yellow("⚠ 联合基地警告：威胁度已强制设为499，击杀任意真菌生物即可开启袭击！"));
    player.playSound('minecraft:entity.wither.ambient');
});

PlayerEvents.loggedOut(event => {
    let player = event.player;
    let server = event.server;
    let pData = player.persistentData;
    let currentTick = server.tickCount;

    if (pData.activeRaid && pData.raidPhaseEnd && currentTick < pData.raidPhaseEnd) {
        pData.activeRaid = false;
        pData.dailyJobPaused = false; // 【新增】恢复每日任务
        pData.raidCooldownUntil = 0;
        server.persistentData.globalRaidCooldown = 0;
        server.tell(Text.darkRed(`⚠ [系统播报] 指挥官 ${player.username} 的心智链接已断开，联合基地已中止本次防御行动的全部支援！真菌大军正在撤离！`));
        server.runCommandSilent(`execute as ${player.username} at ${player.username} run undeadarmy stop`);
    }
});