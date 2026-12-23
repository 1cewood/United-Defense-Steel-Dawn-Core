// priority: 0
// 文件名: server_scripts/recipes/transmutation_recipes.js
// 功能: 嬗变粉尘、Radiant Essence / Pure Darkness / Occult Gem 替代路线，以及琥珀工艺重做

ServerEvents.recipes(event => {
    // =========================================================
    // 1. 嬗变粉尘
    // =========================================================
    // 4 Fluix Pearl + 1 Antimatter Pellet + 3 Plutonium Pellet + 1 Radiant Essence -> 64 嬗变粉尘
    event.shaped('64x kubejs:transmutation_dust', [
        'FAF',
        'PRP',
        'FPF'
    ], {
        F: 'ae2:fluix_pearl',
        A: 'mekanism:pellet_antimatter',
        P: 'mekanism:pellet_plutonium',
        R: 'alexscaves:radiant_essence'
    }).id('kubejs:transmutation/transmutation_dust_antimatter');

    // 反物质可由 Pure Darkness 替代，但产量降低为 16。
    event.shaped('16x kubejs:transmutation_dust', [
        'FPF',
        'PRP',
        'FPF'
    ], {
        F: 'ae2:fluix_pearl',
        P: 'alexscaves:pure_darkness',
        R: 'alexscaves:radiant_essence'
    }).id('kubejs:transmutation/transmutation_dust_pure_darkness');

    // =========================================================
    // 2. Radiant Essence 替代获取
    // =========================================================
    // 每条配方固定要求 8 种不同的原版染料：3 种基础色 + 5 种复合色。
    // 不使用 #forge:dyes 聚合输入，避免同色染料重复绕过设计。
    // 每套组合都分别支持 SophisticatedCore XP 与 Create Enchantment Industry Experience。
    const radiantXpFluids = [
        ['sophisticatedcore_xp', 'sophisticatedcore:xp_still'],
        ['cei_experience', 'create_enchantment_industry:experience']
    ];

    const radiantDyeSets = [
        {
            id: 'black_yellow_brown',
            dyes: [
                'minecraft:black_dye', 'minecraft:yellow_dye', 'minecraft:brown_dye',
                'minecraft:light_blue_dye', 'minecraft:lime_dye', 'minecraft:cyan_dye',
                'minecraft:purple_dye', 'minecraft:pink_dye'
            ]
        },
        {
            id: 'red_yellow_brown',
            dyes: [
                'minecraft:red_dye', 'minecraft:yellow_dye', 'minecraft:brown_dye',
                'minecraft:light_blue_dye', 'minecraft:lime_dye', 'minecraft:cyan_dye',
                'minecraft:gray_dye', 'minecraft:light_gray_dye'
            ]
        },
        {
            id: 'blue_green_brown',
            dyes: [
                'minecraft:blue_dye', 'minecraft:green_dye', 'minecraft:brown_dye',
                'minecraft:orange_dye', 'minecraft:pink_dye', 'minecraft:gray_dye',
                'minecraft:light_gray_dye', 'minecraft:magenta_dye'
            ]
        },
        {
            id: 'blue_yellow_brown',
            dyes: [
                'minecraft:blue_dye', 'minecraft:yellow_dye', 'minecraft:brown_dye',
                'minecraft:pink_dye', 'minecraft:gray_dye', 'minecraft:light_gray_dye',
                'minecraft:lime_dye', 'minecraft:magenta_dye'
            ]
        },
        {
            id: 'white_black_brown',
            dyes: [
                'minecraft:white_dye', 'minecraft:black_dye', 'minecraft:brown_dye',
                'minecraft:orange_dye', 'minecraft:purple_dye', 'minecraft:cyan_dye',
                'minecraft:magenta_dye', 'minecraft:pink_dye'
            ]
        }
    ];

    radiantDyeSets.forEach(set => {
        radiantXpFluids.forEach(entry => {
            event.recipes.create.mixing(
                [
                    Item.of('alexscaves:radiant_essence').withChance(0.05),
                    Item.of('create_enchantment_industry:hyper_experience_bottle').withChance(0.95)
                ],
                set.dyes.concat([
                    'create_enchantment_industry:hyper_experience_bottle',
                    Fluid.of(entry[1], 500)
                ])
            ).superheated().id(`kubejs:transmutation/radiant_essence_${set.id}_${entry[0]}`);
        });
    });

    // =========================================================
    // 3. Pure Darkness 替代获取
    // =========================================================
    // 125 mB 墨水 + Occult Gem -> 0.1% Pure Darkness；Occult Gem 必定返还；固定产生 125 mB 污水。
    event.recipes.create.mixing(
        [
            Item.of('alexscaves:pure_darkness').withChance(0.001),
            'alexscaves:occult_gem',
            Fluid.of('adpother:polluted_water_still', 125)
        ],
        [
            'alexscaves:occult_gem',
            Fluid.of('create_enchantment_industry:ink', 125)
        ]
    ).id('kubejs:transmutation/pure_darkness_from_ink');

    // =========================================================
    // 4. Occult Gem 替代获取
    // =========================================================
    // 绿宝石缠魂：0.1% 概率转化为 Occult Gem。
    event.recipes.create.haunting(
        Item.of('alexscaves:occult_gem').withChance(0.001),
        'minecraft:emerald'
    ).id('kubejs:transmutation/occult_gem_from_emerald');

    // =========================================================
    // 5. 琥珀工艺重做
    // =========================================================
    // 删除 Create: Oppenheimered 的蜂蜜压块琥珀配方。
    event.remove({ id: 'create_oppenheimered:compacting/amber_from_honey' });

    // 9 Pewen Sap + 1000 mB 蜂蜜 -> 2 琥珀。
    event.recipes.create.compacting(
        '2x alexscaves:amber',
        [
            '9x alexscaves:pewen_sap',
            Fluid.of('create:honey', 1000)
        ]
    ).id('kubejs:transmutation/amber_from_pewen_sap_and_honey');
});
