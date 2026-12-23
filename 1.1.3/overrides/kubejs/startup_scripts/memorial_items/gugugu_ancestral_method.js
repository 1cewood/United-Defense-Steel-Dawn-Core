// priority: 0
// 玩家“咕咕咕”的 MEME 道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('gugugu_ancestral_method')
        .displayName('§6咕咕咕的祖宗之法')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/gugugu_ancestral_method')
        .tooltip('§7有一种塔防的通解')
        .tooltip('§7这可是MC');
});
