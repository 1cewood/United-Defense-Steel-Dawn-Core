// priority: 0
// “狗师傅的机械祈愿”：随机获得能量立方，或召唤会周期呼叫机械援军的磁控机兵。

const UDSD_GOUSHIFU_MECHANICAL_PRAYER = 'kubejs:goushifu_mechanical_prayer';
const UDSD_GOUSHIFU_COOLDOWN = 600; // 30 秒
const UDSD_GOUSHIFU_SUPPORT_INTERVAL = 600; // 30 秒
const UDSD_GOUSHIFU_SUPPORT_MAX_TRIGGERS = 4; // 包含生成时立即触发的第一次
const UDSD_GOUSHIFU_BUFF_DURATION = 72000; // 1 小时
const UDSD_GOUSHIFU_MEK_MARKER = 'udsdGoushifuMekMagnetron';
const UDSD_GOUSHIFU_NEXT_SUPPORT = 'udsdGoushifuNextSupportTick';
const UDSD_GOUSHIFU_SUPPORT_COUNT = 'udsdGoushifuSupportTriggerCount';

const UDSD_GOUSHIFU_ENERGY_CUBES = [
    { id: 'mekanism:basic_energy_cube', capacity: '4000000', name: '基础能量立方' },
    { id: 'mekanism:advanced_energy_cube', capacity: '16000000', name: '进阶能量立方' },
    { id: 'mekanism:elite_energy_cube', capacity: '64000000', name: '精英能量立方' },
    { id: 'mekanism:ultimate_energy_cube', capacity: '256000000', name: '终极能量立方' }
];

function udsdGoushifuRandomCubeDefinition() {
    return UDSD_GOUSHIFU_ENERGY_CUBES[
        Math.floor(Math.random() * UDSD_GOUSHIFU_ENERGY_CUBES.length)
    ];
}

function udsdGoushifuCreateEnergyCube(definition, full) {
    if (!full) return Item.of(definition.id);

    // 使用当前整合包 Mekanism 10.4.16 的原生物品储能 NBT。
    var nbt = '{mekData:{EnergyContainers:[{Container:0b,stored:"' +
        definition.capacity + '"}]}}';
    return Item.of(definition.id, nbt);
}

function udsdGoushifuNow(server, level) {
    var fallback = Number(server ? server.tickCount : 0);
    if (!isFinite(fallback) || fallback < 0) fallback = 0;
    try {
        var now = Number(level.getGameTime());
        if (isFinite(now) && now >= 0) return now;
    } catch (error) {
        // 使用服务器 tick 作为无法读取世界时间时的安全回退。
    }
    return fallback;
}

function udsdGoushifuSpawnMekMagnetron(server, level, player) {
    var magnetron = level.createEntity('alexscaves:magnetron');
    if (!magnetron) throw new Error('无法创建 alexscaves:magnetron');

    magnetron.setPosition(player.x + 2.0, player.y, player.z + 0.5);
    magnetron.setCustomName(Text.of('MEK'));
    magnetron.setCustomNameVisible(true);
    magnetron.persistentData.putBoolean(UDSD_GOUSHIFU_MEK_MARKER, true);
    magnetron.persistentData.putInt(UDSD_GOUSHIFU_SUPPORT_COUNT, 1);
    magnetron.persistentData.putLong(
        UDSD_GOUSHIFU_NEXT_SUPPORT, udsdGoushifuNow(server, level) + UDSD_GOUSHIFU_SUPPORT_INTERVAL
    );
    magnetron.mergeNbt({ PersistenceRequired: 1 });
    magnetron.spawn();

    // 不清除整合包全局强化提供的永久抗性与力量；按 MC 原生规则由更强/更久的效果覆盖。
    // 同时保留本物品自己的 1 小时状态，避免将来全局强化调整后这只 MEK 丢失这些能力。
    // 等级按玩家可见等级书写：IV=3，XX=19。
    magnetron.potionEffects.add('minecraft:resistance', UDSD_GOUSHIFU_BUFF_DURATION, 3, false, false);
    magnetron.potionEffects.add('minecraft:regeneration', UDSD_GOUSHIFU_BUFF_DURATION, 3, false, false);
    magnetron.potionEffects.add('minecraft:fire_resistance', UDSD_GOUSHIFU_BUFF_DURATION, 0, false, false);
    magnetron.potionEffects.add('minecraft:strength', UDSD_GOUSHIFU_BUFF_DURATION, 19, false, false);

    // 第一次援军在磁控机兵生成完成后立刻到达。
    udsdGoushifuSummonSupport(server, magnetron);
}

function udsdGoushifuScheduleState() {
    if (!global.udsdGoushifuMagnetronSchedules) {
        global.udsdGoushifuMagnetronSchedules = {};
    }
    return global.udsdGoushifuMagnetronSchedules;
}

function udsdGoushifuSummonSupport(server, magnetron) {
    var level = magnetron.level;
    var dimension = String(level.dimension);
    var count = 3 + Math.floor(Math.random() * 7); // 3～9

    for (var i = 0; i < count; i++) {
        var entityId = Math.random() < 0.5
            ? 'alexscaves:notor'
            : 'alexscaves:teletor';
        var angle = Math.random() * 6.283185307179586;
        var radius = 2.0 + Math.random() * 6.0;
        var x = Number(magnetron.x) + Math.cos(angle) * radius;
        var y = Number(magnetron.y) + 1.0 + Math.random() * 3.0;
        var z = Number(magnetron.z) + Math.sin(angle) * radius;
        if (!isFinite(x) || !isFinite(y) || !isFinite(z)) continue;

        // 必须走 summon 指令且不提供实体 NBT，让 Alex's Caves 自行生成随机 NBT。
        server.runCommandSilent(
            'execute in ' + dimension + ' run summon ' + entityId + ' ' +
            x.toFixed(2) + ' ' + y.toFixed(2) + ' ' + z.toFixed(2)
        );
    }
}

function udsdGoushifuScheduleMagnetron(server, magnetron, token) {
    var uuid = String(magnetron.uuid);
    var data = magnetron.persistentData;
    var triggerCount = data.getInt(UDSD_GOUSHIFU_SUPPORT_COUNT);
    if (triggerCount >= UDSD_GOUSHIFU_SUPPORT_MAX_TRIGGERS) {
        delete udsdGoushifuScheduleState()[uuid];
        return;
    }

    var now = udsdGoushifuNow(server, magnetron.level);
    var next = data.getLong(UDSD_GOUSHIFU_NEXT_SUPPORT);
    // 旧存档可能使用不同的数值标签；异常的远期时间按一个召唤周期恢复。
    if (next <= 0 || next > now + UDSD_GOUSHIFU_SUPPORT_INTERVAL) {
        next = now + UDSD_GOUSHIFU_SUPPORT_INTERVAL;
        data.putLong(UDSD_GOUSHIFU_NEXT_SUPPORT, next);
    }

    var delay = Math.max(1, Math.floor(next - now));
    server.scheduleInTicks(delay, () => {
        var schedules = udsdGoushifuScheduleState();
        if (schedules[uuid] !== token) return;

        if (!magnetron.isAlive() || magnetron.isRemoved()) {
            delete schedules[uuid];
            return;
        }

        var current = udsdGoushifuNow(server, magnetron.level);
        var expected = data.getLong(UDSD_GOUSHIFU_NEXT_SUPPORT);
        if (current < expected) {
            udsdGoushifuScheduleMagnetron(server, magnetron, token);
            return;
        }

        var completed = data.getInt(UDSD_GOUSHIFU_SUPPORT_COUNT);
        if (completed >= UDSD_GOUSHIFU_SUPPORT_MAX_TRIGGERS) {
            delete schedules[uuid];
            return;
        }

        udsdGoushifuSummonSupport(server, magnetron);
        completed++;
        data.putInt(UDSD_GOUSHIFU_SUPPORT_COUNT, completed);

        if (completed >= UDSD_GOUSHIFU_SUPPORT_MAX_TRIGGERS) {
            delete schedules[uuid];
            return;
        }

        data.putLong(UDSD_GOUSHIFU_NEXT_SUPPORT, current + UDSD_GOUSHIFU_SUPPORT_INTERVAL);
        udsdGoushifuScheduleMagnetron(server, magnetron, token);
    });
}

// 新生成或区块重新加载时，按持久化的下一次召唤时间恢复调度。
EntityEvents.spawned('alexscaves:magnetron', event => {
    var magnetron = event.entity;
    if (!magnetron || !event.server) return;
    var data = magnetron.persistentData;
    if (!data.getBoolean(UDSD_GOUSHIFU_MEK_MARKER)) return;

    var completed = data.getInt(UDSD_GOUSHIFU_SUPPORT_COUNT);
    // 兼容旧版本已存在、但没有次数记录的 MEK 磁控机兵。
    if (completed < 1) {
        completed = 1;
        data.putInt(UDSD_GOUSHIFU_SUPPORT_COUNT, completed);
    }
    if (completed >= UDSD_GOUSHIFU_SUPPORT_MAX_TRIGGERS) return;

    var token = String(Date.now()) + ':' + String(Math.random());
    udsdGoushifuScheduleState()[String(magnetron.uuid)] = token;
    udsdGoushifuScheduleMagnetron(event.server, magnetron, token);
});

ItemEvents.rightClicked(UDSD_GOUSHIFU_MECHANICAL_PRAYER, event => {
    var level = event.level;
    var player = event.player;
    if (!level || !player || level.isClientSide()) return;

    if (player.getCooldowns().isOnCooldown(event.item.item)) {
        player.statusMessage = Text.yellow('机械祈愿正在冷却');
        return;
    }

    player.swing();
    var roll = Math.random();
    var cube = null;

    try {
        if (roll < 0.25) {
            cube = udsdGoushifuRandomCubeDefinition();
            player.give(udsdGoushifuCreateEnergyCube(cube, true));
            player.statusMessage = Text.green('祈愿成功：满电的' + cube.name);
        } else if (roll < 0.50) {
            cube = udsdGoushifuRandomCubeDefinition();
            player.give(udsdGoushifuCreateEnergyCube(cube, false));
            player.statusMessage = Text.gray('祈愿成功：空电的' + cube.name);
        } else {
            udsdGoushifuSpawnMekMagnetron(event.server, level, player);
        }
        player.getCooldowns().addCooldown(event.item.item, UDSD_GOUSHIFU_COOLDOWN);
    } catch (error) {
        console.error('[狗师傅的机械祈愿] 触发失败: ' + error);
        player.tell('§c[机械祈愿] MEK 没有回应，请让管理员检查服务器日志。');
    }
});
