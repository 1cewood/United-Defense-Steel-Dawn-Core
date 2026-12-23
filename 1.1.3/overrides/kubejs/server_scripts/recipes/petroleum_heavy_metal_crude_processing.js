// 文件名: server_scripts/recipes/petroleum_heavy_metal_crude_processing.js
// 功能: 重金属污染原油的小批次泥浆洗涤与 IE/IP 工业批量处理。
// 说明: IE 搅拌机不能直接输出物品，因此工业路线先生成洗涤后的中间流体，
// 再由 IP 蒸馏塔分离重质原油与 Alex's Caves 金属碎屑。

ServerEvents.tags('fluid', event => {
    event.add(
        'kubejs:petroleum/heavy_metal/polluted_crude_oil',
        'kubejs:heavy_metal_polluted_crude_oil'
    );
    event.add(
        'kubejs:petroleum/heavy_metal/mud_treated',
        'kubejs:mud_treated_heavy_metal_crude_oil'
    );
    event.add(
        'kubejs:petroleum/heavy_metal/packed_mud_treated',
        'kubejs:packed_mud_treated_heavy_metal_crude_oil'
    );
});

ServerEvents.recipes(event => {
    // 普通泥巴洗涤：250 mB 原油 + 4 泥巴 -> 250 mB 重质原油 + 4 金属碎屑。
    event.recipes.create.mixing(
        [
            Fluid.of('kubejs:heavy_crude_oil', 250),
            '4x alexscaves:metal_swarf'
        ],
        [
            Fluid.of('kubejs:heavy_metal_polluted_crude_oil', 250),
            '4x minecraft:mud'
        ]
    ).id('kubejs:petroleum/heavy_metal/mud_washing');

    // 致密泥巴洗涤：250 mB 原油 + 4 致密泥巴 -> 250 mB 重质原油
    // + 8 金属碎屑，并有 50% 概率额外获得 4 个。
    event.recipes.create.mixing(
        [
            Fluid.of('kubejs:heavy_crude_oil', 250),
            '8x alexscaves:metal_swarf',
            Item.of('alexscaves:metal_swarf', 4).withChance(0.5)
        ],
        [
            Fluid.of('kubejs:heavy_metal_polluted_crude_oil', 250),
            '4x minecraft:packed_mud'
        ]
    ).id('kubejs:petroleum/heavy_metal/packed_mud_washing');

    // IE 搅拌机批量洗涤：1000 mB 原油 + 16 泥巴 -> 1000 mB 粗糙悬浊液。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'minecraft:mud' },
                count: 16
            }
        ],
        fluid: {
            tag: 'kubejs:petroleum/heavy_metal/polluted_crude_oil',
            amount: 1000
        },
        result: {
            fluid: 'kubejs:mud_treated_heavy_metal_crude_oil',
            amount: 1000
        },
        energy: 512000
    }).id('kubejs:petroleum/heavy_metal/industrial_mud_washing');

    // 60 mB 粗糙悬浊液 -> 60 mB 重质原油；金属碎屑长期期望值 1.2 个。
    // 相较 Create 路线仍保留工业设备的小幅产能优势。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/heavy_metal/mud_treated'
        },
        results: [
            {
                amount: 60,
                fluid: 'kubejs:heavy_crude_oil'
            }
        ],
        byproducts: [
            {
                chance: '1.0',
                count: 1,
                item: 'alexscaves:metal_swarf'
            },
            {
                chance: '0.2',
                count: 1,
                item: 'alexscaves:metal_swarf'
            }
        ],
        time: 1,
        energy: 1229
    }).id('kubejs:petroleum/heavy_metal/industrial_mud_treated_distillation');

    // IE 搅拌机致密泥巴批量洗涤：1000 mB 原油 + 16 致密泥巴 -> 1000 mB 净化悬浊液。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'minecraft:packed_mud' },
                count: 16
            }
        ],
        fluid: {
            tag: 'kubejs:petroleum/heavy_metal/polluted_crude_oil',
            amount: 1000
        },
        result: {
            fluid: 'kubejs:packed_mud_treated_heavy_metal_crude_oil',
            amount: 1000
        },
        energy: 512000
    }).id('kubejs:petroleum/heavy_metal/industrial_packed_mud_washing');

    // 60 mB 净化悬浊液 -> 60 mB 重质原油；金属碎屑长期期望值 2.88 个。
    // Create 等比例路线的期望值为 2.4 个；工业设备继续提供约 20% 产能优势。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/heavy_metal/packed_mud_treated'
        },
        results: [
            {
                amount: 60,
                fluid: 'kubejs:heavy_crude_oil'
            }
        ],
        byproducts: [
            {
                chance: '1.0',
                count: 2,
                item: 'alexscaves:metal_swarf'
            },
            {
                chance: '0.88',
                count: 1,
                item: 'alexscaves:metal_swarf'
            }
        ],
        time: 1,
        energy: 1229
    }).id('kubejs:petroleum/heavy_metal/industrial_packed_mud_treated_distillation');
});
