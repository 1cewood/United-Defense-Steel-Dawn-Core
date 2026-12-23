// priority: 0
// “181的消辐宁”：清除 Mekanism 辐射源与实体辐射，并治疗使用者的 Alex 辐射。

const UDSD_181_RADIATION_RELIEF = 'kubejs:181_radiation_relief';
const UDSD_181_RADIATION_RELIEF_COOLDOWN = 2400; // 120 秒

function udsd181HealMekanismRadiation(server) {
    // Mekanism 的辐射源管理器是全局的，此指令一次即可清除所有辐射源。
    server.runCommandSilent('mek radiation removeAll');

    // @e 只检索命令当前所在维度，因此逐个已加载维度执行实体辐射治疗。
    server.getAllLevels().forEach(serverLevel => {
        const dimensionId = String(serverLevel.dimension);
        server.runCommandSilent(
            'execute in ' + dimensionId + ' run mek radiation heal @e'
        );
    });
}

function udsd181SpawnRaycat(level, player) {
    const raycat = level.createEntity('alexscaves:raycat');
    if (!raycat) throw new Error('无法创建 alexscaves:raycat');

    raycat.setPosition(player.x, player.y, player.z);
    raycat.spawn();
}

ItemEvents.rightClicked(UDSD_181_RADIATION_RELIEF, event => {
    const level = event.level;
    const player = event.player;
    const server = event.server;
    if (!level || !player || !server || level.isClientSide()) return;

    // 冷却在效果执行前写入，避免同一时刻重复触发全服指令。
    player.addItemCooldown(event.item, UDSD_181_RADIATION_RELIEF_COOLDOWN);
    player.swing();

    try {
        udsd181HealMekanismRadiation(server);

        // 当前 KubeJS 版本未暴露单个药水效果的 remove 接口，改用原版命令精确清除。
        server.runCommandSilent(
            'effect clear ' + player.uuid.toString() + ' alexscaves:irradiated'
        );

        // 每次成功使用都在玩家脚下生成一只辐射猫。
        udsd181SpawnRaycat(level, player);
        player.tell('§a[消辐宁] §f环境辐射源与生物辐射已经得到治疗。');
    } catch (error) {
        console.error('[181的消辐宁] 执行失败: ' + error);
        player.tell('§c[消辐宁] 辐射治疗执行失败，请让管理员检查服务器日志。');
    }
});
