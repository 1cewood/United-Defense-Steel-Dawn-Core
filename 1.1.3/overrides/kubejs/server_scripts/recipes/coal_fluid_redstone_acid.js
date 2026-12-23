// 2026-10-30：关闭煤炭单独在炼铁/炼钢工作盆中误触发的 CTD 默认配方。
// 不按输入或输出批量删除，保留所有炼铁/炼钢的煤炭流体副产路线。
// 不注册新物品、流体、气体或加工中间产物。
ServerEvents.recipes(event => {
    event.remove({ id: 'create_tank_defenses:coal_fluid_mixing' });

    // Create：保持每份煤炭 32 mB 产率，增加少量红石酸以区分自动化工艺。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { tag: 'minecraft:coals' },
            { fluid: 'immersiveengineering:redstone_acid', amount: 5, nbt: {} }
        ],
        results: [{ fluid: 'create_tank_defenses:coal_fluid', amount: 32 }],
        heatRequirement: 'heated'
    }).id('kubejs:coal_fluid/create/redstone_acid_mixing');

    // IE 挤压机仅支持一种物品输入，不能消耗红石酸或第二种辅材，产率减半。
    event.custom({
        type: 'immersiveengineering:squeezer',
        input: { tag: 'minecraft:coals' },
        fluid: { fluid: 'create_tank_defenses:coal_fluid', amount: 16 },
        energy: 6400
    }).id('kubejs:coal_fluid/ie/squeezing');

    // 用户取消 MEK 油桶方案；在允许气体中间态之前不注册 MEK 替代配方。
});
