// priority: 0
// 玩家“狗师傅”的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('goushifu_mechanical_prayer')
        .displayName('§a狗师傅的机械祈愿')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/goushifu_mechanical_prayer')
        .tooltip('§7我要玩MEK！');
});
