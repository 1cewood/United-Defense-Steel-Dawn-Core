// priority: 5
// 文件名: server_scripts/integrated_tech_and_recipes.js
// 描述: 统合了 Alex's Caves 深度工业化整合与全系科技线加工流程

ServerEvents.recipes(event => {

    // ==============================================================================
    // [模块一] 深度 AC 整合 (原 advanced_ac_integration.js)
    // 涵盖塑料、RS电路、通量粉、深海合金、核废料回收及 Mek/IE/Create 互通
    // ==============================================================================
    {
        // 简化 Mekanism 灌注函数调用 (改为 let 修复热重载报错)
        let infusion = event.recipes.mekanism.metallurgic_infusing;

        // 1. 工业塑料互通
        // Alex 聚合物板与 IE 工程塑胶板之间原有的一对一辊压互转已移除。
        // 新的高损耗回收与 IE/Mek 工业塑料互转统一定义在 duroplast_automation.js。

        // 2. RS 处理器替代方案
        event.shaped('4x refinedstorage:advanced_processor', [' B ', 'RHR', ' S '], { B: 'refinedstorage:processor_binding', R: 'minecraft:redstone', H: 'alexscaves:holocoder', S: 'refinedstorage:silicon' }).id('kubejs:crafting/holocoder_to_advanced_processor');
        event.shaped('4x refinedstorage:improved_processor', [' B ', 'RTR', ' S '], { B: 'refinedstorage:processor_binding', R: 'minecraft:redstone', T: 'alexscaves:telecore', S: 'refinedstorage:silicon' }).id('kubejs:crafting/telecore_to_improved_processor');

        // 3. 通量粉尘提取 (赤钕)
        event.recipes.create.milling([Item.of('fluxnetworks:flux_dust').withChance(0.5), Item.of('minecraft:redstone').withChance(0.8), Item.of('alexscaves:scarlet_neodymium_ingot').withChance(0.8)], 'alexscaves:scarlet_neodymium_ingot').id('kubejs:milling/scarlet_neo_to_flux');

        // 4. 深海合金工艺
        event.recipes.create.mixing('2x refinedstorage:quartz_enriched_iron', ['minecraft:iron_ingot', 'alexscaves:abyssmarine', 'minecraft:quartz']).heated().id('kubejs:mixing/abyssmarine_to_enriched_iron');
        event.recipes.create.mixing('refinedstorage:quartz_enriched_iron', ['minecraft:iron_ingot', '2x alexscaves:abyssmarine']).heated().id('kubejs:mixing/pure_abyssmarine_to_enriched_iron');

        // 5. 毒化废料回收 (低效鼓风洗涤：25% 铀出率，无污染)
        event.recipes.create.splashing(
            [
                Item.of('immersiveengineering:nugget_uranium').withChance(0.25), 
                Item.of('minecraft:slime_ball').withChance(0.05), 
                Item.of('alexscaves:toxic_paste').withChance(0.5)
            ], 
            'alexscaves:toxic_paste'
        ).id('kubejs:splashing/toxic_paste_to_uranium');

        // 5.1 毒化废料回收 (高效搅拌洗涤：100% 铀出率，伴随重度污水)
        event.recipes.create.mixing(
            [
                'immersiveengineering:nugget_uranium', // 100% 产出
                Item.of('minecraft:slime_ball').withChance(0.05), 
                Item.of('alexscaves:toxic_paste').withChance(0.5),
                Fluid.of('adpother:polluted_water_still', 100) // 100mb 污水副产物
            ], 
            [
                'alexscaves:toxic_paste', 
                Fluid.of('minecraft:water', 100) // 消耗 100mb 纯水
            ]
        ).id('kubejs:mixing/toxic_paste_washing_with_pollution');

        // 1. 肥皂洗涤工业污水 (肥皂 90% 概率回收，精准卡死灰烬永动循环)
        event.recipes.create.mixing(
            [
                Item.of('supplementaries:soap').withChance(0.9),                
                Item.of('mekanism:dust_charcoal').withChance(0.01),             
                Item.of('immersiveengineering:dust_sulfur').withChance(0.01),   
                Item.of('supplementaries:ash').withChance(0.05)                 
            ],
            [
                'supplementaries:soap',
                Fluid.of('adpother:polluted_water_still', 100)
            ]
        ).heated().id('kubejs:mixing/polluted_water_purification_with_soap');

        // 在 server_scripts 中添加
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: 'supplementaries:ash' },
            results: [ 
                { base_ingredient: { item: 'immersiveengineering:slag' }, count: 2 } 
            ], // 注意这里改成了 results，并且外面加了 [] 数组符号
            fluid: { tag: 'forge:polluted_water', amount: 500 },
            energy: 6400
        }).id('factory:ie/bottling_machine/polluted_water_flocculation');

        // Create 工作盆加热絮凝：与 IE 灌装机保持相同物料产率。
        event.recipes.create.mixing(
            '2x immersiveengineering:slag',
            [
                'supplementaries:ash',
                Fluid.of('adpother:polluted_water_still', 500)
            ]
        ).heated().id('factory:create/mixing/polluted_water_flocculation');

        // 2. 炼油厂的酸性溶剂萃取：炉渣为常驻催化剂。
        event.custom({
            type: 'immersiveengineering:refinery',
            result: { fluid: 'alexscaves:acid', amount: 50 }, 
            catalyst: { tag: 'forge:slag' },
            input0: { tag: 'forge:polluted_water', amount: 200 }, 
            input1: { tag: 'forge:creosote', amount: 50 },        
            energy: 12000
        }).id('factory:ie/refinery/polluted_water_to_acid');

        // Create 加热萃取：炉渣有 99% 概率返还。
        event.recipes.create.mixing(
            [
                Fluid.of('alexscaves:acid', 50),
                Item.of('immersiveengineering:slag').withChance(0.99)
            ],
            [
                'immersiveengineering:slag',
                Fluid.of('adpother:polluted_water_still', 200),
                Fluid.of('immersiveengineering:creosote', 50)
            ]
        ).heated().id('factory:create/mixing/polluted_water_to_acid');

        // 3. Mekanism 电解分离器 (极高能耗，8倍耗电)
        event.custom({
            type: 'mekanism:separating',
            input: { amount: 10, fluid: 'adpother:polluted_water_still' },
            leftGasOutput: { amount: 8, gas: 'mekanism:hydrogen' }, 
            rightGasOutput: { amount: 2, gas: 'mekanism:sulfur_dioxide' }, 
            energyRequired: 3200 
        }).id('factory:mekanism/separating/polluted_water_electrolysis');

        // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { ingredient: { item: 'mekanism:bio_fuel' } },
        //     fluidInput: { amount: 100, fluid: 'adpother:polluted_water_still' },
        //     gasInput: { amount: 50, gas: 'mekanism:oxygen' }, // 曝气充氧
        //     itemOutput: { item: 'minecraft:slime_ball' }, // 产出粘液球
        //     gasOutput: { amount: 100, gas: 'mekanism:water_vapor' }, // 排放无害水蒸气
        //     duration: 120,
        //     energyRequired: 1500
        // }).id('factory:mekanism/prc/polluted_water_bio_filtration');
        event.custom({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { item: 'mekanism:bio_fuel' } },
            fluidInput: { amount: 100, fluid: 'adpother:polluted_water_still' },
            gasInput: { amount: 50, gas: 'mekanism:oxygen' }, // 曝气充氧
            itemOutput: { item: 'minecraft:slime_ball' }, // 产出粘液球
            gasOutput: { amount: 100, gas: 'mekanism:water_vapor' }, // 排放无害水蒸气
            duration: 120,
            energyRequired: 1500
        }).id('factory:mekanism/prc/polluted_water_bio_filtration');

        // 6. 生物燃料转化
        event.recipes.create.mixing('createaddition:biomass', ['alexscaves:guano', '2x minecraft:sugar', Fluid.of('minecraft:water', 250)]).id('kubejs:mixing/guano_to_biomass');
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
        infusion('create:tree_fertilizer', '#minecraft:saplings', '80x mekanism:redstone').id('kubejs:infusing/sapling_to_fertilizer');
        infusion('minecraft:shroomlight', 'minecraft:pumpkin', '10x mekanism:fungi').id('kubejs:infusing/pumpkin_to_shroomlight');

        // 8. 黑曜石与岩浆块处理
        event.recipes.mekanism.enriching('minecraft:obsidian', 'minecraft:magma_block').id('kubejs:enriching/magma_to_obsidian');
        event.recipes.create.mixing(
            ['minecraft:obsidian', '9x minecraft:packed_ice'],
            ['minecraft:blue_ice', Fluid.of('minecraft:lava', 1000)]
        ).superheated().id('kubejs:mixing/efficient_obsidian');
        event.recipes.mekanism.metallurgic_infusing('minecraft:obsidian', 'minecraft:basalt', '10x mekanism:refined_obsidian').id('kubejs:infusing/basalt_to_obsidian');

        // 9. 军旗保底转换
        event.shapeless('kubejs:fungal_battle_standard', ['majruszsdifficulty:undead_battle_standard']).id('kubejs:shapeless/undead_to_fungal_standard');

        // 10. 烈焰棒工业化量产
        event.recipes.create.mixing('minecraft:blaze_rod', ['#forge:rods/steel', '2x #forge:dusts/sulfur']).heated().id('kubejs:create/mixing/steel_to_blaze_rod');

        // IE 电弧炉：删除旧的“铁棒 + Radrock”路线，改用 Alex's Caves 硫作为主反应物。
        // 1x Sulfur + 4x IE Steel Rod -> 4x Blaze Rod。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'minecraft:blaze_rod', count: 4 }
            ],
            input: { item: 'alexscaves:sulfur' },
            additives: [
                {
                    base_ingredient: { item: 'immersiveengineering:stick_steel' },
                    count: 4
                }
            ],
            time: 800,
            energy: 409600
        }).id('kubejs:ie/arc_furnace/sulfur_steel_to_blaze_rods');

        event.recipes.mekanism.combining('minecraft:blaze_rod', '#forge:rods/steel', '4x #forge:dusts/sulfur').id('kubejs:mekanism/combining/steel_to_blaze_rod');

        // 11. 回响碎片合成路线
        event.recipes.create.mixing('minecraft:echo_shard', ['minecraft:amethyst_shard', '2x alexscaves:pure_darkness']).superheated().id('kubejs:create/mixing/amethyst_to_echo_shard');
        event.recipes.mekanism.combining('minecraft:echo_shard', 'minecraft:amethyst_shard', '4x alexscaves:pure_darkness').id('kubejs:mekanism/combining/amethyst_to_echo_shard');
        event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'minecraft:echo_shard', count: 12 }
        ],
        // 保留原 8 Pure Darkness + 8 紫水晶碎片 + 1 Occult Gem 的整批成本；
        // 用唯一的 Occult Gem 作为单件主输入，避免 8 个 Pure Darkness 在主输入槽中被拆散。
        input: { item: 'alexscaves:occult_gem' },
        additives: [
            {
                base_ingredient: { item: 'alexscaves:pure_darkness' },
                count: 8
            },
            {
                base_ingredient: { item: 'minecraft:amethyst_shard' },
                count: 8
            }
        ],
        time: 1200,
        energy: 614400
        }).id('kubejs:ie/arc_furnace/occult_gem_to_echo_shards');
        }

    // ==============================================================================
    // [模块二] Alex's Caves 科技与生物质提取 (原 alex_tech.js)
    // 涵盖各种洞穴的生物提取、合金重塑、海雪培育及恐龙蛋人工孵化
    // ==============================================================================
    {
        event.remove({ id: 'create_oppenheimered:crushing/crushing_sprinkles' });
        // 移除 Create: Oppenheimered 中过于廉价的酸液与裂变核心配方。
        event.remove({ id: 'create_oppenheimered:mixing/sulfuric_acid' });
        event.remove({ id: 'create_oppenheimered:compacting/nuclear_fissile_core' });
        // JEI 中显示的旧核裂变酸液配方实际 ID 是 nuclear_fission_uranium；一并明确移除。
        event.remove({ id: 'create_oppenheimered:compacting/nuclear_fission_uranium' });

        // 核废料酸液回收：3 未精炼废料经 Create 盆式挤压 + 超级加热，
        // 输出 270 mB Alex's Caves 酸液与 3 个黏液球。
        event.recipes.create.compacting(
            [
                Fluid.of('alexscaves:acid', 270),
                '3x minecraft:slime_ball'
            ],
            '3x alexscaves:unrefined_waste'
        ).superheated().id('kubejs:create/compacting/unrefined_waste_to_acid');

        // Alex's Caves 酸液：125 mB 硫酸 + 125 mB 水 + 3 冰 + 1 Toxic Paste -> 250 mB Acid
        event.recipes.create.mixing(
            Fluid.of('alexscaves:acid', 250),
            [
                Fluid.of('mekanism:sulfuric_acid', 125),
                Fluid.of('minecraft:water', 125),
                '3x minecraft:ice',
                'alexscaves:toxic_paste'
            ]
        ).id('kubejs:create/mixing/sulfuric_acid_to_alexscaves_acid');
        // 改为 let
        let ID = {
            galena: 'alexscaves:galena', swarf: 'alexscaves:metal_swarf', scrap: 'alexscaves:scrap_metal', rusty_scrap: 'alexscaves:rusty_scrap_metal',
            iron_nugget: 'minecraft:iron_nugget', copper_nugget: 'create:copper_nugget', zinc_nugget: 'create:zinc_nugget', gold_nugget: 'minecraft:gold_nugget',
            lead_nugget: 'mekanism:nugget_lead', tin_nugget: 'mekanism:nugget_tin', osmium_nugget: 'mekanism:nugget_osmium'
        };

        // 1. 基础生物质提取 (海带、腐肉、生肉榨汁)
        event.recipes.create.crushing([Item.of('mekanism:bio_fuel', 9), Item.of('mekanism:bio_fuel', 3).withChance(0.5)], 'minecraft:dried_kelp_block').id('kubejs:create/crushing/kelp_block_to_bio_fuel');
        event.recipes.create.mixing('24x mekanism:bio_fuel', ['#minecraft:leaves', Fluid.of('mekanism:nutritional_paste', 500)]).heated().id('kubejs:create/mixing/organic_stew_to_bio_fuel');
        event.custom({ type: 'immersiveengineering:squeezer', result: { base_ingredient: { item: 'mekanism:bio_fuel' }, count: 6 }, input: { tag: 'alexscaves:raw_meats' }, energy: 6400 }).id('kubejs:ie/squeezer/raw_meat_to_bio_fuel');
        event.custom({ type: 'immersiveengineering:squeezer', result: { base_ingredient: { item: 'mekanism:bio_fuel' }, count: 3 }, input: { item: 'minecraft:rotten_flesh' }, energy: 4800 }).id('kubejs:ie/squeezer/rotten_flesh_to_bio_fuel');
        event.custom({ type: 'immersiveengineering:squeezer', result: { base_ingredient: { item: 'mekanism:bio_fuel' }, count: 6 }, input: { item: 'minecraft:poisonous_potato' }, energy: 6400 }).id('kubejs:ie/squeezer/poisonous_potato_to_bio_fuel');

        // Create 工作盆挤压：不需要加热，每条均比 IE 挤压机少产 1 个生物燃料。
        event.recipes.create.compacting(
            '5x mekanism:bio_fuel',
            '#alexscaves:raw_meats'
        ).id('kubejs:create/compacting/raw_meat_to_bio_fuel');
        event.recipes.create.compacting(
            '2x mekanism:bio_fuel',
            'minecraft:rotten_flesh'
        ).id('kubejs:create/compacting/rotten_flesh_to_bio_fuel');
        event.recipes.create.compacting(
            '5x mekanism:bio_fuel',
            'minecraft:poisonous_potato'
        ).id('kubejs:create/compacting/poisonous_potato_to_bio_fuel');

        // 2. 远古肥料与煤类液化成原油：人工合成只作为油井的补充路线。
        // IE 基准折算：1 远古肥料 = 10 mB 原油，1 煤类 = 5 mB 原油；辅助油只作为工艺载体。
        // Create 超级加热：32 肥料 + 4 煤类 + 50 mB 油料 -> 170 mB 原油。
        // 三种油料完全等价，分别注册以避免流体标签兼容问题。
        // 直接遍历油料列表，不声明共享变量；避免 Rhino/KubeJS 热重载或旧版脚本合并时出现变量重声明。
        [
            { key: 'creosote', fluid: 'immersiveengineering:creosote' },
            { key: 'plantoil', fluid: 'immersiveengineering:plantoil' },
            { key: 'seed_oil', fluid: 'createaddition:seed_oil' }
        ].forEach(oil => {
            event.recipes.create.mixing(
                Fluid.of('immersivepetroleum:crudeoil', 170),
                [
                    '32x alexscaves:fertilizer',
                    '4x #minecraft:coals',
                    Fluid.of(oil.fluid, 50)
                ]
            ).superheated().id(`kubejs:create/mixing/fertilizer_to_crudeoil_${oil.key}`);
        });

        // IE 挤压机：4 肥料 -> 20 mB 原油 + 1 矿渣。
        // IE 挤压机单配方处理时间固定约 80 tick，本配方产能约 5 mB/s；
        // 不修改全局 squeezer.timeModifier，避免连带拖慢整合包内其它挤压机配方。
        event.custom({
            type: 'immersiveengineering:squeezer',
            fluid: {
                fluid: 'immersivepetroleum:crudeoil',
                amount: 20
            },
            input: {
                base_ingredient: { item: 'alexscaves:fertilizer' },
                count: 4
            },
            result: {
                base_ingredient: { item: 'immersiveengineering:slag' },
                count: 1
            },
            energy: 10240
        }).id('kubejs:ie/squeezer/fertilizer_to_crudeoil');

        // IE 搅拌机是 Create 路线的批量升级版（两步单固体链）：
        //   1) 75 mB 任意辅助油料 + 6 煤类   -> 75 mB 载煤油浆
        //   2) 75 mB 载煤油浆   + 32 肥料    -> 350 mB 原油
        // 注意：IE 1.20.1 的 MixerRecipe 流体输入使用 FluidTagInput，只接受 tag + amount，
        // 不能像 Create 那样直接写 fluid: 'modid:fluid'。此前三条配方因此被 IE 拒绝，JEI 中完全消失。
        // 三种合法油料统一放入 kubejs:crudeoil_multiplier_oils 流体标签。
        //
        // 原配方一条同时吃"4 煤 + 32 肥料"两种固体：只要其中一种断供，另一种就会
        // 继续灌满搅拌机的 8 个通用物品槽（MixerLogic.NUM_SLOTS = 8），正确的试剂
        // 便再也插不进去，配方永久无法匹配。拆成两条各自只吃一种粉末的配方后，
        // 每台机器只接受一种固体，从根本上消除互堵。
        // 受 IE 内部罐只能输出"最后加入的流体"这一行为限制，中间产物不能在单台
        // 机器里停留，因此两步必须由两台搅拌机串联（前一台背面接后一台流体输入面）。
        //
        // 350 mB 原油严格来自 32 肥料（320 mB）与 6 煤类（30 mB）的固定价值之和。
        // 相较旧批量，物料与两段能耗均缩小一半；处理 tick 数随流体输出量变化。
        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [
                {
                    base_ingredient: { tag: 'minecraft:coals' },
                    count: 6
                }
            ],
            result: {
                fluid: 'kubejs:coal_loaded_carrier_oil',
                amount: 75
            },
            fluid: {
                tag: 'kubejs:crudeoil_multiplier_oils',
                amount: 75
            },
            energy: 115200
        }).id('kubejs:ie/mixer/crudeoil_carrier_slurry');

        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [
                {
                    base_ingredient: { item: 'alexscaves:fertilizer' },
                    count: 32
                }
            ],
            result: {
                fluid: 'immersivepetroleum:crudeoil',
                amount: 350
            },
            fluid: {
                tag: 'kubejs:crudeoil_multiplier_slurry',
                amount: 75
            },
            energy: 115200
        }).id('kubejs:ie/mixer/fertilizer_to_crudeoil');

        // IE 直制煤油：煤类先用清水调浆，再经高压精炼产出加压煤料。煤料使用独立物品，
        // 避免直制煤油与载煤油浆在同一批煤类和辅助油上同时匹配。
        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [
                {
                    base_ingredient: { tag: 'minecraft:coals' },
                    count: 32
                }
            ],
            fluid: { tag: 'minecraft:water', amount: 200 },
            result: { fluid: 'kubejs:coal_water_slurry', amount: 200 },
            energy: 32000
        }).id('kubejs:ie/mixer/coal_water_slurry');

        event.custom({
            type: 'immersivepetroleum:hydrotreater',
            input: { tag: 'kubejs:coal_water_slurry', amount: 200 },
            secondary_input: { tag: 'minecraft:water', amount: 100 },
            result: { fluid: 'adpother:polluted_water_still', amount: 300 },
            secondary_result: {
                chance: '1.0',
                count: 8,
                item: 'kubejs:pressurized_coal_feedstock'
            },
            time: 100,
            energy: 8000
        }).id('kubejs:ip/hydrotreater/pressurized_coal_feedstock');

        // 每份加压煤料折合 4 个煤类，末段仍消耗 5 mB 辅助油并产出 5 mB 煤油。
        // 沿用原版 IE 搅拌机的单位产量能耗：3200 FE / 500 mB，折算 5 mB 为 32 FE。
        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [{ item: 'kubejs:pressurized_coal_feedstock' }],
            result: {
                fluid: 'immersivepetroleum:kerosene',
                amount: 5
            },
            fluid: {
                tag: 'kubejs:crudeoil_multiplier_oils',
                amount: 5
            },
            energy: 32
        }).id('kubejs:ie/mixer/coal_to_kerosene');

        // Create 不接受此处的 IE 流体标签输入，三种辅助油分别注册；要求超级加热。
        // 16 煤 + 16 mB 辅助油 -> 4 mB 煤油。
        [
            { key: 'creosote', fluid: 'immersiveengineering:creosote' },
            { key: 'plantoil', fluid: 'immersiveengineering:plantoil' },
            { key: 'seed_oil', fluid: 'createaddition:seed_oil' }
        ].forEach(oil => {
            event.recipes.create.mixing(
                Fluid.of('immersivepetroleum:kerosene', 4),
                [
                    '16x #minecraft:coals',
                    Fluid.of(oil.fluid, 16)
                ]
            ).superheated().id(`kubejs:create/mixing/coal_to_kerosene_${oil.key}`);
        });

        // 3. 放射性物质处理
        event.custom({
            type: "mekanism:oxidizing",
            input: { ingredient: { item: "alexscaves:charred_remnant" } },
            output: { amount: 500, gas: "mekanism:nuclear_waste" }
        }).id('kubejs:mekanism/oxidizing/charred_remnant_to_nuclear_waste');
        event.blasting('alexscaves:charred_remnant', 'alexscaves:fissile_core').xp(5.0).id('kubejs:blasting/fissile_core_to_charred_remnant');
        event.custom({
            type: "mekanism:reaction",
            itemInput: { ingredient: { item: "alexscaves:fissile_core" } },
            fluidInput: { amount: 1000, fluid: "minecraft:water" },
            gasInput: { amount: 100, gas: "mekanism:oxygen" },
            itemOutput: { item: "alexscaves:charred_remnant" },
            gasOutput: { amount: 250, gas: "mekanism:nuclear_waste" },
            duration: 300,
            energyRequired: 2048
        }).id('kubejs:mekanism/prc/fissile_core_quenching');

        // 4. 磁场洞穴 (钕合金逻辑修正与机器转化)
        event.remove({ output: 'alexscaves:azure_neodymium_ingot' });
        event.remove({ output: 'alexscaves:scarlet_neodymium_ingot' });
        
        event.recipes.create.splashing([Item.of('superbwarfare:galena').withChance(0.2)], 'alexscaves:galena').id('kubejs:splashing/galena');
        event.recipes.create.crushing(Item.of(ID.swarf, 2), ID.galena).id('kubejs:crushing/alexscaves_galena_to_swarf');
        // 铁粒必出（100%），铜粒 60%，锌粒 20%
        event.recipes.create.splashing([Item.of(ID.iron_nugget), Item.of(ID.copper_nugget).withChance(0.6), Item.of(ID.zinc_nugget).withChance(0.2)], ID.swarf).id('kubejs:splashing/alexscaves_swarf_washing');
        event.recipes.create.mixing([Item.of(ID.lead_nugget).withChance(0.8), Item.of(ID.tin_nugget).withChance(0.6), Fluid.of('adpother:polluted_water_still', 10)], [ID.scrap, Fluid.of('alexscaves:acid', 10)]).heated().id('kubejs:mixing/scrap_metal_separation');
        event.recipes.create.mixing([Item.of(ID.osmium_nugget).withChance(0.6), Item.of(ID.gold_nugget).withChance(0.4), Fluid.of('adpother:polluted_water_still', 10)], [ID.rusty_scrap, Fluid.of('alexscaves:acid', 10)]).heated().id('kubejs:mixing/rusty_scrap_separation');
        
        event.recipes.mekanism.metallurgic_infusing('4x mekanism:alloy_infused', 'alexscaves:scarlet_neodymium_ingot', '10x mekanism:tin').id('kubejs:infusing/scarlet_to_infused_alloy');
        event.recipes.mekanism.metallurgic_infusing('4x mekanism:alloy_reinforced', 'alexscaves:azure_neodymium_ingot', '20x mekanism:tin').id('kubejs:infusing/azure_to_reinforced_alloy');
        event.recipes.mekanism.metallurgic_infusing('mekanism:energy_tablet', 'alexscaves:tesla_bulb', '10x mekanism:gold').id('kubejs:infusing/tesla_to_energy_tablet');
        event.recipes.mekanism.metallurgic_infusing('4x mekanism:basic_control_circuit', 'alexscaves:holocoder', '20x mekanism:redstone').id('kubejs:infusing/holocoder_to_basic_circuit');
        event.recipes.mekanism.metallurgic_infusing('mekanism:elite_control_circuit', 'alexscaves:holocoder', '40x mekanism:diamond').id('kubejs:infusing/holocoder_to_elite_circuit');
        event.recipes.mekanism.metallurgic_infusing('4x mekanism:alloy_atomic', 'alexscaves:heart_of_iron', '80x mekanism:refined_obsidian').id('kubejs:infusing/heart_of_iron_to_atomic_alloy');

        event.shaped('mekanism:digital_miner', ['ACA', 'ESE', 'QTQ'], { A: 'mekanism:alloy_atomic', C: 'mekanism:basic_control_circuit', E: 'mekanism:energy_tablet', S: 'mekanism:steel_casing', Q: 'alexscaves:quarry_smasher', T: 'mekanism:teleportation_core' }).id('kubejs:shaped/alex_quarry_to_digital_miner');
        // Create 平行路线：精密构件替代基础控制电路；采石粉碎者、原子合金和传送核心门槛不变。
        event.shaped('mekanism:digital_miner', ['ACA', 'ESE', 'QTQ'], { A: 'mekanism:alloy_atomic', C: 'create:precision_mechanism', E: 'mekanism:energy_tablet', S: 'mekanism:steel_casing', Q: 'alexscaves:quarry_smasher', T: 'mekanism:teleportation_core' }).id('kubejs:shaped/alex_quarry_to_digital_miner_precision_mechanism');
        event.shaped('mekanism:robit', [' N ', ' E ', ' C '], { N: 'alexscaves:notor_gizmo', E: 'mekanism:energy_tablet', C: 'mekanism:personal_chest' }).id('kubejs:shaped/notor_gizmo_to_robit');

        event.shaped('alexscaves:azure_neodymium_ingot', ['RRR', 'III', '   '], { R: 'alexscaves:raw_azure_neodymium', I: 'minecraft:iron_ingot' }).id('kubejs:shaped/azure_neodymium_ingot_standard');
        event.shaped('alexscaves:scarlet_neodymium_ingot', ['RRR', 'III', '   '], { R: 'alexscaves:raw_scarlet_neodymium', I: 'minecraft:iron_ingot' }).id('kubejs:shaped/scarlet_neodymium_ingot_standard');
        // Remove Create: Oppenheimered's duplicate versions and keep the KubeJS
        // recipes as the canonical routes. Each refining batch leaves one CTD slag scrap.
        event.remove({ id: 'create_oppenheimered:mixing/azure_neodymium' });
        event.remove({ id: 'create_oppenheimered:mixing/scarlet_neodymium' });
        event.recipes.create.mixing(
            ['alexscaves:azure_neodymium_ingot', 'create_tank_defenses:slag_scraps'],
            [Item.of('alexscaves:raw_azure_neodymium', 2), Item.of('minecraft:iron_ingot', 2), 'minecraft:gold_nugget']
        ).heated().id('kubejs:mixing/azure_neodymium_ingot_refined');
        event.recipes.create.mixing(
            ['alexscaves:scarlet_neodymium_ingot', 'create_tank_defenses:slag_scraps'],
            [Item.of('alexscaves:raw_scarlet_neodymium', 2), Item.of('minecraft:iron_ingot', 2), 'minecraft:gold_nugget']
        ).heated().id('kubejs:mixing/scarlet_neodymium_ingot_refined');

        event.shapeless('9x alexscaves:azure_neodymium_ingot', 'alexscaves:block_of_azure_neodymium').id('kubejs:disassemble/azure_neodymium_block');
        event.shapeless('9x alexscaves:scarlet_neodymium_ingot', 'alexscaves:block_of_scarlet_neodymium').id('kubejs:disassemble/scarlet_neodymium_block');
        event.shaped('alexscaves:block_of_azure_neodymium', ['AAA', 'AAA', 'AAA'], { A: 'alexscaves:azure_neodymium_ingot' }).id('kubejs:assemble/azure_neodymium_block');
        event.shaped('alexscaves:block_of_scarlet_neodymium', ['SSS', 'SSS', 'SSS'], { S: 'alexscaves:scarlet_neodymium_ingot' }).id('kubejs:assemble/scarlet_neodymium_block');

        // 5. 原始/腐化/异家/深渊杂项
        // 已删除：营养糊热搅拌产出 5 mB 生物柴油（原为无 ID 的 Create 搅拌配方，JEI 中显示为 create:kjs/5hjpzjplm66pyh1b1x84g8lw6）。

        // 营养糊直接压制生物质：提高营养糊消耗，并产生工业污水副产物。
        event.recipes.create.compacting(
            [
                'createaddition:biomass',
                Fluid.of('adpother:polluted_water_still', 100)
            ],
            [Fluid.of('mekanism:nutritional_paste', 250)]
        ).id('kubejs:create/compacting/nutritional_paste_to_biomass_with_wastewater');

        // 真菌生物质盐析：1 真菌生物质 + 25 mB 盐水 -> 1 Create Addition 生物质 + 25 mB 污水。
        event.recipes.create.mixing(
            [
                'createaddition:biomass',
                Fluid.of('adpother:polluted_water_still', 25)
            ],
            [
                'spore:biomass',
                Fluid.of('mekanism:brine', 25)
            ]
        ).id('kubejs:create/mixing/spore_biomass_brine_conversion');
        event.shapeless('minecraft:slime_ball', ['alexscaves:pewen_sap', 'alexscaves:pewen_sap', 'alexscaves:pewen_sap']).id('kubejs:shapeless/pewen_sap_to_slimeball');

        // Pewen 培育：营养糊热搅拌，使树苗可持续产出枝条
        event.recipes.create.mixing(
            [
                'alexscaves:pewen_sapling',
                'alexscaves:pewen_branch',
                Item.of('alexscaves:pewen_branch').withChance(0.50)
            ],
            [
                'alexscaves:pewen_sapling',
                Fluid.of('mekanism:nutritional_paste', 500)
            ]
        ).heated().id('kubejs:create/mixing/pewen_sapling_nutritional_cultivation');

        // 使用树木肥料强化培育：固定 3 枝条，并有 50% 概率额外增殖 1 株树苗
        event.recipes.create.mixing(
            [
                'alexscaves:pewen_sapling',
                Item.of('alexscaves:pewen_sapling').withChance(0.50),
                '3x alexscaves:pewen_branch'
            ],
            [
                'alexscaves:pewen_sapling',
                'create:tree_fertilizer',
                Fluid.of('mekanism:nutritional_paste', 500)
            ]
        ).heated().id('kubejs:create/mixing/pewen_sapling_fertilized_cultivation');

        // Pewen 木材热压：木材转回原木，并有 50% 概率析出树液。
        // Create 的“加热辊压”使用带热源要求的 Basin Compacting（机械手压盆）实现。
        event.recipes.create.compacting(
            [
                'alexscaves:pewen_log',
                Item.of('alexscaves:pewen_sap').withChance(0.50)
            ],
            'alexscaves:pewen_wood'
        ).heated().id('kubejs:create/compacting/heated_pewen_wood_to_log_and_sap');
        // ===== Pewen 树脂跨科技线工业提取 =====
        // Mekanism 体积小、自动化方便，因此以低于 Create 标准产率的方式提取。
        event.custom({
            type: 'mekanism:sawing',
            input: { amount: 2, ingredient: { item: 'alexscaves:pewen_log' } },
            mainOutput: { item: 'alexscaves:pewen_sap' }
        }).id('kubejs:mekanism/sawing/pewen_log_to_sap_reduced');

        event.custom({
            type: 'mekanism:sawing',
            input: { amount: 3, ingredient: { item: 'alexscaves:pewen_wood' } },
            mainOutput: { item: 'alexscaves:pewen_sap', count: 2 }
        }).id('kubejs:mekanism/sawing/pewen_wood_to_sap_reduced');

        event.custom({
            type: 'mekanism:crushing',
            input: { amount: 3, ingredient: { item: 'alexscaves:pewen_sapling' } },
            output: { item: 'alexscaves:pewen_sap' }
        }).id('kubejs:mekanism/crushing/pewen_sapling_to_sap_reduced');

        // IE 工业挤压机：大批量进料获得约 4%~5% 的产率奖励，同时排放工业污水。
        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { base_ingredient: { item: 'alexscaves:pewen_log' }, count: 32 },
            result: { base_ingredient: { item: 'alexscaves:pewen_sap' }, count: 50 },
            fluid: { fluid: 'adpother:polluted_water_still', amount: 320 },
            energy: 204800
        }).id('kubejs:ie/squeezer/pewen_log_to_sap_bulk');

        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { base_ingredient: { item: 'alexscaves:pewen_wood' }, count: 24 },
            result: { base_ingredient: { item: 'alexscaves:pewen_sap' }, count: 50 },
            fluid: { fluid: 'adpother:polluted_water_still', amount: 240 },
            energy: 153600
        }).id('kubejs:ie/squeezer/pewen_wood_to_sap_bulk');

        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { base_ingredient: { item: 'alexscaves:pewen_branch' }, count: 48 },
            result: { base_ingredient: { item: 'alexscaves:pewen_sap' }, count: 50 },
            fluid: { fluid: 'adpother:polluted_water_still', amount: 480 },
            energy: 307200
        }).id('kubejs:ie/squeezer/pewen_branch_to_sap_bulk');

        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { base_ingredient: { item: 'alexscaves:pewen_sapling' }, count: 60 },
            result: { base_ingredient: { item: 'alexscaves:pewen_sap' }, count: 21 },
            fluid: { fluid: 'adpother:polluted_water_still', amount: 600 },
            energy: 384000
        }).id('kubejs:ie/squeezer/pewen_sapling_to_sap_bulk');
        event.recipes.create.splashing('3x createaddition:biomass', 'alexscaves:stripped_pewen_log').id('kubejs:splashing/biomass');

        // ===== 异常增生恐龙组织 / Heavy Bone 工业增殖 =====
        // 各恐龙蛋保留不同生物量价值；Create 路线同时产骨并有 99% 概率返还突变心脏。
        let abnormalDinosaurCultures = [
            { key: 'vallumraptor',   egg: 'alexscaves:vallumraptor_egg',   tissue: 3 },
            { key: 'subterranodon',  egg: 'alexscaves:subterranodon_egg',  tissue: 5 },
            { key: 'grottoceratops', egg: 'alexscaves:grottoceratops_egg', tissue: 9 },
            { key: 'tremorsaurus',   egg: 'alexscaves:tremorsaurus_egg',   tissue: 12 },
            { key: 'relicheirus',    egg: 'alexscaves:relicheirus_egg',    tissue: 15 },
            { key: 'atlatitan',      egg: 'alexscaves:atlatitan_egg',      tissue: 24 }
        ];

        abnormalDinosaurCultures.forEach(culture => {
            event.recipes.create.mixing(
                [
                    Item.of('kubejs:abnormal_dinosaur_tissue', culture.tissue),
                    '2x alexscaves:heavy_bone',
                    Item.of('spore:mutated_heart').withChance(0.99)
                ],
                [
                    culture.egg,
                    'spore:mutated_heart',
                    Fluid.of('mekanism:nutritional_paste', 500)
                ]
            ).heated().id(`kubejs:create/mixing/abnormal_dinosaur_tissue_${culture.key}`);

            // IE 电弧炉高通量路线：同一种蛋 + 6 Mutated Fiber，组织产量翻倍，但不产 Heavy Bone。
            event.custom({
                type: 'immersiveengineering:arc_furnace',
                results: [
                    { item: 'kubejs:abnormal_dinosaur_tissue', count: culture.tissue * 2 }
                ],
                input: { item: culture.egg },
                additives: [
                    {
                        base_ingredient: { item: 'spore:mutated_fiber' },
                        count: 6
                    }
                ],
                time: 400,
                energy: 204800
            }).id(`kubejs:ie/arc_furnace/abnormal_dinosaur_tissue_${culture.key}`);
        });

        // 动力锯切割：1 异常组织 -> 2 生恐龙肉排。
        event.recipes.create.cutting(
            '2x alexscaves:dinosaur_chop',
            'kubejs:abnormal_dinosaur_tissue'
        ).id('kubejs:create/cutting/abnormal_dinosaur_tissue_to_chops');

        // IE 电弧炉热熟化：1 异常组织 + 1 导热板 -> 3 熟恐龙肉排。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'alexscaves:cooked_dinosaur_chop', count: 3 }
            ],
            input: { item: 'kubejs:abnormal_dinosaur_tissue' },
            additives: [
                {
                    base_ingredient: { item: 'create_tank_defenses:thermal_conductive_plate' },
                    count: 1
                }
            ],
            time: 200,
            energy: 102400
        }).id('kubejs:ie/arc_furnace/abnormal_dinosaur_tissue_cooking');

        // 酸解回收：生/熟恐龙肉均可转化为真菌生物质、Heavy Bone，并排放等量工业污水。
        ['alexscaves:dinosaur_chop', 'alexscaves:cooked_dinosaur_chop'].forEach((chop, index) => {
            event.recipes.create.mixing(
                [
                    '36x spore:biomass',
                    '3x alexscaves:heavy_bone',
                    Fluid.of('adpother:polluted_water_still', 100)
                ],
                [
                    `3x ${chop}`,
                    Fluid.of('alexscaves:acid', 100)
                ]
            ).heated().id(`kubejs:create/mixing/dinosaur_chop_acid_recovery_${index}`);
        });

        event.recipes.mekanism.crushing('8x mekanism:bio_fuel', 'alexscaves:tree_star').id('kubejs:crushing/tree_star_to_bio_fuel');
        // 恐龙肉的 Mek 生物燃料产率由 5 提升到 10。
        event.recipes.mekanism.crushing('10x mekanism:bio_fuel', 'alexscaves:dinosaur_chop').id('kubejs:crushing/dino_meat_to_bio_fuel');


        // 可重复骨材精细研磨：骨材95%返还、砂纸99.9%返还。
        // 注意：目标产量按“单个骨材在95%返还循环中的整个生命周期总期望”计算，
        // 而不是按一次搅拌的产量计算。95%返还意味着平均可处理20次，因此：
        // 单次出1骨粉的概率 = 目标生命周期期望 / 20。
        //
        // 普通/红砂纸 -> 钻石砂纸：
        // Bone Block       8.0 / 9.5  -> 40.0% / 47.5%
        // Small Bone Block 0.5 / 1.5  ->  2.5% /  7.5%
        // Large Bone Block 2.0 / 3.5  -> 10.0% / 17.5%
        // Baleen Bone      3.0 / 5.0  -> 15.0% / 25.0%
        //
        // Alex's Caves 标签按用户确认的实际成员显式展开，保证返还的是投入的同一种骨材，
        // 同时避免标签内容未来变化时意外引入新的高价值可复制方块。
        let reusableBoneGrindingProfiles = [
            { key: 'bone_block', item: 'minecraft:bone_block', standardChance: 0.40, diamondChance: 0.475 },

            // #alexscaves:small_bone_blocks
            { key: 'bone_nodule', item: 'alexscaves:bone_nodule', standardChance: 0.025, diamondChance: 0.075 },
            { key: 'thin_bone', item: 'alexscaves:thin_bone', standardChance: 0.025, diamondChance: 0.075 },
            { key: 'bone_ribs', item: 'alexscaves:bone_ribs', standardChance: 0.025, diamondChance: 0.075 },

            // #alexscaves:large_bone_blocks
            { key: 'hollow_bone', item: 'alexscaves:hollow_bone', standardChance: 0.10, diamondChance: 0.175 },
            { key: 'smooth_bone', item: 'alexscaves:smooth_bone', standardChance: 0.10, diamondChance: 0.175 },

            { key: 'baleen_bone', item: 'alexscaves:baleen_bone', standardChance: 0.15, diamondChance: 0.25 }
        ];

        let standardBoneSandpapers = [
            { id: 'sand_paper', item: 'create:sand_paper' },
            { id: 'red_sand_paper', item: 'create:red_sand_paper' }
        ];

        reusableBoneGrindingProfiles.forEach(profile => {
            standardBoneSandpapers.forEach(paper => {
                event.recipes.create.mixing(
                    [
                        Item.of('minecraft:bone_meal').withChance(profile.standardChance),
                        Item.of(profile.item).withChance(0.95),
                        Item.of(paper.item).withChance(0.999)
                    ],
                    [
                        profile.item,
                        paper.item
                    ]
                ).id(`kubejs:create/mixing/reusable_bone_meal_${profile.key}_${paper.id}`);
            });

            event.recipes.create.mixing(
                [
                    Item.of('minecraft:bone_meal').withChance(profile.diamondChance),
                    Item.of(profile.item).withChance(0.95),
                    Item.of('createaddition:diamond_grit_sandpaper').withChance(0.999)
                ],
                [
                    profile.item,
                    'createaddition:diamond_grit_sandpaper'
                ]
            ).id(`kubejs:create/mixing/reusable_bone_meal_${profile.key}_diamond_grit`);
        });

        // ===== Tube Worm / Bone Worms 骨质资源线 =====
        // 1) 最基础的工作台拆解：1 Tube Worm -> 1 Bone Meal。
        event.shapeless(
            'minecraft:bone_meal',
            ['alexscaves:tube_worm']
        ).id('kubejs:shapeless/tube_worm_to_bone_meal');

        // 2) Create 粉碎轮：固定1骨粉 + 50%额外1骨粉 + 25% Bone Worms。
        event.recipes.create.crushing(
            [
                'minecraft:bone_meal',
                Item.of('minecraft:bone_meal').withChance(0.50),
                Item.of('alexscaves:bone_worms').withChance(0.25)
            ],
            'alexscaves:tube_worm'
        ).id('kubejs:create/crushing/tube_worm_to_bone_products');

        // 3) IE 工业破碎机：纯工业高回收路线，1 Tube Worm -> 3 Bone Meal。
        event.custom({
            type: 'immersiveengineering:crusher',
            input: { item: 'alexscaves:tube_worm' },
            result: {
                base_ingredient: { item: 'minecraft:bone_meal' },
                count: 3
            },
            secondaries: [],
            energy: 6400
        }).id('kubejs:ie/crusher/tube_worm_to_bone_meal');

        // 4) Bone Worms 催化骨材水解。
        // 原版骨块与 Alex's Caves 大型骨块共用同一标签和同一配方。
        // 1 Bone Worms + 1 骨块 + 500mB Water
        // -> 四组独立的 50% x 9 Bone Meal（总期望18骨粉）。骨材与虫均被消耗。
        event.recipes.create.mixing(
            [
                Item.of('minecraft:bone_meal', 9).withChance(0.50),
                Item.of('minecraft:bone_meal', 9).withChance(0.50),
                Item.of('minecraft:bone_meal', 9).withChance(0.50),
                Item.of('minecraft:bone_meal', 9).withChance(0.50)
            ],
            [
                'alexscaves:bone_worms',
                '#kubejs:bone_worm_hydrolysis_blocks',
                Fluid.of('minecraft:water', 500)
            ]
        ).heated().id('kubejs:create/mixing/bone_worms_hydrolysis');

        // 5) Bone Worms 营养增殖：2虫 + 125mB营养糊 -> 3虫 + 50mB污水；无需加热。
        event.recipes.create.mixing(
            [
                '3x alexscaves:bone_worms',
                Fluid.of('adpother:polluted_water_still', 50)
            ],
            [
                '2x alexscaves:bone_worms',
                Fluid.of('mekanism:nutritional_paste', 125)
            ]
        ).id('kubejs:create/mixing/bone_worms_nutritional_growth');

        // ===== Tube Worm 方解石与培育线 =====
        // 1) Create 酸洗脱钙：模拟挖掘 Tube Worm 后暴露出的方解石骨架。
        // 1 Tube Worm + 5mB Alex's Caves Acid -> 1 Calcite + 50%额外1 Calcite + 5mB污水；无需加热。
        event.recipes.create.mixing(
            [
                'minecraft:calcite',
                Item.of('minecraft:calcite').withChance(0.50),
                Fluid.of('adpother:polluted_water_still', 5)
            ],
            [
                'alexscaves:tube_worm',
                Fluid.of('alexscaves:acid', 5)
            ]
        ).id('kubejs:create/mixing/tube_worm_acid_to_calcite');

        // 2) IE 温和酸洗脱钙：不用 Crusher，使用装瓶机以少量红石酸剥离有机组织。
        // 1 Tube Worm + 10mB Redstone Acid -> 2 Calcite。
        // IE 1.20.1 Bottling Machine 的流体输入使用 FluidTagInput，因此这里使用
        // kubejs:redstone_acid_only 标签，并在文件末尾将其精确绑定到 immersiveengineering:redstone_acid。
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: 'alexscaves:tube_worm' },
            results: [
                { base_ingredient: { item: 'minecraft:calcite' }, count: 2 }
            ],
            fluid: { tag: 'kubejs:redstone_acid_only', amount: 10 },
            energy: 3200
        }).id('kubejs:ie/bottling_machine/tube_worm_redstone_acid_decalcification');

        // 3) Mekanism 氧化提纯：Chemical Injection / Purification 路线，避免机械粉碎。
        // 1 Tube Worm + 2 Oxygen -> 2 Calcite。
        event.recipes.mekanismPurifying(
            '2x minecraft:calcite',
            'alexscaves:tube_worm',
            { gas: 'mekanism:oxygen', amount: 2 }
        ).id('kubejs:mekanism/purifying/tube_worm_to_calcite');

        // 4) Muck 基质自然增殖：骨块与水作为培养基骨架/介质并100%返还。
        // 1 Tube Worm + 3 Muck + 1 Bone Block + 500mB Water
        // -> 2 Tube Worm + 1 Bone Block + 500mB Water。
        event.recipes.create.mixing(
            [
                '2x alexscaves:tube_worm',
                'minecraft:bone_block',
                Fluid.of('minecraft:water', 500)
            ],
            [
                'alexscaves:tube_worm',
                '3x alexscaves:muck',
                'minecraft:bone_block',
                Fluid.of('minecraft:water', 500)
            ]
        ).heated().id('kubejs:create/mixing/tube_worm_muck_growth');

        // 5) 营养糊强化增殖：水完全返还，骨块仅有0.1%培养损耗。
        // 1 Tube Worm + 250mB Nutritional Paste + 1 Bone Block + 500mB Water
        // -> 2 Tube Worm + 99.9% Bone Block + 500mB Water。
        event.recipes.create.mixing(
            [
                '2x alexscaves:tube_worm',
                Item.of('minecraft:bone_block').withChance(0.999),
                Fluid.of('minecraft:water', 500)
            ],
            [
                'alexscaves:tube_worm',
                Fluid.of('mekanism:nutritional_paste', 250),
                'minecraft:bone_block',
                Fluid.of('minecraft:water', 500)
            ]
        ).heated().id('kubejs:create/mixing/tube_worm_nutritional_growth');

        // 6) 钙化肿瘤高密度培养：培养水全部转化为污水。
        // 1 Tube Worm + 250mB Nutritional Paste + 1 Calcified Tumor + 500mB Water
        // -> 24 Tube Worm + 500mB Wastewater。
        event.recipes.create.mixing(
            [
                '24x alexscaves:tube_worm',
                Fluid.of('adpother:polluted_water_still', 500)
            ],
            [
                'alexscaves:tube_worm',
                Fluid.of('mekanism:nutritional_paste', 250),
                'spore:calcified_tumor',
                Fluid.of('minecraft:water', 500)
            ]
        ).heated().id('kubejs:create/mixing/tube_worm_calcified_tumor_culture');

        // 7) IE 电弧激活增殖：高能、无流体批量路线。
        // 1 Calcified Tumor + 1 Tube Worm -> 32 Tube Worm。
        // 为匹配显著提高的批量产率，将总能耗提高到 409600 IF。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'alexscaves:tube_worm', count: 32 }
            ],
            input: { item: 'spore:calcified_tumor' },
            additives: [
                { base_ingredient: { item: 'alexscaves:tube_worm' }, count: 1 }
            ],
            time: 200,
            energy: 409600
        }).id('kubejs:ie/arc_furnace/calcified_tumor_tube_worm_culture');

        // 8) Mekanism 合成机钙化基质增殖：无流体中期路线。
        // 1 Tube Worm + 1 Calcified Tumor -> 16 Tube Worm。
        event.recipes.mekanism.combining(
            '16x alexscaves:tube_worm',
            'alexscaves:tube_worm',
            'spore:calcified_tumor'
        ).id('kubejs:mekanism/combining/calcified_tumor_tube_worm_culture');

        event.recipes.mekanism.crushing('4x mekanism:bio_fuel', 'alexscaves:amber').id('kubejs:crushing/amber_to_bio_fuel');
        ['alexscaves:cycad', 'alexscaves:curly_fern', 'alexscaves:ancient_leaves', 'alexscaves:flytrap'].forEach(plant => { event.recipes.mekanism.crushing('4x mekanism:bio_fuel', plant).id(`kubejs:crushing/bio_fuel_from_${plant.split(':')[1]}`); });
        event.recipes.mekanism.enriching('mekanism:hdpe_pellet', 'alexscaves:tough_hide').id('kubejs:enriching/tough_hide_to_hdpe');

        event.recipes.mekanismPurifying('immersivepetroleum:bitumen', 'alexscaves:toxic_paste', {gas: 'mekanism:oxygen', amount: 2}).id('kubejs:purifying/toxic_paste_to_bitumen');
        event.recipes.create.haunting(Item.of('minecraft:slime_ball').withChance(0.2), 'alexscaves:toxic_paste').id('kubejs:haunting/toxic_paste_to_slime');
        event.recipes.create.mixing([
            'createbigcannons:gunpowder_pinch',
            Item.of('createbigcannons:gunpowder_pinch').withChance(0.5)
        ], ['2x alexscaves:guano', 'create:cinder_flour']).id('kubejs:mixing/guano_to_gunpowder_pinch');
        event.recipes.create.mixing('2x create:tree_fertilizer', ['16x alexscaves:guano', 'minecraft:bone_meal']).id('kubejs:mixing/guano_to_tree_fertilizer');
        event.recipes.create.mixing([Item.of('alexscaves:guano', 8), Item.of('minecraft:fermented_spider_eye').withChance(0.8)], ['minecraft:fermented_spider_eye', 'createaddition:biomass']).id('kubejs:mixing/biomass_to_guano_with_spider_eye');
        event.recipes.mekanism.combining('64x alexscaves:guano', 'createaddition:biomass_pellet_block', 'alexscaves:guano').id('kubejs:combining/biomass_pellet_to_guano_bulk');
        // 飞蛾粉尘仅通过批量洗涤提取矿物粉末，移除原粉碎制萤石粉路线。
        event.recipes.create.splashing([
            'minecraft:glowstone_dust',
            Item.of('mekanism:dust_emerald').withChance(0.20),
            Item.of('mekanism:dust_lapis_lazuli').withChance(0.20),
            Item.of('mekanism:dust_diamond').withChance(0.01)
        ], 'alexscaves:moth_dust').id('kubejs:splashing/moth_dust_to_mineral_dusts');

        // ===== Moth Dust / Peering Coprolith 跨科技线处理 =====
        // 1) Create 粉碎轮：基础机械破碎路线。
        //    1 Peering Coprolith -> 6 Moth Dust + 50% 额外 4 Moth Dust + 2 Gunpowder Pinch。
        event.recipes.create.crushing([
            '6x alexscaves:moth_dust',
            Item.of('alexscaves:moth_dust', 4).withChance(0.5),
            '2x createbigcannons:gunpowder_pinch'
        ], 'alexscaves:peering_coprolith')
        .id('kubejs:create/crushing/peering_coprolith_to_moth_dust');

        // 2) Create 搅拌：少量酚醛树脂用于剥离/溶解粪化石中的发光粉尘。
        //    1 Peering Coprolith + 4 mB Phenolic Resin -> 12 Moth Dust + 1 Porous Coprolith。
        event.recipes.create.mixing([
            '12x alexscaves:moth_dust',
            'alexscaves:porous_coprolith'
        ], [
            'alexscaves:peering_coprolith',
            Fluid.of('immersiveengineering:phenolic_resin', 4)
        ]).id('kubejs:create/mixing/peering_coprolith_resin_extraction');

        // 3) Mekanism 富集仓：纯粉尘产率最高且稳定，不提供副产物。
        //    1 Peering Coprolith -> 10 Moth Dust。
        event.recipes.mekanism.enriching(
            '10x alexscaves:moth_dust',
            'alexscaves:peering_coprolith'
        ).id('kubejs:mekanism/enriching/peering_coprolith_to_moth_dust');

        // 4) Immersive Engineering 工业破碎机：高吞吐粉碎路线。
        //    IE 1.20.1 Crusher 的 input 是普通 Ingredient，不支持输入数量 count。
        //    因此按完全相同的 4:48:8 / 96000 IF 比例拆成单件配方：
        //    1 Peering Coprolith -> 12 Moth Dust + 2 Gunpowder Pinch，耗能 24000 IF。
        //    连续处理 4 个时总产出仍为 48 Moth Dust + 8 Gunpowder Pinch，总耗能 96000 IF。
        event.custom({
            type: 'immersiveengineering:crusher',
            input: { item: 'alexscaves:peering_coprolith' },
            result: {
                base_ingredient: { item: 'alexscaves:moth_dust' },
                count: 12
            },
            secondaries: [
                {
                    chance: 1.0,
                    output: { item: 'createbigcannons:gunpowder_pinch', count: 2 }
                }
            ],
            energy: 24000
        }).id('kubejs:ie/crusher/peering_coprolith_to_moth_dust');

        // 5) Create 缠魂：Porous Coprolith 的幽匿转化。
        //    三个概率输出均为 Create 标准独立概率判定。
        event.recipes.create.haunting([
            Item.of('alexscaves:guanostone').withChance(0.5),
            Item.of('alexscaves:guano_block').withChance(0.5),
            Item.of('alexscaves:peering_coprolith').withChance(0.01)
        ], 'alexscaves:porous_coprolith')
        .id('kubejs:create/haunting/porous_coprolith_reconstitution');

        // 6) Create 营养糊循环萃取：高耗流体、近似催化循环的高产 Moth Dust 路线。
        //    4 Peering Coprolith + 400 mB Nutritional Paste
        //    -> 100 mB 污水 + 3 Peering Coprolith + 8 Moth Dust
        //       + 50% 额外 16 Moth Dust + 99% 额外返还 1 Peering Coprolith。
        event.recipes.create.mixing([
            Fluid.of('adpother:polluted_water_still', 100),
            '3x alexscaves:peering_coprolith',
            '8x alexscaves:moth_dust',
            Item.of('alexscaves:moth_dust', 16).withChance(0.5),
            Item.of('alexscaves:peering_coprolith').withChance(0.99)
        ], [
            '4x alexscaves:peering_coprolith',
            Fluid.of('mekanism:nutritional_paste', 400)
        ]).id('kubejs:create/mixing/peering_coprolith_nutritional_extraction');
        event.recipes.create.splashing('minecraft:enchanted_golden_apple', 'alexscaves:darkened_apple').id('kubejs:splashing/darkened_apple_to_god_apple');
        event.recipes.mekanism.metallurgic_infusing('mekanism:alloy_atomic', 'alexscaves:corrodent_teeth', '40x mekanism:refined_obsidian').id('kubejs:infusing/teeth_to_atomic_alloy');

        event.recipes.create.mixing(Item.of('refinedstorage:silicon').withChance(0.8), 'alexscaves:sea_glass_shards').heated().id('kubejs:mixing/sea_glass_to_silicon');

        // 海玻璃 / 海晶资源补充：低概率缠魂获得海晶碎片，再通过工作盆辊压转为青金石粉。
        // 1 Prismarine Crystals -> 1 Lapis Dust + 50% extra 1 Lapis Dust。
        event.recipes.create.compacting(
            [
                'mekanism:dust_lapis_lazuli',
                Item.of('mekanism:dust_lapis_lazuli').withChance(0.50)
            ],
            'minecraft:prismarine_crystals'
        ).id('kubejs:create/compacting/prismarine_crystals_to_lapis_dust');

        // Sea Glass Shards 缠魂：5% 概率析出 1 Prismarine Crystals。
        event.recipes.create.haunting(
            Item.of('minecraft:prismarine_crystals').withChance(0.05),
            'alexscaves:sea_glass_shards'
        ).id('kubejs:create/haunting/sea_glass_shards_to_prismarine_crystals');


        // 海晶碎片独立生产线。
        // 潮汐盔甲纹饰锻造模板可直接粉碎为大量海晶碎片；该路线会消耗模板。
        event.recipes.create.crushing(
            '36x minecraft:prismarine_shard',
            'minecraft:tide_armor_trim_smithing_template'
        ).id('kubejs:create/crushing/tide_trim_template_to_prismarine_shards');

        // 海洋之心 / 潮汐模板作为完全返还的晶化核心：
        // 8 紫水晶碎片 + 500 mB 重水 + 50 mB 经验液
        // -> 4 海晶碎片 + 50% 额外 4；核心与重水完全返还，经验液被消耗。
        // 两种核心 × 两种经验液显式注册 4 条配方，避免跨模组流体标签兼容问题。
        [
            { key: 'heart_of_the_sea', item: 'minecraft:heart_of_the_sea' },
            { key: 'tide_trim_template', item: 'minecraft:tide_armor_trim_smithing_template' }
        ].forEach(core => {
            [
                { key: 'sophisticated_xp', fluid: 'sophisticatedcore:xp_still' },
                { key: 'cei_experience', fluid: 'create_enchantment_industry:experience' }
            ].forEach(xp => {
                event.recipes.create.mixing(
                    [
                        '4x minecraft:prismarine_shard',
                        Item.of('minecraft:prismarine_shard', 4).withChance(0.50),
                        core.item,
                        Fluid.of('mekanism:heavy_water', 500)
                    ],
                    [
                        core.item,
                        '8x minecraft:amethyst_shard',
                        Fluid.of('mekanism:heavy_water', 500),
                        Fluid.of(xp.fluid, 50)
                    ]
                ).id(`kubejs:create/mixing/prismarine_shard_crystallization_${core.key}_${xp.key}`);
            });
        });
        event.recipes.create.haunting([Item.of('superbwarfare:scheelite').withChance(0.001)], 'alexscaves:abyssmarine').id('kubejs:haunting/scheelite');
        event.recipes.create.haunting('minecraft:ender_pearl', 'alexscaves:pearl').id('kubejs:haunting/ender_pearl');
        event.recipes.create.haunting(Item.of('minecraft:redstone').withChance(0.1), 'alexscaves:peppermint_powder').id('kubejs:haunting/peppermint_to_redstone');

        // 冰糖块粉碎：Create 与 IE 为 1 个必得 + 50% 额外 1 个。
        event.recipes.create.crushing([
            'alexscaves:peppermint_powder',
            Item.of('alexscaves:peppermint_powder').withChance(0.50)
        ], '#alexscaves:rock_candies').id('kubejs:crushing/rock_candy_to_peppermint');

        // Mekanism 粉碎机没有概率副产物槽，固定产出 1 个。
        event.recipes.mekanism.crushing(
            'alexscaves:peppermint_powder',
            '#alexscaves:rock_candies'
        ).id('kubejs:mekanism/crushing/rock_candy_to_peppermint');

        event.custom({
            type: 'immersiveengineering:crusher',
            input: { tag: 'alexscaves:rock_candies' },
            result: { base_ingredient: { item: 'alexscaves:peppermint_powder' } },
            secondaries: [
                {
                    chance: 0.50,
                    output: { item: 'alexscaves:peppermint_powder' }
                }
            ],
            energy: 3200
        }).id('kubejs:ie/crusher/rock_candy_to_peppermint');

        // 6. 海雪培育与海绵粉碎
        event.recipes.create.mixing(['alexscaves:sea_pig', 'alexscaves:immortal_embryo'], ['alexscaves:immortal_embryo', Fluid.of('mekanism:nutritional_paste', 250)]).id('kubejs:create/mixing/embryo_to_sea_pig');
        // Mekanism 路线：红石灌注成本由 30 提高至 120（4 倍）
        event.recipes.mekanism.metallurgic_infusing('alexscaves:marine_snow', 'alexscaves:sea_pig', '120x mekanism:redstone').id('kubejs:mekanism/infusing/sea_pig_to_marine_snow');
        
        // Create 路线：消耗 100 mB 水，并连续安装 8 个红石粉
        let trans_pig = 'alexscaves:sea_pig';
        event.recipes.create.sequenced_assembly('alexscaves:marine_snow', 'alexscaves:sea_pig', [
            event.recipes.create.filling(trans_pig, [trans_pig, Fluid.of('minecraft:water', 100)]),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone']),
            event.recipes.create.deploying(trans_pig, [trans_pig, 'minecraft:redstone'])
        ]).transitionalItem(trans_pig).loops(1).id('kubejs:create/seq/sea_pig_to_marine_snow');

        // ====================================================================
        // 海雪洗涤与化工萃取（平衡调整）
        // 基础水洗：5% 基础矿物粉末，0.05% 下界合金粉
        event.recipes.create.splashing([
            Item.of('mekanism:dust_lead').withChance(0.05), 
            Item.of('mekanism:dust_copper').withChance(0.05), 
            Item.of('mekanism:dust_osmium').withChance(0.05), 
            Item.of('mekanism:dust_gold').withChance(0.05), 
            Item.of('mekanism:dust_netherite').withChance(0.0005)
        ], 'alexscaves:marine_snow').id('kubejs:splashing/marine_snow_recycling_nerfed');

        // 杂酚油加热搅拌：4 个海雪，普通矿粉期望各 1.2（原单份的 4 倍）。
        // 下界合金粉仍为 1% 概率产出 1 个；杂酚油 25 mB、污水 100 mB 不变。
        event.recipes.create.mixing([
            Item.of('mekanism:dust_lead', 4).withChance(0.3),
            Item.of('mekanism:dust_copper', 4).withChance(0.3),
            Item.of('mekanism:dust_osmium', 4).withChance(0.3),
            Item.of('mekanism:dust_gold', 4).withChance(0.3),
            Item.of('mekanism:dust_netherite').withChance(0.01),
            Fluid.of('adpother:polluted_water_still', 100)
        ], [
            '4x alexscaves:marine_snow',
            Fluid.of('immersiveengineering:creosote', 25)
        ]).heated().id('kubejs:mixing/marine_snow_creosote_washing');

        // 煤油批量萃取：12 个海雪，普通矿粉数量为原始杂酚油单份配方的 16 倍，概率仍为 30%。
        // 下界合金粉为 1 个、4% 概率；普通矿粉每批期望各 4.8 个。
        // 每批消耗 300 mB 煤油，固定产出 300 mB 污水。
        event.recipes.create.mixing([
            Item.of('mekanism:dust_lead', 16).withChance(0.3),
            Item.of('mekanism:dust_copper', 16).withChance(0.3),
            Item.of('mekanism:dust_osmium', 16).withChance(0.3),
            Item.of('mekanism:dust_gold', 16).withChance(0.3),
            Item.of('mekanism:dust_netherite').withChance(0.04),
            Fluid.of('adpother:polluted_water_still', 300)
        ], [
            '12x alexscaves:marine_snow',
            Fluid.of('immersivepetroleum:kerosene', 300)
        ]).heated().id('kubejs:mixing/marine_snow_kerosene_washing_bulk');

        // IP 润滑油平行路线：12 个海雪 + 300 mB 润滑油，固定产出 300 mB 污水。
        // 普通矿粉数量为原始杂酚油单份配方的 12 倍，概率仍为 30%，每批期望各 3.6 个。
        // 下界合金粉为 1 个、3% 概率。
        event.recipes.create.mixing([
            Item.of('mekanism:dust_lead', 12).withChance(0.3),
            Item.of('mekanism:dust_copper', 12).withChance(0.3),
            Item.of('mekanism:dust_osmium', 12).withChance(0.3),
            Item.of('mekanism:dust_gold', 12).withChance(0.3),
            Item.of('mekanism:dust_netherite').withChance(0.03),
            Fluid.of('adpother:polluted_water_still', 300)
        ], [
            '12x alexscaves:marine_snow',
            Fluid.of('immersivepetroleum:lubricant', 300)
        ]).heated().id('kubejs:mixing/marine_snow_lubricant_washing_bulk');
        // ====================================================================

        event.recipes.create.crushing([Item.of('minecraft:glowstone_dust', 3), Item.of('minecraft:glowstone_dust').withChance(0.8)], 'alexscaves:ping_pong_sponge').id('kubejs:create/crushing/ping_pong_sponge_to_glowstone');
        event.recipes.mekanism.crushing('4x minecraft:glowstone_dust', 'alexscaves:ping_pong_sponge').id('kubejs:mekanism/crushing/ping_pong_sponge_to_glowstone');
        event.custom({
        type: 'immersiveengineering:crusher',
        input: {
            item: 'alexscaves:ping_pong_sponge'
        },
        result: {
            base_ingredient: { item: 'minecraft:glowstone_dust' },
            count: 6
        },
        secondaries: [],
        energy: 25600
        }).id('kubejs:ie/crusher/ping_pong_sponge_to_glowstone');
        // 7. 嗅探兽蛋产线 (抽卡与人工繁育)
        event.recipes.create.haunting([
            Item.of('alexscaves:subterranodon_egg').withChance(0.8), Item.of('alexscaves:vallumraptor_egg').withChance(0.8),
            Item.of('alexscaves:grottoceratops_egg').withChance(0.6), Item.of('alexscaves:tremorsaurus_egg').withChance(0.1),
            Item.of('alexscaves:relicheirus_egg').withChance(0.1), Item.of('alexscaves:atlatitan_egg').withChance(0.1)
        ], 'minecraft:sniffer_egg').id('kubejs:create/haunting/sniffer_egg_to_dino_eggs');

        event.recipes.create.mixing('minecraft:sniffer_egg', ['minecraft:egg', 'alexscaves:amber_curiosity', '2x alexscaves:tree_star', Fluid.of('mekanism:nutritional_paste', 500)]).heated().id('kubejs:create/mixing/sniffer_egg_brewing');
        
        let trans_egg = 'minecraft:egg';
        event.recipes.create.sequenced_assembly(['minecraft:sniffer_egg'], 'minecraft:egg', [
            event.recipes.create.deploying(trans_egg, [trans_egg, 'alexscaves:amber_curiosity']),
            event.recipes.create.deploying(trans_egg, [trans_egg, 'alexscaves:tree_star']),
            event.recipes.create.deploying(trans_egg, [trans_egg, 'minecraft:moss_block']),
            event.recipes.create.filling(trans_egg, [trans_egg, Fluid.of('mekanism:nutritional_paste', 250)])
        ]).transitionalItem(trans_egg).loops(1).id('kubejs:create/seq/sniffer_egg_assembly');

        event.custom({
            type: "mekanism:reaction",
            itemInput: { ingredient: { item: "alexscaves:amber_curiosity" } },
            fluidInput: { amount: 1000, fluid: "mekanism:nutritional_paste" },
            gasInput: { amount: 100, gas: "mekanism:oxygen" },
            itemOutput: { item: "minecraft:sniffer_egg" },
            gasOutput: { amount: 10, gas: "mekanism:oxygen" },
            duration: 2000,
            energyRequired: 4096
        }).id('kubejs:mekanism/prc/amber_to_sniffer_egg');

        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [{ item: 'minecraft:sniffer_egg' }],
            input: { item: 'alexscaves:amber_curiosity' }, // 主槽：基因核心
            additives: [
                { item: 'minecraft:moss_block' },                               // 辅料 1：培育基底
                { base_ingredient: { item: 'minecraft:bone_meal' }, count: 4 }, // 辅料 2：营养催化剂
                { base_ingredient: { item: 'minecraft:ice' }, count: 2 }        // 辅料 3：提供水分 (替代 2000mB 水)
            ],
            time: 600, // 耗时 30 秒 (可自行调整)
            energy: 32000 // 维持原设计的高能耗
        }).id('factory:ie/arc_furnace/sniffer_egg_cultivation');

        // 8. 海龟蛋嬗变：沙子与嬗变粉作为循环介质，每次有 15% 概率生成海龟蛋。
        event.recipes.create.mixing(
            [
                '8x minecraft:sand',
                'kubejs:transmutation_dust',
                Item.of('minecraft:turtle_egg').withChance(0.15)
            ],
            [
                'minecraft:egg',
                '8x minecraft:sand',
                'kubejs:transmutation_dust'
            ]
        ).id('kubejs:create/mixing/turtle_egg_transmutation');

        // 9. 荧光液基础合成：4 发光浆果 + 500 mB 水，无需加热。
        event.recipes.create.mixing(
            Fluid.of('supplementaries:lumisene', 500),
            [
                '4x minecraft:glow_berries',
                Fluid.of('minecraft:water', 500)
            ]
        ).id('kubejs:create/mixing/glow_berries_to_lumisene');

        // 10. IE 重工业批量培育：以海龟蛋、大量基础生物材料和荧光液合成嗅探兽蛋。
        // IE 1.20.1 灌装机的流体输入只接受标签；kubejs:lumisene_only 在文件末尾精确绑定。
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            inputs: [
                { base_ingredient: { item: 'minecraft:turtle_egg' } },
                { base_ingredient: { item: 'minecraft:moss_block' }, count: 16 },
                { base_ingredient: { item: 'minecraft:bone_meal' }, count: 32 }
            ],
            results: [
                { item: 'minecraft:sniffer_egg' }
            ],
            fluid: { tag: 'kubejs:lumisene_only', amount: 1000 },
            energy: 128000
        }).id('kubejs:ie/bottling_machine/bulk_sniffer_egg_cultivation');

        // 11. Mekanism 加压反应室：以海龟蛋为胚体进行高氧荧光培养。
        event.custom({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { item: 'minecraft:turtle_egg' } },
            fluidInput: { amount: 2000, fluid: 'supplementaries:lumisene' },
            gasInput: { amount: 1000, gas: 'mekanism:oxygen' },
            itemOutput: { item: 'minecraft:sniffer_egg' },
            gasOutput: { amount: 10, gas: 'mekanism:water_vapor' },
            duration: 2400,
            energyRequired: 131072
        }).id('kubejs:mekanism/prc/bulk_sniffer_egg_cultivation');

        // 12. Mekanism 反质子核合成：以海龟蛋为胚体，用反物质直接嬗变嗅探兽蛋。
        event.custom({
            type: 'mekanism:nucleosynthesizing',
            itemInput: { ingredient: { item: 'minecraft:turtle_egg' } },
            gasInput: { amount: 2, gas: 'mekanism:antimatter' },
            output: { item: 'minecraft:sniffer_egg' },
            duration: 2400
        }).id('kubejs:mekanism/nucleosynthesizing/turtle_egg_to_sniffer_egg');

    }


        // 8. 糖果洞穴基础食品工业化
        // 烟熏炉：1x 糖 -> 1x 焦糖
        event.smoking(
            'alexscaves:caramel',
            'minecraft:sugar'
        ).xp(0.1).cookingTime(100).id('kubejs:smoking/sugar_to_caramel');

        // 姜饼碎屑基础手工路线：3x 焦糖 + 1x 面团 + 1x 丁香花 + 1x 鸡蛋 -> 2x 姜饼碎屑
        // 丁香花与鸡蛋作为香料/黏结辅料；工业路线通过批处理摊薄这两种辅料成本。
        event.shapeless(
            '2x alexscaves:gingerbread_crumbs',
            [
                'alexscaves:caramel',
                'alexscaves:caramel',
                'alexscaves:caramel',
                'create:dough',
                'minecraft:lilac',
                'minecraft:egg'
            ]
        ).id('kubejs:shapeless/caramel_dough_to_gingerbread_crumbs');

        // Create 加热压实（工作盆机械压制）：
        // 9x 焦糖 + 3x 面团 + 1x 丁香花 + 1x 鸡蛋 -> 6x 姜饼碎屑
        // 与手工路线保持 3 焦糖 + 1 面团 / 2 碎屑的主体比例，但一批只消耗 1 份丁香花和鸡蛋。
        event.recipes.create.compacting(
            '6x alexscaves:gingerbread_crumbs',
            [
                '9x alexscaves:caramel',
                '3x create:dough',
                'minecraft:lilac',
                'minecraft:egg'
            ]
        ).heated().id('kubejs:create/compacting/gingerbread_crumbs_batch');

        // IE 电弧炉大批量烘焙：
        // 27x 焦糖 + 9x 面团 + 1x 丁香花 + 1x 鸡蛋 -> 18x 姜饼碎屑
        // 进一步摊薄辅料成本，体现 IE 高吞吐、高耗能、长耗时的批处理定位。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'alexscaves:gingerbread_crumbs', count: 18 }
            ],
            // 仍然是 27 焦糖 + 9 面团 + 1 丁香花 + 1 鸡蛋的一整批；
            // 仅将单件鸡蛋作为主输入，避免 27 焦糖被 Arc Furnace 主输入槽拆散。
            input: { item: 'minecraft:egg' },
            additives: [
                {
                    base_ingredient: { item: 'alexscaves:caramel' },
                    count: 27
                },
                {
                    base_ingredient: { item: 'create:dough' },
                    count: 9
                },
                {
                    base_ingredient: { item: 'minecraft:lilac' },
                    count: 1
                }
            ],
            time: 800,
            energy: 409600
        }).id('kubejs:ie/arc_furnace/gingerbread_crumbs_batch');

        // Create 序列装配：面团依次安装 3 次焦糖、1 次铅粉，再注入 50 mB 水。
        // 成功：60% -> 2x 姜饼碎屑；失败：40% -> 2x 有毒糊状物。
        // 这是更复杂但不消耗丁香花/鸡蛋的替代工业路线。
        let trans_gingerbread = 'create:dough';
        event.recipes.create.sequenced_assembly(
            [
                Item.of('alexscaves:gingerbread_crumbs', 2).withChance(0.6),
                Item.of('alexscaves:toxic_paste', 2).withChance(0.4)
            ],
            'create:dough',
            [
                event.recipes.create.deploying(trans_gingerbread, [trans_gingerbread, 'alexscaves:caramel']),
                event.recipes.create.deploying(trans_gingerbread, [trans_gingerbread, 'alexscaves:caramel']),
                event.recipes.create.deploying(trans_gingerbread, [trans_gingerbread, 'alexscaves:caramel']),
                event.recipes.create.deploying(trans_gingerbread, [trans_gingerbread, 'mekanism:dust_lead']),
                event.recipes.create.filling(trans_gingerbread, [trans_gingerbread, Fluid.of('minecraft:water', 50)])
            ]
        ).transitionalItem(trans_gingerbread).loops(1).id('kubejs:create/seq/gingerbread_crumbs_lead_process');

        // 铅催化制糖：利用铅粉催化小麦粉中的碳水化合物转化为糖。
        // Create 加热搅拌：1x 铅粉 + 1x 小麦粉 -> 1x 糖 + 50% 概率额外 1x 糖。
        event.recipes.create.mixing(
            [
                'minecraft:sugar',
                Item.of('minecraft:sugar').withChance(0.5)
            ],
            [
                '#forge:dusts/lead',
                '#forge:flour/wheat'
            ]
        ).heated().id('kubejs:create/mixing/lead_flour_to_sugar');

        // Mekanism 冶金灌注：1x 铅粉 + 50 单位生物质灌注值 -> 1x 糖。
        event.recipes.mekanism.metallurgic_infusing(
            'minecraft:sugar',
            '#forge:dusts/lead',
            '50x mekanism:bio'
        ).id('kubejs:mekanism/infusing/lead_to_sugar');

    // ==============================================================================
    // [预留] Silence's Turrets 整合
    // 旧版核心直升/降级配方已于 1.1.2 重构前移除。
    // 等待更新到最新版 Silence's Turrets 后，在独立脚本中重新实现核心、炮塔、研究与实验室体系。
    // ==============================================================================

    // ==============================================================================
    // [模块四] 终局虚空产矿 (龙蛋/反物质催化) - Alex's Caves 岩石优先版
    // ==============================================================================
    {
        // 设计原则：
        // 1. 龙蛋路线继续使用永久龙蛋催化；高产路线只投入反物质颗粒（嬗变粉尘不再参与）。
        // 2. 反物质颗粒作为设备级核心催化剂每轮 100% 返还；嬗变粉尘既不消耗也不输出。
        // 3. 优先使用 Alex's Caves 岩石作为“地质矿池”；原版沙砾/末地石只承担补充矿池。
        // 4. 龙蛋路线按处理介质分档：重水为原值一半、热水保持原值、石油溶剂（汽油/煤油合并）为原值 1.5 倍。
        // 5. 两条路线都按批投入岩石：龙蛋路线 24 个/次、反物质路线 32 个/次；
        //    粗矿产出固定为龙蛋路线 6 个/次、反物质路线 8 个/次，出货概率沿用旧表不变。
        // 6. 龙蛋 / 反物质颗粒（催化剂 100% 返还）以及所有液体的输入输出完全保持原样。
        // 7. 铀只允许由辐射石矿池产出。
        // 8. 金属砂 / 废金属 / 锈蚀废金属的既有处理配方完全不在此模块修改。
        // 9. JEI 折叠：输入为普通水的龙蛋配方已整条删除；汽油与煤油合并为一条配方，
        //    输入改用流体标签 kubejs:void_mining_solvent（原 1.5 倍概率统一保留）。

        // 岩石批量消耗（个/次）与粗矿产出（个/次）。
        let DRAGON_EGG_ROCK_COST = 24;
        let ANTIMATTER_ROCK_COST = 32;
        let DRAGON_EGG_ORE_YIELD = 6;
        let ANTIMATTER_ORE_YIELD = 8;

        // 石头按 "24x <岩石>" 写法直接写数量：KubeJS 的 InputItem 带 count，
        // 数组型原料写入时会走 InputItem.unwrap()，把 "24x xxx" 展开成 24 条相同原料；
        // Create 工作盆对每条原料扣 1 个（BasinRecipe.apply 内是 extractItem(slot, 1)），
        // 两者相加正好等于「一次消耗 24 个」，一叠石头放在同一格也能连续扣。
        // Create 自带的 ItemHelper.condenseIngredients 又会在 JEI 里把这些同种原料合并成一格并标注数量，
        // 所以界面上看到的仍是「石头 ×24」一个格子（BasinRecipe.getMaxInputCount() = 64，容纳得下）。
        let voidMiningPools = [
            // 原版廉价沉积物：最基础的三种金属。
            {
                id: 'gravel',
                rock: 'minecraft:gravel',
                minerals: [
                    ['minecraft:raw_iron', 0.12],
                    ['minecraft:raw_copper', 0.09],
                    ['minecraft:raw_gold', 0.09]
                ]
            },

            // 粪岩：较常见的 Alex 岩石，只承担基础工业金属。
            {
                id: 'guanostone',
                rock: 'alexscaves:guanostone',
                minerals: [
                    ['minecraft:raw_iron', 0.12],
                    ['minecraft:raw_copper', 0.09],
                    ['create:raw_zinc', 0.09]
                ]
            },

            // 方铅岩：铅银共生矿池，同时带少量镍。
            // 注意：这不会改动方铅岩 -> 金属砂以及废金属/锈蚀废金属的任何既有配方。
            {
                id: 'galena',
                rock: 'alexscaves:galena',
                minerals: [
                    ['immersiveengineering:raw_lead', 0.12],
                    ['immersiveengineering:raw_silver', 0.09],
                    ['immersiveengineering:raw_nickel', 0.09]
                ]
            },

            // 辐射石：唯一的铀矿池。
            {
                id: 'radrock',
                rock: 'alexscaves:radrock',
                minerals: [
                    ['immersiveengineering:raw_uranium', 0.12],
                    ['immersiveengineering:raw_lead', 0.09],
                    ['immersiveengineering:raw_nickel', 0.09]
                ]
            },

            // 秽岩：较珍贵，承担高级工业金属。
            {
                id: 'coprolith',
                rock: 'alexscaves:coprolith',
                minerals: [
                    ['immersiveengineering:raw_silver', 0.12],
                    ['immersiveengineering:raw_nickel', 0.09],
                    ['immersiveengineering:raw_aluminum', 0.09]
                ]
            },

            // 石灰岩：较珍贵，集中到结构/载具工业金属。
            // 铝产物统一为 Immersive Engineering 的粗铝，供龙蛋/反物质两条终局刷矿路线共同使用。
            {
                id: 'limestone',
                rock: 'alexscaves:limestone',
                minerals: [
                    ['create:raw_zinc', 0.12],
                    ['immersiveengineering:raw_aluminum', 0.09],
                    ['create_tank_defenses:raw_titanium', 0.09]
                ]
            },

            // 渊海石：较珍贵。按指定固定为 锇 / 锡 / 白钨矿。
            {
                id: 'abyssmarine',
                rock: 'alexscaves:abyssmarine',
                minerals: [
                    ['mekanism:raw_osmium', 0.12],
                    ['mekanism:raw_tin', 0.09],
                    ['superbwarfare:scheelite', 0.09]
                ]
            },

            // 充能方铅岩：赤钕 / 青钕用于维持充能材料循环，白钨矿作为主要净产物。
            // 龙蛋路线：粗赤钕 12% / 粗青钕 12% / 白钨矿 18%。
            {
                id: 'energized_galena',
                rock: 'alexscaves:energized_galena_neutral',
                minerals: [
                    ['alexscaves:raw_scarlet_neodymium', 0.12],
                    ['alexscaves:raw_azure_neodymium', 0.12],
                    ['superbwarfare:scheelite', 0.18]
                ]
            },

            // 末地石：补充非金属/宝石矿池，保持低概率。
            {
                id: 'end_stone',
                rock: 'minecraft:end_stone',
                minerals: [
                    ['mekanism:dust_quartz', 0.12],
                    ['mekanism:fluorite_gem', 0.09],
                    ['mekanism:dust_diamond', 0.09]
                ]
            },

            // 冰霜姜饼块：萤石晶体为主产物，凝固硝化物与青金石为副产物。
            {
                id: 'frosted_gingerbread',
                rock: 'alexscaves:frosted_gingerbread_block',
                minerals: [
                    ['mekanism:fluorite_gem', 0.12],
                    ['createbigcannons:congealed_nitro', 0.09],
                    ['minecraft:lapis_lazuli', 0.09]
                ]
            }
        ];

        // Convert the original decimal chance to integer percentage points so
        // the requested floor/ceiling rules are deterministic and visible.
        let originalPercent = chance => Math.round(chance * 100);

        // 普通水介质配方已整条删除；汽油与煤油合并为一条标签配方
        // （见下方 PETROLEUM_SOLVENT_TAG 与 addPetroleumSolventMiningRecipe），
        // 所以这里只剩重水与热水两条具体流体介质。
        let dragonEggMedia = [
            {
                id: 'heavy_water',
                fluid: 'mekanism:heavy_water',
                amount: 500,
                pollutedWater: 100,
                chance: value => Math.max(1, Math.floor(originalPercent(value) / 2)) / 100
            },
            {
                id: 'hot_water',
                fluid: 'immersivetechnology:hot_water',
                amount: 250,
                pollutedWater: 50,
                chance: value => value
            }
        ];

        // 汽油 / 煤油原本是两条配方（产出概率公式本来就相同），现合并为一条：
        // 输入改用流体标签 kubejs:void_mining_solvent（含汽油与煤油），概率统一用原 1.5 倍公式。
        // KubeJS 的 Fluid.of 只能写具体流体、无法表达标签，所以这条走原生 JSON，
        // 与本包其它流体标签配方（mineral_processing / high_cetane_diesel / 1_1_3 热水整合）同一写法。
        let PETROLEUM_SOLVENT_TAG = 'kubejs:void_mining_solvent';

        let addDragonEggMiningRecipe = (pool, medium) => {
            // 粗矿统一 6 个/次，出货概率仍按各介质的旧倍率表。
            let outputs = pool.minerals.map(entry => Item.of(entry[0], DRAGON_EGG_ORE_YIELD).withChance(medium.chance(entry[1])));
            outputs.push('minecraft:dragon_egg');
            if (medium.pollutedWater > 0) {
                outputs.push(Fluid.of('adpother:polluted_water_still', medium.pollutedWater));
            }

            // Keep the historic heavy-water recipe ID so existing JEI links and
            // recipe references remain valid; append the medium for new routes.
            let recipeSuffix = medium.id === 'heavy_water'
                ? `${pool.id}_dragon_egg`
                : `${pool.id}_dragon_egg_${medium.id}`;

            // 岩石 24 个/次；龙蛋（100% 返还）与介质流体输入保持原样。
            event.recipes.create.mixing(
                outputs,
                [
                    'minecraft:dragon_egg',
                    `${DRAGON_EGG_ROCK_COST}x ${pool.rock}`,
                    Fluid.of(medium.fluid, medium.amount)
                ]
            ).heated().id(`kubejs:void_mining/${recipeSuffix}`);
        };

        // 石油溶剂（汽油 / 煤油）合并路线：24 石 + 1 龙蛋 + 1 mB 溶剂标签
        // -> 6 粗矿（统一 1.5 倍概率）+ 返还龙蛋，不产污水。
        // 走原生 JSON 的原因见上方 PETROLEUM_SOLVENT_TAG 注释；岩石同样按 24 条原料表达批量消耗。
        let addPetroleumSolventMiningRecipe = (pool) => {
            let solventChance = value => Math.ceil(originalPercent(value) * 1.5) / 100;

            let ingredients = [{ item: 'minecraft:dragon_egg' }];
            for (let i = 0; i < DRAGON_EGG_ROCK_COST; i++) {
                ingredients.push({ item: pool.rock });
            }
            ingredients.push({ amount: 1, fluidTag: PETROLEUM_SOLVENT_TAG });

            let results = pool.minerals.map(entry => ({
                item: entry[0],
                count: DRAGON_EGG_ORE_YIELD,
                chance: solventChance(entry[1])
            }));
            results.push({ item: 'minecraft:dragon_egg' });

            event.custom({
                type: 'create:mixing',
                ingredients: ingredients,
                results: results,
                heatRequirement: 'heated'
            }).id(`kubejs:void_mining/${pool.id}_dragon_egg_solvent`);
        };

        let addAntimatterTransmutationMiningRecipe = (pool) => {
            // 粗矿统一 8 个/次，出货概率沿用龙蛋路线旧表的 2 倍。
            let outputs = pool.minerals.map(entry => Item.of(entry[0], ANTIMATTER_ORE_YIELD).withChance(entry[1] * 2.0));
            // 反物质颗粒是永久设备级催化剂，100% 返还。
            outputs.push('mekanism:pellet_antimatter');
            // 嬗变粉尘不参与本路线：既不在输入中消耗，也不在产物中输出。
            outputs.push(Fluid.of('adpother:polluted_water_still', 100));

            // 岩石 32 个/次；反物质颗粒（100% 返还）与 100 mB 重水保持原样。
            event.recipes.create.mixing(
                outputs,
                [
                    `${ANTIMATTER_ROCK_COST}x ${pool.rock}`,
                    'mekanism:pellet_antimatter',
                    Fluid.of('mekanism:heavy_water', 100)
                ]
            ).heated().id(`kubejs:void_mining/${pool.id}_antimatter_transmutation`);
        };

        voidMiningPools.forEach(pool => {
            // 龙蛋路线：24 石 + 1 龙蛋 + 介质流体 -> 6 粗矿（概率不变）+ 返还龙蛋。
            // 重水介质额外产 100 mB 污水、热水介质产 50 mB；普通水配方已删除。
            dragonEggMedia.forEach(medium => addDragonEggMiningRecipe(pool, medium));

            // 汽油 / 煤油合并成一条标签配方（JEI 里只占一条，流体格可在两者间切换）。
            addPetroleumSolventMiningRecipe(pool);

            // 高产反物质路线：32 石 + 1 反物质颗粒 + 100 mB 重水 -> 8 粗矿（概率不变）
            // + 返还反物质颗粒 + 100 mB 污水。
            // 反物质颗粒 100% 返还；嬗变粉尘既不消耗也不输出；矿率为龙蛋路线 2 倍。
            addAntimatterTransmutationMiningRecipe(pool);
        });
    }
    // ==============================================================================
    // [模块四·补充] 末地石人工转化（Create 加热搅拌）
    // ==============================================================================
    {
        // 1. 末影珍珠催化：8 圆石 + 1 末影珍珠 + 10 mB 岩浆
        //    -> 固定 4 末地石 + 50% 概率额外 4 末地石 + 99% 概率返还末影珍珠。
        event.recipes.create.mixing(
            [
                '4x minecraft:end_stone',
                Item.of('minecraft:end_stone', 4).withChance(0.5),
                Item.of('minecraft:ender_pearl').withChance(0.99)
            ],
            [
                '8x minecraft:cobblestone',
                'minecraft:ender_pearl',
                Fluid.of('minecraft:lava', 10)
            ]
        ).heated().id('kubejs:create/mixing/end_stone_from_cobblestone_ender_pearl');

        // 2. 龙蛋催化：100% 返还龙蛋，并固定输出 8 末地石。
        event.recipes.create.mixing(
            [
                '8x minecraft:end_stone',
                'minecraft:dragon_egg'
            ],
            [
                '8x minecraft:cobblestone',
                'minecraft:dragon_egg',
                Fluid.of('minecraft:lava', 10)
            ]
        ).heated().id('kubejs:create/mixing/end_stone_from_cobblestone_dragon_egg');

        // 3. 反物质催化：100% 返还反物质颗粒，并固定输出 8 末地石。
        event.recipes.create.mixing(
            [
                '8x minecraft:end_stone',
                'mekanism:pellet_antimatter'
            ],
            [
                '8x minecraft:cobblestone',
                'mekanism:pellet_antimatter',
                Fluid.of('minecraft:lava', 10)
            ]
        ).heated().id('kubejs:create/mixing/end_stone_from_cobblestone_antimatter');
    }

    // ==============================================================================
    // [模块五] 构造碎片 (Tectonic Shard) 混合配方
    // ==============================================================================
    {
        // 1. 坚固板 (1% 概率)
        event.recipes.create.mixing([
            Fluid.of('immersiveengineering:creosote', 25),
            Item.of('alexscaves:tectonic_shard').withChance(0.01)
        ], [
            'create:sturdy_sheet',
            Fluid.of('minecraft:lava', 500)
        ]).id('kubejs:mixing/tectonic_shard_from_sturdy_sheet');

        // 2. 工业塑料板 (2.5% 概率)
        event.recipes.create.mixing([
            Fluid.of('immersiveengineering:creosote', 25),
            Item.of('alexscaves:tectonic_shard').withChance(0.025)
        ], [
            'immersiveengineering:plate_duroplast',
            Fluid.of('minecraft:lava', 500)
        ]).id('kubejs:mixing/tectonic_shard_from_duroplast');

        // 3. 石油焦 (5% 概率)
        event.recipes.create.mixing([
            Fluid.of('immersiveengineering:creosote', 25),
            Item.of('alexscaves:tectonic_shard').withChance(0.05)
        ], [
            'immersivepetroleum:petcoke',
            Fluid.of('minecraft:lava', 500)
        ]).id('kubejs:mixing/tectonic_shard_from_petcoke');
    }
    // 火药粉末路线：先产出小撮火药，再由 CBC 原生九合一配方压成完整火药。
    event.remove({ id: 'alexscaves:gunpowder_from_sulfur' });
    event.remove({ id: 'mekanism:enriching/conversion/sulfur_to_gunpowder' });

    // 8 个灰烬 + 1 个硫粉 -> 3 个小撮火药。
    event.shapeless(
        '3x createbigcannons:gunpowder_pinch',
        [
            '#forge:dusts/sulfur',
            'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash',
            'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash'
        ]
    ).id('factory:gunpowder_from_ash_and_sulfur')

    // 8 个灰烬 + 1 个木炭粉/煤粉 -> 1 个小撮火药。
    event.shapeless(
        'createbigcannons:gunpowder_pinch',
        [
            '#forge:dusts/charcoal',
            'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash',
            'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash'
        ]
    ).id('factory:gunpowder_pinch_from_ash_and_charcoal')

    event.shapeless(
        'createbigcannons:gunpowder_pinch',
        [
            '#forge:dusts/coal',
            'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash',
            'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash'
        ]
    ).id('factory:gunpowder_pinch_from_ash_and_coal')

    // 4 个灰烬 + 1 个硝石粉 + 1 个硫粉 -> 6 个小撮火药。
    event.shapeless(
        '6x createbigcannons:gunpowder_pinch',
        [
            '#forge:dusts/sulfur',
            'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash', 'supplementaries:ash',
            'immersiveengineering:dust_saltpeter'
        ]
    ).id('factory:gunpowder_from_improved_mix')

    // 替代 Alex's Caves 原配方：3 个通用硫粉 + 1 个沙砾 -> 1 个小撮火药。
    event.shapeless(
        'createbigcannons:gunpowder_pinch',
        ['3x #forge:dusts/sulfur', 'minecraft:gravel']
    ).id('kubejs:shapeless/alex_sulfur_to_gunpowder_pinches')

    // 替代 Mekanism 原富集配方：1 个硫粉 -> 1 个小撮火药。
    event.recipes.mekanism.enriching(
        'createbigcannons:gunpowder_pinch',
        '#forge:dusts/sulfur'
    ).id('kubejs:mekanism/enriching/sulfur_to_gunpowder_pinches')

    // 1 个硫粉灌注 30 mB 红石 -> 1 个小撮火药。
    event.recipes.mekanism.metallurgic_infusing(
        'createbigcannons:gunpowder_pinch',
        '#forge:dusts/sulfur',
        '30x mekanism:redstone'
    ).id('kubejs:mekanism/infusing/sulfur_redstone_to_gunpowder')

    // 真菌块酸洗产出蚀刻晶洞，并伴随污水副产物 (改用数组遍历规避空标签 Bug)
    let spore_blocks = [
        'spore:infested_deepslate',
        'spore:infested_dirt',
        'spore:infested_end_stone',
        'spore:infested_gravel',
        'spore:infested_netherrack',
        'spore:infested_sand',
        'spore:infested_soul_sand',
        'spore:infested_bricks',
        'spore:infested_stone_bricks',
        'spore:infested_stone',
        'spore:infested_red_sand',
        'spore:infested_clay',
        'spore:infested_cobblestone',
        'spore:infested_cobbled_deepslate',
        'spore:infested_laboratory_block',
        'spore:infested_laboratory_block1',
        'spore:infested_laboratory_block2',
        'spore:infested_laboratory_block3'
    ];

    spore_blocks.forEach(blockID => {
        // 自动生成合法的配方ID，将冒号替换为下划线
        let recipeID = blockID.replace(':', '_'); 
        
        event.recipes.create.mixing(
            [
                Item.of('kubejs:acid_etched_geode').withChance(0.1), 
                Fluid.of('adpother:polluted_water_still', 10)        
            ],
            [
                `8x ${blockID}`, 
                Fluid.of('alexscaves:acid', 10)
            ]
        ).id(`factory:mixing/acid_etched_geode_from_${recipeID}_with_pollution`);
    });

    // ==============================================================================
    // [模块六] Adpother (污染领域) 废料大批量回收与闭环处理
    // ==============================================================================
    {
        // 1. 孢子云压缩 (极高消耗)：64x 孢子云 + 50mB 营养膏 -> 孢子生物质
        event.recipes.create.mixing(
            'spore:biomass', 
            ['64x adpother:spore_cloud', Fluid.of('mekanism:nutritional_paste', 50)]
        ).id('factory:mixing/spore_cloud_to_biomass');

        // 2. 硫化物溶水：16x 污染硫粉 + 100mB 水 -> 100mB 工业污水
        event.recipes.create.mixing(
            Fluid.of('adpother:polluted_water_still', 100), 
            ['16x adpother:sulfur', Fluid.of('minecraft:water', 100)]
        ).id('factory:mixing/adpother_sulfur_to_polluted_water');

        // 3. 碳粉压制：32x 污染碳粉 (工作盆压缩) -> 1x 机制木炭粉
        event.recipes.create.compacting(
            'mekanism:dust_charcoal', 
            '32x adpother:carbon'
        ).id('factory:compacting/adpother_carbon_to_charcoal_dust');

        // 4. 灰尘水洗制皂：8x 污染灰尘 + 250mB 水 -> 3x 肥皂
        event.recipes.create.mixing(
            '3x supplementaries:soap', 
            ['8x adpother:dust', Fluid.of('minecraft:water', 250)]
        ).id('factory:mixing/adpother_dust_to_soap_with_water');

        // 5 & 6. 灰尘/灰烬与蜡质物的高效无序制皂 (利用九宫格极限容量)
        // 8个粉末 + 1个粘结剂 刚好占满 3x3 合成台的 9 个槽位
        let soap_binders = ['minecraft:honeycomb', 'immersivepetroleum:paraffin_wax'];
        
        soap_binders.forEach(binder => {
            let binderName = binder.split(':')[1];
            
            // 8x 污染灰尘 + 粘结剂 -> 12x 肥皂
            event.shapeless('12x supplementaries:soap', [
                '8x adpother:dust', 
                binder
            ]).id(`factory:shapeless/soap_from_adpother_dust_and_${binderName}`);
            
            // 8x 灰烬 + 粘结剂 -> 12x 肥皂
            event.shapeless('12x supplementaries:soap', [
                '8x supplementaries:ash', 
                binder
            ]).id(`factory:shapeless/soap_from_ash_and_${binderName}`);
        });
    }

    // ==============================================================================
    // [模块七] Adpother 废料与 Mekanism / IE 机器管线互通 (高压平衡版)
    // ==============================================================================
    {
        // --------------------------------------------------
        // Mekanism (通用机械) 配方
        // --------------------------------------------------

        // 1. 化学溶化 (替代氧化)：极低产出，强行消耗氧气
        // 1x 污染硫粉 + 100mB 氧气 -> 1mB 二氧化硫
        event.custom({
            type: "mekanism:dissolution",
            itemInput: { ingredient: { item: "adpother:sulfur" } },
            gasInput: { amount: 1, gas: "mekanism:oxygen" },
            output: { amount: 1, gas: "mekanism:sulfur_dioxide" }
        }).id('factory:mekanism/dissolution/adpother_sulfur_to_dioxide_nerfed');

        // 2. 灌注转化：削减碳源效率，逼迫大量消耗
        // 1x 污染碳粉 仅提供 1 点碳灌注值 (原版煤炭是 10 点)
        event.custom({
            type: "mekanism:infusion_conversion",
            input: { ingredient: { item: "adpother:carbon" } },
            output: { amount: 1, infuse_type: "mekanism:carbon" }
        }).id('factory:mekanism/infusion_conversion/adpother_carbon_nerfed');

        // 3. 加压反应室 (PRC)：大幅提高物料消耗阈值 (修复数量识别 bug)
        // 32x 孢子云 + 50mB 营养膏 + 100mB 氧气 -> 1x 孢子生物质 + 水蒸气
        event.custom({
            type: "mekanism:reaction",
            // 注意这里的层级：amount 和 ingredient 是平级的
            itemInput: { amount: 32, ingredient: { item: "adpother:spore_cloud" } },
            fluidInput: { amount: 50, fluid: "mekanism:nutritional_paste" },
            gasInput: { amount: 100, gas: "mekanism:oxygen" },
            itemOutput: { item: "spore:biomass" },
            gasOutput: { amount: 50, gas: "mekanism:water_vapor" },
            duration: 200,
            energyRequired: 2048
        }).id('factory:mekanism/prc/spore_cloud_cultivation_balanced');

        // --------------------------------------------------
        // Immersive Engineering (沉浸工程) 配方
        // --------------------------------------------------

        // 1. 工业挤压机 (Squeezer)：高压强行液化排雷
        // 64x 孢子云 -> 1x 孢子生物质 + 50mB 工业污水
        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { base_ingredient: { item: 'adpother:spore_cloud' }, count: 64 },
            result: { base_ingredient: { item: 'spore:biomass' }, count: 1 },
            fluid: { fluid: 'adpother:polluted_water_still', amount: 50 },
            energy: 12800 // 维持高能耗，符合废料强制处理的定位
        }).id('factory:ie/squeezer/spore_cloud_to_biomass_nerfed');

        // 2. 电弧炉 (Arc Furnace)：极低纯度碳源的炼钢方案
        // 64x 污染碳粉 + 1x 铁锭 -> 1x IE 钢锭 + 1x 炉渣
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [{ item: 'immersiveengineering:ingot_steel' }],
            input: { item: 'minecraft:iron_ingot' },
            additives: [
                { base_ingredient: { item: 'adpother:carbon' }, count: 64 } // 满编一组才能顶替一次合格碳源
            ],
            slag: { item: 'immersiveengineering:slag' },
            time: 400, 
            // 每产出 2 钢消耗一份原生电弧炉炼钢能耗（204800 IF）。
            energy: 102400
        }).id('factory:ie/arc_furnace/steel_from_polluted_carbon_nerfed');

        // 取消 IE 粉碎机处理 adpother:dust 的配方
        // 安全规章：严禁在具有掉落物弹射风险的设备旁处理环境粉尘，以防方块扩散污染产线。
    }
    // 移除原有的熔炉配方
    //event.remove({ id: 'superbwarfare:compat/optional/lead_ingot_smelting_from_powder' });

    // 添加新的拆解配方：1个铅锭 -> 9个沉浸工程铅粒
    event.shapeless('9x immersiveengineering:nugget_lead', 'superbwarfare:lead_ingot')
        .id('kubejs:shapeless/lead_ingot_to_nuggets');

    // 1. 添加常规熔炉配方：铅粉 -> 沉浸工程铅锭
    event.smelting('immersiveengineering:ingot_lead', '#forge:dusts/lead').id('kubejs:smelting/lead_dust_to_ie_ingot');


    event.recipes.create.cutting(
        [
            'minecraft:paper',
            Item.of('minecraft:paper').withChance(0.5)
        ],
        'create:cardboard'
    )
    .processingTime(100)
    .id('kubejs:create/cutting/cardboard_to_paper');


    // ==============================================================================
    // [模块八] Thermal Conductive Plate（导热板）多科技线工业配方
    // ==============================================================================
    {
        // 1. Create 机械动力：铝块直接辊压为导热板
        event.recipes.create.pressing(
            'create_tank_defenses:thermal_conductive_plate',
            '#forge:storage_blocks/aluminum'
        ).id('factory:create/pressing/aluminum_block_to_thermal_conductive_plate');

        // 2A. Mekanism 融合机：1x 铝板 + 10x 铝锭 -> 1x 导热板
        // 便利型高成本路线：融合机省去多阶段加工/模具处理，因此通过额外主材料成本换取一步成型。
        event.recipes.mekanism.combining(
            'create_tank_defenses:thermal_conductive_plate',
            '#forge:plates/aluminum',
            '10x #forge:ingots/aluminum'
        ).id('factory:mekanism/combining/aluminum_ingot_to_thermal_conductive_plate');

        // 2B. Mekanism 融合机替代配方：1x 铝板 + 12x 铝线 -> 1x 导热板
        // 允许直接消耗已经拉制好的铝线；仍保持高材料消耗，避免融合机成为最省料路线。
        event.recipes.mekanism.combining(
            'create_tank_defenses:thermal_conductive_plate',
            '#forge:plates/aluminum',
            '12x #forge:wires/aluminum'
        ).id('factory:mekanism/combining/aluminum_wire_to_thermal_conductive_plate');

        // 3. Immersive Engineering 金属冲压机：铝块 + 板材模具 -> 导热板
        event.custom({
            type: 'immersiveengineering:metal_press',
            mold: 'immersiveengineering:mold_plate',
            result: {
                base_ingredient: { item: 'create_tank_defenses:thermal_conductive_plate' },
                count: 1
            },
            input: {
                base_ingredient: { tag: 'forge:storage_blocks/aluminum' },
                count: 1
            },
            energy: 6400
        }).id('factory:ie/metal_press/aluminum_block_to_thermal_conductive_plate');

        // 4. Immersive Engineering 电弧炉：3x 铝块 + 32x 铝杆 + 2x 红石粉 -> 6x 导热板
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'create_tank_defenses:thermal_conductive_plate', count: 6 }
            ],
            // 保留 3 铝块整批成本：主输入只放 1 铝块，另外 2 铝块移到辅料槽。
            // 不改变产量、耗能、耗时，只规避主输入 count=3 的跨槽不累计问题。
            input: { tag: 'forge:storage_blocks/aluminum' },
            additives: [
                {
                    base_ingredient: { tag: 'forge:storage_blocks/aluminum' },
                    count: 2
                },
                {
                    base_ingredient: { tag: 'forge:rods/aluminum' },
                    count: 32
                },
                {
                    base_ingredient: { tag: 'forge:dusts/redstone' },
                    count: 2
                }
            ],
            time: 1200,
            energy: 614400
        }).id('factory:ie/arc_furnace/aluminum_to_thermal_conductive_plate');
    }

    // ==============================================================================
    // [模块八-B] Electrical Conductive Plate（导电板）多科技线工业配方
    // 与导热板保持同级、多路线设计；主材由铝体系切换为铜体系。
    // ==============================================================================
    {
        // 1. Create 机械动力：铜块直接辊压为导电板
        event.recipes.create.pressing(
            'create_tank_defenses:electrical_conductive_plate',
            '#forge:storage_blocks/copper'
        ).id('factory:create/pressing/copper_block_to_electrical_conductive_plate');

        // 2A. Mekanism 结合机：1x 铜板 + 10x 铜锭 -> 1x 导电板
        event.recipes.mekanism.combining(
            'create_tank_defenses:electrical_conductive_plate',
            '#forge:plates/copper',
            '10x #forge:ingots/copper'
        ).id('factory:mekanism/combining/copper_ingot_to_electrical_conductive_plate');

        // 2B. Mekanism 结合机：1x 铜板 + 12x 铜线 -> 1x 导电板
        event.recipes.mekanism.combining(
            'create_tank_defenses:electrical_conductive_plate',
            '#forge:plates/copper',
            '12x #forge:wires/copper'
        ).id('factory:mekanism/combining/copper_wire_to_electrical_conductive_plate');

        // 3. Immersive Engineering 金属冲压机：铜块 + 板材模具 -> 导电板
        event.custom({
            type: 'immersiveengineering:metal_press',
            mold: 'immersiveengineering:mold_plate',
            result: {
                base_ingredient: { item: 'create_tank_defenses:electrical_conductive_plate' },
                count: 1
            },
            input: {
                base_ingredient: { tag: 'forge:storage_blocks/copper' },
                count: 1
            },
            energy: 6400
        }).id('factory:ie/metal_press/copper_block_to_electrical_conductive_plate');

        // 4. Immersive Engineering 电弧炉：3x 铜块 + 32x 铜线 + 2x 红石粉 -> 6x 导电板
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'create_tank_defenses:electrical_conductive_plate', count: 6 }
            ],
            input: { tag: 'forge:storage_blocks/copper' },
            additives: [
                {
                    base_ingredient: { tag: 'forge:storage_blocks/copper' },
                    count: 2
                },
                {
                    base_ingredient: { tag: 'forge:wires/copper' },
                    count: 32
                },
                {
                    base_ingredient: { tag: 'forge:dusts/redstone' },
                    count: 2
                }
            ],
            time: 1200,
            energy: 614400
        }).id('factory:ie/arc_furnace/copper_to_electrical_conductive_plate');
    }

    // ==============================================================================
    // [模块九] Carbon Plate（碳板）多科技线配方重做
    // ==============================================================================
    {
        // 仅移除该物品原有的工作台无序配方，保留其它机器配方
        event.remove({
            type: 'minecraft:crafting_shapeless',
            output: 'create_tank_defenses:carbon_plate'
        });

        // 1. 工作台：3x 煤炭平铺 -> 1x 碳板
        event.shaped(
            'create_tank_defenses:carbon_plate',
            ['CCC'],
            { C: '#minecraft:coals' }
        ).id('factory:crafting/carbon_plate_from_coal');

        // 2. 工作台：3x 木炭粉平铺 -> 1x 碳板
        event.shaped(
            'create_tank_defenses:carbon_plate',
            ['CCC'],
            { C: '#forge:dusts/charcoal' }
        ).id('factory:crafting/carbon_plate_from_charcoal_dust');

        // 3. 工作台：3x Mekanism 富集碳平铺 -> 3x 碳板
        event.shaped(
            '3x create_tank_defenses:carbon_plate',
            ['CCC'],
            { C: '#mekanism:enriched/carbon' }
        ).id('factory:crafting/carbon_plate_from_enriched_carbon');

        // 4. IE 电弧炉：1x 煤炭块 + 3x 煤炭 -> 5x 碳板
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'create_tank_defenses:carbon_plate', count: 5 }
            ],
            input: {
                base_ingredient: { tag: 'forge:storage_blocks/coal' },
                count: 1
            },
            additives: [
                {
                    base_ingredient: { tag: 'minecraft:coals' },
                    count: 3
                }
            ],
            time: 800,
            energy: 409600
        }).id('factory:ie/arc_furnace/carbon_plate_from_coal');

        // 5. IE 电弧炉：1x 煤炭块 + 3x 木炭粉 -> 5x 碳板
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'create_tank_defenses:carbon_plate', count: 5 }
            ],
            input: {
                base_ingredient: { tag: 'forge:storage_blocks/coal' },
                count: 1
            },
            additives: [
                {
                    base_ingredient: { tag: 'forge:dusts/charcoal' },
                    count: 3
                }
            ],
            time: 800,
            energy: 409600
        }).id('factory:ie/arc_furnace/carbon_plate_from_charcoal_dust');

        // 6. Create 机械动力：高定向热解石墨粉辊压 -> 1x 碳板
        event.recipes.create.pressing(
            'create_tank_defenses:carbon_plate',
            'immersiveengineering:dust_hop_graphite'
        ).id('factory:create/pressing/hop_graphite_to_carbon_plate');
    }


    // ==============================================================================
    // [模块十] Ceramic Plate（陶瓷板）多科技线配方重做
    // 基准：原配方 3x 陶瓦 -> 1x 陶瓷板
    // 手工路线基本维持原成本，机器路线逐步提高材料利用率
    // ==============================================================================
    {
        // 移除原有：3x #mekanism:colorable/terracotta 无序合成 1x 陶瓷板
        event.remove({
            type: 'minecraft:crafting_shapeless',
            output: 'create_tank_defenses:ceramic_plate'
        });

        // 1. 工作台基准路线：3x 陶瓦横向平铺 -> 1x 陶瓷板
        // 完全维持原版材料成本，只把无序合成改为有序压板式合成。
        event.shaped(
            'create_tank_defenses:ceramic_plate',
            ['TTT'],
            { T: '#mekanism:colorable/terracotta' }
        ).id('factory:crafting/ceramic_plate_from_terracotta');

        // 2. 工作台砖材路线：9x 烧制砖 -> 1x 陶瓷板
        // 原配方 3 陶瓦约等于 12 份黏土；此路线用 9 份烧制砖，略省原料但需要逐个烧制。
        event.shaped(
            'create_tank_defenses:ceramic_plate',
            ['BBB', 'BBB', 'BBB'],
            { B: '#forge:ingots/brick' }
        ).id('factory:crafting/ceramic_plate_from_bricks');

        // 3. 工作台耐火路线：6x 下界砖 -> 1x 陶瓷板
        // 作为进入下界后的替代材料路线，不依赖主世界黏土矿源。
        event.shaped(
            'create_tank_defenses:ceramic_plate',
            ['NNN', 'NNN'],
            { N: '#forge:ingots/nether_brick' }
        ).id('factory:crafting/ceramic_plate_from_nether_bricks');

        // 4. Create 加热压实：8x 黏土 -> 1x 陶瓷板
        // 相比基准 12 份黏土约节省 1/3 原料，但需要机械动力加工与加热。
        event.recipes.create.compacting(
            'create_tank_defenses:ceramic_plate',
            ['8x #forge:clay']
        ).heated().id('factory:create/compacting/clay_to_ceramic_plate');

        // 5. Mekanism 融合机：1x 陶瓦 + 8x 烧制砖 -> 1x 陶瓷板
        // 总黏土等价值约 12 份：与手工基准相当，但明显高于 Create 的 8 份，体现一次成型的便利溢价。
        event.recipes.mekanism.combining(
            'create_tank_defenses:ceramic_plate',
            '#mekanism:colorable/terracotta',
            '8x #forge:ingots/brick'
        ).id('factory:mekanism/combining/terracotta_bricks_to_ceramic_plate');

        // 6. IE 电弧炉批量烧结：3x 黏土块 + 6x 烧制砖 + 3x 下界砖 -> 3x 陶瓷板
        // 高温批处理路线：约为手工路线 2 倍的黏土利用率，但需要下界材料并承担高耗能/长耗时。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'create_tank_defenses:ceramic_plate', count: 3 }
            ],
            // 仍按 3 黏土块一批烧结；主输入只要求 1 个，剩余 2 个转入辅料槽。
            input: { tag: 'forge:storage_blocks/clay' },
            additives: [
                {
                    base_ingredient: { tag: 'forge:storage_blocks/clay' },
                    count: 2
                },
                {
                    base_ingredient: { tag: 'forge:ingots/brick' },
                    count: 6
                },
                {
                    base_ingredient: { tag: 'forge:ingots/nether_brick' },
                    count: 3
                }
            ],
            time: 1000,
            energy: 512000
        }).id('factory:ie/arc_furnace/ceramic_plate_batch_sintering');
    }


    // ==============================================================================
    // [模块十一] Quartz Plate（石英板）多科技线配方重做
    // 基准：原配方 3x 石英 -> 1x 石英板
    // 规则：直接使用石英/赛特斯石英时，每产出 1 块板必须额外消耗 1 个铁锭；
    //       Quartz Enriched Iron 已视为完成石英-铁预复合，因此相关路线不再额外消耗铁锭。
    //       石英粉与原石英按 1:1 物料等价，但因多一道粉碎工序，机器路线给予小幅材料效率奖励。
    // ==============================================================================
    {
        // 移除原有：3x #forge:gems/quartz 无序合成 1x 石英板
        event.remove({
            type: 'minecraft:crafting_shapeless',
            output: 'create_tank_defenses:quartz_plate'
        });

        // 1. 工作台基础路线：3x 下界石英 + 1x 铁锭 -> 1x 石英板
        // 保持原石英成本不变，只新增每块板 1 个铁锭的结构材料成本。
        event.shaped(
            'create_tank_defenses:quartz_plate',
            ['QQQ', ' I '],
            {
                Q: '#forge:gems/quartz',
                I: '#forge:ingots/iron'
            }
        ).id('factory:crafting/quartz_plate_from_quartz_and_iron');

        // 2. 工作台赛特斯路线：3x 赛特斯石英 + 1x 铁锭 -> 1x 石英板
        event.shaped(
            'create_tank_defenses:quartz_plate',
            ['CCC', ' I '],
            {
                C: '#forge:gems/certus_quartz',
                I: '#forge:ingots/iron'
            }
        ).id('factory:crafting/quartz_plate_from_certus_and_iron');

        // 3. Create 基础加热压实（无硝石）：5x 石英粉 + 2x 铁锭 -> 2x 石英板
        // 无硝石也可正常生产；粉末比原石英多一道粉碎工序，因此给予小幅材料效率提升：2.5 石英粉/板。
        // 每块板仍严格消耗 1 个铁锭。
        event.recipes.create.compacting(
            '2x create_tank_defenses:quartz_plate',
            [
                '5x #forge:dusts/quartz',
                '2x #forge:ingots/iron'
            ]
        ).heated().id('factory:create/compacting/quartz_dust_to_quartz_plate_base');

        // 4. Create 硝石增产压实：6x 石英粉 + 3x 铁锭 + 1x 硝石粉 -> 3x 石英板
        // 硝石只作为可选助熔/增产辅料：石英耗量降至 2 粉/板，但铁成本仍保持 1 锭/板。
        event.recipes.create.compacting(
            '3x create_tank_defenses:quartz_plate',
            [
                '6x #forge:dusts/quartz',
                '3x #forge:ingots/iron',
                '#forge:dusts/saltpeter'
            ]
        ).heated().id('factory:create/compacting/quartz_dust_to_quartz_plate_saltpeter_boost');

        // 5. Create 基础加热压实（无硝石）：5x 赛特斯石英粉 + 2x 铁锭 -> 2x 石英板
        event.recipes.create.compacting(
            '2x create_tank_defenses:quartz_plate',
            [
                '5x #forge:dusts/certus_quartz',
                '2x #forge:ingots/iron'
            ]
        ).heated().id('factory:create/compacting/certus_dust_to_quartz_plate_base');

        // 6. Create 硝石增产压实：6x 赛特斯石英粉 + 3x 铁锭 + 1x 硝石粉 -> 3x 石英板
        event.recipes.create.compacting(
            '3x create_tank_defenses:quartz_plate',
            [
                '6x #forge:dusts/certus_quartz',
                '3x #forge:ingots/iron',
                '#forge:dusts/saltpeter'
            ]
        ).heated().id('factory:create/compacting/certus_dust_to_quartz_plate_saltpeter_boost');

        // 7. Mekanism 融合机：1x 石英富集铁 + 3x 石英粉 -> 1x 石英板
        // 一步自动化便利路线，粉料成本高于 Create 基础压实的 2.5 粉/板。
        // Quartz Enriched Iron 已经承担铁质骨架，因此不再额外加入铁锭。
        event.recipes.mekanism.combining(
            'create_tank_defenses:quartz_plate',
            'refinedstorage:quartz_enriched_iron',
            '3x #forge:dusts/quartz'
        ).id('factory:mekanism/combining/quartz_enriched_iron_to_quartz_plate');

        // 8. Mekanism 融合机：1x 石英富集铁 + 3x 赛特斯石英粉 -> 1x 石英板
        event.recipes.mekanism.combining(
            'create_tank_defenses:quartz_plate',
            'refinedstorage:quartz_enriched_iron',
            '3x #forge:dusts/certus_quartz'
        ).id('factory:mekanism/combining/quartz_enriched_iron_certus_to_quartz_plate');

        // 9. IE 电弧炉基础批量烧结：8x 石英富集铁 + 8x 石英粉 + 8x 赛特斯石英粉 -> 8x 石英板
        // 基础路线不需要硝石粉；Quartz Enriched Iron 已承担铁质部分，因此不额外消耗铁锭。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'create_tank_defenses:quartz_plate', count: 8 }
            ],
            // 保留 8 个石英富集铁的批量成本；主输入 1 个，其余 7 个放辅料槽。
            input: { item: 'refinedstorage:quartz_enriched_iron' },
            additives: [
                {
                    base_ingredient: { item: 'refinedstorage:quartz_enriched_iron' },
                    count: 7
                },
                {
                    base_ingredient: { tag: 'forge:dusts/quartz' },
                    count: 8
                },
                {
                    base_ingredient: { tag: 'forge:dusts/certus_quartz' },
                    count: 8
                }
            ],
            time: 1200,
            energy: 819200
        }).id('factory:ie/arc_furnace/quartz_plate_batch_sintering_base');

        // 10. IE 电弧炉硝石增产烧结：相同主体材料 + 4x 硝石粉 -> 10x 石英板
        // 硝石粉只作为助熔/增产辅料：不是生产石英板的必要材料，使用后批次产量由 8 提升至 10。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'create_tank_defenses:quartz_plate', count: 10 }
            ],
            // 增产路线同样保持原 8 个石英富集铁整批成本；主输入 1 个，其余 7 个放辅料。
            // 加上石英粉、赛特斯粉、硝石后刚好占满 IE 的 4 个辅料槽。
            input: { item: 'refinedstorage:quartz_enriched_iron' },
            additives: [
                {
                    base_ingredient: { item: 'refinedstorage:quartz_enriched_iron' },
                    count: 7
                },
                {
                    base_ingredient: { tag: 'forge:dusts/quartz' },
                    count: 8
                },
                {
                    base_ingredient: { tag: 'forge:dusts/certus_quartz' },
                    count: 8
                },
                {
                    base_ingredient: { tag: 'forge:dusts/saltpeter' },
                    count: 4
                }
            ],
            time: 1200,
            energy: 819200
        }).id('factory:ie/arc_furnace/quartz_plate_batch_sintering_saltpeter_boost');
    }


    // ==============================================================================
    // [模块十二] Create Big Cannons 炼钢搅拌路线重做
    // 原路线：2x 铁锭 + 1x 煤炭，加热搅拌 -> 2x 钢锭
    // 铸造砂炼钢使用铸铁锭；铁锭的两条搅拌路线改为生产熔融铸铁。
    // 无砂炼钢同样使用铸铁锭，与铁锭炼铸铁的输入区分。
    // ==============================================================================
    {
        // 删除原有“2 铁锭 + 1 煤炭 -> 钢锭”的 Create 加热搅拌路线。
        // 使用 recipe type + 输出 + 煤炭输入联合过滤，避免影响其它工艺类型的钢锭配方。
        event.remove({
            type: 'create:mixing',
            output: 'createbigcannons:steel_ingot',
            input: '#minecraft:coals'
        });

        // 铸造砂路线：2x 铸铁锭 + 1x 煤炭类材料 + 1x 铸造砂，加热搅拌炼钢。
        // 铸造砂作为耐火/造渣介质，每次消耗 1 个，不返还。
        // -> 固定 180 mB 熔融钢（= 2 钢锭）
        // -> 固定 10 mB 煤炭流体
        // -> 50% 概率 9x 灰堆
        event.recipes.create.mixing(
            [
                Fluid.of('createbigcannons:molten_steel', 180),
                Fluid.of('create_tank_defenses:coal_fluid', 10),
                Item.of('create_tank_defenses:ash_pile', 9).withChance(0.5)
            ],
            [
                '2x #createbigcannons:ingot_cast_iron',
                '#minecraft:coals',
                '1x createbigcannons:casting_sand'
            ]
        ).heated().id('factory:create/mixing/casting_sand_steelmaking');

        // 一般炼钢重新启用：2 铸铁锭 + 1 煤炭类材料。
        // -> 90 mB 钢 + 10 mB 煤炭流体，50% 概率 1 矿渣碎屑。
        event.recipes.create.mixing(
            [
                Fluid.of('createbigcannons:molten_steel', 90),
                Fluid.of('create_tank_defenses:coal_fluid', 10),
                Item.of('create_tank_defenses:slag_scraps', 1).withChance(0.5)
            ],
            ['2x #createbigcannons:ingot_cast_iron', '#minecraft:coals']
        ).heated().id('factory:create/mixing/basic_iron_coal_molten_steel');

        // 无砂炼铸铁：2 铁锭 + 1 煤炭类材料 -> 90 mB 铸铁 + 10 mB 煤炭流体。
        // -> 50% 概率 1 矿渣碎屑。
        event.recipes.create.mixing(
            [
                Fluid.of('createbigcannons:molten_cast_iron', 90),
                Fluid.of('create_tank_defenses:coal_fluid', 10),
                Item.of('create_tank_defenses:slag_scraps', 1).withChance(0.5)
            ],
            ['2x #forge:ingots/iron', '#minecraft:coals']
        ).heated().id('factory:create/mixing/basic_iron_coal_molten_cast_iron');

        // 铸造砂炼铸铁：180 mB 铸铁 + 10 mB 煤炭流体，50% 概率 3 灰堆。
        // 铸造砂消耗 1 个，不返还。
        event.recipes.create.mixing(
            [
                Fluid.of('createbigcannons:molten_cast_iron', 180),
                Fluid.of('create_tank_defenses:coal_fluid', 10),
                Item.of('create_tank_defenses:ash_pile', 3).withChance(0.5)
            ],
            [
                '2x #forge:ingots/iron',
                '#minecraft:coals',
                '1x createbigcannons:casting_sand'
            ]
        ).heated().id('factory:create/mixing/casting_sand_molten_cast_iron');
    }


});
// ==============================================================================
// 铝加工兼容：IE 铝接入 Mekanism / Create 基础矿物处理线
// ==============================================================================
ServerEvents.recipes(event => {
    // 3 个任意 Forge 粗铝 -> 4 个 IE 铝粉（Mekanism 富集仓）
    // 使用 Mekanism 原生 ItemStackIngredient JSON，明确要求一次消耗 3 个输入。
    event.custom({
        type: 'mekanism:enriching',
        input: {
            ingredient: { tag: 'forge:raw_materials/aluminum' },
            amount: 3
        },
        output: {
            item: 'immersiveengineering:dust_aluminum',
            count: 4
        }
    }).id('kubejs:mekanism/enriching/aluminum_raw_materials_to_dust');

    // 1 个任意 Forge 粗铝块 -> 12 个 IE 铝粉（Mekanism 富集仓）
    event.custom({
        type: 'mekanism:enriching',
        input: {
            ingredient: { tag: 'forge:storage_blocks/raw_aluminum' }
        },
        output: {
            item: 'immersiveengineering:dust_aluminum',
            count: 12
        }
    }).id('kubejs:mekanism/enriching/raw_aluminum_block_to_dust');

    // 1 个任意 Forge 铝锭 -> 1 个 IE 铝粉（Mekanism 粉碎机）
    event.custom({
        type: 'mekanism:crushing',
        input: {
            ingredient: { tag: 'forge:ingots/aluminum' }
        },
        output: {
            item: 'immersiveengineering:dust_aluminum'
        }
    }).id('kubejs:mekanism/crushing/aluminum_ingot_to_dust');

    // 1 个任意 Forge 铝锭 -> 1 个 IE 铝粉（Create 粉碎轮）
    event.recipes.create.crushing(
        'immersiveengineering:dust_aluminum',
        '#forge:ingots/aluminum'
    ).id('kubejs:create/crushing/aluminum_ingot_to_dust');
});


// ==============================================================================
// IE 1.20.1 的 Mixer/Bottling 流体输入使用 FluidTagInput。
// 为需要“精确指定单一流体”的配方创建单成员标签，避免误接受其它酸液。
// ==============================================================================
ServerEvents.tags('fluid', event => {
    event.add('kubejs:redstone_acid_only', 'immersiveengineering:redstone_acid');
    event.add('kubejs:lumisene_only', 'supplementaries:lumisene');

    // 虚空产矿（模块四）：汽油与煤油合并为同一档石油溶剂，
    // 对应 kubejs:void_mining/<矿池>_dragon_egg_solvent 这条 Create 搅拌配方。
    event.add('kubejs:void_mining_solvent', [
        'immersivepetroleum:gasoline',
        'immersivepetroleum:kerosene'
    ]);
});
