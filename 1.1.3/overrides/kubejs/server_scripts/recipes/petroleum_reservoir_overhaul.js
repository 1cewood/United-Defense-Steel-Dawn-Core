// 文件名: server_scripts/recipes/petroleum_reservoir_overhaul.js
// 功能: 重构 Immersive Petroleum 地下储层权重、特殊原油与水系储层。
// 总权重统一为 2000，便于精确表达各组比例：
//   含油层总权重 1200 = 60%。
//   水系总权重 600 = 30%。
//   其余异常储层总权重 200 = 10%，继续沿用原先岩浆 : 孢子侵入营养糊约 7 : 6 的相对比例。
//   水系内部：普通地下水 25%、矿化卤水 25%、酸化卤水 10%、重水 20%、地下污水 20%。
// 七种特殊原油 fluidtrace=1，保留枯竭后的极低残余产出。

ServerEvents.recipes(event => {
    event.remove({ id: 'immersivepetroleum:reservoirs/oil' });
    event.remove({ id: 'immersivepetroleum:reservoirs/aquifer' });
    event.remove({ id: 'immersivepetroleum:reservoirs/lava' });

    function addReservoir(id, name, fluid, min, max, trace, equilibrium, weight, dimensions) {
        event.custom({
            type: 'immersivepetroleum:reservoirs',
            biomes: {
                isBlacklist: false,
                list: []
            },
            dimensions: dimensions,
            equilibrium: equilibrium,
            fluid: fluid,
            fluidcapacity: max,
            fluidminimum: min,
            fluidtrace: trace,
            name: name,
            weight: weight
        }).id(id);
    }

    const EXCEPT_END = {
        isBlacklist: true,
        list: ['minecraft:the_end']
    };

    const OVERWORLD_ONLY = {
        isBlacklist: false,
        list: ['minecraft:overworld']
    };

    // 1.1.3 含油层平衡：最大储量回调到增强前水平，最小储量与生成权重保持不变。
    // 相比上一版，含油层最大储量减半；由于下限不变，随机储量区间和方差也随之缩小。
    // 水系储层与岩浆层不在本次调整范围内，继续保留上一版的增强倍率。
    const OIL_MAX_CAPACITY_MULTIPLIER = 1;
    const WATER_MAX_CAPACITY_MULTIPLIER = 2;
    const LAVA_MAX_CAPACITY_MULTIPLIER = 2;

    // ===== 含油层：总权重 1200 / 2000 = 60% =====
    // 含油层内部继续保持：
    // 在原有七种含油层中加入稀有的重金属污染原油，并从污染原油、重质原油
    // 各转移 30 权重；含油层总权重与其他油种权重保持不变。

    // 普通原油：以 IP 原版储量为基准，最大储量再应用 1.1.3 增强倍率；
    // 保留原版 6 mB/t 枯竭痕量产出。
    addReservoir(
        'immersivepetroleum:reservoirs/oil',
        'oil',
        'immersivepetroleum:crudeoil',
        2500000,
        32500000 * OIL_MAX_CAPACITY_MULTIPLIER,
        6,
        0,
        225,
        EXCEPT_END
    );

    // 污染原油：增强前设计储量约为标准油层的 1.5~4.5 倍。
    addReservoir(
        'kubejs:reservoirs/polluted_crude_oil',
        'polluted_crude_oil',
        'kubejs:polluted_crude_oil',
        3750000,
        146250000 * OIL_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        255,
        EXCEPT_END
    );

    // 重质原油：增强前设计储量约为标准油层的 1.5~2.5 倍。
    addReservoir(
        'kubejs:reservoirs/heavy_crude_oil',
        'heavy_crude_oil',
        'kubejs:heavy_crude_oil',
        3750000,
        81250000 * OIL_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        225,
        EXCEPT_END
    );

    // 重金属污染原油：较稀有，必须使用泥巴或致密泥巴洗涤后才能回收重质原油与金属碎屑。
    addReservoir(
        'kubejs:reservoirs/heavy_metal_polluted_crude_oil',
        'heavy_metal_polluted_crude_oil',
        'kubejs:heavy_metal_polluted_crude_oil',
        2500000,
        65000000 * OIL_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        60,
        EXCEPT_END
    );

    // 硫化原油：增强前设计储量约为标准油层的 1.5~3.5 倍。
    addReservoir(
        'kubejs:reservoirs/sour_crude_oil',
        'sour_crude_oil',
        'kubejs:sour_crude_oil',
        3750000,
        113750000 * OIL_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        195,
        EXCEPT_END
    );

    // 轻质原油：增强前设计储量约为标准油层的 0.5~1.0 倍。
    addReservoir(
        'kubejs:reservoirs/light_crude_oil',
        'light_crude_oil',
        'kubejs:light_crude_oil',
        1250000,
        32500000 * OIL_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        90,
        EXCEPT_END
    );

    // 石蜡基原油：增强前设计储量约为标准油层的 1.0~2.0 倍。
    addReservoir(
        'kubejs:reservoirs/paraffinic_crude_oil',
        'paraffinic_crude_oil',
        'kubejs:paraffinic_crude_oil',
        2500000,
        65000000 * OIL_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        75,
        EXCEPT_END
    );

    // 环烷基原油：增强前设计储量约为标准油层的 1.5~2.5 倍。
    addReservoir(
        'kubejs:reservoirs/naphthenic_crude_oil',
        'naphthenic_crude_oil',
        'kubejs:naphthenic_crude_oil',
        3750000,
        81250000 * OIL_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        75,
        EXCEPT_END
    );

    // ===== 水系储层：总权重 600 / 2000 = 30% =====
    // 水系内部保持：25% 普通水 + 25% 矿化卤水 + 10% 酸化卤水 + 20% 重水 + 20% 污水。
    // 即 150 + 150 + 60 + 120 + 120 = 600。

    // 普通地下水：最小储量、平衡量与痕量属性保持原版，最大储量提高到 2 倍。
    addReservoir(
        'immersivepetroleum:reservoirs/aquifer',
        'aquifer',
        'minecraft:water',
        5000000,
        10000000 * WATER_MAX_CAPACITY_MULTIPLIER,
        25,
        2000000,
        150,
        OVERWORLD_ONLY
    );

    // 矿化卤水层：基础储量按原版含水层，最大储量提高到 2 倍。
    addReservoir(
        'kubejs:reservoirs/mineralized_brine',
        'mineralized_brine',
        'kubejs:mineralized_brine',
        5000000,
        10000000 * WATER_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        150,
        OVERWORLD_ONLY
    );

    // 酸化卤水层：最大储量提高到 2 倍；需先分离盐水与酸性馏出液。
    addReservoir(
        'kubejs:reservoirs/acidified_brine',
        'acidified_brine',
        'kubejs:acidified_brine',
        5000000,
        10000000 * WATER_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        60,
        OVERWORLD_ONLY
    );

    // 地下重水层：增强前约为原版含水层 0.5~1.0 倍，最大储量提高到 2 倍。
    addReservoir(
        'kubejs:reservoirs/heavy_water',
        'heavy_water',
        'mekanism:heavy_water',
        2500000,
        10000000 * WATER_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        120,
        OVERWORLD_ONLY
    );

    // 地下污水层：增强前约为原版含水层 1.5~2.5 倍，最大储量提高到 2 倍。
    addReservoir(
        'kubejs:reservoirs/polluted_water',
        'polluted_water',
        'adpother:polluted_water_still',
        7500000,
        25000000 * WATER_MAX_CAPACITY_MULTIPLIER,
        1,
        0,
        120,
        OVERWORLD_ONLY
    );

    // ===== 其余异常储层：总权重 200 / 2000 = 10% =====
    // 继续沿用上一版岩浆 : 孢子侵入营养糊约 7 : 6 的相对关系，取 108 : 92。

    // 岩浆层：最大储量提高到 2 倍。
    addReservoir(
        'immersivepetroleum:reservoirs/lava',
        'lava',
        'minecraft:lava',
        250000,
        1000000 * LAVA_MAX_CAPACITY_MULTIPLIER,
        0,
        0,
        108,
        EXCEPT_END
    );

    // 孢子侵入层：属性复制原版岩浆层；地下直接产出矿化营养糊，必须经过压滤处理后才能获得 Mekanism 营养糊。
    addReservoir(
        'kubejs:reservoirs/spore_nutritional_paste',
        'spore_nutritional_paste',
        'kubejs:mineralized_nutritional_paste',
        250000,
        1000000,
        0,
        0,
        92,
        EXCEPT_END
    );
});
