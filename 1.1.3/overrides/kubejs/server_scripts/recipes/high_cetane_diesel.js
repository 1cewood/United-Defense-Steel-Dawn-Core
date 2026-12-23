// 文件名: server_scripts/recipes/high_cetane_diesel.js
// 功能: 使用硝化火药对沉浸原油柴油进行改质，生产高十六烷值柴油。
//
// 设计:
// - 石油柴油路线：IE 每份硝化火药处理 125 mB，Create 处理 100 mB，流体体积不变。
// - 生物柴油路线效率较低：IE 转化率约 41.7%，Create 转化率 40%。
// - 输出不加入 forge:diesel，避免成品被普通柴油配方再次加工。

ServerEvents.tags('fluid', event => {
    // 为需要体现高热值的燃料配方提供独立标签，避免继承所有普通柴油用途。
    event.add('kubejs:fuels/high_cetane_diesel', 'kubejs:high_cetane_diesel');
});

ServerEvents.recipes(event => {
    // IE 大型搅拌机：1 硝化火药 + 125 mB 柴油 -> 125 mB 高十六烷值柴油。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'createbigcannons:nitropowder' },
                count: 1
            }
        ],
        fluid: {
            tag: 'forge:diesel',
            amount: 125
        },
        result: {
            fluid: 'kubejs:high_cetane_diesel',
            amount: 125
        },
        energy: 16000
    }).id('kubejs:high_cetane_diesel/ie_mixer');

    // IE 大型搅拌机生物柴油路线：300 mB 生物柴油 -> 125 mB 高十六烷值柴油。
    // 转化率约 41.7%，避免可再生生物柴油近乎无损升级为高热值燃料。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'createbigcannons:nitropowder' },
                count: 1
            }
        ],
        fluid: {
            tag: 'forge:biodiesel',
            amount: 300
        },
        result: {
            fluid: 'kubejs:high_cetane_diesel',
            amount: 125
        },
        energy: 16000
    }).id('kubejs:high_cetane_diesel/ie_mixer_biodiesel');

    // Create 机械搅拌：常温配方，不附加 heated/superheated 条件。
    // 原生 JSON 写法允许用 fluidTag 接受 forge:diesel 中的柴油。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'createbigcannons:nitropowder' },
            { amount: 100, fluidTag: 'forge:diesel' }
        ],
        results: [
            { amount: 100, fluid: 'kubejs:high_cetane_diesel' }
        ]
    }).id('kubejs:high_cetane_diesel/create_mixing');

    // Create 机械搅拌生物柴油路线：250 mB -> 100 mB，转化率 40%。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'createbigcannons:nitropowder' },
            { amount: 250, fluidTag: 'forge:biodiesel' }
        ],
        results: [
            { amount: 100, fluid: 'kubejs:high_cetane_diesel' }
        ]
    }).id('kubejs:high_cetane_diesel/create_mixing_biodiesel');

    // Create 加热分离回收：活性炭吸附改质过程中形成的杂质。
    // 250 mB 高十六烷值柴油 + 1 活性炭 -> 200 mB 普通柴油 + 1 硝化火药。
    // 相比正向路线固定损失 50 mB 柴油及至少 1 个硝化火药，避免往返复制资源。
    event.recipes.create.mixing(
        [
            Fluid.of('immersivepetroleum:diesel', 200),
            'createbigcannons:nitropowder'
        ],
        [
            Fluid.of('kubejs:high_cetane_diesel', 250),
            'kubejs:activated_carbon'
        ]
    ).heated().id('kubejs:high_cetane_diesel/create_recovery');

    // Immersive Technology 液体锅炉：普通柴油每周期消耗 14 mB，
    // 高十六烷值柴油降至 10 mB，等效提升约 40% 的利用率。
    event.custom({
        type: 'immersivetechnology:boiler_liquid',
        heatPerTick: 0.1,
        input: {
            amount: 10,
            tag: 'kubejs:fuels/high_cetane_diesel'
        },
        targetHeat: 600.0,
        time: 10
    }).id('kubejs:high_cetane_diesel/it_boiler_liquid');

    // Immersive Technology 燃气轮机：普通柴油每周期消耗 114 mB，
    // 高十六烷值柴油消耗 82 mB，保持相同扭矩、周期和烟气产量。
    event.custom({
        type: 'immersivetechnology:gas_turbine',
        input: {
            amount: 82,
            tag: 'kubejs:fuels/high_cetane_diesel'
        },
        output: {
            amount: 1000,
            fluid: 'immersivetechnology:flue_gas'
        },
        time: 10,
        torque: 1.0
    }).id('kubejs:high_cetane_diesel/it_gas_turbine');

    // Create Crafts & Additions 液体燃烧器：普通柴油为 48000 tick/桶，
    // 高十六烷值柴油为 67200 tick/桶，同样可提供过热燃烧。
    event.custom({
        type: 'createaddition:liquid_burning',
        input: {
            fluidTag: 'kubejs:fuels/high_cetane_diesel',
            amount: 1000
        },
        burnTime: 67200,
        superheated: true,
        conditions: [
            {
                fluidTag: 'kubejs:fuels/high_cetane_diesel',
                type: 'createaddition:has_fluid_tag'
            }
        ]
    }).id('kubejs:high_cetane_diesel/createaddition_liquid_burning');
});
