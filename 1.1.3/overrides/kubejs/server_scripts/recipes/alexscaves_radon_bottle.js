// Alex's Caves：MEK 融合机、机械动力工作盆与 IE 电弧炉每批生产 16 个氡气瓶。
// 火山口在配方中作为可返还的气源，配方无需加热。
ServerEvents.recipes(event => {
    // Mekanism 融合机：4 酸蚀辐射石 + 16 玻璃瓶 -> 16 氡气瓶。
    event.recipes.mekanism.combining(
        '16x alexscaves:radon_bottle',
        '4x alexscaves:acidic_radrock',
        '16x minecraft:glass_bottle'
    ).id('kubejs:mekanism/combining/alexscaves_radon_bottle');

    // Create 的普通物品 Ingredient 不读取 count，显式展开 16 份玻璃瓶。
    // 1 火山口 + 16 玻璃瓶 + 4 mB 酸液 -> 1 火山口 + 16 氡气瓶。
    const mixingInputs = [{ item: 'alexscaves:geothermal_vent' }];
    for (let i = 0; i < 16; i++) {
        mixingInputs.push({ item: 'minecraft:glass_bottle' });
    }
    mixingInputs.push({ fluid: 'alexscaves:acid', amount: 4, nbt: {} });
    event.custom({
        type: 'create:mixing',
        ingredients: mixingInputs,
        results: [
            { item: 'alexscaves:geothermal_vent', count: 1 },
            { item: 'alexscaves:radon_bottle', count: 16 }
        ]
    }).id('kubejs:create/mixing/alexscaves_radon_bottle');

    // IE 电弧炉：1 酸蚀辐射石（主料）+ 16 玻璃瓶（辅料）-> 16 氡气瓶。
    // 基础工时 100 tick、每批总耗电 25600 FE；沿用 IE 配方倍率与电极损耗。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        input: { base_ingredient: { item: 'alexscaves:acidic_radrock' }, count: 1 },
        additives: [
            { base_ingredient: { item: 'minecraft:glass_bottle' }, count: 16 }
        ],
        results: [{ item: 'alexscaves:radon_bottle', count: 16 }],
        time: 100,
        energy: 25600
    }).id('kubejs:ie/arc_furnace/alexscaves_radon_bottle');
});
