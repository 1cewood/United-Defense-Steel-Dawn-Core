// 文件名: server_scripts/recipes/petroleum_crude_processing_industrial.js
// 功能: 为六种特殊原油提供 IE / IP 中后期批量处理路线。
// 设计原则:
// - IP 蒸馏塔与高压精炼装置以 1000 mB 为一批，便于储罐、管线与自动化系统计量。
// - IE 精炼厂配方固定为 1 tick，污染原油路线使用 1 mB/t 表达缓慢连续净化。
// - IE 搅拌机额外提供消耗活性炭的 1000 mB 批处理路线；其处理时间由流体输出量决定。
// - Create 小批量路线保留原有辅料；工业路线以大型多方块设备和能耗换取高吞吐。
// - IP 蒸馏塔没有固体输入槽，因此轻质与环烷基原油的工业蒸馏不消耗固体催化剂。

// IE / IP 1.20.1 的工业机器以 Fluid Tag 解析流体输入，为六种特殊原油建立专用标签。
ServerEvents.tags('fluid', event => {
    event.add('kubejs:petroleum/polluted_crude_oil', 'kubejs:polluted_crude_oil');
    event.add('kubejs:petroleum/heavy_crude_oil', 'kubejs:heavy_crude_oil');
    event.add('kubejs:petroleum/light_crude_oil', 'kubejs:light_crude_oil');
    event.add('kubejs:petroleum/paraffinic_crude_oil', 'kubejs:paraffinic_crude_oil');
    event.add('kubejs:petroleum/sour_crude_oil', 'kubejs:sour_crude_oil');
    event.add('kubejs:petroleum/naphthenic_crude_oil', 'kubejs:naphthenic_crude_oil');
    event.add('kubejs:petroleum/oxygen', 'mekanism:oxygen');
});

ServerEvents.recipes(event => {
    // 污染原油富氧净化：催化槽内常驻 1 个木炭，不会消耗该木炭。
    // 1 mB 污染原油 + 1 mB Mekanism 液态氧 -> 1 mB 重质原油。
    // RefineryRecipe 的处理时间固定为 1 tick，因此以 1 mB/t 实现缓慢连续净化。
    // 工业路线不产出 Toxic Paste；该副产物保留在 Create 小批量路线中。
    event.custom({
        type: 'immersiveengineering:refinery',
        catalyst: { tag: 'forge:charcoal' },
        input0: {
            amount: 1,
            tag: 'kubejs:petroleum/polluted_crude_oil'
        },
        input1: {
            amount: 1,
            tag: 'kubejs:petroleum/oxygen'
        },
        result: {
            amount: 1,
            fluid: 'kubejs:heavy_crude_oil'
        },
        energy: 80
    }).id('kubejs:petroleum/industrial/polluted_crude_oil_refining');

    // 污染原油水洗替代路线：1 mB 污染原油 + 1 mB 水 -> 1 mB 重质原油。
    // 活性炭作为常驻催化剂，不消耗，也不再损失原油。
    event.custom({
        type: 'immersiveengineering:refinery',
        catalyst: { item: 'kubejs:activated_carbon' },
        input0: {
            amount: 1,
            tag: 'kubejs:petroleum/polluted_crude_oil'
        },
        input1: {
            amount: 1,
            tag: 'minecraft:water'
        },
        result: {
            amount: 1,
            fluid: 'kubejs:heavy_crude_oil'
        },
        energy: 80
    }).id('kubejs:petroleum/industrial/polluted_crude_oil_water_refining');

    // 污染原油：IE 大型搅拌机批量吸附净化。
    // 1000 mB 污染原油 + 8 活性炭 -> 1000 mB 重质原油。
    // MixerRecipe 会把流体输出量同时作为处理时间，因此本批次实际耗时 1000 tick（50 秒）。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'kubejs:activated_carbon' },
                count: 8
            }
        ],
        fluid: {
            tag: 'kubejs:petroleum/polluted_crude_oil',
            amount: 1000
        },
        result: {
            fluid: 'kubejs:heavy_crude_oil',
            amount: 1000
        },
        energy: 512000
    }).id('kubejs:petroleum/industrial/polluted_crude_oil_mixing');

    // 重质原油：蒸馏脱沥青。
    // 60 mB -> 45 mB 普通原油；沥青按 36% 概率保持原批量配方的长期产率。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/heavy_crude_oil'
        },
        results: [
            {
                amount: 45,
                fluid: 'immersivepetroleum:crudeoil'
            }
        ],
        byproducts: [
            {
                chance: '0.36',
                count: 1,
                item: 'immersivepetroleum:bitumen'
            }
        ],
        time: 1,
        energy: 1229
    }).id('kubejs:petroleum/industrial/heavy_crude_oil_distillation');

    // 轻质原油：直接蒸馏，不消耗红石。
    // 60 mB -> 36 mB 汽油 + 18 mB 石脑油；沥青按 6% 概率保持长期产率。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/light_crude_oil'
        },
        results: [
            {
                amount: 36,
                fluid: 'immersivepetroleum:gasoline'
            },
            {
                amount: 18,
                fluid: 'immersivepetroleum:naphtha'
            }
        ],
        byproducts: [
            {
                chance: '0.06',
                count: 1,
                item: 'immersivepetroleum:bitumen'
            }
        ],
        time: 1,
        energy: 1229
    }).id('kubejs:petroleum/industrial/light_crude_oil_distillation');

    // 石蜡基原油：直接蒸馏轻质馏分、润滑油和石蜡。
    // 60 mB -> 53 mB 轻质原油 + 7 mB 润滑油；整数 mB 下采用 53/7 近似原 7:1 比例。
    // 石蜡按 60% 概率保持原批量配方的长期产率。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/paraffinic_crude_oil'
        },
        results: [
            {
                amount: 53,
                fluid: 'kubejs:light_crude_oil'
            },
            {
                amount: 7,
                fluid: 'immersivepetroleum:lubricant'
            }
        ],
        byproducts: [
            {
                chance: '0.6',
                count: 1,
                item: 'immersivepetroleum:paraffin_wax'
            }
        ],
        time: 1,
        energy: 1229
    }).id('kubejs:petroleum/industrial/paraffinic_crude_oil_distillation');

    // 硫化原油富氧深度脱硫：1000 mB 原油 + 500 mB Mekanism 液态氧
    // -> 1000 mB 重质原油 + 8 硫磺粉；不产含硫柴油或灰烬。
    event.custom({
        type: 'immersivepetroleum:hydrotreater',
        input: {
            amount: 1000,
            tag: 'kubejs:petroleum/sour_crude_oil'
        },
        secondary_input: {
            amount: 500,
            tag: 'kubejs:petroleum/oxygen'
        },
        result: {
            amount: 1000,
            fluid: 'kubejs:heavy_crude_oil'
        },
        secondary_result: {
            chance: '1.0',
            count: 8,
            item: 'immersiveengineering:dust_sulfur'
        },
        time: 100,
        energy: 8000
    }).id('kubejs:petroleum/industrial/sour_crude_oil_hydrotreating');

    // 水洗替代路线：1000 mB 硫化原油 + 500 mB 水
    // -> 1000 mB 重质原油 + 1 硫磺粉。
    event.custom({
        type: 'immersivepetroleum:hydrotreater',
        input: {
            amount: 1000,
            tag: 'kubejs:petroleum/sour_crude_oil'
        },
        secondary_input: {
            amount: 500,
            tag: 'minecraft:water'
        },
        result: {
            amount: 1000,
            fluid: 'kubejs:heavy_crude_oil'
        },
        secondary_result: {
            chance: '1.0',
            count: 1,
            item: 'immersiveengineering:dust_sulfur'
        },
        time: 100,
        energy: 8000
    }).id('kubejs:petroleum/industrial/sour_crude_oil_water_hydrotreating');

    // 环烷基原油：蒸馏塔直接分馏；机器没有固体输入槽，因此不消耗催化剂。
    // 60 mB -> 48 mB 重质原油 + 12 mB 柴油；炉渣按 6% 概率保持长期产率。
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 60,
            tag: 'kubejs:petroleum/naphthenic_crude_oil'
        },
        results: [
            {
                amount: 48,
                fluid: 'kubejs:heavy_crude_oil'
            },
            {
                amount: 12,
                fluid: 'immersivepetroleum:diesel'
            }
        ],
        byproducts: [
            {
                chance: '0.06',
                count: 1,
                item: 'immersiveengineering:slag'
            }
        ],
        time: 1,
        energy: 1229
    }).id('kubejs:petroleum/industrial/naphthenic_crude_oil_distillation');
});
