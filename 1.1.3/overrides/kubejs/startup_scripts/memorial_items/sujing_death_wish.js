// priority: 0
// 玩家 sujing 的纪念道具。

StartupEvents.registry('item', event => {
    event.create('sujing_death_wish')
        .displayName('§8sujing的死亡之愿')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/sujing_death_wish')
        .tooltip('§7战斗！直到生命的尽头！');
});
