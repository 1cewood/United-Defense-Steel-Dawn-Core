// Refinery 双流体炼钢：保留全部既有搅拌机、Create 与 IT 坩埚配方。
// 2026-10-30：不修改原生 1 tick 工时，通过缩量限速并将金属产率设为 75%。
// 15 mB 熔融铸铁 + 3 mB CTD 煤炭流体 -> 2 mB 钢冶炼料浆。
// 64 次合计 960 + 192 -> 128 mB；128 mB 料浆沿用 IT 配方产出 720 mB 钢。
// 铸造砂仅作常驻催化剂，不消耗；无副产物、不新增流体。
// 不添加炼铸铁配方：目前没有已确认可按铁锭等价替代的纯铁流体。
ServerEvents.recipes(event => {
    event.custom({
        type: 'immersiveengineering:refinery',
        catalyst: { item: 'createbigcannons:casting_sand' },
        input0: { tag: 'forge:molten_cast_iron', amount: 15 },
        input1: { tag: 'kubejs:coal_fluid', amount: 3 },
        result: { fluid: 'kubejs:steel_smelting_slurry', amount: 2 },
        // 64 次共 65536 IF；满供电基础制浆时间为 64 tick（3.2 秒）。
        energy: 1024
    }).id('kubejs:ie/refinery/steel_slurry_from_molten_cast_iron');
});
