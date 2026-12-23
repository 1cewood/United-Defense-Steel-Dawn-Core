// 每日要闻：下版本预备物品。
// 定位：一份「包含隐秘情报」的消耗品，本身是可食用物品。
// 食用效果：恢复 1 点饱食度，并获得 30 秒（600 tick）的反胃。
// 品质：红色物品标题 = 原版 rarity 最高档 'epic'（common 白 / uncommon 黄 / rare 青 / epic 红）。
// 贴图：复用 Alex 的洞穴「粪便」（alexscaves:textures/item/guano.png）。
StartupEvents.registry('item', event => {
    event.create('daily_news')
        .displayName('每日要闻')
        .rarity('epic') // 原版唯一显示红色物品标题的品质
        .textureJson({
            layer0: 'alexscaves:item/guano'
        })
        .tooltip('§c包含隐秘情报的粪便')
        .tooltip('§c你当然可以闻一下')
        .food(food => {
            food.hunger(1)                                   // 1 点饱食度
                .saturation(0)                               // 不额外提供饱和度
                .alwaysEdible()                              // 任何时候都可食用
                .effect('minecraft:nausea', 600, 0, 1.0);    // 反胃 600 tick = 30 秒，100% 触发
        })
        .maxStackSize(64);
});
