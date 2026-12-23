// priority: 0
// “zjie的工程信标”：无论坐标是否合法都登记当前位置，再按坐标条件给予奖励或惩罚。

const UDSD_ZJIE_ENGINEERING_BEACON = 'kubejs:zjie_engineering_beacon';
const UDSD_ZJIE_ENGINEERING_BEACON_COOLDOWN = 3600; // 180 秒

function udsdZjieSettlementCoordinatesLegal(level, player) {
    const y = Number(player.y);
    return String(level.dimension) === 'minecraft:overworld' &&
        isFinite(y) && y >= 0 && y <= 200;
}

function udsdZjieRegisterSettlement(level, player) {
    const x = Math.floor(Number(player.x));
    const y = Math.floor(Number(player.y));
    const z = Math.floor(Number(player.z));
    const data = player.persistentData;

    // 即使坐标不合法也必须覆盖登记；合法性只影响本次增益或惩罚。
    data.settlementX = x;
    data.settlementY = y;
    data.settlementZ = z;
    data.settlementDim = String(level.dimension);
    data.hasSettlement = true;
    // 终局纪念道具优势：刷新坐标既不清零 udsdSettlementDefenseTime，也不重置每日任务完成状态。

    if (udsdZjieSettlementCoordinatesLegal(level, player)) {
        player.potionEffects.add('minecraft:haste', 12000, 1, false, true);          // 10 分钟急迫 II
        player.potionEffects.add('minecraft:regeneration', 12000, 0, false, true); // 10 分钟生命恢复 I
        player.statusMessage = Text.green('开工！');
        return;
    }

    player.statusMessage = Text.red('住在这里是个错误！');
    player.potionEffects.add('spore:mycelium_ef', 6000, 9, false, true);         // 5 分钟真菌感染 X
    player.potionEffects.add('spore:biled', 6000, 1, false, true);               // 5 分钟胆汁 II
    player.potionEffects.add('minecraft:wither', 6000, 4, false, true);         // 5 分钟凋零 V
    player.potionEffects.add('minecraft:slowness', 6000, 1, false, true);       // 5 分钟缓慢 II
    player.potionEffects.add('minecraft:mining_fatigue', 6000, 5, false, true); // 5 分钟挖掘疲劳 VI
}

BlockEvents.rightClicked(event => {
    const level = event.level;
    const player = event.player;
    const item = event.item;
    if (!level || !player || !item || level.isClientSide()) return;
    if (String(item.id) !== UDSD_ZJIE_ENGINEERING_BEACON) return;

    if (player.getCooldowns().isOnCooldown(item.item)) {
        player.statusMessage = Text.yellow('工程信标正在冷却');
        event.cancel();
        return;
    }

    const normal = event.facing && event.facing.normal;
    if (!normal || Number(normal.y) !== 1) {
        player.statusMessage = Text.yellow('请对地面顶面使用');
        return;
    }

    player.getCooldowns().addCooldown(item.item, UDSD_ZJIE_ENGINEERING_BEACON_COOLDOWN);
    udsdZjieRegisterSettlement(level, player);
    player.swing();
    event.cancel();
});

ItemEvents.rightClicked(UDSD_ZJIE_ENGINEERING_BEACON, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对地面顶面使用');
});

ItemEvents.entityInteracted(UDSD_ZJIE_ENGINEERING_BEACON, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对地面顶面使用');
});
