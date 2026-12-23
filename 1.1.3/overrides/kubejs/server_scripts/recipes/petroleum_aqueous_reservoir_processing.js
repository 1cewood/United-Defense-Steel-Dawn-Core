// 文件名: server_scripts/recipes/petroleum_aqueous_reservoir_processing.js
// 功能: 特殊地下水系与孢子侵入流体的工业处理。
// 设计约束: Create 工作盆单次流体输入保持小批次，避免连续处理卡顿。

// IE / IP 工业机器使用 Fluid Tag 解析输入流体。
ServerEvents.tags('fluid', event => {
    event.add('kubejs:petroleum/aqueous/mineralized_brine', 'kubejs:mineralized_brine');
    event.add(
        'kubejs:petroleum/aqueous/mineralized_nutritional_paste',
        'kubejs:mineralized_nutritional_paste'
    );
    event.add('kubejs:petroleum/aqueous/acidified_brine', 'kubejs:acidified_brine');
    event.add('kubejs:petroleum/aqueous/acidic_distillate', 'kubejs:acidic_distillate');
});

ServerEvents.recipes(event => {
    // 矿化卤水浓缩：100 mB 矿化卤水 -> 50 mB Mekanism 盐水 + 1 IE 硝石粉。
    // 其余液相被视为加热蒸发/不可回收水分与杂质。
    event.recipes.create.mixing(
        [
            Fluid.of('mekanism:brine', 50),
            'immersiveengineering:dust_saltpeter'
        ],
        Fluid.of('kubejs:mineralized_brine', 100)
    ).heated().id('kubejs:petroleum/aquifer/mineralized_brine_concentration');

    // 酸化卤水初步浓缩：100 mB -> 25 mB 盐水 + 25 mB 酸性馏出液。
    event.recipes.create.mixing(
        [
            Fluid.of('mekanism:brine', 25),
            Fluid.of('kubejs:acidic_distillate', 25)
        ],
        Fluid.of('kubejs:acidified_brine', 100)
    ).heated().id('kubejs:petroleum/aquifer/acidified_brine_concentration');

    // 酸性馏出液精制：25 mB -> 15 mB Alex 酸液 + 10 mB Mekanism 硫酸。
    event.recipes.create.mixing(
        [
            Fluid.of('alexscaves:acid', 15),
            Fluid.of('mekanism:sulfuric_acid', 10)
        ],
        Fluid.of('kubejs:acidic_distillate', 25)
    ).heated().id('kubejs:petroleum/aquifer/acidic_distillate_separation');

    // 矿化营养糊压滤：工作盆 + 机械动力压机，不需要加热。
    // 250 mB 矿化营养糊 + 1 IE 坚韧布料 -> 150 mB Mek 营养糊 + 100 mB 污水。
    // 坚韧布料作为一次性滤布消耗，用于截留矿物杂质与菌质沉积。
    event.recipes.create.compacting(
        [
            Fluid.of('mekanism:nutritional_paste', 150),
            Fluid.of('adpother:polluted_water_still', 100)
        ],
        [
            Fluid.of('kubejs:mineralized_nutritional_paste', 250),
            'immersiveengineering:hemp_fabric'
        ]
    ).id('kubejs:petroleum/aquifer/mineralized_nutritional_paste_pressing');

    // ===== IE / IP 中后期批量路线 =====

    // 矿化卤水工业浓缩：蒸馏塔批量蒸发水分并回收硝石。
    // 60 mB 矿化卤水 -> 30 mB Mekanism 盐水；硝石按 60% 概率保持长期产率。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/aqueous/mineralized_brine'
        },
        results: [
            {
                amount: 30,
                fluid: 'mekanism:brine'
            }
        ],
        byproducts: [
            {
                chance: '0.6',
                count: 1,
                item: 'immersiveengineering:dust_saltpeter'
            }
        ],
        time: 2,
        energy: 2458
    }).id('kubejs:petroleum/aquifer/industrial_mineralized_brine_distillation');

    // 酸化卤水工业浓缩：60 mB -> 15 mB 盐水 + 15 mB 酸性馏出液。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/aqueous/acidified_brine'
        },
        results: [
            {
                amount: 15,
                fluid: 'mekanism:brine'
            },
            {
                amount: 15,
                fluid: 'kubejs:acidic_distillate'
            }
        ],
        byproducts: [
            {
                chance: '0.06',
                count: 1,
                item: 'immersiveengineering:slag'
            }
        ],
        time: 2,
        energy: 2458
    }).id('kubejs:petroleum/aquifer/industrial_acidified_brine_distillation');

    // 酸性馏出液工业精制：60 mB -> 36 mB Alex 酸液 + 24 mB Mekanism 硫酸。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/aqueous/acidic_distillate'
        },
        results: [
            {
                amount: 36,
                fluid: 'alexscaves:acid'
            },
            {
                amount: 24,
                fluid: 'mekanism:sulfuric_acid'
            }
        ],
        byproducts: [
            {
                chance: '0.06',
                count: 1,
                item: 'immersiveengineering:slag'
            }
        ],
        time: 2,
        energy: 2458
    }).id('kubejs:petroleum/aquifer/industrial_acidic_distillate_distillation');

    // 矿化营养糊工业分离：大型蒸馏塔替代一次性坚韧布料滤芯。
    // 60 mB 矿化营养糊 -> 36 mB Mek 营养糊 + 24 mB 污水。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/aqueous/mineralized_nutritional_paste'
        },
        results: [
            {
                amount: 36,
                fluid: 'mekanism:nutritional_paste'
            },
            {
                amount: 24,
                fluid: 'adpother:polluted_water_still'
            }
        ],
        byproducts: [
            {
                chance: '0.06',
                count: 1,
                item: 'immersiveengineering:slag'
            }
        ],
        time: 2,
        energy: 2458
    }).id('kubejs:petroleum/aquifer/industrial_mineralized_nutritional_paste_separation');

    // 高产滤布路线：搅拌机消耗坚韧布料，牺牲滤材换取更高的营养糊回收率。
    // MixerRecipe 的流体输出量同时是处理时间，因此本批次耗时 800 tick。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'immersiveengineering:hemp_fabric' },
                count: 4
            }
        ],
        fluid: {
            tag: 'kubejs:petroleum/aqueous/mineralized_nutritional_paste',
            amount: 1000
        },
        result: {
            fluid: 'mekanism:nutritional_paste',
            amount: 800
        },
        energy: 409600
    }).id('kubejs:petroleum/aquifer/industrial_mineralized_nutritional_paste_mixing');

});
