// priority: 100
// UDSD / 统合防御·钢铁晨曦
// 2026-08-29 掉落物紧急诊断：纯事件式，无周期实体扫描。

let udsdDropDebugWindowStart = 0;
let udsdDropDebugWindowCount = 0;
let udsdDropDebugSeq = 0;

function udsdDropDebugCanLog(server) {
    let now = Number(server.tickCount || 0);
    if (now - udsdDropDebugWindowStart >= 200) {
        udsdDropDebugWindowStart = now;
        udsdDropDebugWindowCount = 0;
    }
    if (udsdDropDebugWindowCount >= 20) return false;
    udsdDropDebugWindowCount++;
    return true;
}

function udsdDropEntityStatus(level, uuid) {
    try {
        let e = level.getEntity(uuid);
        if (!e) return 'MISSING';
        return `PRESENT alive=${e.isAlive()} pos=(${e.x.toFixed(2)},${e.y.toFixed(2)},${e.z.toFixed(2)}) item=${e.item}`;
    } catch (err) {
        return `ERROR ${err}`;
    }
}

EntityEvents.spawned('minecraft:item', event => {
    let server = event.server;
    if (!server || !server.persistentData.getBoolean('udsdDropDebugEnabled')) return;
    if (!udsdDropDebugCanLog(server)) return;

    let e = event.entity;
    let level = e.level;
    let uuid = String(e.uuid);
    let seq = ++udsdDropDebugSeq;
    let itemText = String(e.item);
    let posText = `(${e.x.toFixed(2)},${e.y.toFixed(2)},${e.z.toFixed(2)})`;

    console.info(`[UDSD-DropDebug] SPAWN #${seq} uuid=${uuid} item=${itemText} pos=${posText} dim=${level.dimension}`);

    server.scheduleInTicks(1, () => {
        console.info(`[UDSD-DropDebug] +1t #${seq} ${udsdDropEntityStatus(level, uuid)}`);
    });
    server.scheduleInTicks(20, () => {
        console.info(`[UDSD-DropDebug] +20t #${seq} ${udsdDropEntityStatus(level, uuid)}`);
    });
    server.scheduleInTicks(220, () => {
        console.info(`[UDSD-DropDebug] +220t #${seq} ${udsdDropEntityStatus(level, uuid)}`);
    });
});

ServerEvents.commandRegistry(event => {
    let { commands: Commands } = event;

    event.register(
        Commands.literal('UDSD_dropdebug')
            .requires(src => src.hasPermission(2))
            .then(Commands.literal('status').executes(ctx => {
                let server = ctx.source.getServer();
                let data = server.persistentData.endgame;
                let endgameActive = !!(data && data.active);
                let extra = endgameActive
                    ? ` phase=${data.phase} intermission=${data.intermission} center=(${data.centerX},${data.centerY},${data.centerZ}) a1UUID=${data.a1UUID}`
                    : '';
                ctx.source.sendSuccess(`[UDSD-DropDebug] enabled=${server.persistentData.getBoolean('udsdDropDebugEnabled')}; endgame.active=${endgameActive}${extra}`, false);
                return 1;
            }))
            .then(Commands.literal('on').executes(ctx => {
                let server = ctx.source.getServer();
                server.persistentData.putBoolean('udsdDropDebugEnabled', true);
                ctx.source.sendSuccess('[UDSD-DropDebug] 已开启事件式掉落物生命周期日志（每10秒最多20个实体）。', false);
                return 1;
            }))
            .then(Commands.literal('off').executes(ctx => {
                let server = ctx.source.getServer();
                server.persistentData.putBoolean('udsdDropDebugEnabled', false);
                ctx.source.sendSuccess('[UDSD-DropDebug] 已关闭掉落物生命周期日志。', false);
                return 1;
            }))
            .then(Commands.literal('test').executes(ctx => {
                let player = ctx.source.getPlayer();
                if (!player) {
                    ctx.source.sendFailure('[UDSD-DropDebug] test 必须由游戏内玩家执行。');
                    return 0;
                }

                let server = ctx.source.getServer();
                let level = player.level;
                let test = level.createEntity('minecraft:item');
                if (!test) {
                    ctx.source.sendFailure('[UDSD-DropDebug] 无法创建测试 ItemEntity。');
                    return 0;
                }

                test.item = Item.of('minecraft:cobblestone', 1);
                test.setPosition(player.x, player.y + 1.25, player.z);
                test.mergeNbt({PickupDelay: 32767, CustomName: '{"text":"UDSD_DROP_TEST"}', CustomNameVisible: true});
                test.spawn();

                let uuid = String(test.uuid);
                ctx.source.sendSuccess(`[UDSD-DropDebug] 已生成测试掉落物 uuid=${uuid}；将检查 1t / 20t / 220t。`, false);

                server.scheduleInTicks(1, () => {
                    ctx.source.sendSuccess(`[UDSD-DropDebug] +1t ${udsdDropEntityStatus(level, uuid)}`, false);
                });
                server.scheduleInTicks(20, () => {
                    ctx.source.sendSuccess(`[UDSD-DropDebug] +20t ${udsdDropEntityStatus(level, uuid)}`, false);
                });
                server.scheduleInTicks(220, () => {
                    let e = level.getEntity(uuid);
                    ctx.source.sendSuccess(`[UDSD-DropDebug] +220t ${udsdDropEntityStatus(level, uuid)}`, false);
                    if (e) e.discard();
                });
                return 1;
            }))
    );
});
