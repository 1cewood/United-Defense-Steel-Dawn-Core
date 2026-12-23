// priority: 0
// “包包子的静籁永恒”：记住使用位置，持续为没有离开该方块的玩家刷新增益。

const UDSD_BAOBAOZI_SILENT_ETERNITY = 'kubejs:baobaozi_silent_eternity';
const UDSD_BAOBAOZI_BUFF_TICKS = 300;  // 15 秒
const UDSD_BAOBAOZI_CHECK_TICKS = 200; // 10 秒
const UDSD_BAOBAOZI_COOLDOWN_TICKS = 1200; // 60 秒
const UDSD_BAOBAOZI_EFFECTS = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').MOB_EFFECT;
const UDSD_BAOBAOZI_RESOURCE_LOCATION = Java.loadClass('net.minecraft.resources.ResourceLocation');

function udsdBaobaoziNow(server) {
    try {
        let overworld = server.getLevel('minecraft:overworld');
        let time = Number(overworld.time);
        if (isFinite(time) && time >= 0) return time;
    } catch (error) {}

    let fallback = Number(server.tickCount || 0);
    return isFinite(fallback) && fallback >= 0 ? fallback : 0;
}

function udsdBaobaoziBlockCoordinate(value) {
    let number = Number(value);
    return isFinite(number) ? Math.floor(number) : 0;
}

function udsdBaobaoziGrantBuffs(player, includeUneasy) {
    if (!player || !player.potionEffects) return;

    // 不清理已有的永久或更强效果，交给原版覆盖规则处理。
    player.potionEffects.add(
        'minecraft:resistance',
        UDSD_BAOBAOZI_BUFF_TICKS,
        3,
        false,
        false
    ); // 抗性提升 IV
    player.potionEffects.add(
        'minecraft:regeneration',
        UDSD_BAOBAOZI_BUFF_TICKS,
        5,
        false,
        false
    ); // 生命恢复 VI
    player.potionEffects.add(
        'minecraft:invisibility',
        UDSD_BAOBAOZI_BUFF_TICKS,
        0,
        false,
        false
    );

    if (includeUneasy) {
        player.potionEffects.add(
            'spore:uneasy',
            UDSD_BAOBAOZI_BUFF_TICKS,
            0,
            false,
            false
        );
    }
}

function udsdBaobaoziCancelRegistration(player) {
    if (!player) return;

    let data = player.persistentData;
    data.udsdBaobaoziSilentRegistered = false;
    data.udsdBaobaoziSilentDimension = '';
    data.udsdBaobaoziSilentX = 0;
    data.udsdBaobaoziSilentY = 0;
    data.udsdBaobaoziSilentZ = 0;
    data.udsdBaobaoziSilentBuffCount = 0;
    data.udsdBaobaoziSilentNextCheck = 0;

    // 玩家离开原位置即结束本机制当前提供的全部效果。
    ['minecraft:resistance', 'minecraft:regeneration', 'minecraft:invisibility', 'spore:uneasy'].forEach(id => {
        let effect = UDSD_BAOBAOZI_EFFECTS.get(new UDSD_BAOBAOZI_RESOURCE_LOCATION(id));
        if (effect) player.removeEffect(effect);
    });
    player.statusMessage = Text.gray('你离开了原位置，静籁永恒已结束');
}

ItemEvents.rightClicked(UDSD_BAOBAOZI_SILENT_ETERNITY, event => {
    if (event.level && event.level.isClientSide()) return;

    let player = event.player;
    if (player.getCooldowns().isOnCooldown(event.item.item)) {
        player.statusMessage = Text.yellow('静籁永恒正在冷却');
        return;
    }

    let data = player.persistentData;
    let dimension = String(player.level.dimension);
    let x = udsdBaobaoziBlockCoordinate(player.x);
    let y = udsdBaobaoziBlockCoordinate(player.y);
    let z = udsdBaobaoziBlockCoordinate(player.z);

    data.udsdBaobaoziSilentRegistered = true;
    data.udsdBaobaoziSilentDimension = dimension;
    data.udsdBaobaoziSilentX = x;
    data.udsdBaobaoziSilentY = y;
    data.udsdBaobaoziSilentZ = z;
    data.udsdBaobaoziSilentBuffCount = 1;
    data.udsdBaobaoziSilentNextCheck =
        udsdBaobaoziNow(player.server) + UDSD_BAOBAOZI_CHECK_TICKS;

    udsdBaobaoziGrantBuffs(player, false);
    player.getCooldowns().addCooldown(
        event.item.item,
        UDSD_BAOBAOZI_COOLDOWN_TICKS
    );
    player.statusMessage = Text.gray(
        '已记住当前位置：' + x + ', ' + y + ', ' + z
    );
    player.swing();
});

// 每秒检查一次计时器；每名已使用玩家实际只会每 10 秒执行一次坐标判定。
ServerEvents.tick(event => {
    let server = event.server;
    if (Number(server.tickCount) % 20 !== 0) return;

    let now = udsdBaobaoziNow(server);
    server.players.forEach(player => {
        let data = player.persistentData;
        if (!data.udsdBaobaoziSilentRegistered) return;

        let nextCheck = Number(data.udsdBaobaoziSilentNextCheck || 0);
        if (isFinite(nextCheck) && nextCheck > now) return;
        data.udsdBaobaoziSilentNextCheck = now + UDSD_BAOBAOZI_CHECK_TICKS;

        let stillAtRegisteredPosition =
            String(player.level.dimension) === String(data.udsdBaobaoziSilentDimension || '') &&
            udsdBaobaoziBlockCoordinate(player.x) === Number(data.udsdBaobaoziSilentX) &&
            udsdBaobaoziBlockCoordinate(player.y) === Number(data.udsdBaobaoziSilentY) &&
            udsdBaobaoziBlockCoordinate(player.z) === Number(data.udsdBaobaoziSilentZ);
        if (!stillAtRegisteredPosition) {
            udsdBaobaoziCancelRegistration(player);
            return;
        }

        let buffCount = Math.max(1, Number(data.udsdBaobaoziSilentBuffCount || 1)) + 1;
        data.udsdBaobaoziSilentBuffCount = buffCount;
        udsdBaobaoziGrantBuffs(player, buffCount >= 2);
    });
});

BlockEvents.rightClicked(event => {
    if (event.level && event.level.isClientSide()) return;
    if (!event.item || String(event.item.id) !== UDSD_BAOBAOZI_SILENT_ETERNITY) return;
    event.player.statusMessage = Text.yellow('请右键空气记住当前位置');
});

ItemEvents.entityInteracted(UDSD_BAOBAOZI_SILENT_ETERNITY, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请右键空气记住当前位置');
});
