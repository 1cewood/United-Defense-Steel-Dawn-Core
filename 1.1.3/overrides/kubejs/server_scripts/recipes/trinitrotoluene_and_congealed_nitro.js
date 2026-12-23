// 三硝基甲苯与凝硝工业化路线
// 原生物品由 Create: Tank Defenses / Create Big Cannons 提供；本文件只注册兼容标签与配方。

ServerEvents.tags('item', event => {
    event.add('kubejs:trinitrotoluene', 'create_tank_defenses:trinitrotoluene');
});

ServerEvents.tags('fluid', event => {
    // 三种乙醇在凝硝 PRC 中完全等价。
    event.add('kubejs:congealed_nitro_ethanol', [
        'createaddition:bioethanol',
        'mekanismgenerators:bioethanol',
        'immersiveengineering:ethanol'
    ]);
});

ServerEvents.recipes(event => {
    const TNT = 'create_tank_defenses:trinitrotoluene';
    const SALTPETER = 'forge:dusts/saltpeter';
    const NAPHTHENIC_CRUDE = 'kubejs:naphthenic_crude_oil';
    const oilRouteSaltpeter = outputCount => Math.max(1, Math.floor(outputCount / 2));

    // CBC 原生无加热搅拌配方重平衡：额外消耗 150 mB 水并固定产出 1 个凝硝。
    event.remove({ id: 'createbigcannons:mixing/congealed_nitro' });
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'minecraft:blaze_powder' },
            { item: 'minecraft:blaze_powder' },
            { item: 'minecraft:blaze_powder' },
            { item: 'minecraft:magma_cream' },
            { tag: 'createbigcannons:gunpowder' },
            { tag: 'createbigcannons:gunpowder' },
            { amount: 150, fluid: 'minecraft:water', nbt: {} }
        ],
        processingTime: 200,
        results: [
            { item: 'createbigcannons:congealed_nitro' }
        ]
    }).id('createbigcannons:mixing/congealed_nitro');

    // -------------------------------------------------------------------------
    // Mekanism：冶金灌注
    // -------------------------------------------------------------------------

    // 低门槛碳灌注：最差的新手自动化路线。
    event.recipes.mekanism.metallurgic_infusing(
        TNT,
        '3x #forge:dusts/saltpeter',
        '160x mekanism:carbon'
    ).id('kubejs:mekanism/infusing/trinitrotoluene_from_saltpeter_carbon');

    // 红石灌注：2 火药 + 80 mB 红石 -> 1 三硝基甲苯。
    event.recipes.mekanism.metallurgic_infusing(
        TNT,
        '2x minecraft:gunpowder',
        '160x mekanism:redstone'
    ).id('kubejs:mekanism/infusing/trinitrotoluene_from_gunpowder_redstone');

    // -------------------------------------------------------------------------
    // Mekanism：高级钠化工路线
    // -------------------------------------------------------------------------

    const sodiumTntRecipes = [
        { id: 'seed_oil', fluid: 'createaddition:seed_oil', amount: 250, count: 3 },
        { id: 'creosote', fluid: 'immersiveengineering:creosote', amount: 100, count: 3 },
        { id: 'gasoline', fluid: 'immersivepetroleum:gasoline', amount: 100, count: 5 },
        { id: 'napalm', fluid: 'immersivepetroleum:napalm', amount: 100, count: 12 }
    ];

    sodiumTntRecipes.forEach(recipe => {
        // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { amount: 3, ingredient: { tag: SALTPETER } },
        //     fluidInput: { amount: recipe.amount, fluid: recipe.fluid },
        //     gasInput: { amount: 25, gas: 'mekanism:sodium' },
        //     itemOutput: { item: TNT, count: recipe.count },
        //     duration: 100,
        //     energyRequired: 1000
        // }).id(`kubejs:mekanism/prc/trinitrotoluene_sodium_${recipe.id}`);
        event.custom({
            type: 'mekanism:reaction',
            itemInput: { amount: 3, ingredient: { tag: SALTPETER } },
            fluidInput: { amount: recipe.amount, fluid: recipe.fluid },
            gasInput: { amount: 25, gas: 'mekanism:sodium' },
            itemOutput: { item: TNT, count: recipe.count },
            duration: 100,
            energyRequired: 1000
        }).id(`kubejs:mekanism/prc/trinitrotoluene_sodium_${recipe.id}`);
    });

    // 环烷原油专线：完全消耗 100 mB 原油，以钠节省硝石粉并提高批量产出。
    // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: { amount: oilRouteSaltpeter(5), ingredient: { tag: SALTPETER } },
    //     fluidInput: { amount: 100, fluid: NAPHTHENIC_CRUDE },
    //     gasInput: { amount: 25, gas: 'mekanism:sodium' },
    //     itemOutput: { item: TNT, count: 5 },
    //     duration: 100,
    //     energyRequired: 1000
    // }).id('kubejs:mekanism/prc/trinitrotoluene_from_naphthenic_crude');
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { amount: oilRouteSaltpeter(5), ingredient: { tag: SALTPETER } },
        fluidInput: { amount: 100, fluid: NAPHTHENIC_CRUDE },
        gasInput: { amount: 25, gas: 'mekanism:sodium' },
        itemOutput: { item: TNT, count: 5 },
        duration: 100,
        energyRequired: 1000
    }).id('kubejs:mekanism/prc/trinitrotoluene_from_naphthenic_crude');

    // -------------------------------------------------------------------------
    // Immersive Engineering：电弧炉与灌装机
    // -------------------------------------------------------------------------

    // 8 份原生工作台配方材料，经电弧炉放大为 12 个产物；岩浆膏为主输入。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: TNT, count: 12 }],
        input: { base_ingredient: { item: 'minecraft:magma_cream' }, count: 8 },
        additives: [
            { base_ingredient: { item: 'minecraft:gunpowder' }, count: 16 },
            { base_ingredient: { item: 'minecraft:redstone' }, count: 8 },
            { base_ingredient: { item: 'minecraft:sand' }, count: 8 }
        ],
        time: 300,
        energy: 307200
    }).id('kubejs:ie/arc_furnace/trinitrotoluene_from_vanilla_materials');

    // 新工业合成不再使用岩浆膏：4 红石粉取代原方案中的岩浆膏。
    // 碳源接受焦炭粉或石油焦粉（见 tags.js 的 kubejs:blasting_carbon_sources）。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: TNT, count: 4 }],
        input: { base_ingredient: { tag: SALTPETER }, count: 6 },
        additives: [
            { base_ingredient: { tag: 'kubejs:blasting_carbon_sources' }, count: 2 },
            { base_ingredient: { item: 'minecraft:redstone' }, count: 4 }
        ],
        time: 200,
        energy: 196608
    }).id('kubejs:ie/arc_furnace/trinitrotoluene_industrial');

    // IE 环烷原油专线：无需钠，100 mB 原油完全消耗。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        inputs: [{ base_ingredient: { tag: SALTPETER }, count: oilRouteSaltpeter(4) }],
        results: [{ item: TNT, count: 4 }],
        fluid: { tag: 'kubejs:petroleum/naphthenic_crude_oil', amount: 100 },
        energy: 12800
    }).id('kubejs:ie/bottling_machine/trinitrotoluene_from_naphthenic_crude');

    // -------------------------------------------------------------------------
    // Create：加热搅拌
    // -------------------------------------------------------------------------

    const createTntRecipes = [
        { id: 'seed_oil', fluid: 'createaddition:seed_oil', amount: 125, count: 3 },
        { id: 'creosote', fluid: 'immersiveengineering:creosote', amount: 75, count: 3 },
        { id: 'gasoline', fluid: 'immersivepetroleum:gasoline', amount: 50, count: 5 },
        { id: 'napalm', fluid: 'immersivepetroleum:napalm', amount: 50, count: 12 }
    ];

    createTntRecipes.forEach(recipe => {
        event.recipes.create.mixing(
            Item.of(TNT, recipe.count),
            [
                '3x #forge:dusts/saltpeter',
                'create:cinder_flour',
                '#forge:dusts/sulfur',
                Fluid.of(recipe.fluid, recipe.amount)
            ]
        ).heated().id(`kubejs:create/mixing/trinitrotoluene_${recipe.id}`);
    });

    // 环烷原油联产：保留 400 mB 重油，只牺牲正常炼油可得的 100 mB 柴油。
    event.recipes.create.mixing(
        [
            Item.of(TNT, 4),
            Fluid.of('kubejs:heavy_crude_oil', 400)
        ],
        [
            `${oilRouteSaltpeter(4)}x #forge:dusts/saltpeter`,
            Fluid.of(NAPHTHENIC_CRUDE, 500)
        ]
    ).heated().id('kubejs:create/mixing/trinitrotoluene_from_naphthenic_crude');

    // -------------------------------------------------------------------------
    // Mekanism PRC：三硝基甲苯制凝硝
    // -------------------------------------------------------------------------

    const congealedNitroGasRoutes = [
        { id: 'spent_nuclear_waste', gas: 'mekanism:spent_nuclear_waste', tnt: 3, energy: 2000 },
        { id: 'hydrogen', gas: 'mekanism:hydrogen', tnt: 8, energy: 8000 },
        { id: 'hydrogen_chloride', gas: 'mekanism:hydrogen_chloride', tnt: 3, energy: 8000 }
    ];

    // KubeJS 的 Mekanism 配方组件不能在 event.custom() 中把 fluidInput 的 tag
    // 解析成 FluidStack（会错误地强制读取 fluid 字段），所以保留兼容标签供整合包
    // 识别，同时在 PRC 配方中展开为三个完全等价的具体流体。
    const compatibleEthanols = [
        { id: 'createaddition', fluid: 'createaddition:bioethanol' },
        { id: 'mekanism_generators', fluid: 'mekanismgenerators:bioethanol' },
        { id: 'immersive_engineering', fluid: 'immersiveengineering:ethanol' }
    ];

    congealedNitroGasRoutes.forEach(route => {
        compatibleEthanols.forEach(ethanol => {
            // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
            // event.custom({
            //     type: 'mekanism:reaction',
            //     itemInput: { amount: route.tnt, ingredient: { tag: 'kubejs:trinitrotoluene' } },
            //     fluidInput: { amount: 100, fluid: ethanol.fluid },
            //     gasInput: { amount: 100, gas: route.gas },
            //     itemOutput: { item: 'createbigcannons:congealed_nitro' },
            //     duration: 100,
            //     energyRequired: route.energy
            // }).id(`kubejs:mekanism/prc/congealed_nitro_${route.id}_ethanol_${ethanol.id}`);
            event.custom({
                type: 'mekanism:reaction',
                itemInput: { amount: route.tnt, ingredient: { tag: 'kubejs:trinitrotoluene' } },
                fluidInput: { amount: 100, fluid: ethanol.fluid },
                gasInput: { amount: 100, gas: route.gas },
                itemOutput: { item: 'createbigcannons:congealed_nitro' },
                duration: 100,
                energyRequired: route.energy
            }).id(`kubejs:mekanism/prc/congealed_nitro_${route.id}_ethanol_${ethanol.id}`);
        });

        // 凝固汽油替代乙醇时，同批额外得到 1 个凝硝。
        // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { amount: route.tnt, ingredient: { tag: 'kubejs:trinitrotoluene' } },
        //     fluidInput: { amount: 100, fluid: 'immersivepetroleum:napalm' },
        //     gasInput: { amount: 100, gas: route.gas },
        //     itemOutput: { item: 'createbigcannons:congealed_nitro', count: 2 },
        //     duration: 100,
        //     energyRequired: route.energy
        // }).id(`kubejs:mekanism/prc/congealed_nitro_${route.id}_napalm`);
        event.custom({
            type: 'mekanism:reaction',
            itemInput: { amount: route.tnt, ingredient: { tag: 'kubejs:trinitrotoluene' } },
            fluidInput: { amount: 100, fluid: 'immersivepetroleum:napalm' },
            gasInput: { amount: 100, gas: route.gas },
            itemOutput: { item: 'createbigcannons:congealed_nitro', count: 2 },
            duration: 100,
            energyRequired: route.energy
        }).id(`kubejs:mekanism/prc/congealed_nitro_${route.id}_napalm`);
    });

    // -------------------------------------------------------------------------
    // Mekanism PRC：压实火棉回制火药
    // -------------------------------------------------------------------------

    const packedGuncottonFluids = [
        { id: 'createaddition_bioethanol', fluid: 'createaddition:bioethanol', multiplier: 1 },
        { id: 'mekanism_bioethanol', fluid: 'mekanismgenerators:bioethanol', multiplier: 1 },
        { id: 'immersive_engineering_ethanol', fluid: 'immersiveengineering:ethanol', multiplier: 1 },
        { id: 'gasoline', fluid: 'immersivepetroleum:gasoline', multiplier: 2 },
        { id: 'napalm', fluid: 'immersivepetroleum:napalm', multiplier: 4 }
    ];
    const packedGuncottonSodiums = [
        { id: 'sodium', gas: 'mekanism:sodium', multiplier: 1, energy: 2000 },
        { id: 'superheated_sodium', gas: 'mekanism:superheated_sodium', multiplier: 2, energy: 4000 }
    ];

    packedGuncottonSodiums.forEach(sodium => {
        packedGuncottonFluids.forEach(fluid => {
            // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
            // event.custom({
            //     type: 'mekanism:reaction',
            //     itemInput: { ingredient: { item: 'createbigcannons:packed_guncotton' } },
            //     fluidInput: { amount: 50, fluid: fluid.fluid },
            //     gasInput: { amount: 25, gas: sodium.gas },
            //     itemOutput: {
            //         item: 'minecraft:gunpowder',
            //         count: 2 * sodium.multiplier * fluid.multiplier
            //     },
            //     duration: 100,
            //     energyRequired: sodium.energy
            // }).id(`kubejs:mekanism/prc/gunpowder_from_packed_guncotton_${sodium.id}_${fluid.id}`);
            event.custom(global.udsdBatchPrcRecipe({
                type: 'mekanism:reaction',
                itemInput: { ingredient: { item: 'createbigcannons:packed_guncotton' } },
                fluidInput: { amount: 50, fluid: fluid.fluid },
                gasInput: { amount: 25, gas: sodium.gas },
                itemOutput: {
                    item: 'minecraft:gunpowder',
                    count: 2 * sodium.multiplier * fluid.multiplier
                },
                duration: 100,
                energyRequired: sodium.energy
            })).id(`kubejs:mekanism/prc/gunpowder_from_packed_guncotton_${sodium.id}_${fluid.id}`);
        });
    });

    // -------------------------------------------------------------------------
    // IE 纤维板制火棉：Create / IE / Mekanism 多机器路线
    // -------------------------------------------------------------------------

    const GUNCOTTON = 'createbigcannons:guncotton';
    const FIBERBOARD = 'immersiveengineering:fiberboard';

    // Create 基础硝化：硝石粉与火药可以互相替代，产量相同。
    [
        { id: 'saltpeter', nitratingAgent: '#forge:dusts/saltpeter' },
        { id: 'gunpowder', nitratingAgent: 'minecraft:gunpowder' }
    ].forEach(recipe => {
        event.recipes.create.mixing(
            GUNCOTTON,
            [
                `2x ${FIBERBOARD}`,
                recipe.nitratingAgent,
                'minecraft:redstone',
                Fluid.of('minecraft:water', 200)
            ]
        ).processingTime(300)
        .id(`kubejs:create/mixing/guncotton_from_fiberboard_${recipe.id}`);
    });

    // IE 灌装机只使用一个固体输入；凝固汽油的液体消耗减半。
    [
        { id: 'diesel', fluidTag: 'forge:diesel', amount: 50 },
        { id: 'gasoline', fluidTag: 'forge:gasoline', amount: 50 },
        { id: 'napalm', fluidTag: 'forge:napalm', amount: 25 }
    ].forEach(recipe => {
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: FIBERBOARD },
            results: [{ item: GUNCOTTON }],
            fluid: { tag: recipe.fluidTag, amount: recipe.amount },
            energy: 12800
        }).id(`kubejs:ie/bottling_machine/guncotton_from_fiberboard_${recipe.id}`);
    });

    // Mekanism 融合机：不需要流体设备，但以明显的固体亏损换取便捷性。
    event.recipes.mekanism.combining(
        GUNCOTTON,
        `2x ${FIBERBOARD}`,
        '3x minecraft:gunpowder'
    ).id('kubejs:mekanism/combining/guncotton_from_fiberboard_gunpowder');

    event.recipes.mekanism.combining(
        GUNCOTTON,
        `2x ${FIBERBOARD}`,
        '3x #forge:dusts/saltpeter'
    ).id('kubejs:mekanism/combining/guncotton_from_fiberboard_saltpeter');

    const guncottonFuels = [
        { id: 'diesel', fluid: 'immersivepetroleum:diesel', lowCount: 3, highCount: 6 },
        { id: 'gasoline', fluid: 'immersivepetroleum:gasoline', lowCount: 3, highCount: 6 },
        { id: 'napalm', fluid: 'immersivepetroleum:napalm', lowCount: 6, highCount: 12 }
    ];

    // Mekanism PRC：氯化氢小批次路线。
    guncottonFuels.forEach(recipe => {
        // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { amount: 4, ingredient: { item: FIBERBOARD } },
        //     fluidInput: { amount: 50, fluid: recipe.fluid },
        //     gasInput: { amount: 25, gas: 'mekanism:hydrogen_chloride' },
        //     itemOutput: { item: GUNCOTTON, count: recipe.lowCount },
        //     duration: 100,
        //     energyRequired: 2000
        // }).id(`kubejs:mekanism/prc/guncotton_hydrogen_chloride_${recipe.id}`);
        event.custom(global.udsdBatchPrcRecipe({
            type: 'mekanism:reaction',
            itemInput: { amount: 4, ingredient: { item: FIBERBOARD } },
            fluidInput: { amount: 50, fluid: recipe.fluid },
            gasInput: { amount: 25, gas: 'mekanism:hydrogen_chloride' },
            itemOutput: { item: GUNCOTTON, count: recipe.lowCount },
            duration: 100,
            energyRequired: 2000
        })).id(`kubejs:mekanism/prc/guncotton_hydrogen_chloride_${recipe.id}`);
    });

    // Mekanism PRC：硫酸大批次路线；单位燃油与纤维板不变，气体效率翻倍。
    guncottonFuels.forEach(recipe => {
        // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { amount: 8, ingredient: { item: FIBERBOARD } },
        //     fluidInput: { amount: 100, fluid: recipe.fluid },
        //     gasInput: { amount: 25, gas: 'mekanism:sulfuric_acid' },
        //     itemOutput: { item: GUNCOTTON, count: recipe.highCount },
        //     duration: 100,
        //     energyRequired: 4000
        // }).id(`kubejs:mekanism/prc/guncotton_sulfuric_acid_${recipe.id}`);
        event.custom(global.udsdBatchPrcRecipe({
            type: 'mekanism:reaction',
            itemInput: { amount: 8, ingredient: { item: FIBERBOARD } },
            fluidInput: { amount: 100, fluid: recipe.fluid },
            gasInput: { amount: 25, gas: 'mekanism:sulfuric_acid' },
            itemOutput: { item: GUNCOTTON, count: recipe.highCount },
            duration: 100,
            energyRequired: 4000
        })).id(`kubejs:mekanism/prc/guncotton_sulfuric_acid_${recipe.id}`);
    });

    // Create 对应的氯化氢双流体路线，无需加热。
    guncottonFuels.forEach(recipe => {
        event.recipes.create.mixing(
            Item.of(GUNCOTTON, recipe.lowCount),
            [
                `4x ${FIBERBOARD}`,
                Fluid.of(recipe.fluid, 50),
                Fluid.of('mekanism:hydrogen_chloride', 25)
            ]
        ).processingTime(100)
        .id(`kubejs:create/mixing/guncotton_hydrogen_chloride_${recipe.id}`);
    });

    // Create 对应的硫酸双流体路线；蓝冰用于低温稳定，无需加热。
    guncottonFuels.forEach(recipe => {
        event.recipes.create.mixing(
            Item.of(GUNCOTTON, recipe.highCount),
            [
                `8x ${FIBERBOARD}`,
                'minecraft:blue_ice',
                Fluid.of(recipe.fluid, 100),
                Fluid.of('mekanism:sulfuric_acid', 25)
            ]
        ).processingTime(100)
        .id(`kubejs:create/mixing/guncotton_sulfuric_acid_${recipe.id}`);
    });
});
