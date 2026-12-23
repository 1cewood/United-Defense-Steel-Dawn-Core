ServerEvents.recipes(event => {
    // 手工路线：胆汁桶作为流体容器会按原版容器规则返还空桶。
    event.shaped('4x kubejs:bait_bile_concoction', [
        'TST',
        'SBS',
        'TST'
    ], {
        T: 'spore:tumor',
        S: 'spore:syringe',
        B: 'spore:bucket_of_bile'
    }).id('kubejs:shaped/bait_bile_concoction');

    // 机械动力路线：直接抽取 1000 mB 胆汁，不产生空桶。
    event.recipes.create.mixing(
        '4x kubejs:bait_bile_concoction',
        [
            '4x spore:tumor',
            '4x spore:syringe',
            Fluid.of('spore:bile', 1000)
        ]
    ).id('kubejs:mixing/bait_bile_concoction');
});
