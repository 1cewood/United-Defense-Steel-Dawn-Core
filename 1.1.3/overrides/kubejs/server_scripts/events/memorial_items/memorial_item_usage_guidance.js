// priority: 10
// 纪念道具通用误用引导：仅处理“点错目标”的路径，不改动任何成功效果。

const UDSD_MEMORIAL_AIR_USE_ITEMS = {
    'kubejs:xhg_back_to_the_past': true,
    'kubejs:zmmlol_deus_ex_machina': true,
    'kubejs:feng_wine': true,
    'kubejs:181_radiation_relief': true,
    'kubejs:gbpotato_botato': true,
    'kubejs:carbrion_calamity_raid': true,
    'kubejs:gugugu_ancestral_method': true,
    'kubejs:goushifu_mechanical_prayer': true,
    'kubejs:scheiren_nuclear_solution': true,
    'kubejs:sujing_death_wish': true
};

function udsdMemorialHeldItemId(event) {
    try {
        return event.item ? String(event.item.id) : '';
    } catch (error) {
        return '';
    }
}

function udsdMemorialGuide(player, message) {
    if (!player) return;
    player.statusMessage = Text.yellow(message);
}

// 这些道具的有效操作是“右键空气”。对方块或实体使用时给出明确引导。
BlockEvents.rightClicked(event => {
    if (event.level && event.level.isClientSide()) return;

    const itemId = udsdMemorialHeldItemId(event);
    if (UDSD_MEMORIAL_AIR_USE_ITEMS[itemId]) {
        udsdMemorialGuide(event.player, '请右键空气使用');
    }
});

ItemEvents.entityInteracted(event => {
    if (event.level && event.level.isClientSide()) return;

    const itemId = udsdMemorialHeldItemId(event);
    if (UDSD_MEMORIAL_AIR_USE_ITEMS[itemId]) {
        udsdMemorialGuide(event.player, '请右键空气使用');
    }
});
