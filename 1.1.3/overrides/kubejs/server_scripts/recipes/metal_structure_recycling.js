// priority: 10
// Alex's Caves 金属构件 -> 金属沙的跨模组回收配方。
//
// 材料基准：
// - 2 根钢筋等价 1 个废金属/金属沙；6 个脚手架等价 5 个废金属/金属沙。
// - Create 普通钢筋/脚手架的材料回收率为 50%/60%，锈蚀版本均为 40%。
// - Create 粉碎轮/石磨采用有损概率回收；锈蚀构件的产率略低于普通构件。
// - IE 电弧炉与 Mekanism 富集仓采用无损材料回收，普通与锈蚀版本产率相同。

ServerEvents.recipes(event => {
    const METAL_SWARF = 'alexscaves:metal_swarf';
    const RECYCLING_RECIPES = [
        {
            id: 'metal_rebar',
            input: 'alexscaves:metal_rebar',
            createChance: 0.25,
            recoveryInput: 2,
            recoveryOutput: 1,
            arcTime: 100,
            arcEnergy: 25600
        },
        {
            id: 'metal_scaffolding',
            input: 'alexscaves:metal_scaffolding',
            createChance: 0.50,
            recoveryInput: 6,
            recoveryOutput: 5,
            arcTime: 200,
            arcEnergy: 64000
        },
        {
            id: 'rusty_rebar',
            input: 'alexscaves:rusty_rebar',
            createChance: 0.20,
            recoveryInput: 2,
            recoveryOutput: 1,
            arcTime: 100,
            arcEnergy: 25600
        },
        {
            id: 'rusty_scaffolding',
            input: 'alexscaves:rusty_scaffolding',
            createChance: 1 / 3,
            recoveryInput: 6,
            recoveryOutput: 5,
            arcTime: 200,
            arcEnergy: 64000
        }
    ];

    RECYCLING_RECIPES.forEach(recipe => {
        // 机械动力粉碎轮：单件输入，按目标期望产率概率回收金属沙。
        event.recipes.create.crushing(
            Item.of(METAL_SWARF).withChance(recipe.createChance),
            recipe.input
        ).id(`kubejs:metal_structure_recycling/create/crushing/${recipe.id}`);

        // 机械动力石磨同样支持概率产物，产率与粉碎轮一致。
        event.recipes.create.milling(
            Item.of(METAL_SWARF).withChance(recipe.createChance),
            recipe.input
        ).id(`kubejs:metal_structure_recycling/create/milling/${recipe.id}`);

        // 通用机械富集仓：按构件的原始废金属成本进行无损分选回收。
        event.custom({
            type: 'mekanism:enriching',
            input: {
                amount: recipe.recoveryInput,
                ingredient: { item: recipe.input }
            },
            output: {
                item: METAL_SWARF,
                count: recipe.recoveryOutput
            }
        }).id(`kubejs:metal_structure_recycling/mekanism/enriching/${recipe.id}`);

        // IE 电弧炉：熔融并分离构件，按同一材料基准无损回收。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                {
                    base_ingredient: { item: METAL_SWARF },
                    count: recipe.recoveryOutput
                }
            ],
            input: {
                base_ingredient: { item: recipe.input },
                count: recipe.recoveryInput
            },
            additives: [],
            time: recipe.arcTime,
            energy: recipe.arcEnergy
        }).id(`kubejs:metal_structure_recycling/ie/arc_furnace/${recipe.id}`);
    });
});
