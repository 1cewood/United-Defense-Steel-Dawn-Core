// ============================================================================
// 激光目标指示器 · 绑定 / 解除绑定（与"建筑凭证"同款）
// ----------------------------------------------------------------------------
// 背景：原来只有 tactical_items_logic.js 11.2 节的"主手右键 = 把玩家当前位置写进物品 NBT 的
//       AirstrikeTarget"，既没有解绑手段、也不能指定具体方块位置。现按建筑凭证
//       (server_scripts/events/building_token_preview.js) 的做法整体改成：
//
//   · 主手左键方块 → 记录"点击面的相邻格"（即你瞄的那个方块旁边、正常放方块的位置）；
//   · 主手左键空气 → 记录"脚下所在方块"；
//   · 潜行 + 左键   → 解除绑定（删掉 AirstrikeTarget 键）；
//   · 绑定/解绑都给出聊天提示 + 音效 + 挥手；左键方块时 event.cancel() 阻止顺手挖掉方块；
//   · 物品描述里显示当前坐标「火力支援坐标：<维度> [x, y, z]」（aqua，与凭证的「空投位置：…」同款）。
//
// 说明与坑（都照抄凭证的成熟处理）：
//   1) 删键一律用 nbt.remove(...)，绝不写 nbt.AirstrikeTarget = null —— 那样会在 tag map 里留下
//      一个 null 值，之后 ItemStack.copy() → CompoundTag.copy() 对 null 做 transform 会直接 NPE
//      崩服（凭证的 btpRepairItem 就是为这个坑写的）；remove 未生效时重建一个既不含该键、
//      也不含任何 null 值的 compound；枚举失败就放弃本次操作并如实提示（绝不冒险抹掉其它 NBT）；
//   2) 写回 NBT 会重建 ItemStack（耐久归零），所以写前存 damageValue、写后恢复；
//   3) 同一次左键会同时触发 BlockEvents.leftClicked 与 ItemEvents.firstLeftClicked，
//      用 2 tick 窗口去抖；再套 1 秒物品冷却（与凭证的 BTP_BIND_COOLDOWN_TICKS 一致），
//      避免连续左键反复写 NBT / 刷聊天；
//   4) 只认【主手】：与"只有主手才能改动绑定"的既有约定一致（副手只是制导器），不会误改；
//   5) 设定：空袭只支持主世界，所以**绑定也只允许在主世界做**（其它维度提示一次、不改绑定）；
//      解绑不受维度限制；
//   6) 绑定坐标写的是 floor 后的整数格，与客户端预览（现由纯客户端模组 udsd_preview 渲染）的取整方式一致；
//   7) 写入后**回读校验**（坐标 + 描述行），校验不过就整体重建一份 NBT 再写 ——
//      KubeJS 的 NBT 代理在个别路径上会拿到"快照"，只改快照不生效，
//      表现就是"绑定成功了，描述行却还是上一次的坐标、过一会儿又被更新一次"；
//   8) 登录时扫全背包：修掉历史上可能存在的 null 值，并给已绑定物品补上描述行；
//      **不做**每 tick 的定时同步（那正是"物品被又更新一次"的来源）。
//
// 注意：因为左键被用作绑定，所以**手持指示器时左键不会挖方块**（与手持建筑凭证完全一样）。
//
// 旧的"主手右键绑定"实现已在 tactical_items_logic.js 11.2 节整段注释停用（未被使用），
// 需要回滚时把那里的注释解开即可。
//
// 生效方式：/kubejs reload server_scripts 然后 /reload
// [DSH-Agent] 2026-09-24 改2次
// ============================================================================

const LTD2_DESIGNATOR = 'kubejs:laser_target_designator'
const LTD2_KEY = 'AirstrikeTarget'
const LTD2_OVERWORLD = 'minecraft:overworld'

const LTD2 = {
    enabled: true,
    bindCooldownTicks: 20,    // 绑定/解绑的物品冷却（1 秒，与建筑凭证一致）
    debounceTicks: 2,         // 同一次左键会同时触发 BlockEvents.leftClicked 与 ItemEvents.firstLeftClicked
    dimWarnCooldownTicks: 100, // "只能在主世界绑定"提示的节流（5 秒）
    debug: false
}

let LTD2_warned = {}

function ltd2Log(msg) {
    console.info('[激光制导] ' + msg)
}

// 只在第一次出现异常时打日志，避免每 tick 刷屏
function ltd2WarnOnce(key, msg) {
    if (LTD2_warned[key] === true) return
    LTD2_warned[key] = true
    console.warn('[激光制导] ' + msg)
}

function ltd2ItemId(item) {
    if (item == null) return ''
    try {
        if (item.isEmpty()) return ''
        return String(item.id)
    } catch (err) {
        return ''
    }
}

function ltd2IsDesignator(item) {
    return ltd2ItemId(item) === LTD2_DESIGNATOR
}

function ltd2MainHand(player) {
    if (player == null) return null
    try {
        return player.mainHandItem
    } catch (err) {
        return null
    }
}

function ltd2IsShiftDown(player) {
    try {
        return !!player.isShiftKeyDown()
    } catch (err) {
        return false
    }
}

// ---- tag 读取：KubeJS 的 NBT 是动态代理。**优先用属性访问**（建筑凭证的成熟写法：
//      nbt.display.Lore = ... 就是靠属性直接落到底层 tag 上），只有属性取不到才退到 .get(k)。
//      反过来优先 .get(k) 时个别路径会拿到"快照"，写进去不生效 —— 表现就是
//      "绑定成功了，但描述行显示的还是上一次坐标，过一会儿又被更新一次"。----
function ltd2TagHas(tag, key) {
    if (tag == null) return false
    try {
        if (tag[key] != null) return true
    } catch (err) { }
    try {
        if (typeof tag.contains === 'function') return !!tag.contains(key)
    } catch (err) { }
    return false
}

function ltd2TagGet(tag, key) {
    if (tag == null) return null
    try {
        let v = tag[key]
        if (v !== undefined && v !== null) return v
    } catch (err) { }
    try {
        if (typeof tag.get === 'function') {
            let v2 = tag.get(key)
            return v2 === undefined ? null : v2
        }
    } catch (err) { }
    return null
}

function ltd2TagRemove(tag, key) {
    if (tag == null) return
    try {
        if (typeof tag.remove === 'function') tag.remove(key)
    } catch (err) { }
    try {
        if (ltd2TagHas(tag, key)) delete tag[key]
    } catch (err) { }
}

function ltd2TagEmpty(tag) {
    if (tag == null) return true
    try {
        if (typeof tag.getAllKeys === 'function') return !!tag.getAllKeys().isEmpty()
    } catch (err) { }
    try {
        return Object.keys(tag).length === 0
    } catch (err) {
        return false
    }
}

// 重建一个 compound：dropKey != null 时剔除该键，并一律剔除 null 值。枚举失败返回 null ——
// 调用方必须放弃写入，否则会把物品的其它 NBT 整个抹掉。
function ltd2Rebuild(tag, dropKey) {
    let clean = {}
    try {
        let keys = tag.getAllKeys().iterator()
        while (keys.hasNext()) {
            let k = String(keys.next())
            if (dropKey != null && k === dropKey) continue
            let v = ltd2TagGet(tag, k)
            if (v == null) continue
            clean[k] = v
        }
    } catch (err) {
        console.warn('[激光制导] 枚举 NBT 失败，无法安全重建: ' + err)
        return null
    }
    return clean
}

function ltd2PreserveDamage(item) {
    let saved = 0
    try { saved = Number(item.damageValue || 0) } catch (err) { saved = 0 }
    if (!isFinite(saved)) saved = 0
    try { item.damageValue = saved } catch (err) { }
}

// 描述行文本（与建筑凭证的 btpLoreLine 同款排版）
function ltd2LoreLine(dim, x, y, z) {
    let where = `[${Math.floor(x)}, ${Math.floor(y)}, ${Math.floor(z)}]`
    if (dim == null || dim === '') return `火力支援坐标：${where}`
    return `火力支援坐标：${String(dim)} ${where}`
}

// 写/清描述行：line == null → 只删 Lore（保留 display.Name 等其它键），display 空了就整键删掉
function ltd2SetLore(nbt, line) {
    if (nbt == null) return
    try {
        if (line == null) {
            let disp = ltd2TagGet(nbt, 'display')
            if (disp != null) {
                ltd2TagRemove(disp, 'Lore')
                if (ltd2TagEmpty(disp)) ltd2TagRemove(nbt, 'display')
            }
            return
        }
        let disp2 = ltd2TagGet(nbt, 'display')
        if (disp2 == null) {
            nbt.display = {}
            disp2 = nbt.display
        }
        disp2.Lore = [JSON.stringify({ text: line, color: 'aqua', italic: false })]
    } catch (err) {
        console.warn('[激光制导] 写入/清除描述行失败: ' + err)
    }
}

// 读回描述行第一行的纯文本（可能是 tag list，也可能是普通数组）
function ltd2CurrentLore(nbt) {
    let disp = ltd2TagGet(nbt, 'display')
    if (disp == null) return null
    let lore = ltd2TagGet(disp, 'Lore')
    if (lore == null) return null
    let n = 0
    try {
        if (typeof lore.size === 'function') n = Number(lore.size())
    } catch (err) { n = 0 }
    if (!isFinite(n) || n === 0) {
        try { n = Number(lore.length) } catch (err) { n = 0 }
    }
    if (!isFinite(n) || n < 1) return null
    let raw = null
    try {
        if (typeof lore.getString === 'function') raw = String(lore.getString(0))
    } catch (err) { raw = null }
    if (raw == null) {
        try { raw = String(lore[0]) } catch (err) { return null }
    }
    try {
        return JSON.parse(raw).text
    } catch (err) {
        return raw
    }
}

// 绑定数据 → 期望的描述行（没有有效绑定返回 null）
function ltd2WantLore(nbt) {
    let t = ltd2TagGet(nbt, LTD2_KEY)
    if (t == null) return null
    let x = Number(ltd2TagGet(t, 'X'))
    let y = Number(ltd2TagGet(t, 'Y'))
    let z = Number(ltd2TagGet(t, 'Z'))
    if (!isFinite(x) || !isFinite(y) || !isFinite(z)) return null
    let dim = ltd2TagGet(t, 'Dimension')
    return ltd2LoreLine(dim == null ? '' : String(dim), x, y, z)
}

// 是否有绑定
function ltd2HasBinding(item) {
    if (!ltd2IsDesignator(item)) return false
    let nbt = null
    try {
        nbt = item.nbt
    } catch (err) {
        return false
    }
    return nbt != null && ltd2TagHas(nbt, LTD2_KEY)
}

// 目标坐标是否与当前绑定完全相同（相同就不刷聊天，只给个轻音效）
function ltd2SameBinding(item, dim, x, y, z) {
    let nbt = null
    try { nbt = item.nbt } catch (err) { return false }
    if (nbt == null) return false
    let t = ltd2TagGet(nbt, LTD2_KEY)
    if (t == null) return false
    let d = ltd2TagGet(t, 'Dimension')
    if (d == null || String(d) !== String(dim)) return false
    return Number(ltd2TagGet(t, 'X')) === Math.floor(x) &&
        Number(ltd2TagGet(t, 'Y')) === Math.floor(y) &&
        Number(ltd2TagGet(t, 'Z')) === Math.floor(z)
}

// 把描述行校准成与 NBT 一致（有绑定 → 有行；未绑定/绑定损坏 → 无行）。返回是否改动过物品
function ltd2SyncLore(item) {
    if (!ltd2IsDesignator(item)) return false
    let nbt = null
    try {
        nbt = item.nbt
    } catch (err) {
        return false
    }
    if (nbt == null) return false
    let want = ltd2WantLore(nbt)
    if (ltd2CurrentLore(nbt) === want) return false

    ltd2SetLore(nbt, want)
    item.nbt = nbt
    ltd2PreserveDamage(item)
    return true
}

// 写描述行并**回读校验**：KubeJS 的 NBT 代理在个别路径上可能只改了快照，
// 这时整体重建一份 compound 再写（同建筑凭证 btpRepairItem 的兜底思路），保证真的落盘。
// 返回 true = 已确认写进去了
function ltd2WriteLoreChecked(item, nbt, line) {
    ltd2SetLore(nbt, line)
    item.nbt = nbt
    ltd2PreserveDamage(item)
    if (ltd2CurrentLore(item.nbt) === line) return true

    let rebuilt = ltd2Rebuild(nbt, null)
    if (rebuilt == null) return false
    ltd2SetLore(rebuilt, line)
    item.nbt = rebuilt
    ltd2PreserveDamage(item)
    if (ltd2CurrentLore(item.nbt) === line) {
        ltd2WarnOnce('loreRebuild', '检测到描述行写入未生效，已用重建 NBT 的方式写入')
        return true
    }
    return false
}

// 写入绑定（含描述行）。返回是否成功
function ltd2WriteBinding(item, dim, x, y, z) {
    if (!ltd2IsDesignator(item)) return false
    let line = ltd2LoreLine(dim, x, y, z)
    let px = Math.floor(x)
    let py = Math.floor(y)
    let pz = Math.floor(z)
    let nbt = null
    try { nbt = item.nbt } catch (err) { nbt = null }
    if (nbt == null) nbt = {}

    // 先走"就地改代理"的常规路径
    try {
        let t = ltd2TagGet(nbt, LTD2_KEY)
        if (t == null) {
            nbt[LTD2_KEY] = {}
            t = nbt[LTD2_KEY]
        }
        t.Dimension = String(dim)
        t.X = px
        t.Y = py
        t.Z = pz
    } catch (err) {
        console.warn('[激光制导] 就地写入绑定失败，改用重建方式: ' + err)
        nbt = null
    }

    if (nbt != null) {
        if (ltd2CurrentLore(nbt) !== line) ltd2SetLore(nbt, line)
        item.nbt = nbt
        ltd2PreserveDamage(item)
        // 回读校验：坐标与描述行都对才算成功
        if (ltd2SameBinding(item, dim, px, py, pz) && ltd2CurrentLore(item.nbt) === line) return true
    }

    // 兜底：整体重建一个 compound，保证绑定与描述行一起落进去
    let rebuilt = {}
    try {
        if (nbt != null && typeof nbt.getAllKeys === 'function') {
            let keys = nbt.getAllKeys().iterator()
            while (keys.hasNext()) {
                let k = String(keys.next())
                if (k === LTD2_KEY) continue
                let v = ltd2TagGet(nbt, k)
                if (v == null) continue
                rebuilt[k] = v
            }
        }
    } catch (err) {
        console.warn('[激光制导] 重建 NBT 失败: ' + err)
        return false
    }
    rebuilt[LTD2_KEY] = { Dimension: String(dim), X: px, Y: py, Z: pz }
    ltd2SetLore(rebuilt, line)
    item.nbt = rebuilt
    ltd2PreserveDamage(item)
    let ok = ltd2SameBinding(item, dim, px, py, pz) && ltd2CurrentLore(item.nbt) === line
    if (ok) ltd2WarnOnce('bindRebuild', '检测到绑定写入未生效，已用重建 NBT 的方式写入')
    return ok
}

// 删除绑定 + 清描述行。返回 true = 确实解除了绑定
function ltd2ClearBinding(item) {
    if (!ltd2IsDesignator(item)) return false
    let nbt = null
    try {
        nbt = item.nbt
    } catch (err) {
        return false
    }
    if (nbt == null || !ltd2TagHas(nbt, LTD2_KEY)) return false

    // 关键：只能 remove，绝不能 nbt.AirstrikeTarget = null（见文件头 1)）
    ltd2TagRemove(nbt, LTD2_KEY)

    if (ltd2TagHas(nbt, LTD2_KEY)) {
        let clean = ltd2Rebuild(nbt, LTD2_KEY)
        if (clean == null) {
            console.warn('[激光制导] 无法删除 AirstrikeTarget 键，已放弃本次解绑（NBT 未被改动）')
            return false
        }
        item.nbt = clean
    } else {
        item.nbt = nbt
    }
    ltd2PreserveDamage(item)

    // 绑定确实没了，才清描述行（避免"绑定还在但描述行没了"的中间态）
    let nbt2 = null
    try { nbt2 = item.nbt } catch (err) { nbt2 = null }
    if (nbt2 != null) {
        ltd2SetLore(nbt2, null)
        item.nbt = nbt2
        ltd2PreserveDamage(item)
        if (ltd2CurrentLore(item.nbt) != null) {
            // 描述行没清掉：整体重建一份不含绑定、也没有 Lore 的 NBT
            let clean2 = ltd2Rebuild(item.nbt, LTD2_KEY)
            if (clean2 != null) {
                ltd2SetLore(clean2, null)
                item.nbt = clean2
                ltd2PreserveDamage(item)
                ltd2WarnOnce('unbindRebuild', '检测到描述行清除未生效，已用重建 NBT 的方式清除')
            }
        }
    }
    return true
}

// 统一入口（与凭证的 btpBind 对应）。返回 true = 这次左键已被本脚本消费（调用方应阻止挖方块）
function ltd2Bind(player, level, item, ax, ay, az, server) {
    if (!LTD2.enabled) return false
    if (player == null || level == null || item == null) return false
    if (!ltd2IsDesignator(item)) return false
    // 只认主手：副手制导时左键照常挖方块，不会误改绑定
    if (!ltd2IsDesignator(ltd2MainHand(player))) return false
    try {
        if (level.isClientSide()) return true
    } catch (err) { }

    // 去抖 + 冷却（写法同建筑凭证 / 虫道召唤器）
    let now = 0
    try { now = Number(server.tickCount) } catch (err) { now = 0 }
    if (!isFinite(now)) now = 0
    let last = Number(player.persistentData.ltd2BindTick || -100)
    if (!isFinite(last)) last = -100
    if (now < last) last = -100
    let since = now - last
    if (since < LTD2.debounceTicks) return true
    if (since < LTD2.bindCooldownTicks) return true
    player.persistentData.ltd2BindTick = now
    try { player.addItemCooldown(LTD2_DESIGNATOR, LTD2.bindCooldownTicks) } catch (err) { }

    // 潜行 + 左键 = 解除绑定；没有绑定就完全不插手（正常挖矿）
    if (ltd2IsShiftDown(player)) {
        if (!ltd2HasBinding(item)) return false
        if (!ltd2ClearBinding(item)) {
            player.tell('§c[激光制导] 解除绑定失败：该物品的 NBT 异常，已保持原状。')
            player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8)
            return true
        }
        player.tell('§e[激光制导] 已解除火力支援坐标绑定。')
        player.playSound('minecraft:block.lever.click', 1.0, 0.6)
        try { player.swing() } catch (err) { }
        if (LTD2.debug) ltd2Log(`${player.username || '?'} 解除了指示器绑定`)
        return true
    }

    let dim = String(level.dimension)
    let x = Math.floor(ax)
    let y = Math.floor(ay)
    let z = Math.floor(az)
    let isNew = !ltd2HasBinding(item)

    // 设定：空袭只在主世界生效，所以绑定也只允许在主世界做（与旧实现一致）。
    // 这里仍然"消费"这次左键（不挖方块），但提示做 5 秒节流，避免刷屏。
    if (dim !== LTD2_OVERWORLD) {
        let warnTick = Number(player.persistentData.ltd2DimWarnTick || -100)
        if (!isFinite(warnTick)) warnTick = -100
        if (now - warnTick >= LTD2.dimWarnCooldownTicks) {
            player.persistentData.ltd2DimWarnTick = now
            player.tell('§c[激光制导] 只能在主世界记录火力支援坐标。')
            player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8)
        }
        return true
    }

    // 同一位置重复左键：只给轻音效，不刷聊天
    if (ltd2SameBinding(item, dim, x, y, z)) {
        player.playSound('minecraft:block.lever.click', 0.4, 1.4)
        try { player.swing() } catch (err) { }
        return true
    }

    if (!ltd2WriteBinding(item, dim, x, y, z)) {
        player.tell('§c[激光制导] 记录坐标失败：该物品的 NBT 异常，已保持原状。')
        player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8)
        return true
    }

    player.tell(`§b[激光制导] 火力支援坐标已记录：§f${dim} [${x}, ${y}, ${z}]`)
    if (isNew) {
        player.tell('§7将本物品置于副手，再使用攻击型空袭道具即可采用该坐标。')
    }
    player.playSound('minecraft:block.beacon.activate', 0.6, 1.4)
    try { player.swing() } catch (err) { }
    if (LTD2.debug) ltd2Log(`${player.username || '?'} 绑定了 ${dim} [${x}, ${y}, ${z}]`)
    return true
}

// 修掉历史上可能写入的 null 值（同凭证 btpRepairItem 的思路）
function ltd2Repair(item) {
    if (!ltd2IsDesignator(item)) return false
    let nbt = null
    try {
        nbt = item.nbt
    } catch (err) {
        return false
    }
    if (nbt == null) return false
    let broken = false
    try {
        if (ltd2TagHas(nbt, LTD2_KEY) && ltd2TagGet(nbt, LTD2_KEY) == null) broken = true
        if (ltd2TagHas(nbt, 'display') && ltd2TagGet(nbt, 'display') == null) broken = true
    } catch (err) {
        broken = false
    }
    if (!broken) return false
    let clean = ltd2Rebuild(nbt, null)   // 只剔除 null 值，不删任何有效键
    if (clean == null) return false
    item.nbt = clean
    ltd2PreserveDamage(item)
    console.warn('[激光制导] 检测到损坏的 NBT（null 值）并已修复')
    return true
}

// ---- 事件注册 ----

// 左键方块：锚点 = 点击面的相邻格（与建筑凭证 btpBind 完全一致），并阻止顺手挖掉方块
BlockEvents.leftClicked(event => {
    let handled = false
    try {
        let player = event.player
        let level = event.level
        if (player == null || level == null) return
        let block = event.block
        let facing = event.facing
        if (block == null || facing == null) return
        let n = facing.normal
        let ax = Math.floor(block.x) + n.x
        let ay = Math.floor(block.y) + n.y
        let az = Math.floor(block.z) + n.z
        handled = ltd2Bind(player, level, ltd2MainHand(player), ax, ay, az, event.server)
    } catch (err) {
        console.error('[激光制导] 左键方块处理异常: ' + err)
    }
    // event.cancel() 必须放在 try/catch 之外：KubeJS 用 EventExit 异常实现取消，
    // 若在 catch 里吞掉它，KubeJS 会记一条 "EventExit: result" 的处理异常。
    if (handled) event.cancel()
})

// 左键空气：锚点 = 玩家脚部所在方块（firstLeftClicked 不可取消，这里也无需取消）
ItemEvents.firstLeftClicked(event => {
    try {
        let player = event.player
        let level = event.level
        if (player == null || level == null) return
        ltd2Bind(player, level, event.item,
            Math.floor(player.x), Math.floor(player.y), Math.floor(player.z), event.server)
    } catch (err) {
        console.error('[激光制导] 左键空气处理异常: ' + err)
    }
})

// 说明：这里**故意不做**"手持时每 tick 校准描述行"——绑定/解绑时就已经把描述行一起写好并回读校验了，
// 再加一层定时同步只会让物品在绑定后被"又更新一次"（视觉上就是描述行慢半拍才变）。
// 旧数据（此前用右键绑定的存货）在玩家登录时由下面的扫描补齐描述行。

// 登录时扫全背包：修掉损坏的 NBT（防止一进服就因为 null 值崩服）+ 同步描述行
PlayerEvents.loggedIn(event => {
    try {
        let player = event.player
        if (player == null) return
        let inv = player.inventory
        if (inv == null) return
        let size = inv.getContainerSize()
        let fixed = 0
        let synced = 0
        for (let i = 0; i < size; i++) {
            let stack = inv.getItem(i)
            if (stack == null || stack.isEmpty()) continue
            if (ltd2Repair(stack)) fixed++
            if (ltd2SyncLore(stack)) synced++
        }
        if (fixed > 0) console.warn(`[激光制导] 登录扫描修复了 ${fixed} 个物品的损坏 NBT`)
        if (synced > 0) console.info(`[激光制导] 已同步 ${synced} 个指示器的火力支援坐标描述行`)
    } catch (err) {
        console.error('[激光制导] 登录扫描失败: ' + err)
    }
})
