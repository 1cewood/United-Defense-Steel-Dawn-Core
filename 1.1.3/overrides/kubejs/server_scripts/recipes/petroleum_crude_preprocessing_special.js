// 文件名: server_scripts/recipes/petroleum_crude_preprocessing_special.js
// 功能: 石蜡基、硫化、环烷基原油的 Create 前处理。
// 性能约束: 单个配方一次消耗的任一流体不超过 500 mB。

ServerEvents.recipes(event => {
    // 石蜡基原油：热压分离石蜡和润滑馏分。
    // 200 mB -> 175 mB 轻质原油 + 25 mB 润滑油 + 2 石蜡。
    event.recipes.create.compacting(
        [
            Fluid.of('kubejs:light_crude_oil', 175),
            Fluid.of('immersivepetroleum:lubricant', 25),
            '2x immersivepetroleum:paraffin_wax'
        ],
        Fluid.of('kubejs:paraffinic_crude_oil', 200)
    ).heated().id('kubejs:petroleum/preprocess/paraffinic_crude_oil');

    // 硫化原油：石灰石脱硫。
    // 最终小批次保持 250 mB 输入：225 mB 重油 + 25 mB 含硫柴油。
    // 固体副产调整为硫磺粉与灰烬各 50% 概率产出 1 个。
    event.recipes.create.mixing(
        [
            Fluid.of('kubejs:heavy_crude_oil', 225),
            Fluid.of('immersivepetroleum:diesel_sulfur', 25),
            Item.of('immersiveengineering:dust_sulfur').withChance(0.5),
            Item.of('supplementaries:ash').withChance(0.5)
        ],
        [
            Fluid.of('kubejs:sour_crude_oil', 250),
            'alexscaves:limestone'
        ]
    ).heated().id('kubejs:petroleum/preprocess/sour_crude_oil');

    // 环烷基原油：工程塑胶板作为耐油分离介质。
    // 每 250 mB -> 200 mB 重油 + 50 mB 柴油；工程塑胶板 80% 概率返还。
    event.recipes.create.mixing(
        [
            Fluid.of('kubejs:heavy_crude_oil', 200),
            Fluid.of('immersivepetroleum:diesel', 50),
            Item.of('immersiveengineering:plate_duroplast').withChance(0.8)
        ],
        [
            Fluid.of('kubejs:naphthenic_crude_oil', 250),
            'immersiveengineering:plate_duroplast'
        ]
    ).heated().id('kubejs:petroleum/preprocess/naphthenic_crude_oil');
});
