// Alex's Caves 贻贝增殖、熟贻贝取珠与孢子诱变工业配方。
//
// 后续调整（玩家反馈「贻贝粉碎出珍珠」概率过低）：
//   1. 三条水培增殖的周期时间 ×4，把机械化贻贝产能压到原来的 1/4。
//      输入与输出都不动，配方本身仍然有效（1→2 无法取整成 0.5，
//      只有拉长周期才能把净产率降到 1/4）。
//   2. 粉碎取珠的主产物统一为骨粉，每只熟贻贝平均 0.5 个。
//      IE 粉碎机的主产物必定产出且只能是整数，做不到 0.5，故为 1.0/只。
//   3. 珍珠概率提到 1/32 = 3.125%，高于 JEI 的 1% 显示下限（低于 1% 会显示成 0%）。
//      即平均 32 只熟贻贝 = 1 颗珍珠；孢子诱变路线为 24 只生贻贝 = 1 颗珍珠。
//
// 未改动：IE 挖掘机矿脉（alexscaves_abyssal_chasm_deposit）的贻贝/珍珠概率。

ServerEvents.recipes(event => {
    // 每只熟贻贝的珍珠概率。低于 1% 时 JEI 会显示为 0%，不再使用更小的值。
    const pearlChance = 1 / 32;
    // 石脑油路线的珍珠概率：作为「产率最高」的熟贻贝取珠路线，取其余三条的两倍。
    const naphthaPearlChance = 1 / 16;
    // 每只熟贻贝平均产出的骨粉数。
    const boneMealChance = 0.5;
    // 石脑油路线回收的营养糊量。
    // 熟贻贝营养值 4，Mekanism 营养液化器按 营养值 × 50 换算 = 200 mB/只；
    // 这里取它的一半，等价于「溶解除肉后剩下的那部分」。
    const nutritionalPasteAmount = 100;
    // MEK 锯床按批处理：一批 2 只熟贻贝换 1 个骨粉（即 0.5/只）。
    // 珍珠概率按「批次」判定，因此需要乘上批量，否则会变成每只 1/32 的两倍。
    const mekBatchSize = 2;
    const mekPearlChance = pearlChance * mekBatchSize;

    // ===== 1. 熟贻贝机械开壳取珠 =====

    event.custom({
        type: 'mekanism:sawing',
        input: { amount: mekBatchSize, ingredient: { item: 'alexscaves:cooked_mussel' } },
        mainOutput: { item: 'minecraft:bone_meal' },
        secondaryOutput: { item: 'alexscaves:pearl' },
        secondaryChance: mekPearlChance
    }).id('kubejs:mussel_pearl/mekanism/sawing_cooked_mussel');

    // IE 粉碎机：result 必定产出且只能是整数，因此骨粉为 1.0/只，
    // 比 MEK 与 Create 的 0.5/只高一倍。
    // 作为补偿，它的副产物不是珍珠而是深海玻璃碎片 —— 沿用与珍珠完全相同的概率，
    // 表达「珍珠在粉碎过程中被碾碎成了玻璃」。
    event.custom({
        type: 'immersiveengineering:crusher',
        input: { item: 'alexscaves:cooked_mussel' },
        result: { item: 'minecraft:bone_meal' },
        secondaries: [
            { chance: pearlChance, output: { item: 'alexscaves:sea_glass_shards' } }
        ],
        energy: 6400
    }).id('kubejs:mussel_pearl/ie/crushing_cooked_mussel');

    event.recipes.create.crushing(
        [
            Item.of('minecraft:bone_meal').withChance(boneMealChance),
            Item.of('alexscaves:pearl').withChance(pearlChance)
        ],
        'alexscaves:cooked_mussel'
    ).processingTime(400).id('kubejs:mussel_pearl/create/crushing_cooked_mussel');

    // IP 石脑油溶解除肉：每只熟贻贝消耗 1 mB 石脑油。
    // 这条是熟贻贝取珠里产率最高的路线：珍珠概率 1/16，其余三条为 1/32，
    // 即平均 16 只熟贻贝 + 16 mB 石脑油 = 1 颗珍珠。
    // 额外回收营养糊：熟贻贝在 Mekanism 营养液化器中直接转化 200 mB，
    // 这里只回收一半，等价于「溶解除肉后剩下的那部分」。
    event.recipes.create.mixing(
        [
            Item.of('minecraft:bone_meal').withChance(boneMealChance),
            Item.of('alexscaves:pearl').withChance(naphthaPearlChance),
            Fluid.of('mekanism:nutritional_paste', nutritionalPasteAmount)
        ],
        [
            'alexscaves:cooked_mussel',
            Fluid.of('immersivepetroleum:naphtha', 1)
        ]
    ).processingTime(600).id('kubejs:mussel_pearl/petroleum/naphtha_extraction');

    // ===== 2. 活贻贝水培增殖 =====
    // 三条路线的输入与输出均不变，只把周期时间 ×4，使净产率降到原来的 1/4。
    // 基准净产率：PRC 与玻璃罩 +1 只/周期，Create +2 只/周期。

    // PRC 以水和少量氧气模拟曝气水培；4800 tick 得到 2 个贻贝（原 1200）。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'alexscaves:mussel' } },
        fluidInput: { amount: 250, fluid: 'minecraft:water' },
        gasInput: { amount: 5, gas: 'mekanism:oxygen' },
        itemOutput: { item: 'alexscaves:mussel', count: 2 },
        duration: 4800,
        energyRequired: 20
    }).id('kubejs:mussel_pearl/mekanism/prc_mussel_aquaculture');

    // 园艺玻璃罩天然消耗水和标准机器电力；沙床上缓慢繁殖贻贝（原 1600 tick）。
    event.custom({
        type: 'immersiveengineering:cloche',
        input: { item: 'alexscaves:mussel' },
        render: { type: 'generic', block: 'alexscaves:mussel' },
        results: [
            { item: 'alexscaves:mussel', count: 2 }
        ],
        soil: { tag: 'forge:sand' },
        time: 6400
    }).id('kubejs:mussel_pearl/ie/cloche_mussel_aquaculture');

    // Create 路线消耗一份生物质和净 50 mB 水，产出 3 个贻贝（原 1200 tick）。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'alexscaves:mussel' },
            { item: 'createaddition:biomass' },
            { amount: 250, fluid: 'minecraft:water', nbt: {} }
        ],
        results: [
            { item: 'alexscaves:mussel', count: 3 },
            { amount: 200, fluid: 'minecraft:water', nbt: {} }
        ],
        processingTime: 4800
    }).id('kubejs:mussel_pearl/create/mixing_mussel_aquaculture');

    // ===== 3. 突变孢子诱导取珠 =====
    // 每批 24 贻贝 + 1 异变脾脏 + 4 红石，固定得到 1 生物质和 1 珍珠。
    // 固定 1 颗产出等价于平均 24 只生贻贝 = 1 颗珍珠（原为 48）。

    event.recipes.create.mixing(
        ['spore:biomass', 'alexscaves:pearl'],
        [
            '24x alexscaves:mussel',
            'spore:altered_spleen',
            '4x minecraft:redstone'
        ]
    ).heated().processingTime(1200).id('kubejs:mussel_pearl/create/mutagenic_mussel_culture');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'spore:biomass' },
            { item: 'alexscaves:pearl' }
        ],
        input: {
            base_ingredient: { item: 'alexscaves:mussel' },
            count: 24
        },
        additives: [
            { base_ingredient: { item: 'spore:altered_spleen' }, count: 1 },
            { base_ingredient: { item: 'minecraft:redstone' }, count: 4 }
        ],
        time: 800,
        energy: 256000
    }).id('kubejs:mussel_pearl/ie/arc_furnace_mutagenic_mussel_culture');
});
