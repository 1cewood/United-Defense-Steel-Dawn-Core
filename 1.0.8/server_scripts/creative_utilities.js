// priority: 5
// 文件名: server_scripts/creative_and_life_engineering.js
// 描述: 统合了创造模式物品合成、生命工程学(村民/蜂蜜)、难度控制令牌以及各类实用杂项配方

ServerEvents.recipes(event => {

    // ==============================================================================
    // [模块一] 创造模式物品与核心组件 (Creative Items & Tanks)
    // ==============================================================================
    {
        // 1.1 RS 创造组件 & AE2 电池 (将 const 替换为 let 修复重载报错)
        let RS_COMMON = { side: 'refinedstorage:quartz_enriched_iron', bottom: 'refinedstorage:advanced_processor' };

        event.shaped('refinedstorage:creative_wireless_grid', ['SAS', 'SMS', 'SBS'], { S: RS_COMMON.side, A: 'minecraft:chest', M: 'refinedstorage:wireless_grid', B: RS_COMMON.bottom });
        event.shaped('refinedstorage:creative_wireless_fluid_grid', ['SAS', 'SMS', 'SBS'], { S: RS_COMMON.side, A: 'minecraft:bucket', M: 'refinedstorage:wireless_fluid_grid', B: RS_COMMON.bottom });
        event.shaped('refinedstorage:creative_wireless_crafting_monitor', ['SAS', 'SMS', 'SBS'], { S: RS_COMMON.side, A: 'minecraft:observer', M: 'refinedstorage:wireless_crafting_monitor', B: RS_COMMON.bottom });
        event.shaped('refinedstorageaddons:creative_wireless_crafting_grid', ['SAS', 'SMS', 'SBS'], { S: RS_COMMON.side, A: 'minecraft:crafting_table', M: 'refinedstorageaddons:wireless_crafting_grid', B: RS_COMMON.bottom });
        event.shaped('refinedstorage:creative_controller', ['SES', 'EME', 'SBS'], { S: RS_COMMON.side, E: 'mekanism:energy_tablet', M: 'refinedstorage:machine_casing', B: RS_COMMON.bottom });
        event.shaped('ae2:creative_energy_cell', ['SES', 'EME', 'SBS'], { S: 'minecraft:iron_ingot', E: 'mekanism:energy_tablet', M: 'ae2:dense_energy_cell', B: 'ae2:fluix_pearl' });

        // 1.2 创造烈焰蛋糕 (序列组装 - 双路线)
        let trans_cake = 'create:blaze_cake';
        event.recipes.create.sequenced_assembly(['create:creative_blaze_cake'], 'create:blaze_cake', [
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:napalm', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:diesel', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('mekanismgenerators:fusion_fuel', 25)]),
            event.recipes.create.deploying(trans_cake, [trans_cake, 'alexscaves:tectonic_shard']) 
        ]).transitionalItem(trans_cake).loops(32).id('kubejs:sequenced/creative_blaze_cake_tectonic');

        event.recipes.create.sequenced_assembly(['create:creative_blaze_cake'], 'create:blaze_cake', [
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:napalm', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:diesel', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('mekanismgenerators:fusion_fuel', 25)]),
            event.recipes.create.deploying(trans_cake, [trans_cake, 'mekanism:reprocessed_fissile_fragment']) 
        ]).transitionalItem(trans_cake).loops(32).id('kubejs:sequenced/creative_blaze_cake_fissile');

        // 1.3 创造流体核心
        let CORE = 'kubejs:creative_fluid_core';
        let TANK = 'mekanism:ultimate_fluid_tank';
        let INCOMPLETE = 'kubejs:incomplete_creative_tank';

        event.shaped(CORE, [' B ', 'BSB', ' B '], { B: 'minecraft:bucket', S: 'ae2:singularity' }).id('kubejs:shaped/creative_core_ae2');

        let ac_rares = ['alexscaves:heart_of_iron', 'alexscaves:amber_curiosity', 'alexscaves:fissile_core', 'alexscaves:pure_darkness', 'alexscaves:gazing_pearl'];
        ac_rares.forEach((item, index) => {
            event.shaped(CORE, [' B ', 'BXB', ' B '], { B: 'minecraft:bucket', X: item }).id(`kubejs:shaped/creative_core_ac_${index}`);
        });

        // 预装配
        event.shapeless(INCOMPLETE, [TANK, CORE]).id('kubejs:shapeless/incomplete_creative_tank');

        // 1.4 创造流体储罐 (序列组装高频注液)
        let createCreativeTank = (fluid, loops, id) => {
            event.recipes.create.sequenced_assembly([
                Item.of('mekanism:creative_fluid_tank', { mekData: { FluidTanks: [{ Tank: 0, stored: { FluidName: fluid, Amount: 2147483647 } }] } })
            ], INCOMPLETE, [
                event.recipes.create.filling(INCOMPLETE, [INCOMPLETE, Fluid.of(fluid, 1000)])
            ]).transitionalItem(INCOMPLETE).loops(loops).id(id);
        };

        createCreativeTank('minecraft:water', 200, 'kubejs:sequenced/creative_tank_water');                  
        createCreativeTank('minecraft:lava', 1000, 'kubejs:sequenced/creative_tank_lava');                   
        createCreativeTank('minecraft:milk', 200, 'kubejs:sequenced/creative_tank_milk');                    
        createCreativeTank('immersiveengineering:concrete', 200, 'kubejs:sequenced/creative_tank_concrete'); 
        createCreativeTank('alexscaves:acid', 500, 'kubejs:sequenced/creative_tank_acid');                   
        createCreativeTank('mekanism:heavy_water', 800, 'kubejs:sequenced/creative_tank_heavy_water');       
        createCreativeTank('create:honey', 200, 'kubejs:sequenced/creative_tank_honey');                     
    }

    // ==============================================================================
    // [模块二] 生命工程学 (村民重组与工业蜂蜜)
    // ==============================================================================
    {
        let VILLAGER_EGG = 'minecraft:villager_spawn_egg';
        let ZOMBIE_VILLAGER_EGG = 'minecraft:zombie_villager_spawn_egg';

        // 2.1 机械动力 - 肉汤缝合
        event.recipes.create.mixing([Item.of(VILLAGER_EGG).withChance(0.8), Item.of(ZOMBIE_VILLAGER_EGG).withChance(0.2)], ['minecraft:emerald_block', 'minecraft:hay_block', '64x #alexscaves:raw_meats', Fluid.of('mekanism:nutritional_paste', 1000)]).heated().id('kubejs:mixing/villager_flesh_stew');

        // 2.2 沉浸工程 - 高级生物电重组
        event.custom({ type: "immersiveengineering:arc_furnace", results: [{ item: VILLAGER_EGG }], input: { item: "spore:living_core" }, additives: [{ item: "spore:fleshy_bone" }, { item: "spore:plated_muscle" }, { item: "spore:spine" }, { item: "spore:cerebrum" }], time: 600, energy: 204800 }).id('kubejs:ie_arc/villager_reanimation_spore');

        // 2.3 通用机械 - 胚胎培育与灌注
        event.custom({ type: "mekanism:reaction", itemInput: { ingredient: { item: "minecraft:emerald_block" } }, fluidInput: { amount: 1000, fluid: "mekanism:nutritional_paste" }, gasInput: { amount: 1000, gas: "mekanism:oxygen" }, itemOutput: { item: VILLAGER_EGG }, duration: 400, energyRequired: 40 }).id('kubejs:prc/villager_cloning');
        event.custom({ type: "mekanism:metallurgic_infusing", itemInput: { ingredient: { item: "alexscaves:immortal_embryo" } }, chemicalInput: { amount: 160, infuse_type: "mekanism:bio" }, output: { item: VILLAGER_EGG } }).id('kubejs:infusing/villager_from_embryo');
        event.custom({ type: "mekanism:metallurgic_infusing", itemInput: { ingredient: { item: "alexscaves:ominous_catalyst" } }, chemicalInput: { amount: 160, infuse_type: "mekanism:bio" }, output: { item: VILLAGER_EGG } }).id('kubejs:infusing/villager_from_catalyst');
        event.custom({ type: "mekanism:metallurgic_infusing", itemInput: { ingredient: { item: "minecraft:enchanted_golden_apple" } }, chemicalInput: { amount: 160, infuse_type: "mekanism:bio" }, output: { item: VILLAGER_EGG } }).id('kubejs:infusing/villager_from_notch_apple');
        event.custom({ type: "mekanism:metallurgic_infusing", itemInput: { ingredient: { item: "spore:living_core" } }, chemicalInput: { amount: 160, infuse_type: "mekanism:bio" }, output: { item: VILLAGER_EGG } }).id('kubejs:infusing/villager_from_living_core');

        // 2.4 工业伪造蜜脾与蜂蜜 (机械动力)
        event.recipes.create.compacting('minecraft:honeycomb', ['immersivepetroleum:paraffin_wax', 'minecraft:sugar', 'minecraft:yellow_dye']).id('kubejs:compacting/fake_honeycomb');
        event.recipes.create.mixing(Fluid.of('create:honey', 250), ['2x minecraft:sugar', 'minecraft:yellow_dye', Fluid.of('minecraft:water', 250)]).heated().id('kubejs:mixing/fake_honey_fluid');

        let trans_honey = 'minecraft:glass_bottle'; 
        event.recipes.create.sequenced_assembly(['minecraft:honey_bottle'], 'minecraft:glass_bottle', [
            event.recipes.create.deploying(trans_honey, [trans_honey, 'minecraft:yellow_dye']),
            event.recipes.create.deploying(trans_honey, [trans_honey, 'minecraft:sugar']),
            event.recipes.create.filling(trans_honey, [trans_honey, Fluid.of('minecraft:water', 250)])
        ]).transitionalItem(trans_honey).loops(1).id('kubejs:sequenced_assembly/fake_honey_bottle');
    }

    // ==============================================================================
    // [模块三] 难度令牌与战术扫描仪
    // ==============================================================================
    {
        event.shapeless('kubejs:normal_token', ['minecraft:honeycomb', 'mekanism:alloy_infused']);
        event.shapeless('kubejs:expert_token', ['minecraft:honeycomb', 'mekanism:alloy_reinforced']);
        event.shapeless('kubejs:master_token', ['minecraft:honeycomb', 'mekanism:alloy_atomic']);
        event.shapeless('kubejs:settlement_scanner', ['#minecraft:saplings', 'minecraft:iron_ingot']);
    }

    // ==============================================================================
    // [模块四] 实用杂项与资源转化
    // ==============================================================================
    {
        // 4.1 麻袋配方修改
        event.remove({ id: 'create_tank_defenses:empty_bag_craft' });
        let bagPattern = [' S ', 'M M', ' M '];
        event.shaped('16x create_tank_defenses:empty_sack', bagPattern, { S: '#forge:string', M: 'minecraft:wheat' });
        event.shaped('16x create_tank_defenses:empty_sack', bagPattern, { S: '#forge:string', M: 'create:cardboard' });
        event.shaped('16x create_tank_defenses:empty_sack', bagPattern, { S: '#forge:string', M: '#minecraft:wool' });

        // 4.2 经验转换
        event.recipes.create.mixing('create:experience_nugget', Fluid.of('create_enchantment_industry:experience', 3)).heated().id('kubejs:mixing/xp_fluid_to_nugget');
        event.recipes.create.mixing('create:experience_block', Fluid.of('create_enchantment_industry:experience', 27)).heated().id('kubejs:mixing/xp_fluid_to_block');

        // 4.3 Create Addition 组件
        event.shaped('createaddition:electric_motor', ['CLC', 'SMS', 'BXB'], { L: 'alexscaves:tesla_bulb', C: 'createaddition:capacitor', M: '#forge:rods/iron', S: 'createaddition:copper_spool', X: '#forge:rods/iron', B: 'create:brass_sheet' }).id('kubejs:shaped/ca_motor_custom');
        event.shaped('createaddition:alternator', ['CLC', 'SMS', 'IXI'], { L: 'alexscaves:tesla_bulb', M: '#forge:rods/iron', C: 'createaddition:capacitor', S: 'createaddition:copper_spool', X: '#forge:rods/iron', I: '#forge:plates/brass' }).id('kubejs:shaped/ca_alternator_custom');
        event.shaped('createaddition:cake_base_baked', ['LLL', 'LLL'], { L: 'alexscaves:cake_layer' });

        // 4.4 工具与装备修改
        event.shaped('createbigcannons:block_armor_inspection_tool', [' I ', ' R ', ' S '], { I: 'minecraft:iron_ingot', R: 'minecraft:redstone', S: 'minecraft:stick' }).id('kubejs:shaped/armor_tool');
        event.recipes.create.filling('majruszsdifficulty:undead_battle_standard', ['majruszsdifficulty:cloth', Fluid.of('create_enchantment_industry:experience', 1000)]).id('kubejs:filling/undead_standard');
        event.recipes.create.haunting('majruszsdifficulty:cloth', 'immersiveengineering:hemp_fabric').id('kubejs:haunting/undead_cloth');

        // 4.5 资源增产与回收
        event.recipes.create.mixing(['4x minecraft:redstone', Item.of('mekanism:enriched_redstone').withChance(0.6)], ['mekanism:enriched_redstone', '8x minecraft:sugar']).id('kubejs:mixing/redstone_enrichment');
        event.recipes.create.mixing([Item.of('immersiveengineering:coal_coke', 3), Item.of('immersiveengineering:coal_coke', 3).withChance(0.8)], 'minecraft:coal_block').heated().id('kubejs:mixing/coal_to_coke');
        event.recipes.create.haunting('4x mekanism:dust_lithium', 'createbigcannons:nitropowder').id('kubejs:haunting/nitropowder_to_lithium');
        event.shapeless('4x minecraft:gunpowder', ['superbwarfare:high_energy_explosives', '3x minecraft:sugar']).id('kubejs:shapeless/gunpowder_recycle');
    }
    // 4.6 交易置物台 (Trading Floor) 终极合成魔改
        // 移除原配方
        event.remove({ output: 'trading_floor:trading_depot' });
        
        // 机械动力 5x5 动力合成器配方
        event.recipes.create.mechanical_crafting('2x trading_floor:trading_depot', [
            'EEEEE',
            'ECVCE',
            'ESDSE',
            'ECCCE',
            'EEEEE'
        ], {
            E: 'minecraft:emerald',                  // 外围一圈绿宝石 (共16个)
            C: 'kubejs:creative_fluid_core',         // 创造流体核心 (共5个，分布在四角和正下方)
            V: 'minecraft:villager_spawn_egg',       // 村民刷怪蛋 (1个，正上方)
            S: 'spore:vigil_eye',                    // 监视者之眼 (2个，分布在左右两侧)
            D: 'create:depot'                        // 置物台 (1个，核心正中间)
        }).id('kubejs:mechanical_crafting/trading_depot_hardcore');
});