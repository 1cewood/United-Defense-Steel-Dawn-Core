// priority: 0
// 玩家 chuhen 的纪念道具。

StartupEvents.registry('item', event => {
    event.create('chuhen_botanical_magic')
        .displayName('§achuhen的植物魔法')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/chuhen_botanical_magic')
        .tooltip('§7产能花不比发电机好用得多')
        .tooltip('§7更多的mana总是好的');
});
