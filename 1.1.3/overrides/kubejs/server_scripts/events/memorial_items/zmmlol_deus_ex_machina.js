// priority: 0
// “zmmlol的机械降神”：五种结果严格等概率，各占 20%。

const UDSD_ZMMLOL_DEUS_ITEM = 'kubejs:zmmlol_deus_ex_machina';
const UDSD_ZMMLOL_DEUS_COOLDOWN = 2400; // 120 秒
const UDSD_ZMMLOL_STRUCTURE_BLOCKS = [
    'minecraft:iron_block',
    'immersiveengineering:heavy_engineering',
    'immersiveengineering:light_engineering'
];
const UDSD_ZMMLOL_STRUCTURE_NAMES = ['铁块', '重型工程块', '轻型工程块'];

function udsdZmmlolFacing(player) {
    var yaw = Number(player.yaw || 0) * 3.141592653589793 / 180;
    var rawX = -Math.sin(yaw);
    var rawZ = Math.cos(yaw);

    // 取最近的水平四向，避免斜向结构在视觉上错位。
    if (Math.abs(rawX) > Math.abs(rawZ)) {
        return { x: rawX >= 0 ? 1 : -1, z: 0 };
    }
    return { x: 0, z: rawZ >= 0 ? 1 : -1 };
}

function udsdZmmlolFrontPosition(player, distance) {
    if (!isFinite(Number(player.x)) || !isFinite(Number(player.y)) || !isFinite(Number(player.z))) {
        throw new Error('玩家位置无效，取消部署');
    }
    var facing = udsdZmmlolFacing(player);
    return {
        x: Math.floor(player.x) + facing.x * distance,
        y: Math.floor(player.y),
        z: Math.floor(player.z) + facing.z * distance,
        facing: facing
    };
}

function udsdZmmlolSpawnIronGolem(player, level) {
    var front = udsdZmmlolFrontPosition(player, 3);
    var golem = level.createEntity('minecraft:iron_golem');
    if (!golem) throw new Error('无法创建 minecraft:iron_golem');

    golem.setPosition(front.x + 0.5, front.y, front.z + 0.5);
    golem.mergeNbt({ PlayerCreated: true });
    golem.spawn();

    var maxHealth = golem.getAttribute('minecraft:generic.max_health');
    var armor = golem.getAttribute('minecraft:generic.armor');
    if (maxHealth) maxHealth.setBaseValue(1200.0);
    if (armor) armor.setBaseValue(60.0);
    golem.setHealth(1200.0);

    golem.potionEffects.add('minecraft:regeneration', 72000, 5, false, false);    // 1 小时生命恢复 VI
    golem.potionEffects.add('minecraft:fire_resistance', 72000, 0, false, false); // 1 小时抗火
}

function udsdZmmlolSpawnConstruct(player, level) {
    var front = udsdZmmlolFrontPosition(player, 3);
    var construct = level.createEntity('spore:inf_contruct');
    if (!construct) throw new Error('无法创建 spore:inf_contruct');

    construct.setPosition(front.x + 0.5, front.y, front.z + 0.5);

    // 在 spawn 事件运行前声明“已经掷过炮兵骰且已启用”，从而跳过 50% 二次随机。
    // 后续攻击仍由 spore_entity_logic_enhancement.js 的 construct 配置统一处理。
    construct.persistentData.udsdOrdinaryArtilleryRolled = true;
    construct.persistentData.udsdOrdinaryArtilleryEnabled = true;
    var now = Number(level.time);
    if (!isFinite(now) || now < 0) now = Number(player.server.tickCount || 0);
    if (!isFinite(now) || now < 0) now = 0;
    construct.persistentData.udsdOrdinaryArtilleryNextTick = now + 160;
    construct.setActive(true);
    construct.setDispenser(true);
    construct.spawn();

    var maxHealth = construct.getAttribute('minecraft:generic.max_health');
    if (maxHealth) maxHealth.setBaseValue(1200.0);
    construct.setHealth(1200.0);
    // 按需求不改写 minecraft:generic.armor。
}

function udsdZmmlolStructurePositions(player) {
    var front = udsdZmmlolFrontPosition(player, 3);
    var rightX = -front.facing.z;
    var rightZ = front.facing.x;

    return {
        body: [
            [front.x, front.y, front.z],
            [front.x, front.y + 1, front.z],
            [front.x - rightX, front.y + 1, front.z - rightZ],
            [front.x + rightX, front.y + 1, front.z + rightZ]
        ],
        head: [front.x, front.y + 2, front.z]
    };
}

function udsdZmmlolPlaceGolemShape(player, level, bodyBlock) {
    var shape = udsdZmmlolStructurePositions(player);
    var allPositions = shape.body.concat([shape.head]);
    var minY = Number(level.getMinBuildHeight());
    var maxY = Number(level.getMaxBuildHeight());

    // 先做全量检查；越界或碰到基岩时一块都不替换。
    for (var i = 0; i < allPositions.length; i++) {
        var pos = allPositions[i];
        if (pos[1] < minY || pos[1] >= maxY) return false;
            let id = String(level.getBlock(pos[0], pos[1], pos[2]).id);
            if (id === 'minecraft:bedrock' || id === 'kubejs:joint_base_reinforced_concrete_foundation') return false;
    }

    // 先放南瓜再放身体，防止铁块分支在落地瞬间被原版识别并自动变成普通铁傀儡。
    level.getBlock(shape.head[0], shape.head[1], shape.head[2]).set('minecraft:carved_pumpkin');
    for (var bodyIndex = 0; bodyIndex < shape.body.length; bodyIndex++) {
        var bodyPos = shape.body[bodyIndex];
        level.getBlock(bodyPos[0], bodyPos[1], bodyPos[2]).set(bodyBlock);
    }
    return true;
}

ItemEvents.rightClicked(UDSD_ZMMLOL_DEUS_ITEM, event => {
    if (event.level && event.level.isClientSide()) return;

    var player = event.player;
    var level = event.level;
    if (!player || !level) return;

    player.addItemCooldown(event.item, UDSD_ZMMLOL_DEUS_COOLDOWN);
    player.swing();

    // floor(random * 5) 对 0～4 五个整数给出完全相同的区间长度。
    var result = Math.floor(Math.random() * 5);
    try {
        if (result === 0) {
            udsdZmmlolSpawnIronGolem(player, level);
            player.tell('§7[机械降神] §f强化铁傀儡回应了召唤。');
        } else if (result === 1) {
            udsdZmmlolSpawnConstruct(player, level);
            player.tell('§7[机械降神] §2活动炮兵构造体回应了召唤。');
        } else {
            var index = result - 2;
            if (udsdZmmlolPlaceGolemShape(player, level, UDSD_ZMMLOL_STRUCTURE_BLOCKS[index])) {
                player.tell('§7[机械降神] §f已在面前部署' + UDSD_ZMMLOL_STRUCTURE_NAMES[index] + '傀儡结构。');
            } else {
                player.tell('§c[机械降神] 目标结构位置越界或包含基岩，部署被拒绝。');
            }
        }
    } catch (error) {
        console.error('[zmmlol的机械降神] 触发失败: ' + error);
        player.tell('§c[机械降神] 神谕执行失败，请让管理员检查服务器日志。');
    }
});
