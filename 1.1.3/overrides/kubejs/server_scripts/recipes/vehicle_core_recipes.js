// 文件名: server_scripts/vehicle_core_recipes.js
// 载具工业六核心 - v2 平衡版
//
// 核心原则：
// 1. 三条科技路线不再消耗各自模组的“高级专属零件”作为主要原料。
//    Create 不再堆 precision_mechanism / electron_tube；
//    Mekanism 不再直接消耗 elite/ultimate_control_circuit；
//    IE 不再依赖 component_electronic_adv 之类成品电路。
// 2. 主要成本统一来自需要长期加工的基础工业材料：金属板、导线、Duroplast、石英等。
// 3. 三条路线的“加工材料总量”保持同一数量级：
//      Create：约 21~25 件加工材料，原料略省，但机械合成更繁琐；
//      Mekanism：约 28 件加工材料，机器最方便，因此材料消耗最高；
//      IE：约 24~28 件加工材料 + 高耗能/长耗时，原料居中。
// 4. 所有路线均产出 1 个核心，方便横向比较。
// 5. Duroplast 被视为基础军用复合材料，而不是顶级稀有材料。
// 6. AI 核心允许 Living Core / Circuit Board 作为生物计算基底；
//    雷达核心的 Create 路线允许使用 Create Radar 的接收器与雷达板。
// 7. 后续载具的主体成本仍由 2~6 组板材承担；核心只是关键技术门槛。


// =========================================================
// 兼容标签
// =========================================================
//
// 使用自定义标签隔离“只有单一模组提供、但逻辑上属于通用材料”的物品。
// 以后如果增加同类替代材料，只需要往标签里追加，不必重写六个核心配方。
ServerEvents.tags('item', event => {
    // Duroplast 目前由 IE 提供，但在载具体系中按通用军用复合材料处理。
    event.add('kubejs:vehicle_core/duroplast_plate', 'immersiveengineering:plate_duroplast');

    // AI 计算基底：任选其一。
    event.add('kubejs:vehicle_core/ai_substrate', [
        'spore:living_core',
        'mekanism:elite_control_circuit',
        'immersiveengineering:component_electronic_adv',
        'create:precision_mechanism'
    ]);

    // 雷达专用件。当前只有 Create Radar 提供，但只用于其中一条可选路线。
    event.add('kubejs:vehicle_core/radar_receiver', 'create_radar:radar_receiver_block');
    event.add('kubejs:vehicle_core/radar_plate', 'create_radar:radar_plate_block');
});


ServerEvents.recipes(event => {

    // =========================================================
    // 通用说明
    // =========================================================
    //
    // Create 路线：
    //   机械合成图案较复杂，但不再要求 Precision Mechanism 等昂贵成品。
    //
    // Mekanism 路线：
    //   使用 Combiner，将两种已经深加工的基础材料直接集成为核心。
    //   操作最方便；当路线省去了其它工艺中的次要材料时，以额外主材消耗作为便利税。
    //
    // IE 路线：
    //   Arc Furnace 使用多类基础工业材料，通常 24~28 件，
    //   同时额外承担 1.6M~2.6M FE 与 1200~1800 tick 的工业成本。


    // =========================================================
    // 1. 火控核心 / Fire Control Core
    // =========================================================
    //
    // 定位：弹道计算、武器联动、光电/电气火控。
    // 重点材料：铜导线、琥珀金、黄铜、Duroplast。

    // Create：21 件工业材料 + 1 Comparator。
    // 8 copper wire + 4 electrum wire + 4 brass plate + 4 duroplast + comparator
    event.recipes.create.mechanical_crafting('kubejs:fire_control_core', [
        ' WDW ',
        'WBEBW',
        'DEXED',
        'WBEBW',
        ' WDW '
    ], {
        W: '#forge:wires/copper',
        E: '#forge:wires/electrum',
        B: '#forge:plates/brass',
        D: '#kubejs:vehicle_core/duroplast_plate',
        X: 'minecraft:comparator'
    }).id('kubejs:vehicle_core/create/fire_control_core');

    // Mekanism：28 件深加工基础材料。方便，但不再“一个高级电路就解决”。
    event.recipes.mekanism.combining(
        'kubejs:fire_control_core',
        '16x #forge:wires/copper',
        '12x #forge:plates/electrum'
    ).id('kubejs:vehicle_core/mekanism/fire_control_core');

    // IE：24 件材料 + 1.8M FE / 1400t。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'kubejs:fire_control_core' }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { tag: 'forge:wires/copper' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/electrum' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/brass' }, count: 4 },
            { base_ingredient: { tag: 'kubejs:vehicle_core/duroplast_plate' }, count: 4 },
        ],
        time: 1400,
        energy: 1843200
    }).id('kubejs:vehicle_core/ie/fire_control_core');


    // =========================================================
    // 2. AI 索敌核心 / AI Targeting Core
    // =========================================================
    //
    // 定位：自动炮塔的目标识别、跟踪、射击决策。
    // 重点材料：铜线、琥珀金、石英、Duroplast。
    //
    // Create 路线使用一个“生物计算基底”：
    //   spore:living_core 或 spore:circuit_board 二选一。
    // Mek / IE 路线不依赖 Spore，因此不会强迫玩家只走感染科技。

    // Create：约 22 件基础材料 + 1 个 AI 生物计算基底。
    event.recipes.create.mechanical_crafting('kubejs:ai_targeting_core', [
        ' WQW ',
        'EWDWE',
        'QDXDQ',
        'EWDWE',
        ' WQW '
    ], {
        W: '#forge:wires/copper',
        E: '#forge:wires/electrum',
        D: '#kubejs:vehicle_core/duroplast_plate',
        Q: '#forge:gems/quartz',
        X: '#kubejs:vehicle_core/ai_substrate'
    }).id('kubejs:vehicle_core/create/ai_targeting_core');

    // Mekanism：72 件加工材料；电子工业路线不要求 Spore。
    // 这里的高耗材是刻意设计：融合机不再消耗 Create/IE 路线中的石英、生物计算基底等次要材料，
    // 因此用显著增加的主工业材料成本抵消“一步成型、自动化简单”的优势。
    event.recipes.mekanism.combining(
        'kubejs:ai_targeting_core',
        '48x #forge:wires/electrum',
        '24x #forge:plates/plastic'
    ).id('kubejs:vehicle_core/mekanism/ai_targeting_core');

    // IE：24 件材料 + 2.6M FE / 1800t。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'kubejs:ai_targeting_core' }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { tag: 'forge:wires/copper' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/electrum' }, count: 8 },
            { base_ingredient: { tag: 'kubejs:vehicle_core/duroplast_plate' }, count: 4 },
            { base_ingredient: { tag: 'forge:gems/quartz' }, count: 4 },
        ],
        time: 1800,
        energy: 2621440
    }).id('kubejs:vehicle_core/ie/ai_targeting_core');


    // =========================================================
    // 3. 武器稳定核心 / Stabilizer Core
    // =========================================================
    //
    // 定位：炮塔姿态稳定、火炮随动、双向稳定机构。
    // 重点材料：钢、黄铜、铜线、镍。
    // 这是六个核心里偏机械而不是偏电子的一个。

    // Create：20 件工业材料 + 1 Clock。
    // 10 steel plate + 6 brass plate + 4 copper wire + clock
    event.recipes.create.mechanical_crafting('kubejs:stabilizer_core', [
        ' SBS ',
        'BSWSB',
        'SWXWS',
        'BSWSB',
        ' SBS '
    ], {
        S: '#forge:plates/steel',
        B: '#forge:plates/brass',
        W: '#forge:wires/copper',
        X: 'minecraft:clock'
    }).id('kubejs:vehicle_core/create/stabilizer_core');

    // Mekanism：28 件加工材料。
    event.recipes.mekanism.combining(
        'kubejs:stabilizer_core',
        '16x #forge:plates/steel',
        '12x #forge:plates/brass'
    ).id('kubejs:vehicle_core/mekanism/stabilizer_core');

    // IE：24 件材料 + 1.6M FE / 1200t。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'kubejs:stabilizer_core' }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { tag: 'forge:plates/steel' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/brass' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/nickel' }, count: 8 },
        ],
        time: 1200,
        energy: 1638400
    }).id('kubejs:vehicle_core/ie/stabilizer_core');


    // =========================================================
    // 4. 雷达核心 / Radar Core
    // =========================================================
    //
    // 定位：雷达搜索、目标测距与防空预警。
    // 重点材料：琥珀金导体、铜、石英、复合材料。
    //
    // Create 路线额外使用 Create Radar 的真实雷达部件；
    // Mek / IE 路线保持通用基础材料方案，因此并不强迫玩家必须走 Create Radar。

    // Create：18 件通用加工材料 + 2 radar plate + 1 radar receiver。
    event.recipes.create.mechanical_crafting('kubejs:radar_core', [
        ' WQW ',
        'EWDWE',
        'PDXDP',
        'EWDWE',
        ' WQW '
    ], {
        W: '#forge:wires/aluminum',
        E: '#forge:wires/electrum',
        D: '#kubejs:vehicle_core/duroplast_plate',
        Q: '#kubejs:vehicle_core/radar_plate',
        P: '#kubejs:vehicle_core/radar_plate',
        X: '#kubejs:vehicle_core/radar_receiver'
    }).id('kubejs:vehicle_core/create/radar_core');

    // Mekanism：36 件加工材料。
    // 不再要求雷达板/接收器、石英、Duroplast 等次要组件，因此保持高主材成本作为便利税。
    event.recipes.mekanism.combining(
        'kubejs:radar_core',
        '24x #forge:wires/electrum',
        '12x #forge:plates/aluminum'
    ).id('kubejs:vehicle_core/mekanism/radar_core');

    // IE：28 件材料 + 2.6M FE / 1800t。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'kubejs:radar_core' }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { tag: 'forge:wires/copper' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/electrum' }, count: 8 },
            { base_ingredient: { tag: 'forge:gems/quartz' }, count: 8 },
            { base_ingredient: { tag: 'kubejs:vehicle_core/duroplast_plate' }, count: 4 },
        ],
        time: 1800,
        energy: 2621440
    }).id('kubejs:vehicle_core/ie/radar_core');


    // =========================================================
    // 5. 航电核心 / Avionics Core
    // =========================================================
    //
    // 定位：现代固定翼/直升机的飞控、导航、任务计算。
    // 飞机结构以铝为主，所以这里明显偏向铝板，而不是钢板。

    // Create：25 件加工材料。
    // 12 aluminum plate + 4 copper wire + 4 electrum wire + 4 duroplast + compass
    event.recipes.create.mechanical_crafting('kubejs:avionics_core', [
        'AAWAA',
        'ADEDA',
        'WEXEW',
        'ADEDA',
        'AAWAA'
    ], {
        A: '#forge:plates/aluminum',
        W: '#forge:wires/gold',
        E: '#forge:wires/electrum',
        D: '#kubejs:vehicle_core/duroplast_plate',
        X: 'spore:circuit_board'
    }).id('kubejs:vehicle_core/create/avionics_core');

    // Mekanism：28 件加工材料。
    event.recipes.mekanism.combining(
        'kubejs:avionics_core',
        '16x #forge:plates/aluminum',
        '12x #forge:wires/electrum'
    ).id('kubejs:vehicle_core/mekanism/avionics_core');

    // IE：24 件材料 + 2.3M FE / 1600t。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'kubejs:avionics_core' }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { tag: 'forge:plates/aluminum' }, count: 10 },
            { base_ingredient: { tag: 'forge:wires/copper' }, count: 6 },
            { base_ingredient: { tag: 'forge:plates/electrum' }, count: 4 },
            { base_ingredient: { tag: 'kubejs:vehicle_core/duroplast_plate' }, count: 4 },
        ],
        time: 1600,
        energy: 2359296
    }).id('kubejs:vehicle_core/ie/avionics_core');


    // =========================================================
    // 6. 能源管理核心 / Power Management Core
    // =========================================================
    //
    // 定位：高功率激光、波能武器、复杂能源载具的输配电控制。
    // 重点材料：铜线、康铜、琥珀金、Duroplast。
    // 不再要求 Mek Energy Tablet / Create capacitor 等某个模组专属成品。

    // Create：约 21 件加工材料 + 1 Redstone Block。
    event.recipes.create.mechanical_crafting('kubejs:power_management_core', [
        ' CEC ',
        'KCDCK',
        'EDRDE',
        'KCDCK',
        ' CEC '
    ], {
        C: '#forge:wires/gold',
        E: '#forge:wires/electrum',
        K: '#forge:plates/constantan',
        D: '#kubejs:vehicle_core/duroplast_plate',
        R: 'alexscaves:tesla_bulb'
    }).id('kubejs:vehicle_core/create/power_management_core');

    // Mekanism：48 件加工材料。
    // 不再消耗 Tesla Bulb / Duroplast / 多种导体等次要材料，因此继续用大量主材抵消融合机的流程优势。
    event.recipes.mekanism.combining(
        'kubejs:power_management_core',
        '32x #forge:wires/gold',
        '16x #forge:plates/constantan'
    ).id('kubejs:vehicle_core/mekanism/power_management_core');

    // IE：24 件材料 + 2.3M FE / 1600t。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'kubejs:power_management_core' }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { tag: 'forge:wires/copper' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/constantan' }, count: 4 },
            { base_ingredient: { tag: 'forge:plates/electrum' }, count: 2 },
            { base_ingredient: { tag: 'kubejs:vehicle_core/duroplast_plate' }, count: 4 },
        ],
        time: 1600,
        energy: 2359296
    }).id('kubejs:vehicle_core/ie/power_management_core');
});
