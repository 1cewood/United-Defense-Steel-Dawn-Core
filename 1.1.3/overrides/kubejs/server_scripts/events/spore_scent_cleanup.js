// Spore 支援孢气反制：手持 PCI 左键挥动时，主动沿玩家视线寻找并清除 Scent。
// ScentEntity 原生 hurt() 固定返回 false，且不会稳定触发普通 AttackEntityEvent，
// 因此这里使用服务端 firstLeftClicked + 手动视线检测；按需求不检查墙体遮挡。

const UDSD_PCI_SCENT_AABB = Java.loadClass('net.minecraft.world.phys.AABB');
const UDSD_PCI_SCENT_RANGE = 5.0;
const UDSD_PCI_SCENT_HIT_RADIUS = 1.75;

function udsdPciLookVector(player) {
    try {
        let look = player.getLookAngle();
        let x = Number(look.x);
        let y = Number(look.y);
        let z = Number(look.z);
        if ([x, y, z].every(Number.isFinite)) return { x: x, y: y, z: z };
    } catch (ignored) {}

    // 映射/API 异常时由服务端同步的 yaw/pitch 回退计算。
    let yaw = Number(player.yaw || 0) * 3.141592653589793 / 180;
    let pitch = Number(player.pitch || 0) * 3.141592653589793 / 180;
    if (!isFinite(yaw) || !isFinite(pitch)) return null;
    let cosPitch = Math.cos(pitch);
    return {
        x: -Math.sin(yaw) * cosPitch,
        y: -Math.sin(pitch),
        z: Math.cos(yaw) * cosPitch
    };
}

function udsdFindLookedAtScent(player, level) {
    let eyeX = Number(player.x);
    let eyeY = Number(player.getEyeY());
    let eyeZ = Number(player.z);
    let look = udsdPciLookVector(player);
    if (!look || !isFinite(eyeX) || !isFinite(eyeY) || !isFinite(eyeZ)) return null;
    let range = UDSD_PCI_SCENT_RANGE;
    let padding = UDSD_PCI_SCENT_HIT_RADIUS;
    let endX = eyeX + look.x * range;
    let endY = eyeY + look.y * range;
    let endZ = eyeZ + look.z * range;

    let scanBox = new UDSD_PCI_SCENT_AABB(
        Math.min(eyeX, endX) - padding,
        Math.min(eyeY, endY) - padding,
        Math.min(eyeZ, endZ) - padding,
        Math.max(eyeX, endX) + padding,
        Math.max(eyeY, endY) + padding,
        Math.max(eyeZ, endZ) + padding
    );

    let best = null;
    let bestForward = range + 1;
    let radiusSq = padding * padding;

    level.getEntitiesWithin(scanBox).forEach(entity => {
        if (!entity || !entity.isAlive() || String(entity.type) !== 'spore:scent') return;

        // Scent 的可见云团高于实体脚点；以脚点上方 0.5 格作为手动命中中心。
        let relX = Number(entity.x) - eyeX;
        let relY = Number(entity.y) + 0.5 - eyeY;
        let relZ = Number(entity.z) - eyeZ;
        let forward = relX * look.x + relY * look.y + relZ * look.z;
        if (!Number.isFinite(forward) || forward < 0 || forward > range) return;

        let distanceSq = relX * relX + relY * relY + relZ * relZ;
        let perpendicularSq = Math.max(0, distanceSq - forward * forward);
        if (perpendicularSq > radiusSq || forward >= bestForward) return;

        best = entity;
        bestForward = forward;
    });

    return best;
}

ItemEvents.firstLeftClicked(event => {
    let player = event.player;
    let level = event.level;
    let stack = event.item;
    if (!player || !level || level.isClientSide()) return;
    if (!stack || stack.isEmpty() || String(stack.id) !== 'spore:pci') return;

    let tag = stack.getOrCreateTag();
    let charge = Number(tag.getInt('charge'));
    if (!Number.isFinite(charge) || charge < 5) return;

    let target = udsdFindLookedAtScent(player, level);
    if (!target) return;

    let tx = Number(target.x);
    let ty = Number(target.y) + 0.5;
    let tz = Number(target.z);

    target.discard();
    tag.putInt('charge', Math.max(0, Math.floor(charge) - 5));
    try { player.inventory.setChanged(); } catch (ignored) {}

    level.spawnParticles('minecraft:snowflake', true, tx, ty, tz, 35, 0.8, 0.5, 0.8, 0.08);
    level.spawnParticles('minecraft:poof', true, tx, ty, tz, 12, 0.5, 0.3, 0.5, 0.04);
    player.playSound('minecraft:block.glass.break', 0.8, 1.7);
    player.playSound('minecraft:item.bucket.empty_powder_snow', 0.7, 1.2);
});
