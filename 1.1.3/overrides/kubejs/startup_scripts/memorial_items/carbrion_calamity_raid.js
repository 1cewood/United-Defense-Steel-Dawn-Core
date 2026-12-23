// priority: 0
// 玩家 carbrion 的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('carbrion_calamity_raid')
        .displayName('§4carbrion的灾厄奇袭')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/carbrion_calamity_raid')
        .tooltip('§7你一定是疯了才会这么做');
});
