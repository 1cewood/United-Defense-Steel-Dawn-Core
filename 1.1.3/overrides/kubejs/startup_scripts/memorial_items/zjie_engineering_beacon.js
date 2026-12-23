// priority: 0
// 玩家 zjie 的纪念道具。

StartupEvents.registry('item', event => {
    event.create('zjie_engineering_beacon')
        .displayName('§6zjie的工程信标')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/zjie_engineering_beacon')
        .tooltip('§7住在这里真不错')
        .tooltip('§7开工！');
});
