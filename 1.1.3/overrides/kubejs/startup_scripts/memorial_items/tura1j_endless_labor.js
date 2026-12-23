// priority: 0
// 玩家 Tura1J 的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('tura1j_endless_labor')
        .displayName('§aTura1J的无尽劳作')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/tura1j_endless_labor')
        .tooltip('§7粥还得熬多久……');
});
