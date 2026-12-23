// 文件名: server_scripts/recipes/packaged_fluids.js
// 功能: "包装流体"物品的封装与拆分（回收）配方，共 20 种流体。
//
// 封装 —— 三条并行路线，全部 1 包装 = 1 张塑料板 + 250 mB 流体：
//   IE     灌装机（物品 + 流体 -> 物品）：1 塑料板。
//   Create 工作盆 + 动力冲压机，不加热（create:compacting 不带 heated）：3 塑料板，
//          作为早期就能造出来的廉价机器的代价补偿。
//   MEK    加压反应室 PRC（mekanism:reaction）：1 塑料板 + 250 mB 流体 + 5 mB 乙烯。
//          MEK 没有"物品 + 流体 -> 物品"的配方类型，PRC 是唯一能同时吃物品与流体的机器；
//          气体部分消耗 5 mB 乙烯、产出 5 mB 氢气（1:1 转化，非闭环）。
//
// 拆分 —— 三条并行路线，全部只回收流体、不产出任何物品（塑料外壳净消耗）：
//   IE     挤压机（物品 -> 流体）。
//   Create 工作盆 + 动力冲压机，不加热（1 包装 -> 250 mB 流体）。
//   MEK    化学氧化机（mekanism:oxidizing，物品 -> 气体）：MEK 没有"物品 -> 流体"的
//          配方类型，因此只对存在气体形态的流体注册，产出 250 mB 同 id 气体后再由
//          旋转冷凝器 1:1 转回流体。当前气体兼容的有：盐水、硫酸、氢氟酸、氯化氢、乙烯。
//
// 流体输入统一使用本包为每种包装注册的精确标签 kubejs:packaged_fluid/<id>，
// 只含该流体本身，避免用 forge 通用标签时"灌进别的模组同名流体、拆出来却变成另一种"。

const UDSD_PACKAGED_FLUIDS = [
    // ===== 基础工业流体 =====
    { id: 'distilled_water',   item: 'kubejs:packaged_distilled_water',   fluid: 'immersivetechnology:distilled_water' },
    { id: 'brine',             item: 'kubejs:packaged_brine',             fluid: 'mekanism:brine',             gas: 'mekanism:brine' },
    { id: 'redstone_acid',     item: 'kubejs:packaged_redstone_acid',     fluid: 'immersiveengineering:redstone_acid' },
    { id: 'sulfuric_acid',     item: 'kubejs:packaged_sulfuric_acid',     fluid: 'mekanism:sulfuric_acid',     gas: 'mekanism:sulfuric_acid' },
    { id: 'hydrofluoric_acid', item: 'kubejs:packaged_hydrofluoric_acid', fluid: 'mekanism:hydrofluoric_acid', gas: 'mekanism:hydrofluoric_acid' },
    { id: 'hydrogen_chloride', item: 'kubejs:packaged_hydrogen_chloride', fluid: 'mekanism:hydrogen_chloride', gas: 'mekanism:hydrogen_chloride' },

    // ===== 燃油与有机流体 =====
    { id: 'gasoline',          item: 'kubejs:packaged_gasoline',          fluid: 'immersivepetroleum:gasoline' },
    { id: 'diesel',            item: 'kubejs:packaged_diesel',            fluid: 'immersivepetroleum:diesel' },
    { id: 'high_cetane_diesel', item: 'kubejs:packaged_high_cetane_diesel', fluid: 'kubejs:high_cetane_diesel' },
    { id: 'napalm',            item: 'kubejs:packaged_napalm',            fluid: 'immersivepetroleum:napalm' },
    { id: 'kerosene',          item: 'kubejs:packaged_kerosene',          fluid: 'immersivepetroleum:kerosene' },
    { id: 'lubricant',         item: 'kubejs:packaged_lubricant',         fluid: 'immersivepetroleum:lubricant' },
    { id: 'creosote',          item: 'kubejs:packaged_creosote',          fluid: 'immersiveengineering:creosote' },
    { id: 'naphtha',           item: 'kubejs:packaged_naphtha',           fluid: 'immersivepetroleum:naphtha' },
    { id: 'bioethanol',        item: 'kubejs:packaged_bioethanol',        fluid: 'mekanismgenerators:bioethanol' },
    { id: 'ethanol',           item: 'kubejs:packaged_ethanol',           fluid: 'immersiveengineering:ethanol' },
    { id: 'ethene',            item: 'kubejs:packaged_ethene',            fluid: 'mekanism:ethene',            gas: 'mekanism:ethene' },
    { id: 'acetaldehyde',      item: 'kubejs:packaged_acetaldehyde',      fluid: 'immersiveengineering:acetaldehyde' },
    { id: 'seed_oil',          item: 'kubejs:packaged_seed_oil',          fluid: 'createaddition:seed_oil' },
    { id: 'nutritional_paste', item: 'kubejs:packaged_nutritional_paste', fluid: 'mekanism:nutritional_paste' }
];

ServerEvents.tags('item', event => {
    // 包装外壳：IE 工程塑胶板 与 MEK 高密度聚乙烯片 等价。
    event.add('kubejs:packaging_plates', [
        'immersiveengineering:plate_duroplast',
        'mekanism:hdpe_sheet'
    ]);
});

ServerEvents.tags('fluid', event => {
    // 每种包装流体一个精确标签，只登记该流体本身。
    UDSD_PACKAGED_FLUIDS.forEach(entry => {
        event.add(`kubejs:packaged_fluid/${entry.id}`, entry.fluid);
    });
});

ServerEvents.recipes(event => {
    UDSD_PACKAGED_FLUIDS.forEach(entry => {
        const fluidTag = `kubejs:packaged_fluid/${entry.id}`;

        // ============ 封装 ============

        // 1) IE 灌装机：1 塑料板 + 250 mB 流体 -> 1 包装。
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { tag: 'kubejs:packaging_plates' },
            results: [
                { base_ingredient: { item: entry.item }, count: 1 }
            ],
            fluid: { tag: fluidTag, amount: 250 }
        }).id(`kubejs:packaged_fluid/${entry.id}_fill_ie`);

        // 2) Create 工作盆 + 动力冲压机（不加热）：3 塑料板 + 250 mB 流体 -> 1 包装。
        //    不带 .heated()/.superheated() 即常温辊压。
        event.recipes.create.compacting(
            entry.item,
            ['3x #kubejs:packaging_plates', Fluid.of(entry.fluid, 250)]
        ).id(`kubejs:packaged_fluid/${entry.id}_fill_create`);

        // 3) MEK 加压反应室 PRC：1 塑料板 + 250 mB 流体 + 5 mB 乙烯 -> 1 包装 + 5 mB 氢气。
        //    气体部分消耗 5 mB 乙烯、产出 5 mB 氢气（1:1 转化，不是闭环）；
        //    时长与能耗沿用包内"富集粗矿 + 盐水 -> 矿物凝胶"的 PRC（duration 60 / 6400 FE）。
        // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { ingredient: { tag: 'kubejs:packaging_plates' } },
        //     fluidInput: { amount: 250, fluid: entry.fluid },
        //     gasInput: { amount: 5, gas: 'mekanism:ethene' },
        //     itemOutput: { item: entry.item },
        //     gasOutput: { amount: 5, gas: 'mekanism:hydrogen' },
        //     duration: 60,
        //     energyRequired: 6400
        // }).id(`kubejs:packaged_fluid/${entry.id}_fill_mekanism`);
        event.custom({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { tag: 'kubejs:packaging_plates' } },
            fluidInput: { amount: 250, fluid: entry.fluid },
            gasInput: { amount: 5, gas: 'mekanism:ethene' },
            itemOutput: { item: entry.item },
            gasOutput: { amount: 5, gas: 'mekanism:hydrogen' },
            duration: 60,
            energyRequired: 6400
        }).id(`kubejs:packaged_fluid/${entry.id}_fill_mekanism`);

        // ============ 拆分（回收） ============

        // 4) IE 挤压机：1 包装 -> 250 mB 流体，塑料外壳不返还。
        //    挤压机工时固定 80 tick，6400 FE 与包内其它小批量挤压配方一致。
        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { item: entry.item },
            fluid: { fluid: entry.fluid, amount: 250 },
            energy: 6400
        }).id(`kubejs:packaged_fluid/${entry.id}_unpack_ie`);

        // 5) Create 工作盆 + 动力冲压机（不加热）：1 包装 -> 250 mB 流体。
        event.recipes.create.compacting(
            Fluid.of(entry.fluid, 250),
            entry.item
        ).id(`kubejs:packaged_fluid/${entry.id}_unpack_create`);

        // 6) MEK 化学氧化机：1 包装 -> 250 mB 对应气体（仅气体兼容的流体）。
        if (entry.gas) {
            event.custom({
                type: 'mekanism:oxidizing',
                input: { ingredient: { item: entry.item } },
                output: { amount: 250, gas: entry.gas }
            }).id(`kubejs:packaged_fluid/${entry.id}_unpack_mekanism`);
        }
    });
});
