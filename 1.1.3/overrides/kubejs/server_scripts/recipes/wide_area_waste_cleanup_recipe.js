// priority: 5
// 广域垃圾清理装置：简单工作台配方。

ServerEvents.recipes(event => {
    event.shaped('kubejs:wide_area_waste_cleanup_device', [
        'IRI',
        'RCR',
        ' S '
    ], {
        I: 'minecraft:iron_ingot',
        R: 'minecraft:redstone',
        C: 'minecraft:clock',
        S: 'minecraft:stick'
    }).id('kubejs:crafting/wide_area_waste_cleanup_device');
});
