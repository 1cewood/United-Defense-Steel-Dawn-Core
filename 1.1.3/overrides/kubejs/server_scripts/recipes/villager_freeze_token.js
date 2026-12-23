// 交易员静滞令牌配方：绿宝石块 + 命名牌 + 紫水晶碎片。
// 命名牌对应"给村民挂牌定住"的原版直觉，紫水晶碎片对应静滞装置的共振核心。
ServerEvents.recipes(event => {
    event.shaped('kubejs:villager_freeze_token', [
        'EAE',
        'ATA',
        'EAE'
    ], {
        E: 'minecraft:emerald_block',
        A: 'minecraft:amethyst_shard',
        T: 'minecraft:name_tag'
    });
});
