// priority: 0
// “sujing的死亡之愿”：每分钟必须完成逐轮翻倍的击杀目标，否则持续受到致死伤害。

const UDSD_SUJING_DEATH_WISH = 'kubejs:sujing_death_wish';
const UDSD_SUJING_DEATH_WISH_COOLDOWN = 2400; // 120 秒
const UDSD_SUJING_ROUND_MS = 60000;
const UDSD_SUJING_KILL_RADIUS_SQ = 64 * 64;
const UDSD_SUJING_INITIAL_REQUIRED_KILLS = 10;
const UDSD_SUJING_HOSTILE = Java.loadClass('net.minecraft.world.entity.monster.Enemy');
const UDSD_SUJING_EFFECT_REGISTRY = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
const UDSD_SUJING_RESOURCE_LOCATION = Java.loadClass('net.minecraft.resources.ResourceLocation');

const UDSD_SUJING_EFFECTS = [
    'minecraft:strength',
    'minecraft:speed',
    'minecraft:jump_boost',
    'minecraft:haste',
    'minecraft:absorption'
];

function udsdSujingClearEffects(player) {
    if (!player || !player.potionEffects) return;
    UDSD_SUJING_EFFECTS.forEach(effectId => {
        var effect = UDSD_SUJING_EFFECT_REGISTRY.MOB_EFFECT.get(
            new UDSD_SUJING_RESOURCE_LOCATION(String(effectId))
        );
        if (effect) player.removeEffect(effect);
    });
}

function udsdSujingClearState(player, clearEffects) {
    if (!player) return;
    var data = player.persistentData;
    data.udsdSujingDeathWishActive = false;
    data.udsdSujingDeathWishDoomed = false;
    data.udsdSujingDeathWishKills = 0;
    data.udsdSujingDeathWishRequiredKills = UDSD_SUJING_INITIAL_REQUIRED_KILLS;
    data.udsdSujingDeathWishDeadline = 0;
    if (clearEffects) udsdSujingClearEffects(player);
}

function udsdSujingRequiredKills(data) {
    var required = Math.floor(Number(data.udsdSujingDeathWishRequiredKills || 0));
    if (!isFinite(required) || required < UDSD_SUJING_INITIAL_REQUIRED_KILLS) {
        required = UDSD_SUJING_INITIAL_REQUIRED_KILLS;
        data.udsdSujingDeathWishRequiredKills = required;
    }
    return required;
}

function udsdSujingShowRoundStatus(player, kills, required, deadline) {
    var remainingSeconds = Math.max(0, Math.ceil((Number(deadline) - Date.now()) / 1000));
    var timeText = '｜本轮剩余 ' + remainingSeconds + ' 秒';
    player.statusMessage = kills >= required
        ? Text.green('完成！' + timeText)
        : Text.red(kills + '/' + required + timeText);
}

function udsdSujingGrantCombatBuffs(player, includeAbsorption) {
    player.potionEffects.add('minecraft:strength', 1800, 9, false, true);    // 90 秒力量 X
    player.potionEffects.add('minecraft:speed', 1800, 9, false, true);       // 90 秒速度 X
    player.potionEffects.add('minecraft:jump_boost', 1800, 9, false, true);  // 90 秒跳跃提升 X
    player.potionEffects.add('minecraft:haste', 1800, 3, false, true);       // 90 秒急迫 IV
    if (includeAbsorption) {
        // 每级伤害吸收提供 4 点生命值；50 级即 200 点。
        player.potionEffects.add('minecraft:absorption', 12000, 49, false, true);
    }
}

function udsdSujingStartCycle(player) {
    // 重启循环时先清掉本机制的旧效果与状态，再完整重建。
    udsdSujingClearState(player, true);
    var data = player.persistentData;
    data.udsdSujingDeathWishActive = true;
    data.udsdSujingDeathWishDoomed = false;
    data.udsdSujingDeathWishKills = 0;
    data.udsdSujingDeathWishRequiredKills = UDSD_SUJING_INITIAL_REQUIRED_KILLS;
    data.udsdSujingDeathWishDeadline = Date.now() + UDSD_SUJING_ROUND_MS;
    udsdSujingGrantCombatBuffs(player, true);
    udsdSujingShowRoundStatus(
        player,
        0,
        UDSD_SUJING_INITIAL_REQUIRED_KILLS,
        data.udsdSujingDeathWishDeadline
    );
}

function udsdSujingQualifyingDeath(entity) {
    if (!entity || !entity.isLiving()) return false;
    var type = String(entity.type);
    if (type.startsWith('spore:')) return true;
    return type.startsWith('minecraft:') && entity instanceof UDSD_SUJING_HOSTILE;
}

ItemEvents.rightClicked(UDSD_SUJING_DEATH_WISH, event => {
    var level = event.level;
    var player = event.player;
    if (!level || !player || level.isClientSide()) return;

    if (player.getCooldowns().isOnCooldown(event.item.item)) {
        player.statusMessage = Text.yellow('死亡之愿正在冷却');
        return;
    }

    udsdSujingStartCycle(player);
    player.getCooldowns().addCooldown(event.item.item, UDSD_SUJING_DEATH_WISH_COOLDOWN);
    player.swing();
});

EntityEvents.death(event => {
    var dead = event.entity;
    if (!dead) return;

    if (dead.isPlayer()) {
        if (dead.persistentData.udsdSujingDeathWishActive) {
            udsdSujingClearState(dead, true);
        }
        return;
    }
    if (!udsdSujingQualifyingDeath(dead)) return;

    var dimension = String(dead.level.dimension);
    var x = Number(dead.x);
    var y = Number(dead.y);
    var z = Number(dead.z);
    event.server.players.forEach(player => {
        var data = player.persistentData;
        if (!data.udsdSujingDeathWishActive || data.udsdSujingDeathWishDoomed) return;
        if (!player.isAlive() || String(player.level.dimension) !== dimension) return;

        var dx = Number(player.x) - x;
        var dy = Number(player.y) - y;
        var dz = Number(player.z) - z;
        if (dx * dx + dy * dy + dz * dz > UDSD_SUJING_KILL_RADIUS_SQ) return;

        var required = udsdSujingRequiredKills(data);
        var kills = Math.min(
            required,
            Number(data.udsdSujingDeathWishKills || 0) + 1
        );
        data.udsdSujingDeathWishKills = kills;
        udsdSujingShowRoundStatus(player, kills, required, data.udsdSujingDeathWishDeadline);
    });
});

ServerEvents.tick(event => {
    if (Number(event.server.tickCount) % 20 !== 0) return;
    var now = Date.now();

    event.server.players.forEach(player => {
        var data = player.persistentData;
        if (!data.udsdSujingDeathWishActive) return;
        if (!player.isAlive()) {
            udsdSujingClearState(player, true);
            return;
        }

        if (data.udsdSujingDeathWishDoomed) {
            player.statusMessage = Text.darkRed('结局将至……');
            // 使用原版 generic 普通伤害，正常经过护甲、抗性与伤害吸收等机制。
            player.attack(player.level.damageSources().generic(), 1000.0);
            return;
        }

        var kills = Number(data.udsdSujingDeathWishKills || 0);
        var required = udsdSujingRequiredKills(data);
        var deadline = Number(data.udsdSujingDeathWishDeadline || 0);
        if (now >= deadline) {
            if (kills >= required) {
                // 新一轮只刷新战斗增益，不刷新十分钟伤害吸收。
                udsdSujingGrantCombatBuffs(player, false);
                data.udsdSujingDeathWishKills = 0;
                required = required * 2;
                data.udsdSujingDeathWishRequiredKills = required;
                data.udsdSujingDeathWishDeadline = now + UDSD_SUJING_ROUND_MS;
                udsdSujingShowRoundStatus(
                    player,
                    0,
                    required,
                    data.udsdSujingDeathWishDeadline
                );
            } else {
                data.udsdSujingDeathWishDoomed = true;
                player.statusMessage = Text.darkRed('结局将至……');
                player.attack(player.level.damageSources().generic(), 1000.0);
            }
            return;
        }

        udsdSujingShowRoundStatus(player, kills, required, deadline);
    });
});
