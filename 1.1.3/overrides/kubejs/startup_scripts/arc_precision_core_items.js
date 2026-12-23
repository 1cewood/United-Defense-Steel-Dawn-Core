// IE 电弧炉精密装配消耗核心。
// 两种核心共享 #kubejs:arc_precision_cores 标签，可在受限的电弧炉配方中二选一。

StartupEvents.registry('item', event => {
    event.create('arc_catalytic_core')
        .displayName('电弧催化核心')
        .maxStackSize(64)
        .textureJson({
            layer0: 'minecraft:item/iron_ingot'
        })
        .color(0, '#D6A449')
        .tooltip('§7自供电消耗性机器人')
        .tooltip('§7用于在电弧炉中构建精密道具');

    event.create('arc_biological_core')
        .displayName('电弧生物核心')
        .maxStackSize(64)
        .textureJson({
            layer0: 'minecraft:item/iron_ingot'
        })
        .color(0, '#B83A3A')
        .tooltip('§7消耗性生物模块')
        .tooltip('§7用于在电弧炉中构建精密道具');
});
