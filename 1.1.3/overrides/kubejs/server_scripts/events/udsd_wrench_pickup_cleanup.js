// ============================================================================
// 扳手回收（Create wrench pickup）时的"设备离线"清理与提示
// ----------------------------------------------------------------------------
// 背景：Create 的扳手在"潜行 + 右键"回收方块时，走的是
//   Block.getDrops(...) + Level.removeBlock(pos, false)
// （字节码确认：com.simibubi.create.content.equipment.wrench.WrenchItem#onItemUseOnOther
//   里 98: Level.m_46961_ 即 removeBlock），**不会**触发 BlockEvent.BreakEvent。
// 因此服务端各处挂在 BlockEvents.broken 上的清理逻辑全部被跳过：
//   · kubejs:area_denial_device      → endgame_item.js:57  从 persistentData.denialDevices 移除 + 状态栏警告
//   · kubejs:non_combatant_barrier   → endgame_item.js:73  从 persistentData.barrierBlocks 移除 + 状态栏警告
//   · kubejs:industrial_purification_tower → tactical_items_logic.js:1027 从 industrial_towers_data 移除（静默）
//   · kubejs:area_spore_absorber     → tactical_items_logic.js:1238 从 spore_absorbers_data 移除（静默）
//   · kubejs:spore_purifier          → spore_entity_logic_enhancement.js:1446 从 sporePurifiersData 移除（静默）
// 本文件按"右键那一刻先记录，1 tick 后确认方块真的没了再清理"的方式补上这条路径：
//   · 只在"手持扳手类物品 + 潜行 + 右键"时记录（预筛，不依赖具体模组）；
//   · 真正的判定是 1 tick 后回读该坐标——方块还在就什么都不做（避免误报）；
//   · 若同一坐标已经触发过 BlockEvents.broken（其它破坏方式），则跳过，避免重复提示；
//   · 同步清理与状态栏文案与上面各 broken 处理器保持一致（那边若改了结构或文案，这里也要同步）。
//
// 生效方式：/kubejs reload server_scripts 然后 /reload
// [DSH-Agent] 2026-09-24 改1次
// ============================================================================

const UDSD_WRENCH_CLEANUP = {
    enabled: true,
    delayTicks: 1,                        // 右键后多少 tick 回读确认
    wrenchIds: ['create:wrench']          // 兜底：按 id 识别扳手（主判据是类名含 Wrench）
}

// 需要清理的方块 → 清理方式
const UDSD_WRENCH_CLEANUP_BLOCKS = {
    'kubejs:area_denial_device': 'denial',
    'kubejs:non_combatant_barrier': 'barrier',
    'kubejs:industrial_purification_tower': 'tower',
    'kubejs:area_spore_absorber': 'absorber',
    'kubejs:spore_purifier': 'purifier'
}

let UDSD_WRENCH_handled = {}   // "dim;x;y;z" → tick（broken 已处理过的坐标，短时间防重复）

function udsdWrenchKey(dimStr, x, y, z) {
    return dimStr + ';' + Math.floor(x) + ';' + Math.floor(y) + ';' + Math.floor(z)
}

// 预筛：手持扳手类物品 + 潜行
function udsdWrenchIsPickupGesture(player, item) {
    if (player == null || item == null) return false
    try {
        if (item.isEmpty()) return false
    } catch (err) {
        return false
    }
    let shift = false
    try { shift = !!player.isShiftKeyDown() } catch (err) { shift = false }
    if (!shift) return false

    let id = ''
    try { id = String(item.id) } catch (err) { id = '' }
    if (UDSD_WRENCH_CLEANUP.wrenchIds.indexOf(id) >= 0) return true

    // 类名兜底：Create 及其附属的扳手都叫 ...WrenchItem
    try {
        let cls = String(item.item.getClass().getName())
        if (cls.indexOf('Wrench') >= 0) return true
    } catch (err) { }
    return false
}

// ---- 各 broken 处理器的等价清理（结构/文案与来源文件保持一致）----

function udsdWrenchCleanDenial(server, player, dimStr, x, y, z) {
    let data = server.persistentData
    let newList = []
    let removed = false
    if (data.denialDevices) {
        data.denialDevices.forEach(d => {
            if (d.x === x && d.y === y && d.z === z && String(d.dim) === dimStr) {
                removed = true
            } else {
                newList.push(d)
            }
        })
    }
    data.denialDevices = newList
    if (removed && player != null) player.statusMessage = Text.red('[警告] 一台区域拒止装置已离线！')
}

function udsdWrenchCleanBarrier(server, player, dimStr, x, y, z) {
    let data = server.persistentData
    let newList = []
    let removed = false
    if (data.barrierBlocks) {
        data.barrierBlocks.forEach(b => {
            if (b.x === x && b.y === y && b.z === z && String(b.dim) === dimStr) {
                removed = true
            } else {
                newList.push(b)
            }
        })
    }
    data.barrierBlocks = newList
    if (removed && player != null) player.statusMessage = Text.red('[警告] 屏障发生器已摧毁！')
}

// 塔 / 吸收器：persistentData 里是 "dim;x;y;z" 用 | 连接的字符串
function udsdWrenchCleanPipeList(server, key, dimStr, x, y, z) {
    let dataStr = server.persistentData.getString(key) || ''
    let list = dataStr ? String(dataStr).split('|').filter(s => s.trim() !== '') : []
    let locStr = `${dimStr};${x};${y};${z}`
    let index = list.indexOf(locStr)
    if (index !== -1) {
        list.splice(index, 1)
        server.persistentData.putString(key, list.join('|'))
    }
}

// 净化器：persistentData 里是 JSON 数组 [{x,y,z,dim}]
function udsdWrenchCleanPurifier(server, dimStr, x, y, z) {
    let raw = server.persistentData.getString('sporePurifiersData')
    let arr = []
    try { arr = JSON.parse(raw || '[]') } catch (err) { arr = [] }
    if (!Array.isArray(arr)) arr = []
    let kept = arr.filter(p => !(p.x === x && p.y === y && p.z === z && p.dim === dimStr))
    if (kept.length !== arr.length) server.persistentData.putString('sporePurifiersData', JSON.stringify(kept))
}

function udsdWrenchRunCleanup(kind, server, player, dimStr, x, y, z) {
    try {
        if (kind === 'denial') return udsdWrenchCleanDenial(server, player, dimStr, x, y, z)
        if (kind === 'barrier') return udsdWrenchCleanBarrier(server, player, dimStr, x, y, z)
        if (kind === 'tower') return udsdWrenchCleanPipeList(server, 'industrial_towers_data', dimStr, x, y, z)
        if (kind === 'absorber') return udsdWrenchCleanPipeList(server, 'spore_absorbers_data', dimStr, x, y, z)
        if (kind === 'purifier') return udsdWrenchCleanPurifier(server, dimStr, x, y, z)
    } catch (err) {
        console.error('[扳手回收清理] 清理失败 kind=' + kind + ' err=' + err)
    }
}

// 其它破坏方式（BlockEvents.broken）已经处理过的坐标，短时间内不再重复处理
BlockEvents.broken(event => {
    try {
        if (event.block == null || event.server == null) return
        let dimStr = String(event.level.dimension)
        UDSD_WRENCH_handled[udsdWrenchKey(dimStr, event.block.x, event.block.y, event.block.z)] = event.server.tickCount
    } catch (err) { }
})

BlockEvents.rightClicked(event => {
    if (!UDSD_WRENCH_CLEANUP.enabled) return
    let block = event.block
    if (block == null) return

    let id = ''
    try { id = String(block.id) } catch (err) { return }
    let kind = UDSD_WRENCH_CLEANUP_BLOCKS[id]
    if (kind == null) return
    if (!udsdWrenchIsPickupGesture(event.player, event.item)) return

    let server = event.server
    let player = event.player
    let level = event.level
    let x = Math.floor(block.x), y = Math.floor(block.y), z = Math.floor(block.z)
    let dimStr = String(level.dimension)
    let key = udsdWrenchKey(dimStr, x, y, z)
    let now = 0
    try { now = Number(server.tickCount) } catch (err) { now = 0 }

    server.scheduleInTicks(Math.max(1, Math.floor(UDSD_WRENCH_CLEANUP.delayTicks)), () => {
        try {
            // 已被 BlockEvents.broken 处理过 → 不重复
            let last = UDSD_WRENCH_handled[key]
            if (last != null && now - last >= 0 && now - last < 40) return
            UDSD_WRENCH_handled[key] = now

            // 回读确认：方块还在 = 扳手没回收成功（或换成了别的方块）→ 什么都不做
            let still = ''
            try { still = String(level.getBlock(x, y, z).id) } catch (err) { still = '' }
            if (still === id) return
            udsdWrenchRunCleanup(kind, server, player, dimStr, x, y, z)
        } catch (err) {
            console.error('[扳手回收清理] 延迟校验失败: ' + err)
        }
    })
})
