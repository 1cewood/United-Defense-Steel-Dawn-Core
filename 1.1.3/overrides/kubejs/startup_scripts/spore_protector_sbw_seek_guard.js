// Spore 2.2.0j + SBW 0.8.9，客户端启动脚本。更改后需完整重启客户端。
// Spore 的 LivingTick 在判断 ServerPlayer 前就会读 Mob.getTarget()。
// SBW 在这个 getter 中遍历目标附近的实体。客户端守护者不需要这份 AI 目标。
// 在 Forge 写入前清空目标，避免再次调用 getTarget 或递归调用 setTarget。
// 单人游戏的集成服务器也会收到此事件，必须按实体所在的逻辑端判断。
const UDSD_PROTECTOR_TARGET_EVENT = Java.loadClass('net.minecraftforge.event.entity.living.LivingChangeTargetEvent');
const UDSD_PROTECTOR_TARGET_TYPE = Java.loadClass('net.minecraftforge.event.entity.living.LivingChangeTargetEvent$LivingTargetType');
const UDSD_PROTECTOR_PRIORITY = Java.loadClass('net.minecraftforge.eventbus.api.EventPriority');

ForgeEvents.eventBus().addListener(
    UDSD_PROTECTOR_PRIORITY.LOWEST, false, UDSD_PROTECTOR_TARGET_EVENT,
    event => {
        let mob = event.getEntity();
        if (!mob.level.isClientSide() || String(mob.type) !== 'spore:protector') return;
        if (event.getNewTarget() != null && UDSD_PROTECTOR_TARGET_TYPE.MOB_TARGET.equals(event.getTargetType())) {
            event.setNewTarget(null);
        }
    }
);
