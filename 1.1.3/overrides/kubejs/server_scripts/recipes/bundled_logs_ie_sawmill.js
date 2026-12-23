// 将9个同种原木合成捆装原料，并通过IE锯木机一次完成9倍加工。

ServerEvents.recipes(event => {
    const bundledLogs = [
        ['oak_log', 'minecraft:oak_log', 'minecraft:oak_planks', 6],
        ['spruce_log', 'minecraft:spruce_log', 'minecraft:spruce_planks', 6],
        ['birch_log', 'minecraft:birch_log', 'minecraft:birch_planks', 6],
        ['jungle_log', 'minecraft:jungle_log', 'minecraft:jungle_planks', 6],
        ['acacia_log', 'minecraft:acacia_log', 'minecraft:acacia_planks', 6],
        ['dark_oak_log', 'minecraft:dark_oak_log', 'minecraft:dark_oak_planks', 6],
        ['mangrove_log', 'minecraft:mangrove_log', 'minecraft:mangrove_planks', 6],
        ['cherry_log', 'minecraft:cherry_log', 'minecraft:cherry_planks', 6],
        ['crimson_stem', 'minecraft:crimson_stem', 'minecraft:crimson_planks', 6],
        ['warped_stem', 'minecraft:warped_stem', 'minecraft:warped_planks', 6],
        ['bamboo_block', 'minecraft:bamboo_block', 'minecraft:bamboo_planks', 3],
        ['pewen_log', 'alexscaves:pewen_log', 'alexscaves:pewen_planks', 6],
        ['thornwood_log', 'alexscaves:thornwood_log', 'alexscaves:thornwood_planks', 6]
    ];

    bundledLogs.forEach(([id, input, planks, planksPerLog]) => {
        const bundle = `kubejs:bundled_${id}`;

        // 工作台九宫格可无序摆放，但必须填入9个完全相同的原木。
        event.shapeless(bundle, Array(9).fill(input))
            .id(`kubejs:bundled_logs/crafting/${id}`);

        // 捆装原木可无损拆回9个原木，避免打包后只能依赖机械处理。
        event.shapeless(Item.of(input, 9), [bundle])
            .id(`kubejs:bundled_logs/unpacking/${id}`);

        // Create 切割机直接完成整捆锯板，不经过“原木 -> 去皮原木”阶段。
        event.recipes.create.cutting(
            Item.of(planks, planksPerLog * 9),
            bundle
        ).id(`kubejs:bundled_logs/create_cutting/${id}`);

        // 与9个未去皮原木分别加工等价：9倍木板、18份木屑、9倍能耗。
        event.custom({
            type: 'immersiveengineering:sawmill',
            input: { item: bundle },
            result: {
                item: planks,
                count: planksPerLog * 9
            },
            secondaries: [
                {
                    output: {
                        item: 'immersiveengineering:dust_wood',
                        count: 18
                    },
                    stripping: false
                }
            ],
            energy: 14400
        }).id(`kubejs:bundled_logs/ie_sawmill/${id}`);
    });
});
