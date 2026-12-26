// priority: 40
// 真菌气味追猎：防止玩家只搜刮 Ruins 结构、不处理其中的灾厄生物。
//
// 设计约束：
// - 只在主世界绑定与计时；不强制加载任何区块。
// - 原始灾厄 UUID 只保存在玩家数据中，没有服务器反向索引。
// - 处罚单位使用独立会话标记，不会被当成新灾厄或递归触发追猎。

// 1.1.3：整套气味绑定、逃离计时与追猎处罚关闭；实现代码保留备用。
const UDSD_FUNGAL_SCENT_ENABLED = false;

const UDSD_SCENT = {
    OVERWORLD: 'minecraft:overworld',
    BIND_RADIUS_SQ: 80 * 80,
    SETTLEMENT_SAFE_RADIUS_SQ: 80 * 80,
    ESCAPE_RADIUS_SQ: 128 * 128,
    RETURN_RADIUS_SQ: 48 * 48,
    FOLLOW_RADIUS_SQ: 80 * 80,
    ESCAPE_REQUIRED: 5 * 60 * 20,
    MISSING_CONFIRM: 30 * 20,
    REBIND_COOLDOWN: 5 * 60 * 20,
    PURSUIT_MISSING_TIME: 60 * 20,
    SHADOW_INVISIBILITY: 5 * 60 * 20,
    VALIDATION_INTERVAL: 5 * 60 * 20,
    VALIDATION_RETRY: 5 * 20,
    VALIDATION_FAILURE_LIMIT: 3,
    TICK_INTERVAL: 20,
    PURSUIT_TAG: 'udsd_fungal_pursuit',
    CALAMITIES: {
        'spore:sieger': '强袭魔',
        'spore:howitzer': '菌械重炮',
        'spore:stahl': '蚀刃魔',
        'spore:hohlfresser': '噬袭魔',
        'spore:gazenbreacher': '凝袭魔',
        'spore:kraken': '沉渊魔',
        'spore:leviathan': '破舰魔',
        'spore:hindenburg': '菌械空堡',
        'spore:verfall': '朽翼魔'
    },
    EVOLVED_POOL: [
        'spore:protector',
        'spore:gorgon',
        'spore:mephitic',
        'spore:volatile',
        'spore:inebriater'
    ]
};

const UDSD_SCENT_KEYS = [
    'udsdScentCalamityUuid', 'udsdScentCalamityType', 'udsdScentCalamityName',
    'udsdScentLastX', 'udsdScentLastY', 'udsdScentLastZ',
    'udsdScentBoundAt', 'udsdScentEscapeTicks', 'udsdScentLastTick',
    'udsdScentState', 'udsdScentMissingSince',
    'udsdScentValidationNext', 'udsdScentValidationRetryAt',
    'udsdScentValidationFailures', 'udsdScentValidationReason'
];

const UDSD_PURSUIT_KEYS = [
    'udsdPursuitActive', 'udsdPursuitSession', 'udsdPursuitUnitUuidsJson',
    'udsdPursuitVanguardUuid', 'udsdPursuitVanguardDead',
    'udsdPursuitLastX', 'udsdPursuitLastY', 'udsdPursuitLastZ',
    'udsdPursuitMissingSince', 'udsdPursuitMissingMode', 'udsdPursuitShadowUsed'
];

function udsdScentNow(server) {
    try {
        let level = server.getLevel(UDSD_SCENT.OVERWORLD);
        if (level) return Number(level.gameTime);
    } catch (e) {}
    return Number(server.tickCount || 0);
}

function udsdScentDim(entity) {
    try { return String(entity.getLevel().dimension); } catch (e) {}
    try { return String(entity.level.dimension); } catch (e2) {}
    return '';
}

function udsdScentHorizontalSq(ax, az, bx, bz) {
    let dx = Number(ax) - Number(bx);
    let dz = Number(az) - Number(bz);
    return dx * dx + dz * dz;
}

function udsdScentDistance3Sq(a, b) {
    let dx = Number(a.x) - Number(b.x);
    let dy = Number(a.y) - Number(b.y);
    let dz = Number(a.z) - Number(b.z);
    return dx * dx + dy * dy + dz * dz;
}

function udsdScentHasRecord(player) {
    return String(player.persistentData.udsdScentCalamityUuid || '') !== '';
}

function udsdScentIsSurvival(player) {
    if (!player || !player.isAlive()) return false;
    try { if (player.isCreative() || player.isSpectator()) return false; } catch (e) {}

    // Adventure 也要视为“非生存”。Forge 1.20.1 中 ServerPlayerGameMode 可提供真实模式。
    try {
        let mode = String(player.gameMode.getGameModeForPlayer().getName());
        return mode === 'survival';
    } catch (e2) {}
    try {
        let mode2 = String(player.gameMode || '').toLowerCase();
        if (mode2.includes('creative') || mode2.includes('spectator') || mode2.includes('adventure')) return false;
    } catch (e3) {}
    return true;
}

function udsdScentClearRecord(player) {
    let data = player.persistentData;
    UDSD_SCENT_KEYS.forEach(key => data.remove(key));
}

function udsdScentResetEscape(player, now) {
    let data = player.persistentData;
    data.udsdScentEscapeTicks = 0;
    data.udsdScentLastTick = Number(now);
    data.udsdScentMissingSince = 0;
    data.udsdScentState = 'reset';
}

function udsdScentClearPursuitData(player) {
    let data = player.persistentData;
    UDSD_PURSUIT_KEYS.forEach(key => data.remove(key));
}

function udsdScentReadUuidList(raw) {
    if (!raw) return [];
    try {
        let parsed = JSON.parse(String(raw));
        return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch (e) {
        return [];
    }
}

function udsdScentWriteUuidList(player, list) {
    player.persistentData.udsdPursuitUnitUuidsJson = JSON.stringify(list || []);
}

function udsdScentFindOnlinePlayer(server, uuid) {
    let found = null;
    let wanted = String(uuid || '');
    server.players.forEach(player => {
        if (!found && String(player.uuid) === wanted) found = player;
    });
    return found;
}

function udsdScentHasTag(entity, tag) {
    try { return entity.tags && entity.tags.contains(String(tag)); } catch (e) {}
    return false;
}

function udsdScentInsideOnlineSettlement(player, server) {
    let protectedBySettlement = false;
    server.players.forEach(owner => {
        if (protectedBySettlement || !owner || !owner.persistentData) return;

        let ownerData = owner.persistentData;
        let registered = false;
        try { registered = ownerData.getBoolean('hasSettlement'); }
        catch (e) { registered = Number(ownerData.hasSettlement) === 1; }
        if (!registered) return;

        let x = Number(ownerData.settlementX);
        let z = Number(ownerData.settlementZ);
        if (!isFinite(x) || !isFinite(z)) return;

        // 定居点保护只计算水平距离；登记者只需在线，不必亲自留在家中。
        // 因此玩家站在自己或其他在线玩家的定居点内都会受到保护。
        if (udsdScentHorizontalSq(player.x, player.z, x, z) <= UDSD_SCENT.SETTLEMENT_SAFE_RADIUS_SQ) {
            protectedBySettlement = true;
        }
    });
    return protectedBySettlement;
}

function udsdScentIsExcludedCalamity(entity, server) {
    let data = entity.persistentData;

    // 处罚单位、竞技场、任务和已有的管理员测试标记。
    if (data.udsdFungalPursuit || data.isMissionEntity) return true;
    if (data.udsdArenaV2Bound || data.udsdArenaOpeningCommander || data.udsdArenaPersonalBoss) return true;
    if (data.udsdArenaBossTestSpawn || data.udsdAdminTest || data.udsdAdminTestSpawn || data.udsdTestSpawn) return true;
    if (data.udsdDifficultyTrialMob || data.udsdDifficultyTrialCore) return true;

    let excludedTags = [
        UDSD_SCENT.PURSUIT_TAG,
        'udsd_admin_test', 'udsd_test_spawn', 'admin_test', 'kubejs_admin_test',
        'udsd_arena', 'udsd_arena_boss', 'udsd_difficulty_trial', 'udsd_mission'
    ];
    for (let i = 0; i < excludedTags.length; i++) {
        if (udsdScentHasTag(entity, excludedTags[i])) return true;
    }

    // 现有晋升战的普通波次没有给实体写标记，因此用其玩家战斗状态和战区键排除。
    // 这不排除正式袭击、氛围事件或其他正常刷怪。
    let excludedByTrial = false;
    server.players.forEach(player => {
        if (excludedByTrial) return;
        let pData = player.persistentData;
        if (!pData.difficultyTrialActive) return;
        if (String(pData.difficultyTrialDim || '') !== udsdScentDim(entity)) return;

        let cx = Number(pData.difficultyTrialCenterX);
        let cz = Number(pData.difficultyTrialCenterZ);
        let nearCore = isFinite(cx) && isFinite(cz) &&
            udsdScentHorizontalSq(entity.x, entity.z, cx, cz) <= 192 * 192;
        let nearOwner = udsdScentHorizontalSq(entity.x, entity.z, player.x, player.z) <= 96 * 96;
        if (nearCore || nearOwner) excludedByTrial = true;
    });
    return excludedByTrial;
}

function udsdScentCalamityName(entity) {
    try {
        if (entity.customName) {
            let custom = entity.customName.getString ? entity.customName.getString() : String(entity.customName);
            if (custom) return custom;
        }
    } catch (e) {}
    return UDSD_SCENT.CALAMITIES[String(entity.type)] || String(entity.type);
}

function udsdScentBindCalamity(entity, player, now) {
    let data = player.persistentData;
    let name = udsdScentCalamityName(entity);
    let x = Math.floor(Number(entity.x));
    let y = Math.floor(Number(entity.y));
    let z = Math.floor(Number(entity.z));

    data.udsdScentCalamityUuid = String(entity.uuid);
    data.udsdScentCalamityType = String(entity.type);
    data.udsdScentCalamityName = name;
    data.udsdScentLastX = Number(entity.x);
    data.udsdScentLastY = Number(entity.y);
    data.udsdScentLastZ = Number(entity.z);
    data.udsdScentBoundAt = Number(now);
    data.udsdScentEscapeTicks = 0;
    data.udsdScentLastTick = Number(now);
    data.udsdScentState = udsdScentHorizontalSq(player.x, player.z, entity.x, entity.z) <= UDSD_SCENT.RETURN_RADIUS_SQ
        ? 'near'
        : 'middle';
    data.udsdScentMissingSince = 0;
    data.udsdScentValidationNext = Number(now) + UDSD_SCENT.VALIDATION_INTERVAL;
    data.udsdScentValidationRetryAt = 0;
    data.udsdScentValidationFailures = 0;
    data.udsdScentValidationReason = '';

    entity.persistentData.udsdScentBoundPlayerUuid = String(player.uuid);
    entity.persistentData.udsdScentBoundPlayerName = String(player.username);

    player.tell(Text.darkRed(
        `⚠ 位于【主世界 X:${x} Y:${y} Z:${z}】的【${name}】记住了你的气味。` +
        '将其彻底消灭，否则它可能引导同类追踪你。'
    ));
}

function udsdScentTryBind(entity, server) {
    if (!UDSD_FUNGAL_SCENT_ENABLED) return;
    if (!entity || !entity.isAlive()) return;
    if (udsdScentDim(entity) !== UDSD_SCENT.OVERWORLD) return;
    if (!UDSD_SCENT.CALAMITIES[String(entity.type)]) return;
    if (udsdScentIsExcludedCalamity(entity, server)) return;
    if (String(entity.persistentData.udsdScentBoundPlayerUuid || '') !== '') return;

    let now = udsdScentNow(server);
    let candidates = [];
    server.players.forEach(player => {
        if (udsdScentDim(player) !== UDSD_SCENT.OVERWORLD) return;
        if (!udsdScentIsSurvival(player)) return;
        if (udsdScentHasRecord(player)) return;
        if (Number(player.persistentData.udsdScentRebindCooldownUntil || 0) > now) return;
        // 任意在线玩家的已登记定居点都是静默安全区；拦截时不向玩家发送文案。
        if (udsdScentInsideOnlineSettlement(player, server)) return;
        let dSq = udsdScentDistance3Sq(entity, player);
        if (dSq <= UDSD_SCENT.BIND_RADIUS_SQ) candidates.push({ player: player, dSq: dSq });
    });

    // 最近玩家不可选时继续向外查找，直到 80 格内没有候选人。
    candidates.sort((a, b) => a.dSq - b.dSq);
    if (candidates.length > 0) udsdScentBindCalamity(entity, candidates[0].player, now);
}

function udsdScentBlockIsOpen(block) {
    try {
        let id = String(block.id);
        return id === 'minecraft:air' || id === 'minecraft:cave_air' || id === 'minecraft:void_air' ||
            id === 'minecraft:tall_grass' || id === 'minecraft:grass' || id === 'minecraft:snow';
    } catch (e) { return false; }
}

function udsdScentBlockIsFloor(block) {
    try {
        let id = String(block.id);
        if (udsdScentBlockIsOpen(block)) return false;
        if (id.includes('water') || id.includes('lava') || id.includes('fire')) return false;
        return true;
    } catch (e) { return false; }
}

function udsdScentSafeNearPlayer(level, player, minRadius, maxRadius) {
    if (!isFinite(Number(player.x)) || !isFinite(Number(player.y)) || !isFinite(Number(player.z))) return null;
    for (let attempt = 0; attempt < 16; attempt++) {
        let angle = Math.random() * 6.283185307179586;
        let radius = Number(minRadius) + Math.random() * (Number(maxRadius) - Number(minRadius));
        let x = Math.floor(Number(player.x) + Math.cos(angle) * radius);
        let z = Math.floor(Number(player.z) + Math.sin(angle) * radius);
        if (!isFinite(x) || !isFinite(z)) continue;
        let baseY = Math.floor(Number(player.y));

        for (let offset = 6; offset >= -10; offset--) {
            let y = baseY + offset;
            try {
                if (!udsdScentBlockIsFloor(level.getBlock(x, y - 1, z))) continue;
                if (!udsdScentBlockIsOpen(level.getBlock(x, y, z))) continue;
                if (!udsdScentBlockIsOpen(level.getBlock(x, y + 1, z))) continue;
                return { x: x + 0.5, y: y, z: z + 0.5 };
            } catch (e) {}
        }
    }
    return { x: Number(player.x), y: Number(player.y), z: Number(player.z) };
}

function udsdScentMarkPursuitUnit(entity, player, session, role) {
    entity.persistentData.udsdFungalPursuit = true;
    entity.persistentData.udsdPursuitSession = String(session);
    entity.persistentData.udsdPursuitTargetUuid = String(player.uuid);
    entity.persistentData.udsdPursuitTargetName = String(player.username);
    entity.persistentData.udsdPursuitRole = String(role);
    try { entity.addTag(UDSD_SCENT.PURSUIT_TAG); } catch (e) {}
}

function udsdScentCreatePursuitUnit(level, id, pos, player, session, role) {
    if (!pos || !isFinite(Number(pos.x)) || !isFinite(Number(pos.y)) || !isFinite(Number(pos.z))) return null;
    try {
        let entity = level.createEntity(String(id));
        if (!entity) return null;
        entity.setPosition(Number(pos.x), Number(pos.y), Number(pos.z));
        udsdScentMarkPursuitUnit(entity, player, session, role);
        entity.spawn();
        return entity && entity.isAlive() ? entity : null;
    } catch (e) {
        console.error(`[UDSD][FungalScent] 追猎单位生成失败 id=${id}: ${e}`);
        return null;
    }
}

function udsdScentDifficultyCount(player) {
    let difficulty = String(player.persistentData.difficultyLevel || 'normal').toLowerCase();
    if (difficulty === 'master') return 7;
    if (difficulty === 'expert') return 5;
    return 3;
}

function udsdScentStartPursuit(player, now) {
    if (!UDSD_FUNGAL_SCENT_ENABLED) return false;
    let level = player.getLevel();
    if (!level || String(level.dimension) !== UDSD_SCENT.OVERWORLD || !player.isAlive()) return false;

    // 免检结束后可能在旧追猎尚未结束时又绑定新灾厄。新处罚成立前先收束旧会话，
    // 避免覆盖玩家数据后留下无人管理的旧追猎单位。
    if (player.persistentData.udsdPursuitActive) udsdScentStopPursuit(player, player.server);

    let session = `HUNT_${String(player.uuid).replace(/[^0-9A-Za-z_-]/g, '')}_${now}_${Math.floor(Math.random() * 1000000)}`;
    let unitUuids = [];
    let data = player.persistentData;

    // 必须在第一个单位 spawn() 之前登记会话。EntityEvents.spawned 会立即验证它，
    // 如果等整队生成后再登记，第一个先兆者会被误判为失效会话并删除。
    data.udsdPursuitActive = true;
    data.udsdPursuitSession = session;
    data.udsdPursuitUnitUuidsJson = '[]';
    data.udsdPursuitVanguardUuid = '';
    data.udsdPursuitVanguardDead = false;
    data.udsdPursuitMissingSince = 0;
    data.udsdPursuitMissingMode = '';
    data.udsdPursuitShadowUsed = false;

    let vanguardPos = udsdScentSafeNearPlayer(level, player, 8, 13);
    let vanguard = udsdScentCreatePursuitUnit(level, 'spore:vanguard', vanguardPos, player, session, 'vanguard');
    if (!vanguard) {
        udsdScentRememberCancelledSession(player.server, session, now);
        udsdScentClearPursuitData(player);
        return false;
    }

    vanguard.customName = Text.darkRed(`【${player.username}的永恒追猎】`);
    vanguard.customNameVisible = true;
    vanguard.potionEffects.add('minecraft:resistance', 1200, 4, false, true);
    unitUuids.push(String(vanguard.uuid));

    let count = udsdScentDifficultyCount(player);
    for (let i = 0; i < count; i++) {
        let id = UDSD_SCENT.EVOLVED_POOL[Math.floor(Math.random() * UDSD_SCENT.EVOLVED_POOL.length)];
        let pos = udsdScentSafeNearPlayer(level, player, 10, 18);
        let unit = udsdScentCreatePursuitUnit(level, id, pos, player, session, 'evolved');
        if (unit) unitUuids.push(String(unit.uuid));
    }

    data.udsdPursuitVanguardUuid = String(vanguard.uuid);
    data.udsdPursuitVanguardDead = false;
    data.udsdPursuitLastX = Number(vanguard.x);
    data.udsdPursuitLastY = Number(vanguard.y);
    data.udsdPursuitLastZ = Number(vanguard.z);
    data.udsdPursuitMissingSince = 0;
    data.udsdPursuitMissingMode = '';
    data.udsdPursuitShadowUsed = false;
    udsdScentWriteUuidList(player, unitUuids);

    player.potionEffects.add('spore:marker', 18000, 0, false, true);
    player.tell(Text.darkRed('☠ 【真菌追猎】你的位置已被蜂巢意识锁定，永恒的狩猎，开始了。'));

    // 追猎成功的这一刻就清除原灾厄 UUID，同时开始五分钟免检。
    udsdScentClearRecord(player);
    data.udsdScentRebindCooldownUntil = Number(now) + UDSD_SCENT.REBIND_COOLDOWN;
    return true;
}

function udsdScentRememberCancelledSession(server, session, now) {
    if (!session) return;
    let key = 'udsdCancelledPursuitSessionsJson';
    let list = [];
    try { list = JSON.parse(String(server.persistentData.getString(key) || '[]')); } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    list = list.filter(entry => entry && Number(entry.until || 0) > now && String(entry.id || '') !== String(session));
    list.push({ id: String(session), until: Number(now) + 30 * 24 * 60 * 60 * 20 });
    if (list.length > 2048) list = list.slice(list.length - 2048);
    server.persistentData.putString(key, JSON.stringify(list));
}

function udsdScentSessionCancelled(server, session, now) {
    if (!session) return false;
    let list = [];
    try { list = JSON.parse(String(server.persistentData.getString('udsdCancelledPursuitSessionsJson') || '[]')); } catch (e) { return false; }
    if (!Array.isArray(list)) return false;
    for (let i = 0; i < list.length; i++) {
        if (list[i] && Number(list[i].until || 0) > now && String(list[i].id || '') === String(session)) return true;
    }
    return false;
}

function udsdScentStopPursuit(player, server) {
    let data = player.persistentData;
    let session = String(data.udsdPursuitSession || '');
    let uuids = udsdScentReadUuidList(data.udsdPursuitUnitUuidsJson);
    let level = server.getLevel(UDSD_SCENT.OVERWORLD);
    if (level) {
        uuids.forEach(uuid => {
            try {
                let entity = level.getEntity(String(uuid));
                if (entity && entity.isAlive()) entity.discard();
            } catch (e) {}
        });
    }
    udsdScentRememberCancelledSession(server, session, udsdScentNow(server));
    udsdScentClearPursuitData(player);
}

function udsdScentTeleportUnit(level, unit, player) {
    if (!unit || !unit.isAlive()) return;
    if (udsdScentHorizontalSq(unit.x, unit.z, player.x, player.z) <= UDSD_SCENT.FOLLOW_RADIUS_SQ) return;
    let pos = udsdScentSafeNearPlayer(level, player, 7, 13);
    if (!pos) return;
    try { unit.teleportTo(pos.x, pos.y, pos.z); }
    catch (e) { try { unit.setPosition(pos.x, pos.y, pos.z); } catch (e2) {} }
}

function udsdScentSpawnShadow(player, now) {
    let data = player.persistentData;
    let level = player.getLevel();
    let session = String(data.udsdPursuitSession || '');
    if (!session || !level || String(level.dimension) !== UDSD_SCENT.OVERWORLD) return false;

    // 需求为“玩家脚下”：不改用环形安全点。
    let pos = { x: Number(player.x), y: Number(player.y), z: Number(player.z) };
    let shadow = udsdScentCreatePursuitUnit(level, 'spore:vanguard', pos, player, session, 'shadow');
    if (!shadow) return false;

    shadow.customName = Text.darkRed(`【${player.username}的审判之影】`);
    shadow.customNameVisible = true;
    // ambient=false，showParticles=true：隐身五分钟且保留药水粒子。
    shadow.potionEffects.add('minecraft:invisibility', UDSD_SCENT.SHADOW_INVISIBILITY, 0, false, true);

    let units = udsdScentReadUuidList(data.udsdPursuitUnitUuidsJson);
    units.push(String(shadow.uuid));
    udsdScentWriteUuidList(player, units);
    data.udsdPursuitVanguardUuid = String(shadow.uuid);
    data.udsdPursuitVanguardDead = false;
    data.udsdPursuitLastX = Number(shadow.x);
    data.udsdPursuitLastY = Number(shadow.y);
    data.udsdPursuitLastZ = Number(shadow.z);
    data.udsdPursuitMissingSince = 0;
    data.udsdPursuitMissingMode = '';
    data.udsdPursuitShadowUsed = true;
    return true;
}

function udsdScentTickPursuit(player, server, now) {
    let data = player.persistentData;
    if (!data.udsdPursuitActive) return;
    if (!player.isAlive()) {
        udsdScentStopPursuit(player, server);
        return;
    }
    if (udsdScentDim(player) !== UDSD_SCENT.OVERWORLD) return;

    let level = player.getLevel();
    let currentVanguardUuid = String(data.udsdPursuitVanguardUuid || '');
    let vanguard = null;
    try { if (currentVanguardUuid) vanguard = level.getEntity(currentVanguardUuid); } catch (e) {}

    // 跟随整队；旧先兆者被审判之影替代后若重新加载，不允许复制成两个先兆者。
    let units = udsdScentReadUuidList(data.udsdPursuitUnitUuidsJson);
    let liveUnits = [];
    units.forEach(uuid => {
        let unit = null;
        try { unit = level.getEntity(String(uuid)); } catch (e) {}
        if (!unit || !unit.isAlive()) {
            liveUnits.push(String(uuid)); // 未加载不等于死亡。
            return;
        }
        let role = String(unit.persistentData.udsdPursuitRole || '');
        if ((role === 'vanguard' || role === 'shadow') && String(uuid) !== currentVanguardUuid) {
            unit.discard();
            return;
        }
        udsdScentTeleportUnit(level, unit, player);
        liveUnits.push(String(uuid));
    });
    udsdScentWriteUuidList(player, liveUnits);

    // 已经通过 death 事件确认死亡：不得当作卸载生成审判之影。
    if (data.udsdPursuitVanguardDead) {
        udsdScentStopPursuit(player, server);
        return;
    }

    if (vanguard && vanguard.isAlive()) {
        data.udsdPursuitLastX = Number(vanguard.x);
        data.udsdPursuitLastY = Number(vanguard.y);
        data.udsdPursuitLastZ = Number(vanguard.z);
        data.udsdPursuitMissingSince = 0;
        data.udsdPursuitMissingMode = '';
        return;
    }

    let lastX = Number(data.udsdPursuitLastX || player.x);
    let lastZ = Number(data.udsdPursuitLastZ || player.z);
    let far = udsdScentHorizontalSq(player.x, player.z, lastX, lastZ) > UDSD_SCENT.FOLLOW_RADIUS_SQ;
    let shadowUsed = data.getBoolean('udsdPursuitShadowUsed');
    let mode = far && !shadowUsed ? 'shadow' : 'end';
    let previousMode = String(data.udsdPursuitMissingMode || '');
    let since = Number(data.udsdPursuitMissingSince || 0);

    if (!since || previousMode !== mode) {
        data.udsdPursuitMissingSince = Number(now);
        data.udsdPursuitMissingMode = mode;
        return;
    }
    if (Number(now) - since < UDSD_SCENT.PURSUIT_MISSING_TIME) return;

    if (mode === 'shadow') {
        if (udsdScentSpawnShadow(player, now)) return;
        // 生成失败时不吞掉本轮，20 tick 后重试。
        data.udsdPursuitMissingSince = Number(now) - UDSD_SCENT.PURSUIT_MISSING_TIME;
        return;
    }

    // 玩家没有远离却持续读不到先兆者，或审判之影已经使用过：
    // 一分钟后认定追猎结束，移除当前可见的相关单位并取消会话。
    udsdScentStopPursuit(player, server);
}

function udsdScentDataContains(data, key) {
    try { return data.contains(String(key)); } catch (e) {}
    try { return data[key] !== undefined && data[key] !== null; } catch (e2) {}
    return false;
}

function udsdScentUuidLooksValid(uuid) {
    return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(String(uuid || ''));
}

function udsdScentRepairSoftFields(player, now, loadedEntity) {
    let data = player.persistentData;
    let type = String(data.udsdScentCalamityType || '');

    if (loadedEntity) {
        let loadedType = String(loadedEntity.type);
        if (UDSD_SCENT.CALAMITIES[loadedType]) {
            type = loadedType;
            data.udsdScentCalamityType = loadedType;
            data.udsdScentCalamityName = udsdScentCalamityName(loadedEntity);
            data.udsdScentLastX = Number(loadedEntity.x);
            data.udsdScentLastY = Number(loadedEntity.y);
            data.udsdScentLastZ = Number(loadedEntity.z);
            loadedEntity.persistentData.udsdScentBoundPlayerUuid = String(player.uuid);
            loadedEntity.persistentData.udsdScentBoundPlayerName = String(player.username);
        }
    } else if (UDSD_SCENT.CALAMITIES[type] && String(data.udsdScentCalamityName || '') === '') {
        data.udsdScentCalamityName = UDSD_SCENT.CALAMITIES[type];
    }

    let escapeTicks = Number(data.udsdScentEscapeTicks);
    if (!isFinite(escapeTicks) || escapeTicks < 0) data.udsdScentEscapeTicks = 0;
    else if (escapeTicks > UDSD_SCENT.ESCAPE_REQUIRED) data.udsdScentEscapeTicks = UDSD_SCENT.ESCAPE_REQUIRED;

    let lastTick = Number(data.udsdScentLastTick);
    if (!isFinite(lastTick) || lastTick < 0) data.udsdScentLastTick = Number(now);

    let missingSince = Number(data.udsdScentMissingSince);
    if (!isFinite(missingSince) || missingSince < 0) data.udsdScentMissingSince = 0;

    let allowedStates = {
        near: true, middle: true, counting: true, counting_unloaded: true,
        returning: true, confirm_missing: true, offworld: true, reset: true
    };
    if (!allowedStates[String(data.udsdScentState || '')]) data.udsdScentState = 'middle';
}

function udsdScentValidateRecord(player, server, now) {
    let data = player.persistentData;
    let uuid = String(data.udsdScentCalamityUuid || '');
    let reasons = [];
    let loadedEntity = null;

    if (!uuid) {
        reasons.push('UUID 为空');
    } else if (!udsdScentUuidLooksValid(uuid)) {
        reasons.push(`UUID 格式错误(${uuid})`);
    } else {
        // 只查询主世界已加载实体，不会因为检查而加载区块。
        try {
            let overworld = server.getLevel(UDSD_SCENT.OVERWORLD);
            if (overworld) loadedEntity = overworld.getEntity(uuid);
        } catch (e) {}
    }

    if (loadedEntity) {
        let loadedType = String(loadedEntity.type);
        if (!UDSD_SCENT.CALAMITIES[loadedType]) {
            reasons.push(`UUID 指向了非灾厄实体(${loadedType})`);
        } else if (udsdScentDim(loadedEntity) !== UDSD_SCENT.OVERWORLD) {
            reasons.push(`UUID 指向了非主世界实体(${udsdScentDim(loadedEntity)})`);
        }
    } else {
        // 重要：UUID 对应的实体未加载完全正常，不是异常。
        // 只在实体无法读取时校验保存在玩家记录中的缓存身份与坐标。
        let type = String(data.udsdScentCalamityType || '');
        if (!type) reasons.push('灾厄类型为空');
        else if (!UDSD_SCENT.CALAMITIES[type]) reasons.push(`灾厄类型非法(${type})`);

        let coordinateKeys = ['udsdScentLastX', 'udsdScentLastY', 'udsdScentLastZ'];
        let coordinateNames = ['X', 'Y', 'Z'];
        for (let i = 0; i < coordinateKeys.length; i++) {
            let key = coordinateKeys[i];
            if (!udsdScentDataContains(data, key)) {
                reasons.push(`最后坐标 ${coordinateNames[i]} 缺失`);
                continue;
            }
            let value = Number(data[key]);
            if (!isFinite(value)) reasons.push(`最后坐标 ${coordinateNames[i]} 不是有限数`);
        }

        let x = Number(data.udsdScentLastX);
        let y = Number(data.udsdScentLastY);
        let z = Number(data.udsdScentLastZ);
        if (isFinite(x) && Math.abs(x) > 29999984) reasons.push(`X 超出世界边界(${x})`);
        if (isFinite(z) && Math.abs(z) > 29999984) reasons.push(`Z 超出世界边界(${z})`);
        // 主世界实体正常不可能到达这个高度，但留出足够的模组兼容余量。
        if (isFinite(y) && Math.abs(y) > 2048) reasons.push(`Y 超出合理范围(${y})`);
    }

    udsdScentRepairSoftFields(player, now, loadedEntity);
    return { valid: reasons.length === 0, reason: reasons.join('; ') };
}

function udsdScentRunScheduledValidation(player, server, now) {
    let data = player.persistentData;
    let failures = Number(data.udsdScentValidationFailures || 0);
    if (!isFinite(failures) || failures < 0) failures = 0;

    if (failures > 0) {
        let retryAt = Number(data.udsdScentValidationRetryAt || 0);
        // 异常确认期间暂停正常状态机，防止坏坐标/坏计时在三次确认前误触发处罚。
        if (isFinite(retryAt) && Number(now) < retryAt) return false;
    } else {
        let next = Number(data.udsdScentValidationNext || 0);
        if (!isFinite(next) || next <= 0) {
            // 兼容实装前已存在的玩家记录：从现在开始等待第一个五分钟周期。
            data.udsdScentValidationNext = Number(now) + UDSD_SCENT.VALIDATION_INTERVAL;
            data.udsdScentValidationFailures = 0;
            data.udsdScentValidationRetryAt = 0;
            data.udsdScentValidationReason = '';
            return true;
        }
        if (Number(now) < next) return true;
    }

    let result = udsdScentValidateRecord(player, server, now);
    if (result.valid) {
        data.udsdScentValidationNext = Number(now) + UDSD_SCENT.VALIDATION_INTERVAL;
        data.udsdScentValidationRetryAt = 0;
        data.udsdScentValidationFailures = 0;
        data.udsdScentValidationReason = '';
        return true;
    }

    failures++;
    data.udsdScentValidationFailures = failures;
    data.udsdScentValidationReason = String(result.reason || '未知异常');
    data.udsdScentValidationRetryAt = Number(now) + UDSD_SCENT.VALIDATION_RETRY;

    if (failures < UDSD_SCENT.VALIDATION_FAILURE_LIMIT) return false;

    let playerName = String(player.username || '?');
    let badUuid = String(data.udsdScentCalamityUuid || '<empty>');
    let reason = String(data.udsdScentValidationReason || '未知异常');
    console.warn(
        `[UDSD][FungalScent] 连续 ${UDSD_SCENT.VALIDATION_FAILURE_LIMIT} 次确认灾厄记录异常，已清理` +
        ` player=${playerName} uuid=${badUuid} reason=${reason}`
    );
    udsdScentClearRecord(player);
    player.tell(Text.gray('似乎你的生命对他来说不值一提，审判并未到来，警报解除。'));
    return false;
}

function udsdScentTickRecord(player, server, now) {
    if (!udsdScentHasRecord(player)) return;
    let data = player.persistentData;

    if (!udsdScentRunScheduledValidation(player, server, now)) return;

    if (udsdScentDim(player) !== UDSD_SCENT.OVERWORLD) {
        udsdScentResetEscape(player, now);
        data.udsdScentState = 'offworld';
        return;
    }

    let delta = Number(now) - Number(data.udsdScentLastTick || now);
    if (!isFinite(delta) || delta < 0 || delta > 200) delta = UDSD_SCENT.TICK_INTERVAL;
    data.udsdScentLastTick = Number(now);

    let uuid = String(data.udsdScentCalamityUuid || '');
    let calamity = null;
    try { calamity = player.getLevel().getEntity(uuid); } catch (e) {}
    let oldState = String(data.udsdScentState || 'bound');

    if (calamity && calamity.isAlive()) {
        data.udsdScentLastX = Number(calamity.x);
        data.udsdScentLastY = Number(calamity.y);
        data.udsdScentLastZ = Number(calamity.z);
        data.udsdScentMissingSince = 0;

        let dSq = udsdScentHorizontalSq(player.x, player.z, calamity.x, calamity.z);
        if (dSq <= UDSD_SCENT.RETURN_RADIUS_SQ) {
            if (oldState === 'counting' || oldState === 'counting_unloaded' ||
                oldState === 'returning' || oldState === 'confirm_missing') {
                player.tell(Text.green(`✔ 你重新进入了【${data.udsdScentCalamityName}】的活动区域。干掉它，否则审判终将到来。`));
            }
            data.udsdScentState = 'near';
        } else if (dSq > UDSD_SCENT.ESCAPE_RADIUS_SQ) {
            if (oldState !== 'counting') {
                player.tell(Text.darkRed(`⚠ 你可耻的逃离了【${data.udsdScentCalamityName}】，但是你无法逃离最终的审判。`));
            }
            data.udsdScentState = 'counting';
            data.udsdScentEscapeTicks = Number(data.udsdScentEscapeTicks || 0) + delta;
        } else {
            // 已进入过逃离计时时，48~128 格只暂停计时，保留“正在返回”状态。
            // 这样进入 48 格才会显示返回文案，初始绑定时不会误报“重新进入”。
            data.udsdScentState = (oldState === 'counting' || oldState === 'counting_unloaded' ||
                oldState === 'returning' || oldState === 'confirm_missing') ? 'returning' : 'middle';
        }
    } else {
        let lastX = Number(data.udsdScentLastX || player.x);
        let lastZ = Number(data.udsdScentLastZ || player.z);
        let nearLast = udsdScentHorizontalSq(player.x, player.z, lastX, lastZ) <= UDSD_SCENT.RETURN_RADIUS_SQ;
        if (nearLast) {
            let missingSince = Number(data.udsdScentMissingSince || 0);
            if (!missingSince) data.udsdScentMissingSince = Number(now);
            data.udsdScentState = 'confirm_missing';
            if (missingSince && Number(now) - missingSince >= UDSD_SCENT.MISSING_CONFIRM) {
                udsdScentClearRecord(player);
                player.tell(Text.gray('似乎你的生命对他来说不值一提，它消失了，警报解除。'));
                return;
            }
        } else {
            data.udsdScentMissingSince = 0;
            data.udsdScentState = 'counting_unloaded';
            data.udsdScentEscapeTicks = Number(data.udsdScentEscapeTicks || 0) + delta;
        }
    }

    if (Number(data.udsdScentEscapeTicks || 0) >= UDSD_SCENT.ESCAPE_REQUIRED) {
        udsdScentStartPursuit(player, now);
    }
}

EntityEvents.spawned(event => {
    let entity = event.entity;
    let server = event.server;
    if (!entity || !server) return;
    if (!UDSD_FUNGAL_SCENT_ENABLED) return;

    // 追猎单位随区块重新加载时，已结束的会话直接拒绝注册。
    if (entity.persistentData.udsdFungalPursuit) {
        let session = String(entity.persistentData.udsdPursuitSession || '');
        let target = udsdScentFindOnlinePlayer(server, entity.persistentData.udsdPursuitTargetUuid);
        if (udsdScentSessionCancelled(server, session, udsdScentNow(server)) ||
            (target && String(target.persistentData.udsdPursuitSession || '') !== session)) {
            event.cancel();
            entity.discard();
        }
        return;
    }

    let type = String(entity.type);
    if (UDSD_SCENT.CALAMITIES[type]) {
        // 只在“首次加入世界”时做一次绑定决策。没有候选玩家也会记为已检查，
        // 避免旧灾厄在区块卸载/重载后被当成“新生成”并补绑玩家。
        if (entity.persistentData.udsdScentBindingChecked) return;
        entity.persistentData.udsdScentBindingChecked = true;
        // 延后 1 tick，让 Arena/任务/测试脚本有机会先写入它们的排除标记。
        let uuid = String(entity.uuid);
        let dim = udsdScentDim(entity);
        server.scheduleInTicks(1, () => {
            let level = server.getLevel(dim);
            if (!level) return;
            let live = null;
            try { live = level.getEntity(uuid); } catch (e) {}
            if (live) udsdScentTryBind(live, server);
        });
    }
});

EntityEvents.death(event => {
    if (!UDSD_FUNGAL_SCENT_ENABLED) return;
    let entity = event.entity;
    let server = event.server;
    if (!entity || !server) return;
    let uuid = String(entity.uuid);

    if (String(entity.type) === 'minecraft:player') {
        let player = entity;
        if (udsdScentHasRecord(player)) udsdScentResetEscape(player, udsdScentNow(server));
        if (player.persistentData.udsdPursuitActive) udsdScentStopPursuit(player, server);
        return;
    }

    // 原灾厄无论被谁击杀，只要 UUID 相等就解除；仅检查实际有记录的在线玩家。
    server.players.forEach(player => {
        if (!udsdScentHasRecord(player)) return;
        if (String(player.persistentData.udsdScentCalamityUuid || '') !== uuid) return;
        let name = String(player.persistentData.udsdScentCalamityName || udsdScentCalamityName(entity));
        udsdScentClearRecord(player);
        player.tell(Text.green(`✔ 【${name}】已经死亡。萦绕在你身上的追猎感消失了，警报解除。`));
    });

    if (!entity.persistentData.udsdFungalPursuit) return;
    let target = udsdScentFindOnlinePlayer(server, entity.persistentData.udsdPursuitTargetUuid);
    if (!target || !target.persistentData.udsdPursuitActive) return;
    if (String(target.persistentData.udsdPursuitSession || '') !== String(entity.persistentData.udsdPursuitSession || '')) return;

    let units = udsdScentReadUuidList(target.persistentData.udsdPursuitUnitUuidsJson)
        .filter(id => String(id) !== uuid);
    udsdScentWriteUuidList(target, units);
    if (String(target.persistentData.udsdPursuitVanguardUuid || '') === uuid) {
        // 死亡是已确认的结果，不进入“卸载后生成审判之影”逻辑。
        target.persistentData.udsdPursuitVanguardDead = true;
        udsdScentStopPursuit(target, server);
    }
});

PlayerEvents.loggedOut(event => {
    if (!UDSD_FUNGAL_SCENT_ENABLED) return;
    let player = event.player;
    if (!player || !udsdScentHasRecord(player)) return;
    udsdScentResetEscape(player, udsdScentNow(event.server));
});

PlayerEvents.loggedIn(event => {
    if (!UDSD_FUNGAL_SCENT_ENABLED) return;
    let player = event.player;
    if (!player || !udsdScentHasRecord(player)) return;
    // 包括服务器重启后登录：离线期间不得被计入五分钟逃离时间。
    udsdScentResetEscape(player, udsdScentNow(event.server));
});

ServerEvents.tick(event => {
    try {
    let server = event.server;
    if (!server || !UDSD_FUNGAL_SCENT_ENABLED) return;
    if (Number(server.tickCount || 0) % UDSD_SCENT.TICK_INTERVAL !== 0) return;
    let now = udsdScentNow(server);

    // 只扫描有原灾厄 UUID 或有追猎会话的玩家。
    server.players.forEach(player => {
        // 整套机制只服务于生存模式。同时存在原灾厄记录和处罚会话时也只提示一次。
        if ((udsdScentHasRecord(player) || player.persistentData.udsdPursuitActive) && !udsdScentIsSurvival(player)) {
            if (udsdScentHasRecord(player)) udsdScentClearRecord(player);
            if (player.persistentData.udsdPursuitActive) udsdScentStopPursuit(player, server);
            player.tell(Text.darkPurple('你个挂狗，真菌心智如是说道，放弃了对你的追猎。'));
            return;
        }
        if (udsdScentHasRecord(player)) udsdScentTickRecord(player, server, now);
        if (player.persistentData.udsdPursuitActive) udsdScentTickPursuit(player, server, now);
    });

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/fungal_scent_pursuit.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});
