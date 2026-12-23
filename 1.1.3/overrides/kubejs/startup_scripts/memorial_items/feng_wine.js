// priority: 0
// 玩家 feng 的 MEME 道具。无初始配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('feng_wine')
        .displayName('§8FENG的酒')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/feng_wine')
        .tooltip('§7♫人生几十年总会有风雨来陪♫');
});
