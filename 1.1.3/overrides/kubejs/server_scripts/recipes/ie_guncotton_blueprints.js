// 特种爆破蓝图：纤维板固体硝化路线，不消耗火药。
// 复用已有蓝图类别及其奖励来源；三种输入，可在工程师工作台制造。
// 不经过工作台增产/节材；仅参与军工等比批量化，保持这里声明的火棉比例。
ServerEvents.recipes(event => {
    const routes = [
        { id: 'fiberboard', item: 'immersiveengineering:fiberboard', count: 2, saltpeter: 1 }
    ];

    routes.forEach(route => {
        const recipe = global.udsdBatchMilitaryBlueprint({
            category: 'udsd_special_demolition',
            inputs: [
                { ingredient: route.item ? { item: route.item } : { tag: route.tag }, count: route.count },
                { ingredient: { tag: 'forge:dusts/saltpeter' }, count: route.saltpeter },
                { ingredient: { item: 'minecraft:redstone' }, count: 1 }
            ],
            result: { item: 'createbigcannons:guncotton', count: 1 }
        });
        event.custom({
            type: 'immersiveengineering:blueprint',
            category: recipe.category,
            inputs: recipe.inputs.map(entry => ({ base_ingredient: entry.ingredient, count: entry.count })),
            result: recipe.result
        }).id(`kubejs:ie_blueprint/guncotton_from_${route.id}`);
    });
});
