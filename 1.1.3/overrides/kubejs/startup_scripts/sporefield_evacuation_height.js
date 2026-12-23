// The mod checks only X/Z inside its Java tick handlers. Keep its item, state and
// travel code, and replace the three tick subscribers as a group after Forge registers them.
const UDSD_EVAC_HEIGHT_MIN = 56
const UDSD_EVAC_HEIGHT_MAX = 128
const UDSD_EVAC_HEIGHT_DIM = 'udsd_sporefield:udsd_sporefield'
const UDSD_EVAC_HEIGHT_PACKAGE = 'com.icewood.udsd.sporefield.'
const UDSD_EVAC_HEIGHT_TICK = 'net.minecraftforge.event.TickEvent$ServerTickEvent'
const UDSD_EVAC_HEIGHT_ONSITE_BORN = 'udsdOnSiteEvacBorn'
const UDSD_EVAC_HEIGHT_ONSITE_X = 'udsdOnSiteEvacX'
const UDSD_EVAC_HEIGHT_ONSITE_Z = 'udsdOnSiteEvacZ'
const UDSD_EVAC_HEIGHT_IDS = [
    'udsd_sporefield:personal_expedition_evacuation_voucher',
    'udsd_sporefield:team_expedition_evacuation_voucher',
    'udsd_sporefield:onsite_expedition_evacuation_voucher'
]

const UdsdEvacHeightForge = Java.loadClass('net.minecraftforge.common.MinecraftForge')
const UdsdEvacHeightRules = Java.loadClass(UDSD_EVAC_HEIGHT_PACKAGE + 'ExpeditionRules')
const UdsdEvacHeightText = Java.loadClass('net.minecraft.network.chat.Component')
const UdsdEvacHeightArrayList = Java.loadClass('java.util.ArrayList')
let udsdEvacHeightHooks = null
let udsdEvacRetries = {}
let udsdEvacLastError = 0

function udsdEvacHeightClass(name) {
    return Java.loadClass(name).__javaObject__
}

function udsdEvacHeightMethod(type, names, arity) {
    var methods = type.getDeclaredMethods()
    for (var i = 0; i < methods.length; i++) {
        var method = methods[i]
        if (names.indexOf(String(method.getName())) === -1 || method.getParameterCount() !== arity) continue
        method.setAccessible(true)
        return method
    }
    throw new Error('缺少方法 ' + type.getName() + '.' + names.join('/'))
}

function udsdEvacHeightField(type, name) {
    var field = type.getDeclaredField(name)
    field.setAccessible(true)
    return field
}

const udsdEvacHeightGameTime = udsdEvacHeightMethod(
    udsdEvacHeightClass('net.minecraft.world.level.Level'), ['getGameTime', 'm_46467_'], 0)
global.udsdSporefieldGameTime = level => Number(udsdEvacHeightGameTime.invoke(level, []))

function udsdEvacHeightEligible(player, x, z) {
    if (!player.isAlive() || String(player.level.dimension) !== UDSD_EVAC_HEIGHT_DIM) return false
    var y = player.getY()
    return y >= UDSD_EVAC_HEIGHT_MIN && y <= UDSD_EVAC_HEIGHT_MAX &&
        Math.floor(player.getX() / 16) === Math.floor(x / 16) &&
        Math.floor(player.getZ() / 16) === Math.floor(z / 16)
}

function udsdEvacHeightTell(player, message) {
    player.sendSystemMessage(UdsdEvacHeightText.literal(message))
}

function udsdEvacHeightTeamWave(hooks, server, session, anchor, memberCount, occupiedCount) {
    var level = server.getLevel(UDSD_EVAC_HEIGHT_DIM)
    if (level == null) return
    var random = level.getRandom()
    var evolved = hooks.evolved
    for (var i = 0; i < memberCount * 2; i++) {
        hooks.waveMob.invoke(null, [level, anchor, session, evolved.get(random.nextInt(evolved.size()))])
    }
    if (random.nextBoolean()) {
        var hyper = hooks.hyper
        hooks.waveMob.invoke(null, [level, anchor, session, hyper.get(random.nextInt(hyper.size()))])
    }
    if (occupiedCount > 1 && random.nextFloat() < 0.1) {
        var calamity = hooks.calamity
        hooks.waveMob.invoke(null, [level, anchor, session, calamity.get(random.nextInt(calamity.size()))])
    }
}

function udsdEvacHeightOnsite(player, born, x, z) {
    var data = player.getPersistentData()
    return data.contains(UDSD_EVAC_HEIGHT_ONSITE_BORN, 99) &&
        Number(data.getLong(UDSD_EVAC_HEIGHT_ONSITE_BORN)) === born &&
        data.getInt(UDSD_EVAC_HEIGHT_ONSITE_X) === x && data.getInt(UDSD_EVAC_HEIGHT_ONSITE_Z) === z
}

// 沿用 Mod 的校验和 move（解除骑乘、缓降、跨维度），到达后才发成功提示。
// 原 returnHome 在 Forge 取消旅行时也会报告成功。
function udsdEvacDestination(hooks, server, player) {
    var data = player.getPersistentData()
    var routes = [['hasAirdropCoordinate', 'airdrop', '个人空投坐标'], ['hasSettlement', 'settlement', '个人定居点']]
    for (var i = 0; i < routes.length; i++) {
        var route = routes[i]
        var key = route[1]
        if (String(hooks.validDestination.invoke(null, [server, data, route[0], key])) !== 'true') continue
        return {
            level: hooks.destinationLevel.invoke(null, [server, data, key]),
            x: Math.floor(data.getDouble(key + 'X')) + 0.5,
            y: data.getDouble(key + 'Y') + 128,
            z: Math.floor(data.getDouble(key + 'Z')) + 0.5,
            name: route[2]
        }
    }
    var level = server.overworld()
    var spawn = level.getSharedSpawnPos()
    return { level: level, x: spawn.getX() + 0.5, y: spawn.getY() + 128, z: spawn.getZ() + 0.5, name: '世界出生点' }
}

function udsdEvacArrived(player, dest) {
    return String(player.level.dimension) === String(dest.level.dimension) &&
        Math.abs(player.getX() - dest.x) < 0.1 && Math.abs(player.getY() - dest.y) < 0.1 &&
        Math.abs(player.getZ() - dest.z) < 0.1
}

function udsdEvacReturnPending(hooks, server, playerList, pending, state, now) {
    var returning = pending.iterator()
    while (returning.hasNext()) {
        var id = returning.next()
        var key = String(id)
        var retry = udsdEvacRetries[key]
        if (retry && (retry.count >= 3 || now < retry.next)) continue
        var player = null
        var dest = null
        var source = '未知'
        try {
            player = playerList.getPlayer(id)
            if (player == null || !player.isAlive()) continue
            source = String(player.level.dimension)
            dest = udsdEvacDestination(hooks, server, player)
            if (!udsdEvacArrived(player, dest)) {
                try {
                    hooks.move.invoke(null, [player, dest.level, dest.x, dest.y, dest.z])
                } catch (moveError) {
                    // 后置监听可能在传送完成后抛错。此时立即确认，避免缓降后再次投送。
                    if (!udsdEvacArrived(player, dest)) throw moveError
                    console.warn('[沦陷区撤离] 已到达但传送回调异常 uuid=' + key + ' ' + moveError)
                }
            }
            if (!udsdEvacArrived(player, dest)) throw new Error('未到达指定维度或坐标')
            hooks.dirty.invoke(state, [])
            returning.remove()
            delete udsdEvacRetries[key]
        } catch (error) {
            var count = retry ? retry.count + 1 : 1
            udsdEvacRetries[key] = { count: count, next: now + 100 }
            var cause = error
            try {
                cause = error.javaException || error
                for (var j = 0; j < 6 && cause.getCause && cause.getCause(); j++) cause = cause.getCause()
            } catch (ignored) {}
            console.error('[沦陷区撤离] 返程失败 ' + count + '/3 uuid=' + key + ' from=' + source +
                ' to=' + (dest ? String(dest.level.dimension) + ' ' + [dest.x, dest.y, dest.z].join(',') : '解析中') + ' ' + cause)
            try {
                if (player != null) udsdEvacHeightTell(player, count < 3 ? '§e返程未确认，5 秒后重试。' :
                    '§c返程暂停，资格已保留。请重新登录以重试，仍失败请联系管理员。')
            } catch (ignored) {}
            continue
        }
        try { udsdEvacHeightTell(player, '§a撤离成功，已抵达' + dest.name + '上空。') } catch (ignored) {}
    }
}

function udsdEvacHeightAdvance(event, hooks) {
    var server = event.getServer()
    var state = hooks.stateGet.invoke(null, [server])
    var sessions = hooks.sessions.get(state)
    var pending = hooks.pending.get(state)
    var now = global.udsdSporefieldGameTime(server.overworld())
    var playerList = server.getPlayerList()
    var iterator = sessions.iterator()
    var dirty = false

    while (iterator.hasNext()) {
        var session = iterator.next()
        var team = hooks.team.getBoolean(session)
        var x = hooks.x.getInt(session)
        var z = hooks.z.getInt(session)
        var born = Number(hooks.born.getLong(session))
        var held = hooks.held.getInt(session)
        var members = hooks.members.get(session)
        var online = []
        var occupying = []
        var eligibleIds = []
        for (var i = 0; i < members.size(); i++) {
            var memberId = members.get(i)
            var player = playerList.getPlayer(memberId)
            if (player == null) continue
            online.push(player)
            if (udsdEvacHeightEligible(player, x, z)) {
                occupying.push(player)
                eligibleIds.push(memberId)
            }
        }

        var occupied = occupying.length !== 0
        var onsite = !team && online.length === 1 && udsdEvacHeightOnsite(online[0], born, x, z)
        var effectiveBorn = born
        // Preserve the mod's occupied-session pause. Advance the on-site tracking
        // timestamp with it so the same saved session remains identifiable.
        if (occupied) {
            effectiveBorn = born + 1
            hooks.born.setLong(session, effectiveBorn)
            if (onsite) occupying[0].getPersistentData().putLong(UDSD_EVAC_HEIGHT_ONSITE_BORN, effectiveBorn)
            dirty = true
        }
        var age = now - effectiveBorn
        var progress = UdsdEvacHeightRules.advance(team, age, occupied, held)
        var maxAge = team ? 6000 : 3600
        var required = team ? 1200 : 300

        if (progress === -2 || progress === -1) {
            // 直接复用会话的 java.util.UUID，避免 Rhino 对 getUUID 的重命名。
            if (progress === -1) {
                for (var k = 0; k < eligibleIds.length; k++) pending.add(eligibleIds[k])
            }
            iterator.remove()
            hooks.dirty.invoke(state, [])
            if (onsite) hooks.clearOnsite.invoke(null, [online[0]])
            if (progress === -2) {
                online.forEach(player => udsdEvacHeightTell(player, '§c撤离部队已离开，本次撤离失效。'))
            } else {
                online.forEach(player => {
                    if (!udsdEvacHeightEligible(player, x, z)) {
                        udsdEvacHeightTell(player, '§c团队撤离已启动，你不在有效撤离区域内，本次未能撤离。')
                    }
                })
            }
            continue
        }

        if (progress !== held) {
            hooks.held.setInt(session, progress)
            dirty = true
        }
        if (held > 0 && progress === 0) {
            online.forEach(player => udsdEvacHeightTell(player, '§e有效撤离区域内已无登记玩家，倒计时已重置。'))
        }
        if (team && occupied && (progress === 1 || progress % 200 === 0)) {
            try {
                udsdEvacHeightTeamWave(hooks, server, session, occupying[0], members.size(), occupying.length)
            } catch (error) {
                // 单波失败也要继续处理其他会话、返程和标记同步。
                console.error('[沦陷区撤离] 团队刷怪失败 X=' + x + ' Z=' + z + ' 进度=' + progress + ' ' + error)
            }
        }
        if (onsite && occupied && progress > 0 && progress % 200 === 0) {
            hooks.onsiteWave.invoke(null, [occupying[0]])
        }

        if (now % 20 === 0) {
            var status = occupied ? '撤离倒计时 ' + Math.ceil((required - progress) / 20) + ' 秒' : '等待进入目标区块'
            var remaining = Math.ceil(Math.max(0, maxAge - age) / 20)
            online.forEach(player => player.displayClientMessage(UdsdEvacHeightText.literal(
                '撤离点 X=' + x + ' Z=' + z + ' · Y 56–128 · ' + status + ' · 航线剩余 ' + remaining + ' 秒'), true))
        }
    }

    if (dirty) hooks.dirty.invoke(state, [])
    if (now % 20 === 0) udsdEvacReturnPending(hooks, server, playerList, pending, state, now)

    // The original visual handler also changes born using X/Z alone. Let it
    // synchronize markers, then restore the clocks already calculated above.
    var clocks = []
    for (var i = 0; i < sessions.size(); i++) {
        var session = sessions.get(i)
        clocks.push([session, Number(hooks.born.getLong(session))])
    }
    try {
        hooks.visualTick.invoke(null, [event])
    } finally {
        clocks.forEach(clock => hooks.born.setLong(clock[0], clock[1]))
    }
}

ForgeEvents.onEvent('net.minecraftforge.event.server.ServerAboutToStartEvent', event => {
    udsdEvacRetries = {}
    udsdEvacLastError = 0
    if (udsdEvacHeightHooks !== null) return
    var expedition = udsdEvacHeightClass(UDSD_EVAC_HEIGHT_PACKAGE + 'ExpeditionVouchers')
    var visual = udsdEvacHeightClass(UDSD_EVAC_HEIGHT_PACKAGE + 'EvacVisualServer')
    var onsite = udsdEvacHeightClass(UDSD_EVAC_HEIGHT_PACKAGE + 'OnSiteEvacuation')
    var onsiteEvents = udsdEvacHeightClass(UDSD_EVAC_HEIGHT_PACKAGE + 'OnSiteEvacuation$Events')
    var state = udsdEvacHeightClass(UDSD_EVAC_HEIGHT_PACKAGE + 'ExpeditionVouchers$State')
    var session = udsdEvacHeightClass(UDSD_EVAC_HEIGHT_PACKAGE + 'ExpeditionVouchers$Session')
    var saved = udsdEvacHeightClass('net.minecraft.world.level.saveddata.SavedData')
    var hooks = {
        stateGet: udsdEvacHeightMethod(state, ['get'], 1),
        sessions: udsdEvacHeightField(state, 'sessions'),
        pending: udsdEvacHeightField(state, 'pending'),
        team: udsdEvacHeightField(session, 'team'),
        x: udsdEvacHeightField(session, 'x'),
        z: udsdEvacHeightField(session, 'z'),
        born: udsdEvacHeightField(session, 'born'),
        held: udsdEvacHeightField(session, 'held'),
        members: udsdEvacHeightField(session, 'members'),
        dirty: udsdEvacHeightMethod(saved, ['setDirty', 'm_77762_'], 0),
        validDestination: udsdEvacHeightMethod(expedition, ['validDestination'], 4),
        destinationLevel: udsdEvacHeightMethod(expedition, ['destinationLevel'], 3),
        move: udsdEvacHeightMethod(expedition, ['move'], 5),
        interact: udsdEvacHeightMethod(expedition, ['interact'], 1),
        tooltip: udsdEvacHeightMethod(expedition, ['tooltip'], 1),
        onsiteTooltip: udsdEvacHeightMethod(onsiteEvents, ['tooltip'], 1),
        visualTick: udsdEvacHeightMethod(visual, ['serverTick'], 1),
        clearOnsite: udsdEvacHeightMethod(onsite, ['clearTracking'], 1),
        onsiteWave: udsdEvacHeightMethod(onsite, ['spawnWave'], 1),
        waveMob: udsdEvacHeightMethod(expedition, ['spawnWaveMob'], 4),
        // Java 17 的 List.of 返回非公开实现，Rhino 无法直接调用其 size/get。
        // 启动时复制原池，保留模组给定的顺序和重复项。
        evolved: new UdsdEvacHeightArrayList(udsdEvacHeightField(expedition, 'EVOLVED_WAVE_POOL').get(null)),
        hyper: new UdsdEvacHeightArrayList(udsdEvacHeightField(expedition, 'HYPER_WAVE_POOL').get(null)),
        calamity: new UdsdEvacHeightArrayList(udsdEvacHeightField(expedition, 'CALAMITY_WAVE_POOL').get(null))
    }
    var bus = UdsdEvacHeightForge.EVENT_BUS
    bus.unregister(expedition)
    bus.unregister(visual)
    bus.unregister(onsiteEvents)
    udsdEvacHeightHooks = hooks
    console.info('[沦陷区撤离] 已接管三种撤离凭证的高度判定（Y 56–128）。')
})

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$PlayerLoggedInEvent', event => {
    delete udsdEvacRetries[String(event.getEntity().uuid)]
})

ForgeEvents.onEvent(UDSD_EVAC_HEIGHT_TICK, event => {
    if (String(event.phase) === 'END' && udsdEvacHeightHooks !== null) {
        try {
            udsdEvacHeightAdvance(event, udsdEvacHeightHooks)
        } catch (error) {
            var now = Date.now()
            if (now - udsdEvacLastError >= 10000) {
                udsdEvacLastError = now
                console.error('[沦陷区撤离] Tick 异常，保留未完成记录：' + error)
            }
        }
    }
})

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerInteractEvent$EntityInteract', event => {
    if (udsdEvacHeightHooks !== null) udsdEvacHeightHooks.interact.invoke(null, [event])
})

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.ItemTooltipEvent', event => {
    if (udsdEvacHeightHooks === null) return
    udsdEvacHeightHooks.tooltip.invoke(null, [event])
    udsdEvacHeightHooks.onsiteTooltip.invoke(null, [event])
    if (UDSD_EVAC_HEIGHT_IDS.indexOf(String(event.getItemStack().id)) !== -1) {
        event.getToolTip().add(UdsdEvacHeightText.literal('§e有效撤离高度：脚底 Y 56–128（含两端）。'))
    }
})
