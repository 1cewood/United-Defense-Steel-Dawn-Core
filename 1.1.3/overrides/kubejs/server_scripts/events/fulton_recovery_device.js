// 富尔顿回收装置
// - 生物使用原版 Entity.teleportTo，避免“先复制再删除”造成的复制窗口。
// - 木桶严格按“快照 -> 删除并确认源 -> 目的地还原”的顺序移动。
// - 异常恢复时以防复制为最高优先级：只有确认目的地为空才允许回滚源木桶。

const UDSD_FULTON_ITEM = 'kubejs:fulton_recovery_device';
const UDSD_FULTON_COOLDOWN = 200;
const UDSD_FULTON_MAX_HEALTH = 1000;
const UDSD_FULTON_RECOVERY = 'udsdFultonBarrelRecovery';
const UDSD_FULTON_BLOCK_POS = Java.loadClass('net.minecraft.core.BlockPos');
const UDSD_FULTON_TAG = Java.loadClass('net.minecraft.nbt.CompoundTag');
const UDSD_FULTON_LIVING = Java.loadClass('net.minecraft.world.entity.LivingEntity');
const UDSD_FULTON_VEHICLE = Java.loadClass('com.atsuishio.superbwarfare.entity.vehicle.base.VehicleEntity');
const UDSD_FULTON_EMPTY_SET = Java.loadClass('java.util.Collections').emptySet();

function udsdFultonRaw(entity) {
    return entity && entity.minecraftEntity ? entity.minecraftEntity : entity;
}

function udsdFultonAir(id) {
    id = String(id);
    return id === 'minecraft:air' || id === 'minecraft:cave_air' || id === 'minecraft:void_air';
}

function udsdFultonFinite(value) {
    value = Number(value);
    return Number.isFinite(value) ? value : null;
}

function udsdFultonCommitUse(player, item) {
    player.getCooldowns().addCooldown(item.item, UDSD_FULTON_COOLDOWN);
    if (!player.isCreative()) item.count--;
    try { player.playSound('minecraft:entity.firework_rocket.launch', 0.8, 1.25); }
    catch (error) { console.warn('[FultonRecovery] sound: ' + error); }
}

// 沿用 homecheck/news 的落点选择：专用空投坐标优先，否则使用定居点；
// 不强加载任何区块，专用空投区未加载时也不回退定居点。
function udsdFultonResolveDestination(server, player) {
    if (!server || !player || !player.persistentData) return { error: '无法读取玩家数据。' };

    let data = player.persistentData;
    if (!data.getBoolean('hasSettlement')) {
        return { error: '尚未登记有效定居点，无法建立回收航线。' };
    }

    let settlementX = udsdFultonFinite(data.settlementX);
    let settlementY = udsdFultonFinite(data.settlementY);
    let settlementZ = udsdFultonFinite(data.settlementZ);
    if (settlementX === null || settlementY === null || settlementZ === null) {
        return { error: '定居点坐标数据异常，请重新扫描定居点。' };
    }

    let dimension = String(data.settlementDim || 'minecraft:overworld');
    let level = server.getLevel(dimension);
    if (!level) return { error: `无法访问定居点维度 ${dimension}。` };

    let center = null;
    let checkY = Math.floor(settlementY);
    if (
        dimension === 'minecraft:overworld' &&
        typeof global.resolvePortableAirdropCenter === 'function'
    ) {
        center = global.resolvePortableAirdropCenter(
            player,
            level,
            settlementX,
            settlementZ,
            false
        );
        if (!center) return { error: '专用空投坐标所在区域未加载，回收取消。' };
        if (center.usesPortableBeacon) checkY = Math.floor(Number(data.airdropY));
    } else {
        center = {
            x: Math.floor(settlementX),
            z: Math.floor(settlementZ),
            usesPortableBeacon: false
        };
    }

    if (!Number.isFinite(checkY)) {
        return { error: '空投坐标高度数据异常，请重新绑定坐标。' };
    }

    let checkPos = new UDSD_FULTON_BLOCK_POS(
        Math.floor(center.x),
        checkY,
        Math.floor(center.z)
    );
    if (!level.isLoaded(checkPos)) {
        return { error: '目标区域未加载，回收取消。' };
    }

    return {
        level: level,
        dimension: dimension,
        x: Math.floor(center.x),
        z: Math.floor(center.z),
        usesPortableBeacon: Boolean(center.usesPortableBeacon)
    };
}

function udsdFultonColumnTop(level, x, z) {
    if (!level.isLoaded(new UDSD_FULTON_BLOCK_POS(x, 64, z))) return null;
    let maxY = Math.floor(Number(level.getMaxBuildHeight()));
    let minY = Math.floor(Number(level.getMinBuildHeight()));
    for (let y = maxY - 1; y >= minY; y--) {
        if (!udsdFultonAir(level.getBlock(x, y, z).id)) return y;
    }
    return null;
}

function udsdFultonVolumeAir(level, x, y, z, radius, height) {
    let maxY = Math.floor(Number(level.getMaxBuildHeight()));
    if (y < level.getMinBuildHeight() || y + height > maxY) return false;
    for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
            if (!level.isLoaded(new UDSD_FULTON_BLOCK_POS(x + dx, y, z + dz))) return false;
            for (let dy = 0; dy < height; dy++) {
                if (!udsdFultonAir(level.getBlock(x + dx, y + dy, z + dz).id)) return false;
            }
        }
    }
    return true;
}

// 与日常安全空投相同，只在中心附近 3x3 内寻找已加载的最高地表。
// 实体会额外按碰撞体宽高预留空间。
function udsdFultonFindLanding(level, centerX, centerZ, width, height) {
    let radius = Math.max(0, Math.ceil(Math.max(0.1, Number(width)) / 2 - 0.5));
    let airHeight = Math.max(1, Math.ceil(Math.max(1, Number(height))));
    let offsets = [
        [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1],
        [1, 1], [-1, 1], [1, -1], [-1, -1]
    ];

    for (let i = 0; i < offsets.length; i++) {
        let x = Math.floor(centerX) + offsets[i][0];
        let z = Math.floor(centerZ) + offsets[i][1];
        let top = null;
        let allLoaded = true;

        for (let dx = -radius; dx <= radius && allLoaded; dx++) {
            for (let dz = -radius; dz <= radius; dz++) {
                let columnTop = udsdFultonColumnTop(level, x + dx, z + dz);
                if (columnTop === null) {
                    allLoaded = false;
                    break;
                }
                if (top === null || columnTop > top) top = columnTop;
            }
        }

        if (!allLoaded || top === null) continue;
        let y = top + 1;
        if (udsdFultonVolumeAir(level, x, y, z, radius, airHeight)) {
            return { x: x, y: y, z: z };
        }
    }
    return null;
}

function udsdFultonEntityIsVehicle(entity) {
    let raw = udsdFultonRaw(entity);
    if (!(raw instanceof UDSD_FULTON_VEHICLE)) return false;
    let id = String(entity.type || raw.getType());
    return id.startsWith('superbwarfare:') || id.startsWith('dragonrise_reforge:');
}

function udsdFultonEntityName(entity) {
    try { return String(entity.getDisplayName().getString()).slice(0, 128); }
    catch (ignored) { return String(entity.type || '目标生物'); }
}

function udsdFultonMoveEntity(event) {
    let player = event.player;
    let item = event.item;
    let target = event.target;
    let raw = udsdFultonRaw(target);

    if (!(raw instanceof UDSD_FULTON_LIVING)) {
        player.tell('§c[富尔顿回收] 该目标不是生物实体。');
        return;
    }
    if (raw.isPlayer()) {
        player.tell('§c[富尔顿回收] 无法回收玩家。');
        return;
    }
    if (udsdFultonEntityIsVehicle(raw)) {
        player.tell('§c[富尔顿回收] 卓越前线/龙之崛起载具无法由该装置回收。');
        return;
    }
    if (!raw.isAlive()) {
        player.tell('§c[富尔顿回收] 目标已经失效。');
        return;
    }

    let health = Number(raw.getHealth());
    if (!Number.isFinite(health) || health > UDSD_FULTON_MAX_HEALTH) {
        player.tell(`§c[富尔顿回收] 目标当前生命值为 ${Math.ceil(health)}，超过 1000 点限制。`);
        return;
    }

    // 跨维度传送骑乘树可能拆散或丢失乘客；不改变目标并明确拒绝。
    if (raw.isPassenger() || !raw.getPassengers().isEmpty()) {
        player.tell('§c[富尔顿回收] 请先让目标及乘客解除骑乘关系。');
        return;
    }

    let destination = udsdFultonResolveDestination(event.server, player);
    if (destination.error) {
        player.tell('§c[富尔顿回收] ' + destination.error);
        return;
    }

    let landing = udsdFultonFindLanding(
        destination.level,
        destination.x,
        destination.z,
        raw.getBbWidth(),
        raw.getBbHeight()
    );
    if (!landing) {
        player.tell('§c[富尔顿回收] 目标区域未加载或没有足够的安全空投空间。');
        return;
    }

    let name = udsdFultonEntityName(raw);
    let id = raw.uuid;
    let source = event.level;
    let crossDimension = String(source.dimension) !== String(destination.level.dimension);
    if (crossDimension && destination.level.getEntity(id) != null) {
        player.tell('§c[富尔顿回收] 目标维度已存在同一实体，回收取消。');
        return;
    }
    try {
        // 该原版方法内部完成跨维度移除/加入；返回 false 时源实体保持不变。
        let moved = raw.teleportTo(
            destination.level,
            landing.x + 0.5,
            landing.y,
            landing.z + 0.5,
            UDSD_FULTON_EMPTY_SET,
            raw.getYaw(),
            raw.getPitch()
        );
        if (!moved) {
            player.tell('§c[富尔顿回收] 目标拒绝传送，装置未消耗。');
            return;
        }

        let arrived = destination.level.getEntity(id);
        if (!arrived || !arrived.isAlive() || (crossDimension && source.getEntity(id) != null) ||
            Math.abs(arrived.getX() - landing.x - 0.5) > 0.1 ||
            Math.abs(arrived.getY() - landing.y) > 0.1 ||
            Math.abs(arrived.getZ() - landing.z - 0.5) > 0.1) {
            throw new Error('两端实体状态或落点不符');
        }
    } catch (error) {
        console.error('[FultonRecovery] uuid=' + id + ' from=' + source.dimension + ' to=' +
            destination.dimension + ' ' + [landing.x, landing.y, landing.z].join(',') + ' ' + error);
        player.tell('§c[富尔顿回收] 实体传送异常；系统未生成任何替代实体，请检查源位置与目标位置。');
        return;
    }
    udsdFultonCommitUse(player, item);
    player.tell(
        `§a[富尔顿回收] 已将 §f${name}§a 投送至` +
        (destination.usesPortableBeacon ? '专用空投坐标。' : '定居点。')
    );
}

function udsdFultonBlockId(level, pos) {
    return String(level.getBlock(pos.getX(), pos.getY(), pos.getZ()).id);
}

function udsdFultonWriteBarrel(level, pos, state, snapshot, transfer) {
    if (!udsdFultonVacant(level, pos)) return false;
    if (!level.setBlockAndUpdate(pos, state)) return false;
    if (udsdFultonBlockId(level, pos) !== 'minecraft:barrel') return false;

    let blockEntity = level.getBlockEntity(pos);
    if (!blockEntity) return false;
    if (transfer) transfer.loadStarted = true;
    return udsdFultonLoadBarrel(level, pos, state, blockEntity, snapshot);
}

function udsdFultonLoadBarrel(level, pos, state, blockEntity, snapshot) {
    let data = snapshot.copy();
    data.putInt('x', pos.getX());
    data.putInt('y', pos.getY());
    data.putInt('z', pos.getZ());
    blockEntity.load(data);
    blockEntity.setChanged();
    level.sendBlockUpdated(pos, state, state, 3);

    // 完整回读校验，保证物品、名称、锁和战利品表等数据均已落地。
    let actual = level.getBlockEntity(pos);
    return actual != null && actual.equals(blockEntity) && actual.saveWithFullMetadata().equals(data);
}

function udsdFultonVacant(level, pos) {
    return udsdFultonAir(udsdFultonBlockId(level, pos)) && level.getBlockEntity(pos) == null;
}

function udsdFultonMoveBarrel(event) {
    let player = event.player;
    let item = event.item;
    let sourceLevel = event.level;
    let sourceBlock = event.block;
    let records = player.getPersistentData();
    if (records.contains(UDSD_FULTON_RECOVERY)) {
        player.tell('§c[富尔顿回收] 上次木桶搬运待管理员核对，暂时无法继续回收木桶。');
        return;
    }
    if (String(sourceBlock.properties.open) !== 'false') {
        player.tell('§c[富尔顿回收] 请关闭木桶后再回收。');
        return;
    }

    let destination = udsdFultonResolveDestination(event.server, player);
    if (destination.error) {
        player.tell('§c[富尔顿回收] ' + destination.error);
        return;
    }

    let landing = udsdFultonFindLanding(destination.level, destination.x, destination.z, 1, 1);
    if (!landing) {
        player.tell('§c[富尔顿回收] 目标区域未加载或没有可用的木桶空投位置。');
        return;
    }

    let sourcePos = new UDSD_FULTON_BLOCK_POS(sourceBlock.x, sourceBlock.y, sourceBlock.z);
    let targetPos = new UDSD_FULTON_BLOCK_POS(landing.x, landing.y, landing.z);
    if (String(sourceLevel.dimension) === destination.dimension && sourcePos.equals(targetPos)) {
        player.tell('§e[富尔顿回收] 木桶已经位于目标空投位置。');
        return;
    }

    let sourceState;
    let snapshot;
    let sourceEntity;
    try {
        if (udsdFultonBlockId(sourceLevel, sourcePos) !== 'minecraft:barrel') {
            player.tell('§c[富尔顿回收] 源木桶已经发生变化，回收取消。');
            return;
        }
        if (!udsdFultonVacant(destination.level, targetPos)) {
            player.tell('§c[富尔顿回收] 空投落点刚刚被占用，回收取消。');
            return;
        }
        sourceState = sourceLevel.getBlockState(sourcePos);
        sourceEntity = sourceLevel.getBlockEntity(sourcePos);
        if (!sourceEntity) throw new Error('源木桶缺少方块实体');
        snapshot = sourceEntity.saveWithFullMetadata();
    } catch (error) {
        console.error('[FultonRecovery] barrel snapshot failed: ' + error);
        player.tell('§c[富尔顿回收] 无法读取木桶数据，原木桶与装置均未消耗。');
        return;
    }

    // 不自动补发。仅在结果不确定时留下记录供管理员核对，防止覆盖上一次快照。
    let route = String(sourceLevel.dimension) + ' ' + sourcePos + ' -> ' + destination.dimension + ' ' + targetPos;
    let recovery = new UDSD_FULTON_TAG();
    recovery.putString('route', route);
    recovery.putString('state', String(sourceState));
    recovery.put('snapshot', snapshot.copy());
    records.put(UDSD_FULTON_RECOVERY, recovery);
    let writingTarget = false;
    let transfer = { loadStarted: false };
    try {
        // removeBlock(false) 仍触发 BarrelBlock.onRemove 掉落。先解除未展开的表，再清空库存。
        if (snapshot.contains('LootTable')) sourceEntity.setLootTable(null, 0);
        sourceEntity.clearContent();
        let cleared = sourceEntity.saveWithFullMetadata();
        if (cleared.contains('LootTable') || !sourceEntity.isEmpty()) throw new Error('源库存未清空');
        if (!sourceLevel.removeBlock(sourcePos, false) || !udsdFultonVacant(sourceLevel, sourcePos)) {
            throw new Error('源木桶未移除');
        }
        writingTarget = true;
        if (!udsdFultonWriteBarrel(destination.level, targetPos, sourceState, snapshot, transfer)) {
            throw new Error('目的地写入或回读失败');
        }
    } catch (error) {
        console.error('[FultonRecovery] ' + route + ' ' + error);
        let restored = false;
        try {
            // 加载过库存的目标即使又变成空气，也可能已被其他监听器拆除并掉落物品。
            if (!writingTarget || (!transfer.loadStarted && udsdFultonVacant(destination.level, targetPos))) {
                if (udsdFultonVacant(sourceLevel, sourcePos)) {
                    restored = udsdFultonWriteBarrel(sourceLevel, sourcePos, sourceState, snapshot);
                } else if (!writingTarget && sourceEntity.equals(sourceLevel.getBlockEntity(sourcePos))) {
                    restored = udsdFultonLoadBarrel(sourceLevel, sourcePos, sourceState, sourceEntity, snapshot);
                }
            }
        } catch (rollbackError) {
            console.error('[FultonRecovery] rollback ' + route + ' ' + rollbackError);
        }
        if (restored) records.remove(UDSD_FULTON_RECOVERY);
        else console.error('[FultonRecovery] 请核查玩家 ' + player.uuid + ' 的 ' + UDSD_FULTON_RECOVERY + ' ' + route);
        player.tell(restored
            ? '§c[富尔顿回收] 搬运失败，源木桶已恢复，装置未消耗。'
            : '§4[富尔顿回收] 搬运状态未确认，已保留快照，请联系管理员核查两端。');
        return;
    }

    records.remove(UDSD_FULTON_RECOVERY);
    udsdFultonCommitUse(player, item);
    player.tell(
        '§a[富尔顿回收] 木桶已完整投送至' +
        (destination.usesPortableBeacon ? '专用空投坐标。' : '定居点。')
    );
}

function udsdFultonHandle(event, action) {
    if (!event.player || !event.item || String(event.item.id) !== UDSD_FULTON_ITEM || event.level.isClientSide()) return;
    try {
        if (!event.player.getCooldowns().isOnCooldown(event.item.item)) action(event);
    } catch (error) {
        console.error('[FultonRecovery] player=' + event.player.uuid + ' ' + error);
        event.player.tell('§c[富尔顿回收] 操作异常，请核对目标和装置状态并联系管理员。');
    }
    // KubeJS 2001.6.5 的 cancel() 会抛出 EventExit，必须在业务处理及 catch 之后执行。
    event.cancel();
}

ItemEvents.entityInteracted(UDSD_FULTON_ITEM, event => {
    udsdFultonHandle(event, udsdFultonMoveEntity);
});

BlockEvents.rightClicked('minecraft:barrel', event => {
    udsdFultonHandle(event, udsdFultonMoveBarrel);
});
