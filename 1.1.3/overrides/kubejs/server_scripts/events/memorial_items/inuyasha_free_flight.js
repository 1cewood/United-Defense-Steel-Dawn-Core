// priority: 0
// “末地人的自由飞行”：在漂浮与缓降之间切换，也可以把女仆送上天。

const UDSD_INUYASHA_FLIGHT_ITEM = 'kubejs:enderman_free_flight';
const UDSD_INUYASHA_FLIGHT_PLAYER_TICKS = 1200; // 60 秒
const UDSD_INUYASHA_FLIGHT_MAID_TICKS = 600;    // 30 秒
const UDSD_INUYASHA_EFFECT_REGISTRY = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
const UDSD_INUYASHA_RESOURCE_LOCATION = Java.loadClass('net.minecraft.resources.ResourceLocation');

function udsdInuyashaRemoveEffect(entity, effectId) {
    if (!entity || !effectId) return;
    var effect = UDSD_INUYASHA_EFFECT_REGISTRY.MOB_EFFECT.get(
        new UDSD_INUYASHA_RESOURCE_LOCATION(String(effectId))
    );
    if (effect) entity.removeEffect(effect);
}

ItemEvents.rightClicked(UDSD_INUYASHA_FLIGHT_ITEM, event => {
    if (event.level && event.level.isClientSide()) return;

    var player = event.player;
    if (!player || !player.potionEffects) return;

    var hasLevitation = player.potionEffects.isActive('minecraft:levitation');
    if (hasLevitation) {
        udsdInuyashaRemoveEffect(player, 'minecraft:levitation');
        udsdInuyashaRemoveEffect(player, 'minecraft:slow_falling');
        player.potionEffects.add(
            'minecraft:slow_falling',
            UDSD_INUYASHA_FLIGHT_PLAYER_TICKS,
            1,
            false,
            true
        ); // 缓降 II
    } else {
        udsdInuyashaRemoveEffect(player, 'minecraft:slow_falling');
        player.potionEffects.add(
            'minecraft:levitation',
            UDSD_INUYASHA_FLIGHT_PLAYER_TICKS,
            3,
            false,
            true
        ); // 漂浮 IV
    }

    // 固定刷新为 60 秒跳跃提升 VI。
    udsdInuyashaRemoveEffect(player, 'minecraft:jump_boost');
    player.potionEffects.add(
        'minecraft:jump_boost',
        UDSD_INUYASHA_FLIGHT_PLAYER_TICKS,
        5,
        false,
        true
    );
    player.swing();
});

ItemEvents.entityInteracted(UDSD_INUYASHA_FLIGHT_ITEM, event => {
    if (event.level && event.level.isClientSide()) return;

    var maid = event.target;
    if (!maid || String(maid.type) !== 'touhou_little_maid:maid') {
        event.player.statusMessage = Text.yellow('请右键空气或对女仆使用');
        return;
    }
    if (!maid.potionEffects) return;

    // “固定”意味着覆盖女仆原有的漂浮等级与剩余时间。
    udsdInuyashaRemoveEffect(maid, 'minecraft:levitation');
    maid.potionEffects.add(
        'minecraft:levitation',
        UDSD_INUYASHA_FLIGHT_MAID_TICKS,
        3,
        false,
        true
    ); // 30 秒漂浮 IV

    event.player.swing();
    event.cancel();
});

// 点到普通方块时不会进入 ItemEvents.rightClicked，因此单独提供误用引导。
BlockEvents.rightClicked(event => {
    if (event.level && event.level.isClientSide()) return;
    if (!event.item || String(event.item.id) !== UDSD_INUYASHA_FLIGHT_ITEM) return;

    event.player.statusMessage = Text.yellow('请右键空气或对女仆使用');
});
