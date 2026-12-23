// priority: 0
// 玩家 1CEWOOD 的纪念道具。无配方、无默认获取方式。

StartupEvents.registry('item', event => {
    event.create('1cewood_highest_respect')
        .displayName('§61CEWOOD的最高敬意')
        .maxStackSize(64)
        .texture('layer0', 'kubejs:item/1cewood_highest_respect')
        .tooltip('§7感谢游玩统合防御')
        .tooltip('§7可以用于合成其他测试玩家的测试道具')
        .tooltip('§7或者大吃一斤')
        .food(food => {
            food
                .hunger(20)
                .saturation(100)
                .alwaysEdible();
        });
});
