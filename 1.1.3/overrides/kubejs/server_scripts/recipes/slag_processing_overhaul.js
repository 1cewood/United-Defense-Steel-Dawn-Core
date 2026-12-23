// Unified CTD/IE slag production, conversion and saltpeter recovery.

const UDSD_SLAG_METAL_PLATES = 'kubejs:slag_feedstock_metal_plates';
const UDSD_ALEX_ACID = 'kubejs:slag_leaching/alex_acid';
const UDSD_CTD_SLAG = 'create_tank_defenses:slag_scraps';
const UDSD_IE_SLAG = 'immersiveengineering:slag';
const UDSD_SALTPETER = 'immersiveengineering:dust_saltpeter';

ServerEvents.tags('item', event => {
    [
        'forge:plates/aluminum',
        'forge:plates/aluminium',
        'forge:plates/alpha_titanium',
        'forge:plates/brass',
        'forge:plates/constantan',
        'forge:plates/copper',
        'forge:plates/electrum',
        'forge:plates/gold',
        'forge:plates/iron',
        'forge:plates/lead',
        'forge:plates/nickel',
        'forge:plates/plastanium',
        'forge:plates/silver',
        'forge:plates/steel',
        'forge:plates/titanium',
        'forge:plates/uranium',
        'forge:plates/zinc'
    ].forEach(tag => event.add(UDSD_SLAG_METAL_PLATES, `#${tag}`));
});

ServerEvents.tags('fluid', event => {
    event.add(UDSD_ALEX_ACID, 'alexscaves:acid');
});

ServerEvents.recipes(event => {
    // ---------------------------------------------------------------------
    // Existing Create metallurgy: keep each recipe's material balance and
    // append slag only to hot reduction/alloying, never to pressing/casting.
    // ---------------------------------------------------------------------
    [
        'createbigcannons:mixing/alloy_steel',
        'createbigcannons:compacting/iron_to_cast_iron_ingot',
        'createbigcannons:compacting/iron_to_cast_iron_block',
        'createbigcannons:mixing/alloy_nethersteel_cast_iron',
        'createbigcannons:mixing/alloy_nethersteel_steel',
        'create_tank_defenses:plastanium_mixing',
        'create:mixing/brass_ingot',
        'createaddition:mixing/electrum',
        'createaddition:compat/immersiveengineering/constantan',
        'createbigcannons:mixing/alloy_bronze_brass',
        'createbigcannons:mixing/alloy_bronze_tin',
        'createbigcannons:mixing/alloy_bronze_tinless'
    ].forEach(id => event.remove({ id: id }));

    // Cast iron costs two iron ingots per ingot across all three routes.
    // Only Create compacting supports the additional slag output here.
    event.recipes.create.compacting(
        ['createbigcannons:cast_iron_ingot', UDSD_CTD_SLAG],
        ['2x #forge:ingots/iron', '#minecraft:coals']
    ).heated().id('kubejs:slag_byproducts/createbigcannons/iron_to_cast_iron');

    event.custom({
        type: 'mekanism:combining',
        mainInput: { ingredient: { tag: 'forge:ingots/iron' }, amount: 2 },
        extraInput: { ingredient: { tag: 'minecraft:coals' } },
        output: { item: 'createbigcannons:cast_iron_ingot', count: 1 }
    }).id('kubejs:cast_iron/mekanism/combining');

    // Early IE alloy kiln: the fuel slot supplies heat separately.
    event.custom({
        type: 'immersiveengineering:alloy',
        input0: { base_ingredient: { tag: 'forge:ingots/iron' }, count: 2 },
        input1: { tag: 'minecraft:coals' },
        result: { item: 'createbigcannons:cast_iron_ingot', count: 1 },
        time: 200
    }).id('kubejs:cast_iron/ie/alloy_kiln');

    event.recipes.create.mixing(
        ['8x createbigcannons:nethersteel_ingot', UDSD_CTD_SLAG],
        ['minecraft:netherite_scrap', '8x #createbigcannons:ingot_cast_iron']
    ).superheated().id('kubejs:slag_byproducts/createbigcannons/nethersteel_from_cast_iron');

    event.recipes.create.mixing(
        ['8x createbigcannons:nethersteel_ingot', UDSD_CTD_SLAG],
        ['minecraft:netherite_scrap', '4x #forge:ingots/steel']
    ).superheated().id('kubejs:slag_byproducts/createbigcannons/nethersteel_from_steel');

    event.recipes.create.mixing(
        ['create_tank_defenses:plastanium_ingot', Item.of(UDSD_CTD_SLAG).withChance(0.5)],
        ['create_tank_defenses:titanium_ingot', Fluid.of('create_tank_defenses:coal_fluid', 100)]
    ).heated().id('kubejs:slag_byproducts/create_tank_defenses/plastanium');

    const cleanAlloys = [
        {
            id: 'brass',
            output: '2x create:brass_ingot',
            input: ['#forge:ingots/copper', '#forge:ingots/zinc']
        },
        {
            id: 'electrum',
            output: '2x createaddition:electrum_ingot',
            input: ['#forge:ingots/gold', '#forge:ingots/silver']
        },
        {
            id: 'constantan',
            output: '2x immersiveengineering:ingot_constantan',
            input: ['#forge:ingots/nickel', '#forge:ingots/copper']
        },
        {
            id: 'bronze_from_brass',
            output: '2x createbigcannons:bronze_ingot',
            input: ['2x #forge:ingots/brass', 'create:cinder_flour']
        },
        {
            id: 'bronze_from_tin',
            output: '2x createbigcannons:bronze_ingot',
            input: ['#forge:ingots/copper', '#forge:ingots/tin']
        },
        {
            id: 'bronze_tinless',
            output: '2x createbigcannons:bronze_ingot',
            input: ['#forge:ingots/copper', '#forge:ingots/zinc', 'create:cinder_flour']
        }
    ];

    cleanAlloys.forEach(recipe => {
        event.recipes.create.mixing(
            [recipe.output, Item.of(UDSD_CTD_SLAG).withChance(0.25)],
            recipe.input
        ).heated().id(`kubejs:slag_byproducts/clean_alloys/${recipe.id}`);
    });

    // ---------------------------------------------------------------------
    // CTD slag has only the requested basic 1:1 furnace conversions.
    // ---------------------------------------------------------------------
    event.smelting(UDSD_IE_SLAG, UDSD_CTD_SLAG)
        .xp(0.1).cookingTime(200)
        .id('kubejs:slag_conversion/smelting_ctd_to_ie');
    event.blasting(UDSD_IE_SLAG, UDSD_CTD_SLAG)
        .xp(0.1).cookingTime(100)
        .id('kubejs:slag_conversion/blasting_ctd_to_ie');

    // ---------------------------------------------------------------------
    // Metal plate + packed mud production. Compacting is the basic heated
    // Create route; fuel-assisted mixing recovers all three dirt blocks and
    // has an independent 50% roll for one extra slag.
    // ---------------------------------------------------------------------
    event.recipes.create.compacting(
        ['3x immersiveengineering:slag', 'minecraft:dirt'],
        [`#${UDSD_SLAG_METAL_PLATES}`, '3x minecraft:packed_mud']
    ).heated().processingTime(100)
        .id('kubejs:slag_production/create/heated_compacting');

    [
        { id: 'biodiesel', fluidTag: 'forge:biodiesel' },
        { id: 'diesel', fluidTag: 'forge:diesel' }
    ].forEach(fuel => {
        event.custom({
            type: 'create:mixing',
            ingredients: [
                { tag: UDSD_SLAG_METAL_PLATES },
                // Create processing recipes represent repeated solid inputs as
                // repeated ingredients rather than a counted Ingredient.
                { item: 'minecraft:packed_mud' },
                { item: 'minecraft:packed_mud' },
                { item: 'minecraft:packed_mud' },
                { amount: 10, fluidTag: fuel.fluidTag }
            ],
            results: [
                { item: UDSD_IE_SLAG, count: 3 },
                { item: 'minecraft:dirt', count: 3 },
                { item: UDSD_IE_SLAG, chance: 0.5 }
            ],
            heatRequirement: 'heated',
            processingTime: 100
        }).id(`kubejs:slag_production/create/fuel_assisted_${fuel.id}`);
    });

    const arcRecipe = (id, input, additives, dirtCount, slagCount, time, energy) => {
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [{ item: 'minecraft:dirt', count: dirtCount }],
            input: input,
            additives: additives,
            slag: { item: UDSD_IE_SLAG, count: slagCount },
            time: time,
            energy: energy
        }).id(id);
    };

    arcRecipe(
        'kubejs:slag_production/ie_arc_furnace/single',
        { tag: UDSD_SLAG_METAL_PLATES },
        [{ base_ingredient: { item: 'minecraft:packed_mud' }, count: 3 }],
        3, 3, 100, 25600
    );

    // Redstone occupies the main slot so the 9 plates and 27 packed mud can
    // be consumed as two additive stacks. The batch costs 3x time and energy.
    arcRecipe(
        'kubejs:slag_production/ie_arc_furnace/ninefold',
        { item: 'minecraft:redstone' },
        [
            { base_ingredient: { tag: UDSD_SLAG_METAL_PLATES }, count: 9 },
            { base_ingredient: { item: 'minecraft:packed_mud' }, count: 27 }
        ],
        27, 27, 300, 76800
    );

    // The Combiner has one item output, so it trades all dirt recovery for
    // one extra slag per batch.
    event.recipes.mekanism.combining(
        '4x immersiveengineering:slag',
        '3x minecraft:packed_mud',
        `#${UDSD_SLAG_METAL_PLATES}`
    ).id('kubejs:slag_production/mekanism/combining');

    // ---------------------------------------------------------------------
    // Saltpeter recovery: every route consumes exactly eight IE slag.
    // ---------------------------------------------------------------------
    event.recipes.create.mixing(
        UDSD_SALTPETER,
        ['8x immersiveengineering:slag', Fluid.of('alexscaves:acid', 50)]
    ).heated().processingTime(100)
        .id('kubejs:slag_leaching/create/alex_acid');

    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: {
            base_ingredient: { item: UDSD_IE_SLAG },
            count: 8
        },
        results: [{ item: UDSD_SALTPETER }],
        fluid: { tag: UDSD_ALEX_ACID, amount: 25 },
        energy: 6400
    }).id('kubejs:slag_leaching/ie_bottling/alex_acid');

    // Native Mekanism chemistry is 1 SO3 + 1 water vapor -> 1 sulfuric acid.
    // This route preserves that exact 50:50 yield while extracting nitrate.
    // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: {
    //         amount: 8,
    //         ingredient: { item: UDSD_IE_SLAG }
    //     },
    //     fluidInput: { amount: 50, fluid: 'minecraft:water' },
    //     gasInput: { amount: 50, gas: 'mekanism:sulfur_trioxide' },
    //     itemOutput: { item: UDSD_SALTPETER },
    //     gasOutput: { amount: 50, gas: 'mekanism:sulfuric_acid' },
    //     duration: 100,
    //     energyRequired: 10000
    // }).id('kubejs:slag_leaching/mekanism/sulfur_trioxide');
    event.custom({
        type: 'mekanism:reaction',
        itemInput: {
            amount: 8,
            ingredient: { item: UDSD_IE_SLAG }
        },
        fluidInput: { amount: 50, fluid: 'minecraft:water' },
        gasInput: { amount: 50, gas: 'mekanism:sulfur_trioxide' },
        itemOutput: { item: UDSD_SALTPETER },
        gasOutput: { amount: 50, gas: 'mekanism:sulfuric_acid' },
        duration: 100,
        energyRequired: 10000
    }).id('kubejs:slag_leaching/mekanism/sulfur_trioxide');
});
