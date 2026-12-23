// priority: 0
// CBC -> SBW 单向弹药改装。
// IE 通过两张工程师蓝图转换；Create 只转换大口径；Mekanism 只转换小口径。
ServerEvents.recipes(event => {
    [
        'superbwarfare:compat/createbigcannons/ap_shell_crafting_2',
        'superbwarfare:compat/createbigcannons/he_shell_crafting_2',
        'superbwarfare:compat/createbigcannons/small_shell_crafting_2'
    ].forEach(id => event.remove({ id: id }));

    const registerBlueprint = (id, category, inputs, result) => {
        event.custom({
            type: 'immersiveengineering:blueprint',
            category: category,
            inputs: inputs.map(entry => ({
                base_ingredient: entry.ingredient,
                count: entry.count
            })),
            result: result
        }).id(`kubejs:ie_blueprint/${category}/${id}`);
    };

    const largeCategory = 'udsd_universal_ammo_conversion_large';
    const largeConversions = [
        { id: 'ap', input: 'createbigcannons:ap_shot', output: 'superbwarfare:large_shell_ap' },
        { id: 'he', input: 'createbigcannons:he_shell', output: 'superbwarfare:large_shell_he' },
        { id: 'gs', input: 'createbigcannons:shrapnel_shell', output: 'superbwarfare:large_shell_gs' }
    ];

    largeConversions.forEach(def => registerBlueprint(
        `large_${def.id}`,
        largeCategory,
        [
            { ingredient: { item: def.input }, count: 1 },
            { ingredient: { item: 'superbwarfare:primer' }, count: 1 },
            { ingredient: { item: 'superbwarfare:fusee' }, count: 1 }
        ],
        { item: def.output, count: 1 }
    ));

    // Create：原 CBC 炮弹直接作为序列装配过渡物，不注册临时物品。
    // 每次固定消耗一个 SBW 底火和一个 SBW 引信；成功率 80%，失败时返还原 CBC 炮弹。
    largeConversions.forEach(def => {
        event.recipes.create.sequenced_assembly(
            [
                Item.of(def.output).withChance(0.8),
                Item.of(def.input).withChance(0.2)
            ],
            def.input,
            [
                event.recipes.create.deploying(def.input, [def.input, 'superbwarfare:primer']),
                event.recipes.create.deploying(def.input, [def.input, 'superbwarfare:fusee'])
            ]
        ).transitionalItem(def.input).loops(1)
         .id(`kubejs:create/sequenced_assembly/cbc_to_sbw_large_${def.id}`);
    });

    const smallCategory = 'udsd_universal_ammo_conversion_small';
    const smallConversions = [
        { id: 'ap', head: { item: 'superbwarfare:tungsten_rod' }, output: 'superbwarfare:small_shell_ap' },
        { id: 'he', head: { tag: 'superbwarfare:ingots/steel' }, output: 'superbwarfare:small_shell_he' },
        { id: 'gs', head: { tag: 'superbwarfare:ingots/lead' }, output: 'superbwarfare:small_shell_gs' },
        { id: 'aa', head: { item: 'minecraft:iron_ingot' }, output: 'superbwarfare:small_shell_aa' }
    ];

    smallConversions.forEach(def => registerBlueprint(
        `small_${def.id}`,
        smallCategory,
        [
            // Ingredient 只匹配物品 ID，不限制 CBC 定装弹内部 NBT。
            { ingredient: { item: 'createbigcannons:autocannon_cartridge' }, count: 16 },
            { ingredient: def.head, count: 1 },
            { ingredient: { item: 'superbwarfare:primer' }, count: 1 }
        ],
        { item: def.output, count: 16 }
    ));

    // Mekanism：融合机只负责小口径改装。16 发 CBC 定装弹加一份对应头材，损耗后产出 12 发。
    // 不消耗额外底火：CBC 定装弹本身已经包含弹壳、发射药与点火结构。
    smallConversions.forEach(def => {
        const head = def.head.item ? def.head.item : `#${def.head.tag}`;
        event.recipes.mekanism.combining(
            `12x ${def.output}`,
            '16x createbigcannons:autocannon_cartridge',
            head
        ).id(`kubejs:mekanism/combining/cbc_to_sbw_small_${def.id}`);
    });
});
