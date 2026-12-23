// priority: -1000
// UDSD / 统合防御·钢铁晨曦
// 2026-08-31 Spore event alert/audit guarantee patch V2
//
// Player-warning policy:
// - Independent KJS attacks that can look like "mobs appeared from nowhere": warn the triggering player once.
// - Follow-up waves / hurt retaliation / death splitting: backend audit only, no repeated player warning.
// - Natural spawns, structure spawns and Spore's own native reinforcement logic are never globally monitored here.
//
// Gameplay scope kept intentionally narrow:
// - Normal 10-minute villager settlement raid: the 10% single-mob branch uses Reaper directly.
// - Expert/Master settlement raids unchanged.
// - Daily bad-news horde unchanged.
// - HiveTumor elite escort unchanged.
// - RETALIATION_TARGETS unchanged.

// Rhino does not reliably retain block-local function declarations after this
// script replaces an event helper. Keep the text converter on global scope so
// both a fresh startup and a server-script reload can resolve it.
global.udsdSporePlainText_20260831_V2 = function(component) {
    try {
        if (component && typeof component.getString === 'function') return String(component.getString());
    } catch (e) {}
    try {
        if (component && component.string !== undefined) return String(component.string);
    } catch (e2) {}
    try { return String(component); } catch (e3) { return ''; }
};

if (!global.udsdSporeGuaranteePatchInstalled_20260831_V2) {
    global.udsdSporeGuaranteePatchInstalled_20260831_V2 = true;

    // ======================================================================
    // A. 10-minute villager settlement raid
    // ======================================================================
    // The Normal branch now creates the Reaper directly in
    // ambientPeriodicVillagerRaidMobList(). The old cross-script wrapper and
    // spawn-time Vanguard replacement are intentionally retired.
    global.udsdVillagerRaidMobListDirectPatchActive_20260831_V2 = true;

    // ======================================================================
    // B. Village-trade raid: REPLACE old 3-line alert header/coordinate with one XYZ alert.
    //    Existing gray difficulty/detail line is retained.
    // ======================================================================
    if (!global.udsdTradeRaidAlertPending_20260831_V2) global.udsdTradeRaidAlertPending_20260831_V2 = {};

    try {
        if (typeof notifyVillagerTradeRaidChat === 'function') {
            global.udsdOriginalNotifyVillagerTradeRaidChat_20260831_V2 = notifyVillagerTradeRaidChat;
            notifyVillagerTradeRaidChat = function(server, playerName, message) {
                var plain = global.udsdSporePlainText_20260831_V2(message);
                var key = String(playerName || '?');
                var pending = global.udsdTradeRaidAlertPending_20260831_V2[key];

                // Suppress the old generic successful-raid header and wait for its coordinate line.
                if (plain.indexOf('频繁的村民交易暴露了聚落位置') >= 0 && plain.indexOf('真菌正在包围交易区') >= 0) {
                    global.udsdTradeRaidAlertPending_20260831_V2[key] = {
                        detail: null,
                        tick: server ? Number(server.tickCount || 0) : -1
                    };
                    return;
                }

                // Retain, but temporarily buffer, the existing Normal / Expert / Master detail line.
                if (pending && (
                    plain.indexOf('联合基地防线已拦截大部分菌群') >= 0 ||
                    plain.indexOf('本次袭击生成') >= 0
                )) {
                    pending.detail = message;
                    global.udsdTradeRaidAlertPending_20260831_V2[key] = pending;
                    return;
                }

                // Current source always follows with: 敌军落点: X:..., Y:..., Z:...
                if (pending && plain.indexOf('敌军落点') >= 0) {
                    var m = plain.match(/X\s*:\s*(-?\d+)[\s,，]*Y\s*:\s*(-?\d+)[\s,，]*Z\s*:\s*(-?\d+)/i);
                    if (m) {
                        global.udsdOriginalNotifyVillagerTradeRaidChat_20260831_V2(
                            server,
                            playerName,
                            Text.darkRed(`⚠ [敌袭警报] 交易活动暴露了聚落位置，真菌单位已经在X:${m[1]} Y:${m[2]} Z:${m[3]}附近出现！`)
                        );
                        if (pending.detail) {
                            global.udsdOriginalNotifyVillagerTradeRaidChat_20260831_V2(server, playerName, pending.detail);
                        }
                        delete global.udsdTradeRaidAlertPending_20260831_V2[key];
                        return;
                    }
                }

                // Interception messages and unrelated uses pass through unchanged.
                return global.udsdOriginalNotifyVillagerTradeRaidChat_20260831_V2(server, playerName, message);
            };
            console.info('[UDSD][SporeGuaranteeV2] Village-trade raid XYZ alert replacement active.');
        } else {
            console.warn('[UDSD][SporeGuaranteeV2] notifyVillagerTradeRaidChat not visible; village-trade text replacement unavailable.');
        }
    } catch (e) {
        console.warn(`[UDSD][SporeGuaranteeV2] Village-trade alert wrapper unavailable: ${e}`);
    }

    // ======================================================================
    // C. Ambient independent attacks: high-altitude squad + Mound proliferation.
    //    Replace their event callback so old/no-coordinate text cannot double with the new XYZ alert.
    // ======================================================================
    global.udsdSporeAuditPlayer_20260831_V2 = function(player, action, eventName, result, reason, extra) {
        try {
            if (global.udsdSpecialEventAudit) {
                global.udsdSpecialEventAudit(player, action, eventName, result, reason, extra);
            } else {
                console.info(`[UDSD-SpecialEvent] who=${player && player.username ? player.username : '<system>'} | action=${action} | event=${eventName} | result=${result} | reason=${reason}${extra ? ' | ' + extra : ''}`);
            }
        } catch (e) {}
    };


    global.udsdAmbientGetCooldownRemainingRef_20260831_V2 = udsdAmbientGetCooldownRemaining;
    global.udsdAmbientSetCooldownRef_20260831_V2 = udsdAmbientSetCooldown;
    global.udsdRunAmbientIndependentAttack_20260831_V2 = function(server, player, eventName, disableDedupe, actionDesc) {
        var pData = player.persistentData;
        var legacyField = 'cd_' + eventName;
        var remaining = global.udsdAmbientGetCooldownRemainingRef_20260831_V2(
            server, player, eventName, legacyField, 14400
        );

        var mode = global.udsdAmbientEventCommandMode ? global.udsdAmbientEventCommandMode() : null;
        if (mode !== 'force' && remaining > 0) {
            global.udsdSporeAuditPlayer_20260831_V2(player, actionDesc || '特殊事件条件检查', eventName, 'NOT_TRIGGERED', `独立冷却中，剩余 ${remaining} tick`);
            return false;
        }

        var randomCooldown = Math.floor(Math.random() * 4801) + 9600;
        if (mode !== 'force' && !disableDedupe && global.udsdAmbientLastEventMatches(server, player, eventName)) {
            console.info(`[AmbientEvent] 去重拦截: 玩家 ${player.username} 连续触发 [${eventName}]`);
            global.udsdSporeAuditPlayer_20260831_V2(player, actionDesc || '特殊事件条件检查', eventName, 'NOT_TRIGGERED', '与上一次环境事件相同，被事件去重机制拦截');
            if (!mode) pData.lastAmbientEvent = '';
            global.udsdAmbientSetCooldownRef_20260831_V2(server, player, eventName, randomCooldown, legacyField);
            return false;
        }

        global.udsdAmbientSetCooldownRef_20260831_V2(
            server, player, eventName, randomCooldown, legacyField
        );
        if (!mode && !disableDedupe) global.udsdAmbientSetLastEvent(server, player, eventName);

        var level = player.getLevel ? player.getLevel() : player.level;
        var diff = String(pData.difficultyLevel || 'normal').toLowerCase();

        // --------------------------------------------------
        // High-altitude squad: same size/types/range as source, one coordinate alert on actual spawn.
        // --------------------------------------------------
        if (eventName === 'high_altitude_squad') {
            var pY = Number(player.getY());
            var totalCount = diff === 'master' ? 24 : (diff === 'expert' ? 18 : 6);
            var spawned = 0;
            var first = null;

            for (var i = 0; i < totalCount; i++) {
                try {
                    var mobType = Math.random() < 0.5 ? 'spore:busser' : 'spore:gargoyle';
                    var mob = level.createEntity(mobType);
                    if (!mob) continue;
                    var sx = Number(player.getX()) + (Math.random() - 0.5) * 32;
                    var sy = pY + 10 + Math.random() * 15;
                    var sz = Number(player.getZ()) + (Math.random() - 0.5) * 32;
                    if (!isFinite(sx) || !isFinite(sy) || !isFinite(sz)) continue;
                    mob.setPosition(sx, sy, sz);
                    mob.spawn();
                    spawned++;
                    if (!first) first = { x: sx, y: sy, z: sz };
                } catch (e) {
                    try { console.error(`[UDSD][SporeGuaranteeV2] high_altitude_squad spawn failure: ${e}`); } catch (e2) {}
                }
            }

            var groberProjectiles = 0;
            if (spawned > 0 && global.udsdSpawnGroberProjectiles) {
                groberProjectiles = global.udsdSpawnGroberProjectiles(
                    level, Number(player.getX()), pY + 25, Number(player.getZ()), 16, 'high_altitude_squad'
                );
                spawned += groberProjectiles;
            }

            if (spawned > 0 && first) {
                global.udsdAmbientRecordTrigger(player, eventName, first.x, first.y, first.z);
                player.tell(Text.darkRed(`[敌袭警报] 检测到X:${Math.floor(first.x)} Y:${Math.floor(first.y)} Z:${Math.floor(first.z)}存在高空真菌小队，请注意周边空域！`));
                global.udsdSporeAuditPlayer_20260831_V2(
                    player,
                    actionDesc || '施工/拆方块/使用烟花',
                    eventName,
                    'TRIGGERED',
                    `成功生成 ${spawned} 个高空真菌单位（含 ${groberProjectiles} 个金刚兽炮弹）`,
                    `base_planned=${totalCount}; first_spawn=(${Math.floor(first.x)},${Math.floor(first.y)},${Math.floor(first.z)}); difficulty=${diff}`
                );
            } else {
                global.udsdSporeAuditPlayer_20260831_V2(
                    player,
                    actionDesc || '施工/拆方块/使用烟花',
                    eventName,
                    'FAILED',
                    `事件判定通过但实体生成数=0`,
                    `planned=${totalCount}; difficulty=${diff}`
                );
            }
            return true;
        }

        // --------------------------------------------------
        // Mound proliferation: same nearby-Mound rules and counts as source.
        // Warn only when at least one Verva is actually created; XYZ is the first productive Mound.
        // --------------------------------------------------
        if (eventName === 'mound_verva_timer') {
            var box = player.getBoundingBox().inflate(32, 120, 32);
            var mounds = mode === 'force' ? [player] : level.getEntitiesWithin(box).filter(e => e.type.toString() === 'spore:mound' && Math.abs(e.getY()) > 62);
            var maxMounds = diff === 'master' ? 5 : (diff === 'expert' ? 3 : 2);
            var minV = diff === 'master' ? 2 : (diff === 'expert' ? 1 : 0);
            var maxV = diff === 'master' ? 8 : (diff === 'expert' ? 3 : 2);
            var totalVerva = 0;
            var productiveMounds = 0;
            var firstMound = null;

            for (var mi = 0; mi < Math.min(mounds.length, maxMounds); mi++) {
                var mound = mounds[mi];
                var planned = Math.floor(Math.random() * (maxV - minV + 1)) + minV;
                if (mode === 'force') planned = Math.max(1, planned);
                var spawnedHere = 0;

                for (var vi = 0; vi < planned; vi++) {
                    try {
                        var verva = level.createEntity('spore:verva');
                        if (!verva) continue;
                        var vx = Number(mound.getX()) + (Math.random() - 0.5) * 2;
                        var vy = Number(mound.getY());
                        var vz = Number(mound.getZ()) + (Math.random() - 0.5) * 2;
                        if (!isFinite(vx) || !isFinite(vy) || !isFinite(vz)) continue;
                        verva.setPosition(vx, vy, vz);
                        verva.spawn();
                        spawnedHere++;
                        totalVerva++;
                    } catch (e) {
                        try { console.error(`[UDSD][SporeGuaranteeV2] mound_verva_timer spawn failure: ${e}`); } catch (e2) {}
                    }
                }

                if (spawnedHere > 0) {
                    productiveMounds++;
                    if (!firstMound) firstMound = { x: Number(mound.getX()), y: Number(mound.getY()), z: Number(mound.getZ()) };
                    try { level.playSound(null, mound.getX(), mound.getY(), mound.getZ(), 'minecraft:entity.slime.squish', 'hostile', 1.0, 0.8); } catch (e) {}
                }
            }

            if (totalVerva > 0 && firstMound) {
                global.udsdAmbientRecordTrigger(player, eventName, firstMound.x, firstMound.y, firstMound.z);
                player.tell(Text.darkRed(`⚠ [敌袭警报] 位于X:${Math.floor(firstMound.x)} Y:${Math.floor(firstMound.y)} Z:${Math.floor(firstMound.z)}的肉囊发生异常增殖，新检测到高能生物质反应！`));
                global.udsdSporeAuditPlayer_20260831_V2(
                    player,
                    actionDesc || '施工/拆方块/使用烟花',
                    eventName,
                    'TRIGGERED',
                    `成功由 ${productiveMounds} 个肉囊生成 ${totalVerva} 只 Verva`,
                    `first_mound=(${Math.floor(firstMound.x)},${Math.floor(firstMound.y)},${Math.floor(firstMound.z)}); nearby_mounds=${mounds.length}; max_mounds=${maxMounds}; difficulty=${diff}`
                );
            } else {
                // Normal can legitimately roll 0 Verva. The cooldown/event slot is still consumed exactly as source does.
                global.udsdSporeAuditPlayer_20260831_V2(
                    player,
                    actionDesc || '施工/拆方块/使用烟花',
                    eventName,
                    'RESOLVED',
                    '事件判定通过并进入冷却，但本轮实际 Verva 生成数=0',
                    `nearby_mounds=${mounds.length}; max_mounds=${maxMounds}; difficulty=${diff}`
                );
            }
            return true;
        }

        return false;
    };

    try {
        if (typeof attemptTriggerEvent === 'function' && typeof udsdAmbientGetCooldownRemaining === 'function' && typeof udsdAmbientSetCooldown === 'function') {
            global.udsdOriginalAttemptTriggerEvent_20260831_V2 = attemptTriggerEvent;
            attemptTriggerEvent = function(server, player, eventName, actionCallback, disableDedupe, actionDesc) {
        if (eventName === 'high_altitude_squad' || eventName === 'mound_verva_timer') {
            var runner = global.udsdRunAmbientIndependentAttack_20260831_V2;

            if (typeof runner === 'function') {
                return runner(server, player, eventName, disableDedupe, actionDesc);
            }

            // 极端保险：helper 意外丢失时只报一次，然后退回原始事件逻辑。
           // 不允许玩家每放/拆一个方块就刷一个 TypeError。
           if (!global.udsdAmbientRunnerMissingLogged_20260903) {
               global.udsdAmbientRunnerMissingLogged_20260903 = true;
                console.error(
                    '[UDSD][SporeGuaranteeV2] Ambient independent attack helper unexpectedly missing; ' +
                    'falling back to original attemptTriggerEvent.'
                );
            }

            return global.udsdOriginalAttemptTriggerEvent_20260831_V2(
                server,
                player,
                eventName,
                actionCallback,
                disableDedupe,
                actionDesc
            );
        }

        return global.udsdOriginalAttemptTriggerEvent_20260831_V2(
            server,
            player,
            eventName,
            actionCallback,
            disableDedupe,
            actionDesc
        );
    };
            console.info('[UDSD][SporeGuaranteeV2] Ambient high-altitude/mound XYZ alert replacement active.');
        } else {
            console.warn('[UDSD][SporeGuaranteeV2] ambient attemptTriggerEvent helpers not visible; high-altitude/mound text replacement unavailable.');
        }
    } catch (e) {
        console.warn(`[UDSD][SporeGuaranteeV2] Ambient special-event wrapper unavailable: ${e}`);
    }

    // ======================================================================
    // D. Dimensional fungal patrol: same mechanics, replace only the success warning with XYZ.
    // ======================================================================
    try {
        if (typeof udsdTrySpawnDimensionalPatrol === 'function' &&
            typeof udsdPressureDimensionId === 'function' &&
            typeof udsdPressureFiniteNumber === 'function' &&
            typeof udsdIsDimensionalPatrolZone === 'function' &&
            typeof udsdBuildDimensionalPatrol === 'function' &&
            typeof udsdSpawnOneDimensionalPatrolMob === 'function') {

            global.udsdOriginalTrySpawnDimensionalPatrol_20260831_V2 = udsdTrySpawnDimensionalPatrol;
            udsdTrySpawnDimensionalPatrol = function(server, player) {
                if (!player) return false;

                var dim = udsdPressureDimensionId(player);
                var pxRaw = udsdPressureFiniteNumber(player.getX());
                var pyRaw = udsdPressureFiniteNumber(player.getY());
                var pzRaw = udsdPressureFiniteNumber(player.getZ());
                var alive = false, creative = false;
                try { alive = player.isAlive(); } catch (e) {}
                try { creative = player.isCreative(); } catch (e) {}

                var posText = (pxRaw === null || pyRaw === null || pzRaw === null)
                    ? '坐标异常'
                    : `(${Math.floor(pxRaw)}, ${Math.floor(pyRaw)}, ${Math.floor(pzRaw)})`;

                if (!alive) {
                    try { udsdDimPatrolDebug(player, `维度=${dim || '<空>'} 坐标=${posText} -> 跳过：玩家非存活状态`); } catch (e) {}
                    return false;
                }
                if (creative) {
                    try { udsdDimPatrolDebug(player, `维度=${dim || '<空>'} 坐标=${posText} -> 跳过：创造模式`); } catch (e) {}
                    global.udsdSporeAuditPlayer_20260831_V2(player, '动态周期异维度巡逻判定', '异维度真菌巡逻队', 'NOT_TRIGGERED', '创造模式不参与巡逻事件');
                    return false;
                }

                var inZone = udsdIsDimensionalPatrolZone(player);
                var zoneExtra = '';
                if (dim === 'minecraft:the_end' && pxRaw !== null && pzRaw !== null) {
                    var dist = Math.sqrt(pxRaw * pxRaw + pzRaw * pzRaw);
                    zoneExtra = ` 末地中心距离=${dist.toFixed(1)} / 阈值=${UDSD_END_OUTER_ISLAND_RADIUS}`;
                }

                if (!inZone) {
                    try { udsdDimPatrolDebug(player, `维度=${dim || '<空>'} 坐标=${posText}${zoneExtra} -> 区域判定=否，本轮不抽取概率`); } catch (e) {}
                    global.udsdSporeAuditPlayer_20260831_V2(player, '动态周期异维度巡逻判定', '异维度真菌巡逻队', 'NOT_TRIGGERED', `玩家不在下界、末地外岛或沦陷区巡逻区域${zoneExtra}`);
                    return false;
                }

                var roll = Math.random();
                if (roll >= UDSD_DIM_PATROL_CHANCE) {
                    try { udsdDimPatrolDebug(player, `维度=${dim} 坐标=${posText}${zoneExtra} -> 区域=是；随机=${roll.toFixed(4)} >= ${UDSD_DIM_PATROL_CHANCE.toFixed(2)}，本轮未触发`); } catch (e) {}
                    global.udsdSporeAuditPlayer_20260831_V2(player, '动态周期异维度巡逻判定', '异维度真菌巡逻队', 'NOT_TRIGGERED', `40%概率未命中：roll=${roll.toFixed(4)} >= ${UDSD_DIM_PATROL_CHANCE.toFixed(2)}${zoneExtra}`);
                    return false;
                }

                if (pxRaw === null || pyRaw === null || pzRaw === null) {
                    try { udsdDimPatrolDebug(player, '触发后失败：玩家坐标出现 NaN/Infinity'); } catch (e) {}
                    global.udsdSporeAuditPlayer_20260831_V2(player, '动态周期异维度巡逻判定', '异维度真菌巡逻队', 'NOT_TRIGGERED', '40%概率命中，但玩家坐标出现 NaN/Infinity');
                    return false;
                }

                var level = player.getLevel();
                var size = UDSD_DIM_PATROL_MIN + Math.floor(Math.random() * (UDSD_DIM_PATROL_MAX - UDSD_DIM_PATROL_MIN + 1));
                var patrol = udsdBuildDimensionalPatrol(size);
                var spawned = 0, failed = 0, firstSpawn = null;

                for (var i = 0; i < patrol.length; i++) {
                    var mobId = patrol[i];
                    var result = udsdSpawnOneDimensionalPatrolMob(level, pxRaw, pyRaw, pzRaw, mobId);
                    if (result.success) {
                        spawned++;
                        if (!firstSpawn && result.pos) firstSpawn = { x: Number(result.pos.x), y: Number(result.pos.y), z: Number(result.pos.z) };
                        try {
                            var pp = result.pos;
                            udsdDimPatrolDebug(player, `✔ ${mobId} 生成成功 @ (${pp.x.toFixed(1)}, ${pp.y.toFixed(1)}, ${pp.z.toFixed(1)})；${udsdDimPatrolFormatSearchStats(result.search)}`);
                        } catch (e) {}
                    } else {
                        failed++;
                        try { udsdDimPatrolDebug(player, `✘ ${mobId} 生成失败：${result.reason}；${udsdDimPatrolFormatSearchStats(result.search)}`); } catch (e) {}
                    }
                }

                var diff = String(player.persistentData.difficultyLevel || 'normal').toLowerCase();
                var eliteId = null;
                if (diff === 'expert' || diff === 'master') {
                    eliteId = UDSD_DIM_PATROL_ELITES[Math.floor(Math.random() * UDSD_DIM_PATROL_ELITES.length)];
                    var eliteResult = udsdSpawnOneDimensionalPatrolMob(level, pxRaw, pyRaw, pzRaw, eliteId);
                    if (eliteResult.success) {
                        spawned++;
                        if (!firstSpawn && eliteResult.pos) firstSpawn = { x: Number(eliteResult.pos.x), y: Number(eliteResult.pos.y), z: Number(eliteResult.pos.z) };
                        try {
                            var ep = eliteResult.pos;
                            udsdDimPatrolDebug(player, `✔ 额外灾厄 ${eliteId} 生成成功 @ (${ep.x.toFixed(1)}, ${ep.y.toFixed(1)}, ${ep.z.toFixed(1)})；${udsdDimPatrolFormatSearchStats(eliteResult.search)}`);
                        } catch (e) {}
                    } else {
                        failed++;
                        try { udsdDimPatrolDebug(player, `✘ 额外灾厄 ${eliteId} 生成失败：${eliteResult.reason}；${udsdDimPatrolFormatSearchStats(eliteResult.search)}`); } catch (e) {}
                    }
                }

                if (spawned <= 0) {
                    global.udsdSporeAuditPlayer_20260831_V2(player, '动态周期异维度巡逻判定', '异维度真菌巡逻队', 'NOT_TRIGGERED', '40%概率命中，但所有成员均生成失败', `planned=${patrol.length + (eliteId ? 1 : 0)}; failed=${failed}`);
                    return false;
                }

                var spawnExtra = firstSpawn
                    ? `first_spawn=(${Math.floor(firstSpawn.x)},${Math.floor(firstSpawn.y)},${Math.floor(firstSpawn.z)}); spawned=${spawned}; failed=${failed}; difficulty=${diff}`
                    : `spawned=${spawned}; failed=${failed}; difficulty=${diff}`;

                // Player warning is independent from backend audit: once mobs exist, an audit failure
                // must never suppress the promised raid warning.
                try {
                    if (firstSpawn) {
                        player.tell(Text.darkRed(`⚠ [敌袭警报] 当前维度的菌群巡逻单位已锁定你的位置并从X:${Math.floor(firstSpawn.x)} Y:${Math.floor(firstSpawn.y)} Z:${Math.floor(firstSpawn.z)}发起袭击！`));
                    } else {
                        // Should not happen when spawned>0, but do not fabricate coordinates.
                        player.tell(Text.darkRed('⚠ [敌袭警报] 当前维度的菌群巡逻单位已锁定你的位置并发起袭击！'));
                    }
                    player.playSound('minecraft:entity.wither.ambient', 1.0, 0.65);
                } catch (alertError) {
                    try { console.error(`[UDSD][SporeGuaranteeV2] Dimensional patrol player-alert exception: ${alertError}`); } catch (ignoredAlertLog) {}
                }

                try {
                    global.udsdSporeAuditPlayer_20260831_V2(player, '动态周期异维度巡逻判定', '异维度真菌巡逻队', 'TRIGGERED', '40%概率命中并成功生成巡逻队', spawnExtra);
                } catch (auditError) {
                    try { console.error(`[UDSD][SporeGuaranteeV2] Dimensional patrol audit exception: ${auditError}`); } catch (ignoredAuditLog) {}
                }
                return true;
            };
            console.info('[UDSD][SporeGuaranteeV2] Dimensional patrol XYZ alert replacement active.');
        } else {
            console.warn('[UDSD][SporeGuaranteeV2] Dimensional patrol helpers not visible; patrol text replacement unavailable.');
        }
    } catch (e) {
        console.warn(`[UDSD][SporeGuaranteeV2] Dimensional patrol wrapper unavailable: ${e}`);
    }
}

// ======================================================================
// E. Core Drill Riot: EVERY actual Verva wave gets backend TRIGGERED audit only.
//    The source startup warning remains the only player-facing warning for the whole riot.
// ======================================================================
EntityEvents.spawned(event => {
    try {
        var entity = event.entity;
        if (!entity || String(entity.type) !== 'spore:verva') return;
        var server = event.server;
        if (!server || !global.udsdSporePlayerActionContexts_20260831) return;

        var now = Number(server.tickCount || 0);
        var level = event.level || entity.level;
        var dim = level ? String(level.dimension) : '<unknown>';
        var ex = Number(entity.x), ey = Number(entity.y), ez = Number(entity.z);
        var contexts = global.udsdSporePlayerActionContexts_20260831;

        for (var i = contexts.length - 1; i >= 0; i--) {
            var ctx = contexts[i];
            if (!ctx) { contexts.splice(i, 1); continue; }
            if (now > Number(ctx.endTick) + 5) { contexts.splice(i, 1); continue; }
            if (ctx.kind !== 'core_drill_riot_candidate') continue;
            if (now < Number(ctx.startTick) || now > Number(ctx.endTick)) continue;
            if (String(ctx.dim) !== dim) continue;

            var dx = ex - Number(ctx.x), dy = ey - Number(ctx.y), dz = ez - Number(ctx.z);
            var radius = Number(ctx.radius || 10);
            if (!isFinite(dx) || !isFinite(dy) || !isFinite(dz)) continue;
            if (Math.abs(dx) > radius || Math.abs(dy) > radius || Math.abs(dz) > radius) continue;

            if (Number(ctx.waveTick) !== now) {
                ctx.waveTick = now;
                ctx.waveCount = 0;
                ctx.wave = Number(ctx.wave || 0) + 1;
                contexts[i] = ctx;
                (function(contextRef, scheduledTick) {
                    server.scheduleInTicks(2, function() {
                        try {
                            if (!contextRef || Number(contextRef.waveTick) !== Number(scheduledTick)) return;
                            var p = contextRef.player;
                            var count = Number(contextRef.waveCount || 0);
                            if (!p || !p.username || count <= 0) return;
                            if (global.udsdSpecialEventAudit) {
                                global.udsdSpecialEventAudit(
                                    p,
                                    'IE岩芯钻机暴动',
                                    '岩芯钻探真菌暴动',
                                    'TRIGGERED',
                                    `第 ${Number(contextRef.wave || 1)} 波实际生成 ${count} 只 Verva`,
                                    `near_drill=(${Math.floor(Number(contextRef.x))},${Math.floor(Number(contextRef.y))},${Math.floor(Number(contextRef.z))})`
                                );
                            } else {
                                console.info(`[UDSD-SpecialEvent] who=${p.username} | action=IE岩芯钻机暴动 | event=岩芯钻探真菌暴动 | result=TRIGGERED | reason=第 ${Number(contextRef.wave || 1)} 波实际生成 ${count} 只 Verva`);
                            }
                        } catch (e) {
                            try { console.error(`[UDSD][SporeGuaranteeV2] Core Drill wave audit exception: ${e}`); } catch (e2) {}
                        }
                    });
                })(ctx, now);
            }
            ctx.waveCount = Number(ctx.waveCount || 0) + 1;
            contexts[i] = ctx;
            break;
        }
    } catch (e) {}
});

// ======================================================================
// F. Other narrow player-action Spore spawns: backend success audit only.
//    Their source already has an obvious player-facing origin, so this patch never adds warnings.
// ======================================================================
EntityEvents.spawned(event => {
    try {
        var entity = event.entity;
        if (!entity || !String(entity.type).startsWith('spore:')) return;
        var server = event.server;
        if (!server || !global.udsdSporePlayerActionContexts_20260831) return;

        var now = Number(server.tickCount || 0);
        var level = event.level || entity.level;
        var dim = level ? String(level.dimension) : '<unknown>';
        var ex = Number(entity.x), ey = Number(entity.y), ez = Number(entity.z);
        var contexts = global.udsdSporePlayerActionContexts_20260831;

        for (var i = contexts.length - 1; i >= 0; i--) {
            var ctx = contexts[i];
            if (!ctx) { contexts.splice(i, 1); continue; }
            if (ctx.kind === 'core_drill_riot_candidate') continue;
            if (now > Number(ctx.endTick) + 5) { contexts.splice(i, 1); continue; }
            if (now < Number(ctx.startTick) || now > Number(ctx.endTick)) continue;
            if (String(ctx.dim) !== dim) continue;

            var dx = ex - Number(ctx.x), dy = ey - Number(ctx.y), dz = ez - Number(ctx.z);
            var radius = Number(ctx.radius || 28);
            if (!isFinite(dx) || !isFinite(dy) || !isFinite(dz)) continue;
            if (Math.abs(dx) > radius || Math.abs(dy) > radius || Math.abs(dz) > radius) continue;

            ctx.count = Number(ctx.count || 0) + 1;
            contexts[i] = ctx;
            if (!ctx.auditScheduled) {
                ctx.auditScheduled = true;
                contexts[i] = ctx;
                (function(contextRef) {
                    server.scheduleInTicks(2, function() {
                        try {
                            if (!contextRef || contextRef.audited || Number(contextRef.count || 0) <= 0) return;
                            contextRef.audited = true;
                            var p = contextRef.player;
                            if (!p || !p.username) return;

                            if (contextRef.kind === 'st_voucher_ambush') {
                                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
                                    p, '使用防御工业券', '防御工业券真菌截击', 'TRIGGERED',
                                    `成功生成 ${contextRef.count} 个真菌截击单位`,
                                    `origin=(${Math.floor(Number(contextRef.x))},${Math.floor(Number(contextRef.y))},${Math.floor(Number(contextRef.z))})`
                                );
                            } else if (contextRef.kind === 'biological_spore_bait') {
                                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(
                                    p, '使用生物孢子诱饵', '生物孢子诱饵响应', 'TRIGGERED',
                                    `诱饵生效并成功生成 ${contextRef.count} 个真菌单位`,
                                    `origin=(${Math.floor(Number(contextRef.x))},${Math.floor(Number(contextRef.y))},${Math.floor(Number(contextRef.z))})`
                                );
                            }
                        } catch (e) {}
                    });
                })(ctx);
            }
            break;
        }
    } catch (e) {}
});

// ======================================================================
// G. Death splitting: actual child creation -> one backend TRIGGERED line; NO player warning.
// ======================================================================
var UDSD_DEATH_SPLIT_CHILDREN_20260831_V2 = {
    'spore:sieger':       { 'spore:inquisitor':1, 'spore:griefer':1, 'spore:ogre':1, 'spore:grober':1 },
    'spore:stahl':        { 'spore:inquisitor':1, 'spore:griefer':1, 'spore:ogre':1, 'spore:grober':1 },
    'spore:howitzer':     { 'spore:inquisitor':1, 'spore:griefer':1, 'spore:ogre':1, 'spore:grober':1 },
    'spore:hindenburg':   { 'spore:busser':1, 'spore:gargoyle':1 },
    'spore:verfall':      { 'spore:gargoyle':1, 'spore:busser':1, 'spore:scavenger':1 },
    'spore:gazenbreacher':{ 'spore:bloater':1, 'spore:naiad':1, 'spore:inquisitor':1 },
    'spore:kraken':       { 'spore:bloater':1, 'spore:naiad':1, 'spore:inquisitor':1 },
    'spore:leviathan':    { 'spore:bloater':1, 'spore:naiad':1, 'spore:inquisitor':1 },
    'spore:hohlfresser':  { 'spore:jagd':1, 'spore:ogre':1, 'spore:griefer':1 },
    'spore:inquisitor':   { 'spore:knight':1 },
    'spore:wendigo':      { 'spore:stalker':1 },
    'spore:reaper':       { 'spore:slasher':1, 'spore:spitter':1 },
    'spore:howler':       { 'spore:slasher':1, 'spore:spitter':1 },
    'spore:ogre':         { 'spore:brute':1, 'spore:knight':1 },
    'spore:brot':         { 'spore:saugling':1 },
    'spore:grober':       { 'spore:saugling':1 }
};

EntityEvents.spawned(event => {
    try {
        var entity = event.entity;
        if (!entity || !global.udsdDeathSplitContexts_20260831) return;
        var childType = String(entity.type);
        if (!childType.startsWith('spore:')) return;

        var server = event.server;
        var now = Number(server.tickCount || 0);
        var dim = String((event.level || entity.level).dimension);
        var ex = Number(entity.x), ey = Number(entity.y), ez = Number(entity.z);
        var contexts = global.udsdDeathSplitContexts_20260831;
        var best = null, bestIndex = -1, bestDist = 999999;

        for (var i = contexts.length - 1; i >= 0; i--) {
            var ctx = contexts[i];
            if (!ctx) { contexts.splice(i, 1); continue; }
            if (now > Number(ctx.expireTick) + 2) { contexts.splice(i, 1); continue; }
            if (now < Number(ctx.tick) || now > Number(ctx.expireTick)) continue;
            if (String(ctx.dim) !== dim) continue;
            var allowed = UDSD_DEATH_SPLIT_CHILDREN_20260831_V2[String(ctx.parent)];
            if (!allowed || !allowed[childType]) continue;
            var dx = ex - Number(ctx.x), dy = ey - Number(ctx.y), dz = ez - Number(ctx.z);
            var dSq = dx * dx + dy * dy + dz * dz;
            if (!isFinite(dSq) || dSq > 16) continue; // within 4 blocks of the death point
            if (dSq < bestDist) { bestDist = dSq; best = ctx; bestIndex = i; }
        }

        if (!best) return;
        best.count = Number(best.count || 0) + 1;
        if (!best.children) best.children = {};
        best.children[childType] = Number(best.children[childType] || 0) + 1;
        contexts[bestIndex] = best;

        if (!best.auditScheduled) {
            best.auditScheduled = true;
            contexts[bestIndex] = best;
            (function(contextRef) {
                server.scheduleInTicks(2, function() {
                    try {
                        if (!contextRef || Number(contextRef.count || 0) <= 0) return;
                        var parts = [];
                        var keys = Object.keys(contextRef.children || {});
                        for (var k = 0; k < keys.length; k++) parts.push(`${keys[k]}x${Number(contextRef.children[keys[k]] || 0)}`);
                        var reason = `死亡裂解实际生成 ${Number(contextRef.count || 0)} 个子代：${parts.join(', ')}`;
                        var extra = `parent=${contextRef.parent}; death_pos=(${Math.floor(Number(contextRef.x))},${Math.floor(Number(contextRef.y))},${Math.floor(Number(contextRef.z))}); dim=${contextRef.dim}`;
                        if (global.udsdSpecialEventAuditSystem) {
                            global.udsdSpecialEventAuditSystem(server, '真菌实体死亡触发裂解', '真菌死亡分裂', 'TRIGGERED', reason, extra);
                        } else {
                            console.info(`[UDSD-SpecialEvent] who=<system> | action=真菌实体死亡触发裂解 | event=真菌死亡分裂 | result=TRIGGERED | reason=${reason} | ${extra}`);
                        }
                    } catch (e) {
                        try { console.error(`[UDSD][SporeGuaranteeV2] Death split audit exception: ${e}`); } catch (e2) {}
                    }
                });
            })(best);
        }
    } catch (e) {}
});

// ======================================================================
// H. Autonomous area-spore-absorber overload backlash: backend-only.
//    No triggering player is stored, so never guess the nearest player.
// ======================================================================
EntityEvents.spawned(event => {
    try {
        var entity = event.entity;
        if (!entity || String(entity.type) !== 'spore:mound') return;
        if (!global.UDSD_ENV_SCANNER || !global.UDSD_ENV_SCANNER.tasks) return;

        var ex = Number(entity.x), ey = Number(entity.y), ez = Number(entity.z);
        var tasks = global.UDSD_ENV_SCANNER.tasks;
        var keys = Object.keys(tasks);
        for (var i = 0; i < keys.length; i++) {
            var task = tasks[keys[i]];
            if (!task || String(task.type) !== 'absorber') continue;
            if (String(task.dim) !== String(event.level.dimension)) continue;
            if (Number(task.cleared || 0) <= 32) continue;

            if (Math.abs(ex - (Number(task.x) + 0.5)) <= 1.25 &&
                Math.abs(ey - (Number(task.y) + 1.0)) <= 1.25 &&
                Math.abs(ez - (Number(task.z) + 0.5)) <= 1.25) {
                if (global.udsdSpecialEventAuditSystem) {
                    global.udsdSpecialEventAuditSystem(
                        event.server,
                        '区域孢子吸纳器完成高负载净化任务',
                        '区域孢子吸纳器过载反噬',
                        'TRIGGERED',
                        '净化量超过32，成功生成1个反噬肉囊',
                        `spawn=(${Math.floor(ex)},${Math.floor(ey)},${Math.floor(ez)}); cleared=${Number(task.cleared || 0)}`
                    );
                }
                break;
            }
        }
    } catch (e) {}
});
