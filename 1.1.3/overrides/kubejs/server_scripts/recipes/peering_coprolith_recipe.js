ServerEvents.tags('fluid', event => {
    // IE 灌装机按流体标签匹配，只接受 MEK 营养糊。
    event.add('kubejs:peering_coprolith/nutritional_paste', 'mekanism:nutritional_paste');
});

ServerEvents.recipes(event => {
    // 移除原生纯粹黑暗工作台配方；不再注册神秘宝石工作台替代配方。
    event.remove({ id: 'alexscaves:peering_coprolith' });

    // 机械动力：灵魂火缠魂，1:1 转化。
    event.recipes.create.haunting(
        'alexscaves:peering_coprolith',
        'alexscaves:porous_coprolith'
    ).id('kubejs:peering_coprolith/create/haunting');

    // 机械动力：常温搅拌，纯粹黑暗确定性返还，可循环回送。
    event.recipes.create.mixing([
        '8x alexscaves:peering_coprolith',
        'alexscaves:pure_darkness'
    ], [
        '8x alexscaves:porous_coprolith',
        'alexscaves:pure_darkness'
    ]).id('kubejs:peering_coprolith/create/darkness_catalysis');

    // IE：每个多孔秽岩注入 25 mB 营养糊，工时和耗电遵循机器配置。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: { item: 'alexscaves:porous_coprolith' },
        results: [{ base_ingredient: { item: 'alexscaves:peering_coprolith' }, count: 1 }],
        fluid: { tag: 'kubejs:peering_coprolith/nutritional_paste', amount: 25 }
    }).id('kubejs:peering_coprolith/ie/bottling');

    // MEK：单份转化，10 mB 营养糊 + 25 mB 氧气，产出 5 mB 氧气。
    // 不套用批量 PRC 帮助函数，保持指定投入产出数量。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'alexscaves:porous_coprolith' } },
        fluidInput: { amount: 10, fluid: 'mekanism:nutritional_paste' },
        gasInput: { amount: 25, gas: 'mekanism:oxygen' },
        itemOutput: { item: 'alexscaves:peering_coprolith', count: 1 },
        gasOutput: { amount: 5, gas: 'mekanism:oxygen' },
        duration: 100,
        energyRequired: 10000
    }).id('kubejs:peering_coprolith/mekanism/reaction');
});
