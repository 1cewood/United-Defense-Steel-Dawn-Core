// priority: 5
// 文件名: server_scripts/integrated_tech_and_recipes.js
// 描述: 统合了 Alex's Caves 深度工业化整合、全系科技线加工流程以及防御塔核心升级配方

ServerEvents.recipes(event => {

    // ==============================================================================
    // [模块一] 深度 AC 整合 (原 advanced_ac_integration.js)
    // 涵盖塑料、RS电路、通量粉、深海合金、核废料回收及 Mek/IE/Create 互通
    // ==============================================================================
    {
        // 简化 Mekanism 灌注函数调用 (改为 let 修复热重载报错)
        let infusion = event.recipes.mekanism.metallurgic_infusing;

        // 1. 工业塑料互通
        event.recipes.create.pressing('immersiveengineering:plate_duroplast', 'alexscaves:polymer_plate').id('kubejs:pressing/ac_polymer_to_ie_duroplast');
        event.recipes.create.pressing('alexscaves:polymer_plate', 'immersiveengineering:plate_duroplast').id('kubejs:pressing/ie_duroplast_to_ac_polymer');

        // 2. RS 处理器替代方案
        event.shaped('4x refinedstorage:advanced_processor', [' B ', 'RHR', ' S '], { B: 'refinedstorage:processor_binding', R: 'minecraft:redstone', H: 'alexscaves:holocoder', S: 'refinedstorage:silicon' }).id('kubejs:crafting/holocoder_to_advanced_processor');
        event.shaped('4x refinedstorage:improved_processor', [' B ', 'RTR', ' S '], { B: 'refinedstorage:processor_binding', R: 'minecraft:redstone', T: 'alexscaves:telecore', S: 'refinedstorage:silicon' }).id('kubejs:crafting/telecore_to_improved_processor');

        // 3. 通量粉尘提取 (赤钕)
        event.recipes.create.milling([Item.of('fluxnetworks:flux_dust').withChance(0.5), Item.of('minecraft:redstone').withChance(0.8), Item.of('alexscaves:scarlet_neodymium_ingot').withChance(0.8)], 'alexscaves:scarlet_neodymium_ingot').id('kubejs:milling/scarlet_neo_to_flux');

        // 4. 深海合金工艺
        event.recipes.create.mixing('2x refinedstorage:quartz_enriched_iron', ['minecraft:iron_ingot', 'alexscaves:abyssmarine', 'minecraft:quartz']).heated().id('kubejs:mixing/abyssmarine_to_enriched_iron');
        event.recipes.create.mixing('refinedstorage:quartz_enriched_iron', ['minecraft:iron_ingot', '2x alexscaves:abyssmarine']).heated().id('kubejs:mixing/pure_abyssmarine_to_enriched_iron');

        // 5. 毒化废料回收
        event.recipes.create.splashing([Item.of('immersiveengineering:nugget_uranium').withChance(0.15), Item.of('minecraft:slime_ball').withChance(0.05), Item.of('alexscaves:toxic_paste').withChance(0.5)], 'alexscaves:toxic_paste').id('kubejs:splashing/toxic_paste_to_uranium');

        // 6. 生物燃料转化
        event.recipes.create.mixing('createaddition:biomass', ['alexscaves:guano', '2x minecraft:sugar', Fluid.of('minecraft:water', 1000)]).id('kubejs:mixing/guano_to_biomass');
        event.recipes.create.crushing([Item.of('createbigcannons:gunpowder_pinch'), Item.of('minecraft:bone_meal').withChance(0.5)], 'alexscaves:coprolith').id('kubejs:crushing/coprolith_to_nitropowder');

        // 7. 跨模组机器灌注联动 (Mekanism)
        infusion('create:polished_rose_quartz', 'minecraft:quartz_block', '80x mekanism:redstone').id('kubejs:infusing/create_polished_rose_quartz_direct');
        infusion('immersiveengineering:treated_wood_horizontal', '#minecraft:planks', '20x mekanism:bio').id('kubejs:infusing/ie_treated_wood');
        infusion('immersiveengineering:plate_duroplast', 'mekanism:hdpe_sheet', '20x mekanism:carbon').id('kubejs:infusing/ie_plate_duroplast');
        infusion('immersiveengineering:cokebrick', 'minecraft:brick', '40x mekanism:carbon').id('kubejs:infusing/ie_cokebrick');
        infusion('immersiveengineering:blastbrick', 'minecraft:brick', '40x mekanism:redstone').id('kubejs:infusing/ie_blastbrick');
        infusion('immersiveengineering:blastbrick_reinforced', 'immersiveengineering:blastbrick', '80x mekanism:refined_obsidian').id('kubejs:infusing/ie_reinforced_blastbrick');
        infusion('fluxnetworks:flux_core', 'alexscaves:scarlet_neodymium_ingot', '80x mekanism:redstone').id('kubejs:infusing/flux_core_from_neodymium');
        infusion('mekanism:teleportation_core', 'alexscaves:gazing_pearl', '40x mekanism:diamond').id('kubejs:infusing/teleportation_core_from_gazing_pearl');
        infusion('refinedstorage:processor_binding', 'alexscaves:polymer_plate', '20x mekanism:bio').id('kubejs:infusing/rs_binding_from_polymer');
        infusion('minecraft:mossy_cobblestone', 'minecraft:cobblestone', '10x mekanism:fungi').id('kubejs:infusing/mossy_cobblestone');
        infusion('minecraft:grass_block', 'minecraft:dirt', '20x mekanism:bio').id('kubejs:infusing/grass_block');
        infusion('minecraft:golden_carrot', 'minecraft:carrot', '10x mekanism:gold').id('kubejs:infusing/golden_carrot_cheap');
        infusion('minecraft:golden_apple', 'minecraft:apple', '40x mekanism:gold').id('kubejs:infusing/golden_apple_cheap');
        infusion('minecraft:leather', 'minecraft:rotten_flesh', '10x mekanism:bio').id('kubejs:infusing/leather_from_flesh');
        infusion('create:tree_fertilizer', '#minecraft:saplings', '10x mekanism:redstone').id('kubejs:infusing/sapling_to_fertilizer');
        infusion('minecraft:shroomlight', 'minecraft:pumpkin', '10x mekanism:fungi').id('kubejs:infusing/pumpkin_to_shroomlight');

        // 8. 黑曜石与岩浆块处理
        event.recipes.mekanism.enriching('minecraft:obsidian', 'minecraft:magma_block').id('kubejs:enriching/magma_to_obsidian');
        event.recipes.create.mixing('minecraft:obsidian', ['minecraft:cobblestone', Fluid.of('minecraft:lava', 100)]).superheated().id('kubejs:mixing/efficient_obsidian');
        event.recipes.mekanism.metallurgic_infusing('minecraft:obsidian', 'minecraft:basalt', '10x mekanism:refined_obsidian').id('kubejs:infusing/basalt_to_obsidian');

        // 9. 军旗保底转换
        event.shapeless('kubejs:fungal_battle_standard', ['majruszsdifficulty:undead_battle_standard']).id('kubejs:shapeless/undead_to_fungal_standard');

        // 10. 烈焰棒工业化量产
        event.recipes.create.mixing('minecraft:blaze_rod', ['#forge:rods/steel', '2x alexscaves:sulfur_dust']).heated().id('kubejs:create/mixing/steel_to_blaze_rod');
        event.custom({ type: 'immersiveengineering:arc_furnace', results: [{ item: 'minecraft:blaze_rod' }], input: { tag: 'forge:rods/iron' }, additives: [{ base_ingredient: { item: 'alexscaves:radrock' }, count: 2 }], slag: { item: 'immersiveengineering:slag' }, time: 200, energy: 51200 }).id('kubejs:ie/arc_furnace/iron_to_blaze_rod');
        event.recipes.mekanism.combining('minecraft:blaze_rod', '#forge:rods/steel', '4x alexscaves:sulfur_dust').id('kubejs:mekanism/combining/steel_to_blaze_rod');

        // 11. 回响碎片合成路线
        event.recipes.create.mixing('minecraft:echo_shard', ['minecraft:amethyst_shard', '2x alexscaves:pure_darkness']).superheated().id('kubejs:create/mixing/amethyst_to_echo_shard');
        event.recipes.mekanism.combining('minecraft:echo_shard', 'minecraft:amethyst_shard', '2x alexscaves:pure_darkness').id('kubejs:mekanism/combining/amethyst_to_echo_shard');
        event.custom({ type: 'immersiveengineering:arc_furnace', results: [{ item: 'minecraft:echo_shard', count: 4 }], input: { item: 'alexscaves:pure_darkness' }, additives: [{ base_ingredient: { item: 'minecraft:amethyst_shard' }, count: 4 }, { base_ingredient: { item: 'alexscaves:occult_gem' }, count: 1 }], time: 400, energy: 102400 }).id('kubejs:ie/arc_furnace/occult_gem_to_echo_shards');
    }

    // ==============================================================================
    // [模块二] Alex's Caves 科技与生物质提取 (原 alex_tech.js)
    // 涵盖各种洞穴的生物提取、合金重塑、海雪培育及恐龙蛋人工孵化
    // ==============================================================================
    {
        // 改为 let
        let ID = {
            galena: 'alexscaves:galena', swarf: 'alexscaves:metal_swarf', scrap: 'alexscaves:scrap_metal', rusty_scrap: 'alexscaves:rusty_scrap_metal',
            iron_nugget: 'minecraft:iron_nugget', copper_nugget: 'create:copper_nugget', zinc_nugget: 'create:zinc_nugget', gold_nugget: 'minecraft:gold_nugget',
            lead_nugget: 'mekanism:nugget_lead', tin_nugget: 'mekanism:nugget_tin', osmium_nugget: 'mekanism:nugget_osmium'
        };

        // 1. 基础生物质提取 (海带、腐肉、生肉榨汁)
        event.recipes.create.crushing([Item.of('mekanism:bio_fuel', 9), Item.of('mekanism:bio_fuel', 3).withChance(0.5)], 'minecraft:dried_kelp_block').id('kubejs:create/crushing/kelp_block_to_bio_fuel');
        event.recipes.create.mixing('24x mekanism:bio_fuel', ['#minecraft:leaves', Fluid.of('mekanism:nutritional_paste', 500)]).heated().id('kubejs:create/mixing/organic_stew_to_bio_fuel');
        event.custom({ type: 'immersiveengineering:squeezer', result: { base_ingredient: { item: 'mekanism:bio_fuel' }, count: 6 }, input: { tag: '#alexscaves:raw_meats' }, energy: 6400 }).id('kubejs:ie/squeezer/raw_meat_to_bio_fuel');
        event.custom({ type: 'immersiveengineering:squeezer', result: { base_ingredient: { item: 'mekanism:bio_fuel' }, count: 3 }, input: { item: 'minecraft:rotten_flesh' }, energy: 4800 }).id('kubejs:ie/squeezer/rotten_flesh_to_bio_fuel');
        event.custom({ type: 'immersiveengineering:squeezer', result: { base_ingredient: { item: 'mekanism:bio_fuel' }, count: 6 }, input: { item: 'minecraft:poisonous_potato' }, energy: 6400 }).id('kubejs:ie/squeezer/poisonous_potato_to_bio_fuel');

        // 2. 远古肥料液化成原油
        event.recipes.create.mixing(Fluid.of('immersivepetroleum:crudeoil', 250), ['alexscaves:fertilizer', '#minecraft:coals', Fluid.of('minecraft:water', 1000)]).superheated().id('kubejs:create/mixing/fertilizer_to_crudeoil');
        event.custom({ type: 'immersiveengineering:squeezer', fluid: { fluid: 'immersivepetroleum:crudeoil', amount: 25 }, input: { item: 'alexscaves:fertilizer' }, result: { base_ingredient: { item: 'immersiveengineering:slag' }, count: 1 }, energy: 12800 }).id('kubejs:ie/squeezer/fertilizer_to_crudeoil');
        event.custom({ type: 'immersiveengineering:mixer', inputs: [{ item: 'alexscaves:fertilizer', count: 1 }, { item: '#minecraft:coals' }], result: { fluid: 'immersivepetroleum:crudeoil', amount: 200 }, fluid: { tag: 'minecraft:water', amount: 1000 }, energy: 16000 }).id('kubejs:ie/mixer/fertilizer_to_crudeoil');

        // 3. 放射性物质处理
        event.custom({ type: 'mekanism:oxidizing', input: { ingredient: { item: 'alexscaves:charred_remnant' } }, output: { gas: 'mekanism:nuclear_waste', amount: 500 } }).id('kubejs:mekanism/oxidizing/charred_remnant_to_nuclear_waste');
        event.blasting('alexscaves:charred_remnant', 'alexscaves:fissile_core').xp(5.0).id('kubejs:blasting/fissile_core_to_charred_remnant');
        event.custom({ type: "mekanism:reaction", itemInput: { ingredient: { item: "alexscaves:fissile_core" } }, fluidInput: { amount: 1000, fluid: "minecraft:water" }, gasInput: { amount: 100, gas: "mekanism:oxygen" }, itemOutput: { item: "alexscaves:charred_remnant" }, gasOutput: { amount: 250, gas: "mekanism:nuclear_waste" }, duration: 300, energyRequired: 2048 }).id('kubejs:mekanism/prc/fissile_core_quenching');

        // 4. 磁场洞穴 (钕合金逻辑修正与机器转化)
        event.remove({ output: 'alexscaves:azure_neodymium_ingot' });
        event.remove({ output: 'alexscaves:scarlet_neodymium_ingot' });
        
        event.recipes.create.splashing([Item.of('superbwarfare:galena').withChance(0.2)], 'alexscaves:galena').id('kubejs:splashing/galena');
        event.recipes.create.crushing(Item.of(ID.swarf, 2), ID.galena).id('kubejs:crushing/alexscaves_galena_to_swarf');
        event.recipes.create.splashing([Item.of(ID.copper_nugget), Item.of(ID.iron_nugget).withChance(0.6), Item.of(ID.zinc_nugget).withChance(0.2)], ID.swarf).id('kubejs:splashing/alexscaves_swarf_washing');
        event.recipes.create.mixing([Item.of(ID.lead_nugget).withChance(0.8), Item.of(ID.tin_nugget).withChance(0.6), Fluid.of('minecraft:water', 10)], [ID.scrap, Fluid.of('alexscaves:acid', 10)]).heated().id('kubejs:mixing/scrap_metal_separation');
        event.recipes.create.mixing([Item.of(ID.osmium_nugget).withChance(0.6), Item.of(ID.gold_nugget).withChance(0.4), Fluid.of('minecraft:water', 10)], [ID.rusty_scrap, Fluid.of('alexscaves:acid', 10)]).heated().id('kubejs:mixing/rusty_scrap_separation');
        
        event.recipes.mekanism.metallurgic_infusing('4x mekanism:alloy_infused', 'alexscaves:scarlet_neodymium_ingot', '10x mekanism:tin').id('kubejs:infusing/scarlet_to_infused_alloy');
        event.recipes.mekanism.metallurgic_infusing('4x mekanism:alloy_reinforced', 'alexscaves:azure_neodymium_ingot', '20x mekanism:tin').id('kubejs:infusing/azure_to_reinforced_alloy');
        event.recipes.mekanism.metallurgic_infusing('mekanism:energy_tablet', 'alexscaves:tesla_bulb', '10x mekanism:gold').id('kubejs:infusing/tesla_to_energy_tablet');
        event.custom({ "type": "mekanism:metallurgic_infusing", "itemInput": { "ingredient": { "item": "alexscaves:holocoder" } }, "chemicalInput": { "amount": 20, "infuse_type": "mekanism:redstone" }, "output": { "item": "mekanism:basic_control_circuit", "count": 4 } }).id('kubejs:infusing/holocoder_to_basic_circuit');
        event.custom({ "type": "mekanism:metallurgic_infusing", "itemInput": { "ingredient": { "item": "alexscaves:holocoder" } }, "chemicalInput": { "amount": 40, "infuse_type": "mekanism:diamond" }, "output": { "item": "mekanism:elite_control_circuit" } }).id('kubejs:infusing/holocoder_to_elite_circuit');
        event.custom({ "type": "mekanism:metallurgic_infusing", "itemInput": { "ingredient": { "item": "alexscaves:heart_of_iron" } }, "chemicalInput": { "amount": 80, "infuse_type": "mekanism:refined_obsidian" }, "output": { "item": "mekanism:alloy_atomic", "count": 4 } }).id('kubejs:infusing/heart_of_iron_to_atomic_alloy');

        event.shaped('mekanism:digital_miner', ['ACA', 'ESE', 'QTQ'], { A: 'mekanism:alloy_atomic', C: 'mekanism:basic_control_circuit', E: 'mekanism:energy_tablet', S: 'mekanism:steel_casing', Q: 'alexscaves:quarry_smasher', T: 'mekanism:teleportation_core' }).id('kubejs:shaped/alex_quarry_to_digital_miner');
        event.shaped('mekanism:robit', [' N ', ' E ', ' C '], { N: 'alexscaves:notor_gizmo', E: 'mekanism:energy_tablet', C: 'mekanism:personal_chest' }).id('kubejs:shaped/notor_gizmo_to_robit');

        event.shaped('alexscaves:azure_neodymium_ingot', ['RRR', 'III', '   '], { R: 'alexscaves:raw_azure_neodymium', I: 'minecraft:iron_ingot' }).id('kubejs:shaped/azure_neodymium_ingot_standard');
        event.shaped('alexscaves:scarlet_neodymium_ingot', ['RRR', 'III', '   '], { R: 'alexscaves:raw_scarlet_neodymium', I: 'minecraft:iron_ingot' }).id('kubejs:shaped/scarlet_neodymium_ingot_standard');
        event.recipes.create.mixing('alexscaves:azure_neodymium_ingot', [Item.of('alexscaves:raw_azure_neodymium', 2), Item.of('minecraft:iron_ingot', 2), 'minecraft:gold_nugget']).heated().id('kubejs:mixing/azure_neodymium_ingot_refined');
        event.recipes.create.mixing('alexscaves:scarlet_neodymium_ingot', [Item.of('alexscaves:raw_scarlet_neodymium', 2), Item.of('minecraft:iron_ingot', 2), 'minecraft:gold_nugget']).heated().id('kubejs:mixing/scarlet_neodymium_ingot_refined');

        event.shapeless('9x alexscaves:azure_neodymium_ingot', 'alexscaves:block_of_azure_neodymium').id('kubejs:disassemble/azure_neodymium_block');
        event.shapeless('9x alexscaves:scarlet_neodymium_ingot', 'alexscaves:block_of_scarlet_neodymium').id('kubejs:disassemble/scarlet_neodymium_block');
        event.shaped('alexscaves:block_of_azure_neodymium', ['AAA', 'AAA', 'AAA'], { A: 'alexscaves:azure_neodymium_ingot' }).id('kubejs:assemble/azure_neodymium_block');
        event.shaped('alexscaves:block_of_scarlet_neodymium', ['SSS', 'SSS', 'SSS'], { S: 'alexscaves:scarlet_neodymium_ingot' }).id('kubejs:assemble/scarlet_neodymium_block');

        // 5. 原始/腐化/异家/深渊杂项
        event.recipes.create.mixing(Fluid.of('immersiveengineering:biodiesel', 5), [Fluid.of('mekanism:nutritional_paste', 500)]).heated();
        event.recipes.create.compacting('createaddition:biomass', [Fluid.of('mekanism:nutritional_paste', 50)]);
        event.shapeless('minecraft:slime_ball', ['alexscaves:pewen_sap', 'alexscaves:pewen_sap', 'alexscaves:pewen_sap']).id('kubejs:shapeless/pewen_sap_to_slimeball');
        event.recipes.create.splashing('3x createaddition:biomass', 'alexscaves:stripped_pewen_log').id('kubejs:splashing/biomass');
        event.recipes.mekanism.crushing('8x mekanism:bio_fuel', 'alexscaves:tree_star').id('kubejs:crushing/tree_star_to_bio_fuel');
        event.recipes.mekanism.crushing('5x mekanism:bio_fuel', 'alexscaves:dinosaur_chop').id('kubejs:crushing/dino_meat_to_bio_fuel');
        event.recipes.mekanism.crushing('4x mekanism:bio_fuel', 'alexscaves:amber').id('kubejs:crushing/amber_to_bio_fuel');
        ['alexscaves:cycad', 'alexscaves:curly_fern', 'alexscaves:ancient_leaves', 'alexscaves:flytrap'].forEach(plant => { event.recipes.mekanism.crushing('4x mekanism:bio_fuel', plant).id(`kubejs:crushing/bio_fuel_from_${plant.split(':')[1]}`); });
        event.recipes.mekanism.enriching('mekanism:hdpe_pellet', 'alexscaves:tough_hide').id('kubejs:enriching/tough_hide_to_hdpe');

        event.recipes.mekanismPurifying('immersivepetroleum:bitumen', 'alexscaves:toxic_paste', {gas: 'mekanism:oxygen', amount: 2}).id('kubejs:purifying/toxic_paste_to_bitumen');
        event.recipes.create.haunting(Item.of('minecraft:slime_ball').withChance(0.2), 'alexscaves:toxic_paste').id('kubejs:haunting/toxic_paste_to_slime');
        event.recipes.mekanism.enriching('mekanism:hdpe_sheet', 'alexscaves:polymer_plate').id('kubejs:enriching/polymer_to_hdpe');

        event.recipes.create.mixing('3x minecraft:gunpowder', ['alexscaves:guano', 'create:cinder_flour']).id('kubejs:mixing/guano_to_gunpowder_x3');
        event.recipes.create.mixing('2x create:tree_fertilizer', ['alexscaves:guano', 'minecraft:bone_meal']).id('kubejs:mixing/guano_to_tree_fertilizer');
        event.recipes.create.crushing([Item.of('minecraft:bone_meal', 3), Item.of('minecraft:clay_ball').withChance(0.5)], 'alexscaves:coprolith').id('kubejs:crushing/coprolith_recycling');
        event.recipes.create.mixing([Item.of('alexscaves:guano', 8), Item.of('minecraft:fermented_spider_eye').withChance(0.8)], ['minecraft:fermented_spider_eye', 'createaddition:biomass']).id('kubejs:mixing/biomass_to_guano_with_spider_eye');
        event.recipes.mekanism.combining('64x alexscaves:guano', 'createaddition:biomass_pellet_block', 'alexscaves:guano').id('kubejs:combining/biomass_pellet_to_guano_bulk');
        event.recipes.create.milling('minecraft:glowstone_dust', 'alexscaves:moth_dust').id('kubejs:milling/moth_dust_to_glowstone');
        event.recipes.create.splashing(Item.of('minecraft:slime_ball').withChance(0.6), 'alexscaves:moth_dust').id('kubejs:splashing/moth_dust_to_slime');
        event.recipes.create.splashing('minecraft:enchanted_golden_apple', 'alexscaves:darkened_apple').id('kubejs:splashing/darkened_apple_to_god_apple');
        event.recipes.mekanism.metallurgic_infusing('mekanism:alloy_atomic', 'alexscaves:corrodent_teeth', '40x mekanism:refined_obsidian').id('kubejs:infusing/teeth_to_atomic_alloy');

        event.recipes.create.mixing(Item.of('refinedstorage:silicon').withChance(0.8), 'alexscaves:sea_glass_shards').heated().id('kubejs:mixing/sea_glass_to_silicon');
        event.recipes.create.haunting([Item.of('superbwarfare:scheelite').withChance(0.05)], 'alexscaves:abyssmarine').id('kubejs:haunting/scheelite');
        event.recipes.create.haunting('minecraft:ender_pearl', 'alexscaves:pearl').id('kubejs:haunting/ender_pearl');
        event.recipes.create.splashing([Item.of('mekanism:dust_lead').withChance(0.6), Item.of('mekanism:dust_copper').withChance(0.6), Item.of('mekanism:dust_osmium').withChance(0.6), Item.of('mekanism:dust_gold').withChance(0.6), Item.of('mekanism:dust_netherite').withChance(0.6)], 'alexscaves:marine_snow').id('kubejs:splashing/marine_snow_recycling');
        event.recipes.create.haunting(Item.of('minecraft:redstone').withChance(0.5), 'alexscaves:peppermint_powder').id('kubejs:haunting/peppermint_to_redstone');
        event.recipes.create.crushing('8x alexscaves:peppermint_powder', '#alexscaves:rock_candies').id('kubejs:crushing/rock_candy_to_peppermint');

        // 6. 海雪培育与海绵粉碎
        event.recipes.create.mixing(['alexscaves:sea_pig', 'alexscaves:immortal_embryo'], ['alexscaves:immortal_embryo', Fluid.of('mekanism:nutritional_paste', 250)]).id('kubejs:create/mixing/embryo_to_sea_pig');
        event.recipes.mekanism.metallurgic_infusing('alexscaves:marine_snow', 'alexscaves:sea_pig', '30x mekanism:redstone').id('kubejs:mekanism/infusing/sea_pig_to_marine_snow');
        
        let trans_pig = 'alexscaves:sea_pig';
        event.recipes.create.sequenced_assembly(['alexscaves:marine_snow'], 'alexscaves:sea_pig', [
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.pressing(trans_pig, trans_pig)
        ]).transitionalItem(trans_pig).loops(1).id('kubejs:create/seq/sea_pig_to_marine_snow');

        event.recipes.create.crushing([Item.of('minecraft:glowstone_dust', 3), Item.of('minecraft:glowstone_dust').withChance(0.8)], 'alexscaves:ping_pong_sponge').id('kubejs:create/crushing/ping_pong_sponge_to_glowstone');
        event.recipes.mekanism.crushing('4x minecraft:glowstone_dust', 'alexscaves:ping_pong_sponge').id('kubejs:mekanism/crushing/ping_pong_sponge_to_glowstone');
        event.custom({ type: 'immersiveengineering:crusher', input: { item: 'alexscaves:ping_pong_sponge' }, result: { base_ingredient: { item: 'minecraft:glowstone_dust' }, count: 4 }, energy: 6400 }).id('kubejs:ie/crusher/ping_pong_sponge_to_glowstone');

        // 7. 嗅探兽蛋产线 (抽卡与人工繁育)
        event.recipes.create.haunting([
            Item.of('alexscaves:subterranodon_egg').withChance(0.8), Item.of('alexscaves:vallumraptor_egg').withChance(0.8),
            Item.of('alexscaves:grottoceratops_egg').withChance(0.6), Item.of('alexscaves:tremorsaurus_egg').withChance(0.1),
            Item.of('alexscaves:relicheirus_egg').withChance(0.1), Item.of('alexscaves:atlatitan_egg').withChance(0.1)
        ], 'minecraft:sniffer_egg').id('kubejs:create/haunting/sniffer_egg_to_dino_eggs');

        event.recipes.create.mixing('minecraft:sniffer_egg', ['minecraft:egg', 'alexscaves:amber_curiosity', '2x alexscaves:tree_star', Fluid.of('mekanism:nutritional_paste', 500)]).heated().id('kubejs:create/mixing/sniffer_egg_brewing');
        
        let trans_egg = 'minecraft:turtle_egg';
        event.recipes.create.sequenced_assembly(['minecraft:sniffer_egg'], 'minecraft:turtle_egg', [
            event.recipes.create.deploying(trans_egg, [trans_egg, 'alexscaves:amber_curiosity']),
            event.recipes.create.deploying(trans_egg, [trans_egg, 'alexscaves:tree_star']),
            event.recipes.create.deploying(trans_egg, [trans_egg, 'minecraft:moss_block']),
            event.recipes.create.filling(trans_egg, [trans_egg, Fluid.of('mekanism:nutritional_paste', 250)])
        ]).transitionalItem(trans_egg).loops(1).id('kubejs:create/seq/sniffer_egg_assembly');

        event.custom({ type: "mekanism:reaction", itemInput: { ingredient: { item: "alexscaves:amber_curiosity" } }, fluidInput: { amount: 1000, fluid: "mekanism:nutritional_paste" }, gasInput: { amount: 100, gas: "mekanism:oxygen" }, itemOutput: { item: "minecraft:sniffer_egg" }, duration: 400, energyRequired: 2048 }).id('kubejs:mekanism/prc/amber_to_sniffer_egg');
        event.custom({ type: 'immersiveengineering:mixer', inputs: [{ item: 'alexscaves:amber_curiosity' }, { item: 'minecraft:moss_block' }, { base_ingredient: { item: 'minecraft:bone_meal' }, count: 4 }], result: { item: 'minecraft:sniffer_egg' }, fluid: { tag: 'minecraft:water', amount: 2000 }, energy: 32000 }).id('kubejs:ie/mixer/sniffer_egg_cultivation');
    }

    // ==============================================================================
    // [模块三] Silence's Turrets 核心升级路线 (原 turret_core_upgrades.js)
    // 涵盖各种核心的 1~4 级高低配材料组装与降级拆解
    // ==============================================================================
    {
        // 全面替换 const 为 let
        let cannonCore = 'superbwarfare:cannon_core';
        let cr_tube = 'create:electron_tube';           let cr_mech = 'create:precision_mechanism';     
        let mek_hdpe = 'mekanism:hdpe_sheet';           let mek_circ = 'mekanism:basic_control_circuit';
        let ie_plate = 'immersiveengineering:plate_duroplast'; let ie_comp  = 'immersiveengineering:component_iron';  

        // 1. 驱动核心 (Driving Core)
        let d_core1 = 'silence_s_defense_tower:driving_core_1'; let d_core2 = 'silence_s_defense_tower:driving_core_2';
        let d_core3 = 'silence_s_defense_tower:driving_core_3'; let d_core4 = 'silence_s_defense_tower:driving_core_4';
        let pile = 'silence_s_defense_tower:pile_of_materials_1';

        event.shaped(d_core2, ['AAA', 'ACP', 'ABA'], {C: d_core1, P: pile, A: cr_tube, B: cr_mech}).id('kubejs:shaped/driving_core_2_create');
        event.shaped(d_core2, ['AAA', 'ACP', 'ABA'], {C: d_core1, P: pile, A: mek_hdpe, B: mek_circ}).id('kubejs:shaped/driving_core_2_mekanism');
        event.shaped(d_core2, ['AAA', 'ACP', 'ABA'], {C: d_core1, P: pile, A: ie_plate, B: ie_comp}).id('kubejs:shaped/driving_core_2_ie');

        event.shaped(d_core3, ['AAA', 'OCP', 'ABA'], {C: d_core1, P: pile, O: cannonCore, A: cr_tube, B: cr_mech}).id('kubejs:shaped/driving_core_3_create');
        event.shaped(d_core3, ['AAA', 'OCP', 'ABA'], {C: d_core1, P: pile, O: cannonCore, A: mek_hdpe, B: mek_circ}).id('kubejs:shaped/driving_core_3_mekanism');
        event.shaped(d_core3, ['AAA', 'OCP', 'ABA'], {C: d_core1, P: pile, O: cannonCore, A: ie_plate, B: ie_comp}).id('kubejs:shaped/driving_core_3_ie');

        event.shaped(d_core4, ['AOA', 'BCP', 'AOA'], {C: d_core1, P: pile, O: cannonCore, A: cr_tube, B: cr_mech}).id('kubejs:shaped/driving_core_4_create');
        event.shaped(d_core4, ['AOA', 'BCP', 'AOA'], {C: d_core1, P: pile, O: cannonCore, A: mek_hdpe, B: mek_circ}).id('kubejs:shaped/driving_core_4_mekanism');
        event.shaped(d_core4, ['AOA', 'BCP', 'AOA'], {C: d_core1, P: pile, O: cannonCore, A: ie_plate, B: ie_comp}).id('kubejs:shaped/driving_core_4_ie');

        event.shapeless(`2x ${d_core1}`, [d_core4]).id('kubejs:shapeless/driving_core_4_to_1');
        event.shapeless(d_core1, [d_core3]).id('kubejs:shapeless/driving_core_3_to_1');
        event.shapeless(d_core1, [d_core2]).id('kubejs:shapeless/driving_core_2_to_1');

        // 2. 下界核心 (Nether Core)
        let n_core1 = 'silence_s_defense_tower:nether_core_1'; let n_core2 = 'silence_s_defense_tower:nether_core_2';
        let n_core3 = 'silence_s_defense_tower:nether_core_3'; let n_core4 = 'silence_s_defense_tower:nether_core_4';
        let sauce = 'silence_s_defense_tower:nether_wart_sauce';

        event.shaped(n_core2, ['AAA', 'ACP', 'ABA'], {C: n_core1, P: sauce, A: cr_tube, B: cr_mech}).id('kubejs:shaped/nether_core_2_create');
        event.shaped(n_core2, ['AAA', 'ACP', 'ABA'], {C: n_core1, P: sauce, A: mek_hdpe, B: mek_circ}).id('kubejs:shaped/nether_core_2_mekanism');
        event.shaped(n_core2, ['AAA', 'ACP', 'ABA'], {C: n_core1, P: sauce, A: ie_plate, B: ie_comp}).id('kubejs:shaped/nether_core_2_ie');

        event.shaped(n_core3, ['AAA', 'OCP', 'ABA'], {C: n_core1, P: sauce, O: cannonCore, A: cr_tube, B: cr_mech}).id('kubejs:shaped/nether_core_3_create');
        event.shaped(n_core3, ['AAA', 'OCP', 'ABA'], {C: n_core1, P: sauce, O: cannonCore, A: mek_hdpe, B: mek_circ}).id('kubejs:shaped/nether_core_3_mekanism');
        event.shaped(n_core3, ['AAA', 'OCP', 'ABA'], {C: n_core1, P: sauce, O: cannonCore, A: ie_plate, B: ie_comp}).id('kubejs:shaped/nether_core_3_ie');

        event.shaped(n_core4, ['AOA', 'BCP', 'AOA'], {C: n_core1, P: sauce, O: cannonCore, A: cr_tube, B: cr_mech}).id('kubejs:shaped/nether_core_4_create');
        event.shaped(n_core4, ['AOA', 'BCP', 'AOA'], {C: n_core1, P: sauce, O: cannonCore, A: mek_hdpe, B: mek_circ}).id('kubejs:shaped/nether_core_4_mekanism');
        event.shaped(n_core4, ['AOA', 'BCP', 'AOA'], {C: n_core1, P: sauce, O: cannonCore, A: ie_plate, B: ie_comp}).id('kubejs:shaped/nether_core_4_ie');

        event.shapeless(`2x ${n_core1}`, [n_core4]).id('kubejs:shapeless/nether_core_4_to_1');
        event.shapeless(n_core1, [n_core3]).id('kubejs:shapeless/nether_core_3_to_1');
        event.shapeless(n_core1, [n_core2]).id('kubejs:shapeless/nether_core_2_to_1');

        // 3. 酸蚀核心 (Acid Core)
        let a_core1 = 'silence_s_defense_tower:acid_core_1'; let a_core2 = 'silence_s_defense_tower:acid_core_2';
        let a_core3 = 'silence_s_defense_tower:acid_core_3'; let slime = 'minecraft:slime_ball';

        event.shaped(a_core2, ['AAA', 'ACP', 'ABA'], {C: a_core1, P: slime, A: cr_tube, B: cr_mech}).id('kubejs:shaped/acid_core_2_create');
        event.shaped(a_core2, ['AAA', 'ACP', 'ABA'], {C: a_core1, P: slime, A: mek_hdpe, B: mek_circ}).id('kubejs:shaped/acid_core_2_mekanism');
        event.shaped(a_core2, ['AAA', 'ACP', 'ABA'], {C: a_core1, P: slime, A: ie_plate, B: ie_comp}).id('kubejs:shaped/acid_core_2_ie');

        event.shaped(a_core3, ['AAA', 'OCP', 'ABA'], {C: a_core1, P: slime, O: cannonCore, A: cr_tube, B: cr_mech}).id('kubejs:shaped/acid_core_3_create');
        event.shaped(a_core3, ['AAA', 'OCP', 'ABA'], {C: a_core1, P: slime, O: cannonCore, A: mek_hdpe, B: mek_circ}).id('kubejs:shaped/acid_core_3_mekanism');
        event.shaped(a_core3, ['AAA', 'OCP', 'ABA'], {C: a_core1, P: slime, O: cannonCore, A: ie_plate, B: ie_comp}).id('kubejs:shaped/acid_core_3_ie');

        event.shapeless(a_core1, [a_core3]).id('kubejs:shapeless/acid_core_3_to_1');
        event.shapeless(a_core1, [a_core2]).id('kubejs:shapeless/acid_core_2_to_1');
        
        
    }
    // ==============================================================================
    // [模块四] 终局虚空产矿 (龙蛋/反物质催化)
    // ==============================================================================
    {
        // 1. 龙蛋 + 鸟粪石 -> 基础矿物
        event.recipes.create.mixing([
            Item.of('minecraft:raw_iron').withChance(0.2),
            Item.of('minecraft:raw_copper').withChance(0.2),
            Item.of('minecraft:raw_gold').withChance(0.2),
            Item.of('create:raw_zinc').withChance(0.2),
            Item.of('mekanism:raw_osmium').withChance(0.2),
            Item.of('minecraft:dragon_egg').withChance(0.999)
        ], ['minecraft:dragon_egg', 'alexscaves:guanostone']).id('kubejs:mixing/guanostone_dragon_egg_rng');

        // 2. 反物质 + 鸟粪石 -> 基础矿物
        event.recipes.create.mixing([
            Item.of('minecraft:raw_iron').withChance(0.2),
            Item.of('minecraft:raw_copper').withChance(0.2),
            Item.of('minecraft:raw_gold').withChance(0.2),
            Item.of('create:raw_zinc').withChance(0.2),
            Item.of('mekanism:raw_osmium').withChance(0.2),
            Item.of('mekanism:pellet_antimatter').withChance(0.999)
        ], ['mekanism:pellet_antimatter', 'alexscaves:guanostone']).id('kubejs:mixing/guanostone_antimatter_rng');

        // 3. 龙蛋 + 粪化石 -> 进阶/工业矿物
        event.recipes.create.mixing([
            Item.of('immersiveengineering:raw_lead').withChance(0.2),
            Item.of('immersiveengineering:raw_uranium').withChance(0.2),
            Item.of('immersiveengineering:raw_aluminum').withChance(0.2),
            Item.of('mekanism:raw_tin').withChance(0.2),
            Item.of('immersiveengineering:raw_nickel').withChance(0.2),
            Item.of('minecraft:dragon_egg').withChance(0.999)
        ], ['minecraft:dragon_egg', 'alexscaves:coprolith']).id('kubejs:mixing/coprolith_dragon_egg_rng');

        // 4. 反物质 + 粪化石 -> 进阶/工业矿物
        event.recipes.create.mixing([
            Item.of('immersiveengineering:raw_lead').withChance(0.2),
            Item.of('immersiveengineering:raw_uranium').withChance(0.2),
            Item.of('immersiveengineering:raw_aluminum').withChance(0.2),
            Item.of('mekanism:raw_tin').withChance(0.2),
            Item.of('immersiveengineering:raw_nickel').withChance(0.2),
            Item.of('mekanism:pellet_antimatter').withChance(0.999)
        ], ['mekanism:pellet_antimatter', 'alexscaves:coprolith']).id('kubejs:mixing/coprolith_antimatter_rng');

        // 5. 龙蛋 + 中性充能方铅矿 -> 稀有/合金矿物
        event.recipes.create.mixing([
            Item.of('alexscaves:raw_azure_neodymium').withChance(0.2),
            Item.of('alexscaves:raw_scarlet_neodymium').withChance(0.2),
            Item.of('immersiveengineering:raw_lead').withChance(0.2),
            Item.of('create_tank_defenses:raw_titanium').withChance(0.2),
            Item.of('create_tank_defenses:raw_aluminum').withChance(0.2),
            Item.of('minecraft:dragon_egg').withChance(0.999)
        ], ['minecraft:dragon_egg', 'alexscaves:energized_galena_neutral']).id('kubejs:mixing/galena_dragon_egg_rng');

        // 6. 反物质 + 中性充能方铅矿 -> 稀有/合金矿物
        event.recipes.create.mixing([
            Item.of('alexscaves:raw_azure_neodymium').withChance(0.2),
            Item.of('alexscaves:raw_scarlet_neodymium').withChance(0.2),
            Item.of('immersiveengineering:raw_lead').withChance(0.2),
            Item.of('create_tank_defenses:raw_titanium').withChance(0.2),
            Item.of('create_tank_defenses:raw_aluminum').withChance(0.2),
            Item.of('mekanism:pellet_antimatter').withChance(0.999)
        ], ['mekanism:pellet_antimatter', 'alexscaves:energized_galena_neutral']).id('kubejs:mixing/galena_antimatter_rng');
    }
});