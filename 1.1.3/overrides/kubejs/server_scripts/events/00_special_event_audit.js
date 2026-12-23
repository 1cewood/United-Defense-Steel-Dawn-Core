// UDSD special-event audit logger (production version).
// 2026-08-31 V2 guarantee patch:
// 1) TRIGGERED success records are hard-guaranteed and NEVER throttled/merged.
// 2) Expected NOT_TRIGGERED branches are not written to the production log.
// 3) Audit is BACKEND-ONLY. Player alerts are handled explicitly by the event source/guarantee patch.
// 4) No global natural/structure Spore spawn warning is performed here.

// Hostile fungal air-deployment events may append 1~3 Grobers as true
// biological projectiles.  Keep this helper global so every event path,
// including late compatibility wrappers, uses the same implementation.
// Deliberately do not grant slow_falling: Grobers need their normal impact
// speed so their native block-smashing landing behaviour can trigger.
global.udsdSpawnGroberProjectiles = function(level, centerX, spawnY, centerZ, spreadRadius, sourceTag) {
    if (!level) return 0;

    var x = Number(centerX);
    var y = Number(spawnY);
    var z = Number(centerZ);
    var spread = Math.max(0, Number(spreadRadius) || 0);
    if (!isFinite(x) || !isFinite(y) || !isFinite(z)) return 0;

    try {
        var minY = Number(level.getMinBuildHeight());
        var maxY = Number(level.getMaxBuildHeight());
        if (isFinite(minY) && isFinite(maxY)) {
            y = Math.max(minY + 2, Math.min(maxY - 3, y));
        }
    } catch (heightError) {}

    var planned = Math.floor(Math.random() * 3) + 1;
    var spawned = 0;
    for (var i = 0; i < planned; i++) {
        try {
            var grober = level.createEntity('spore:grober');
            if (!grober) continue;

            var gx = x + (Math.random() - 0.5) * spread * 2;
            var gz = z + (Math.random() - 0.5) * spread * 2;
            if (!isFinite(gx) || !isFinite(gz)) continue;

            grober.setPosition(gx, y, gz);
            grober.persistentData.udsdFungalBioprojectile = true;
            if (sourceTag) grober.persistentData.udsdBioprojectileSource = String(sourceTag);
            grober.spawn();
            spawned++;
        } catch (spawnError) {
            try {
                console.error(`[UDSD][Bioprojectile] Grober spawn failed: source=${sourceTag || 'unknown'}, error=${spawnError}`);
            } catch (ignoredLogError) {}
        }
    }
    return spawned;
};

// Rhino note: helpers live on global scope. Avoid block-local function declarations in this pack.
global.udsdSpecialEventAuditSafeText = function(v) {
    try {
        return String(v === undefined || v === null ? '' : v).replace(/[\r\n|]+/g, ' ');
    } catch (e) {
        return '<unprintable>';
    }
};

global.udsdSpecialEventAuditReasonKey = function(v) {
    try {
        var s = global.udsdSpecialEventAuditSafeText(v).toLowerCase();
        s = s.replace(/-?\d+(?:\.\d+)?/g, '#');
        s = s.replace(/\s+/g, ' ').trim();
        if (s.length > 180) s = s.substring(0, 180);
        return s;
    } catch (e) {
        return '<reason>';
    }
};

if (!global.udsdSpecialEventAuditThrottleState) {
    global.udsdSpecialEventAuditThrottleState = {};
}
if (!global.udsdNormalVillageRaidPendingContexts) {
    global.udsdNormalVillageRaidPendingContexts = {};
}

global.udsdSpecialEventAuditNormalizeEventName = function(eventName) {
    var labels = {
        village_reinforcement: '村民聚落繁荣',
        high_low_contamination: '高低空急性污染',
        high_altitude_squad: '高空小队突袭',
        mound_verva_timer: '肉囊周期增殖',
        fungal_rooting_cloud: '真菌扎根气化',
        dropped_item_penalty: '掉落物堆积惩罚',
        fungal_overpopulation: '真菌生物过度增殖复仇',
        spore_cloud_burst: '真菌孢子囊破裂'
    };
    var raw = global.udsdSpecialEventAuditSafeText(eventName);
    return labels[raw] || raw;
};

global.udsdSpecialEventAuditPlayerKey = function(player) {
    try {
        if (player && player.uuid !== undefined && player.uuid !== null) return String(player.uuid);
    } catch (e) {}
    try {
        if (player && player.getUUID) return String(player.getUUID());
    } catch (e2) {}
    try {
        if (player && player.username) return String(player.username);
    } catch (e3) {}
    return '<system>';
};

global.udsdSpecialEventAuditShouldLog = function(who, eventName, result, reason, tick) {
    try {
        var resultText = String(result === undefined || result === null ? '' : result).toUpperCase();

        // HARD GUARANTEE: every successful event is written immediately and independently.
        // It never shares throttle state and never receives suppressed_same_reason.
        if (resultText === 'TRIGGERED') {
            return { log: true, suppressed: 0, forcedSuccess: true };
        }

        // Existing policy: INTERCEPTED / FAILED / PENDING / RESOLVED etc. always log.
        if (resultText !== 'NOT_TRIGGERED') {
            return { log: true, suppressed: 0, forcedSuccess: false };
        }

        // NOT_TRIGGERED covers normal control-flow outcomes: wrong dimension/area,
        // cooldown or debounce, probability miss, and unmet population conditions.
        // These accounted for most of the production log (especially the per-player
        // minute patrol check), so keep them silent. Actual failures must use FAILED.
        return { log: false, suppressed: 0, forcedSuccess: false };
    } catch (e) {
        return { log: true, suppressed: 0, forcedSuccess: false };
    }
};

// Track only the narrow Normal 10-minute village raid window for the compatibility fallback patch.
// This is NOT a general Spore spawn listener/context.
global.udsdSpecialEventAuditTrackNormalVillageRaid = function(player, eventName, result, extra, tick) {
    try {
        if (!player || !player.username) return;
        if (eventName !== '村民聚落周期袭击') return;

        var pKey = global.udsdSpecialEventAuditPlayerKey(player);
        var resultText = String(result || '').toUpperCase();
        var extraText = global.udsdSpecialEventAuditSafeText(extra).toLowerCase();

        if (resultText === 'PENDING' && extraText.indexOf('difficulty=normal') >= 0) {
            global.udsdNormalVillageRaidPendingContexts[pKey] = {
                player: player,
                username: String(player.username),
                tick: Number(tick),
                dim: String(player.getLevel().dimension),
                x: Number(player.getX()),
                z: Number(player.getZ()),
                replaced: false
            };
            return;
        }

        if (resultText === 'TRIGGERED' || resultText === 'NOT_TRIGGERED' || resultText === 'FAILED' || resultText === 'RESOLVED') {
            var server = player.server;
            if (server && server.scheduleInTicks) {
                server.scheduleInTicks(3, function() {
                    try { delete global.udsdNormalVillageRaidPendingContexts[pKey]; } catch (e) {}
                });
            } else {
                delete global.udsdNormalVillageRaidPendingContexts[pKey];
            }
        }
    } catch (e) {}
};

global.udsdSpecialEventAudit = function(player, action, eventName, result, reason, extra) {
    try {
        var who = player && player.username ? String(player.username) : '<system>';
        eventName = global.udsdSpecialEventAuditNormalizeEventName(eventName);

        var dim = '<unknown>';
        var pos = '<unknown>';
        var tick = -1;
        try {
            if (player && player.getLevel) dim = String(player.getLevel().dimension);
        } catch (ignoredDim) {}
        try {
            if (player) {
                var x = Number(player.getX());
                var y = Number(player.getY());
                var z = Number(player.getZ());
                if (isFinite(x) && isFinite(y) && isFinite(z)) pos = `(${Math.floor(x)},${Math.floor(y)},${Math.floor(z)})`;
            }
        } catch (ignoredPos) {}
        try {
            if (player && player.server) tick = Number(player.server.tickCount);
        } catch (ignoredTick) {}

        global.udsdSpecialEventAuditTrackNormalVillageRaid(player, eventName, result, extra, tick);

        var decision = global.udsdSpecialEventAuditShouldLog(who, eventName, result, reason, tick);
        if (!decision.log) return;

        var suppressedSuffix = decision.suppressed > 0 ? ` | suppressed_same_reason=${decision.suppressed}` : '';
        console.info(`[UDSD-SpecialEvent] who=${global.udsdSpecialEventAuditSafeText(who)} | action=${global.udsdSpecialEventAuditSafeText(action)} | event=${global.udsdSpecialEventAuditSafeText(eventName)} | result=${global.udsdSpecialEventAuditSafeText(result)} | reason=${global.udsdSpecialEventAuditSafeText(reason)} | dim=${global.udsdSpecialEventAuditSafeText(dim)} | pos=${global.udsdSpecialEventAuditSafeText(pos)} | tick=${global.udsdSpecialEventAuditSafeText(tick)}${extra ? ' | ' + global.udsdSpecialEventAuditSafeText(extra) : ''}${suppressedSuffix}`);
    } catch (e) {
        console.error(`[UDSD-SpecialEvent] audit logger failure: ${String(e)}`);
    }
};

global.udsdSpecialEventAuditSystem = function(server, action, eventName, result, reason, extra) {
    try {
        eventName = global.udsdSpecialEventAuditNormalizeEventName(eventName);
        var tick = server ? Number(server.tickCount) : -1;
        var decision = global.udsdSpecialEventAuditShouldLog('<system>', eventName, result, reason, tick);
        if (!decision.log) return;

        var suppressedSuffix = decision.suppressed > 0 ? ` | suppressed_same_reason=${decision.suppressed}` : '';
        console.info(`[UDSD-SpecialEvent] who=<system> | action=${global.udsdSpecialEventAuditSafeText(action)} | event=${global.udsdSpecialEventAuditSafeText(eventName)} | result=${global.udsdSpecialEventAuditSafeText(result)} | reason=${global.udsdSpecialEventAuditSafeText(reason)} | tick=${global.udsdSpecialEventAuditSafeText(tick)}${extra ? ' | ' + global.udsdSpecialEventAuditSafeText(extra) : ''}${suppressedSuffix}`);
    } catch (e) {
        console.error(`[UDSD-SpecialEvent] system audit logger failure: ${String(e)}`);
    }
};
