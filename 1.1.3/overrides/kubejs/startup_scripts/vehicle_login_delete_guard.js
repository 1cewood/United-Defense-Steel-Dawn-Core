// priority: 100
// DragonRise 1.4.1.01-hotfix1 会在玩家登录时删除当前维度内 LastDriver
// 等于该玩家 UUID 的所有 SBW VehicleEntity。这里仅在同一次 Forge 事件分发期间
// 临时改写同步字段，并在 LOWEST 阶段原样恢复；不序列化/重载整车 NBT，也不复制实体。
// 本脚本注册原生 Forge 监听器，修改后必须完整重启游戏/服务端。

const UDSD_VLDG_EVENT_PRIORITY = Java.loadClass('net.minecraftforge.eventbus.api.EventPriority');
const UDSD_VLDG_LOGIN_EVENT = Java.loadClass('net.minecraftforge.event.entity.player.PlayerEvent$PlayerLoggedInEvent');
const UDSD_VLDG_ARRAY_LIST = Java.loadClass('java.util.ArrayList');
const UDSD_VLDG_HASH_MAP = Java.loadClass('java.util.HashMap');

// VehicleEntity 的静态初始化会读取 SBW 的注册对象，不能在 KubeJS 启动阶段加载。
// 首次玩家登录发生在模组注册完成后，此时再解析并缓存该类。
let UDSD_VLDG_VEHICLE = null;

function udsdVldgVehicleClass() {
    if (UDSD_VLDG_VEHICLE == null) {
        UDSD_VLDG_VEHICLE = Java.loadClass('com.atsuishio.superbwarfare.entity.vehicle.base.VehicleEntity');
    }
    return UDSD_VLDG_VEHICLE;
}

// 只保存本次进程、本次登录事件里实际改过的实体引用。不会写入世界或玩家数据。
const UDSD_VLDG_PENDING = new UDSD_VLDG_HASH_MAP();

function udsdVldgSentinel(playerUuid) {
    // SBW 正常写入的是标准 UUID 字符串，此值不可能由正常驾驶流程产生。
    return '__udsd_login_delete_guard__:' + playerUuid;
}

function udsdVldgRestore(playerUuid, vehicles) {
    if (vehicles == null) return true;
    let sentinel = udsdVldgSentinel(playerUuid);
    let ok = true;
    for (let i = 0; i < vehicles.size(); i++) {
        let vehicle = vehicles.get(i);
        try {
            // 仅恢复仍处于本脚本临时值的实体；若其他逻辑已合法改值，绝不覆盖。
            if (vehicle != null && String(vehicle.getLastDriverUUID()) === sentinel) {
                vehicle.setLastDriverUUID(playerUuid);
            }
        } catch (error) {
            ok = false;
            console.error('[UDSD][VehicleLoginGuard] restore failed for player ' + playerUuid + ': ' + error);
        }
    }
    return ok;
}

const UDSD_VLDG_FORGE_BUS = ForgeEvents.eventBus();

// HIGHEST 明确早于 DragonRise 未声明优先级的 NORMAL 删除监听器。
UDSD_VLDG_FORGE_BUS.addListener(UDSD_VLDG_EVENT_PRIORITY.HIGHEST, false, UDSD_VLDG_LOGIN_EVENT, event => {
    let player = event.getEntity();
    let playerUuid = String(player.uuid);
    let previous = UDSD_VLDG_PENDING.get(playerUuid);
    if (previous != null && udsdVldgRestore(playerUuid, previous)) {
        UDSD_VLDG_PENDING.remove(playerUuid);
    }

    let protectedVehicles = new UDSD_VLDG_ARRAY_LIST();
    let sentinel = udsdVldgSentinel(playerUuid);
    try {
        let vehicleClass = udsdVldgVehicleClass();
        // 与问题监听器保持相同作用域：只检查登录玩家当前 ServerLevel 的已加载实体。
        let entities = player.level.getAllEntities().iterator();
        while (entities.hasNext()) {
            let vehicle = entities.next();
            if (!(vehicle instanceof vehicleClass) || !vehicle.isAlive()) continue;
            if (String(vehicle.getLastDriverUUID()) !== playerUuid) continue;

            // 先记录引用再改字段；即使单车 setter 异常，也不会丢失已处理实体的恢复路径。
            protectedVehicles.add(vehicle);
            vehicle.setLastDriverUUID(sentinel);
        }
    } catch (error) {
        console.error('[UDSD][VehicleLoginGuard] protect failed for player ' + playerUuid + ': ' + error);
    }

    if (!protectedVehicles.isEmpty()) {
        UDSD_VLDG_PENDING.put(playerUuid, protectedVehicles);
        console.info('[UDSD][VehicleLoginGuard] protected ' + protectedVehicles.size() +
            ' vehicle(s) during login of ' + player.getName().getString());
    }
});

// LOWEST 明确晚于 DragonRise 的 NORMAL 删除监听器，并在同一次同步事件调用栈内恢复。
UDSD_VLDG_FORGE_BUS.addListener(UDSD_VLDG_EVENT_PRIORITY.LOWEST, false, UDSD_VLDG_LOGIN_EVENT, event => {
    let playerUuid = String(event.getEntity().uuid);
    let vehicles = UDSD_VLDG_PENDING.get(playerUuid);
    if (vehicles == null) return;
    if (udsdVldgRestore(playerUuid, vehicles)) {
        UDSD_VLDG_PENDING.remove(playerUuid);
    }
});
