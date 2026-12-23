// priority: 0
// 玩家 Inuyasha 的纪念道具。

StartupEvents.registry('item', event => {
    event.create('inuyasha_endless_call')
        .displayName('§dInuyasha的女仆大军')
        .tooltip('§7使用后可用 §f/maid_limit §7查询个人等效上限')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/inuyasha_endless_call')
        .tooltip('§7如果能召唤§lYoRHa No. 2 Type B§r§7就好了')
        .tooltip('§7总之多多益善');

    event.create('inuyasha_endless_call_depleted')
        .displayName('§8Inuyasha的女仆大军（已耗尽）')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/inuyasha_endless_call_depleted')
        .tooltip('§7她感到饥饿');
});
