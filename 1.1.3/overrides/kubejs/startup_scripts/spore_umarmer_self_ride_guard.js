// priority: 100
// Spore 2.2.0j Umarmer 自乘骑崩溃保护 + S 炮塔搬运黑名单。
//
// Umarmer$GrabTarget 会让当前攻击目标 startRiding(Umarmer)。极少数情况下攻击目标
// 会错误地变成 Umarmer 自身，使同一实体同时成为自己的 vehicle 和 passenger；随后
// Entity#getSelfAndPassengers 递归展开，最终以 StackOverflowError 崩溃整个服务端。
//
// 本保护分三层：
// 1. 在可取消的 EntityMountEvent 中直接拒绝实体骑乘自身，并拒绝任何
//    silence_s_defense_tower 实体成为 Spore 实体的乘客；
// 2. 在 Forge 最终目标变更阶段拒绝 Umarmer 把自身设为攻击目标；
// 3. 在 LevelTick START（实体 tick 前）检查已加载 Umarmer，解除已经形成的自循环。
// 若原版 stopRiding/ejectPassengers 无法解除损坏关系，则仅丢弃该异常 Umarmer。
// 修改本文件后必须完整重启游戏/服务端，/reload 不会重载 startup_scripts。

const UDSD_USRG_EVENT_PRIORITY = Java.loadClass('net.minecraftforge.eventbus.api.EventPriority');
const UDSD_USRG_MOUNT_EVENT = Java.loadClass('net.minecraftforge.event.entity.EntityMountEvent');
const UDSD_USRG_TARGET_EVENT = Java.loadClass('net.minecraftforge.event.entity.living.LivingChangeTargetEvent');

// 使用 Rhino 原生容器和按索引遍历。不要遍历 WeakHashMap.keySet()：Java 21 会拒绝
// Rhino 反射调用包私有 WeakHashMap$KeyIterator.next()，从而在 LevelTick START 崩服。
// 已死亡、已移除或已卸载的实体会在每个维度 tick 前从数组中清除，不长期持有引用。
const UDSD_USRG_TRACKED = [];
const UDSD_USRG_LAST_WARN = {};

function udsdUsrgIsUmarmer(entity) {
    return entity != null && String(entity.type) === 'spore:umarmed';
}

function udsdUsrgIsSporeEntity(entity) {
    return entity != null && String(entity.type).startsWith('spore:');
}

function udsdUsrgIsSTurretEntity(entity) {
    return entity != null && String(entity.type).startsWith('silence_s_defense_tower:');
}

function udsdUsrgSameEntity(left, right) {
    if (left == null || right == null) return false;
    if (left === right) return true;

    try {
        return Number(left.getId()) === Number(right.getId()) &&
            left.getUUID().equals(right.getUUID());
    } catch (ignored) {
        return false;
    }
}

function udsdUsrgHasSelfPassenger(entity) {
    let passengers = entity.getPassengers();
    for (let i = 0; i < passengers.size(); i++) {
        if (udsdUsrgSameEntity(entity, passengers.get(i))) return true;
    }
    return false;
}

function udsdUsrgPosition(entity) {
    try {
        return `${Math.floor(Number(entity.x))},${Math.floor(Number(entity.y))},${Math.floor(Number(entity.z))}`;
    } catch (ignored) {
        return '<unknown>';
    }
}

function udsdUsrgWarnKey(entity) {
    try { return String(entity.getUUID()); } catch (ignored) { return String(entity.uuid); }
}

function udsdUsrgShouldWarn(entity) {
    let now = 0;
    try { now = Number(entity.level.getGameTime()); } catch (ignored) {}

    let key = udsdUsrgWarnKey(entity);
    let previous = UDSD_USRG_LAST_WARN[key];
    if (previous != null && now - Number(previous) < 200) return false;
    UDSD_USRG_LAST_WARN[key] = now;
    return true;
}

function udsdUsrgRepairSelfRide(entity, source) {
    if (!udsdUsrgIsUmarmer(entity) || !entity.isAlive()) return false;

    let selfVehicle = false;
    let selfPassenger = false;
    try {
        selfVehicle = udsdUsrgSameEntity(entity, entity.getVehicle());
        selfPassenger = udsdUsrgHasSelfPassenger(entity);
    } catch (error) {
        console.error(`[UDSD][UmarmerSelfRideGuard] 乘骑关系检查失败 uuid=${entity.uuid}: ${error}`);
        return false;
    }

    if (!selfVehicle && !selfPassenger) return false;

    let position = udsdUsrgPosition(entity);
    try {
        // 正常路径：stopRiding 会让 vehicle 移除自己这名 passenger。
        if (selfVehicle) entity.stopRiding();
        // 仅在已确认损坏时执行；同时清理可能残留的自 passenger 引用。
        if (udsdUsrgHasSelfPassenger(entity)) entity.ejectPassengers();
        try { entity.setPinned(false); } catch (ignored) {}
        try {
            if (udsdUsrgSameEntity(entity, entity.getTarget())) entity.setTarget(null);
        } catch (ignored) {}

        let stillBroken = udsdUsrgSameEntity(entity, entity.getVehicle()) ||
            udsdUsrgHasSelfPassenger(entity);
        if (!stillBroken) {
            console.warn(
                `[UDSD][UmarmerSelfRideGuard] 已解除 Umarmer 自循环乘骑` +
                ` source=${source} uuid=${entity.uuid} pos=${position}`
            );
            return true;
        }
    } catch (error) {
        console.error(
            `[UDSD][UmarmerSelfRideGuard] 自循环解除异常` +
            ` source=${source} uuid=${entity.uuid} pos=${position}: ${error}`
        );
    }

    // 保服优先：只删除这一只已损坏实体，避免其递归关系再次击穿服务端。
    try {
        entity.discard();
        console.error(
            `[UDSD][UmarmerSelfRideGuard] 无法安全解除，已丢弃异常 Umarmer` +
            ` source=${source} uuid=${entity.uuid} pos=${position}`
        );
        return true;
    } catch (discardError) {
        console.error(
            `[UDSD][UmarmerSelfRideGuard] 丢弃异常 Umarmer 失败` +
            ` uuid=${entity.uuid} pos=${position}: ${discardError}`
        );
        return false;
    }
}

const UDSD_USRG_FORGE_BUS = ForgeEvents.eventBus();

// startRiding 写入 vehicle/passengers 之前会发布此可取消事件，这是最直接的故障拦截点。
// Umarmer、强化 Busser 等抓取 AI 都让目标 startRiding(怪物)，所以在这里按命名空间
// 拦截一次即可覆盖所有同类 Spore 怪物，同时不影响玩家及其他模组的正常骑乘。
UDSD_USRG_FORGE_BUS.addListener(
    UDSD_USRG_EVENT_PRIORITY.LOWEST,
    false,
    UDSD_USRG_MOUNT_EVENT,
    event => {
        if (!event.isMounting()) return;

        let mounting = event.getEntityMounting();
        let mounted = event.getEntityBeingMounted();
        let selfRide = udsdUsrgIsUmarmer(mounting) && udsdUsrgSameEntity(mounting, mounted);
        let sTurretCaptured = udsdUsrgIsSTurretEntity(mounting) && udsdUsrgIsSporeEntity(mounted);
        if (!selfRide && !sTurretCaptured) return;

        event.setCanceled(true);
        if (selfRide) try { mounting.setPinned(false); } catch (ignored) {}
        if (sTurretCaptured && udsdUsrgIsUmarmer(mounted)) {
            try { mounted.setPinned(false); } catch (ignored) {}
        }
        if (udsdUsrgShouldWarn(mounting)) {
            if (sTurretCaptured) {
                console.warn(
                    `[UDSD][SporeCarryGuard] 已阻止 Spore 怪物抱起 S 炮塔` +
                    ` turret=${mounting.type} carrier=${mounted.type}` +
                    ` turret_uuid=${mounting.uuid} pos=${udsdUsrgPosition(mounting)}`
                );
                return;
            }
            console.warn(
                `[UDSD][UmarmerSelfRideGuard] 已取消 Umarmer 骑乘自身` +
                ` uuid=${mounting.uuid} pos=${udsdUsrgPosition(mounting)}`
            );
        }
    }
);

// LOWEST 可看到其他监听器处理后的最终目标值，并在 setTarget 返回前清除自目标。
UDSD_USRG_FORGE_BUS.addListener(
    UDSD_USRG_EVENT_PRIORITY.LOWEST,
    false,
    UDSD_USRG_TARGET_EVENT,
    event => {
        let entity = event.getEntity();
        let newTarget = event.getNewTarget();
        if (!udsdUsrgIsUmarmer(entity) || !udsdUsrgSameEntity(entity, newTarget)) return;

        event.setNewTarget(null);
        try { entity.setPinned(false); } catch (ignored) {}
        if (udsdUsrgShouldWarn(entity)) {
            console.warn(
                `[UDSD][UmarmerSelfRideGuard] 已阻止 Umarmer 将自身设为攻击目标` +
                ` uuid=${entity.uuid} pos=${udsdUsrgPosition(entity)}`
            );
        }
    }
);

// 捕获之后可能参与 tick 的 Umarmer；启动脚本早于世界加载注册，不会漏掉存档实体。
ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityJoinLevelEvent', event => {
    let entity = event.getEntity();
    let level = event.getLevel();
    if (!level || level.isClientSide() || !udsdUsrgIsUmarmer(entity)) return;

    // 正常情况下只触发一次；去重可避免其他模组重复发布加入事件时重复检查。
    let tracked = false;
    for (let i = 0; i < UDSD_USRG_TRACKED.length; i++) {
        if (udsdUsrgSameEntity(UDSD_USRG_TRACKED[i], entity)) {
            tracked = true;
            break;
        }
    }
    if (!tracked) UDSD_USRG_TRACKED.push(entity);
    udsdUsrgRepairSelfRide(entity, 'entity_join');
});

// 仅遍历已追踪的 Umarmer，不扫描世界中的全部实体。倒序遍历允许安全 splice。
ForgeEvents.onEvent('net.minecraftforge.event.TickEvent$LevelTickEvent', function udsdUsrgLevelTick(event) {
    if (UDSD_USRG_TRACKED.length === 0 || String(event.phase) !== 'START') return;

    let level = event.level;
    if (!level || level.isClientSide()) return;

    let dimension = String(level.dimension);
    for (let i = UDSD_USRG_TRACKED.length - 1; i >= 0; i--) {
        let entity = UDSD_USRG_TRACKED[i];
        if (entity == null || !entity.isAlive() || entity.isRemoved()) {
            if (entity != null) delete UDSD_USRG_LAST_WARN[udsdUsrgWarnKey(entity)];
            UDSD_USRG_TRACKED.splice(i, 1);
            continue;
        }
        // Rhino 对同一 Java 对象的包装器身份不作保证，用维度键比较所属 Level。
        if (String(entity.level.dimension) !== dimension) continue;
        udsdUsrgRepairSelfRide(entity, 'level_tick_start');
    }
});
