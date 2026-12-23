// 卓越前线载具集装箱原生交互锁
//
// SBW 的撬棍收车会在客户端预测删除载具并发放集装箱。
// 这里在 Forge 原生实体交互层处理：
// - 客户端始终阻止本地预测，等待服务器权威结果；
// - 服务器仅在载具的 300 秒锁未到期时拒绝，到期后放行 SBW 原生逻辑。

const UDSD_SBW_NATIVE_LOCK_RESULT = Java.loadClass(
    'net.minecraft.world.InteractionResult'
);
const UDSD_SBW_NATIVE_LOCK_COMPONENT = Java.loadClass(
    'net.minecraft.network.chat.Component'
);
const UDSD_SBW_NATIVE_REGISTRIES = Java.loadClass(
    'net.minecraft.core.registries.BuiltInRegistries'
);

const UDSD_SBW_NATIVE_CROWBAR = 'superbwarfare:crowbar';
const UDSD_SBW_NATIVE_LOCK_KEY = 'udsdSbwRepackLockedUntil';
const UDSD_SBW_NATIVE_VEHICLE_CLASS =
    'com.atsuishio.superbwarfare.entity.vehicle.base.VehicleEntity';

// startup_scripts 执行时 SBW 的自定义注册表尚未准备完毕。
// 此处不能 Java.loadClass(VehicleEntity)，否则会提前触发其静态初始化并导致启动崩溃。
// 交互发生时实体类早已正常加载，沿继承链按类名判断即可安全识别所有载具子类。
function udsdSbwIsNativeVehicle(entity) {
    if (!entity) return false;

    let type = entity.getClass();
    while (type) {
        if (String(type.getName()) === UDSD_SBW_NATIVE_VEHICLE_CLASS) return true;
        type = type.getSuperclass();
    }
    return false;
}

function udsdSbwHandleNativeContainerInteraction(forgeEvent) {
    let player;
    let target;

    try {
        player = forgeEvent.getEntity();
        target = forgeEvent.getTarget();
    } catch (ignored) {
        return;
    }

    if (
        !player || !target ||
        !udsdSbwIsNativeVehicle(target) ||
        !player.isShiftKeyDown() ||
        String(
            UDSD_SBW_NATIVE_REGISTRIES.ITEM.getKey(
                player.getMainHandItem().getItem()
            )
        ) !== UDSD_SBW_NATIVE_CROWBAR
    ) return;

    let level = player.level;
    if (!level) return;

    // MultiPlayerGameMode 已在本地 Entity#interact 之前发送了交互包。
    // 因此客户端可以取消本地 SBW 预测，不会阻断服务器收到请求。
    if (level.isClientSide()) {
        forgeEvent.setCancellationResult(UDSD_SBW_NATIVE_LOCK_RESULT.SUCCESS);
        forgeEvent.setCanceled(true);
        return;
    }

    let now = Number(level.time);
    if (!Number.isFinite(now)) now = 0;
    let until = Number(target.getPersistentData().getLong(UDSD_SBW_NATIVE_LOCK_KEY));

    if (Number.isFinite(until) && until > now) {
        let seconds = Math.max(1, Math.ceil((until - now) / 20));
        player.displayClientMessage(
            UDSD_SBW_NATIVE_LOCK_COMPONENT.literal(
                '载具回收冷却中，暂时无法装箱（' + seconds + ' 秒）'
            ),
            true
        );
        forgeEvent.setCancellationResult(UDSD_SBW_NATIVE_LOCK_RESULT.SUCCESS);
        forgeEvent.setCanceled(true);
        return;
    }

    // 过期锁在 SBW 序列化载具前移除，不带入集装箱 NBT。
    target.getPersistentData().remove(UDSD_SBW_NATIVE_LOCK_KEY);
}

ForgeEvents.onEvent(
    'net.minecraftforge.event.entity.player.PlayerInteractEvent$EntityInteract',
    event => udsdSbwHandleNativeContainerInteraction(event)
);
