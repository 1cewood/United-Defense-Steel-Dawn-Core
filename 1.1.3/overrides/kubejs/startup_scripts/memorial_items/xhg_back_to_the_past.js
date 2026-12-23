// priority: 0
// 玩家 xhg 的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('xhg_back_to_the_past')
        .displayName('§8xhg的回到过去')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/xhg_back_to_the_past')
        .tooltip('§7将一些设置回滚到1.0.9版本的状态')
        .tooltip('§8真的吗');
});
