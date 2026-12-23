// Steel-processing balance across IE, Mekanism and Create.

ServerEvents.recipes(event => {
    // Advanced PRC chain: 8 iron -> 8 cast iron -> 8 steel.
    // CTD coal-fluid mixing yields 32 mB per coal, so four coal = 128 mB.
    // Explicit eight-ingot batches; do not apply the generic PRC multiplier.
    // At the current 2.5 J/FE conversion, a normal 200 J/t, 200-tick Mekanism
    // operation costs 16000 FE. The complete two-step chain costs four times
    // that per final steel (64000 FE): 512000 FE per eight-steel batch.
    // Split evenly, each step uses 256000 FE = 3200 J/t total. PRC already
    // contributes 5 J/t base usage, so energyRequired supplies the other 3195.
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { amount: 8, ingredient: { tag: 'forge:ingots/iron' } },
        fluidInput: { amount: 128, fluid: 'create_tank_defenses:coal_fluid' },
        // Hydrogen provides the reducing/protective atmosphere. Half is lost
        // during carburizing, so the returned gas cannot sustain a closed loop.
        gasInput: { amount: 80, gas: 'mekanism:hydrogen' },
        itemOutput: { item: 'createbigcannons:cast_iron_ingot', count: 8 },
        gasOutput: { amount: 40, gas: 'mekanism:hydrogen' },
        duration: 200,
        energyRequired: 3195
    }).id('kubejs:cast_iron/mekanism/reaction_advanced_carburizing');

    event.custom({
        type: 'mekanism:reaction',
        itemInput: { amount: 8, ingredient: { tag: 'createbigcannons:ingot_cast_iron' } },
        fluidInput: { amount: 128, fluid: 'create_tank_defenses:coal_fluid' },
        gasInput: { amount: 80, gas: 'mekanism:oxygen' },
        itemOutput: { item: 'mekanism:ingot_steel', count: 8 },
        duration: 200,
        energyRequired: 3195
    }).id('kubejs:steel/mekanism/reaction_advanced_refining');

    // IE upgrade route: batch-convert one iron block into one steel block.
    // Keep the 9:9 material ratio and 10-second batch time. Energy follows the
    // rule that every two steel ingots cost one native steel recipe (204800 IF),
    // so nine steel cost 4.5x = 921600 IF.
    // One piece of coke is consumed and the batch produces nine slag.
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'immersiveengineering:storage_steel' }
        ],
        input: { tag: 'forge:storage_blocks/iron' },
        additives: [
            {
                base_ingredient: { tag: 'forge:coal_coke' },
                count: 1
            }
        ],
        slag: { item: 'immersiveengineering:slag', count: 9 },
        time: 200,
        energy: 921600
    }).id('kubejs:steel/ie_arc_furnace/iron_block_with_coke_block');

    // Block-scale alloy batches follow IE's standard material ratios. The
    // activation dust deliberately occupies the arc furnace's main input slot;
    // redstone is the default, while glowstone is reserved for recipes that
    // would otherwise use the same material tags and differ only by counts.
    const addBulkAlloyRecipe = (id, result, additives, slagCount, activationDustTag) => {
        const mainDustTag = activationDustTag || 'forge:dusts/redstone';
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [result],
            input: { tag: mainDustTag },
            additives: additives,
            slag: { item: 'immersiveengineering:slag', count: slagCount },
            time: 200,
            energy: 204800
        }).id(`kubejs:alloys/ie_arc_furnace/${id}_block_batch`);
    };

    // 1 copper block + 1 zinc block -> 2 Create brass blocks + 18 slag.
    addBulkAlloyRecipe('brass',
        { item: 'create:brass_block', count: 2 },
        [
            { base_ingredient: { tag: 'forge:storage_blocks/copper' }, count: 1 },
            { base_ingredient: { tag: 'forge:storage_blocks/zinc' }, count: 1 }
        ],
        18
    );

    // IE standard: 1 gold + 1 silver -> 2 IE electrum blocks.
    addBulkAlloyRecipe('electrum',
        { item: 'immersiveengineering:storage_electrum', count: 2 },
        [
            { base_ingredient: { tag: 'forge:storage_blocks/gold' }, count: 1 },
            { base_ingredient: { tag: 'forge:storage_blocks/silver' }, count: 1 }
        ],
        18
    );

    // 1 nickel block + 1 copper block -> 2 IE constantan blocks + 18 slag.
    addBulkAlloyRecipe('constantan',
        { item: 'immersiveengineering:storage_constantan', count: 2 },
        [
            { base_ingredient: { tag: 'forge:storage_blocks/nickel' }, count: 1 },
            { base_ingredient: { tag: 'forge:storage_blocks/copper' }, count: 1 }
        ],
        18
    );

    // Cemented-carbide yield depends on carbon quality. Keep four separate
    // recipes instead of flattening the sources into one interchangeable tag.
    const addCementedCarbideRecipe = (id, carbonTag, outputCount) => {
        addBulkAlloyRecipe(`cemented_carbide_${id}`,
            { item: 'superbwarfare:cemented_carbide_block', count: outputCount },
            [
                { base_ingredient: { tag: 'forge:storage_blocks/tungsten' }, count: 7 },
                { base_ingredient: { tag: 'forge:storage_blocks/iron' }, count: 1 },
                { base_ingredient: { tag: carbonTag }, count: 1 }
            ],
            9
        );
    };

    addCementedCarbideRecipe('coal', 'forge:storage_blocks/coal', 6);
    addCementedCarbideRecipe('charcoal', 'forge:storage_blocks/charcoal', 6);
    addCementedCarbideRecipe('coal_coke', 'forge:storage_blocks/coal_coke', 8);
    addCementedCarbideRecipe('petcoke', 'forge:storage_blocks/petcoke', 9);

    // 3 copper blocks + 1 tin block -> 4 Mekanism bronze blocks + 36 slag.
    addBulkAlloyRecipe('bronze',
        { item: 'mekanism:block_bronze', count: 4 },
        [
            { base_ingredient: { tag: 'forge:storage_blocks/copper' }, count: 3 },
            { base_ingredient: { tag: 'forge:storage_blocks/tin' }, count: 1 }
        ],
        36
    );

    // Replace Mekanism's direct enriched-iron -> steel-dust recipe with a
    // deliberately longer two-stage carburizing chain. Each custom stage now
    // consumes 90 carbon infusion units; together with the native 10-carbon
    // iron -> enriched-iron step, the complete route consumes 190 carbon.
    event.remove({ id: 'mekanism:processing/steel/enriched_iron_to_dust' });

    event.custom({
        type: 'mekanism:metallurgic_infusing',
        itemInput: { ingredient: { item: 'mekanism:enriched_iron' } },
        chemicalInput: { amount: 90, infuse_type: 'mekanism:carbon' },
        output: { item: 'kubejs:dense_carburized_iron_mixture' }
    }).id('kubejs:steel/mekanism/enriched_iron_to_dense_carburized_mixture');

    event.custom({
        type: 'mekanism:metallurgic_infusing',
        itemInput: { ingredient: { item: 'kubejs:dense_carburized_iron_mixture' } },
        chemicalInput: { amount: 90, infuse_type: 'mekanism:carbon' },
        output: { item: 'mekanism:dust_steel' }
    }).id('kubejs:steel/mekanism/dense_carburized_mixture_to_steel');

    // Create alternative: heated basin pressing yields three guaranteed steel
    // nuggets plus another six at 50%, for an expected total of six nuggets.
    // The carbon-rich pressing step also leaves one CTD slag scrap.
    event.recipes.create.compacting(
        [
            Item.of('immersiveengineering:nugget_steel', 3),
            Item.of('immersiveengineering:nugget_steel', 6).withChance(0.5),
            'create_tank_defenses:slag_scraps'
        ],
        'kubejs:dense_carburized_iron_mixture'
    ).heated().processingTime(200)
        .id('kubejs:steel/create/heated_pressing_dense_carburized_mixture');

    // Emergency recovery: heat treatment burns away the added carbon and
    // returns the material to enriched iron rather than producing steel.
    event.smelting(
        'mekanism:enriched_iron',
        'kubejs:dense_carburized_iron_mixture'
    ).xp(0.1).cookingTime(200)
        .id('kubejs:steel/smelting/dense_carburized_mixture_to_enriched_iron');

    event.blasting(
        'mekanism:enriched_iron',
        'kubejs:dense_carburized_iron_mixture'
    ).xp(0.1).cookingTime(100)
        .id('kubejs:steel/blasting/dense_carburized_mixture_to_enriched_iron');
});
