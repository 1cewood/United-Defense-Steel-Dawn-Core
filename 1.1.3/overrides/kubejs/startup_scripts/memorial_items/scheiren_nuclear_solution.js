// priority: 0
// 玩家 Scheiren 的纪念道具。

StartupEvents.registry('item', event => {
    event.create('scheiren_nuclear_solution')
        .displayName('§2Scheiren的核方案')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/scheiren_nuclear_solution')
        .tooltip('§7我有一个总是能解决问题的方案');
});
