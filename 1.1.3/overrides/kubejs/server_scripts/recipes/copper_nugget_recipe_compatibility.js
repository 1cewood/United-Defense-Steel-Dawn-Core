// 文件名: server_scripts/recipes/copper_nugget_recipe_compatibility.js
// 功能: 修复部分附属配方仅接受 Create 铜粒、无法兼容 Forge 铜粒标签的问题。

ServerEvents.recipes(event => {
    const recipeId = 'create_oppenheimered:deploying/electron_tube_from_notor_gizmo';

    // 原配方固定使用 create:copper_nugget。
    // 保持部署器配方结构、Notor Gizmo 输入和 3 个电子管产量不变，仅放宽铜粒来源。
    event.remove({ id: recipeId });
    event.recipes.create.deploying(
        '3x create:electron_tube',
        [
            '#forge:nuggets/copper',
            'alexscaves:notor_gizmo'
        ]
    ).id(recipeId);
});
