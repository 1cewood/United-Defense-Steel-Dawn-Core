// 怪物掉落护甲回收。
//
// Majrusz's Progressive Difficulty 已为四件破布护甲提供
// #majruszsdifficulty:tattered_armor；原版没有按材质划分的整套护甲标签，
// 因此钻石甲和皮革甲使用本包自己的精确标签，避免误收其他护甲。

ServerEvents.tags('item', event => {
    event.add('kubejs:recyclable_diamond_armor', [
        'minecraft:diamond_helmet',
        'minecraft:diamond_chestplate',
        'minecraft:diamond_leggings',
        'minecraft:diamond_boots'
    ]);

    event.add('kubejs:recyclable_leather_armor', [
        'minecraft:leather_helmet',
        'minecraft:leather_chestplate',
        'minecraft:leather_leggings',
        'minecraft:leather_boots'
    ]);
});

ServerEvents.recipes(event => {
    // 不按部位或剩余耐久折算：每件不需要的掉落护甲统一回收 1 份材料。
    event.recipes.create.crushing(
        'immersiveengineering:ersatz_leather',
        '#kubejs:recyclable_leather_armor'
    ).id('kubejs:create/crushing/recycle_leather_armor');

    event.recipes.create.crushing(
        'mekanism:dust_diamond',
        '#kubejs:recyclable_diamond_armor'
    ).id('kubejs:create/crushing/recycle_diamond_armor');

    event.recipes.create.crushing(
        'majruszsdifficulty:cloth',
        '#majruszsdifficulty:tattered_armor'
    ).id('kubejs:create/crushing/recycle_tattered_armor');
});
