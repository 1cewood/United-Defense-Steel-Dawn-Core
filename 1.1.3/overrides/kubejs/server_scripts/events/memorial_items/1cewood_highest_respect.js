// priority: 0
// “1CEWOOD的最高敬意”：玩家可以食用，也可以直接喂给女仆。

const UDSD_1CEWOOD_HIGHEST_RESPECT = 'kubejs:1cewood_highest_respect';
const UDSD_1CEWOOD_RESPECT_BUFF_TICKS = 2400; // 120 秒

function udsd1cewoodGrantRespectBuffs(entity, includeNausea) {
    if (!entity || !entity.potionEffects) return false;

    // 不清除实体已有的永久或更强效果，交给原版药水覆盖规则处理。
    entity.potionEffects.add(
        'minecraft:resistance',
        UDSD_1CEWOOD_RESPECT_BUFF_TICKS,
        3,
        false,
        true
    ); // 抗性提升 IV
    entity.potionEffects.add(
        'minecraft:fire_resistance',
        UDSD_1CEWOOD_RESPECT_BUFF_TICKS,
        0,
        false,
        true
    );
    entity.potionEffects.add(
        'minecraft:regeneration',
        UDSD_1CEWOOD_RESPECT_BUFF_TICKS,
        3,
        false,
        true
    ); // 生命恢复 IV

    if (includeNausea) {
        entity.potionEffects.add(
            'minecraft:nausea',
            UDSD_1CEWOOD_RESPECT_BUFF_TICKS,
            0,
            false,
            true
        );
    }
    return true;
}

ItemEvents.foodEaten(UDSD_1CEWOOD_HIGHEST_RESPECT, event => {
    if (event.level && event.level.isClientSide()) return;

    // 原版进食会把饱和度限制在当前饥饿值以内；这里在进食完成后按道具设定
    // 明确写为 20 点饥饿度和 100 点饱和度。
    let foodData = event.player.getFoodData();
    if (foodData) {
        foodData.setFoodLevel(20);
        foodData.setSaturation(100.0);
    }
    udsd1cewoodGrantRespectBuffs(event.player, true);
});

ItemEvents.entityInteracted(UDSD_1CEWOOD_HIGHEST_RESPECT, event => {
    if (event.level && event.level.isClientSide()) return;

    let player = event.player;
    let maid = event.target;
    if (!maid || String(maid.type) !== 'touhou_little_maid:maid') {
        player.statusMessage = Text.yellow('请对女仆使用，或者直接食用');
        return;
    }
    if (!udsd1cewoodGrantRespectBuffs(maid, false)) {
        player.statusMessage = Text.red('女仆无法获得效果');
        event.cancel();
        return;
    }

    // 喂给女仆会消耗一个；这是主动喂食，不进入玩家自身的进食流程。
    event.item.count--;
    player.swing();
    event.cancel();
});
