// priority: 0
// 玩家 181 的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('181_radiation_relief')
        .displayName('§a181的消辐宁')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/181_radiation_relief')
        .tooltip('§7妈妈再也不用担心核爆的长期影响了。');
});
