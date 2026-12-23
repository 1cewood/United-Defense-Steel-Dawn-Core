// priority: 5
// 文件名: server_scripts/base_foundation_recipes.js
// 功能: 战术地基生成器 Create 序列装配配方
//
// 普通地基最大材料消耗：
// 16 × 16 × 129 = 33024 个方块。
// 每循环安装 1 个目标方块，共 33024 循环。
//
// 钛系列每循环依次安装：
// 1 个钛装甲 + 1 个同级钢装甲。
// 因每轮消耗 2 个方块，循环次数减半为 16512，
// 总材料量仍为 33024 个方块。

const BASE_FOUNDATION_RECIPE_LOOPS = 33024;
const BASE_FOUNDATION_TITANIUM_RECIPE_LOOPS = 16512;

// 成本控制版只填充 Y=0..64：16 × 16 × 65 = 16640 个方块。
const BASE_FOUNDATION_COST_CONTROL_RECIPE_LOOPS = 16640;
// 钛系列每轮消耗 1 个钛装甲和 1 个同级钢装甲，总材料量仍为 16640。
const BASE_FOUNDATION_COST_CONTROL_TITANIUM_RECIPE_LOOPS = 8320;

// 增高补丁版填充 Y=65..80：16 × 16 × 16 = 4096 个方块。
const BASE_FOUNDATION_HEIGHT_PATCH_RECIPE_LOOPS = 4096;
// 16 层可被两种装甲等分，每种装甲精确消耗 2048 个。
const BASE_FOUNDATION_HEIGHT_PATCH_TITANIUM_RECIPE_LOOPS = 2048;

// 三套装配线使用不同的基础材料，避免相同材料对应多个序列装配配方。
const BASE_FOUNDATION_STANDARD_LICENSE = 'kubejs:standard_tactical_foundation_deployment_license';
const BASE_FOUNDATION_HEIGHT_PATCH_LICENSE = 'kubejs:height_patch_tactical_foundation_deployment_license';
const BASE_FOUNDATION_COST_CONTROL_LICENSE = 'kubejs:cost_control_tactical_foundation_deployment_license';

const BASE_FOUNDATION_RECIPES = [
    {
        suffix: 'cinder_block',
        output: 'kubejs:tactical_foundation_generator_cinder_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_cinder_block',
        material: 'alexscaves:cinder_block'
    },
    {
        suffix: 'daub_frame',
        output: 'kubejs:tactical_foundation_generator_daub_frame',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_daub_frame',
        material: 'supplementaries:daub_frame'
    },
    {
        suffix: 'sandbag',
        output: 'kubejs:tactical_foundation_generator_sandbag',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_sandbag',
        material: 'create_tank_defenses:sandbag'
    },
    {
        suffix: 'slag_brick',
        output: 'kubejs:tactical_foundation_generator_slag_brick',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_slag_brick',
        material: 'immersiveengineering:slag_brick'
    },
    {
        suffix: 'steel_armor_block',
        output: 'kubejs:tactical_foundation_generator_steel_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_steel_armor_block',
        material: 'create_tank_defenses:steel_armor_block'
    },
    {
        suffix: 'washed_steel_armor_block',
        output: 'kubejs:tactical_foundation_generator_washed_steel_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_washed_steel_armor_block',
        material: 'create_tank_defenses:washed_steel_armor_block'
    },
    {
        suffix: 'steel_reinforced_armor_block',
        output: 'kubejs:tactical_foundation_generator_steel_reinforced_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_steel_reinforced_armor_block',
        material: 'create_tank_defenses:steel_reinforced_armor_block'
    },
    {
        suffix: 'washed_steel_reinforced_armor_block',
        output: 'kubejs:tactical_foundation_generator_washed_steel_reinforced_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_washed_steel_reinforced_armor_block',
        material: 'create_tank_defenses:washed_steel_reinforced_armor_block'
    },
    {
        suffix: 'steel_fortified_armor_block',
        output: 'kubejs:tactical_foundation_generator_steel_fortified_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_steel_fortified_armor_block',
        material: 'create_tank_defenses:steel_fortified_armor_block'
    },
    {
        suffix: 'washed_steel_fortified_armor_block',
        output: 'kubejs:tactical_foundation_generator_washed_steel_fortified_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_washed_steel_fortified_armor_block',
        material: 'create_tank_defenses:washed_steel_fortified_armor_block'
    },
    {
        suffix: 'concrete',
        output: 'kubejs:tactical_foundation_generator_concrete',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_concrete',
        material: 'immersiveengineering:concrete'
    },
    {
        suffix: 'concrete_leaded',
        output: 'kubejs:tactical_foundation_generator_concrete_leaded',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_concrete_leaded',
        material: 'immersiveengineering:concrete_leaded'
    },
    {
        suffix: 'lab_block',
        output: 'kubejs:tactical_foundation_generator_lab_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_lab_block',
        material: 'spore:lab_block'
    },
    {
        suffix: 'lab_block1',
        output: 'kubejs:tactical_foundation_generator_lab_block1',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_lab_block1',
        material: 'spore:lab_block1'
    },
    {
        suffix: 'lab_block2',
        output: 'kubejs:tactical_foundation_generator_lab_block2',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_lab_block2',
        material: 'spore:lab_block2'
    },
    {
        suffix: 'lab_block3',
        output: 'kubejs:tactical_foundation_generator_lab_block3',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_lab_block3',
        material: 'spore:lab_block3'
    },
    {
        suffix: 'block_refined_obsidian',
        output: 'kubejs:tactical_foundation_generator_block_refined_obsidian',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_block_refined_obsidian',
        material: 'mekanism:block_refined_obsidian'
    },
    {
        suffix: 'obsidian',
        output: 'kubejs:tactical_foundation_generator_obsidian',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_obsidian',
        material: 'minecraft:obsidian'
    },
    {
        suffix: 'bricks',
        output: 'kubejs:tactical_foundation_generator_bricks',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_bricks',
        material: 'minecraft:bricks'
    },
    {
        suffix: 'scrap_metal',
        output: 'kubejs:tactical_foundation_generator_scrap_metal',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_scrap_metal',
        material: 'alexscaves:scrap_metal'
    },
    {
        suffix: 'scrap_metal_plate',
        output: 'kubejs:tactical_foundation_generator_scrap_metal_plate',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_scrap_metal_plate',
        material: 'alexscaves:scrap_metal_plate'
    },
    {
        suffix: 'end_stone',
        output: 'kubejs:tactical_foundation_generator_end_stone',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_end_stone',
        material: 'minecraft:end_stone'
    },
    {
        suffix: 'packed_galena',
        output: 'kubejs:tactical_foundation_generator_packed_galena',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_packed_galena',
        material: 'alexscaves:packed_galena'
    },
    {
        suffix: 'block_refined_glowstone',
        output: 'kubejs:tactical_foundation_generator_block_refined_glowstone',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_block_refined_glowstone',
        material: 'mekanism:block_refined_glowstone'
    },
    {
        suffix: 'cemented_carbide_block',
        output: 'kubejs:tactical_foundation_generator_cemented_carbide_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_cemented_carbide_block',
        material: 'superbwarfare:cemented_carbide_block'
    },
    {
        suffix: 'industrial_iron_block',
        output: 'kubejs:tactical_foundation_generator_industrial_iron_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_industrial_iron_block',
        material: 'create:industrial_iron_block'
    },
    {
        suffix: 'netherite_block',
        output: 'kubejs:tactical_foundation_generator_netherite_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_netherite_block',
        material: 'minecraft:netherite_block'
    },
    {
        suffix: 'nethersteel_block',
        output: 'kubejs:tactical_foundation_generator_nethersteel_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_nethersteel_block',
        material: 'createbigcannons:nethersteel_block'
    },
    {
        suffix: 'stone_bricks',
        output: 'kubejs:tactical_foundation_generator_stone_bricks',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_stone_bricks',
        material: 'minecraft:stone_bricks'
    },
    {
        suffix: 'smooth_stone',
        output: 'kubejs:tactical_foundation_generator_smooth_stone',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_smooth_stone',
        material: 'minecraft:smooth_stone'
    }
];

const BASE_FOUNDATION_TITANIUM_RECIPES = [
    {
        suffix: 'titanium_armor_block',
        output: 'kubejs:tactical_foundation_generator_titanium_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_titanium_armor_block',
        titanium: 'create_tank_defenses:titanium_armor_block',
        steel: 'create_tank_defenses:steel_ocean_armor_block'
    },
    {
        suffix: 'washed_titanium_armor_block',
        output: 'kubejs:tactical_foundation_generator_washed_titanium_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_washed_titanium_armor_block',
        titanium: 'create_tank_defenses:washed_titanium_armor_block',
        steel: 'create_tank_defenses:washed_steel_armor_block'
    },
    {
        suffix: 'titanium_reinforced_armor_block',
        output: 'kubejs:tactical_foundation_generator_titanium_reinforced_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_titanium_reinforced_armor_block',
        titanium: 'create_tank_defenses:titanium_reinforced_armor_block',
        steel: 'create_tank_defenses:steel_ocean_reinforced_armor_block'
    },
    {
        suffix: 'washed_titanium_reinforced_armor_block',
        output: 'kubejs:tactical_foundation_generator_washed_titanium_reinforced_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_washed_titanium_reinforced_armor_block',
        titanium: 'create_tank_defenses:washed_titanium_reinforced_armor_block',
        steel: 'create_tank_defenses:washed_steel_reinforced_armor_block'
    },
    {
        suffix: 'titanium_fortified_armor_block',
        output: 'kubejs:tactical_foundation_generator_titanium_fortified_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_titanium_fortified_armor_block',
        titanium: 'create_tank_defenses:titanium_fortified_armor_block',
        steel: 'create_tank_defenses:steel_ocean_fortified_armor_block'
    },
    {
        suffix: 'washed_titanium_fortified_armor_block',
        output: 'kubejs:tactical_foundation_generator_washed_titanium_fortified_armor_block',
        transitional: 'kubejs:incomplete_tactical_foundation_generator_washed_titanium_fortified_armor_block',
        titanium: 'create_tank_defenses:washed_titanium_fortified_armor_block',
        steel: 'create_tank_defenses:washed_steel_fortified_armor_block'
    }
];

ServerEvents.recipes(event => {
    // 标准版：9 个聚合物板，3×3 有序合成。
    event.shaped(BASE_FOUNDATION_STANDARD_LICENSE, [
        'PPP',
        'PPP',
        'PPP'
    ], {
        P: 'alexscaves:polymer_plate'
    }).id('kubejs:crafting/standard_tactical_foundation_deployment_license');

    // 增高补丁版：5 个聚合物板，十字形有序合成。
    event.shaped(BASE_FOUNDATION_HEIGHT_PATCH_LICENSE, [
        ' P ',
        'PPP',
        ' P '
    ], {
        P: 'alexscaves:polymer_plate'
    }).id('kubejs:crafting/height_patch_tactical_foundation_deployment_license');

    // 成本控制版：3 个聚合物板，1×3 有序合成。
    event.shaped(BASE_FOUNDATION_COST_CONTROL_LICENSE, [
        'PPP'
    ], {
        P: 'alexscaves:polymer_plate'
    }).id('kubejs:crafting/cost_control_tactical_foundation_deployment_license');

    BASE_FOUNDATION_RECIPES.forEach(recipe => {
        event.recipes.create.sequenced_assembly(
            recipe.output,
            BASE_FOUNDATION_STANDARD_LICENSE,
            [
                event.recipes.create.deploying(
                    recipe.transitional,
                    [recipe.transitional, recipe.material]
                )
            ]
        )
        .transitionalItem(recipe.transitional)
        .loops(BASE_FOUNDATION_RECIPE_LOOPS)
        .id(`kubejs:create/sequenced_assembly/tactical_foundation_generator_${recipe.suffix}`);


        let costControlOutput = `kubejs:tactical_foundation_generator_cost_control_${recipe.suffix}`;
        let costControlTransitional = `kubejs:incomplete_tactical_foundation_generator_cost_control_${recipe.suffix}`;

        event.recipes.create.sequenced_assembly(
            costControlOutput,
            BASE_FOUNDATION_COST_CONTROL_LICENSE,
            [
                event.recipes.create.deploying(
                    costControlTransitional,
                    [costControlTransitional, recipe.material]
                )
            ]
        )
        .transitionalItem(costControlTransitional)
        .loops(BASE_FOUNDATION_COST_CONTROL_RECIPE_LOOPS)
        .id(`kubejs:create/sequenced_assembly/tactical_foundation_generator_cost_control_${recipe.suffix}`);


        let heightPatchOutput = `kubejs:tactical_foundation_generator_height_patch_${recipe.suffix}`;
        let heightPatchTransitional = `kubejs:incomplete_tactical_foundation_generator_height_patch_${recipe.suffix}`;

        event.recipes.create.sequenced_assembly(
            heightPatchOutput,
            BASE_FOUNDATION_HEIGHT_PATCH_LICENSE,
            [
                event.recipes.create.deploying(
                    heightPatchTransitional,
                    [heightPatchTransitional, recipe.material]
                )
            ]
        )
        .transitionalItem(heightPatchTransitional)
        .loops(BASE_FOUNDATION_HEIGHT_PATCH_RECIPE_LOOPS)
        .id(`kubejs:create/sequenced_assembly/tactical_foundation_generator_height_patch_${recipe.suffix}`);
    });

    BASE_FOUNDATION_TITANIUM_RECIPES.forEach(recipe => {
        event.recipes.create.sequenced_assembly(
            recipe.output,
            BASE_FOUNDATION_STANDARD_LICENSE,
            [
                event.recipes.create.deploying(
                    recipe.transitional,
                    [recipe.transitional, recipe.titanium]
                ),
                event.recipes.create.deploying(
                    recipe.transitional,
                    [recipe.transitional, recipe.steel]
                )
            ]
        )
        .transitionalItem(recipe.transitional)
        .loops(BASE_FOUNDATION_TITANIUM_RECIPE_LOOPS)
        .id(`kubejs:create/sequenced_assembly/tactical_foundation_generator_${recipe.suffix}`);


        let costControlOutput = `kubejs:tactical_foundation_generator_cost_control_${recipe.suffix}`;
        let costControlTransitional = `kubejs:incomplete_tactical_foundation_generator_cost_control_${recipe.suffix}`;

        event.recipes.create.sequenced_assembly(
            costControlOutput,
            BASE_FOUNDATION_COST_CONTROL_LICENSE,
            [
                event.recipes.create.deploying(
                    costControlTransitional,
                    [costControlTransitional, recipe.titanium]
                ),
                event.recipes.create.deploying(
                    costControlTransitional,
                    [costControlTransitional, recipe.steel]
                )
            ]
        )
        .transitionalItem(costControlTransitional)
        .loops(BASE_FOUNDATION_COST_CONTROL_TITANIUM_RECIPE_LOOPS)
        .id(`kubejs:create/sequenced_assembly/tactical_foundation_generator_cost_control_${recipe.suffix}`);


        let heightPatchOutput = `kubejs:tactical_foundation_generator_height_patch_${recipe.suffix}`;
        let heightPatchTransitional = `kubejs:incomplete_tactical_foundation_generator_height_patch_${recipe.suffix}`;

        event.recipes.create.sequenced_assembly(
            heightPatchOutput,
            BASE_FOUNDATION_HEIGHT_PATCH_LICENSE,
            [
                event.recipes.create.deploying(
                    heightPatchTransitional,
                    [heightPatchTransitional, recipe.titanium]
                ),
                event.recipes.create.deploying(
                    heightPatchTransitional,
                    [heightPatchTransitional, recipe.steel]
                )
            ]
        )
        .transitionalItem(heightPatchTransitional)
        .loops(BASE_FOUNDATION_HEIGHT_PATCH_TITANIUM_RECIPE_LOOPS)
        .id(`kubejs:create/sequenced_assembly/tactical_foundation_generator_height_patch_${recipe.suffix}`);
    });
});
