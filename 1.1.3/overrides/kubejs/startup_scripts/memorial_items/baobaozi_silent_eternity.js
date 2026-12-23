// priority: 0
// 玩家“包包子”的纪念道具。

StartupEvents.registry('item', event => {
    event.create('baobaozi_silent_eternity')
        .displayName('§8包包子的静籁永恒')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/baobaozi_silent_eternity')
        .tooltip('§7我就挂一小会……');
});
