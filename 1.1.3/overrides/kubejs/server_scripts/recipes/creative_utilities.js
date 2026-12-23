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

        // 1.2 创造烈焰蛋糕 (序列组装 - 双路线)
        let trans_cake = 'create:blaze_cake';
        event.recipes.create.sequenced_assembly(['create:creative_blaze_cake'], 'create:blaze_cake', [
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:napalm', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:diesel', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:napalm', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('mekanismgenerators:fusion_fuel', 25)]),
            event.recipes.create.deploying(trans_cake, [trans_cake, 'alexscaves:tectonic_shard']) 
        ]).transitionalItem(trans_cake).loops(128).id('kubejs:sequenced/creative_blaze_cake_tectonic');

        event.recipes.create.sequenced_assembly(['create:creative_blaze_cake'], 'create:blaze_cake', [
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:diesel', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:napalm', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('immersivepetroleum:diesel', 1000)]),
            event.recipes.create.filling(trans_cake, [trans_cake, Fluid.of('mekanismgenerators:fusion_fuel', 25)]),
            event.recipes.create.deploying(trans_cake, [trans_cake, 'mekanism:reprocessed_fissile_fragment']) 
        ]).transitionalItem(trans_cake).loops(64).id('kubejs:sequenced/creative_blaze_cake_fissile');

        // 1.3 创造流体核心
        let CORE = 'kubejs:creative_fluid_core';
        let TANK = 'mekanism:ultimate_fluid_tank';
        let INCOMPLETE = 'kubejs:incomplete_creative_tank';

        //event.shaped(CORE, [' B ', 'BSB', ' B '], { B: 'minecraft:bucket', S: 'ae2:singularity' }).id('kubejs:shaped/creative_core_ae2');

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

        createCreativeTank('minecraft:water', 800, 'kubejs:sequenced/creative_tank_water');                  
        createCreativeTank('minecraft:lava', 2400, 'kubejs:sequenced/creative_tank_lava');                   
        createCreativeTank('minecraft:milk', 800, 'kubejs:sequenced/creative_tank_milk');                    
        createCreativeTank('immersiveengineering:concrete', 1600, 'kubejs:sequenced/creative_tank_concrete'); 
        createCreativeTank('alexscaves:acid', 2400, 'kubejs:sequenced/creative_tank_acid');                   
        // 无限重水储罐：1000 mB/轮 × 1600 轮 = 1,600,000 mB（原需求量的一半）。
        createCreativeTank('mekanism:heavy_water', 1600, 'kubejs:sequenced/creative_tank_heavy_water');       
        createCreativeTank('create:honey', 3200, 'kubejs:sequenced/creative_tank_honey');                     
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
        event.custom({
            type: "mekanism:reaction",
            itemInput: { ingredient: { item: "minecraft:emerald_block" } },
            fluidInput: { amount: 1000, fluid: "mekanism:nutritional_paste" },
            // Use power-generation steam as the growth medium and discharge
            // the same volume as non-generating water vapor.
            gasInput: { amount: 1000, gas: "mekanism:steam" },
            itemOutput: { item: VILLAGER_EGG },
            gasOutput: { amount: 1000, gas: "mekanism:water_vapor" },
            duration: 400,
            // Ten times the normal 200 J/t Mekanism processing rate. PRC has
            // 5 J/t base usage, so the recipe supplies the remaining 1995 J/t.
            energyRequired: 1995
        }).id('kubejs:prc/villager_cloning');
        event.recipes.mekanism.metallurgic_infusing(VILLAGER_EGG, 'alexscaves:immortal_embryo', '160x mekanism:bio').id('kubejs:infusing/villager_from_embryo');
        event.recipes.mekanism.metallurgic_infusing(VILLAGER_EGG, 'alexscaves:ominous_catalyst', '160x mekanism:bio').id('kubejs:infusing/villager_from_catalyst');
        event.recipes.mekanism.metallurgic_infusing(VILLAGER_EGG, 'minecraft:enchanted_golden_apple', '160x mekanism:bio').id('kubejs:infusing/villager_from_notch_apple');
        event.recipes.mekanism.metallurgic_infusing(VILLAGER_EGG, 'spore:living_core', '160x mekanism:bio').id('kubejs:infusing/villager_from_living_core');

        // 2.4 工业伪造蜜脾与蜂蜜 (机械动力)
        event.recipes.create.compacting('minecraft:honeycomb', ['immersivepetroleum:paraffin_wax', 'minecraft:sugar', 'minecraft:yellow_dye']).id('kubejs:compacting/fake_honeycomb');
        // 工业伪造蜂蜜：统一使用工业抗菌甜味剂标签，不再为糖/铅粉比例排列组合注册 9 条配方。
        // 8x #kubejs:industrial_antibacterial_sweetener + 1x 黄色染料 + 250 mB 水 -> 25 mB 蜂蜜。
        event.recipes.create.mixing(
            Fluid.of('create:honey', 25),
            [
                '8x #kubejs:industrial_antibacterial_sweetener',
                'minecraft:yellow_dye',
                Fluid.of('minecraft:water', 250)
            ]
        ).heated().id('kubejs:mixing/fake_honey_fluid_industrial_sweetener');

        // Create 焦糖伪造蜂蜜：水与工业污水均由同一流体标签接受。
        event.custom({
            type: 'create:mixing',
            ingredients: [
                { item: 'alexscaves:caramel' },
                { item: 'alexscaves:caramel' },
                { item: 'alexscaves:caramel' },
                { item: 'minecraft:yellow_dye' },
                { amount: 250, fluidTag: 'kubejs:industrial_honey_polluted_water' }
            ],
            results: [
                { amount: 250, fluid: 'create:honey', nbt: {} }
            ],
            heatRequirement: 'heated'
        }).id('kubejs:create/mixing/fake_honey_from_caramel');

        // 2.5 IE 工业伪造蜂蜜：8 毒化烂泥或 3 焦糖 + 黄色染料 + 250 mB 水/污水 -> 250 mB 蜂蜜。
        [
            ['alexscaves:toxic_paste', 'toxic_paste', 8],
            ['alexscaves:caramel', 'caramel', 3]
        ].forEach(([material, suffix, count]) => {
            event.custom({
                type: 'immersiveengineering:mixer',
                inputs: [
                    { base_ingredient: { item: material }, count: count },
                    { base_ingredient: { item: 'minecraft:yellow_dye' }, count: 1 }
                ],
                fluid: { tag: 'kubejs:industrial_honey_polluted_water', amount: 250 },
                result: { fluid: 'create:honey', amount: 250 },
                energy: 6400
            }).id('kubejs:ie/mixer/fake_honey_from_' + suffix);
        });

        // 2.6 MEK 石蜡蜜脾：3 石蜡 + 黄色染料，或 1 石蜡 + 1 焦糖。
        event.recipes.mekanism.combining(
            'minecraft:honeycomb',
            '3x immersivepetroleum:paraffin_wax',
            'minecraft:yellow_dye'
        ).id('kubejs:mekanism/combining/fake_honeycomb_from_wax_and_dye');
        event.recipes.mekanism.combining(
            'minecraft:honeycomb',
            'immersivepetroleum:paraffin_wax',
            'alexscaves:caramel'
        ).id('kubejs:mekanism/combining/fake_honeycomb_from_wax_and_caramel');

        // 流体产物使用工作盆压块配方，由动力辊压机加工并从工作盆抽取。
        event.recipes.create.compacting(
            Fluid.of('create:honey', 250),
            'minecraft:honeycomb'
        ).id('kubejs:compacting/honey_from_honeycomb');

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
        // 锂粉替代路线：保留低产缠魂路线，同时提供消耗碳粉的稳定搅拌路线。
        // 1x 硝化粉缠魂 -> 1x 锂粉。
        event.remove({ id: 'kubejs:haunting/nitropowder_to_lithium' });
        event.recipes.create.haunting(
            'mekanism:dust_lithium',
            'createbigcannons:nitropowder'
        ).id('kubejs:haunting/nitropowder_to_lithium');

        // 1x 硝化粉 + 2x Forge 木炭粉 -> 2x 锂粉；不需要加热。
        event.recipes.create.mixing(
            '2x mekanism:dust_lithium',
            [
                'createbigcannons:nitropowder',
                '2x #forge:dusts/charcoal'
            ]
        ).id('kubejs:create/mixing/nitropowder_carbon_to_lithium');

        // 盐水 / 液态锂替代生产线。
        // 三种催化/膜材料均可独立使用，并按对应概率返还自身；
        // 由于 Create 配方无法“按输入标签动态返还同一种物品”，因此为三种材料分别注册等价配方。
        let lithiumEvaporationCatalysts = [
            { id: 'substrate', item: 'mekanism:substrate' },
            { id: 'duroplast', item: 'immersiveengineering:plate_duroplast' },
            { id: 'sturdy_sheet', item: 'create:sturdy_sheet' }
        ];

        lithiumEvaporationCatalysts.forEach(catalyst => {
            // 500 mB 水 + 1 催化材料 -> 50 mB 盐水；催化材料 80% 返还。
            event.recipes.create.mixing(
                [
                    Fluid.of('mekanism:brine', 50),
                    Item.of(catalyst.item).withChance(0.80)
                ],
                [
                    catalyst.item,
                    Fluid.of('minecraft:water', 500)
                ]
            ).superheated().id(`kubejs:create/mixing/brine_from_water_${catalyst.id}`);

            // 500 mB 盐水 + 1 催化材料 -> 50 mB 液态锂；催化材料 60% 返还。
            event.recipes.create.mixing(
                [
                    Fluid.of('mekanism:lithium', 50),
                    Item.of(catalyst.item).withChance(0.60)
                ],
                [
                    catalyst.item,
                    Fluid.of('mekanism:brine', 500)
                ]
            ).superheated().id(`kubejs:create/mixing/lithium_from_brine_${catalyst.id}`);
        });
        event.shapeless('createbigcannons:gunpowder_pinch', ['superbwarfare:high_energy_explosives', '3x minecraft:sugar']).id('kubejs:shapeless/gunpowder_recycle');
        
        // 4.6 交易置物台 (Trading Floor) 中期大型贸易设施
        // 设计：外圈使用绿宝石块；取消 Vigil Eye 与 Creative Fluid Core。
        // Globe Banner Pattern 是原版 Java 版 Master Cartographer 的交易专属进度物，
        // 因此用 2 个作为“真正完成过村民交易体系”的门槛；再加入 3 个精密构件与 2 个钟。
        // 高材料成本一次批量产出 4 个 Trading Depot。
        event.remove({ output: 'trading_floor:trading_depot' });
        event.recipes.create.mechanical_crafting('4x trading_floor:trading_depot', [
            'EEEEE',
            'EGVGE',
            'EBDBE',
            'EPPPE',
            'EEEEE'
        ], {
            E: 'minecraft:emerald_block',
            G: 'minecraft:globe_banner_pattern',
            V: 'minecraft:villager_spawn_egg',
            B: 'minecraft:bell',
            P: 'create:precision_mechanism',
            D: 'create:depot'
        }).id('kubejs:mechanical_crafting/trading_depot_hardcore');

        // 4.7 无限存储单元 Bug 修复 (来自玩家反馈)
        let INF_WATER = Item.of('expatternprovider:infinity_cell', '{record:{"#c":"ae2:f",id:"minecraft:water"}}');
        let INF_COBBLE = Item.of('expatternprovider:infinity_cell', '{record:{"#c":"ae2:i",id:"minecraft:cobblestone"}}');

        // 先移除旧配方
        event.remove({ output: INF_WATER });
        event.remove({ output: INF_COBBLE });

        // 新增有序合成：无限水单元 (3x水桶, 3xHDPE, 2x高光玻璃, 1x64k组件)
        event.shaped(INF_WATER, [
            'WPW',
            'GCG',
            'PWP'
        ], {
            W: 'minecraft:water_bucket',
            P: 'mekanism:hdpe_pellet',
            G: 'ae2:quartz_vibrant_glass',
            C: 'ae2:cell_component_64k'
        }).id('kubejs:shaped/infinity_cell_water');

        // 新增有序合成：无限圆石单元 (1x地壳碎片, 2x水桶, 3xHDPE, 2x高光玻璃, 1x64k组件)
        event.shaped(INF_COBBLE, [
            'WPW',
            'GCG',
            'PTP'
        ], {
            W: 'minecraft:water_bucket',
            P: 'mekanism:hdpe_pellet',
            G: 'ae2:quartz_vibrant_glass',
            C: 'ae2:cell_component_64k',
            T: 'alexscaves:tectonic_shard'
        }).id('kubejs:shaped/infinity_cell_cobblestone');
    }
});
// IE 蜂蜜配方共用流体标签：普通水或污染水均可，消耗量相同。
ServerEvents.tags('fluid', event => {
    event.add('kubejs:industrial_honey_polluted_water', ['minecraft:water', 'adpother:polluted_water_still']);
});
