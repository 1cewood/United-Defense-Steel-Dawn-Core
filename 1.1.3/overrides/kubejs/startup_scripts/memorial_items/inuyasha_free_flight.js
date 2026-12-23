// priority: 0
// “末地人的自由飞行”。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('enderman_free_flight')
        .displayName('§5Star_St_Sea的自由飞行')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/enderman_free_flight')
        .tooltip('§7你最好保持移动');
});
