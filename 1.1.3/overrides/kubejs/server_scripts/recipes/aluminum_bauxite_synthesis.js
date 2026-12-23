ServerEvents.tags('fluid', event => {
    event.add('kubejs:aluminum_bauxite/slurry', 'kubejs:aluminum_slurry');
    event.add('kubejs:aluminum_bauxite/filtrate', 'kubejs:aluminum_filtrate');
    event.add('kubejs:aluminum_bauxite/concentrate', 'kubejs:aluminum_concentrate');
});

ServerEvents.recipes(event => {
    // 红砂岩用量是秽岩的两倍。保留原配方 ID，并为替代原料单独注册配方。
    const feedstocks = [
        { item: 'alexscaves:coprolith', multiplier: 1, suffix: '' },
        { item: 'minecraft:red_sandstone', multiplier: 2, suffix: '_red_sandstone' }
    ];

    // 两批酸洗提供一批过滤所需的 250 mB 泥浆。
    feedstocks.forEach(feedstock => {
        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [
                { base_ingredient: { item: 'minecraft:packed_mud' }, count: 12 },
                { base_ingredient: { item: feedstock.item }, count: 8 * feedstock.multiplier },
                { base_ingredient: { item: 'minecraft:clay_ball' }, count: 8 }
            ],
            fluid: { tag: 'kubejs:redstone_acid_only', amount: 125 },
            result: { fluid: 'kubejs:aluminum_slurry', amount: 125 },
            energy: 3200
        }).id(`kubejs:aluminum_bauxite/acid_washing${feedstock.suffix}`);
    });

    // 接受任一原版羊毛颜色，IE 的计数原料要求单个槽位达到 12 个。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            { base_ingredient: { tag: 'minecraft:wool' }, count: 12 },
            { item: 'supplementaries:soap' }
        ],
        fluid: { tag: 'kubejs:aluminum_bauxite/slurry', amount: 250 },
        result: { fluid: 'kubejs:aluminum_filtrate', amount: 250 },
        energy: 1600
    }).id('kubejs:aluminum_bauxite/wool_filtration');

    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: { item: 'immersiveengineering:hemp_fabric' },
        fluid: { tag: 'kubejs:aluminum_bauxite/filtrate', amount: 250 },
        results: [{ base_ingredient: { item: 'immersiveengineering:raw_aluminum' }, count: 1 }]
    }).id('kubejs:aluminum_bauxite/bottling');

    event.custom({
        type: 'immersivepetroleum:distillation',
        input: { tag: 'kubejs:aluminum_bauxite/filtrate', amount: 500 },
        results: [
            { fluid: 'kubejs:aluminum_concentrate', amount: 375 },
            { fluid: 'adpother:polluted_water_still', amount: 125 }
        ],
        energy: 102400,
        time: 200
    }).id('kubejs:aluminum_bauxite/ip/distillation_concentration');

    // 太阳能塔只有一个流体输出槽，减掉的 125 mB 视作蒸发损失。
    event.custom({
        type: 'immersivetechnology:solar_tower',
        input: { tag: 'kubejs:aluminum_bauxite/filtrate', amount: 500 },
        output: { fluid: 'kubejs:aluminum_concentrate', amount: 375 },
        requiredTemp: 400.0,
        time: 200
    }).id('kubejs:aluminum_bauxite/it/solar_concentration');

    // 熔炼坩埚和太阳能熔炼坩埚共用此配方，减掉的 125 mB 视作蒸发损失。
    event.custom({
        type: 'immersivetechnology:melting',
        input: { tag: 'kubejs:aluminum_bauxite/filtrate', amount: 500 },
        output: { fluid: 'kubejs:aluminum_concentrate', amount: 375 },
        requiredTemp: 600.0,
        time: 200
    }).id('kubejs:aluminum_bauxite/it/crucible_concentration');

    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: { item: 'immersiveengineering:hemp_fabric' },
        fluid: { tag: 'kubejs:aluminum_bauxite/concentrate', amount: 125 },
        results: [{ base_ingredient: { item: 'immersiveengineering:raw_aluminum' }, count: 1 }]
    }).id('kubejs:aluminum_bauxite/ie/concentrate_bottling');

    event.recipes.create.filling(
        'immersiveengineering:raw_aluminum',
        ['immersiveengineering:hemp_fabric', Fluid.of('kubejs:aluminum_concentrate', 125)]
    ).id('kubejs:aluminum_bauxite/create/concentrate_filling');

    // 电解坩埚电池的固体产物不会出料。沿用每 50 mB 精矿回收 1 铝粉的配方。
    event.custom({
        type: 'immersivetechnology:electrolytic_crucible_battery',
        input: { tag: 'kubejs:aluminum_bauxite/concentrate', amount: 125 },
        result0: { fluid: 'immersivetechnology:flue_gas', amount: 25 },
        result1: { fluid: 'adpother:polluted_water_still', amount: 100 },
        result2: { fluid: 'kubejs:molten_aluminum_concentrate', amount: 100 },
        energy: 614400,
        time: 300
    }).id('kubejs:aluminum_bauxite/it/concentrate_electrolysis');

    const acids = [
        { id: 'alex_acid', fluid: 'alexscaves:acid' },
        { id: 'redstone_acid', fluid: 'immersiveengineering:redstone_acid' },
        { id: 'sulfuric_acid', fluid: 'mekanism:sulfuric_acid' }
    ];
    feedstocks.forEach(feedstock => {
        // 工作盆每个物品原料条目扣一件，批量输入需要重复条目。
        const acidWashSolids = [];
        [
            { item: 'minecraft:packed_mud', count: 18 },
            { item: feedstock.item, count: 16 * feedstock.multiplier },
            { item: 'minecraft:clay_ball', count: 16 }
        ].forEach(ingredient => {
            for (let index = 0; index < ingredient.count; index++) {
                acidWashSolids.push({ item: ingredient.item });
            }
        });

        acids.forEach(acid => {
            event.custom({
                type: 'create:mixing',
                ingredients: acidWashSolids.concat({ fluid: acid.fluid, amount: 125, nbt: {} }),
                results: [{ fluid: 'kubejs:aluminum_slurry', amount: 125 }],
                heatRequirement: 'none'
            }).id(`kubejs:aluminum_bauxite/create/acid_washing_${acid.id}${feedstock.suffix}`);
        });
    });

    const filterInputs = [
        { item: 'supplementaries:soap' },
        { fluid: 'kubejs:aluminum_slurry', amount: 250, nbt: {} },
        { fluid: 'minecraft:water', amount: 100, nbt: {} }
    ];
    for (let index = 0; index < 12; index++) {
        filterInputs.push({ tag: 'minecraft:wool' });
    }
    event.custom({
        type: 'create:mixing',
        ingredients: filterInputs,
        results: [
            { fluid: 'kubejs:aluminum_filtrate', amount: 250 },
            { fluid: 'adpother:polluted_water_still', amount: 100 }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:aluminum_bauxite/create/wool_filtration');

    event.recipes.create.filling(
        'immersiveengineering:raw_aluminum',
        ['immersiveengineering:hemp_fabric', Fluid.of('kubejs:aluminum_filtrate', 250)]
    ).id('kubejs:aluminum_bauxite/create/filling');

    feedstocks.forEach(feedstock => {
        event.custom({
            type: 'mekanism:combining',
            mainInput: { ingredient: { item: 'minecraft:packed_mud' }, amount: 48 },
            extraInput: { ingredient: { item: feedstock.item }, amount: 32 * feedstock.multiplier },
            output: { item: 'kubejs:coprolith_briquette' }
        }).id(`kubejs:aluminum_bauxite/mekanism/compaction${feedstock.suffix}`);
    });

    // PRC 的 energyRequired 叠加到整合包默认的 5 J/t，合计 10 J/t。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'kubejs:coprolith_briquette' } },
        fluidInput: { fluid: 'minecraft:water', amount: 250 },
        gasInput: { gas: 'mekanism:sulfuric_acid', amount: 500 },
        itemOutput: { item: 'kubejs:aluminum_briquette' },
        gasOutput: { gas: 'mekanism:water_vapor', amount: 150 },
        duration: 400,
        energyRequired: 5
    }).id('kubejs:aluminum_bauxite/mekanism/acid_leaching');

    event.custom({
        type: 'mekanism:metallurgic_infusing',
        itemInput: { ingredient: { item: 'kubejs:aluminum_briquette' } },
        chemicalInput: { infuse_type: 'mekanism:bio', amount: 80 },
        output: { item: 'immersiveengineering:raw_aluminum' }
    }).id('kubejs:aluminum_bauxite/mekanism/biomass_infusion');
});
