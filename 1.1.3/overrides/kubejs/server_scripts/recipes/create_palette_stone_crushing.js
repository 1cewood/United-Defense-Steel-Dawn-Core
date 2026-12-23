// Create palette stones: crushing products and four-tier synthetic stone routes.

ServerEvents.recipes(event => {
    // Replace Create's original 80% + 80% Veridium crushing result.
    event.remove({ id: 'create:crushing/veridium' });
    event.recipes.create.crushing(
        [
            Item.of('create:crushed_raw_copper').withChance(0.50),
            Item.of('create:copper_nugget').withChance(0.50)
        ],
        'create:veridium'
    ).processingTime(250)
        .id('kubejs:create/crushing/veridium_rebalanced');

    event.recipes.create.crushing(
        [Item.of('superbwarfare:coal_powder').withChance(0.10)],
        'create:scoria'
    ).processingTime(250)
        .id('kubejs:create/crushing/scoria_to_coal_powder');

    event.recipes.create.crushing(
        [Item.of('immersiveengineering:dust_coke').withChance(0.01)],
        'create:scorchia'
    ).processingTime(250)
        .id('kubejs:create/crushing/scorchia_to_coke_dust');

    const stones = [
        { key: 'asurine', output: 'create:asurine', core: 'create:crushed_raw_zinc' },
        { key: 'crimsite', output: 'create:crimsite', core: 'create:crushed_raw_iron' },
        { key: 'ochrum', output: 'create:ochrum', core: 'create:crushed_raw_gold' },
        { key: 'veridium', output: 'create:veridium', core: 'create:crushed_raw_copper' },
        { key: 'scoria', output: 'create:scoria', core: 'minecraft:coal' },
        { key: 'scorchia', output: 'create:scorchia', core: 'immersiveengineering:coal_coke' }
    ];

    stones.forEach(stone => {
        // Basic route: lava, no basin heat.
        event.recipes.create.compacting(
            Item.of(stone.output, 2),
            [
                '3x minecraft:flint',
                '3x minecraft:clay_ball',
                stone.core,
                Fluid.of('minecraft:lava', 25)
            ]
        ).id(`kubejs:create/compacting/${stone.key}_from_lava`);

        // Concentrated volcanic route: viscous lava, no basin heat.
        event.recipes.create.compacting(
            [
                Item.of(stone.output, 2),
                Item.of(stone.output, 2).withChance(0.50)
            ],
            [
                '6x minecraft:flint',
                '6x minecraft:clay_ball',
                stone.core,
                Fluid.of('kubejs:viscous_lava', 25)
            ]
        ).id(`kubejs:create/compacting/${stone.key}_from_viscous_lava`);

        // Hydrothermal route: ordinary lava plus IT hot water, heated mixing.
        event.recipes.create.mixing(
            [
                Item.of(stone.output, 2),
                Item.of(stone.output, 2).withChance(0.50)
            ],
            [
                '6x minecraft:flint',
                '6x minecraft:clay_ball',
                stone.core,
                Fluid.of('minecraft:lava', 25),
                Fluid.of('immersivetechnology:hot_water', 50)
            ]
        ).heated()
            .id(`kubejs:create/mixing/${stone.key}_from_lava_and_hot_water`);

        // Combined route: viscous lava plus IT hot water, heated mixing.
        event.recipes.create.mixing(
            [
                Item.of(stone.output, 3),
                Item.of(stone.output, 6).withChance(0.50)
            ],
            [
                '9x minecraft:flint',
                '9x minecraft:clay_ball',
                stone.core,
                Fluid.of('kubejs:viscous_lava', 25),
                Fluid.of('immersivetechnology:hot_water', 50)
            ]
        ).heated()
            .id(`kubejs:create/mixing/${stone.key}_from_viscous_lava_and_hot_water`);
    });
});
