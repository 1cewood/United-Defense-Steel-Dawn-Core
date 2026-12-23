// 文件名: server_scripts/recipes/ie_diesel_generator_fuels.js
// 功能: 为 IE 柴油发电机补充整合包内的成品燃料与两种可直烧原油。
// 说明: burnTime 表示每桶（1000 mB）燃料可供柴油发电机运行的 tick 数。

ServerEvents.tags('fluid', event => {
    // 将三个模组体系中的乙醇类流体合并，统一使用相同燃烧时间。
    event.add('kubejs:diesel_generator/ethanol', [
        '#forge:ethanol',
        '#forge:bioethanol',
        '#forge:biofuel'
    ]);

    // forge:plantoil 同时包含 IE 植物油；这里单独限定为 Create Addition 种子油。
    event.add('kubejs:diesel_generator/seed_oil', 'createaddition:seed_oil');

});

ServerEvents.recipes(event => {
    const fuels = [
        // 硝化改质柴油：450 tick/桶，比普通柴油的 322 tick/桶提高约 40%。
        { id: 'high_cetane_diesel', tag: 'kubejs:fuels/high_cetane_diesel', burnTime: 450 },

        // 汽油：250 tick/桶。生物柴油由 biodiesel_power_balance.js 单独削弱为 125 tick/桶。
        { id: 'gasoline', tag: 'forge:gasoline', burnTime: 250 },

        // 石脑油和苯：125 tick/桶。
        { id: 'naphtha', tag: 'forge:naphtha', burnTime: 125 },
        { id: 'benzol', tag: 'forge:benzol', burnTime: 125 },

        // IE 乙醇、Create Addition 生物乙醇、Mekanism 生物乙醇：100 tick/桶。
        { id: 'ethanol', tag: 'kubejs:diesel_generator/ethanol', burnTime: 100 },

        // KJS 原油中仅允许轻质原油和环烷基原油直接燃烧。
        { id: 'light_crude_oil', tag: 'kubejs:petroleum/light_crude_oil', burnTime: 50 },
        { id: 'naphthenic_crude_oil', tag: 'kubejs:petroleum/naphthenic_crude_oil', burnTime: 100 },

        // Create Addition 种子油与现有杂酚油相同：20 tick/桶。
        { id: 'seed_oil', tag: 'kubejs:diesel_generator/seed_oil', burnTime: 20 }
    ];

    fuels.forEach(fuel => {
        event.custom({
            type: 'immersiveengineering:generator_fuel',
            burnTime: fuel.burnTime,
            fluidTag: fuel.tag
        }).id(`kubejs:generator_fuel/${fuel.id}`);
    });
});
