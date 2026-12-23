// priority: 0
// “Scheiren的核方案”：等概率在脚下启动 Alex 核弹，或召唤一门获得额外生命的菌械重炮。

const UDSD_SCHEIREN_NUCLEAR_SOLUTION = 'kubejs:scheiren_nuclear_solution';
const UDSD_SCHEIREN_HOWITZER_EXTRA_HEALTH = 4000.0;
const UDSD_SCHEIREN_NUCLEAR_SOLUTION_COOLDOWN = 1200; // 60 秒

function udsdScheirenSpawnNuclearBomb(level, player) {
    const bomb = level.createEntity('alexscaves:nuclear_bomb');
    if (!bomb) throw new Error('无法创建 alexscaves:nuclear_bomb');

    // 不修改 Time NBT，使用 Alex's Caves 原生倒计时与爆炸流程。
    bomb.setPosition(player.x, player.y, player.z);
    bomb.spawn();
}

function udsdScheirenSpawnHowitzer(level, player) {
    const howitzer = level.createEntity('spore:howitzer');
    if (!howitzer) throw new Error('无法创建 spore:howitzer');

    howitzer.setPosition(player.x, player.y, player.z);
    howitzer.setCustomName(Text.of('核方案'));
    howitzer.setCustomNameVisible(true);
    howitzer.mergeNbt({ PersistenceRequired: 1 });
    howitzer.spawn();

    // 以模组及整合包生成事件处理后的最终基础生命为准，再额外增加 4000 点并回满。
    const maxHealth = howitzer.getAttribute('minecraft:generic.max_health');
    if (maxHealth) {
        maxHealth.setBaseValue(
            Number(maxHealth.getBaseValue()) + UDSD_SCHEIREN_HOWITZER_EXTRA_HEALTH
        );
        howitzer.setHealth(howitzer.getMaxHealth());
    }
}

ItemEvents.rightClicked(UDSD_SCHEIREN_NUCLEAR_SOLUTION, event => {
    const level = event.level;
    const player = event.player;
    if (!level || !player || level.isClientSide()) return;

    if (player.getCooldowns().isOnCooldown(event.item.item)) {
        player.statusMessage = Text.yellow('核方案正在冷却');
        return;
    }

    try {
        if (Math.random() < 0.50) {
            udsdScheirenSpawnNuclearBomb(level, player);
        } else {
            udsdScheirenSpawnHowitzer(level, player);
        }
        player.getCooldowns().addCooldown(
            event.item.item,
            UDSD_SCHEIREN_NUCLEAR_SOLUTION_COOLDOWN
        );
        player.swing();
    } catch (error) {
        console.error('[Scheiren的核方案] 效果生成失败: ' + error);
        player.statusMessage = Text.red('核方案部署失败');
    }
});
