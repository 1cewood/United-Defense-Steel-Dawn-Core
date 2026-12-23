// Vinery 八种葡萄的 IE 园艺玻璃罩兼容。

ServerEvents.recipes(event => {
    const grapes = [
        {
            id: 'red_grape',
            seed: 'vinery:red_grape_seeds',
            crop: 'vinery:red_grape_bush',
            fruit: 'vinery:red_grape'
        },
        {
            id: 'white_grape',
            seed: 'vinery:white_grape_seeds',
            crop: 'vinery:white_grape_bush',
            fruit: 'vinery:white_grape'
        },
        {
            id: 'jungle_grape_red',
            seed: 'vinery:jungle_grape_seeds_red',
            crop: 'vinery:jungle_grape_bush_red',
            fruit: 'vinery:jungle_grapes_red'
        },
        {
            id: 'jungle_grape_white',
            seed: 'vinery:jungle_grape_seeds_white',
            crop: 'vinery:jungle_grape_bush_white',
            fruit: 'vinery:jungle_grapes_white'
        },
        {
            id: 'savanna_grape_red',
            seed: 'vinery:savanna_grape_seeds_red',
            crop: 'vinery:savanna_grape_bush_red',
            fruit: 'vinery:savanna_grapes_red'
        },
        {
            id: 'savanna_grape_white',
            seed: 'vinery:savanna_grape_seeds_white',
            crop: 'vinery:savanna_grape_bush_white',
            fruit: 'vinery:savanna_grapes_white'
        },
        {
            id: 'taiga_grape_red',
            seed: 'vinery:taiga_grape_seeds_red',
            crop: 'vinery:taiga_grape_bush_red',
            fruit: 'vinery:taiga_grapes_red'
        },
        {
            id: 'taiga_grape_white',
            seed: 'vinery:taiga_grape_seeds_white',
            crop: 'vinery:taiga_grape_bush_white',
            fruit: 'vinery:taiga_grapes_white'
        }
    ];

    grapes.forEach(grape => {
        event.custom({
            type: 'immersiveengineering:cloche',
            input: { item: grape.seed },
            render: {
                type: 'crop',
                block: grape.crop
            },
            results: [
                { item: grape.fruit, count: 2 }
            ],
            soil: { item: 'minecraft:dirt' },
            time: 640
        }).id(`kubejs:vinery/cloche/${grape.id}`);
    });
});
