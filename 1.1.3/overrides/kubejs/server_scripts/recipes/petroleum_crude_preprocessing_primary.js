// 文件名: server_scripts/recipes/petroleum_crude_preprocessing_primary.js
// 功能: 污染原油、重质原油、轻质原油的 Create 前处理。
// 性能约束: 单个配方一次消耗的任一流体不超过 500 mB，避免工作盆连续加工卡顿。

ServerEvents.recipes(event => {
    // 重质原油：热压/脱沥青。
    // 500 mB 重质原油 -> 375 mB 普通原油 + 3 沥青。
    event.recipes.create.compacting(
        [
            Fluid.of('immersivepetroleum:crudeoil', 375),
            '3x immersivepetroleum:bitumen'
        ],
        Fluid.of('kubejs:heavy_crude_oil', 500)
    ).heated().id('kubejs:petroleum/preprocess/heavy_crude_oil');

    // 轻质原油：富轻馏分油品的加热重整。
    // 100 mB + 3 红石 -> 60 mB 汽油 + 30 mB 石脑油，并有 10% 概率产出 1 沥青。
    // 仅保留 2 种流体输出，避免 Create 工作盆第三流体输出导致连续加工中断。
    event.recipes.create.mixing(
        [
            Fluid.of('immersivepetroleum:gasoline', 60),
            Fluid.of('immersivepetroleum:naphtha', 30),
            Item.of('immersivepetroleum:bitumen').withChance(0.10)
        ],
        [
            Fluid.of('kubejs:light_crude_oil', 100),
            '3x minecraft:redstone'
        ]
    ).heated().id('kubejs:petroleum/preprocess/light_crude_oil');

    // 污染原油：吸附净化后等体积转化为重油。
    // 吸附出的污染沉积物有 99% 概率形成 1 个 Toxic Paste。
    event.recipes.create.mixing(
        [
            Fluid.of('kubejs:heavy_crude_oil', 250),
            Item.of('alexscaves:toxic_paste').withChance(0.99)
        ],
        [
            Fluid.of('kubejs:polluted_crude_oil', 250),
            '2x kubejs:activated_carbon',
            'minecraft:slime_ball'
        ]
    ).heated().id('kubejs:petroleum/preprocess/polluted_crude_oil');
});
