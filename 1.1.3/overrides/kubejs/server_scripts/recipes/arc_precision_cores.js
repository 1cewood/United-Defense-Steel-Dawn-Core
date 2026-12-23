// IE 电弧炉精密装配核心：标签与制造配方。

ServerEvents.tags('item', event => {
    event.add('kubejs:arc_precision_cores', [
        'kubejs:arc_catalytic_core',
        'kubejs:arc_biological_core'
    ]);
});

ServerEvents.recipes(event => {
    event.shaped('8x kubejs:arc_catalytic_core', [
        'PTP',
        'PAP',
        'PPP'
    ], {
        P: '#forge:plates/brass',
        T: 'alexscaves:tesla_bulb',
        A: 'create:mechanical_arm'
    }).id('kubejs:shaped/arc_catalytic_core');

    event.shaped('4x kubejs:arc_biological_core', [
        'NNN',
        'NLN',
        'NNN'
    ], {
        N: 'spore:nerves',
        L: 'spore:living_core'
    }).id('kubejs:shaped/arc_biological_core');
});
