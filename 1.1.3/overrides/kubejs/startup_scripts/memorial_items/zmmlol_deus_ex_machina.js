// priority: 0
// 玩家 zmmlol 的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('zmmlol_deus_ex_machina')
        .displayName('§7zmmlol的机械降神')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/zmmlol_deus_ex_machina')
        .tooltip('§7在你面前展现机械的伟大神力')
        .tooltip('§8也许是半成品');
});
