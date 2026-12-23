// priority: 0
// 为 IE 锯木机提供批量加工用的捆装原木。

StartupEvents.registry('item', event => {
    const bundledLogs = [
        ['bundled_oak_log', '一捆橡木原木', 'minecraft:block/oak_log'],
        ['bundled_spruce_log', '一捆云杉原木', 'minecraft:block/spruce_log'],
        ['bundled_birch_log', '一捆白桦原木', 'minecraft:block/birch_log'],
        ['bundled_jungle_log', '一捆丛林原木', 'minecraft:block/jungle_log'],
        ['bundled_acacia_log', '一捆金合欢原木', 'minecraft:block/acacia_log'],
        ['bundled_dark_oak_log', '一捆深色橡木原木', 'minecraft:block/dark_oak_log'],
        ['bundled_mangrove_log', '一捆红树原木', 'minecraft:block/mangrove_log'],
        ['bundled_cherry_log', '一捆樱花原木', 'minecraft:block/cherry_log'],
        ['bundled_crimson_stem', '一捆绯红菌柄', 'minecraft:block/crimson_stem'],
        ['bundled_warped_stem', '一捆诡异菌柄', 'minecraft:block/warped_stem'],
        ['bundled_bamboo_block', '一捆竹块', 'minecraft:block/bamboo_block'],
        ['bundled_pewen_log', '一捆南洋杉原木', 'alexscaves:block/pewen/pewen_log'],
        ['bundled_thornwood_log', '一捆荆棘原木', 'alexscaves:block/thornwood/thornwood_log']
    ];

    bundledLogs.forEach(([id, name, texture]) => {
        event.create(id)
            .displayName(name)
            .texture(texture)
            .tooltip('§7由9个同种原木捆扎而成，可供IE锯木机批量切割。');
    });
});
