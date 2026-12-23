// IE 搅拌机 -> IT 电解坩埚电池 / 熔炼坩埚 / 太阳能坩埚：含砂批量平行路线。
// 8 锭 + 128 mB CTD 煤炭流体（= 4 煤炭）+ 1 铸造砂 -> 720 mB 金属液。
// 原生 IE MixingProcess 按实际抽取量等量输出，故制浆必须是 128 -> 128 mB；
// 料浆包含整批已投入的金属，IT 原生流体输出在第二步展开为 720 mB。
// 不添加无砂路线，不返还煤炭流体，不输出固体副产物，不改动已有配方。

ServerEvents.tags('fluid', event => {
    event.add('kubejs:cast_iron_smelting_slurry', 'kubejs:cast_iron_smelting_slurry');
    event.add('kubejs:steel_smelting_slurry', 'kubejs:steel_smelting_slurry');
});

ServerEvents.recipes(event => {
    const routes = [
        {
            name: 'cast_iron',
            metalTag: 'forge:ingots/iron',
            slurry: 'kubejs:cast_iron_smelting_slurry',
            molten: 'createbigcannons:molten_cast_iron',
            meltingTemperature: 1200.0,
            meltingTime: 80
        },
        {
            name: 'steel',
            metalTag: 'createbigcannons:ingot_cast_iron',
            slurry: 'kubejs:steel_smelting_slurry',
            molten: 'createbigcannons:molten_steel',
            meltingTemperature: 1400.0,
            meltingTime: 120
        }
    ];

    routes.forEach(route => {
        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [
                { base_ingredient: { tag: route.metalTag }, count: 8 },
                { item: 'createbigcannons:casting_sand' }
            ],
            fluid: { tag: 'kubejs:coal_fluid', amount: 128 },
            result: { fluid: route.slurry, amount: 128 },
            // 原生基础工时为输出量 128 tick，512 IF/t，总计 65536 IF。
            energy: 65536
        }).id(`kubejs:ie_it/ferrous_smelting/${route.name}_slurry`);

        event.custom({
            type: 'immersivetechnology:electrolytic_crucible_battery',
            input: { tag: route.slurry, amount: 128 },
            result0: { fluid: route.molten, amount: 720 },
            // 原生基础工时 40 tick，2048 IF/t；只有单路金属液输出。
            time: 40,
            energy: 81920
        }).id(`kubejs:ie_it/ferrous_smelting/${route.name}_melting`);

        // 2026-10-29：保留电解坩埚配方，新增两种热力坩埚共用的原生 melting 配方。
        // 输入标签/数量、输出流体/数量与上面的电解坩埚配方完全一致。
        // 用户明确要求本次不处理 IT 原生重复扣料/产出问题；这些是声明量。
        event.custom({
            type: 'immersivetechnology:melting',
            input: { tag: route.slurry, amount: 128 },
            output: { fluid: route.molten, amount: 720 },
            requiredTemp: route.meltingTemperature,
            time: route.meltingTime
        }).id(`kubejs:ie_it/ferrous_smelting/${route.name}_thermal_melting`);
    });
});
