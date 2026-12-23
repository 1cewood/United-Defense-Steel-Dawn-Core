// High-throughput brine alternatives for Create, IE and Mekanism.
ServerEvents.recipes(event => {
    // Create: normal water route keeps the native 15 mB brine per salt ratio.
    // No distilled water is recovered from this process.
    event.recipes.create.mixing(
        Fluid.of('mekanism:brine', 30),
        [
            '2x #forge:dusts/salt',
            Fluid.of('minecraft:water', 300)
        ]
    ).heated().processingTime(100)
        .id('kubejs:brine/create/heated_salt_solution');

    // IE: distilled water doubles salt efficiency to 30 mB brine per salt.
    // The exact distilled-water tag keeps this distinct from IT's native
    // water + salt -> salt slurry Mixer recipe.
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { tag: 'forge:dusts/salt' },
                count: 2
            }
        ],
        fluid: {
            tag: 'immersivetechnology:distilled_water',
            amount: 300
        },
        result: {
            fluid: 'mekanism:brine',
            amount: 60
        },
        energy: 3200
    }).id('kubejs:brine/ie_mixer/distilled_water_salt_solution');

    // Mekanism standard-ratio route: water vapor is supplied directly to the
    // Chemical Dissolution Chamber. Native rotary processing can condense the
    // resulting brine gas 1:1 into liquid brine.
    event.custom({
        type: 'mekanism:dissolution',
        itemInput: {
            amount: 2,
            ingredient: { tag: 'forge:dusts/salt' }
        },
        gasInput: {
            amount: 300,
            gas: 'mekanism:water_vapor'
        },
        output: {
            amount: 30,
            chemicalType: 'gas',
            gas: 'mekanism:brine'
        }
    }).id('kubejs:brine/mekanism/water_vapor_salt_dissolution');
});
