// priority: 0
// 玩家 IGanYu 的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('iganyu_canine_fishing_rod')
        .displayName('§cIGanYu的犬牙钓竿')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/iganyu_canine_fishing_rod')
        .tooltip('§7看看你藏了什么好东西');
});
