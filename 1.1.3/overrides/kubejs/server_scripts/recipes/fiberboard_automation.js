// 文件名: server_scripts/recipes/fiberboard_automation.js
// 功能: 为 IE 纤维板补充 Create、IE 与 Mekanism 可自动化生产路线。
// 基准比例（工作台/IE）: 1 木粉 + 125 mB 酚醛树脂 = 1 纤维板。
// Create 不耗电但额外消耗 25 mB 树脂；Mek 消耗乙烯，将树脂需求降至 50 mB。

// IE 装瓶机的流体输入使用 Fluid Tag，因此为酚醛树脂建立专用标签。
ServerEvents.tags('fluid', event => {
    event.add('kubejs:fiberboard/phenolic_resin', 'immersiveengineering:phenolic_resin');
});

ServerEvents.recipes(event => {
    const FIBERBOARD = 'immersiveengineering:fiberboard';
    const PHENOLIC_RESIN = 'immersiveengineering:phenolic_resin';

    // =============================================================
    // 配方 1：木粉 + 酚醛树脂
    // =============================================================

    // Create 注液：1 木粉 + 150 mB 树脂 -> 1 纤维板。
    // 相较工作台/IE 多消耗 25 mB 树脂，以材料损耗换取不耗电自动化。
    event.recipes.create.filling(
        FIBERBOARD,
        [
            '#forge:dusts/wood',
            Fluid.of(PHENOLIC_RESIN, 150)
        ]
    ).id('kubejs:fiberboard/create/filling_wood_dust');

    // IE 装瓶机复现相同投入产出。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        inputs: [
            {
                base_ingredient: { tag: 'forge:dusts/wood' },
                count: 1
            }
        ],
        results: [
            {
                base_ingredient: { item: FIBERBOARD },
                count: 1
            }
        ],
        fluid: {
            tag: 'kubejs:fiberboard/phenolic_resin',
            amount: 125
        },
        energy: 6400
    }).id('kubejs:fiberboard/ie/bottling_wood_dust');

    // Mek 加压反应室：以 10 mB 乙烯换取更低的树脂消耗，并副产 10 mB 氧气。
    // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: {
    //         ingredient: { tag: 'forge:dusts/wood' }
    //     },
    //     fluidInput: {
    //         amount: 50,
    //         fluid: PHENOLIC_RESIN
    //     },
    //     gasInput: {
    //         amount: 10,
    //         gas: 'mekanism:ethene'
    //     },
    //     itemOutput: {
    //         item: FIBERBOARD,
    //         count: 1
    //     },
    //     gasOutput: {
    //         amount: 10,
    //         gas: 'mekanism:oxygen'
    //     },
    //     duration: 100,
    //     energyRequired: 1000
    // }).id('kubejs:fiberboard/mekanism/reaction_wood_dust');
    event.custom(global.udsdBatchPrcRecipe({
        type: 'mekanism:reaction',
        itemInput: {
            ingredient: { tag: 'forge:dusts/wood' }
        },
        fluidInput: {
            amount: 50,
            fluid: PHENOLIC_RESIN
        },
        gasInput: {
            amount: 10,
            gas: 'mekanism:ethene'
        },
        itemOutput: {
            item: FIBERBOARD,
            count: 1
        },
        gasOutput: {
            amount: 10,
            gas: 'mekanism:oxygen'
        },
        duration: 100,
        energyRequired: 1000
    })).id('kubejs:fiberboard/mekanism/reaction_wood_dust');

    // =============================================================
    // 配方 2：工业大麻纤维 + 酚醛树脂
    // =============================================================

    // Create 搅拌：3 大麻纤维 + 150 mB 树脂 -> 2 纤维板。
    event.recipes.create.mixing(
        `2x ${FIBERBOARD}`,
        [
            '3x #forge:fiber_hemp',
            Fluid.of(PHENOLIC_RESIN, 150)
        ]
    ).id('kubejs:fiberboard/create/mixing_hemp_fiber');

    event.custom({
        type: 'immersiveengineering:bottling_machine',
        inputs: [
            {
                base_ingredient: { tag: 'forge:fiber_hemp' },
                count: 3
            }
        ],
        results: [
            {
                base_ingredient: { item: FIBERBOARD },
                count: 2
            }
        ],
        fluid: {
            tag: 'kubejs:fiberboard/phenolic_resin',
            amount: 125
        },
        energy: 9600
    }).id('kubejs:fiberboard/ie/bottling_hemp_fiber');

    // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: {
    //         amount: 3,
    //         ingredient: { tag: 'forge:fiber_hemp' }
    //     },
    //     fluidInput: {
    //         amount: 50,
    //         fluid: PHENOLIC_RESIN
    //     },
    //     gasInput: {
    //         amount: 10,
    //         gas: 'mekanism:ethene'
    //     },
    //     itemOutput: {
    //         item: FIBERBOARD,
    //         count: 2
    //     },
    //     gasOutput: {
    //         amount: 10,
    //         gas: 'mekanism:oxygen'
    //     },
    //     duration: 120,
    //     energyRequired: 1200
    // }).id('kubejs:fiberboard/mekanism/reaction_hemp_fiber');
    event.custom(global.udsdBatchPrcRecipe({
        type: 'mekanism:reaction',
        itemInput: {
            amount: 3,
            ingredient: { tag: 'forge:fiber_hemp' }
        },
        fluidInput: {
            amount: 50,
            fluid: PHENOLIC_RESIN
        },
        gasInput: {
            amount: 10,
            gas: 'mekanism:ethene'
        },
        itemOutput: {
            item: FIBERBOARD,
            count: 2
        },
        gasOutput: {
            amount: 10,
            gas: 'mekanism:oxygen'
        },
        duration: 120,
        energyRequired: 1200
    })).id('kubejs:fiberboard/mekanism/reaction_hemp_fiber');

    // =============================================================
    // 配方 2.5：线 + 酚醛树脂
    // =============================================================

    // Create 搅拌：3 线 + 150 mB 树脂 -> 2 纤维板。
    event.recipes.create.mixing(
        `2x ${FIBERBOARD}`,
        [
            '3x #forge:string',
            Fluid.of(PHENOLIC_RESIN, 150)
        ]
    ).id('kubejs:fiberboard/create/mixing_string');

    event.custom({
        type: 'immersiveengineering:bottling_machine',
        inputs: [
            {
                base_ingredient: { tag: 'forge:string' },
                count: 3
            }
        ],
        results: [
            {
                base_ingredient: { item: FIBERBOARD },
                count: 2
            }
        ],
        fluid: {
            tag: 'kubejs:fiberboard/phenolic_resin',
            amount: 125
        },
        energy: 9600
    }).id('kubejs:fiberboard/ie/bottling_string');

    // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: {
    //         amount: 3,
    //         ingredient: { tag: 'forge:string' }
    //     },
    //     fluidInput: {
    //         amount: 50,
    //         fluid: PHENOLIC_RESIN
    //     },
    //     gasInput: {
    //         amount: 10,
    //         gas: 'mekanism:ethene'
    //     },
    //     itemOutput: {
    //         item: FIBERBOARD,
    //         count: 2
    //     },
    //     gasOutput: {
    //         amount: 10,
    //         gas: 'mekanism:oxygen'
    //     },
    //     duration: 120,
    //     energyRequired: 1200
    // }).id('kubejs:fiberboard/mekanism/reaction_string');
    event.custom(global.udsdBatchPrcRecipe({
        type: 'mekanism:reaction',
        itemInput: {
            amount: 3,
            ingredient: { tag: 'forge:string' }
        },
        fluidInput: {
            amount: 50,
            fluid: PHENOLIC_RESIN
        },
        gasInput: {
            amount: 10,
            gas: 'mekanism:ethene'
        },
        itemOutput: {
            item: FIBERBOARD,
            count: 2
        },
        gasOutput: {
            amount: 10,
            gas: 'mekanism:oxygen'
        },
        duration: 120,
        energyRequired: 1200
    })).id('kubejs:fiberboard/mekanism/reaction_string');

    // =============================================================
    // 配方 3~5：Duroplast 加热辊压路线
    // =============================================================

    // 1 工程塑胶板 + 2 木粉 -> 2 纤维板。
    event.recipes.create.compacting(
        `2x ${FIBERBOARD}`,
        [
            'immersiveengineering:plate_duroplast',
            '2x #forge:dusts/wood'
        ]
    ).heated().id('kubejs:fiberboard/create/compacting_duroplast_wood_dust');

    // 1 工程塑胶板 + 5 大麻纤维 -> 2 纤维板。
    event.recipes.create.compacting(
        `2x ${FIBERBOARD}`,
        [
            'immersiveengineering:plate_duroplast',
            '5x #forge:fiber_hemp'
        ]
    ).heated().id('kubejs:fiberboard/create/compacting_duroplast_hemp_fiber');

    // 1 工程塑胶板 + 5 线 -> 2 纤维板。
    event.recipes.create.compacting(
        `2x ${FIBERBOARD}`,
        [
            'immersiveengineering:plate_duroplast',
            '5x #forge:string'
        ]
    ).heated().id('kubejs:fiberboard/create/compacting_duroplast_string');
});
