// IE 园艺玻璃罩肥料兼容与孢子生物质团合成。

ServerEvents.recipes(event => {
    // 移除 IE 原始倍率，避免同一种肥料同时匹配原配方与平衡后的配方。
    [
        'immersiveengineering:fertilizer/bonemeal',
        'immersiveengineering:fertilizer/sulfur',
        'immersiveengineering:fertilizer/saltpeter',
        'immersiveengineering:fertilizer/slag',
        'immersiveengineering:fertilizer/fertilizer'
    ].forEach(id => event.remove({ id: id }));

    // 将原 2.0-3.2 档位线性映射到 3.0-6.0，保留各肥料原有的强弱顺序。
    const compatibleFertilizers = [
        { id: 'bone_meal', input: { item: 'minecraft:bone_meal' }, modifier: 3.5 },
        { id: 'sulfur_dusts', input: { tag: 'forge:dusts/sulfur' }, modifier: 3.0 },
        { id: 'saltpeter_dusts', input: { tag: 'forge:dusts/saltpeter' }, modifier: 4.0 },
        { id: 'slag', input: { tag: 'forge:slag' }, modifier: 3.5 },
        { id: 'ie_fertilizer', input: { item: 'immersiveengineering:fertilizer' }, modifier: 5.5 },
        { id: 'create_tree_fertilizer', input: { item: 'create:tree_fertilizer' }, modifier: 5.5 },
        { id: 'alexscaves_fertilizer', input: { item: 'alexscaves:fertilizer' }, modifier: 4.5 },
        { id: 'alexscaves_guano', input: { item: 'alexscaves:guano' }, modifier: 3.0 },
        { id: 'spore_biomass', input: { item: 'spore:biomass' }, modifier: 3.0 },
        { id: 'create_tank_defenses_slag_scraps', input: { item: 'create_tank_defenses:slag_scraps' }, modifier: 3.5 },
        { id: 'ammo_recycling_residue', input: { item: 'kubejs:ammo_recycling_residue' }, modifier: 3.0 },
        { id: 'createaddition_biomass_pellet', input: { item: 'createaddition:biomass_pellet' }, modifier: 4.0 },
        { id: 'wood_dusts', input: { tag: 'forge:dusts/wood' }, modifier: 3.0 },
        { id: 'mekanism_dye_base', input: { item: 'mekanism:dye_base' }, modifier: 4.0 },
        { id: 'mekanism_substrate', input: { item: 'mekanism:substrate' }, modifier: 3.0 },
        { id: 'spore_biomass_lump', input: { item: 'spore:biomass_lump' }, modifier: 6.0 },
        { id: 'alexscaves_dinosaur_nugget', input: { item: 'alexscaves:dinosaur_nugget' }, modifier: 3.5 },
        { id: 'alexscaves_tree_star', input: { item: 'alexscaves:tree_star' }, modifier: 3.5 },
        { id: 'alexscaves_fiddlehead', input: { item: 'alexscaves:fiddlehead' }, modifier: 4.5 },
        { id: 'alexscaves_pewen_branch', input: { item: 'alexscaves:pewen_branch' }, modifier: 3.0 },
        { id: 'alexscaves_marine_snow', input: { item: 'alexscaves:marine_snow' }, modifier: 4.5 },
        { id: 'alexscaves_sprinkles', input: { item: 'alexscaves:sprinkles' }, modifier: 4.0 },
        { id: 'alexscaves_peppermint_powder', input: { item: 'alexscaves:peppermint_powder' }, modifier: 3.0 }
    ];

    compatibleFertilizers.forEach(fertilizer => {
        event.custom({
            type: 'immersiveengineering:fertilizer',
            growthModifier: fertilizer.modifier,
            input: fertilizer.input
        }).id(`kubejs:cloche_fertilizer/${fertilizer.id}`);
    });
    // 8 个生物质围住 1 个肿瘤，压制成 1 个生物质团。
    event.shaped('spore:biomass_lump', [
        'BBB',
        'BTB',
        'BBB'
    ], {
        B: 'spore:biomass',
        T: 'spore:tumor'
    }).id('kubejs:crafting/spore_biomass_lump_from_tumor');
});
