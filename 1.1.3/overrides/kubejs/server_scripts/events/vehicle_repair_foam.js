const UDSD_FOAM_CAPSULE = 'kubejs:vehicle_repair_foam_capsule';
const UDSD_FOAM_GENERATOR = 'kubejs:vehicle_repair_foam_generator';
const UDSD_FOAM_VEHICLE = Java.loadClass('com.atsuishio.superbwarfare.entity.vehicle.base.VehicleEntity');
const UDSD_FOAM_AABB = Java.loadClass('net.minecraft.world.phys.AABB');
const UDSD_FOAM_CAPSULE_RADIUS = 8;
const UDSD_FOAM_CAPSULE_COOLDOWN_TICKS = 1200;
const UDSD_FOAM_EFFECT_TICKS = 600;
const UDSD_FOAM_ABSORPTION_POINTS = 40;
const UDSD_FOAM_ABSORPTION_AMPLIFIER = 9;
const UDSD_FOAM_GENERATOR_INTERVAL = 100;
const UDSD_FOAM_GENERATOR_HALF_SIZE = 2.5;
const UDSD_FOAM_GENERATOR_TARGET_LIMIT = 4;

function udsdFoamDistanceToSqr(entity, x, y, z) {
    const dx = Number(entity.x) - x;
    const dy = Number(entity.y) - y;
    const dz = Number(entity.z) - z;
    return dx * dx + dy * dy + dz * dz;
}

function udsdFindFoamVehicles(level, x, y, z, halfSize, contains) {
    const box = new UDSD_FOAM_AABB(x - halfSize, y - halfSize, z - halfSize, x + halfSize, y + halfSize, z + halfSize);
    const targets = [];
    level.getEntitiesWithin(box).forEach(vehicle => {
        if (!(vehicle instanceof UDSD_FOAM_VEHICLE) || !vehicle.isAlive() || vehicle.isWreck()) return;
        const type = String(vehicle.type);
        if (!type.startsWith('superbwarfare:') && !type.startsWith('dragonrise_reforge:')) return;
        if (!contains(vehicle)) return;

        const health = vehicle.getHealth();
        const max = vehicle.getMaxHealth();
        if (!Number.isFinite(health) || !Number.isFinite(max) || health <= 0 || health >= max) return;
        targets.push({ vehicle: vehicle, health: health, max: max });
    });
    return targets;
}

function udsdRepairFoamVehicles(level, targets, fraction, limit) {
    let repaired = 0;
    for (const target of targets) {
        const vehicle = target.vehicle;
        const health = target.health;
        const max = target.max;
        vehicle.heal(Math.min(max - health, max * fraction));
        if (vehicle.getHealth() <= health) continue;

        repaired++;
        level.spawnParticles('minecraft:happy_villager', false,
            vehicle.x, vehicle.y + 0.8, vehicle.z, 0.45, 0.3, 0.45, 8, 0.05);
        if (repaired >= limit) break;
    }
    return repaired;
}

function udsdApplyFoamPlayerEffects(player) {
    player.potionEffects.add('minecraft:fire_resistance', UDSD_FOAM_EFFECT_TICKS, 0);
    player.potionEffects.add('minecraft:absorption', UDSD_FOAM_EFFECT_TICKS, UDSD_FOAM_ABSORPTION_AMPLIFIER);
    // 重复使用时也补回已被打掉的吸收值，已有更高的吸收值则保留。
    if (player.getAbsorptionAmount() < UDSD_FOAM_ABSORPTION_POINTS) {
        player.setAbsorptionAmount(UDSD_FOAM_ABSORPTION_POINTS);
    }
    player.potionEffects.add('minecraft:slowness', UDSD_FOAM_EFFECT_TICKS, 0);
}

function udsdUseRepairFoam(event) {
    const player = event.player;
    const item = event.item;
    const level = event.level;
    if (level.isClientSide() || player.isSpectator() || item.isEmpty() || player.getCooldowns().isOnCooldown(item.item)) return;

    const x = player.x;
    const y = player.y;
    const z = player.z;
    const radius = UDSD_FOAM_CAPSULE_RADIUS;
    const inRange = entity => udsdFoamDistanceToSqr(entity, x, y, z) <= radius * radius;
    let repaired;
    try {
        const targets = udsdFindFoamVehicles(level, x, y, z, radius, inRange);
        repaired = udsdRepairFoamVehicles(level, targets, 0.15, targets.length);
        level.players.forEach(target => {
            if (inRange(target)) udsdApplyFoamPlayerEffects(target);
        });
    } catch (error) {
        console.error('修车泡沫胶囊执行失败，未消耗物品：' + error);
        return;
    }

    // 核心效果成功后再提交消耗；同一次右键触发的其他入口会被空栈或冷却拦截。
    item.shrink(1);
    player.addItemCooldown(UDSD_FOAM_CAPSULE, UDSD_FOAM_CAPSULE_COOLDOWN_TICKS);
    player.tell(Text.green('泡沫已命中' + repaired + '台载具'));
    player.playSound('minecraft:block.bubble_column.bubble_pop', 0.8, 0.9);
    event.success();
}

ItemEvents.rightClicked(UDSD_FOAM_CAPSULE, udsdUseRepairFoam);
ItemEvents.entityInteracted(UDSD_FOAM_CAPSULE, udsdUseRepairFoam);
BlockEvents.rightClicked(event => {
    if (event.item.id === UDSD_FOAM_CAPSULE) udsdUseRepairFoam(event);
});

global.udsdTickVehicleRepairFoam = blockEntity => {
    const block = blockEntity.block;
    if (block.level.isClientSide()) return;

    const enoughEnergy = global.udsdDrainVehicleRepairFoamTick(blockEntity);
    if ((blockEntity.tick + 1) % UDSD_FOAM_GENERATOR_INTERVAL !== 0 || !enoughEnergy) return;

    const x = block.x + 0.5;
    const y = block.y + 0.5;
    const z = block.z + 0.5;
    const halfSize = UDSD_FOAM_GENERATOR_HALF_SIZE;
    const inAxis = (position, center) => position >= center - halfSize && position < center + halfSize;
    const targets = udsdFindFoamVehicles(block.level, x, y, z, halfSize,
        vehicle => inAxis(vehicle.x, x) && inAxis(vehicle.y, y) && inAxis(vehicle.z, z));
    targets.sort((a, b) => udsdFoamDistanceToSqr(a.vehicle, x, y, z) - udsdFoamDistanceToSqr(b.vehicle, x, y, z));
    udsdRepairFoamVehicles(block.level, targets, 0.05, UDSD_FOAM_GENERATOR_TARGET_LIMIT);
};

BlockEvents.rightClicked(UDSD_FOAM_GENERATOR, event => {
    if (event.level.isClientSide() || String(event.hand) !== 'MAIN_HAND' || !event.item.isEmpty()) return;
    const energy = global.udsdGetVehicleRepairFoamEnergy(event.block.entity);
    event.player.statusMessage = Text.aqua('修复泡沫发生器储能 ' + energy + ' / 12800 FE');
});
