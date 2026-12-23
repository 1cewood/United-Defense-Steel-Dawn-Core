// Mekanism PRC synthesis for Create palette stones.
// The local PRC base usage is 5 J/t. energyRequired is additional J/t, so
// 5 / 10 / 25 produce total power draws of 10 / 15 / 30 J/t (2x / 3x / 6x).

ServerEvents.recipes(event => {
    const stones = [
        { key: 'asurine', output: 'create:asurine', core: 'create:crushed_raw_zinc' },
        { key: 'crimsite', output: 'create:crimsite', core: 'create:crushed_raw_iron' },
        { key: 'ochrum', output: 'create:ochrum', core: 'create:crushed_raw_gold' },
        { key: 'veridium', output: 'create:veridium', core: 'create:crushed_raw_copper' },
        { key: 'scoria', output: 'create:scoria', core: 'minecraft:coal' },
        { key: 'scorchia', output: 'create:scorchia', core: 'immersiveengineering:coal_coke' }
    ];

    const routes = [
        {
            key: 'lava_water_vapor',
            fluid: 'minecraft:lava',
            gas: 'mekanism:water_vapor',
            count: 2,
            energyRequired: 5
        },
        {
            key: 'viscous_lava_water_vapor',
            fluid: 'kubejs:viscous_lava',
            gas: 'mekanism:water_vapor',
            count: 3,
            energyRequired: 10
        },
        {
            key: 'lava_steam',
            fluid: 'minecraft:lava',
            gas: 'mekanism:steam',
            count: 3,
            energyRequired: 10
        },
        {
            key: 'viscous_lava_steam',
            fluid: 'kubejs:viscous_lava',
            gas: 'mekanism:steam',
            count: 6,
            energyRequired: 25
        }
    ];

    stones.forEach(stone => {
        routes.forEach(route => {
            event.custom({
                type: 'mekanism:reaction',
                itemInput: {
                    ingredient: { item: stone.core }
                },
                fluidInput: {
                    amount: 250,
                    fluid: route.fluid
                },
                gasInput: {
                    amount: 250,
                    gas: route.gas
                },
                itemOutput: {
                    item: stone.output,
                    count: route.count
                },
                duration: 100,
                energyRequired: route.energyRequired
            }).id(`kubejs:mekanism/prc/palette_stones/${stone.key}_${route.key}`);
        });
    });
});
