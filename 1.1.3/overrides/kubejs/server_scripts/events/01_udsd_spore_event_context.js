// priority: 1000
// UDSD Spore event pre-context tracker.
// Registers BEFORE ordinary event scripts so later spawned callbacks can be attributed to
// a specific KJS action without turning natural/structure Spore spawning into player alerts.

if (!global.udsdSporePreContextInstalled_20260831_V2) {
    global.udsdSporePreContextInstalled_20260831_V2 = true;
    if (!global.udsdSporePlayerActionContexts_20260831) global.udsdSporePlayerActionContexts_20260831 = [];
    if (!global.udsdDeathSplitContexts_20260831) global.udsdDeathSplitContexts_20260831 = [];

    function udsdPreCtxPlayerKey(player) {
        try { if (player.uuid !== undefined && player.uuid !== null) return String(player.uuid); } catch (e) {}
        try { return String(player.username); } catch (e2) {}
        return '?';
    }

    function udsdPreCtxPush(player, kind, startTick, endTick, radius, x, y, z) {
        if (!player || !player.server) return;
        var level = player.getLevel ? player.getLevel() : player.level;
        global.udsdSporePlayerActionContexts_20260831.push({
            player: player,
            playerKey: udsdPreCtxPlayerKey(player),
            username: String(player.username || '?'),
            kind: String(kind),
            dim: level ? String(level.dimension) : '<unknown>',
            x: Number(x), y: Number(y), z: Number(z),
            startTick: Number(startTick),
            endTick: Number(endTick),
            radius: Number(radius),
            count: 0,
            auditScheduled: false,
            audited: false
        });
    }

    ItemEvents.rightClicked(event => {
        try {
            var player = event.player;
            var itemId = String(event.item.id);
            var now = Number(event.server.tickCount || 0);

            // S Turrets defense-industry voucher ambush is evaluated immediately in STurrets_event.js.
            if (itemId === 'kubejs:st_defense_industry_voucher') {
                udsdPreCtxPush(player, 'st_voucher_ambush', now, now + 4, 28, player.x, player.y, player.z);
            }

            // Biological spore bait resolves after 240 ticks. If that source version creates new Spore mobs,
            // correlate only the narrow activation window around the original bait point.
            if (itemId === 'kubejs:biological_spore_bait') {
                udsdPreCtxPush(player, 'biological_spore_bait', now + 230, now + 280, 28, player.x, player.y, player.z);
            }
        } catch (e) {}
    });

    // IE sample drill: source code performs the real process>0 / one-roll-per-cycle check one tick later.
    // This context is ONLY used to write per-wave backend audit lines. It never creates player warnings.
    BlockEvents.rightClicked('immersiveengineering:sample_drill', event => {
        try {
            var player = event.player;
            if (!player || !player.isAlive()) return;
            var now = Number(event.server.tickCount || 0);
            udsdPreCtxPush(
                player,
                'core_drill_riot_candidate',
                now + 1,
                now + 1200,
                10,
                Number(event.block.x) + 0.5,
                Number(event.block.y) + 1.0,
                Number(event.block.z) + 0.5
            );
        } catch (e) {}
    });

    // Giant/evolved Spore death splitting is visually attributable to the dying mob, so it receives
    // backend audit only. We create the context BEFORE spore_entity_logic_enhancement.js executes
    // its immediate child spawns, allowing the low-priority spawned listener to count actual children.
    var deathSplitParents = {
        'spore:sieger': true,
        'spore:stahl': true,
        'spore:howitzer': true,
        'spore:hindenburg': true,
        'spore:verfall': true,
        'spore:gazenbreacher': true,
        'spore:kraken': true,
        'spore:leviathan': true,
        'spore:hohlfresser': true,
        'spore:inquisitor': true,
        'spore:wendigo': true,
        'spore:reaper': true,
        'spore:howler': true,
        'spore:ogre': true,
        'spore:brot': true,
        'spore:grober': true
    };

    EntityEvents.death(event => {
        try {
            var entity = event.entity;
            if (!entity) return;
            var type = String(entity.type);
            if (!deathSplitParents[type]) return;
            if (global.udsdSporeReactiveBlockedByFrostbite(entity)) return;
            var server = event.server;
            if (!server) return;
            var now = Number(server.tickCount || 0);
            global.udsdDeathSplitContexts_20260831.push({
                parent: type,
                dim: String(event.level.dimension),
                x: Number(entity.x), y: Number(entity.y), z: Number(entity.z),
                tick: now,
                expireTick: now + 2,
                children: {},
                count: 0,
                auditScheduled: false
            });
        } catch (e) {}
    });
}
