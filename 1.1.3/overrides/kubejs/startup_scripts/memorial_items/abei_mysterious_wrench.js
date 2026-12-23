// priority: 0
// 玩家“阿北”的纪念道具。

StartupEvents.registry('item', event => {
    event.create('abei_mysterious_wrench')
        .displayName('§6阿北的神秘扳手')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/abei_mysterious_wrench')
        .tooltip('§7对半径 3 格内的科技方块进行一次幸运或厄运判定')
        .tooltip('§8我只是碰了一下它就坏了！');
});
