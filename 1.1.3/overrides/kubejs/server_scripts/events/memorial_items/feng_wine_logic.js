// priority: 0
// “FENG的酒”：每次使用获得一张“邦友的酒”唱片和一瓶随机 Vinery 成品酒。

const UDSD_FENG_WINE = 'kubejs:feng_wine';
const UDSD_FENG_RECORD = 'bydalc:bydj';
const UDSD_FENG_WINE_COOLDOWN = 2400; // 120 秒
const UDSD_FENG_FINISHED_WINES = [
    'vinery:red_wine',
    'vinery:noir_wine',
    'vinery:strad_wine',
    'vinery:cherry_wine',
    'vinery:cristel_wine',
    'vinery:lilitu_wine',
    'vinery:jo_special_mixture',
    'vinery:bolvar_wine',
    'vinery:chorus_wine',
    'vinery:magnetic_wine',
    'vinery:stal_wine',
    'vinery:chenet_wine',
    'vinery:bottle_mojang_noir',
    'vinery:glowing_wine',
    'vinery:solaris_wine',
    'vinery:mellohi_wine',
    'vinery:jellie_wine',
    'vinery:clark_wine',
    'vinery:villagers_fright',
    'vinery:creepers_crush',
    'vinery:kelp_cider',
    'vinery:aegis_wine',
    'vinery:eiswein',
    'vinery:apple_wine',
    'vinery:apple_cider',
    'vinery:mead'
];

ItemEvents.rightClicked(UDSD_FENG_WINE, event => {
    const level = event.level;
    const player = event.player;
    const item = event.item;
    if (!level || !player || !item || level.isClientSide()) return;

    if (player.getCooldowns().isOnCooldown(item.item)) {
        player.statusMessage = Text.yellow('FENG的酒正在冷却');
        return;
    }

    const randomWine = UDSD_FENG_FINISHED_WINES[
        Math.floor(Math.random() * UDSD_FENG_FINISHED_WINES.length)
    ];
    player.give(Item.of(UDSD_FENG_RECORD));
    player.give(Item.of(randomWine));
    player.getCooldowns().addCooldown(item.item, UDSD_FENG_WINE_COOLDOWN);
    player.swing();
});

ServerEvents.recipes(event => {
    // 继续禁止唱片原本的金锭 + 钻石合成获取方式。
    event.remove({ id: 'bydalc:bydj' });
});
