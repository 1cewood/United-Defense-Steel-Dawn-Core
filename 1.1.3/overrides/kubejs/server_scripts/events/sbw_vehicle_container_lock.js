// 卓越前线载具集装箱状态锁
//
// 载具从普通集装箱放出后，需等待 300 秒才能再装箱。
// 幸运集装箱不触发此锁定。
// 不修改电量、生命值、物品栏、弹药、模块或其他载具 NBT。

const UDSD_SBW_CONTAINER_LOCK_VEHICLE = Java.loadClass(
    'com.atsuishio.superbwarfare.entity.vehicle.base.VehicleEntity'
);

const UDSD_SBW_REPACK_DELAY_TICKS = 300 * 20;
const UDSD_SBW_REPACK_LOCK_KEY = 'udsdSbwRepackLockedUntil';
const UDSD_SBW_LOCKED_CONTAINER_BLOCK = 'superbwarfare:container';

function udsdSbwContainerRaw(entity) {
    return entity && entity.minecraftEntity ? entity.minecraftEntity : entity;
}

function udsdSbwContainerIsVehicle(entity) {
    let raw = udsdSbwContainerRaw(entity);
    return raw != null && raw instanceof UDSD_SBW_CONTAINER_LOCK_VEHICLE;
}

function udsdSbwContainerNow(vehicle) {
    let time = Number(vehicle.level.time);
    return Number.isFinite(time) ? Math.floor(time) : 0;
}

// SBW 将载具加入世界时，集装箱方块尚未删除，
// 因此可以精确区分集装箱出车与指令/任务/装配台生成。
EntityEvents.spawned(event => {
    let vehicle = udsdSbwContainerRaw(event.entity);
    if (!udsdSbwContainerIsVehicle(vehicle) || event.level.isClientSide()) return;

    let block = event.level.getBlock(
        vehicle.getBlockX(),
        vehicle.getBlockY(),
        vehicle.getBlockZ()
    );
    if (!block || String(block.id) !== UDSD_SBW_LOCKED_CONTAINER_BLOCK) return;

    vehicle.persistentData.putLong(
        UDSD_SBW_REPACK_LOCK_KEY,
        udsdSbwContainerNow(vehicle) + UDSD_SBW_REPACK_DELAY_TICKS
    );
});
