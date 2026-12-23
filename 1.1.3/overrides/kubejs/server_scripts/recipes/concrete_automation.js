// 混凝土自动凝固与镀铅：Create / IE / Mekanism 平行路线。
// 骨架消耗：1 IE 纤维板或任意颜色羊毛；每块消耗 1000 mB IE 混凝土流体。
// IE 镀铅直接复用原生工作台配方，由自动装配机识别，不重复注册。

ServerEvents.tags('item', event => {
    event.add('kubejs:concrete/fiber_scaffolds', [
        'immersiveengineering:fiberboard',
        '#minecraft:wool'
    ]);
});

ServerEvents.tags('fluid', event => {
    event.add('kubejs:concrete/wet_concrete', 'immersiveengineering:concrete');
});

ServerEvents.recipes(event => {
    const CONCRETE = 'immersiveengineering:concrete';
    const LEADED_CONCRETE = 'immersiveengineering:concrete_leaded';
    const SCAFFOLDS = 'kubejs:concrete/fiber_scaffolds';

    // Create：注液器直接成型，不需要在世界中放置流体等待凝固。
    event.recipes.create.filling(CONCRETE, [
        '#' + SCAFFOLDS,
        Fluid.of(CONCRETE, 1000)
    ]).id('kubejs:concrete/create/filling');

    // 动力机械手安装并消耗 1 铅板。
    event.recipes.create.deploying(LEADED_CONCRETE, [
        CONCRETE,
        '#forge:plates/lead'
    ]).id('kubejs:concrete/create/deploying_lead_plate');

    // IE：装瓶机使用精确流体标签；工时和能耗遵循机器配置。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        inputs: [
            { base_ingredient: { tag: SCAFFOLDS }, count: 1 }
        ],
        results: [
            { base_ingredient: { item: CONCRETE }, count: 1 }
        ],
        fluid: { tag: 'kubejs:concrete/wet_concrete', amount: 1000 }
    }).id('kubejs:concrete/ie/bottling');

    // MEK：四倍批量成型。水蒸气作为养护介质，输入 10 mB、返还
    // 5 mB，因而每批净消耗 5 mB；这里不是可发电的 mekanism:steam。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { amount: 4, ingredient: { tag: SCAFFOLDS } },
        fluidInput: { amount: 4000, fluid: CONCRETE },
        gasInput: { amount: 10, gas: 'mekanism:water_vapor' },
        itemOutput: { item: CONCRETE, count: 4 },
        gasOutput: { amount: 5, gas: 'mekanism:water_vapor' },
        duration: 60
    }).id('kubejs:concrete/mekanism/reaction_bulk');

    event.custom({
        type: 'mekanism:combining',
        mainInput: { ingredient: { item: CONCRETE } },
        extraInput: { ingredient: { tag: 'forge:plates/lead' } },
        output: { item: LEADED_CONCRETE }
    }).id('kubejs:concrete/mekanism/combining_lead_plate');
});
