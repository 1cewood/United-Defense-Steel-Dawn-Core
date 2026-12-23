// 文件名: server_scripts/recipes/dragon_breath_synthesis.js
// 功能: 龙息的两条 Create 机械手（Deployer）生产路线。
//
// 配方类型 create:deploying（JEI 中显示为"使用"）：
//   ingredients[0] = 被加工的物品（丢在机械手下方 / 放在置物台上 / 随传送带经过）
//   ingredients[1] = 机械手手持的物品
//   keepHeldItem: true = 手持物品不消耗（JEI 里会标注"不消耗"）；不写就是默认消耗手持物。
//
// 路线一：玻璃瓶 + 龙首 -> 龙息，龙首不消耗，只吃玻璃瓶，可长期循环。
// 路线二：荧光液瓶 + 末影粉 -> 龙息，每个龙息消耗 1 个末影粉（荧光液瓶本身也被转化掉）。
//
// 补充：这里不用 create:item_application。该类型（JEI 显示为"手动物品使用"）的
// ingredients[0] 必须是放置在世界中的方块，玻璃瓶 / 荧光液瓶都是纯物品，无法作为其目标。

ServerEvents.recipes(event => {
    const DRAGON_BREATH = 'minecraft:dragon_breath';

    // 路线一：玻璃瓶 + 龙首，手持的龙首不消耗。
    event.custom({
        type: 'create:deploying',
        ingredients: [
            { item: 'minecraft:glass_bottle' },
            { item: 'minecraft:dragon_head' }
        ],
        keepHeldItem: true,
        results: [
            { item: DRAGON_BREATH, count: 1 }
        ]
    }).id('kubejs:create/deploying/dragon_breath_from_dragon_head');

    // 路线二：荧光液瓶 + 末影粉，手持的末影粉按默认被消耗。
    event.custom({
        type: 'create:deploying',
        ingredients: [
            { item: 'supplementaries:lumisene_bottle' },
            { item: 'ae2:ender_dust' }
        ],
        results: [
            { item: DRAGON_BREATH, count: 1 }
        ]
    }).id('kubejs:create/deploying/dragon_breath_from_lumisene_bottle');
});
