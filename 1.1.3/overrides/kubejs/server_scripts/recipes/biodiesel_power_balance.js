// 文件名: server_scripts/recipes/biodiesel_power_balance.js
// 功能: 只削弱生物柴油的发电与供热效率，不修改生物柴油生产配方。
//
// 平衡目标：
// - IE 柴油发电机：单位燃料总发电量降低 50%。
// - IT 燃气轮机：同时计入直接轴功与烟道气余热，联合循环总收益约降低 50%。
// - IT 液体锅炉、IP 便携发电机、Create Crafts & Additions 液体燃烧：单位燃料收益降低 50%。

ServerEvents.recipes(event => {
    // IE 柴油发电机：250 -> 125 tick/桶。
    // dieselGen_output 是所有燃料共用的全局参数，因此保持不变，只覆盖生物柴油燃烧时间。
    event.remove({ id: 'immersiveengineering:generator_fuel/biodiesel' });
    event.custom({
        type: 'immersiveengineering:generator_fuel',
        burnTime: 125,
        fluidTag: 'forge:biodiesel'
    }).id('kubejs:biodiesel_balance/ie_generator_fuel');

    // IT 液体锅炉：每 10 tick 消耗量 10 -> 20 mB，热参数保持不变。
    event.remove({ id: 'immersivetechnology:boiler_liquid/biodiesel' });
    event.custom({
        type: 'immersivetechnology:boiler_liquid',
        heatPerTick: 0.1,
        input: {
            amount: 20,
            tag: 'forge:biodiesel'
        },
        targetHeat: 600.0,
        time: 10
    }).id('kubejs:biodiesel_balance/it_boiler_liquid');

    // IT 燃气轮机：160 -> 240 mB/周期，烟道气 1000 -> 500 mB。
    // 保留 1.0 扭矩和 10 tick 周期，让机器瞬时输出能力不变；
    // 但将每桶燃料的直接轴功与余热回收合计收益从约 400 万 FE 压到约 200 万 FE。
    event.remove({ id: 'immersivetechnology:gas_turbine/biodiesel' });
    event.custom({
        type: 'immersivetechnology:gas_turbine',
        input: {
            amount: 240,
            tag: 'forge:biodiesel'
        },
        output: {
            amount: 500,
            fluid: 'immersivetechnology:flue_gas'
        },
        time: 10,
        torque: 1.0
    }).id('kubejs:biodiesel_balance/it_gas_turbine');

    // Create Crafts & Additions 液体燃烧器：24000 -> 12000 tick/桶。
    // 仍允许过热，保留生物柴油作为蒸汽动力燃料的功能定位。
    event.remove({ id: 'createaddition:liquid_burning/biodiesel' });
    event.custom({
        type: 'createaddition:liquid_burning',
        input: {
            fluidTag: 'forge:biodiesel',
            amount: 1000
        },
        burnTime: 12000,
        superheated: true,
        conditions: [
            {
                fluidTag: 'forge:biodiesel',
                type: 'createaddition:has_fluid_tag'
            }
        ]
    }).id('kubejs:biodiesel_balance/createaddition_liquid_burning');
});
