// priority: 0
// 玩家 GBPotato 的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('gbpotato_botato')
        .displayName('§7GBPotato的Botato')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/gbpotato_botato')
        .tooltip('§7不是，兄弟。');
});
