// priority: 0
// 玩家铃木楠的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('suzukinan_directional_beacon')
        .displayName('§b铃木楠的定向信标')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/suzukinan_directional_beacon')
        .tooltip('§7我精妙的设计能将火力集中到需要的地方。');
});
