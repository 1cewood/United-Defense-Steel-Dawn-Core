// priority: 0
// 文件名: startup_scripts/transmutation_items.js
// 功能: 嬗变粉尘注册

StartupEvents.registry('item', event => {
    event.create('transmutation_dust')
        .displayName('嬗变粉尘')
        .maxStackSize(64)
        .texture('minecraft:item/redstone')
        .color(0, 0xD84CFF)
        .glow(true)
        .rarity('epic')
        .tooltip('§d用于终局嬗变矿物处理的高能粉尘');
});
