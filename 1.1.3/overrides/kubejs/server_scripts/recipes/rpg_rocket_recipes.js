// RPG标准火箭与温压火箭：工作台、IE电弧炉、Create序列装配。

ServerEvents.recipes(event => {
    const FUSEE = 'superbwarfare:fusee';
    const IRON_PLATE = '#forge:plates/iron';
    const GRAIN = 'superbwarfare:grain';

    const rockets = [
        {
            id: 'standard',
            output: 'superbwarfare:rpg_rocket_standard',
            plate: '#forge:plates/copper',
            explosive: '#forge:gunpowder',
            transitional: 'kubejs:incomplete_rpg_rocket_standard'
        },
        {
            id: 'tbg',
            output: 'superbwarfare:rpg_rocket_tbg',
            plate: '#forge:plates/constantan',
            explosive: 'superbwarfare:high_energy_explosives',
            transitional: 'kubejs:incomplete_rpg_rocket_tbg'
        }
    ];

    function ingredientJson(ingredient) {
        return ingredient.charAt(0) === '#'
            ? { tag: ingredient.substring(1) }
            : { item: ingredient };
    }

    function arcIngredient(ingredient, count) {
        return {
            base_ingredient: ingredientJson(ingredient),
            count: count
        };
    }

    rockets.forEach(rocket => {
        // 删除 SBW 原配方，以此处的新配方完全替换。
        event.remove({ id: rocket.output });

        // 工作台：0A0 / DCD / BEB。
        event.shaped(rocket.output, [
            ' A ',
            'DCD',
            'BEB'
        ], {
            A: FUSEE,
            B: rocket.explosive,
            C: rocket.plate,
            D: IRON_PLATE,
            E: GRAIN
        }).id(`kubejs:rpg_rockets/crafting/${rocket.id}`);

        // IE电弧炉：1块主板材 + 4铁板 + 4爆炸物 + 3引信 + 3发射药，产出3枚。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [{ item: rocket.output, count: 3 }],
            input: arcIngredient(rocket.plate, 1),
            additives: [
                arcIngredient(FUSEE, 3),
                arcIngredient(IRON_PLATE, 4),
                arcIngredient(rocket.explosive, 4),
                arcIngredient(GRAIN, 3)
            ],
            time: 200,
            energy: 102400
        }).id(`kubejs:rpg_rockets/arc_furnace/${rocket.id}`);

        // Create weighted outcomes: 56.25% two rockets, 37.5% one rocket, 6.25% double failure.
        event.recipes.create.sequenced_assembly([
            Item.of(rocket.output, 2).withChance(0.5625),
            Item.of(rocket.output).withChance(0.375),
            Item.of('createbigcannons:steel_scrap').withChance(0.0625)
        ], rocket.plate, [
            event.recipes.create.deploying(rocket.transitional, [rocket.transitional, FUSEE]),
            event.recipes.create.deploying(rocket.transitional, [rocket.transitional, IRON_PLATE]),
            event.recipes.create.deploying(rocket.transitional, [rocket.transitional, IRON_PLATE]),
            event.recipes.create.deploying(rocket.transitional, [rocket.transitional, rocket.explosive]),
            event.recipes.create.deploying(rocket.transitional, [rocket.transitional, rocket.explosive]),
            event.recipes.create.deploying(rocket.transitional, [rocket.transitional, GRAIN])
        ])
            .transitionalItem(rocket.transitional)
            .loops(1)
            .id(`kubejs:rpg_rockets/create/sequenced_assembly/${rocket.id}`);
    });
});
