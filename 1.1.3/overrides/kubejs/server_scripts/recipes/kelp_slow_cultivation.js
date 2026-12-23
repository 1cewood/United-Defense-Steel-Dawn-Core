// 原版海带的低成本、低吞吐工业培养路线。
// 三条配方互为平行方案：不要求玩家先建成另一模组的生产线。

ServerEvents.recipes(event => {
    // IE 园艺玻璃罩：沙子作为海带的基础培养基。
    // 采用小麦等常规作物的 640 tick 周期；耗电沿用园艺玻璃罩的标准机器配置。
    event.custom({
        type: 'immersiveengineering:cloche',
        input: { item: 'minecraft:kelp' },
        render: {
            type: 'stacking',
            block: 'minecraft:kelp'
        },
        results: [
            { item: 'minecraft:kelp' }
        ],
        soil: { tag: 'forge:sand' },
        time: 640
    }).id('kubejs:kelp_cultivation/ie/cloche_biomass_pellet');

    // MEK 加压反应室：少量营养糊培养，氧气仅作为循环气氛。
    // 1 海带 + 100 mB 营养糊，60 秒后得到 6 海带；氧气等量返还。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: {
            ingredient: { item: 'minecraft:kelp' }
        },
        fluidInput: {
            amount: 100,
            fluid: 'mekanism:nutritional_paste'
        },
        gasInput: {
            amount: 2,
            gas: 'mekanism:oxygen'
        },
        itemOutput: {
            item: 'minecraft:kelp',
            count: 6
        },
        gasOutput: {
            amount: 1,
            gas: 'mekanism:oxygen'
        },
        duration: 1200,
        energyRequired: 20
    }).id('kubejs:kelp_cultivation/mekanism/prc_nutritional_paste');

    // Create 机械搅拌：不需要加热，以一份孢子生物质和 250 mB 水完成培养。
    // 最终返还 200 mB 水，因此每轮净耗水 50 mB。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'minecraft:kelp' },
            { item: 'createaddition:biomass' },
            { amount: 250, fluid: 'minecraft:water', nbt: {} }
        ],
        results: [
            { item: 'minecraft:kelp', count: 4 },
            { amount: 200, fluid: 'minecraft:water', nbt: {} }
        ],
        processingTime: 1600
    }).id('kubejs:kelp_cultivation/create/mixing_biomass');
});
