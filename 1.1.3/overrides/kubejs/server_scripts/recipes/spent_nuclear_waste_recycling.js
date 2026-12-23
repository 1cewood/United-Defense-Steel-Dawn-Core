// priority: 5
// 用尽的核废料回收：提供高消耗、非核燃料正反馈的工业出口。

ServerEvents.recipes(event => {
    // PRC 默认耗时为 100 tick；本包 PRC 基础功率为 5 J/t。
    // energyRequired 是整次反应的附加能耗，设为 500 J 后总功率为 10 J/t，
    // 即默认能耗的两倍。
    const defaultDuration = 100;
    const doubleDefaultEnergy = 500;

    // 氟石闭环（盐路线）：接受 forge:dusts/salt 下的任意盐，
    // 包括 Mekanism 盐与 Immersive Technology 盐；副产氯化氢。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { tag: 'forge:dusts/salt' } },
        fluidInput: { amount: 10, fluid: 'immersiveengineering:redstone_acid' },
        gasInput: { amount: 1000, gas: 'mekanism:spent_nuclear_waste' },
        itemOutput: { item: 'mekanism:fluorite_gem' },
        gasOutput: { amount: 10, gas: 'mekanism:hydrogen_chloride' },
        duration: defaultDuration,
        energyRequired: doubleDefaultEnergy
    }).id('kubejs:mekanism/prc/spent_nuclear_waste_fluorite_from_salt');

    // 氟石闭环（骨块路线）：红石酸浸取，副产氢气。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'minecraft:bone_block' } },
        fluidInput: { amount: 10, fluid: 'immersiveengineering:redstone_acid' },
        gasInput: { amount: 1000, gas: 'mekanism:spent_nuclear_waste' },
        itemOutput: { item: 'mekanism:fluorite_gem' },
        gasOutput: { amount: 10, gas: 'mekanism:hydrogen' },
        duration: defaultDuration,
        energyRequired: doubleDefaultEnergy
    }).id('kubejs:mekanism/prc/spent_nuclear_waste_fluorite_from_bone_block');

    // 毒化烂泥固化：Alex 酸液浸泡泥坯并吸收用尽核废料，副产氧气。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'minecraft:packed_mud' } },
        fluidInput: { amount: 125, fluid: 'alexscaves:acid' },
        gasInput: { amount: 1000, gas: 'mekanism:spent_nuclear_waste' },
        itemOutput: { item: 'alexscaves:toxic_paste' },
        gasOutput: { amount: 125, gas: 'mekanism:oxygen' },
        duration: defaultDuration,
        energyRequired: doubleDefaultEnergy
    }).id('kubejs:mekanism/prc/spent_nuclear_waste_toxic_paste_stabilization');
});
