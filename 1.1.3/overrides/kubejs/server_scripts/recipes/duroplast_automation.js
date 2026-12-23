// 文件名: server_scripts/recipes/duroplast_automation.js
// 功能: 重构 Alex / IE / Mek 工业塑料互通，并补充酚醛树脂成型与切板路线。
// 材料基准:
// - 1 IE 工程塑胶板 = 250 mB 酚醛树脂（使用板材模具，模具不消耗）。
// - 1 IE Duroplast 块 = 1000 mB 酚醛树脂。
// - Create 只保留模板成型；Mek 以纸板骨架和乙烯换取稳定增产。

ServerEvents.recipes(event => {
    const PLATE = 'immersiveengineering:plate_duroplast';
    const BLOCK = 'immersiveengineering:duroplast';
    const PLATE_MOLD = 'immersiveengineering:mold_plate';
    const BLOCK_MOLD = 'immersiveengineering:mold_packing_4';
    const RESIN = 'immersiveengineering:phenolic_resin';
    const HDPE_SHEET = 'mekanism:hdpe_sheet';
    const HDPE_PELLET = 'mekanism:hdpe_pellet';
    const POLYMER_PLATE = 'alexscaves:polymer_plate';

    // =============================================================
    // 一、Mekanism / IE / Alex 工业塑料互通
    // =============================================================

    // HDPE 板灌注碳 -> IE 工程塑胶板的既有配方保留在 integrated_tech_and_recipes.js。

    // 3 IE 工程塑胶板 -> 1 HDPE 板。该反向路线存在明显压缩损耗，防止无损循环。
    event.custom({
        type: 'mekanism:enriching',
        input: {
            amount: 3,
            ingredient: { item: PLATE }
        },
        output: {
            item: HDPE_SHEET
        }
    }).id('kubejs:duroplast/mekanism/enriching_plates_to_hdpe_sheet');

    // 9 Alex 聚合物板 -> 1 HDPE 颗粒。聚合物板不再直接一对一变成 HDPE 板。
    event.custom({
        type: 'mekanism:enriching',
        input: {
            amount: 9,
            ingredient: { item: POLYMER_PLATE }
        },
        output: {
            item: HDPE_PELLET
        }
    }).id('kubejs:duroplast/mekanism/enriching_polymer_plates_to_hdpe_pellet');

    // 9 Alex 聚合物板经 IE 挤压机分解回收为 25 mB 酚醛树脂和 3 复合板。
    event.custom({
        type: 'immersiveengineering:squeezer',
        input: {
            base_ingredient: { item: POLYMER_PLATE },
            count: 9
        },
        result: {
            base_ingredient: { item: 'spore:compound_plate' },
            count: 3
        },
        fluid: {
            fluid: RESIN,
            amount: 25
        },
        energy: 25600
    }).id('kubejs:duroplast/ie/squeezer_polymer_plates_recycling');

    // =============================================================
    // 二、250 mB 酚醛树脂成型工程塑胶板
    // =============================================================

    // IE 本体已经提供：250 mB 树脂 + 板材模具 -> 1 工程塑胶板，并返还模具。

    // Create 模板成型：严格遵循 250 mB 基准，并在输出中返还板材模具。
    event.recipes.create.compacting(
        [
            PLATE,
            PLATE_MOLD
        ],
        [
            PLATE_MOLD,
            Fluid.of(RESIN, 250)
        ]
    ).heated().id('kubejs:duroplast/create/molded_plate');

    // Mek 纸板骨架增产成型：750 mB 树脂 + 1 纸板 + 10 mB 乙烯 -> 4 块板 + 10 mB 氧气。
    // 750 mB 树脂理论等价 3 块板；纸板骨架与乙烯工艺将稳定产量提高到 4 块。
    // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: {
    //         ingredient: { tag: 'forge:plates/cardboard' }
    //     },
    //     fluidInput: {
    //         amount: 750,
    //         fluid: RESIN
    //     },
    //     gasInput: {
    //         amount: 10,
    //         gas: 'mekanism:ethene'
    //     },
    //     itemOutput: {
    //         item: PLATE,
    //         count: 4
    //     },
    //     gasOutput: {
    //         amount: 10,
    //         gas: 'mekanism:oxygen'
    //     },
    //     duration: 200,
    //     energyRequired: 4000
    // }).id('kubejs:duroplast/mekanism/reaction_moldless_plates');
    event.custom({
        type: 'mekanism:reaction',
        itemInput: {
            ingredient: { tag: 'forge:plates/cardboard' }
        },
        fluidInput: {
            amount: 750,
            fluid: RESIN
        },
        gasInput: {
            amount: 10,
            gas: 'mekanism:ethene'
        },
        itemOutput: {
            item: PLATE,
            count: 4
        },
        gasOutput: {
            amount: 10,
            gas: 'mekanism:oxygen'
        },
        duration: 200,
        energyRequired: 4000
    }).id('kubejs:duroplast/mekanism/reaction_moldless_plates');

    // =============================================================
    // 三、直接成型 Duroplast 块
    // =============================================================

    // IE 本体已经提供：4000 mB 树脂 + 四联装模具 -> 4 Duroplast 块并返还模具。

    // Create 模具成型：1000 mB 树脂 -> 1 Duroplast 块，返还四联装模具。
    event.recipes.create.compacting(
        [
            BLOCK,
            BLOCK_MOLD
        ],
        [
            BLOCK_MOLD,
            Fluid.of(RESIN, 1000)
        ]
    ).heated().id('kubejs:duroplast/create/molded_block');

    // Mek 纸板骨架增产成型：750 mB 树脂即可稳定生产 1 Duroplast 块，
    // 相较 1000 mB 的材料基准节约 250 mB 树脂。
    // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: {
    //         ingredient: { tag: 'forge:storage_blocks/cardboard' }
    //     },
    //     fluidInput: {
    //         amount: 750,
    //         fluid: RESIN
    //     },
    //     gasInput: {
    //         amount: 10,
    //         gas: 'mekanism:ethene'
    //     },
    //     itemOutput: {
    //         item: BLOCK,
    //         count: 1
    //     },
    //     gasOutput: {
    //         amount: 10,
    //         gas: 'mekanism:oxygen'
    //     },
    //     duration: 240,
    //     energyRequired: 5000
    // }).id('kubejs:duroplast/mekanism/reaction_moldless_block');
    event.custom({
        type: 'mekanism:reaction',
        itemInput: {
            ingredient: { tag: 'forge:storage_blocks/cardboard' }
        },
        fluidInput: {
            amount: 750,
            fluid: RESIN
        },
        gasInput: {
            amount: 10,
            gas: 'mekanism:ethene'
        },
        itemOutput: {
            item: BLOCK,
            count: 1
        },
        gasOutput: {
            amount: 10,
            gas: 'mekanism:oxygen'
        },
        duration: 240,
        energyRequired: 5000
    }).id('kubejs:duroplast/mekanism/reaction_moldless_block');

    // =============================================================
    // 四、Duroplast 块切板：1 块 -> 4 板
    // =============================================================
    // 理论等价为 4 块板，三种锯切路线均无材料损失；不提供任何反向合成。

    event.recipes.create.cutting(
        `4x ${PLATE}`,
        BLOCK
    ).id('kubejs:duroplast/create/cutting_block_to_plates');

    event.custom({
        type: 'immersiveengineering:sawmill',
        input: { item: BLOCK },
        result: {
            item: PLATE,
            count: 4
        },
        secondaries: [],
        energy: 3200
    }).id('kubejs:duroplast/ie/sawmill_block_to_plates');

    event.custom({
        type: 'mekanism:sawing',
        input: {
            amount: 1,
            ingredient: { item: BLOCK }
        },
        mainOutput: {
            item: PLATE,
            count: 4
        }
    }).id('kubejs:duroplast/mekanism/sawing_block_to_plates');
});
