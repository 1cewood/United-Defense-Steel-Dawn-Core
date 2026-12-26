// priority: 50
// 只管理本包炮兵/竞技场发射的弹体。Life 是 SBW 原生飞行 tick，
// 另一条时钟跨卸载/重启有效，区块停止实体 tick 时不会延长这枚弹的期限。
const UDSD_SHOT_CM = Java.loadClass('com.atsuishio.superbwarfare.entity.projectile.MediumRocketEntity$Type').CM;
const UDSD_SHOT_ROCKET = 'superbwarfare:medium_rocket';
const UDSD_SHOT_AP = 'superbwarfare:cannon_shell';
const UDSD_SHOT_CHILD = 'superbwarfare:gun_grenade';
const udsdShotParents = {};
const udsdShotDeadlines = {};
let udsdShotReindex = true;
const udsdShotsBeforeReindex = new Set();

global.udsdArmMobShot = function(entity, ticks, clusterCount, aa) {
    let d = entity.persistentData;
    let life = Math.max(1, Math.ceil(ticks));
    d.putLong('udsdShotUntil', Number(entity.level.time) + life);
    if (clusterCount) d.putInt('udsdShotCluster', clusterCount);
    if (aa) d.putBoolean('udsdShotAA', true);
    if (String(entity.type) === 'superbwarfare:taser_bullet') {
        d.putInt('udsdShotWire', entity.getWireLength());
    } else if (String(entity.type).startsWith('superbwarfare:')) {
        // FastThrowableProjectile 存 Life 但不存 gravityValue。CM 也不存类型、数量或散布角。
        d.putFloat('udsdShotGravity', entity.getGravityValue());
        entity.setLife(life);
    }
};

global.udsdArenaShotLife = function(source, target, speed) {
    let dx = target.x - source.x, dy = target.y - source.y, dz = target.z - source.z;
    return Math.min(128, Math.max(16, Math.ceil(Math.sqrt(dx * dx + dy * dy + dz * dz) / speed) + 8));
};

// 原生集束和穿透时，SBW 在移除母弹之前生成新实体，只传递 owner，不传递 KJS 标记。
// 集束与母弹同点，续弹应在母弹一个步长内且原生已扣除了飞行时间。未确认来源一律跳过。
function udsdShotInherit(entity, type, now) {
    let child = type === UDSD_SHOT_CHILD;
    let owner = entity.getOwner();
    if (!owner && !child) return false;
    let key = owner ? String(owner.uuid) : '';
    let shots = udsdShotParents[key];
    // 飞行中发射者可能死亡或卸载。无 owner 时只允许唯一同点 CM，不能按近邻猜测穿透弹。
    if (!owner && child) {
        shots = [];
        Object.keys(udsdShotParents).forEach(k => {
            udsdShotParents[k].forEach(rec => {
                let p = rec.entity;
                if (rec.cluster && !p.isRemoved() && String(p.level.dimension) === String(entity.level.dimension) &&
                    p.x === entity.x && p.y === entity.y && p.z === entity.z) shots.push(rec);
            });
        });
        if (shots.length !== 1) return false;
    }
    if (!shots) return false;
    let best = null, bestSq = Infinity;
    for (let i = 0; i < shots.length; i++) {
        let rec = shots[i], p = rec.entity;
        if (p.isRemoved() || String(p.level.dimension) !== String(entity.level.dimension)) continue;
        if (child ? !rec.cluster : (rec.cluster || rec.type !== type)) continue;
        let dx = entity.x - p.x, dy = entity.y - p.y, dz = entity.z - p.z;
        let sq = dx * dx + dy * dy + dz * dz;
        if (sq > (child ? 0.000001 : 64) || sq >= bestSq) continue;
        if (!child && (entity.getLifeValue() > rec.until - now + 2 || entity.getLifeValue() > p.getLifeValue())) continue;
        best = rec;
        bestSq = sq;
    }
    if (!best) return false;
    let src = best.entity.persistentData, d = entity.persistentData;
    if (src.getBoolean('udsdSporeArtilleryProjectile')) d.putBoolean('udsdSporeArtilleryProjectile', true);
    if (src.contains('udsdArenaV2ArenaId')) {
        d.putString('udsdArenaV2ArenaId', src.getString('udsdArenaV2ArenaId'));
        d.putInt('udsdArenaV2CleanupGeneration', src.getInt('udsdArenaV2CleanupGeneration'));
    }
    global.udsdArmMobShot(entity, child ? 28 : Math.min(entity.getLifeValue(), best.until - now));
    return true;
}

function udsdShotWatch(entity, server, type, reindex) {
    let d = entity.persistentData;
    let now = Number(entity.level.time);
    if (!d.contains('udsdShotUntil')) {
        if (reindex || !udsdShotInherit(entity, type, now)) return true;
    }
    let until = Number(d.getLong('udsdShotUntil'));
    let remaining = until - now;
    if (remaining <= 0) {
        entity.discard();
        return false;
    }
    let nativeLife = type.startsWith('superbwarfare:') && type !== 'superbwarfare:taser_bullet';
    let cluster = d.getInt('udsdShotCluster');
    if (!reindex && nativeLife) {
        entity.setLife(remaining);
        if (d.contains('udsdShotGravity')) entity.setGravityValue(d.getFloat('udsdShotGravity'));
        if (cluster) {
            entity.setType(UDSD_SHOT_CM);
            entity.setSpreadAmount(cluster);
            entity.setSpreadAngle(15);
        }
        if (d.getBoolean('udsdShotAA')) entity.antiAir(true);
    }
    if (!reindex && d.contains('udsdShotWire')) entity.setWireLength(d.getInt('udsdShotWire'));

    // 首轮扫描前的入场事件已经登记过弹体，重复登记会把唯一同点母弹误判成多枚。
    if (udsdShotReindex) udsdShotsBeforeReindex.add(String(entity.uuid));
    let rec = {entity: entity, type: type, until: until, cluster: cluster};
    if (type === UDSD_SHOT_ROCKET || type === UDSD_SHOT_AP) {
        let owner = entity.getOwner();
        rec.owner = owner ? String(owner.uuid) : '';
        if (!udsdShotParents[rec.owner]) udsdShotParents[rec.owner] = [];
        udsdShotParents[rec.owner].push(rec);
    }
    // SBW 在 age > Life 才结算爆炸。再留一 tick 对齐生成与服务端 tick 的先后顺序。
    let deadline = Number(server.tickCount) + remaining + (nativeLife ? 2 : 0);
    if (!udsdShotDeadlines[deadline]) udsdShotDeadlines[deadline] = [];
    udsdShotDeadlines[deadline].push(rec);
    return true;
}

EntityEvents.spawned(event => {
    if (event.level.isClientSide()) return;
    let entity = event.entity, type = String(entity.type);
    if (type !== UDSD_SHOT_CHILD && type !== UDSD_SHOT_ROCKET && type !== UDSD_SHOT_AP &&
        !entity.persistentData.contains('udsdShotUntil')) return;
    if (!udsdShotWatch(entity, event.server, type, false)) event.cancel();
});

ServerEvents.tick(event => {
    let server = event.server;
    if (udsdShotReindex) {
        // /reload 后只重建一次尚在世界中的弹体索引，不重置原生年龄或寿命。
        udsdShotReindex = false;
        server.getEntities().forEach(entity => {
            if (entity.persistentData.contains('udsdShotUntil') && !udsdShotsBeforeReindex.has(String(entity.uuid))) {
                udsdShotWatch(entity, server, String(entity.type), true);
            }
        });
        udsdShotsBeforeReindex.clear();
    }
    let tick = Number(server.tickCount), due = udsdShotDeadlines[tick];
    if (!due) return;
    delete udsdShotDeadlines[tick];
    due.forEach(rec => {
        if (rec.owner !== undefined) {
            let list = udsdShotParents[rec.owner];
            let i = list.indexOf(rec);
            if (i >= 0) list.splice(i, 1);
            if (!list.length) delete udsdShotParents[rec.owner];
        }
        // 常规 SBW 弹此时已经由原生结算。仅回收卡在边界的残留和无 Life 接口的弹体。
        // 已卸载的不取区块，下次入场按绝对期限处理。
        if (!rec.entity.isRemoved()) rec.entity.discard();
    });
});
