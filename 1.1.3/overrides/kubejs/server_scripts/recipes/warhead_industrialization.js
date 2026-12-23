// priority: 0
// SBW 弹头 / 40mm 榴弹工业化补充
// 保留 Superb Warfare 原有工作台配方，只追加 Create / Mekanism / Immersive Engineering 路线。
ServerEvents.recipes(event => {
    const IRON = '#forge:ingots/iron';
    const STEEL = '#superbwarfare:ingots/steel';
    const LEAD = '#forge:ingots/lead';
    const HEE = 'superbwarfare:high_energy_explosives';
    const FUSEE = 'superbwarfare:fusee';
    const PRIMER = 'superbwarfare:primer';
    const GUNPOWDER = 'minecraft:gunpowder';
    const TUNGSTEN = 'superbwarfare:tungsten_rod';
    const GRENADE = 'superbwarfare:grenade_40mm';

    const ingredientJson = value => {
        if (value.startsWith('#')) return { tag: value.substring(1) };
        return { item: value };
    };

    // =========================================================
    // A. Create：序列装配
    // ---------------------------------------------------------
    // 原则：不省略原工作台配方中的任何材料种类与数量。
    // 为避免 JEI/REI 把多个近似产量结果显示成“随机废料”而造成产能误读，
    // 改为明确的“成功整批 / 加工废料”二选一：
    // - 弹头：55% -> 4 个，45% -> 6 个 IE 炉渣；平均 2.2 个弹头（+10%）
    // - 40mm：55% -> 12 个，45% -> 6 个 IE 炉渣；平均 6.6 枚榴弹（+10%）
    // 这是实际概率结果，不是视觉占位符。
    // =========================================================

    const createHeadResults = item => [
        Item.of(item, 4).withChance(55.0),
        Item.of('immersiveengineering:slag', 6).withChance(45.0)
    ];

    // AP：原配方 = 1 HEE + 2 铁 + 2 钢 + 1 钨棒 + 1 引信 -> 2
    event.recipes.create.sequenced_assembly(
        createHeadResults('superbwarfare:ap_head'),
        TUNGSTEN,
        [
            event.recipes.create.deploying('kubejs:incomplete_ap_head_industrial', ['kubejs:incomplete_ap_head_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_ap_head_industrial', ['kubejs:incomplete_ap_head_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_ap_head_industrial', ['kubejs:incomplete_ap_head_industrial', STEEL]),
            event.recipes.create.deploying('kubejs:incomplete_ap_head_industrial', ['kubejs:incomplete_ap_head_industrial', STEEL]),
            event.recipes.create.deploying('kubejs:incomplete_ap_head_industrial', ['kubejs:incomplete_ap_head_industrial', HEE]),
            event.recipes.create.deploying('kubejs:incomplete_ap_head_industrial', ['kubejs:incomplete_ap_head_industrial', FUSEE]),
            event.recipes.create.pressing('kubejs:incomplete_ap_head_industrial', 'kubejs:incomplete_ap_head_industrial')
        ]
    ).transitionalItem('kubejs:incomplete_ap_head_industrial').loops(1)
     .id('kubejs:create/sequenced_assembly/ap_head_industrial');

    // HE：原配方 = 1 HEE + 2 铁 + 2 钢 + 1 引信 -> 2
    event.recipes.create.sequenced_assembly(
        createHeadResults('superbwarfare:he_head'),
        HEE,
        [
            event.recipes.create.deploying('kubejs:incomplete_he_head_industrial', ['kubejs:incomplete_he_head_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_he_head_industrial', ['kubejs:incomplete_he_head_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_he_head_industrial', ['kubejs:incomplete_he_head_industrial', STEEL]),
            event.recipes.create.deploying('kubejs:incomplete_he_head_industrial', ['kubejs:incomplete_he_head_industrial', STEEL]),
            event.recipes.create.deploying('kubejs:incomplete_he_head_industrial', ['kubejs:incomplete_he_head_industrial', FUSEE]),
            event.recipes.create.pressing('kubejs:incomplete_he_head_industrial', 'kubejs:incomplete_he_head_industrial')
        ]
    ).transitionalItem('kubejs:incomplete_he_head_industrial').loops(1)
     .id('kubejs:create/sequenced_assembly/he_head_industrial');

    // CM：原配方 = 4x 40mm 榴弹 + 2 铁 + 2 钢 + 1 火药 -> 2
    event.recipes.create.sequenced_assembly(
        createHeadResults('superbwarfare:cm_head'),
        GRENADE,
        [
            event.recipes.create.deploying('kubejs:incomplete_cm_head_industrial', ['kubejs:incomplete_cm_head_industrial', GRENADE]),
            event.recipes.create.deploying('kubejs:incomplete_cm_head_industrial', ['kubejs:incomplete_cm_head_industrial', GRENADE]),
            event.recipes.create.deploying('kubejs:incomplete_cm_head_industrial', ['kubejs:incomplete_cm_head_industrial', GRENADE]),
            event.recipes.create.deploying('kubejs:incomplete_cm_head_industrial', ['kubejs:incomplete_cm_head_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_cm_head_industrial', ['kubejs:incomplete_cm_head_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_cm_head_industrial', ['kubejs:incomplete_cm_head_industrial', STEEL]),
            event.recipes.create.deploying('kubejs:incomplete_cm_head_industrial', ['kubejs:incomplete_cm_head_industrial', STEEL]),
            event.recipes.create.deploying('kubejs:incomplete_cm_head_industrial', ['kubejs:incomplete_cm_head_industrial', GUNPOWDER]),
            event.recipes.create.pressing('kubejs:incomplete_cm_head_industrial', 'kubejs:incomplete_cm_head_industrial')
        ]
    ).transitionalItem('kubejs:incomplete_cm_head_industrial').loops(1)
     .id('kubejs:create/sequenced_assembly/cm_head_industrial');

    // GS：原配方 = 4 铅 + 2 铁 + 2 钢 + 1 火药 -> 2
    event.recipes.create.sequenced_assembly(
        createHeadResults('superbwarfare:gs_head'),
        LEAD,
        [
            event.recipes.create.deploying('kubejs:incomplete_gs_head_industrial', ['kubejs:incomplete_gs_head_industrial', LEAD]),
            event.recipes.create.deploying('kubejs:incomplete_gs_head_industrial', ['kubejs:incomplete_gs_head_industrial', LEAD]),
            event.recipes.create.deploying('kubejs:incomplete_gs_head_industrial', ['kubejs:incomplete_gs_head_industrial', LEAD]),
            event.recipes.create.deploying('kubejs:incomplete_gs_head_industrial', ['kubejs:incomplete_gs_head_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_gs_head_industrial', ['kubejs:incomplete_gs_head_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_gs_head_industrial', ['kubejs:incomplete_gs_head_industrial', STEEL]),
            event.recipes.create.deploying('kubejs:incomplete_gs_head_industrial', ['kubejs:incomplete_gs_head_industrial', STEEL]),
            event.recipes.create.deploying('kubejs:incomplete_gs_head_industrial', ['kubejs:incomplete_gs_head_industrial', GUNPOWDER]),
            event.recipes.create.pressing('kubejs:incomplete_gs_head_industrial', 'kubejs:incomplete_gs_head_industrial')
        ]
    ).transitionalItem('kubejs:incomplete_gs_head_industrial').loops(1)
     .id('kubejs:create/sequenced_assembly/gs_head_industrial');

    // 40mm 榴弹：原配方 = 1 引信 + 2 铁 + 1 HEE + 1 底火 -> 6
    event.recipes.create.sequenced_assembly(
        [
            Item.of(GRENADE, 12).withChance(55.0),
            Item.of('immersiveengineering:slag', 6).withChance(45.0)
        ],
        HEE,
        [
            event.recipes.create.deploying('kubejs:incomplete_grenade_40mm_industrial', ['kubejs:incomplete_grenade_40mm_industrial', PRIMER]),
            event.recipes.create.deploying('kubejs:incomplete_grenade_40mm_industrial', ['kubejs:incomplete_grenade_40mm_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_grenade_40mm_industrial', ['kubejs:incomplete_grenade_40mm_industrial', IRON]),
            event.recipes.create.deploying('kubejs:incomplete_grenade_40mm_industrial', ['kubejs:incomplete_grenade_40mm_industrial', FUSEE]),
            event.recipes.create.pressing('kubejs:incomplete_grenade_40mm_industrial', 'kubejs:incomplete_grenade_40mm_industrial')
        ]
    ).transitionalItem('kubejs:incomplete_grenade_40mm_industrial').loops(1)
     .id('kubejs:create/sequenced_assembly/grenade_40mm_industrial');

    // =========================================================
    // B. Mekanism：Formulaic Assemblicator（配方装配机）
    // ---------------------------------------------------------
    // 不额外注册 Mekanism 专用配方。
    // 这 5 种弹头 / 榴弹原本就是 minecraft:crafting_shaped 有序配方，
    // Mekanism 的 Formulaic Assemblicator 可以直接编码并连续自动合成这些工作台配方。
    // 因此 Mek 路线天然满足：
    //   - 单机一体成型；
    //   - 不需要任何专用中间件；
    //   - 材料成本与原有序配方完全一致；
    //   - 产量与原有序配方完全一致；
    //   - 可以通过 Crafting Formula + Auto Mode 持续自动化生产。
    //
    // AP / HE / CM / GS：每次仍输出 2 个；40mm 榴弹：每次仍输出 6 个。
    // 原有工作台配方不删除，因此玩家既可手工合成，也可直接由配方装配机自动生产。

    // =========================================================
    // C. Immersive Engineering：电弧炉批量生产
    // ---------------------------------------------------------
    // 一次投入 4 份原工作台材料；不省略任何材料种类。
    // 弹头：原应产 8，工业批处理产 10（+25%）
    // 40mm：原应产 24，工业批处理产 30（+25%）
    // =========================================================

    const add = (ingredient, count) => ({
        base_ingredient: ingredientJson(ingredient),
        count: count
    });

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        // 四份原配方的钨、钢、高能炸药和引信产出十个弹头；铁锭省略。
        // 精密核心占主输入槽，其余四种材料正好使用四个辅料槽，避免电弧炉槽位溢出。
        results: [{ item: 'superbwarfare:ap_head', count: 10 }],
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: ingredientJson(TUNGSTEN), count: 4 },
            add(STEEL, 8),
            add(HEE, 4),
            add(FUSEE, 4),
        ],
        time: 220,
        energy: 163840
    }).id('kubejs:ie/arc_furnace/ap_head_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'superbwarfare:he_head', count: 10 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: ingredientJson(HEE), count: 4 },
            add(IRON, 8),
            add(STEEL, 8),
            add(FUSEE, 4),
        ],
        time: 200,
        energy: 147456
    }).id('kubejs:ie/arc_furnace/he_head_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'superbwarfare:cm_head', count: 10 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: ingredientJson(GRENADE), count: 16 },
            add(IRON, 8),
            add(STEEL, 8),
            add(GUNPOWDER, 4),
        ],
        time: 240,
        energy: 196608
    }).id('kubejs:ie/arc_furnace/cm_head_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'superbwarfare:gs_head', count: 10 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: ingredientJson(LEAD), count: 16 },
            add(IRON, 8),
            add(STEEL, 8),
            add(GUNPOWDER, 4),
        ],
        time: 200,
        energy: 131072
    }).id('kubejs:ie/arc_furnace/gs_head_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'superbwarfare:grenade_40mm', count: 30 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: ingredientJson(HEE), count: 4 },
            add(IRON, 8),
            add(PRIMER, 4),
            add(FUSEE, 4),
        ],
        time: 180,
        energy: 122880
    }).id('kubejs:ie/arc_furnace/grenade_40mm_bulk');


    // =========================================================
    // D. 引信（superbwarfare:fusee）工业化
    // ---------------------------------------------------------
    // 保留原工作台配方，只追加三条自动化路线。
    // Create：4 石按钮 + 4 红石粉 + 4 铁粒 -> 16（工作盆压实/辊压）
    // Mek：1 石按钮 + 1 红石粉 -> 1（Combining，一体成型）
    // IE：16 石按钮 + 16 红石粉 + 16 铁粒 -> 64（电弧炉批量）
    // =========================================================

    event.recipes.create.compacting(
        Item.of(FUSEE, 16),
        [
            '4x minecraft:stone_button',
            '4x minecraft:redstone',
            '4x minecraft:iron_nugget'
        ]
    ).id('kubejs:create/compacting/fusee_bulk');

    event.recipes.mekanism.combining(
        FUSEE,
        'minecraft:stone_button',
        'minecraft:redstone'
    ).id('kubejs:mekanism/combining/fusee');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: FUSEE, count: 64 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { item: 'minecraft:stone_button' }, count: 16 },
            { base_ingredient: { item: 'minecraft:redstone' }, count: 16 },
            { base_ingredient: { item: 'minecraft:iron_nugget' }, count: 16 },
        ],
        time: 120,
        energy: 98304
    }).id('kubejs:ie/arc_furnace/fusee_bulk');
});
