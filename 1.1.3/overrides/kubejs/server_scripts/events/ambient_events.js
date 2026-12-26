// 文件名: ambient_events.js
// 功能: 处理全局环境随机事件 (事件驱动与局部检测重构版)

// ==========================================
//             辅助函数：寻找安全生成点
// ==========================================
function findSafeSpawn(level, startX, startY, startZ, heightRequired) {
    // [Bugfix] 防止异常坐标（NaN/Infinity）进入 level.getBlock()。
    // 这类坐标只会导致本次袭击/事件找不到安全生成点，不应继续调用 Java 世界 API。
    startX = Number(startX);
    startY = Number(startY);
    startZ = Number(startZ);
    heightRequired = Number(heightRequired);

    if (!Number.isFinite(startX) || !Number.isFinite(startY) || !Number.isFinite(startZ)) {
        return null;
    }
    if (!Number.isFinite(heightRequired) || heightRequired < 1) {
        return null;
    }

    startX = Math.floor(startX);
    startY = Math.floor(startY);
    startZ = Math.floor(startZ);
    heightRequired = Math.ceil(heightRequired);

    for (let i = 0; i < 15; i++) {
        let dx = Math.floor(startX + (Math.random() * 12 - 6));
        let dz = Math.floor(startZ + (Math.random() * 12 - 6));
        let dy = Math.floor(startY + (Math.random() * 8 - 4));
        let blockDown = level.getBlock(dx, dy - 1, dz);
        let block1 = level.getBlock(dx, dy, dz);
        let isAir = (id) => id === 'minecraft:air' || id === 'minecraft:cave_air' || id === 'minecraft:void_air';
        let isValidGround = blockDown.id !== 'minecraft:water' && blockDown.id !== 'minecraft:lava' && 
                            !isAir(blockDown.id) && (blockDown.solid === true || blockDown.hasCollision === true);

        if (isValidGround && isAir(block1.id)) {
            let safe = true;
            for(let h = 0; h < heightRequired; h++) {
                if (!isAir(level.getBlock(dx, dy + h, dz).id)) { safe = false; break; }
            }
            if (safe) return { x: dx, y: dy, z: dz };
        }
    }
    return null; 
}

// ==========================================
//      辅助函数：寻找定居点上方最高有效方块
// ==========================================
function getHighestSolidBlockForAirdrop(level, x, z) {
    // [Bugfix] 所有进入 Java BlockPos 的动态坐标必须先保证是有限数。
    // persistentData / 实体位置在维度切换或异常状态下可能短暂得到 NaN；
    // Rhino 无法把 NaN 转成 Java int，会直接抛出 Cannot convert NaN to java.lang.Integer。
    x = Math.floor(Number(x));
    z = Math.floor(Number(z));
    if (!isFinite(x) || !isFinite(z)) return null;

    let maxY = level.getMaxBuildHeight();
    let minY = level.getMinBuildHeight();
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    
    // 如果该区块未加载，强制返回一个默认高度，防止死循环
    if (!level.isLoaded(new BlockPos(x, 64, z))) return 150; 

    for (let y = maxY; y > minY; y--) {
        let block = level.getBlock(x, y, z);
        let id = block.id;
        if (id !== 'minecraft:air' && id !== 'minecraft:void_air' && id !== 'minecraft:cave_air') {
            return y + 1; // 返回固体方块的上一格
        }
    }
    return 64; 
}

// ==========================================
//  辅助函数：村民交易袭击复用 DailyNews 已验证的地表搜索逻辑
// ==========================================
// 说明：这里刻意复制 news.js 已在实服正常工作的搜索规则，而不是跨脚本直接调用函数。
// - 只检查已经自然加载的区块，不主动 getChunk / forceload。
// - 从世界最高处向下寻找“最高非空气方块 + 上方空气”的落点。
// - 主搜索失败后，按随机顺序尝试玩家四方向 ±80 格地表保底。
function ambientFiniteNumber(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null;
    let n = Number(value);
    return Number.isFinite(n) ? n : null;
}

function findAmbientHighestSurfaceAt(level, rawX, rawZ) {
    let xNum = ambientFiniteNumber(rawX);
    let zNum = ambientFiniteNumber(rawZ);
    if (xNum === null || zNum === null) return null;

    let x = Math.floor(xNum);
    let z = Math.floor(zNum);
    try {
        let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
        let probe = new BlockPos(x, 64, z);
        if (!level.isLoaded(probe)) return null;

        let maxY = Math.floor(Number(level.getMaxBuildHeight()));
        let minY = Math.floor(Number(level.getMinBuildHeight()));
        if (!Number.isFinite(maxY) || !Number.isFinite(minY) || maxY <= minY) return null;

        for (let y = maxY - 2; y >= minY; y--) {
            let blockId = String(level.getBlock(x, y, z).id);
            if (blockId === 'minecraft:air' || blockId === 'minecraft:void_air' || blockId === 'minecraft:cave_air') continue;

            let aboveId = String(level.getBlock(x, y + 1, z).id);
            if (aboveId === 'minecraft:air' || aboveId === 'minecraft:void_air' || aboveId === 'minecraft:cave_air') {
                return { x: x, y: y + 1, z: z };
            }

            // 与 news.js 一致：最高实体方块上方也被占用时，这一列直接视为不适合生成。
            return null;
        }
    } catch (e) {
        console.error(`[AmbientEvent][VillageTradeRaid] 最高地表查询失败：x=${x}, z=${z}, error=${e}`);
    }
    return null;
}

function findAmbientNewsStyleSpawnPos(level, centerX, centerZ, minRadius, maxRadius) {
    let cxNum = ambientFiniteNumber(centerX);
    let czNum = ambientFiniteNumber(centerZ);
    let minR = ambientFiniteNumber(minRadius);
    let maxR = ambientFiniteNumber(maxRadius);
    if (cxNum === null || czNum === null || minR === null || maxR === null) return null;

    minR = Math.max(0, minR);
    maxR = Math.max(minR, maxR);
    let cx = Math.floor(cxNum);
    let cz = Math.floor(czNum);

    try {
        let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
        // 与 news.js 相同：最多尝试 20 个随机候选。
        for (let i = 0; i < 20; i++) {
            let x, z;
            if (maxR <= 1) {
                x = cx + Math.floor(Math.random() * 3) - 1;
                z = cz + Math.floor(Math.random() * 3) - 1;
            } else {
                let range = maxR - minR;
                let dirX = Math.random() < 0.5 ? -1 : 1;
                let dirZ = Math.random() < 0.5 ? -1 : 1;
                let dx = dirX * (minR + Math.random() * range);
                let dz = dirZ * (minR + Math.random() * range);
                x = Math.floor(cx + dx);
                z = Math.floor(cz + dz);
            }

            if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
            let probe = new BlockPos(x, 64, z);
            if (!level.isLoaded(probe)) continue;

            let maxY = Math.floor(Number(level.getMaxBuildHeight()));
            let minY = Math.floor(Number(level.getMinBuildHeight()));
            if (!Number.isFinite(maxY) || !Number.isFinite(minY) || maxY <= minY) return null;

            for (let y = maxY - 2; y >= minY; y--) {
                let blockId = String(level.getBlock(x, y, z).id);
                if (blockId !== 'minecraft:air' && blockId !== 'minecraft:void_air' && blockId !== 'minecraft:cave_air') {
                    let aboveId = String(level.getBlock(x, y + 1, z).id);
                    if (aboveId === 'minecraft:air' || aboveId === 'minecraft:void_air' || aboveId === 'minecraft:cave_air') {
                        return { x: x, y: y + 1, z: z };
                    }
                    break;
                }
            }
        }
    } catch (e) {
        console.error(`[AmbientEvent][VillageTradeRaid] News式随机地表搜索失败：center=(${cx},${cz}), error=${e}`);
    }
    return null;
}

function findAmbientVillagerRaidCardinalFallback(level, playerX, playerZ) {
    let px = ambientFiniteNumber(playerX);
    let pz = ambientFiniteNumber(playerZ);
    if (px === null || pz === null) return null;

    let baseX = Math.floor(px);
    let baseZ = Math.floor(pz);
    let offsets = [
        { dx: 80, dz: 0, name: '+X' },
        { dx: -80, dz: 0, name: '-X' },
        { dx: 0, dz: 80, name: '+Z' },
        { dx: 0, dz: -80, name: '-Z' }
    ];

    // 与 news.js 一致：四个方向先随机打乱，再逐个尝试。
    for (let i = offsets.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let temp = offsets[i];
        offsets[i] = offsets[j];
        offsets[j] = temp;
    }

    for (let offset of offsets) {
        let x = baseX + offset.dx;
        let z = baseZ + offset.dz;
        let pos = findAmbientHighestSurfaceAt(level, x, z);
        if (pos) {
            pos.cardinal = offset.name;
            return pos;
        }
    }
    return null;
}

// ==========================================
//  村民相关袭击：跨维度、玩家当前高度附近的安全落点
// ==========================================
// 不依赖世界最高表面，因此下界不会把袭击投到基岩顶层。
// 只检查已经加载的区域，不主动加载新区块。

function findAmbientLoadedSafeSpawn(level, startX, startY, startZ, heightRequired) {
    startX = Number(startX);
    startY = Number(startY);
    startZ = Number(startZ);
    heightRequired = Math.max(1, Math.ceil(Number(heightRequired) || 1));

    if (
        !Number.isFinite(startX) ||
        !Number.isFinite(startY) ||
        !Number.isFinite(startZ)
    ) {
        return null;
    }

    startX = Math.floor(startX);
    startY = Math.floor(startY);
    startZ = Math.floor(startZ);

    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    let minY = Math.floor(Number(level.getMinBuildHeight()));
    let maxY = Math.floor(Number(level.getMaxBuildHeight()));

    let isAir = id =>
        id === 'minecraft:air' ||
        id === 'minecraft:cave_air' ||
        id === 'minecraft:void_air';

    for (let i = 0; i < 20; i++) {
        let dx = startX + Math.floor(Math.random() * 13) - 6;
        let dz = startZ + Math.floor(Math.random() * 13) - 6;
        let dy = startY + Math.floor(Math.random() * 17) - 8;

        if (dy <= minY || dy + heightRequired >= maxY) continue;

        let probe = new BlockPos(dx, dy, dz);
        if (!level.isLoaded(probe)) continue;

        let blockDown = level.getBlock(dx, dy - 1, dz);
        let groundId = String(blockDown.id);

        let validGround =
            groundId !== 'minecraft:water' &&
            groundId !== 'minecraft:lava' &&
            !isAir(groundId) &&
            (blockDown.solid === true || blockDown.hasCollision === true);

        if (!validGround) continue;

        let clear = true;

        for (let h = 0; h < heightRequired; h++) {
            if (!isAir(String(level.getBlock(dx, dy + h, dz).id))) {
                clear = false;
                break;
            }
        }

        if (clear) {
            return { x: dx, y: dy, z: dz };
        }
    }

    return null;
}

function findAmbientVillagerRaidSpawnAroundPlayer(level, player, minRadius, maxRadius, fallbackRadius) {
    let px = ambientFiniteNumber(player.getX());
    let py = ambientFiniteNumber(player.getY());
    let pz = ambientFiniteNumber(player.getZ());

    if (px === null || py === null || pz === null) return null;

    minRadius = Math.max(0, Number(minRadius) || 0);
    maxRadius = Math.max(minRadius, Number(maxRadius) || minRadius);
    fallbackRadius = Math.max(1, Math.floor(Number(fallbackRadius) || maxRadius));

    // 主搜索：整数偏移 + 距离平方筛选，不使用三角函数。
    let minDistance = Math.ceil(minRadius);
    let maxDistance = Math.floor(maxRadius);
    let minDistanceSquared = minDistance * minDistance;
    let maxDistanceSquared = maxDistance * maxDistance;
    for (let i = 0; i < 20; i++) {
        let offsetX = Math.floor(Math.random() * (maxDistance * 2 + 1)) - maxDistance;
        let offsetZ = Math.floor(Math.random() * (maxDistance * 2 + 1)) - maxDistance;
        let distanceSquared = offsetX * offsetX + offsetZ * offsetZ;
        if (distanceSquared < minDistanceSquared || distanceSquared > maxDistanceSquared) continue;

        let x = Math.floor(px) + offsetX;
        let z = Math.floor(pz) + offsetZ;

        let pos = findAmbientLoadedSafeSpawn(level, x, py, z, 3);
        if (pos) {
            pos.fallback = false;
            return pos;
        }
    }

    // 保底：玩家当前位置四方向固定距离。
    let offsets = [
        { dx: fallbackRadius, dz: 0, name: '+X' },
        { dx: -fallbackRadius, dz: 0, name: '-X' },
        { dx: 0, dz: fallbackRadius, name: '+Z' },
        { dx: 0, dz: -fallbackRadius, name: '-Z' }
    ];

    for (let i = offsets.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let temp = offsets[i];
        offsets[i] = offsets[j];
        offsets[j] = temp;
    }

    for (let offset of offsets) {
        let pos = findAmbientLoadedSafeSpawn(
            level,
            px + offset.dx,
            py,
            pz + offset.dz,
            3
        );

        if (pos) {
            pos.fallback = true;
            pos.cardinal = offset.name;
            return pos;
        }
    }

    // 最终保底：常规地面搜索与四向地面搜索都失败时，不再取消村民袭击。
    // 直接使用已经随机打乱的四向之一，在最远搜索半径、玩家上方 24 格空投。
    // 这里刻意不再要求地面或区块已加载；调用方会给本批敌人 10 秒缓降、隐身和抗性提升 III。
    let forcedOffset = offsets[0];
    let minBuildY = Math.floor(Number(level.getMinBuildHeight()));
    let maxBuildY = Math.floor(Number(level.getMaxBuildHeight()));
    let forcedY = Math.floor(py) + 24;
    if (Number.isFinite(minBuildY)) forcedY = Math.max(forcedY, minBuildY + 4);
    if (Number.isFinite(maxBuildY)) forcedY = Math.min(forcedY, maxBuildY - 4);

    return {
        x: Math.floor(px) + forcedOffset.dx,
        y: forcedY,
        z: Math.floor(pz) + forcedOffset.dz,
        fallback: true,
        forcedAir: true,
        cardinal: forcedOffset.name
    };
}

// 异维度村民聚落通常位于末地小岛、下界平台或其它人工建筑中。
// 这类环境不能沿用主世界的远距离地表搜索，否则袭击锚点很容易落入虚空。
// 从实际村民上方 32~64 格寻找三格净空；即使没有可用地面，缓降也会让敌军落回聚落所在的 X/Z。
function findAmbientOffworldRaidSpawnAboveVillager(level, villager) {
    if (!level || !villager || !villager.isAlive()) return null;

    let vx = ambientFiniteNumber(villager.getX());
    let vy = ambientFiniteNumber(villager.getY());
    let vz = ambientFiniteNumber(villager.getZ());
    if (vx === null || vy === null || vz === null) return null;

    let x = Math.floor(vx);
    let z = Math.floor(vz);
    let minY = Math.floor(Number(level.getMinBuildHeight()));
    let maxY = Math.floor(Number(level.getMaxBuildHeight()));
    let startY = Math.max(Math.floor(vy) + 32, minY + 3);
    let endY = Math.min(Math.floor(vy) + 64, maxY - 4);
    let isAir = id =>
        id === 'minecraft:air' ||
        id === 'minecraft:cave_air' ||
        id === 'minecraft:void_air';

    try {
        let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
        for (let y = startY; y <= endY; y++) {
            if (!level.isLoaded(new BlockPos(x, y, z))) continue;
            if (
                isAir(String(level.getBlock(x, y, z).id)) &&
                isAir(String(level.getBlock(x, y + 1, z).id)) &&
                isAir(String(level.getBlock(x, y + 2, z).id))
            ) {
                return { x: vx, y: y, z: vz, forcedAir: true, aboveVillager: true };
            }
        }
    } catch (e) {
        console.error(`[AmbientEvent][OffworldVillagerRaid] 村民上方落点搜索失败: ${e}`);
    }

    return null;
}

// ==========================================
//    核心系统：独立冷却、事件去重与触发包装器
// ==========================================
// [2026-09-02 V3]
// 1. 冷却只在本次服务端 JVM 进程内有效；完整重启后自动失效。
// 2. /reload 不算完整重启，JVM startTime 不变，因此不会清空正常冷却。
// 3. 冷却仍写入 server.persistentData，并按玩家 UUID 隔离。
// 4. 每次读取都校验理论最大值；异常超长冷却直接压回最大合法值。
// 5. player.persistentData 中旧 cd_* 字段只作为兼容镜像，不再用于恢复冷却。

function udsdAmbientRuntimeSessionId() {
    try {
        let ManagementFactory = Java.loadClass('java.lang.management.ManagementFactory');
        return String(ManagementFactory.getRuntimeMXBean().getStartTime());
    } catch (e) {
        if (!global.udsdAmbientFallbackSessionId) {
            global.udsdAmbientFallbackSessionId =
                String(Date.now()) + '_' + String(Math.floor(Math.random() * 2147483647));
        }
        return String(global.udsdAmbientFallbackSessionId);
    }
}

function udsdAmbientRuntimeTick(server) {
    let t = Number(server.tickCount || 0);
    if (!Number.isFinite(t) || t < 0) return 0;
    return Math.floor(t);
}

function udsdAmbientPlayerId(player) {
    try {
        if (player.uuid !== undefined && player.uuid !== null) {
            return String(player.uuid).replace(/[^0-9A-Za-z_-]/g, '');
        }
    } catch (e) {}

    try {
        if (player.getUUID) {
            return String(player.getUUID()).replace(/[^0-9A-Za-z_-]/g, '');
        }
    } catch (e) {}

    return String(player.username || 'unknown').replace(/[^0-9A-Za-z_-]/g, '_');
}

function udsdAmbientCooldownStoreKey(player, eventId) {
    return `udsdAmbientCdV3_${udsdAmbientPlayerId(player)}_${String(eventId).replace(/[^0-9A-Za-z_-]/g, '_')}`;
}

function udsdAmbientCooldownSessionKey(player, eventId) {
    return `udsdAmbientCdSessionV3_${udsdAmbientPlayerId(player)}_${String(eventId).replace(/[^0-9A-Za-z_-]/g, '_')}`;
}

function udsdAmbientPlayerSessionKey(player) {
    return `udsdAmbientPlayerSessionV3_${udsdAmbientPlayerId(player)}`;
}

function udsdAmbientEnsurePlayerSession(server, player) {
    let sessionId = udsdAmbientRuntimeSessionId();
    let key = udsdAmbientPlayerSessionKey(player);
    let storedSession = String(server.persistentData[key] || '');

    if (storedSession !== sessionId) {
        server.persistentData[key] = sessionId;

        // 这些字段只应影响当前服务器进程。
        player.persistentData.lastAmbientEvent = "";
        player.persistentData.udsdLastVillagerTradeInteractTick = -1000000;
    }
}

function udsdAmbientSetCooldown(server, player, eventId, durationTicks, legacyField) {
    if (udsdAmbientCommandMode) return;
    udsdAmbientEnsurePlayerSession(server, player);

    let duration = Math.max(0, Math.floor(Number(durationTicks) || 0));
    let nowTick = udsdAmbientRuntimeTick(server);
    let key = udsdAmbientCooldownStoreKey(player, eventId);
    let sessionKey = udsdAmbientCooldownSessionKey(player, eventId);

    server.persistentData[sessionKey] = udsdAmbientRuntimeSessionId();
    server.persistentData[key] = duration > 0 ? nowTick + duration : 0;

    // 旧字段仅保留为兼容/调试镜像。
    if (legacyField) {
        player.persistentData[legacyField] = duration > 0 ? nowTick + duration : 0;
    }
}

function udsdAmbientGetCooldownRemaining(server, player, eventId, legacyField, maxPossibleRemaining) {
    if (udsdAmbientCommandMode) return udsdAmbientPeekCooldown(server, player, eventId, maxPossibleRemaining);
    udsdAmbientEnsurePlayerSession(server, player);

    let nowTick = udsdAmbientRuntimeTick(server);
    let key = udsdAmbientCooldownStoreKey(player, eventId);
    let sessionKey = udsdAmbientCooldownSessionKey(player, eventId);
    let currentSession = udsdAmbientRuntimeSessionId();
    let storedSession = String(server.persistentData[sessionKey] || '');
    let maxRemaining = Math.max(0, Math.floor(Number(maxPossibleRemaining) || 0));

    // 完整服务器重启后，旧冷却无条件作废。
    // 旧 V2 数据没有 V3 sessionKey，因此升级后的第一次读取也会自动清掉。
    if (storedSession !== currentSession) {
        let oldUntil = Number(server.persistentData[key] || 0);
        let oldLegacy = legacyField ? Number(player.persistentData[legacyField] || 0) : 0;

        server.persistentData[sessionKey] = currentSession;
        server.persistentData[key] = 0;

        if (legacyField) {
            player.persistentData[legacyField] = 0;
        }

        if (
            (Number.isFinite(oldUntil) && oldUntil > 0) ||
            (Number.isFinite(oldLegacy) && oldLegacy > 0)
        ) {
            console.info(
                `[AmbientEvent][CooldownV3] 服务端重启/旧版迁移，已重置冷却: ` +
                `player=${player.username}, event=${eventId}`
            );
        }

        return 0;
    }

    let until = Number(server.persistentData[key] || 0);

    if (!Number.isFinite(until) || until <= nowTick) {
        server.persistentData[key] = 0;
        if (legacyField) player.persistentData[legacyField] = 0;
        return 0;
    }

    let remaining = Math.max(0, Math.floor(until - nowTick));

    // 任何一次读取发现冷却超过理论最大值，压回最大值。
    if (maxRemaining > 0 && remaining > maxRemaining) {
        console.warn(
            `[AmbientEvent][CooldownV3] 检测到超长冷却，已钳制: ` +
            `player=${player.username}, event=${eventId}, ` +
            `remaining=${remaining}t -> max=${maxRemaining}t`
        );

        remaining = maxRemaining;
        server.persistentData[key] = nowTick + remaining;
    }

    if (legacyField) {
        player.persistentData[legacyField] = nowTick + remaining;
    }

    return remaining;
}

function udsdAmbientCooldownReady(server, player, eventId, legacyField, maxPossibleRemaining) {
    return udsdAmbientGetCooldownRemaining(
        server,
        player,
        eventId,
        legacyField,
        maxPossibleRemaining
    ) <= 0;
}

// 给仍保留在其它脚本中的事件使用同一套安全冷却系统。
global.udsdAmbientGetCooldownRemaining = udsdAmbientGetCooldownRemaining;
global.udsdAmbientSetCooldown = udsdAmbientSetCooldown;

let udsdAmbientCommandMode = null;
let udsdAmbientCommandTrigger = null;

function udsdAmbientResetEpoch(server, eventId) {
    return server.persistentData.getInt('udsdAmbientResetEpoch_' + eventId);
}

function udsdAmbientLastEventMatches(server, player, eventId) {
    let data = player.persistentData;
    return data.lastAmbientEvent === eventId &&
        data.getInt('udsdAmbientLastEventEpoch') === udsdAmbientResetEpoch(server, eventId) &&
        String(server.persistentData[udsdAmbientPlayerSessionKey(player)] || '') === udsdAmbientRuntimeSessionId();
}

function udsdAmbientSetLastEvent(server, player, eventId) {
    player.persistentData.lastAmbientEvent = eventId;
    player.persistentData.putInt('udsdAmbientLastEventEpoch', udsdAmbientResetEpoch(server, eventId));
}

function udsdAmbientReadLastInteraction(server, player) {
    return player.persistentData.getInt('udsdAmbientTradeDebounceEpoch') === udsdAmbientResetEpoch(server, 'village_trade_raid') &&
        String(server.persistentData[udsdAmbientPlayerSessionKey(player)] || '') === udsdAmbientRuntimeSessionId();
}

global.udsdAmbientLastEventMatches = udsdAmbientLastEventMatches;
global.udsdAmbientSetLastEvent = udsdAmbientSetLastEvent;

global.udsdAmbientEventCommandMode = () => udsdAmbientCommandMode;

function udsdAmbientPeekCooldown(server, player, eventId, maxTicks) {
    let data = server.persistentData;
    let session = udsdAmbientRuntimeSessionId();
    if (String(data[udsdAmbientCooldownSessionKey(player, eventId)] || '') !== session) return 0;
    let until = Number(data[udsdAmbientCooldownStoreKey(player, eventId)] || 0);
    return Number.isFinite(until) ? Math.min(maxTicks, Math.max(0, Math.floor(until - udsdAmbientRuntimeTick(server)))) : 0;
}

function udsdAmbientWithCommand(mode, action) {
    let previous = udsdAmbientCommandMode;
    udsdAmbientCommandMode = mode;
    try { return action(); }
    finally { udsdAmbientCommandMode = previous; }
}

function udsdAmbientRecordTrigger(player, id, x, y, z) {
    let record = { dim: String(player.level.dimension), x: Math.floor(x), y: Math.floor(y), z: Math.floor(z),
        player: String(player.username), tick: udsdAmbientRuntimeTick(player.server), mode: udsdAmbientCommandMode || 'natural' };
    if (!Number.isFinite(record.x) || !Number.isFinite(record.y) || !Number.isFinite(record.z)) return;
    player.server.persistentData.putString('udsdAmbientLastTrigger_' + id, JSON.stringify(record));
    if (udsdAmbientCommandMode) udsdAmbientCommandTrigger = id;
}

global.udsdAmbientRecordTrigger = udsdAmbientRecordTrigger;

function attemptTriggerEvent(server, player, eventName, actionCallback, disableDedupe, actionDesc) {
    let pData = player.persistentData;
    let legacyField = "cd_" + eventName;
    let remaining = udsdAmbientGetCooldownRemaining(server, player, eventName, legacyField, 14400);

    if (remaining > 0) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc || '特殊事件条件检查', eventName, 'NOT_TRIGGERED', `独立冷却中，剩余 ${remaining} tick`);
        return false;
    }

    // 8 到 12 分钟的随机冷却 (9600 到 14400 ticks)
    let randomCooldown = Math.floor(Math.random() * 4801) + 9600;

    if (!disableDedupe && udsdAmbientLastEventMatches(server, player, eventName)) {
        console.info(`[AmbientEvent] 去重拦截: 玩家 ${player.username} 连续触发 [${eventName}]`);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc || '特殊事件条件检查', eventName, 'NOT_TRIGGERED', '与上一次环境事件相同，被事件去重机制拦截');
        if (!udsdAmbientCommandMode) pData.lastAmbientEvent = "";
        udsdAmbientSetCooldown(server, player, eventName, randomCooldown, legacyField);
        return false;
    }

    udsdAmbientSetCooldown(server, player, eventName, randomCooldown, legacyField);
    if (!udsdAmbientCommandMode && !disableDedupe) udsdAmbientSetLastEvent(server, player, eventName);

    let result = actionCallback();
    if (result === false || result === 0) return false;
    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc || '特殊事件条件检查', eventName, 'TRIGGERED', '所有判定通过并执行事件');
    return true;
}

// ==========================================
//             事件一：村民聚落繁荣
// ==========================================
function triggerVillageReinforcement(level, player, fallbackVillager, forced) {
    let pX = Number(player.getX()), pY = Number(player.getY()), pZ = Number(player.getZ());
    if (!Number.isFinite(pX) || !Number.isFinite(pY) || !Number.isFinite(pZ)) return;

    let fallbackX = fallbackVillager ? Number(fallbackVillager.getX()) : NaN;
    let fallbackY = fallbackVillager ? Number(fallbackVillager.getY()) : NaN;
    let fallbackZ = fallbackVillager ? Number(fallbackVillager.getZ()) : NaN;
    let hasFallbackVillager =
        Number.isFinite(fallbackX) &&
        Number.isFinite(fallbackY) &&
        Number.isFinite(fallbackZ);
    let minDistanceSquared = 8 * 8;
    let maxDistanceSquared = 24 * 24;
    let minBuildY = Math.floor(Number(level.getMinBuildHeight()));
    let maxBuildY = Math.floor(Number(level.getMaxBuildHeight()));
    let isAir = id =>
        id === 'minecraft:air' ||
        id === 'minecraft:cave_air' ||
        id === 'minecraft:void_air';

    function isProsperityDistanceValid(x, z, originX, originZ) {
        let dx = x - originX;
        let dz = z - originZ;
        let distanceSquared = dx * dx + dz * dz;
        return distanceSquared >= minDistanceSquared && distanceSquared <= maxDistanceSquared;
    }

    function findProsperitySafeY(x, z, originY, heightRequired) {
        let startY = Math.max(minBuildY + 1, Math.floor(originY) - 8);
        let endY = Math.min(maxBuildY - heightRequired - 1, Math.floor(originY) + 8);

        for (let y = endY; y >= startY; y--) {
            let blockDown = level.getBlock(x, y - 1, z);
            let groundId = String(blockDown.id);
            let validGround =
                groundId !== 'minecraft:water' &&
                groundId !== 'minecraft:lava' &&
                !isAir(groundId) &&
                (blockDown.solid === true || blockDown.hasCollision === true);
            if (!validGround) continue;

            let clear = true;
            for (let h = 0; h < heightRequired; h++) {
                if (!isAir(String(level.getBlock(x, y + h, z).id))) {
                    clear = false;
                    break;
                }
            }
            if (clear) return y;
        }
        return null;
    }

    function findProsperitySpawn(heightRequired) {
        if (forced) return { x: Math.floor(pX), y: Math.floor(pY), z: Math.floor(pZ) };
        let forcedCandidate = null;

        // 第一优先级：以玩家为中心，在 8~24 格环带内寻找合法地面。
        for (let attempt = 0; attempt < 48; attempt++) {
            let x = Math.floor(pX) + Math.floor(Math.random() * 49) - 24;
            let z = Math.floor(pZ) + Math.floor(Math.random() * 49) - 24;
            if (!isProsperityDistanceValid(x + 0.5, z + 0.5, pX, pZ)) continue;

            let safeY = findProsperitySafeY(x, z, pY, heightRequired);
            if (safeY !== null) return { x: x, y: safeY, z: z, centeredOn: 'player' };
        }

        // 第二优先级：玩家环带搜索失败后，改以判定阶段选定的随机村民为中心。
        if (hasFallbackVillager) {
            for (let attempt = 0; attempt < 48; attempt++) {
                let x = Math.floor(fallbackX) + Math.floor(Math.random() * 49) - 24;
                let z = Math.floor(fallbackZ) + Math.floor(Math.random() * 49) - 24;
                if (!isProsperityDistanceValid(x + 0.5, z + 0.5, fallbackX, fallbackZ)) continue;

                if (!forcedCandidate) {
                    forcedCandidate = { x: x, y: Math.floor(fallbackY), z: z, villagerFallback: true };
                }

                let safeY = findProsperitySafeY(x, z, fallbackY, heightRequired);
                if (safeY !== null) return { x: x, y: safeY, z: z, centeredOn: 'villager' };
            }
        }

        // 随机抽样极端情况下没有命中村民环带时，用确定性网格补出一个合法距离候选。
        if (!forcedCandidate) {
            let forceX = hasFallbackVillager ? fallbackX : pX;
            let forceY = hasFallbackVillager ? fallbackY : pY;
            let forceZ = hasFallbackVillager ? fallbackZ : pZ;
            for (let dx = -24; dx <= 24 && !forcedCandidate; dx++) {
                for (let dz = -24; dz <= 24; dz++) {
                    let x = Math.floor(forceX) + dx;
                    let z = Math.floor(forceZ) + dz;
                    if (!isProsperityDistanceValid(x + 0.5, z + 0.5, forceX, forceZ)) continue;
                    forcedCandidate = { x: x, y: Math.floor(forceY), z: z, villagerFallback: hasFallbackVillager };
                    break;
                }
            }
        }

        // 地形搜索失败时仍在满足 8~24 格距离的候选点强制生成，不再退回村民脚边。
        return forcedCandidate;
    }

    let golemCount = Math.floor(Math.random() * 2);          // 0~1 铁傀儡
    let guardCount = 2 + Math.floor(Math.random() * 3);      // 2~4 守卫
    let catCount = 1 + Math.floor(Math.random() * 4);        // 1~4 猫
    let survivorBatchTag = `udsd_prosperity_${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    let eligibleSurvivorCount = 0;

    let spawnedAnything = false;
    let firstSpawn = null;

    // 每次繁荣固定增加 1 名流浪商人；触发条件已保证玩家周围现有商人少于 5 名。
    let traderPos = findProsperitySpawn(2);
    if (traderPos) {
        let traderResult = level.server.runCommandSilent(
            `execute in ${level.dimension} positioned ${traderPos.x + 0.5} ${traderPos.y} ${traderPos.z + 0.5} ` +
            `run summon minecraft:wandering_trader ~ ~ ~ {DespawnDelay:48000,Tags:["${survivorBatchTag}"]}`
        );
        if (traderResult > 0) {
            firstSpawn = traderPos;
            eligibleSurvivorCount++;
            spawnedAnything = true;
        }
    }

    if (golemCount > 0) {
        let pos = findProsperitySpawn(3);
        if (pos) {
            let golem = level.createEntity('minecraft:iron_golem');
            if (golem) {
                golem.setPosition(pos.x + 0.5, pos.y, pos.z + 0.5);
                golem.spawn();
                if (!firstSpawn) firstSpawn = pos;
                spawnedAnything = true;
            }
        }
    }
    for (let i = 0; i < guardCount; i++) {
        let pos = findProsperitySpawn(2);
        if (pos) {
            let result = level.server.runCommandSilent(
                `execute in ${level.dimension} positioned ${pos.x + 0.5} ${pos.y} ${pos.z + 0.5} ` +
                `run summon guardvillagers:guard ~ ~ ~ {Tags:["${survivorBatchTag}"]}`
            );
            if (result > 0) {
                if (!firstSpawn) firstSpawn = pos;
                eligibleSurvivorCount++;
                spawnedAnything = true;
            }
        }
    }
    for (let i = 0; i < catCount; i++) {
        let pos = findProsperitySpawn(1);
        if (pos) {
            let result = level.server.runCommandSilent(
                `execute in ${level.dimension} positioned ${pos.x + 0.5} ${pos.y} ${pos.z + 0.5} ` +
                `run summon minecraft:cat ~ ~ ~`
            );
            if (result > 0) {
                if (!firstSpawn) firstSpawn = pos;
                spawnedAnything = true;
            }
        }
    }
    if (spawnedAnything) {
        udsdAmbientRecordTrigger(player, 'village_reinforcement', firstSpawn.x, firstSpawn.y, firstSpawn.z);
        player.tell(Text.gray("受到定点贸易的吸引，几名流浪者与守卫加入了你的基地。"));

        // 每波繁荣援军独立进行一次 50% 感染判定。命中后从本波实际生成的
        // 只从流浪商人和守卫中随机选择 0~5 个，施加 3 分钟真菌感染 VI。
        // 猫在 Spore 映射中会转化为 spore:saugling（畸尾婴），因此明确排除。
        // 即使随机到 0 个，仍按设计向触发事件的玩家发送检测提示。
        if (Math.random() < 0.50) {
            let infectedCount = Math.floor(Math.random() * (Math.min(5, eligibleSurvivorCount) + 1));
            if (infectedCount > 0) {
                level.server.runCommandSilent(
                    `execute in ${level.dimension} run effect give ` +
                    `@e[tag=${survivorBatchTag},sort=random,limit=${infectedCount}] ` +
                    `spore:mycelium_ef 180 5 true`
                );
            }
            player.tell(Text.red("[联合基地提示]检测到幸存者体内疑似存在真菌感染！"));
        }
    }

    // 批次标签只用于锁定本波实体，感染抽取完成后立即移除。
    level.server.runCommandSilent(
        `execute in ${level.dimension} run tag @e[tag=${survivorBatchTag}] remove ${survivorBatchTag}`
    );
    return spawnedAnything;
}

// 村民右键现在同时参与“聚落繁荣”与“交易活动吸引真菌”两套独立事件判定。
// 两者都有各自独立冷却；袭击判定不会取消正常交易界面。
//
// IMPORTANT: ItemEvents.entityInteracted(...) 的 target 参数是“手持物品过滤器”，
// 不是被交互实体过滤器。旧写法 ItemEvents.entityInteracted('minecraft:villager', ...)
// 实际并不能保证目标是村民，可能把无关交互误送进村民事件。
// 因此这里改为监听实体交互后，显式检查 event.target.type。
ItemEvents.entityInteracted(event => {
    let target = event.target;
    if (!target || !target.isAlive() || target.type.toString() !== 'minecraft:villager') return;

    checkOffworldVillagerInfectionInteraction(event.player, event.level, event.server, 'minecraft:villager');
    checkVillageProsperity(event.player, event.level, event.server);
    checkVillagerInteractionRaid(event.player, event.level, event.server, target, false, 'minecraft:villager');
});
// 交易置物台与原版村民职业站点：同时参与繁荣、异维度感染与袭击流程。
// “必定触发”只跳过 40% 随机抽取；Normal 难度原有的联合基地拦截仍然生效。
const UDSD_VILLAGER_RAID_TRIGGER_BLOCKS = [
    'trading_floor:trading_depot',
    'minecraft:barrel',
    'minecraft:blast_furnace',
    'minecraft:brewing_stand',
    'minecraft:cartography_table',
    'minecraft:cauldron',
    'minecraft:water_cauldron',
    'minecraft:lava_cauldron',
    'minecraft:powder_snow_cauldron',
    'minecraft:composter',
    'minecraft:fletching_table',
    'minecraft:grindstone',
    'minecraft:lectern',
    'minecraft:loom',
    'minecraft:smithing_table',
    'minecraft:smoker',
    'minecraft:stonecutter'
];

UDSD_VILLAGER_RAID_TRIGGER_BLOCKS.forEach(blockId => {
    BlockEvents.rightClicked(blockId, event => {
        checkVillageProsperity(event.player, event.level, event.server);
        checkOffworldVillagerInfectionInteraction(event.player, event.level, event.server, blockId);
        checkVillagerInteractionRaid(event.player, event.level, event.server, null, true, blockId);
    });
});

function checkVillageProsperity(player, level, server) {
    if (
        level.isClientSide() ||
        !player.isAlive() ||
        String(level.dimension) !== 'minecraft:overworld'
    ) return;

    let prosperityAction = '右键村民、交易站或村民职业站点';
    let prosperityEvent = '村民聚落繁荣';

    let prosperityRemaining = udsdAmbientGetCooldownRemaining(
        server,
        player,
        'village_reinforcement',
        'cd_village_reinforcement',
        14400
    );

    if (prosperityRemaining > 0) {
        if (global.udsdSpecialEventAudit) {
            global.udsdSpecialEventAudit(
                player,
                prosperityAction,
                prosperityEvent,
                'NOT_TRIGGERED',
                `独立冷却中，剩余 ${prosperityRemaining} tick`
            );
        }
        return;
    }

    // 使用 16 格范围统计聚落人口，覆盖规模更大的交易大厅与分散职业区。
    let box = player.getBoundingBox().inflate(16, 16, 16);
    let entities = level.getEntitiesWithin(box);

    let villagers = [];
    let wanderingTraders = 0;

    entities.forEach(e => {
        if (!e.isAlive()) return;

        let type = e.type.toString();

        if (type === 'minecraft:villager') villagers.push(e);
        else if (type === 'minecraft:wandering_trader') wanderingTraders++;
    });

    // 至少 2 个村民；不再检查铁傀儡和守卫数量。
    // 玩家周围 16 格已有 5 名流浪商人时停止触发，确保繁荣机制不会在本地继续增加商人。
    if (villagers.length >= 2 && wanderingTraders < 5) {
        let prosperityDiff = String(player.persistentData.difficultyLevel || 'normal').toLowerCase();

        // Master：联合基地将有限的幸存者引导至其它防区，整个繁荣事件不再生成任何援军，
        // 也不会进行本批幸存者的感染判定。仍消费原有 8~12 分钟独立冷却，避免反复触发提示。
        if (prosperityDiff === 'master') {
            let interceptCooldown = Math.floor(Math.random() * 4801) + 9600;
            udsdAmbientSetCooldown(
                server,
                player,
                'village_reinforcement',
                interceptCooldown,
                'cd_village_reinforcement'
            );
            player.tell(Text.aqua('由于你的基地目前处于防线突出部，幸存者已改道前往其他据点。'));
            console.info(
                `[AmbientEvent][MasterIntercept] 村民聚落繁荣已拦截: ` +
                `玩家=${player.username}, cooldown=${interceptCooldown}t`
            );
            if (global.udsdSpecialEventAudit) {
                global.udsdSpecialEventAudit(
                    player,
                    prosperityAction,
                    prosperityEvent,
                    'INTERCEPTED',
                    `Master 联合基地改道幸存者；已进入 ${interceptCooldown} tick 冷却`,
                    `villagers=${villagers.length}; wanderingTraders=${wanderingTraders}`
                );
            }
            return;
        }

        let fallbackVillager = villagers[Math.floor(Math.random() * villagers.length)];
        // 该事件本身已经有 8~12 分钟独立 CD，
        // 因此关闭 lastAmbientEvent 去重，避免额外再吃一轮 8~12 分钟冷却。
        attemptTriggerEvent(
            server,
            player,
            "village_reinforcement",
            () => triggerVillageReinforcement(level, player, fallbackVillager),
            true,
            prosperityAction
        );
    } else {
        if (global.udsdSpecialEventAudit) {
            global.udsdSpecialEventAudit(
                player,
                prosperityAction,
                prosperityEvent,
                'NOT_TRIGGERED',
                `条件不足：16格内村民=${villagers.length}（需>=2），流浪商人=${wanderingTraders}（需<5）`
            );
        }
    }
}

// ==========================================
//     事件一补充：村民交易活动吸引真菌袭击
// ==========================================
// 设计目标：专门提高大型村民交易所的防御压力。
// - 仅在玩家实际右键村民时判定，不做任何周期扫描。
// - 不在冷却时才进行 40% 概率判定。
// - 触发或被拦截后进入固定 3 个游戏日（72000 tick）独立冷却。
// - 基础袭击沿用现有村民聚落袭击的难度兵力，再根据玩家 8 格内村民数量追加敌军。
const UDSD_VILLAGER_TRADE_RAID_COOLDOWN = 72000;
const UDSD_OFFWORLD_VILLAGER_INFECTION_DURATION = 3600; // 3 分钟
const UDSD_OFFWORLD_VILLAGER_INFECTION_AMPLIFIER = 3;  // 真菌感染 IV
const UDSD_OFFWORLD_VILLAGER_INFECTION_COOLDOWN = 6000; // 5 分钟

function ambientIsOverworld(level) {
    return level && String(level.dimension) === 'minecraft:overworld';
}

// 仅在右键村民、交易站或原版村民职业站点时执行局部扫描。
// 冷却按玩家独立计算；主世界交互不扫描、不写入冷却。
function checkOffworldVillagerInfectionInteraction(player, level, server, interactionId, forced) {
    if (!player || level.isClientSide() || (!forced && (!player.isAlive() || ambientIsOverworld(level)))) return;

    let remaining = udsdAmbientGetCooldownRemaining(
        server,
        player,
        'offworld_villager_infection',
        'cd_offworld_villager_infection',
        UDSD_OFFWORLD_VILLAGER_INFECTION_COOLDOWN
    );
    if (!forced && remaining > 0) return;

    let box = player.getBoundingBox().inflate(8, 8, 8);
    let villagers = forced ? [player] : level.getEntitiesWithin(box).filter(entity =>
        entity.isAlive() && entity.type.toString() === 'minecraft:villager'
    );
    if (villagers.length <= 0) return;

    let affected = 0;
    villagers.forEach(villager => {
        try {
            villager.potionEffects.add(
                'spore:mycelium_ef',
                UDSD_OFFWORLD_VILLAGER_INFECTION_DURATION,
                UDSD_OFFWORLD_VILLAGER_INFECTION_AMPLIFIER
            );
            if (affected === 0) udsdAmbientRecordTrigger(player, 'offworld_villager_infection', villager.x, villager.y, villager.z);
            affected++;
        } catch (e) {
            console.error(`[AmbientEvent][OffworldVillagerInfection] 施加效果失败: entity=${villager}, error=${e}`);
        }
    });

    if (affected <= 0) return;

    udsdAmbientSetCooldown(
        server,
        player,
        'offworld_villager_infection',
        UDSD_OFFWORLD_VILLAGER_INFECTION_COOLDOWN,
        'cd_offworld_villager_infection'
    );
    console.info(
        `[AmbientEvent][OffworldVillagerInfection] 玩家=${player.username}, ` +
        `维度=${level.dimension}, 交互=${interactionId}, 感染村民=${affected}, ` +
        `冷却=${UDSD_OFFWORLD_VILLAGER_INFECTION_COOLDOWN}t`
    );
}

function notifyVillagerTradeRaidChat(server, playerName, message) {
    // 村民交互会立即打开交易 GUI；延迟 2 tick 再发聊天，确保左下角聊天框稳定可见。
    server.scheduleInTicks(2, () => {
        let target = server.getPlayer(playerName);
        if (target) target.tell(message);
    });
}

function checkVillagerInteractionRaid(player, level, server, interactedVillager, guaranteedByBlock, interactionId) {
    if (!player || !player.isAlive() || level.isClientSide()) return;

    let blockTrigger = guaranteedByBlock === true;
    let actionDesc = blockTrigger
        ? `右键村民交易设施 ${String(interactionId || '<unknown>')}`
        : '右键村民进行交易';
    let eventName = '村民交易诱发真菌袭击';

    // 第一层硬校验：必须真的是一次对“活着的原版村民”的实体交互。
    // 这一步必须放在概率、拦截和冷却写入之前，避免潜影盒/其它实体/错误监听误触发。
    if (!blockTrigger && (!interactedVillager || !interactedVillager.isAlive() || interactedVillager.type.toString() !== 'minecraft:villager')) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'NOT_TRIGGERED', '交互目标不是存活的 minecraft:villager，拒绝进入事件判定');
        return;
    }

    // 不限制维度。
    // 只要玩家实际右键了一只存活的原版村民，就允许进入袭击判定。

    let pData = player.persistentData;
    let currentTick = server.tickCount;

    if (!udsdAmbientCommandMode) udsdAmbientEnsurePlayerSession(server, player);

    // Forge/KubeJS 的实体交互在部分情况下会因主副手产生同 tick/相邻 tick 的重复事件。
    // 用一个极短的运行时防抖避免一次右键获得两次 40% 抽取机会。跨重启出现负差值时自动放行。
    let lastInteractTick = Number(pData.udsdLastVillagerTradeInteractTick || -1000000);
    let interactDelta = currentTick - lastInteractTick;
    if (udsdAmbientReadLastInteraction(server, player) && interactDelta >= 0 && interactDelta <= 1) return;
    if (!udsdAmbientCommandMode) {
        pData.udsdLastVillagerTradeInteractTick = currentTick;
        pData.udsdAmbientTradeDebounceEpoch = udsdAmbientResetEpoch(server, 'village_trade_raid');
    }

    let tradeRaidRemaining = udsdAmbientGetCooldownRemaining(server, player, 'village_trade_raid', 'cd_village_trade_raid', UDSD_VILLAGER_TRADE_RAID_COOLDOWN);

    // 冷却期间直接短路：不扫描村民、不进行随机数判定。
    if (tradeRaidRemaining > 0) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'NOT_TRIGGERED', `独立冷却中，剩余 ${tradeRaidRemaining} tick`);
        return;
    }

    // 村民实体交互保留 40% 判定；交易设施/职业站点交互在冷却就绪时跳过概率判定。
    if (!blockTrigger) {
        let triggerRoll = Math.random();
        if (triggerRoll >= 0.40) {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'NOT_TRIGGERED', `概率未命中：roll=${triggerRoll.toFixed(4)} >= 0.40`);
            return;
        }
    }

    // 只有 40% 判定成功后才扫描 8 格内村民数量，用于后续规模计算。
    // 旧代码会把 0 只村民强制改成 1；现在 0 只直接退出，绝不允许“无村民袭击”。
    let box = player.getBoundingBox().inflate(8, 8, 8);
    let nearby = level.getEntitiesWithin(box);
    let nearbyVillagers = nearby.filter(e => e.isAlive() && e.type.toString() === 'minecraft:villager');
    let villagerCount = nearbyVillagers.length;
    if (villagerCount <= 0) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
            player,
            actionDesc,
            eventName,
            'NOT_TRIGGERED',
            `${blockTrigger ? '设施交互触发条件满足' : '40%概率命中'}，但8格内实际村民=0；拒绝触发且不进入冷却`
        );
        return;
    }

    let diff = String(pData.difficultyLevel || 'normal').toLowerCase();

    // 确认真实存在村民后再进行联合基地拦截判定：Normal 50%，Master 75%。
    let interceptRoll = Math.random();
    if (diff === 'normal' && interceptRoll < 0.50) {
        udsdAmbientSetCooldown(server, player, 'village_trade_raid', UDSD_VILLAGER_TRADE_RAID_COOLDOWN, 'cd_village_trade_raid');
        notifyVillagerTradeRaidChat(server, player.username, Text.aqua(`联合基地部队已帮助${player.username}的定居点拦截了一次【村民交易诱发真菌袭击】。注意，此为普通难度额外增援，提高难度后会失效，请留意基地防守。`));
        notifyVillagerTradeRaidChat(server, player.username, Text.gold(`联合基地通讯：【村民交易诱发真菌袭击】事件是因为交易行为本身有概率吸引真菌袭击，请加强交易区域防守。`));
        console.info(`[AmbientEvent][NormalIntercept] 村民交易袭击已拦截: 玩家=${player.username}, villagers=${villagerCount}, cooldown=${UDSD_VILLAGER_TRADE_RAID_COOLDOWN}t`);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'INTERCEPTED', `${blockTrigger ? '设施交互必定判定' : '40%事件判定成功'}；8格内村民=${villagerCount}；Normal 联合基地拦截命中，roll=${interceptRoll.toFixed(4)} < 0.50；已进入 ${UDSD_VILLAGER_TRADE_RAID_COOLDOWN} tick 冷却`);
        return;
    }

    if (diff === 'master' && interceptRoll < 0.75) {
        udsdAmbientSetCooldown(server, player, 'village_trade_raid', UDSD_VILLAGER_TRADE_RAID_COOLDOWN, 'cd_village_trade_raid');
        notifyVillagerTradeRaidChat(server, player.username, Text.aqua('联合基地认为您应该将注意力放在真菌主力部队上，今日有足够的富余力量帮助您拦截进攻村民交易所的真菌。注意！并不是每次都能做到！'));
        console.info(`[AmbientEvent][MasterIntercept] 村民交易袭击已拦截: 玩家=${player.username}, villagers=${villagerCount}, roll=${interceptRoll.toFixed(4)}, cooldown=${UDSD_VILLAGER_TRADE_RAID_COOLDOWN}t`);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'INTERCEPTED', `${blockTrigger ? '设施交互必定判定' : '40%事件判定成功'}；8格内村民=${villagerCount}；Master 联合基地 75% 拦截命中，roll=${interceptRoll.toFixed(4)} < 0.75；已进入 ${UDSD_VILLAGER_TRADE_RAID_COOLDOWN} tick 冷却`);
        return;
    }

    // 村民交易袭击与其它 ambient event 不同：失败不进入冷却。
    // 设施触发没有 interactedVillager；此时使用附近随机一名村民作为异维度空投锚点。
    let raidAnchorVillager = interactedVillager && interactedVillager.isAlive()
        ? interactedVillager
        : nearbyVillagers[Math.floor(Math.random() * nearbyVillagers.length)];
    let spawned = triggerVillagerInteractionRaid(level, player, villagerCount, raidAnchorVillager);
    if (spawned > 0) {
        udsdAmbientSetCooldown(server, player, 'village_trade_raid', UDSD_VILLAGER_TRADE_RAID_COOLDOWN, 'cd_village_trade_raid');
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'TRIGGERED', `${blockTrigger ? '设施交互必定触发' : '事件判定成功'}并生成 ${spawned} 个敌对单位；难度=${diff}；附近村民=${villagerCount}；已进入 ${UDSD_VILLAGER_TRADE_RAID_COOLDOWN} tick 冷却`);
    } else {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'NOT_TRIGGERED', `40%事件判定成功，但没有实体成功生成；不进入冷却；难度=${diff}；附近村民=${villagerCount}`);
    }
}

function triggerVillagerInteractionRaid(level, player, villagerCount, anchorVillager, forced) {
    let diff = player.persistentData.difficultyLevel || 'normal';
    let mobs = [];

    function add(type, count) {
        for (let i = 0; i < count; i++) mobs.push(type);
    }

    // 与现有 news.js 村民聚落地面袭击保持同一套基础兵力。
    if (diff === 'master') {
        add('spore:vanguard', 1);
        add('spore:reaper', 3);
        add('spore:inf_pillager', 12);
        add('spore:inf_vindicator', 6);
        add('spore:grober', 2);
        add('spore:hvindicator', 6);
        add('spore:gazenbreacher', 1);
    } else if (diff === 'expert') {
        add('spore:vanguard', 1);
        add('spore:reaper', 3);
        add('spore:inf_pillager', 12);
        add('spore:inf_vindicator', 6);
        add('spore:grober', 2);
        add('spore:hvindicator', 2);
    } else {
        // 难度 1 未被拦截时默认投放 1 个先兆者；90% 概率整批替换为突袭编队。
        // 无论是否替换，都保留原有玩家提示文案。
        if (Math.random() < 0.90) {
            add('spore:protector', 2);   // 守护者（感染人类进化体）
            add('spore:nuclea', 1);      // 纳克拉维
            add('spore:gargoyle', 4);    // 石像鬼
            add('spore:gorgon', 2);      // 戈耳工
        } else {
            add('spore:vanguard', 1);    // 先兆者
        }
    }

    // Expert / Master 才按村民规模追加额外兵力。
    // Normal 即使放行，也不再按村民规模追加兵力。
    if (diff !== 'normal') {
        // 每个村民：随机追加以下三组之一：
        // 1 Busser / 2 感染掠夺者 / 1 感染卫道士。
        for (let i = 0; i < villagerCount; i++) {
            let roll = Math.floor(Math.random() * 3);
            if (roll === 0) add('spore:busser', 1);
            else if (roll === 1) add('spore:inf_pillager', 2);
            else add('spore:inf_vindicator', 1);
        }

        // 每三个村民：额外 1 石像鬼或 1 感染唤魔者。
        let threeGroups = Math.floor(villagerCount / 3);
        for (let i = 0; i < threeGroups; i++) {
            add(Math.random() < 0.5 ? 'spore:gargoyle' : 'spore:inf_evoker', 1);
        }

        // 每五个村民：额外 1 感染铁傀儡（当前 Spore 配置中的 inf_contruct）。
        add('spore:inf_contruct', Math.floor(villagerCount / 5));
    }

    // 复用 news.js 已在实服验证的地表搜索规则。
    // 主搜索改为在玩家/交易村民周围 48~64 格寻找最高合法地表，避免袭击直接贴脸落在交易大厅/基地核心。
    // 如果主搜索失败，则继续使用四方向 ±80 格随机保底。
    let pxRaw = Number(player.getX()), py = Number(player.getY()), pzRaw = Number(player.getZ());
    if (!Number.isFinite(pxRaw) || !Number.isFinite(py) || !Number.isFinite(pzRaw)) return 0;

    let px = Math.floor(pxRaw);
    let pz = Math.floor(pzRaw);

    let offworld = !ambientIsOverworld(level);

    // 主世界继续使用玩家周围 48~64 格的原有逻辑。
    // 其它维度改为在真实村民正上方空投，避免末地岛屿外/下界基岩顶层等错误落点。
    let spawnPos = offworld && !forced
        ? findAmbientOffworldRaidSpawnAboveVillager(level, anchorVillager)
        : findAmbientVillagerRaidSpawnAroundPlayer(level, player, 48, 64, 80);

    // 异维度锚点极端情况下不可用时，仍使用原有搜索作为最后保底，不能让事件静默消失。
    if (!spawnPos && offworld && !forced) {
        spawnPos = findAmbientVillagerRaidSpawnAroundPlayer(level, player, 48, 64, 80);
    }

    if (forced && !spawnPos) spawnPos = { x: pxRaw, y: py, z: pzRaw };
    let usedFallback = !!(spawnPos && spawnPos.fallback);

    if (!spawnPos) {
        console.warn(
            `[AmbientEvent] 村民交易袭击触发，但当前维度玩家周围48~64格及四向±80格 ` +
            `均未找到已加载安全落点：player=${player.username}, ` +
            `dim=${level.dimension}, pos=(${px},${Math.floor(py)},${pz})`
        );
        return 0;
    }

    let spawned = 0;
    mobs.forEach((mobId, index) => {
        try {
            let mob = level.createEntity(mobId);
            if (!mob) return;

            // 与 news.js 村民袭击相同：以一个已验证地表锚点为中心，在约 8×8 范围内散开。
            // Y 固定使用已验证地表高度，不再为每只怪重复扫描整根地形柱。
            let spread = offworld ? 4 : 8;
            let ox = (Math.random() - 0.5) * spread;
            let oz = (Math.random() - 0.5) * spread;
            let mobX = spawnPos.x + ox;
            let mobZ = spawnPos.z + oz;
            if (!Number.isFinite(mobX) || !Number.isFinite(spawnPos.y) || !Number.isFinite(mobZ)) return;

            mob.setPosition(mobX, spawnPos.y, mobZ);
            if (spawnPos.forcedAir) {
                mob.potionEffects.add('minecraft:slow_falling', offworld ? 400 : 200, 0);
                mob.potionEffects.add('minecraft:invisibility', 200, 0);
                mob.potionEffects.add('minecraft:resistance', 200, 2);
            }
            mob.spawn();
            spawned++;
        } catch (e) {
            console.error(`[AmbientEvent][VillageTradeRaid] 生成实体失败：mob=${mobId}, player=${player.username}, error=${e}`);
        }
    });

    if (spawned > 0 && spawnPos.forcedAir && global.udsdSpawnGroberProjectiles) {
        spawned += global.udsdSpawnGroberProjectiles(
            level, spawnPos.x, spawnPos.y, spawnPos.z, 4, 'village_trade_raid_forced_air'
        );
    }

    if (spawned > 0) {
        udsdAmbientRecordTrigger(player, 'village_trade_raid', spawnPos.x, spawnPos.y, spawnPos.z);
        notifyVillagerTradeRaidChat(level.server, player.username, Text.darkRed(`⚠ 警告：频繁的村民交易暴露了聚落位置！真菌正在包围交易区！`));
        if (diff === 'normal') {
            notifyVillagerTradeRaidChat(level.server, player.username, Text.gray(`联合基地防线已拦截大部分菌群，仅有 1 个先兆者突破封锁。`));
        } else {
            notifyVillagerTradeRaidChat(level.server, player.username, Text.gray(`本次袭击生成 ${spawned} 个真菌敌对单位；注意村民越集中，真菌袭击规模越大。`));
        }
        notifyVillagerTradeRaidChat(level.server, player.username, Text.yellow(`   敌军落点: X:${Math.floor(spawnPos.x)}, Y:${Math.floor(spawnPos.y)}, Z:${Math.floor(spawnPos.z)}`));
        level.playSound(null, spawnPos.x, spawnPos.y, spawnPos.z, 'minecraft:entity.zombie.ambient', 'hostile', 1.0, 0.55);
        console.info(`[AmbientEvent] ⚔ 村民交易袭击: 玩家=${player.username}, 村民=${villagerCount}, 生成=${spawned}, 难度=${diff}, 维度=${level.dimension}, 落点=(${spawnPos.x},${spawnPos.y},${spawnPos.z}), 村民上方=${!!spawnPos.aboveVillager}, 保底=${usedFallback}, 空中强制=${!!spawnPos.forcedAir}`);
    } else {
        console.warn(`[AmbientEvent] 村民交易袭击已选定落点，但没有任何实体成功生成：${player.username} @ (${spawnPos.x}, ${spawnPos.y}, ${spawnPos.z}), 空中强制=${!!spawnPos.forcedAir}`);
    }

    return spawned;
}

// ==========================================
//  事件一补充B：大型村民聚集区周期性真菌袭击
// ==========================================
// 从 news.js 迁移。
// 用途：覆盖 Trading Floor 等不要求玩家直接右键村民的自动/集中交易方式。
//
// 保留旧机制：
// - 每 10 分钟扫描一次。
// - 玩家当前 32 格范围内必须存在 >8 个村民。
// - 满足条件后 20% 概率进入事件。
// - Normal：联合基地有 50% 概率拦截；未拦截时生成低难度袭击兵力。
// - Expert / Master：真正生成原有兵力。
// - 不要求登记定居点。
// - 不要求玩家靠近 settlementX/Z。
// - 不限制维度。
// - 袭击落点改为玩家当前位置 96~112 格外；四方向 ±112 保底。
// [2026-09-29] 按平衡调整暂时禁用；保留实现以便后续恢复。
const UDSD_ENABLE_PERIODIC_VILLAGER_RAID = false;

function ambientPeriodicVillagerRaidMobList(diff) {
    let mobs = [];

    function add(type, count) {
        for (let i = 0; i < count; i++) mobs.push(type);
    }

    if (diff === 'expert') {
        add('spore:vanguard', 1);
        add('spore:reaper', 3);
        add('spore:inf_pillager', 12);
        add('spore:inf_vindicator', 6);
        add('spore:grober', 2);
        add('spore:hvindicator', 2);
    } else if (diff === 'master') {
        add('spore:vanguard', 1);
        add('spore:reaper', 3);
        add('spore:inf_pillager', 12);
        add('spore:inf_vindicator', 6);
        add('spore:grober', 2);
        add('spore:hvindicator', 6);
        add('spore:gazenbreacher', 1);
    } else {
        // 难度 1：默认刷新 1 个收割者；其中 90% 概率将其整批替换为突袭编队。
        // 替换结果只影响兵力，不改变任何玩家可见文案。
        if (Math.random() < 0.90) {
            add('spore:protector', 2);   // 守护者（感染人类进化体）
            add('spore:nuclea', 1);      // 纳克拉维
            add('spore:gargoyle', 4);    // 石像鬼
            add('spore:gorgon', 2);      // 戈耳工
        } else {
            add('spore:reaper', 1);      // 收割者
        }
    }

    return mobs;
}

function spawnAmbientPeriodicVillagerRaid(level, player, diff, forced) {
    let spawnPos = findAmbientVillagerRaidSpawnAroundPlayer(
        level,
        player,
        96,
        112,
        112
    );

    if (forced && !spawnPos) spawnPos = { x: player.x, y: player.y, z: player.z };
    if (!spawnPos) {
        console.warn(
            `[AmbientEvent][PeriodicVillagerRaid] 未找到合法落点: ` +
            `player=${player.username}, dim=${level.dimension}`
        );

        if (global.udsdSpecialEventAudit) {
            global.udsdSpecialEventAudit(
                player,
                '10分钟村民聚落周期扫描',
                '村民聚落周期袭击',
                'NOT_TRIGGERED',
                '20%事件概率命中，但玩家周围96~112格及四向±112格均未找到已加载安全落点'
            );
        }

        return 0;
    }

    let mobs = ambientPeriodicVillagerRaidMobList(diff);
    let spawned = 0;

    mobs.forEach(mobId => {
        try {
            let mob = level.createEntity(mobId);
            if (!mob) return;

            let dx = (Math.random() - 0.5) * 8;
            let dz = (Math.random() - 0.5) * 8;

            mob.setPosition(
                spawnPos.x + dx,
                spawnPos.y,
                spawnPos.z + dz
            );

            if (spawnPos.forcedAir) {
                mob.potionEffects.add('minecraft:slow_falling', 200, 0);
                mob.potionEffects.add('minecraft:invisibility', 200, 0);
                mob.potionEffects.add('minecraft:resistance', 200, 2);
            }
            mob.spawn();
            spawned++;
        } catch (e) {
            console.error(
                `[AmbientEvent][PeriodicVillagerRaid] 生成实体失败: ` +
                `player=${player.username}, mob=${mobId}, error=${e}`
            );
        }
    });

    if (spawned > 0 && spawnPos.forcedAir && global.udsdSpawnGroberProjectiles) {
        spawned += global.udsdSpawnGroberProjectiles(
            level, spawnPos.x, spawnPos.y, spawnPos.z, 4, 'villager_periodic_raid_forced_air'
        );
    }

    if (spawned <= 0) {
        if (global.udsdSpecialEventAudit) {
            global.udsdSpecialEventAudit(
                player,
                '10分钟村民聚落周期扫描',
                '村民聚落周期袭击',
                'NOT_TRIGGERED',
                `已选定袭击落点，但实体生成数=0；空中强制=${!!spawnPos.forcedAir}`
            );
        }

        return 0;
    }

    player.tell(
        Text.darkRed(
            "⚠ 警告：大量村民活动吸引了真菌注意，敌军正在向你当前的交易区域聚集！"
        )
    );

    player.tell(
        Text.yellow(
            `   敌军落点: X:${Math.floor(spawnPos.x)}, ` +
            `Y:${Math.floor(spawnPos.y)}, ` +
            `Z:${Math.floor(spawnPos.z)}`
        )
    );

    try {
        level.playSound(
            null,
            spawnPos.x,
            spawnPos.y,
            spawnPos.z,
            'minecraft:entity.zombie.ambient',
            'hostile',
            1.0,
            0.5
        );
    } catch (e) {}

    console.info(
        `[AmbientEvent] ⚔ 村民聚落周期袭击: ` +
        `player=${player.username}, dim=${level.dimension}, ` +
        `difficulty=${diff}, spawned=${spawned}, ` +
        `spawn=(${spawnPos.x},${spawnPos.y},${spawnPos.z}), ` +
        `fallback=${!!spawnPos.fallback}, forcedAir=${!!spawnPos.forcedAir}`
    );

    if (global.udsdSpecialEventAudit) {
        global.udsdSpecialEventAudit(
            player,
            '10分钟村民聚落周期扫描',
            '村民聚落周期袭击',
            'TRIGGERED',
            `成功生成 ${spawned} 个真菌敌对单位`,
            `spawn=(${Math.floor(spawnPos.x)},${Math.floor(spawnPos.y)},${Math.floor(spawnPos.z)}); difficulty=${diff}; dim=${level.dimension}; forcedAir=${!!spawnPos.forcedAir}`
        );
    }

    if (spawned > 0) udsdAmbientRecordTrigger(player, 'villager_periodic_raid', spawnPos.x, spawnPos.y, spawnPos.z);
    return spawned;
}

// 每个维度独立进行周期扫描。
// 只处理当前实际处于该维度的玩家，因此同一个玩家不会被其它维度重复扫描。
function udsdCheckPeriodicVillagerRaid(server, player, level) {
    let currentDim = String(level.dimension);
    let pData = player.persistentData;
    let actionDesc = '10分钟村民聚落周期扫描';
    let eventName = '村民聚落周期袭击';

    // 不再检查 hasSettlement / settlementX / settlementZ。
    // 直接以玩家当前区域内真实存在的村民作为判定依据。
    let box = player.getBoundingBox().inflate(32, 32, 32);
    let villagers = level.getEntitiesWithin(box).filter(e =>
        e.isAlive() &&
        e.type.toString() === 'minecraft:villager'
    );

    if (villagers.length < 4) {
        if (global.udsdSpecialEventAudit) {
            global.udsdSpecialEventAudit(
                player,
                actionDesc,
                eventName,
                'NOT_TRIGGERED',
                `32格内村民=${villagers.length}，未达到>=4的条件`,
                `dim=${currentDim}`
            );
        }
        return;
    }

    let diff = String(pData.difficultyLevel || 'normal').toLowerCase();

    // 保留旧设计：只有 Normal 使用这条独立冷却。
    if (diff === 'normal') {
        let remaining = udsdAmbientGetCooldownRemaining(
            server,
            player,
            'villager_periodic_raid',
            'cd_villager_periodic_raid',
            14400
        );

        if (remaining > 0) {
            if (global.udsdSpecialEventAudit) {
                global.udsdSpecialEventAudit(
                    player,
                    actionDesc,
                    eventName,
                    'NOT_TRIGGERED',
                    `Normal 独立冷却中，剩余 ${remaining} tick`,
                    `villagers=${villagers.length}; dim=${currentDim}`
                );
            }
            return;
        }
    }

    let raidRoll = Math.random();

    if (raidRoll >= 0.20) {
        if (global.udsdSpecialEventAudit) {
            global.udsdSpecialEventAudit(
                player,
                actionDesc,
                eventName,
                'NOT_TRIGGERED',
                `20%概率未命中：roll=${raidRoll.toFixed(4)} >= 0.20`,
                `villagers=${villagers.length}; difficulty=${diff}; dim=${currentDim}`
            );
        }
        return;
    }

    let interceptRoll = Math.random();
    if (diff === 'normal' && interceptRoll < 0.50) {
        let randomCooldown =
            Math.floor(Math.random() * 4801) + 9600;

        udsdAmbientSetCooldown(
            server,
            player,
            'villager_periodic_raid',
            randomCooldown,
            'cd_villager_periodic_raid'
        );

        player.tell(
            Text.aqua(
                `联合基地部队已帮助${player.username}的交易区域拦截了一次` +
                `【村民聚落真菌袭击】。注意，此为普通难度额外增援，` +
                `提高难度后会失效，请留意交易区防守。`
            )
        );
        player.tell(
            Text.gold(
                `联合基地通讯：【村民聚落真菌袭击】事件是因为您所在区域32格内聚集了至少4名村民，` +
                `聚落规模已引起真菌网络注意，请加强交易区及聚落外围防守。`
            )
        );

        console.info(
            `[AmbientEvent][NormalIntercept] 村民聚落周期袭击已拦截: ` +
            `player=${player.username}, villagers=${villagers.length}, ` +
            `dim=${currentDim}, cooldown=${randomCooldown}t`
        );

        if (global.udsdSpecialEventAudit) {
            global.udsdSpecialEventAudit(
                player,
                actionDesc,
                eventName,
                'INTERCEPTED',
                `20%事件概率命中；Normal 联合基地 50% 拦截命中，` +
                `roll=${interceptRoll.toFixed(4)} < 0.50；` +
                `已进入 ${randomCooldown} tick 冷却`,
                `villagers=${villagers.length}; dim=${currentDim}`
            );
        }

        return;
    }

    if (global.udsdSpecialEventAudit) {
        global.udsdSpecialEventAudit(
            player,
            actionDesc,
            eventName,
            'PENDING',
            '20%事件概率命中，开始寻找玩家周围96~112格袭击落点',
            `villagers=${villagers.length}; difficulty=${diff}; dim=${currentDim}`
        );
    }

    let spawned = spawnAmbientPeriodicVillagerRaid(
        level,
        player,
        diff
    );

    // Normal 放行后也只在确实生成敌军时写入独立冷却；生成失败仍允许后续重试。
    if (diff === 'normal' && spawned > 0) {
        let randomCooldown = Math.floor(Math.random() * 4801) + 9600;
        udsdAmbientSetCooldown(
            server,
            player,
            'villager_periodic_raid',
            randomCooldown,
            'cd_villager_periodic_raid'
        );
    }
}

LevelEvents.tick(event => {
    if (!UDSD_ENABLE_PERIODIC_VILLAGER_RAID) return;
    let level = event.level;
    if (level.isClientSide()) return;

    let serverTick = Math.floor(Number(event.server.tickCount));
    if (!Number.isFinite(serverTick)) return;
    if (!global.udsdIsPeriodicPhaseDue(serverTick, 12000, 500)) return;

    let currentDim = String(level.dimension);
    let server = event.server;
    let cycle = Math.floor((serverTick - 500) / 12000);
    let taskKey = `villager-periodic-scan:${currentDim}:${cycle}`;
    let runScan = () => {
    let liveLevel = server.getLevel(currentDim);
    if (!liveLevel) return;
    let level = liveLevel;
    let players = server.getPlayers();

    players.forEach(player => {
        if (!player || !player.isAlive()) return;
        if (String(player.level.dimension) !== currentDim) return;

        udsdCheckPeriodicVillagerRaid(server, player, level);
    });

    };
    if (global.udsdEnqueueHeavyTask) global.udsdEnqueueHeavyTask(server, taskKey, runScan);
    else runScan();
});

// ==========================================
//  事件二、四、七：施工监听 (优化版：短路拦截与防抖)
// ==========================================
function udsdApplyHighLowContamination(player, entities) {
    let affected = false;
    player.tell(Text.darkRed("❌ 警告：你在极端的施工环境中偶遇了大气孢子风暴！"));
    entities.forEach(e => {
        if (!e.isAlive()) return;
        let type = e.type.toString();
        if (e.isPlayer() || type === 'minecraft:villager' || type === 'guardvillagers:guard') {
            e.potionEffects.add('spore:mycelium_ef', 3600, 2);
            affected = true;
        } else if (type === 'minecraft:iron_golem') {
            e.potionEffects.add('spore:corrosion', 2400, 2);
            affected = true;
        }
    });
    if (affected) udsdAmbientRecordTrigger(player, 'high_low_contamination', player.x, player.y, player.z);
    return affected;
}

function udsdSpawnSporeCloudBurst(player, diffStr) {
    let minBlocks = diffStr === 'expert' ? 1 : (diffStr === 'master' ? 3 : 1);
    let maxBlocks = diffStr === 'expert' ? 5 : (diffStr === 'master' ? 9 : 3);
    let targetCount = Math.floor(Math.random() * (maxBlocks - minBlocks + 1)) + minBlocks;
    let spawnedCount = 0;
    let pLevel = player.level;
    let firstResult = null;

    // 1. 在玩家身旁生成实体污染云方块 (保留原逻辑)
    for (let i = 0; i < targetCount * 3; i++) {
        if (spawnedCount >= targetCount) break;
        let dx = Math.floor(Math.random() * 3) - 1, dy = Math.floor(Math.random() * 3) - 1, dz = Math.floor(Math.random() * 3) - 1;
        let block = pLevel.getBlock(player.getX() + dx, player.getY() + dy, player.getZ() + dz);
        if (['minecraft:air', 'minecraft:cave_air', 'minecraft:void_air'].includes(block.id)) {
            block.set('adpother:spore_cloud');
            if (!firstResult) firstResult = { x: block.x, y: block.y, z: block.z };
            spawnedCount++;
        }
    }

    // 2. 额外生成 1~16 堆孢子云掉落物，每堆 1~3 个。
    // [2026-08-29 NaN 安全版]
    // 不再使用 angle/radius + sin/cos 浮点环形坐标。
    // 改为：玩家有限坐标 -> floor 成整数基准 -> 随机整数 dx/dz ->
    // 距离平方约束在 12~18 格 -> 随机整数 dy 5~12。
    // 这样 intended 坐标始终是明确整数；如果 spawn 后仍变 NaN，
    // 就可以直接判定为实体生成/模组后处理阶段污染，而不是坐标算法本身。
    let rawPX = Number(player.getX());
    let rawPY = Number(player.getY());
    let rawPZ = Number(player.getZ());
    let baseFinite = isFinite(rawPX) && isFinite(rawPY) && isFinite(rawPZ);

    if (!baseFinite) {
        console.error(`[SporeCloudBurst] 玩家基准坐标非法，取消本次掉落物生成: player=${player.username} pos=(${rawPX},${rawPY},${rawPZ})`);
    } else {
        let baseX = Math.floor(rawPX);
        let baseY = Math.floor(rawPY);
        let baseZ = Math.floor(rawPZ);
        let pileCount = Math.floor(Math.random() * 16) + 1;

        for (let i = 0; i < pileCount; i++) {
            let dx = 14;
            let dz = 0;
            let foundOffset = false;

            // 最多抽 16 次整数偏移；12~18 格的圆环区域命中率足够高。
            for (let attempt = 0; attempt < 16; attempt++) {
                let testDx = Math.floor(Math.random() * 37) - 18; // -18..18
                let testDz = Math.floor(Math.random() * 37) - 18; // -18..18
                let distSq = testDx * testDx + testDz * testDz;
                if (distSq >= 144 && distSq <= 324) {
                    dx = testDx;
                    dz = testDz;
                    foundOffset = true;
                    break;
                }
            }

            // 极低概率连续未命中时，用四向 14 格整数保底，不再继续随机浮点计算。
            if (!foundOffset) {
                let fallbackDir = Math.floor(Math.random() * 4);
                if (fallbackDir === 0) { dx = 14; dz = 0; }
                else if (fallbackDir === 1) { dx = -14; dz = 0; }
                else if (fallbackDir === 2) { dx = 0; dz = 14; }
                else { dx = 0; dz = -14; }
            }

            let ix = baseX + dx;
            let iy = baseY + 5 + Math.floor(Math.random() * 8); // +5..+12
            let iz = baseZ + dz;

            // 生成前保险：理论上纯整数运算不可能得到 NaN/Infinity。
            if (!isFinite(ix) || !isFinite(iy) || !isFinite(iz)) {
                console.error(`[SporeCloudBurst] 生成前坐标非法，跳过该堆: player=${player.username} intended=(${ix},${iy},${iz}) base=(${baseX},${baseY},${baseZ}) offset=(${dx},${dz})`);
                continue;
            }

            let itemEnt = pLevel.createEntity('minecraft:item');
            if (!itemEnt) {
                console.error(`[SporeCloudBurst] 无法创建 minecraft:item，跳过该堆: player=${player.username}`);
                continue;
            }

            let itemCount = Math.floor(Math.random() * 3) + 1;
            itemEnt.item = Item.of('adpother:spore_cloud', itemCount);
            itemEnt.setPosition(ix, iy, iz);
            itemEnt.setMotion(0, 0, 0);
            itemEnt.spawn();

            // 生成后立即检查一次：如果某个 spawn hook / AdPother 后处理
            // 当场把坐标改坏，就在进入正常 ItemEntity.tick 前直接删除并留下证据。
            let actualX = Number(itemEnt.getX());
            let actualY = Number(itemEnt.getY());
            let actualZ = Number(itemEnt.getZ());
            if (!isFinite(actualX) || !isFinite(actualY) || !isFinite(actualZ)) {
                console.error(`[SporeCloudBurst] ItemEntity spawn 后坐标被污染，已立即丢弃: player=${player.username} count=${itemCount} intended=(${ix},${iy},${iz}) actual=(${actualX},${actualY},${actualZ})`);
                if (itemEnt.isAlive()) itemEnt.discard();
                continue;
            }

            // 5 秒拾取延迟；不 mergeNbt，不触发整实体 NBT 重载。
            if (itemEnt.isAlive()) {
                itemEnt.setPickUpDelay(100);
                if (!firstResult) firstResult = { x: actualX, y: actualY, z: actualZ };
            }
        }
    }

    if (!firstResult) return false;
    udsdAmbientRecordTrigger(player, 'spore_cloud_burst', firstResult.x, firstResult.y, firstResult.z);
    player.setStatusMessage(Text.red("你身上寄生的孢子囊破裂了……"));
    player.playSound('minecraft:entity.slime.squish', 1.0, 0.5);
}

function udsdCheckConstructionEvents(server, player, level, only) {
    if (!player || !player.isAlive() || level.isClientSide()) return;

    let pData = player.persistentData;
    let currentTick = server.tickCount;

    // [核心优化] 施工防抖 (Debounce)：1秒内的连续方块操作直接放行，不参与事件判定。
    // V2 使用 gameTime + server.persistentData，避免重启/ServerPlayer clone 造成幽灵防抖。
    if (udsdAmbientGetCooldownRemaining(server, player, 'construction_debounce', 'lastConstructionCheck', 20) > 0) return;
    udsdAmbientSetCooldown(server, player, 'construction_debounce', 20, 'lastConstructionCheck');

    let pY = player.getY();
    let diff = pData.difficultyLevel || 'normal';
    
    // 【事件二】高低空急性污染
    if ((!only || only === 'high_low_contamination') && (pY > 135 || pY < -32)) {
        let cdRemaining = udsdAmbientGetCooldownRemaining(server, player, 'high_low_contamination', 'cd_high_low_contamination', 14400);
        if (cdRemaining <= 0 && !udsdAmbientLastEventMatches(server, player, 'high_low_contamination')) {
            let box = player.getBoundingBox().inflate(12, 12, 12);
            let entities = level.getEntitiesWithin(box);
            let villagers = entities.filter(e => e.type.toString() === 'minecraft:villager').length;
            
            if (villagers > 6) {
                if (attemptTriggerEvent(server, player, "high_low_contamination", () => {
                    return udsdApplyHighLowContamination(player, entities);
                }, false, "施工/拆方块/使用烟花")) return; // 一次施工判定最多成功触发一个环境事件；各事件仍使用独立 cd_* 冷却与 lastAmbientEvent 去重。
            } else {
                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "施工/拆方块/使用烟花", "高低空急性污染", "NOT_TRIGGERED", `处于极端高度但12格内村民=${villagers}，未超过6只阈值`);
            }
        } else {
            let reason = cdRemaining > 0 ? `独立冷却中，剩余 ${cdRemaining} tick` : '与上一次环境事件相同，被去重条件阻止';
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "施工/拆方块/使用烟花", "高低空急性污染", "NOT_TRIGGERED", reason);
        }
    }

    // 【事件四】高空小队突袭
    if ((!only || only === 'high_altitude_squad') && pY > 135) {
        let cdRemaining = udsdAmbientGetCooldownRemaining(server, player, 'high_altitude_squad', 'cd_high_altitude_squad', 14400);
        if (cdRemaining <= 0 && !udsdAmbientLastEventMatches(server, player, 'high_altitude_squad')) {
            if (String(diff).toLowerCase() === 'normal') {
                let cooldown = Math.floor(Math.random() * 4801) + 9600;
                udsdAmbientSetCooldown(server, player, 'high_altitude_squad', cooldown, 'cd_high_altitude_squad');
                player.tell(Text.aqua('联合基地部队已为您拦截一次【高空小队突袭】。此增援仅在普通难度提供。'));
                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, '施工/拆方块/使用烟花', 'high_altitude_squad', 'INTERCEPTED', 'Normal 联合基地 100% 拦截');
                return;
            }
            if (attemptTriggerEvent(server, player, "high_altitude_squad", () => {
                let totalCount = (diff === 'master') ? 24 : (diff === 'expert' ? 18 : 6);
                player.tell(Text.darkRed("⚠ 联合基地提示：您的防空网被突破，真菌高空小队来袭！"));
                for (let i = 0; i < totalCount; i++) {
                    let mobType = Math.random() < 0.5 ? 'spore:busser' : 'spore:gargoyle';
                    let mob = level.createEntity(mobType);
                    if (mob) {
                        mob.setPosition(player.getX() + (Math.random() - 0.5) * 32, pY + 10 + Math.random() * 15, player.getZ() + (Math.random() - 0.5) * 32);
                        mob.spawn();
                    }
                }
                if (global.udsdSpawnGroberProjectiles) {
                    global.udsdSpawnGroberProjectiles(
                        level, player.getX(), pY + 25, player.getZ(), 16, 'high_altitude_squad'
                    );
                }
            }, false, "施工/拆方块/使用烟花")) return; // 若本事件成功触发，本次施工检测到此结束；未触发/被去重时继续检查后续事件。
        } else {
            let reason = cdRemaining > 0 ? `独立冷却中，剩余 ${cdRemaining} tick` : '与上一次环境事件相同，被去重条件阻止';
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "施工/拆方块/使用烟花", "高空小队突袭", "NOT_TRIGGERED", reason);
        }
    }

    // 【事件七】肉囊周期性全局增殖
    if (only && only !== 'mound_verva_timer') return;
    let moundRemaining = udsdAmbientGetCooldownRemaining(server, player, 'mound_verva_timer', 'cd_mound_verva_timer', 14400);
    let moundBox = player.getBoundingBox().inflate(32, 120, 32);
    let nearbyMoundsForAudit = level.getEntitiesWithin(moundBox).filter(e => e.type.toString() === 'spore:mound' && Math.abs(e.getY()) > 62);
    if (moundRemaining <= 0 && !udsdAmbientLastEventMatches(server, player, 'mound_verva_timer')) {
        let mounds = nearbyMoundsForAudit;
        
        if (mounds.length > 0) {
            if (attemptTriggerEvent(server, player, "mound_verva_timer", () => {
                let maxMounds = diff === 'master' ? 5 : (diff === 'expert' ? 3 : 2);
                let minV = diff === 'expert' ? 1 : (diff === 'master' ? 2 : 0);
                let maxV = diff === 'master' ? 8 : (diff === 'expert' ? 3 : 2);

                let limit = Math.min(maxMounds, mounds.length);
                
                for (let k = 0; k < limit; k++) {
                    let mound = mounds[k];
                    let spawnCount = Math.floor(Math.random() * (maxV - minV + 1)) + minV;
                    let spawnedAnything = false;
                    for (let i = 0; i < spawnCount; i++) {
                        let verva = level.createEntity('spore:verva');
                        if (verva) {
                            verva.setPosition(mound.getX() + (Math.random() - 0.5) * 2, mound.getY(), mound.getZ() + (Math.random() - 0.5) * 2);
                            verva.spawn();
                            spawnedAnything = true;
                        }
                    }
                    if (spawnedAnything) level.playSound(null, mound.getX(), mound.getY(), mound.getZ(), 'minecraft:entity.slime.squish', 'hostile', 1.0, 0.8);
                }
            }, false, "施工/拆方块/使用烟花")) return;
        }
    } else if (nearbyMoundsForAudit.length > 0) {
        let reason = moundRemaining > 0 ? `独立冷却中，剩余 ${moundRemaining} tick` : '与上一次环境事件相同，被去重条件阻止';
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "施工/拆方块/使用烟花", "肉囊周期增殖", "NOT_TRIGGERED", reason, `nearbyMounds=${nearbyMoundsForAudit.length}`);
    }
}

let handleConstructionEvents = event => udsdCheckConstructionEvents(event.server, event.player, event.level);

BlockEvents.placed(handleConstructionEvents);
BlockEvents.broken(handleConstructionEvents);
ItemEvents.rightClicked('minecraft:firework_rocket', handleConstructionEvents);

// ==========================================
//    事件八/九整合：仓储核心交互与下层污染判定
// ==========================================
const UDSD_ENABLE_FUNGAL_ROOTING_CLOUD = false;
const UDSD_NODE_HUNT_TICKS = 6000;
const UDSD_FORCED_NODE_HUNTS = 'udsdForcedNodeHunts';
const UDSD_FORCED_NODE_SESSION = 'udsdForcedNodeHuntSession';

function udsdAmbientHasNodeHunt(server, data) {
    if (data.nodeHuntActive) return true;
    if (data.getString(UDSD_FORCED_NODE_SESSION) !== udsdAmbientRuntimeSessionId()) return false;
    let hunts = data.getCompound(UDSD_FORCED_NODE_HUNTS);
    let now = udsdAmbientRuntimeTick(server);
    let active = false;
    hunts.getAllKeys().forEach(key => { if (hunts.getInt(key) >= now) active = true; });
    return active;
}

function udsdAmbientStartNodeHunt(server, data, id, forced) {
    if (!forced) {
        data.nodeHuntActive = true;
        data.currentHuntId = id;
        return;
    }
    // A forced hunt has its own timer and cannot replace any existing hunt.
    let session = udsdAmbientRuntimeSessionId();
    if (data.getString(UDSD_FORCED_NODE_SESSION) !== session) {
        data.remove(UDSD_FORCED_NODE_HUNTS);
        data.putString(UDSD_FORCED_NODE_SESSION, session);
    }
    let hunts = data.getCompound(UDSD_FORCED_NODE_HUNTS);
    let now = udsdAmbientRuntimeTick(server);
    let expired = [];
    hunts.getAllKeys().forEach(key => { if (hunts.getInt(key) < now) expired.push(key); });
    expired.forEach(key => hunts.remove(key));
    hunts.putInt(id, now + UDSD_NODE_HUNT_TICKS);
    data.put(UDSD_FORCED_NODE_HUNTS, hunts);
}

function udsdAmbientFinishNodeHunt(data, id) {
    if (data.nodeHuntActive && data.currentHuntId === id) {
        data.nodeHuntActive = false;
        data.currentHuntId = '';
        return true;
    }
    if (data.getString(UDSD_FORCED_NODE_SESSION) !== udsdAmbientRuntimeSessionId()) return false;
    let hunts = data.getCompound(UDSD_FORCED_NODE_HUNTS);
    if (!hunts.contains(id)) return false;
    hunts.remove(id);
    return true;
}

function udsdCheckStorageEvents(server, player, level, id, only, forced) {
    if (level.isClientSide() || (!forced && !player.isAlive())) return;
    let targetMods = ['refinedstorage:', 'ae2:', 'expatternprovider:', 'merequester:', 'create:', 'immersivepetroleum:', 'immersiveengineering:', 'mekanism:', 'createbigcannons:', 'createaddition:'];
    let isStorageCore = targetMods.some(mod => id.startsWith(mod));
    
    // 仅在交互仓储核心时触发全域环境扫描
    // 仅在交互相关科技/仓储方块时触发全域环境扫描
    if (isStorageCore) {
        let pData = player.persistentData;
        let currentTick = server.tickCount;

        // 【核心优化：扫描防抖】V2 使用 gameTime + server.persistentData。
        let storageScanRemaining = udsdAmbientGetCooldownRemaining(server, player, 'storage_scan_debounce', 'lastStorageScanCheck', 12000);
        if (!forced && storageScanRemaining > 0) {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "仓储核心环境事件", "NOT_TRIGGERED", `扫描防抖/免检期内，剩余 ${storageScanRemaining} tick`);
            return;
        }

        // 扫描当前区块范围 (以玩家为中心 16x128x16 偏下的区域，排查管线死角)
        let box = player.getBoundingBox().move(0, -64, 0).inflate(8, 64, 8);
        
        // 获取区域内所有存活实体进行筛选
        let allEntities = forced ? [] : level.getEntitiesWithin(box).filter(e => e.isAlive());
        let sporeMobs = [];
        let totalMonsterCount = 0; // 新增：用于统计范围内的所有怪物总数

        allEntities.forEach(e => {
            let type = e.type.toString();
            
            // 判断是否为 Spore 生物或常见原版敌对怪物
            let isSpore = type.startsWith('spore:');
            let isVanillaMonster = type.match(/minecraft:(creeper|zombie|skeleton|spider|enderman|witch|slime|phantom|drowned|husk|stray|cave_spider|silverfish|pillager|vindicator|evoker|ravager|guardian|wither|warden)/);
            
            if (isSpore || isVanillaMonster) {
                totalMonsterCount++;
            }

            // 已移除【苦力怕转换】机制：原逻辑在扫描到苦力怕时当场抹除并替换为 spore:scamper。
            // 该替换不需要任何概率/阈值判定，且扫描盒向下延伸 64 格，导致地下洞穴中的苦力怕被静默替换成窜扰者。
            // 现在只统计真菌实体，苦力怕保持原样、不再被抹除。

            // 正常计入真菌实体
            if (isSpore) {
                sporeMobs.push(e);
            }
        });

        // 【空岛福利 / 性能优化】如果环境非常安全（0个怪物），直接跳过事件并进入 10 分钟超长免检期
        if (!forced && totalMonsterCount === 0) {
            udsdAmbientSetCooldown(server, player, 'storage_scan_debounce', 12000, 'lastStorageScanCheck'); // 10 分钟
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "仓储核心环境事件", "NOT_TRIGGERED", '扫描范围内敌对实体=0，进入10分钟免检期');
            return;
        } else {
            udsdAmbientSetCooldown(server, player, 'storage_scan_debounce', 1200, 'lastStorageScanCheck');  // 1 分钟防抖冷却
        }

        let count = sporeMobs.length;

        // ------------------------------------------
        // [上半区间] 数量 > 8：极度堆积，触发真菌扎根气化（已修改阈值）
        // ------------------------------------------
        if ((!only || only === 'fungal_rooting_cloud') && (forced ||
            ((UDSD_ENABLE_FUNGAL_ROOTING_CLOUD || only === 'fungal_rooting_cloud') && count > 8 && player.getY() > 96))) {
            let rootingRemaining = udsdAmbientGetCooldownRemaining(server, player, 'fungal_rooting_cloud', 'cd_fungal_rooting_cloud', 14400);
            if (forced || rootingRemaining <= 0) {
                let createClouds = () => {
                    let diffStr = pData.difficultyLevel || 'normal';
                    let blockCount = diffStr === 'master' ? 8 : (diffStr === 'expert' ? 6 : 4); 
                    let killed = 0, firstCloud = null;

                    let anchors = forced ? [player] : sporeMobs.sort(() => Math.random() - 0.5);
                    anchors.forEach(e => {
                        if (killed >= 12) return; 
                        let eX = Math.floor(e.getX()), eY = Math.floor(e.getY()), eZ = Math.floor(e.getZ());
                        
                        // [2026-08-29] 禁止把 adpother:spore_cloud 作为 ItemEntity 生成。
                        // AdPother 8.1.44.0 会在部分情况下把这种掉落物的 X/Z 写成 NaN；
                        // UDSD Fuse 虽能拦截崩服，但该物品本身会被丢弃。这里保留云方块污染，
                        // 不再制造危险的 spore_cloud 掉落实体。

                        let spawnedBlocks = 0;
                        let dimStr = level.dimension.toString(); 
                        for (let i = 0; i < 20; i++) {
                            if (spawnedBlocks >= blockCount) break;
                            let targetBlock = level.getBlock(eX + Math.floor(Math.random() * 5) - 2, eY + Math.floor(Math.random() * 4), eZ + Math.floor(Math.random() * 5) - 2);
                            if (['minecraft:air', 'minecraft:cave_air', 'minecraft:void_air'].includes(targetBlock.id)) {
                                targetBlock.set('adpother:spore_cloud');
                                if (!firstCloud) firstCloud = targetBlock;
                                
                                let cx = targetBlock.x, cy = targetBlock.y, cz = targetBlock.z;
                                server.scheduleInTicks(40, () => {
                                    if (global.processSporeCloud) global.processSporeCloud(server, level, cx, cy, cz, dimStr);
                                });
                                
                                spawnedBlocks++;
                            }
                        }
                        if (!forced) e.discard();
                        killed++;
                    });
                    
                    player.setStatusMessage(Text.red("警告：系统检测到定居点下方堆积的真菌生物已就地扎根气化，正在污染管线！"));
                    player.playSound('minecraft:block.spore_blossom.break', 1.0, 0.8);
                    if (firstCloud) udsdAmbientRecordTrigger(player, 'fungal_rooting_cloud', firstCloud.x, firstCloud.y, firstCloud.z);
                    return !!firstCloud;
                };
                if (forced) createClouds();
                else attemptTriggerEvent(server, player, 'fungal_rooting_cloud', createClouds, false, '右键科技/仓储核心');
            } else {
                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "真菌扎根气化", "NOT_TRIGGERED", `独立冷却中，剩余 ${rootingRemaining} tick`, `sporeCount=${count}`);
            }
        } 
        // ------------------------------------------
        // [下半区间] 数量 2 到 8：中度堆积，触发节点菌主猎杀（已修改阈值）
        // ------------------------------------------
        else if ((!only || only === 'node_infection') && (forced || (count >= 2 && count <= 8 && pData.hasSettlement))) {
            let nodeRemaining = udsdAmbientGetCooldownRemaining(server, player, 'node_infection', 'cd_node_infection', 12000);
            let huntActive = udsdAmbientHasNodeHunt(server, pData);
            if (forced || (nodeRemaining <= 0 && !huntActive)) {
                let diff = String(pData.difficultyLevel || 'normal').toLowerCase();

                // 联合基地低难度拦截：Normal 触发条件成立时 100% 拦截；困难和大师不拦截。
                if (!forced && diff === 'normal') {
                    udsdAmbientSetCooldown(server, player, 'node_infection', 12000, 'cd_node_infection');
                    player.tell(Text.aqua(`联合基地部队已帮助${player.username}的定居点拦截了一次【节点菌主侵袭】。注意，此为普通难度额外增援，提高难度后会失效，请留意基地防守。`));
                    player.tell(Text.gold(`联合基地通讯：【节点菌主侵袭】事件是因为您的定居点附近和下方存在游荡的真菌生物，请注意环境卫生。`));
                    console.info(`[AmbientEvent][NormalIntercept] 节点菌主侵袭已拦截: 玩家=${player.username}, sporeCount=${count}, cooldown=12000t`);
                    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "节点菌主侵袭", "INTERCEPTED", `Normal 联合基地 100% 拦截；已进入 12000 tick 冷却`, `sporeCount=${count}`);
                    return;
                }

                let px = Number(player.getX());
                let pz = Number(player.getZ());
                if (!Number.isFinite(px) || !Number.isFinite(pz)) {
                    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "节点菌主事件", "NOT_TRIGGERED", '玩家坐标出现 NaN/Infinity', `sporeCount=${count}`);
                    return;
                }

                // 只使用整数加减、乘法和比较：在 16~24 格环带内做距离平方筛选。
                // 不再计算 angle / sin / cos，也不会产生可传播到 BlockPos 的 NaN。
                let baseX = Math.floor(px);
                let baseZ = Math.floor(pz);
                let nodePos = null;
                for (let attempt = 0; attempt < 8 && nodePos === null; attempt++) {
                    let dx = Math.floor(Math.random() * 49) - 24;
                    let dz = Math.floor(Math.random() * 49) - 24;
                    let x = baseX + dx, z = baseZ + dz;
                    let distanceX = x + 0.5 - px, distanceZ = z + 0.5 - pz;
                    let distanceSquared = distanceX * distanceX + distanceZ * distanceZ;
                    if (distanceSquared < 256 || distanceSquared > 576) continue;

                    let surface = findAmbientHighestSurfaceAt(level, x, z);
                    if (surface !== null) nodePos = surface;
                }

                // 极端随机拒绝时使用四个固定整数方向兜底；仍只检查已加载区块。
                if (nodePos === null) {
                    let fallbackOffsets = [[20, 0], [-20, 0], [0, 20], [0, -20]];
                    for (let fallbackIndex = 0; fallbackIndex < fallbackOffsets.length && nodePos === null; fallbackIndex++) {
                        let offset = fallbackOffsets[fallbackIndex];
                        nodePos = findAmbientHighestSurfaceAt(level, baseX + offset[0], baseZ + offset[1]);
                    }
                }

                if (nodePos === null) {
                    if (forced) return '周围 16～24 格内未找到已加载的可用地表';
                    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "节点菌主事件", "NOT_TRIGGERED", '8个随机整数候选与4个固定候选均未找到已加载合法地表；不写入冷却', `base=(${baseX},${baseZ}); sporeCount=${count}`);
                    return;
                }

                let nx = nodePos.x;
                let ny = nodePos.y;
                let nz = nodePos.z;

                let node = level.createEntity('spore:gastgaber');
                if (node) {
                    node.setPosition(nx + 0.5, ny, nz + 0.5);
                    node.customName = Text.red('节点菌主');
                    node.customNameVisible = true;
                    node.spawn();
                    udsdAmbientRecordTrigger(player, 'node_infection', nx + 0.5, ny, nz + 0.5);

                    // 只有实体已创建并执行 spawn 后才开始 10 分钟冷却；候选点或创建失败不再吞冷却。
                    udsdAmbientSetCooldown(server, player, 'node_infection', 12000, 'cd_node_infection');

                    node.potionEffects.add('minecraft:glowing', 999999, 0); 
                    
                    if (diff === 'expert') {
                        node.potionEffects.add('minecraft:resistance', 999999, 1); 
                        node.potionEffects.add('minecraft:health_boost', 999999, 24); 
                        node.heal(100); 
                    } else if (diff === 'master') {
                        node.potionEffects.add('minecraft:resistance', 999999, 3); 
                        node.potionEffects.add('minecraft:health_boost', 999999, 99); 
                        node.heal(400); 
                    }

                    let huntId = String(node.uuid);
                    node.persistentData.isNodeBroodmother = true;
                    node.persistentData.targetPlayer = player.username;
                    node.persistentData.huntId = huntId;

                    udsdAmbientStartNodeHunt(server, pData, huntId, forced);

                    player.tell(Text.yellow('⚠ 【节点菌主】已出现，坐标 [' + [nx, ny, nz].join(', ') + ']。'));
                    player.tell(Text.red('如果在 5 分钟内未能将其击杀，它将引导真菌突袭空降！'));
                    player.playSound('minecraft:block.end_portal.spawn', 1.0, 0.8);
                    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "节点菌主事件", "TRIGGERED", `生成节点菌主并启动5分钟猎杀倒计时`, `node=(${nx + 0.5},${ny},${nz + 0.5}); sporeCount=${count}`);

                    // ==========================================
                    // 延时调度：5分钟 (6000 Tick) 后执行空投惩罚
                    // ==========================================
                    server.scheduleInTicks(UDSD_NODE_HUNT_TICKS, () => {
                        let targetPlayer = server.getPlayer(player.username);
                        if (targetPlayer && targetPlayer.isAlive()) {
                            let tpData = targetPlayer.persistentData;
                            
                            if (udsdAmbientFinishNodeHunt(tpData, huntId)) {
                                let sx = forced ? targetPlayer.blockX : tpData.settlementX;
                                let sz = forced ? targetPlayer.blockZ : tpData.settlementZ;
                                let targetDim = forced ? String(targetPlayer.level.dimension) : (tpData.settlementDim || 'minecraft:overworld');
                                let baseLevel = server.getLevel(targetDim);
                                
                                if (baseLevel && sx !== undefined && sz !== undefined) {
                                    let dropY = getHighestSolidBlockForAirdrop(baseLevel, sx, sz);
                                    if (dropY === null) {
                                        console.error(`[AmbientEvent] 节点菌主惩罚取消：${targetPlayer.username} 的定居点坐标无效（X=${sx}, Z=${sz}）。`);
                                        return;
                                    }
                                    let destination = forced ? '你的位置' : '定居点';
                                    targetPlayer.tell(Text.darkRed('☠ 警报：因未能及时清理节点，真菌网络的空投突袭已抵达' + destination + '上方！'));
                                    targetPlayer.playSound('minecraft:entity.wither.spawn', 1.0, 0.5);

                                    let diffStr = String(tpData.difficultyLevel || 'normal').toLowerCase();
                                    let mobsToSpawn = [
                                        'spore:gargoyle', 'spore:gargoyle',
                                        'spore:busser', 'spore:busser'
                                    ];
                                    let spreadRadius = 8;

                                    // 大师难度额外增加 4 Gargoyle 和 10 Busser（合计 6 / 12）。
                                    if (diffStr === 'master') {
                                        for(let i=0; i<4; i++) mobsToSpawn.push('spore:gargoyle');
                                        for(let i=0; i<10; i++) mobsToSpawn.push('spore:busser');
                                        spreadRadius = 16;
                                    }

                                    // 惩罚中的 Mound 固定生成在节点菌主的位置。
                                    let mound = level.createEntity('spore:mound');
                                    if (mound) {
                                        mound.setPosition(nx + 0.5, ny, nz + 0.5);
                                        mound.spawn();
                                    }

                                    // 其余怪物空投到玩家登记定居点地表上方 64 格。
                                    let airdropY = dropY + 64;

                                    mobsToSpawn.forEach(mobId => {
                                        let mob = baseLevel.createEntity(mobId);
                                        if (mob) {
                                            let dx = sx + (Math.random() - 0.5) * spreadRadius;
                                            let dz = sz + (Math.random() - 0.5) * spreadRadius;
                                            mob.setPosition(dx, airdropY, dz);
                                            mob.spawn();
                                            mob.potionEffects.add('minecraft:resistance', 200, 4);
                                        }
                                    });

                                    if (global.udsdSpawnGroberProjectiles) {
                                        global.udsdSpawnGroberProjectiles(
                                            baseLevel, sx, airdropY, sz, spreadRadius / 2, 'node_hunt_airdrop'
                                        );
                                    }
                                }
                            }
                        }
                    });
                } else {
                    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "节点菌主事件", "NOT_TRIGGERED", 'level.createEntity(spore:gastgaber) 返回 null', `sporeCount=${count}`);
                }
            } else {
                let nodeRemaining = udsdAmbientGetCooldownRemaining(server, player, 'node_infection', 'cd_node_infection', 12000);
                let reason = huntActive ? '已有节点菌主猎杀事件正在进行' : `独立冷却中，剩余 ${Math.max(0, nodeRemaining)} tick`;
                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "节点菌主事件", "NOT_TRIGGERED", reason, `sporeCount=${count}`);
            }
        } else {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, `右键科技/仓储方块 ${id}`, "仓储核心环境事件", "NOT_TRIGGERED", `扫描完成但未满足事件阈值：sporeCount=${count}, playerY=${Math.floor(player.getY())}, hasSettlement=${pData.hasSettlement}`);
        }
    }
}

BlockEvents.rightClicked(event => udsdCheckStorageEvents(event.server, event.player, event.level, event.block.id));

// ==========================================
//    事件九补充：节点菌主击杀监听
// ==========================================
EntityEvents.death('spore:gastgaber', event => {
    let entity = event.entity;
    let server = event.server;
    
    if (entity.level.isClientSide()) return;

    if (entity.persistentData.isNodeBroodmother) {
        let targetName = entity.persistentData.targetPlayer;
        let huntId = entity.persistentData.huntId;
        
        if (targetName) {
            let targetPlayer = server.getPlayer(targetName);
            // 只要菌主关联的任务依然在运行中，便判定任务完成
            if (targetPlayer && udsdAmbientFinishNodeHunt(targetPlayer.persistentData, huntId)) {
                
                targetPlayer.tell(Text.green("✔ 节点菌主已消灭，该节点引导的空投突袭已取消。"));
                targetPlayer.playSound('minecraft:entity.player.levelup', 1.0, 1.2);
                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(targetPlayer, "击杀节点菌主", "节点菌主事件", "RESOLVED", '在5分钟倒计时结束前击杀节点菌主，惩罚取消');
            }
        }
    }
});

// ==========================================
//             事件三：掉落物堆积惩罚 (带30秒预警)
// ==========================================
var UDSD_DROP_BUCKET_SIZE = 4;
var UDSD_DROP_BUCKET_SCAN_DELAY = 20;
var UDSD_DROP_WARNING_DELAY = 600;
var UDSD_DROP_BUCKETS_PER_PASS = 4;
var udsdDropRuntime = { dirty: {}, queue: [], warnings: {}, warningPlayers: {} };

function udsdDropBucketKey(dimension, x, y, z) {
    return String(dimension) + '|' +
        Math.floor(x / UDSD_DROP_BUCKET_SIZE) + '|' +
        Math.floor(y / UDSD_DROP_BUCKET_SIZE) + '|' +
        Math.floor(z / UDSD_DROP_BUCKET_SIZE);
}

function udsdDropItemsNear(level, x, y, z) {
    let AABB = Java.loadClass('net.minecraft.world.phys.AABB');
    let box = new AABB(x - 1.5, y - 1.5, z - 1.5, x + 1.5, y + 1.5, z + 1.5);
    return level.getEntitiesWithin(box).filter(e => e.isAlive() && e.type.toString() === 'minecraft:item');
}

function udsdDropItemCount(items) {
    let total = 0;
    items.forEach(itemEntity => {
        let count = Number(itemEntity.item.count);
        if (Number.isFinite(count) && count > 0) total += Math.floor(count);
    });
    return total;
}

function udsdSpawnDropPenaltyMound(level, player, x, y, z) {
    let mound = level.createEntity('spore:mound');
    if (mound) {
        mound.setPosition(x, y, z);
        mound.customName = Text.gold('饱食肉囊');
        mound.customNameVisible = true;
        mound.spawn();
        udsdAmbientRecordTrigger(player, 'dropped_item_penalty', x, y, z);
        mound.potionEffects.add('minecraft:invisibility', 600, 0);
        mound.potionEffects.add('minecraft:resistance', 200, 3);
        mound.potionEffects.add('minecraft:health_boost', 999999, 4);
        mound.heal(20);

        level.playSound(null, x, y, z, 'minecraft:entity.slime.squish', 'hostile', 1.0, 0.5);
        level.spawnParticles('minecraft:campfire_cosy_smoke', true, x, y, z, 50, 1.0, 1.0, 1.0, 0.05);
    }
    return !!mound;
}

function udsdNotifyDropMound(server, warning) {
    let x = warning.x, y = warning.y, z = warning.z;
    let dimension = String(warning.dimension);
    let radiusSquared = 96 * 96;
    let message = Text.darkRed('💀 [' + [Math.floor(x), Math.floor(y), Math.floor(z)].join(', ') + '] 处的掉落物成为了真菌的养料…');
    let withinRange = (px, pz) => {
        let dx = Number(px) - x, dz = Number(pz) - z;
        return dx * dx + dz * dz <= radiusSquared;
    };
    // Iterate online players once so a nearby settlement owner receives a single message.
    server.players.forEach(player => {
        let data = player.persistentData;
        let nearby = String(player.level.dimension) === dimension && withinRange(player.x, player.z);
        let ownsNearbySettlement = data.getBoolean('hasSettlement') &&
            String(data.settlementDim || 'minecraft:overworld') === dimension &&
            withinRange(data.settlementX, data.settlementZ);
        if (nearby || ownsNearbySettlement) player.tell(message);
    });
}

function udsdProcessDropWarning(server, key, warning) {
    let level = server.getLevel(warning.dimension);
    let player = server.getPlayer(warning.playerName);
    delete udsdDropRuntime.warnings[key];
    delete udsdDropRuntime.warningPlayers[warning.playerName];
    if (!level || !player || !player.isAlive()) return;

    let currentItems = udsdDropItemsNear(level, warning.x, warning.y, warning.z);
    let currentTotalCount = udsdDropItemCount(currentItems);

    // 完整保留原机制：预警之后至少等待 600 tick，并在原坐标二次核实。
    if (currentTotalCount > 128) {
        attemptTriggerEvent(server, player, 'dropped_item_penalty', () => {
            currentItems.forEach(itemEntity => itemEntity.discard());
            let spawned = udsdSpawnDropPenaltyMound(level, player, warning.x, warning.y, warning.z);
            if (spawned) udsdNotifyDropMound(server, warning);
            return spawned;
        }, false, '掉落物堆积超过128并持续30秒');
    } else {
        player.setStatusMessage(Text.green(`✔ 危机解除：[${Math.floor(warning.x)}, ${Math.floor(warning.y)}, ${Math.floor(warning.z)}] 处的真菌孢子已散去。`));
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, '30秒内清理掉落物', '掉落物堆积惩罚', 'NOT_TRIGGERED', `二次扫描总物品数=${currentTotalCount} <= 128，危机解除`, `source=(${Math.floor(warning.x)},${Math.floor(warning.y)},${Math.floor(warning.z)})`);
    }
}

function udsdProcessDropBucket(server, key, bucket, targetPlayer) {
    if (udsdDropRuntime.warnings[key]) return;

    let level = server.getLevel(bucket.dimension);
    if (!level) return;
    let nearestPlayer = targetPlayer || level.getNearestPlayer(bucket.x, bucket.y, bucket.z, 64, false);
    if (!nearestPlayer) return;
    let playerName = String(nearestPlayer.username);
    if (udsdDropRuntime.warningPlayers[playerName]) return;
    if (udsdAmbientGetCooldownRemaining(server, nearestPlayer, 'dropped_item_penalty', 'cd_dropped_item_penalty', 14400) > 0) return;
    if (udsdAmbientGetCooldownRemaining(server, nearestPlayer, 'dropped_item_warning', 'cd_dropped_item_warning', 700) > 0) return;

    let items = udsdDropItemsNear(level, bucket.x, bucket.y, bucket.z);
    let totalCount = udsdDropItemCount(items);
    if (totalCount <= 128) return;

    udsdAmbientSetCooldown(server, nearestPlayer, 'dropped_item_warning', 700, 'cd_dropped_item_warning');
    nearestPlayer.setStatusMessage(Text.yellow(`⚠ 警告：坐标 [${Math.floor(bucket.x)}, ${Math.floor(bucket.y)}, ${Math.floor(bucket.z)}] 处的掉落物引起了孢子的注意…`));
    if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(nearestPlayer, '附近掉落物堆积', '掉落物堆积惩罚', 'PENDING', `首次扫描总物品数=${totalCount} > 128，启动30秒二次核实`, `source=(${Math.floor(bucket.x)},${Math.floor(bucket.y)},${Math.floor(bucket.z)})`);

    udsdDropRuntime.warnings[key] = {
        dimension: bucket.dimension,
        x: bucket.x,
        y: bucket.y,
        z: bucket.z,
        playerName: playerName,
        dueTick: Math.floor(Number(server.tickCount)) + UDSD_DROP_WARNING_DELAY,
        manual: !!udsdAmbientCommandMode
    };
    udsdDropRuntime.warningPlayers[playerName] = true;
    return true;
}

function udsdRunDropBucketPass(server) {
    let tick = Math.floor(Number(server.tickCount));
    if (!Number.isFinite(tick)) return;

    // 到期预警优先，单次只复核一个；其余到期项留在表内，下一重任务时隙继续。
    let warningKeys = Object.keys(udsdDropRuntime.warnings);
    for (let i = 0; i < warningKeys.length; i++) {
        let warningKey = warningKeys[i];
        let warning = udsdDropRuntime.warnings[warningKey];
        if (warning && tick >= warning.dueTick) {
            if (warning.manual) udsdAmbientWithCommand('do', () => udsdProcessDropWarning(server, warningKey, warning));
            else udsdProcessDropWarning(server, warningKey, warning);
            return;
        }
    }

    let processed = 0;
    let deferred = [];
    while (processed < UDSD_DROP_BUCKETS_PER_PASS && udsdDropRuntime.queue.length > 0) {
        let key = udsdDropRuntime.queue.shift();
        let bucket = udsdDropRuntime.dirty[key];
        if (!bucket) continue;
        if (tick < bucket.readyTick) {
            deferred.push(key);
            continue;
        }

        delete udsdDropRuntime.dirty[key];
        udsdProcessDropBucket(server, key, bucket);
        processed++;
    }
    deferred.forEach(key => udsdDropRuntime.queue.push(key));
}

EntityEvents.spawned('minecraft:item', event => {
    let itemEntity = event.entity;
    let level = itemEntity.level;
    if (level.isClientSide()) return;

    let x = Number(itemEntity.getX());
    let y = Number(itemEntity.getY());
    let z = Number(itemEntity.getZ());
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;

    let dimension = String(level.dimension);
    let key = udsdDropBucketKey(dimension, x, y, z);
    let readyTick = Math.floor(Number(event.server.tickCount)) + UDSD_DROP_BUCKET_SCAN_DELAY;
    let bucket = udsdDropRuntime.dirty[key];
    if (bucket) {
        // 同一空间桶只更新一个锚点，不再为每个新掉落物创建延迟任务。
        bucket.x = x;
        bucket.y = y;
        bucket.z = z;
        bucket.readyTick = Math.min(bucket.readyTick, readyTick);
        return;
    }

    udsdDropRuntime.dirty[key] = { dimension: dimension, x: x, y: y, z: z, readyTick: readyTick };
    udsdDropRuntime.queue.push(key);
});

ServerEvents.tick(event => {
    try {
    if (event.server.tickCount % 20 !== 0) return;
    let tick = Math.floor(Number(event.server.tickCount));
    let hasDueWork = false;
    let warningKeys = Object.keys(udsdDropRuntime.warnings);
    for (let i = 0; i < warningKeys.length && !hasDueWork; i++) {
        let warning = udsdDropRuntime.warnings[warningKeys[i]];
        if (warning && tick >= warning.dueTick) hasDueWork = true;
    }
    for (let i = 0; i < udsdDropRuntime.queue.length && !hasDueWork; i++) {
        let bucket = udsdDropRuntime.dirty[udsdDropRuntime.queue[i]];
        if (bucket && tick >= bucket.readyTick) hasDueWork = true;
    }
    if (!hasDueWork) return;

    let taskKey = 'drop-bucket-pass:' + tick;
    if (global.udsdEnqueueHeavyTask) {
        global.udsdEnqueueHeavyTask(event.server, taskKey, () => udsdRunDropBucketPass(event.server));
    } else {
        udsdRunDropBucketPass(event.server);
    }

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/ambient_events.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

// ==========================================
//             事件五：真菌生物过度增殖 (复仇机制)
// ==========================================
/*
[2026-09-02] 完全停用：真菌生物过度增殖复仇。
以下原代码仅保留备查；整段不参与死亡监听、冷却、扫描、判定、生成、evolve 或审计日志。

EntityEvents.death(event => {
    let entity = event.entity;
    let level = entity.level;
    let server = event.server;
    if (level.isClientSide()) return;

    if (entity.type.toString().startsWith('spore:') && event.source.player) {
        let player = event.source.player;
        let overpopRemaining = udsdAmbientGetCooldownRemaining(server, player, 'fungal_overpopulation', 'cd_fungal_overpopulation', 14400);
        if (overpopRemaining > 0) {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "击杀真菌生物", "真菌生物过度增殖复仇", "NOT_TRIGGERED", `独立冷却中，剩余 ${overpopRemaining} tick`);
            return;
        }

        let box = entity.getBoundingBox().inflate(32, 32, 32);
        let sporeMobs = level.getEntitiesWithin(box).filter(e => e.isAlive() && e.type.toString().startsWith('spore:'));

        if (sporeMobs.length > 24) {
            attemptTriggerEvent(server, player, "fungal_overpopulation", () => {
                let diff = player.persistentData.difficultyLevel || 'normal';
                player.tell(Text.darkRed("⚠ 警报：附近同类的死亡刺激了菌群，现存的敌人正在进行进化！"));
                
                sporeMobs.sort(() => Math.random() - 0.5);
                let selectCount = (diff === 'master') ? 18 : (diff === 'expert' ? 6 : 2);
                
                for (let i = 0; i < selectCount && i < sporeMobs.length; i++) {
                    let target = sporeMobs[i];
                    let spawnEnt = level.createEntity(Math.random() < 0.5 ? 'spore:mound' : 'spore:verva');
                    if (spawnEnt) { spawnEnt.setPosition(target.x, target.y, target.z); spawnEnt.spawn(); }
                }
                
                for (let i = 1; i <= 8; i++) {
                    server.scheduleInTicks(i * 300, () => {
                        if (player.isAlive()) server.runCommandSilent(`execute as ${player.username} at ${player.username} run spore:evolve`);
                    });
                }
            }, false, "击杀真菌生物");
        } else {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "击杀真菌生物", "真菌生物过度增殖复仇", "NOT_TRIGGERED", `附近存活真菌=${sporeMobs.length}，未超过24只阈值`);
        }
    }
});
*/
// ==========================================
//   受伤即时触发：真菌孢子囊破裂
// ==========================================
function udsdCheckSporeCloudBurst(server, player) {
    if (!player.isPlayer() || player.level.isClientSide()) return;
    if (player.potionEffects.isActive('spore:mycelium_ef')) {
        let diffStr = player.persistentData.difficultyLevel || 'normal';
        let chance = (diffStr === 'master') ? 0.50 : (diffStr === 'expert' ? 0.20 : 0.10);
        
        let burstRoll = Math.random();
        if (burstRoll < chance) {
            attemptTriggerEvent(server, player, "spore_cloud_burst", () => {
                return udsdSpawnSporeCloudBurst(player, diffStr);
            }, true, "携带菌丝感染效果时受伤"); 
        } else {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "携带菌丝感染效果时受伤", "真菌孢子囊破裂", "NOT_TRIGGERED", `概率未命中：roll=${burstRoll.toFixed(4)} >= chance=${chance.toFixed(2)}`);
        }
    }
}

EntityEvents.hurt(event => udsdCheckSporeCloudBurst(event.server, event.entity));

// ==========================================
//   受伤即时触发：真菌核心结构与首领反击
// ==========================================
// 所有反击单位均优先通过 Verva “包裹孵化”出现：玩家可以提前击毁 Verva 阻止内部单位生成。
// Spore 2.2.0j 的 Verwa 实体公开了 setStoredMob(String)，其同步数据/NBT 键为 stored_mob；
// 因此这里直接调用模组 API 指定 Verva 内部单位，不再对未生成实体 mergeNbt。
const RETALIATION_TARGETS = [
    'spore:mound', 'spore:hivetumor', 'spore:proto',
    'spore:gastgaber', 'spore:vanguard', 'spore:conductor',
    'spore:nuclea', 'spore:hevoker', 'spore:brot',
    'spore:inquisitor', 'spore:wendigo', 'spore:reaper', 'spore:howler'
];

// Gastgaber：基础感染者等概率。
const GASTGABER_RETALIATION_POOL = [
    'spore:inf_human',
    'spore:inf_husk',
    'spore:inf_witch',
    'spore:inf_villager',
    'spore:inf_vindicator',
    'spore:inf_pillager',
    'spore:inf_evoker',
    'spore:inf_wanderer'
];

// Vanguard / Hevoker：只孵化袭击者系感染体。
const ILLAGER_RETALIATION_POOL = [
    'spore:inf_pillager',
    'spore:inf_vindicator',
    'spore:inf_evoker',
    'spore:inf_witch'
];

// Hive Tumor / Proto：高级进化体与支援单位池；Nuclea 每次反击最多 2 个。
const CORE_RETALIATION_POOL = [
    'spore:protector',
    'spore:nuclea',
    'spore:gorgon',
    'spore:mephitic',
    'spore:volatile',
    'spore:inebriater'
];

const CORE_RETALIATION_NON_NUCLEA_POOL = CORE_RETALIATION_POOL.filter(id => id !== 'spore:nuclea');

function getRetaliationStoredMob(typeStr, state) {
    // Hive Tumor / Proto：高级进化体池随机；Nuclea 单次反击最多 2 个。
    if (typeStr === 'spore:hivetumor' || typeStr === 'spore:proto') {
        let pool = (state && state.nucleaCount >= 2) ? CORE_RETALIATION_NON_NUCLEA_POOL : CORE_RETALIATION_POOL;
        let picked = pool[Math.floor(Math.random() * pool.length)];
        if (picked === 'spore:nuclea' && state) state.nucleaCount++;
        return picked;
    }

    // 肉囊：80% Saugling，20% Plagued。
    if (typeStr === 'spore:mound') {
        return Math.random() < 0.8 ? 'spore:saugling' : 'spore:plagued';
    }

    // Gastgaber：8 种基础感染者等概率。
    if (typeStr === 'spore:gastgaber') {
        return GASTGABER_RETALIATION_POOL[Math.floor(Math.random() * GASTGABER_RETALIATION_POOL.length)];
    }

    // Nuclea：只孵化感染玩家。
    if (typeStr === 'spore:nuclea') {
        return 'spore:inf_player';
    }

    // Conductor：只孵化感染防化服单位。
    if (typeStr === 'spore:conductor') {
        return 'spore:inf_hazmat';
    }

    // Brot：50% Saugling，50% Howler。
    // Verwa 孵化实体时会调用 Mob#finalizeSpawn，因此 Howler 会从其 5 种变体中随机选择。
    if (typeStr === 'spore:brot') {
        return Math.random() < 0.5 ? 'spore:saugling' : 'spore:howler';
    }

    // Vanguard / Hevoker：感染掠夺者、卫道士、唤魔者、女巫等概率。
    if (typeStr === 'spore:vanguard' || typeStr === 'spore:hevoker') {
        return ILLAGER_RETALIATION_POOL[Math.floor(Math.random() * ILLAGER_RETALIATION_POOL.length)];
    }

    // Inquisitor：孵化菌骑士。
    if (typeStr === 'spore:inquisitor') {
        return 'spore:knight';
    }

    // Wendigo：孵化 Stalker。
    if (typeStr === 'spore:wendigo') {
        return 'spore:stalker';
    }

    // Reaper / Howler：逐只随机孵化 Slasher 或 Spitter。
    if (typeStr === 'spore:reaper' || typeStr === 'spore:howler') {
        return Math.random() < 0.5 ? 'spore:slasher' : 'spore:spitter';
    }

    // 其余未特别指定的高阶目标仍稳定孵化菌骑士。
    return 'spore:knight';
}

function spawnRetaliationVerva(level, x, y, z, storedMob) {
    let verva = level.createEntity('spore:verva');
    if (!verva) return false;

    verva.setPosition(x, y, z);

    // 直接使用 Spore Verwa#setStoredMob(String)。
    // 先在 spawn 前写入，避免 EntityEvents.spawned 看到默认的 spore:knight；
    // spawn 后再写一次，防止任何初始化流程覆盖内部单位。
    try {
        verva.setStoredMob(storedMob);
    } catch (e) {
        // 如果当前 KubeJS/映射环境意外无法访问公开方法，则不要放出默认菌骑士 Verva。
        // 回退为直接生成目标单位，优先保证平衡正确且不引入整实体 NBT 重载。
        let fallbackBeforeSpawn = level.createEntity(storedMob);
        if (!fallbackBeforeSpawn) return false;
        fallbackBeforeSpawn.setPosition(x, y, z);
        fallbackBeforeSpawn.spawn();
        try { console.warn(`[UDSD][Retaliation] Verva setStoredMob unavailable before spawn; direct fallback to ${storedMob}: ${e}`); } catch (e2) {}
        return true;
    }

    // KubeJS 的 createEntity(...).spawn() 不会经过原版 Mob#finalizeSpawn，
    // 因此不会像自然/指令生成的 Organoid 那样自动进入 EMERGE 出土阶段。
    // Spore 2.2.0j 的 Organoid#tickEmerging() 是 public；手动调用一次把 EMERGE 从 0 推到 1，
    // 后续由 Spore 自身 tick 继续完成 Verwa 的 40 tick（约 2 秒）出土动画，
    // 出土结束后才开始原本约 80 tick 的孵化计时。
    // 如果映射环境意外无法访问该公开方法，则保留正确的 storedMob Verva，
    // 只退化为旧版“无出土动画”，不要直接刷怪或变回默认菌骑士。
    try {
        verva.tickEmerging();
    } catch (emergeError) {
        try { console.warn(`[UDSD][Retaliation] Verva tickEmerging unavailable; keeping Verva without emerge animation for ${storedMob}: ${emergeError}`); } catch (emergeLogError) {}
    }

    verva.spawn();

    try {
        if (verva.isAlive()) verva.setStoredMob(storedMob);
    } catch (e) {
        // 极端情况下 spawn 后 setter 失败：移除默认 Verva，并直接生成目标单位。
        try { if (verva.isAlive()) verva.discard(); } catch (e2) {}
        let fallbackAfterSpawn = level.createEntity(storedMob);
        if (!fallbackAfterSpawn) return false;
        fallbackAfterSpawn.setPosition(x, y, z);
        fallbackAfterSpawn.spawn();
        try { console.warn(`[UDSD][Retaliation] Verva setStoredMob unavailable after spawn; direct fallback to ${storedMob}: ${e}`); } catch (e3) {}
    }

    return true;
}

// [2026-09-02] Verva 反击改为“按怪物种类共享 15 秒 CD”。
// 冷却真源写入 server.persistentData，时间轴统一使用主世界 gameTime；
// 同种所有实体共享一个 key，不同种类互不影响，服务器重启也不会出现 tickCount 幽灵冷却。
function udsdRetaliationTypeCooldownKey(typeStr) {
    return `udsdVervaRetaliationTypeCd_${String(typeStr).replace(/[^0-9A-Za-z_-]/g, '_')}`;
}

function udsdRetaliationTypeCooldownSessionKey(typeStr) {
    return `udsdVervaRetaliationTypeCdSessionV3_${String(typeStr).replace(/[^0-9A-Za-z_-]/g, '_')}`;
}

function udsdRetaliationTypeCooldownRemaining(server, typeStr) {
    let now = udsdAmbientRuntimeTick(server);
    let key = udsdRetaliationTypeCooldownKey(typeStr);
    let sessionKey = udsdRetaliationTypeCooldownSessionKey(typeStr);
    let currentSession = udsdAmbientRuntimeSessionId();
    let storedSession = String(server.persistentData[sessionKey] || '');

    // 完整重启后直接清零。
    if (storedSession !== currentSession) {
        server.persistentData[sessionKey] = currentSession;
        server.persistentData[key] = 0;
        return 0;
    }

    let until = Number(server.persistentData[key] || 0);

    if (!Number.isFinite(until) || until <= now) {
        server.persistentData[key] = 0;
        return 0;
    }

    let remaining = Math.max(0, Math.floor(until - now));

    // 该事件理论最大值固定为 15 秒 = 300 tick。
    if (remaining > 300) {
        console.warn(
            `[UDSD][Retaliation] 检测到超长种类共享CD，已钳制: ` +
            `type=${typeStr}, remaining=${remaining}t -> 300t`
        );

        remaining = 300;
        server.persistentData[key] = now + 300;
    }

    return remaining;
}

function udsdSetRetaliationTypeCooldown(server, typeStr, durationTicks) {
    let duration = Math.max(0, Math.floor(Number(durationTicks) || 0));
    duration = Math.min(duration, 300);

    let now = udsdAmbientRuntimeTick(server);
    let key = udsdRetaliationTypeCooldownKey(typeStr);
    let sessionKey = udsdRetaliationTypeCooldownSessionKey(typeStr);

    server.persistentData[sessionKey] = udsdAmbientRuntimeSessionId();
    server.persistentData[key] = duration > 0 ? now + duration : 0;
}

EntityEvents.hurt(event => {
    let entity = event.entity, level = entity.level, server = event.server;
    if (level.isClientSide()) return;

    // 炮兵友军弹的伤害会被炮兵脚本取消，也不应触发任何真菌受伤反击。
    let artilleryDirect = null;
    try { artilleryDirect = event.source.getDirectEntity(); } catch (e) {}
    if (artilleryDirect) {
        let isFriendlyArtilleryProjectile = false;
        try { isFriendlyArtilleryProjectile = artilleryDirect.persistentData.getBoolean('udsdSporeArtilleryProjectile'); } catch (e) {}
        if (isFriendlyArtilleryProjectile) return;
    }

    let typeStr = entity.type.toString();
    if (!RETALIATION_TARGETS.includes(typeStr)) return;
    if (global.udsdSporeReactiveBlockedByFrostbite(entity)) return;

    // Brotkatze：受到伤害时立刻在当前位置释放 1 只 Saugling。
    // 每只 Brot 初始无冷却；每次成功释放后，下一次冷却递增 1 秒，最高 10 秒。
    // 用 JVM 会话标识隔离完整重启前残留的 tick 冷却；该机制与下方 35% Verva 反击独立。
    if (typeStr === 'spore:brot') {
        let currentSession = udsdAmbientRuntimeSessionId();
        let storedSession = String(entity.persistentData.udsdBrotSauglingSessionV2 || '');
        let nowTick = udsdAmbientRuntimeTick(server);

        if (storedSession !== currentSession) {
            entity.persistentData.udsdBrotSauglingSessionV2 = currentSession;
            entity.persistentData.udsdBrotSauglingUntilTickV2 = 0;
            entity.persistentData.udsdBrotSauglingCooldownSecondsV2 = 0;
        }

        let untilTick = Number(entity.persistentData.udsdBrotSauglingUntilTickV2 || 0);
        let cooldownSeconds = Number(entity.persistentData.udsdBrotSauglingCooldownSecondsV2 || 0);
        if (!Number.isFinite(cooldownSeconds) || cooldownSeconds < 0 || cooldownSeconds > 10) {
            cooldownSeconds = 0;
            entity.persistentData.udsdBrotSauglingCooldownSecondsV2 = 0;
        }
        if (!Number.isFinite(untilTick) || untilTick < nowTick || untilTick > nowTick + 200) {
            untilTick = 0;
            entity.persistentData.udsdBrotSauglingUntilTickV2 = 0;
        }

        if (nowTick >= untilTick) {
            let saugling = level.createEntity('spore:saugling');
            if (saugling) {
                saugling.setPosition(entity.getX(), entity.getY(), entity.getZ());
                saugling.spawn();
                cooldownSeconds = Math.min(10, Math.floor(cooldownSeconds) + 1);
                entity.persistentData.udsdBrotSauglingCooldownSecondsV2 = cooldownSeconds;
                entity.persistentData.udsdBrotSauglingUntilTickV2 = nowTick + cooldownSeconds * 20;
            }
        }
    }

    // 每一种怪物类型共享独立 15 秒 CD；例如所有 Reaper 共用一个 CD，Mound 使用另一个。
    // 高频武器/炮塔连续命中同种怪物时，这里会在概率抽取之前直接短路。
    let retaliationRemaining = udsdRetaliationTypeCooldownRemaining(server, typeStr);
    if (retaliationRemaining > 0) return;

    let chance = 0.35;
    let minV = 1;
    let maxV = 3;

    // 高级核心单位：Hive Tumor 4~9 个，Proto 6~12 个 Verva。
    if (typeStr === 'spore:hivetumor') {
        minV = 4;
        maxV = 9;
    } else if (typeStr === 'spore:proto') {
        minV = 6;
        maxV = 12;
    } else if (typeStr === 'spore:conductor') {
        // Conductor：1~2 个装有 Infested Hazmat 的 Verva。
        minV = 1;
        maxV = 2;
    } else if (typeStr === 'spore:brot') {
        // Brot：3~9 个 Verva；每个内部独立随机为 Saugling 或随机变体 Howler。
        minV = 3;
        maxV = 9;
    } else if (typeStr === 'spore:vanguard' || typeStr === 'spore:hevoker') {
        // Vanguard / Hevoker：1~6 个袭击者系感染体 Verva。
        minV = 1;
        maxV = 6;
    } else if (typeStr === 'spore:inquisitor') {
        // Inquisitor：0~1 个装有菌骑士的 Verva。
        minV = 0;
        maxV = 1;
    } else if (typeStr === 'spore:wendigo') {
        // Wendigo：0~2 个装有 Stalker 的 Verva。
        minV = 0;
        maxV = 2;
    } else if (typeStr === 'spore:reaper') {
        // Reaper：1~5 个 Verva，内部逐只随机 Slasher / Spitter。
        minV = 1;
        maxV = 5;
    } else if (typeStr === 'spore:howler') {
        // Howler：1~2 个 Verva，内部逐只随机 Slasher / Spitter。
        minV = 1;
        maxV = 2;
    }
    // Mound / Gastgaber / Nuclea 与其余默认目标维持 1~3。

    let retaliationRoll = Math.random();
    if (retaliationRoll >= chance) {
        // 概率未命中不进入共享 CD；下一次受伤仍可重新抽取。
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(event.source.player || null, `攻击 ${typeStr}`, "核心/高阶真菌受伤反击Verva", "NOT_TRIGGERED", `概率未命中：roll=${retaliationRoll.toFixed(4)} >= 0.35`, `target=${typeStr}`);
        return;
    }

    // 35% 概率真正命中后立刻写入该怪物种类共享的 15 秒 CD。
    // 即使后续 0~N 抽到 0，或实体创建失败，也算完成了一次反击判定。
    udsdSetRetaliationTypeCooldown(server, typeStr, 300);

    // 清理旧的单实体冷却字段，避免后续版本或调试工具误读。
    entity.persistentData.vervaRetaliationUntilGameTime = 0;
    entity.persistentData.vervaRetaliationCD = 0;

    let spawnCount = Math.floor(Math.random() * (maxV - minV + 1)) + minV;
    let ex = entity.getX(), ey = entity.getY(), ez = entity.getZ();
    let spawnedAnything = false;
    let retaliationState = { nucleaCount: 0 };

    for (let i = 0; i < spawnCount; i++) {
        let storedMob = getRetaliationStoredMob(typeStr, retaliationState);

        // 保留原有 -4 ~ +4 格 X/Z 散布，不增加地表/窒息扫描。
        let offsetX = (Math.random() - 0.5) * 8;
        let offsetZ = (Math.random() - 0.5) * 8;

        if (spawnRetaliationVerva(level, ex + offsetX, ey, ez + offsetZ, storedMob)) {
            spawnedAnything = true;
        }
    }

    if (spawnedAnything) {
        level.playSound(null, ex, ey, ez, 'minecraft:entity.slime.squish', 'hostile', 1.0, 0.8);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(event.source.player || null, `攻击 ${typeStr}`, "核心/高阶真菌受伤反击Verva", "TRIGGERED", `35%概率命中，计划生成=${spawnCount}，至少1个反击单位成功生成；该怪物种类进入15秒共享CD`, `target=${typeStr}`);
    } else {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(event.source.player || null, `攻击 ${typeStr}`, "核心/高阶真菌受伤反击Verva", "NOT_TRIGGERED", `35%概率命中，但计划生成=${spawnCount} 且没有反击单位成功生成；该怪物种类仍进入15秒共享CD`, `target=${typeStr}`);
    }
});

// Administrator entry points are limited to this script's ambient events.
const UDSD_AMBIENT_EVENTS = {
    village_reinforcement: { name: '村民聚落繁荣', ticks: 14400 },
    village_trade_raid: { name: '村民交易诱发真菌袭击', ticks: 72000 },
    offworld_villager_infection: { name: '异维度村民感染', ticks: 6000 },
    villager_periodic_raid: { name: '村民聚落周期袭击', ticks: 14400, enabled: UDSD_ENABLE_PERIODIC_VILLAGER_RAID },
    high_low_contamination: { name: '高低空急性污染', ticks: 14400, gate: 'construction_debounce' },
    high_altitude_squad: { name: '高空小队突袭', ticks: 14400, gate: 'construction_debounce' },
    mound_verva_timer: { name: '肉囊周期增殖', ticks: 14400, gate: 'construction_debounce' },
    fungal_rooting_cloud: { name: '真菌扎根气化', ticks: 14400, gate: 'storage_scan_debounce', enabled: UDSD_ENABLE_FUNGAL_ROOTING_CLOUD },
    node_infection: { name: '节点菌主', ticks: 12000, gate: 'storage_scan_debounce' },
    dropped_item_penalty: { name: '掉落物堆积惩罚', ticks: 14400, gate: 'dropped_item_warning' },
    spore_cloud_burst: { name: '真菌孢子囊破裂', ticks: 14400 }
};

const UDSD_AMBIENT_GATE_TICKS = { construction_debounce: 20, storage_scan_debounce: 12000, dropped_item_warning: 700 };

function udsdAmbientClearCooldowns(server, eventIds) {
    let fields = {};
    eventIds.forEach(id => {
        fields[id] = 'cd_' + id;
        let gate = UDSD_AMBIENT_EVENTS[id].gate;
        if (gate) {
            fields[gate] = gate === 'construction_debounce' ? 'lastConstructionCheck'
                : (gate === 'storage_scan_debounce' ? 'lastStorageScanCheck' : 'cd_dropped_item_warning');
        }
    });
    let data = server.persistentData;
    let keys = [];
    data.getAllKeys().forEach(raw => {
        let key = String(raw);
        let match = /^udsdAmbientCd(?:Session)?V3_[0-9a-f-]{36}_(.+)$/i.exec(key);
        if (match && Object.prototype.hasOwnProperty.call(fields, match[1])) keys.push(key);
    });
    keys.forEach(key => data.remove(key));
    eventIds.forEach(id => data.putInt('udsdAmbientResetEpoch_' + id, udsdAmbientResetEpoch(server, id) + 1));
    server.players.forEach(player => {
        let playerData = player.persistentData;
        Object.keys(fields).forEach(id => {
            // Clear known player keys explicitly as well, including nonstandard offline-mode IDs.
            data.remove(udsdAmbientCooldownStoreKey(player, id));
            data.remove(udsdAmbientCooldownSessionKey(player, id));
            playerData.remove(fields[id]);
        });
        if (eventIds.includes(String(playerData.lastAmbientEvent))) playerData.remove('lastAmbientEvent');
        if (fields.village_trade_raid) playerData.remove('udsdLastVillagerTradeInteractTick');
    });
    return eventIds.length;
}

global.udsdResetAmbientEventCooldowns = server => udsdAmbientClearCooldowns(server, Object.keys(UDSD_AMBIENT_EVENTS));

function udsdAmbientCheckDrops(server, player) {
    if (udsdDropRuntime.warningPlayers[String(player.username)]) return true;
    let level = player.level;
    let dim = String(level.dimension);
    let seen = {};
    let items = level.getEntitiesWithin(player.getBoundingBox().inflate(64, 64, 64));
    let inspected = 0;
    for (let i = 0; i < items.size() && inspected < 16; i++) {
        let item = items.get(i);
        if (!item.isAlive() || String(item.type) !== 'minecraft:item' || player.distanceToSqr(item) > 4096) continue;
        let x = item.x, y = item.y, z = item.z;
        let key = udsdDropBucketKey(dim, x, y, z);
        if (seen[key]) continue;
        seen[key] = true;
        inspected++;
        if (udsdProcessDropBucket(server, key, { dimension: dim, x: x, y: y, z: z }, player)) return true;
    }
    return false;
}

function udsdAmbientDoEvent(server, player, id) {
    let level = player.level;
    switch (id) {
        case 'village_reinforcement': checkVillageProsperity(player, level, server); break;
        case 'offworld_villager_infection': checkOffworldVillagerInfectionInteraction(player, level, server, '管理员判定'); break;
        case 'village_trade_raid': {
            let villagers = level.getEntitiesWithin(player.getBoundingBox().inflate(8, 8, 8))
                .filter(e => e.isAlive() && String(e.type) === 'minecraft:villager');
            let villager = villagers.size() > 0 ? villagers.get(0) : null;
            checkVillagerInteractionRaid(player, level, server, villager, false, '管理员判定');
            break;
        }
        case 'villager_periodic_raid': udsdCheckPeriodicVillagerRaid(server, player, level); break;
        case 'high_low_contamination':
        case 'high_altitude_squad':
        case 'mound_verva_timer': udsdCheckConstructionEvents(server, player, level, id); break;
        case 'fungal_rooting_cloud':
        case 'node_infection': udsdCheckStorageEvents(server, player, level, 'create:admin_check', id, false); break;
        case 'dropped_item_penalty': return udsdAmbientCheckDrops(server, player);
        case 'spore_cloud_burst': udsdCheckSporeCloudBurst(server, player); break;
    }
    return false;
}

function udsdAmbientForceEvent(server, player, id) {
    let level = player.level;
    let diff = String(player.persistentData.difficultyLevel || 'normal');
    switch (id) {
        case 'village_reinforcement': triggerVillageReinforcement(level, player, null, true); break;
        case 'offworld_villager_infection': checkOffworldVillagerInfectionInteraction(player, level, server, '管理员强制触发', true); break;
        case 'village_trade_raid': triggerVillagerInteractionRaid(level, player, 0, null, true); break;
        case 'villager_periodic_raid': spawnAmbientPeriodicVillagerRaid(level, player, diff, true); break;
        case 'high_low_contamination': udsdApplyHighLowContamination(player, [player]); break;
        case 'high_altitude_squad':
        case 'mound_verva_timer':
            global.udsdRunAmbientIndependentAttack_20260831_V2(server, player, id, true, '管理员强制触发');
            break;
        case 'fungal_rooting_cloud':
        case 'node_infection': return udsdCheckStorageEvents(server, player, level, 'create:admin_force', id, true);
        case 'dropped_item_penalty': udsdSpawnDropPenaltyMound(level, player, player.x, player.y, player.z); break;
        case 'spore_cloud_burst': udsdSpawnSporeCloudBurst(player, diff); break;
    }
}

function udsdAmbientRunCommand(source, player, id, mode) {
    if (!player || (mode === 'do' && !player.isAlive())) {
        source.sendFailure(Text.red('请指定在线玩家。do 的目标还需存活。'));
        return 0;
    }
    let server = source.server;
    if (mode === 'do') {
        let config = UDSD_AMBIENT_EVENTS[id];
        let ticks = udsdAmbientCommandCooldown(server, player, id, config);
        if (ticks > 0) {
            source.sendFailure(Text.yellow(player.username + ' 的事件仍在冷却，剩余 ' + ticks + ' tick。'));
            return 0;
        }
    }
    try {
        udsdAmbientCommandTrigger = null;
        let result = udsdAmbientWithCommand(mode, () => mode === 'force' ? udsdAmbientForceEvent(server, player, id) : udsdAmbientDoEvent(server, player, id));
        let pending = mode === 'do' && result === true;
        if (udsdAmbientCommandTrigger === id || pending) {
            let outcome = pending ? '已进入或正在等待掉落物预警复查' : '已触发';
            source.sendSuccess(Text.green(player.username + '：' + UDSD_AMBIENT_EVENTS[id].name + ' ' + outcome + '。'), false);
            return 1;
        }
        source.sendFailure(Text.yellow(player.username + '：' + UDSD_AMBIENT_EVENTS[id].name +
            (mode === 'force' ? ' 未能产生结果' + (result ? '：' + result : '。') : ' 未触发（条件未满足、概率未命中、被拦截或未生成结果）。')));
        return 0;
    } catch (error) {
        source.sendFailure(Text.red(player.username + '：环境事件执行失败：' + error));
        return 0;
    } finally {
        udsdAmbientCommandTrigger = null;
    }
}

function udsdAmbientCommandCooldown(server, player, id, config) {
    let eventTicks = id === 'villager_periodic_raid' && String(player.persistentData.difficultyLevel || 'normal') !== 'normal' ? 0
        : udsdAmbientPeekCooldown(server, player, id, config.ticks);
    let gateTicks = config.gate ? udsdAmbientPeekCooldown(server, player, config.gate, UDSD_AMBIENT_GATE_TICKS[config.gate]) : 0;
    return Math.max(eventTicks, gateTicks);
}

function udsdAmbientEventStatus(source, id) {
    let config = UDSD_AMBIENT_EVENTS[id];
    let server = source.server;
    let last = server.persistentData.getString('udsdAmbientLastTrigger_' + id);
    let player = source.getPlayer();
    let lines = [];
    (player ? [player] : server.players).forEach(target => {
        lines.push(String(target.username) + ' ' + udsdAmbientCommandCooldown(server, target, id, config) + ' tick');
    });
    source.sendSuccess(Text.gold(config.name + ' 冷却：' + (lines.length ? lines.join('、') : '无在线玩家')), false);
    if (config.enabled === false) {
        source.sendSuccess(Text.gray('自然触发已关闭，仍可使用 do 或 force。'), false);
    }
    if (id === 'dropped_item_penalty' && player && udsdDropRuntime.warningPlayers[String(player.username)]) {
        source.sendSuccess(Text.gray('当前有一轮掉落物预警等待复查。'), false);
    }
    if (last) {
        let record = JSON.parse(last);
        source.sendSuccess(Text.gray('上次触发：' + record.player + '，' + record.dim + ' [' + [record.x, record.y, record.z].join(', ') + ']，' + record.mode), false);
    } else source.sendSuccess(Text.gray('暂无触发地点记录。'), false);
    return 1;
}

function udsdAmbientDoForAll(source, id) {
    let server = source.server;
    let queued = 0;
    server.players.forEach(player => {
        let name = String(player.username);
        let uuid = String(player.uuid);
        let run = () => {
            let live = server.getPlayer(name);
            if (live && String(live.uuid) === uuid) udsdAmbientRunCommand(source, live, id, 'do');
        };
        if (global.udsdEnqueueHeavyTask) {
            if (global.udsdEnqueueHeavyTask(server, 'ambient-command:' + id + ':' + uuid, run)) queued++;
        } else {
            run();
            queued++;
        }
    });
    if (queued === 0) {
        source.sendFailure(Text.yellow('没有可提交的新判定。'));
        return 0;
    }
    source.sendSuccess(Text.green('已提交 ' + queued + ' 名在线玩家的环境事件判定。'), false);
    return 1;
}

ServerEvents.commandRegistry(event => {
    const { commands } = event;
    const EntityArgument = Java.loadClass('net.minecraft.commands.arguments.EntityArgument');
    const root = commands.literal('randemevent').requires(src => src.hasPermission(2));
    Object.keys(UDSD_AMBIENT_EVENTS).forEach(id => {
        root.then(commands.literal(id)
            .then(commands.literal('status').executes(ctx => udsdAmbientEventStatus(ctx.source, id)))
            .then(commands.literal('reset').executes(ctx => {
                udsdAmbientClearCooldowns(ctx.source.server, [id]);
                ctx.source.sendSuccess(Text.green('已重置 ' + UDSD_AMBIENT_EVENTS[id].name + ' 的冷却。'), false);
                return 1;
            }))
            .then(commands.literal('do')
                .executes(ctx => udsdAmbientDoForAll(ctx.source, id))
                .then(commands.argument('target', EntityArgument.player())
                    .executes(ctx => udsdAmbientRunCommand(ctx.source, EntityArgument.getPlayer(ctx, 'target'), id, 'do'))))
            .then(commands.literal('force')
                .executes(ctx => udsdAmbientRunCommand(ctx.source, ctx.source.getPlayer(), id, 'force'))
                .then(commands.argument('target', EntityArgument.player())
                    .executes(ctx => udsdAmbientRunCommand(ctx.source, EntityArgument.getPlayer(ctx, 'target'), id, 'force')))));
    });
    event.register(commands.literal('UDSD').then(root));
});
