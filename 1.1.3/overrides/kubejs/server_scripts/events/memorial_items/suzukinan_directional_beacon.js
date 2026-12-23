// priority: 0
// “铃木楠的定向信标”：按使用瞬间的面朝方向触发一次正常正式袭击。

const UDSD_SUZUKINAN_DIRECTIONAL_BEACON = 'kubejs:suzukinan_directional_beacon';
const UDSD_SUZUKINAN_DIRECTIONAL_BEACON_COOLDOWN = 2400; // 120 秒

function udsdSuzukinanGiveBombingChicken(player) {
    player.give(Item.of(
        'minecraft:cooked_chicken',
        `{display:{Name:'{"text":"炸袭鸡","italic":false}'}}`
    ));
}

function udsdSuzukinanFacingRaidDirection(player) {
    let yaw = Number(player.yaw || 0) * 3.141592653589793 / 180;
    let x = -Math.sin(yaw);
    let z = Math.cos(yaw);
    if (Math.abs(x) > Math.abs(z)) return x >= 0 ? 'EAST' : 'WEST';
    return z >= 0 ? 'SOUTH' : 'NORTH';
}

function udsdSuzukinanDirectionName(direction) {
    let names = { EAST: '东', WEST: '西', NORTH: '北', SOUTH: '南' };
    return names[String(direction || '').toUpperCase()] || String(direction || '未知');
}

ItemEvents.rightClicked(UDSD_SUZUKINAN_DIRECTIONAL_BEACON, event => {
    if (event.level && event.level.isClientSide()) return;

    let player = event.player;
    if (player.getCooldowns().isOnCooldown(event.item.item)) {
        player.statusMessage = Text.yellow('定向信标正在冷却');
        return;
    }
    if (typeof global.udsdTriggerDirectedFormalRaid !== 'function') {
        player.statusMessage = Text.red('正式袭击系统尚未就绪');
        return;
    }

    let direction = udsdSuzukinanFacingRaidDirection(player);
    let result = global.udsdTriggerDirectedFormalRaid(player, direction);
    let reason = result ? String(result.reason || '') : '';

    // 已通过前置禁用条件并真正尝试建立袭击后，不论建立成功与否都发放“炸袭鸡”。
    // “trigger”表示目标方向无法建立袭击；维度、晋升战、既有袭击与终局限制不算使用成功。
    let attemptedRaid = !!result && (result.success || reason === 'trigger');
    if (attemptedRaid) {
        udsdSuzukinanGiveBombingChicken(player);
        player.getCooldowns().addCooldown(
            event.item.item,
            UDSD_SUZUKINAN_DIRECTIONAL_BEACON_COOLDOWN
        );
        player.swing();
    }

    if (!result || !result.success) {
        let message = '当前状态不满足正式袭击的触发条件';
        if (reason === 'dimension') message = '请在主世界的有效防区内使用';
        else if (reason === 'trial') message = '当前定居点正在进行难度晋升战';
        else if (reason === 'raid') message = '当前已有正式袭击正在集结或交战';
        else if (reason === 'endgame') message = '终局之战或终局冷却期间无法使用';
        else if (reason === 'direction') message = '当前面朝方向无法被信标识别';
        else if (reason === 'trigger') message = '该方向无法激活袭击';
        player.statusMessage = Text.red(message);
        player.playSound('minecraft:entity.villager.no');
        return;
    }

    player.statusMessage = Text.aqua(
        '定向信标已锁定：袭击将从' + udsdSuzukinanDirectionName(result.direction) + '方来袭'
    );
    player.playSound('minecraft:block.beacon.activate', 1.0, 1.0);
});
