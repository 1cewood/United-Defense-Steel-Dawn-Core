// 联合基地代币工业化配方。

ServerEvents.recipes(event => {
    // 7x7 同心动力合成：
    // 24 硬质合金块 + 16 钻石块 + 8 绿宝石块 + 1 最高统御之证。
    event.recipes.create.mechanical_crafting(
        'kubejs:coalition_base_token_mold',
        [
            'CCCCCCC',
            'CDDDDDC',
            'CDEEEDC',
            'CDESEDC',
            'CDEEEDC',
            'CDDDDDC',
            'CCCCCCC'
        ],
        {
            C: 'superbwarfare:cemented_carbide_block',
            D: 'minecraft:diamond_block',
            E: 'minecraft:emerald_block',
            S: 'kubejs:supreme_domination_certificate'
        }
    ).id('kubejs:create/mechanical_crafting/coalition_base_token_mold');

    // 多输入且要求超级加热，因此使用工作盆压实，而非无法加热的机械辊压。
    event.recipes.create.compacting(
        [
            '3x superbwarfare:raw_cemented_carbide_powder',
            '2x mekanism:dust_emerald',
            Item.of('kubejs:coalition_base_counterfeit_token').withChance(0.25)
        ],
        [
            '4x #superbwarfare:ingots/cemented_carbide',
            '5x minecraft:emerald'
        ]
    ).superheated().id('kubejs:create/compacting/coalition_base_counterfeit_token');

    // 假币在 500 mB 超级经验液中经铸模重铸；铸模作为确定输出返还。
    event.recipes.create.mixing(
        [
            'kubejs:coalition_base_token',
            'kubejs:coalition_base_token_mold'
        ],
        [
            'kubejs:coalition_base_counterfeit_token',
            'kubejs:coalition_base_token_mold',
            Fluid.of('create_enchantment_industry:hyper_experience', 500)
        ]
    ).superheated().id('kubejs:create/mixing/coalition_base_token');
});
