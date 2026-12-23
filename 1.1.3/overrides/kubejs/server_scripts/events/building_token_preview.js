// priority: 10
// 文件名: server_scripts/events/building_token_preview.js
// 功能: 建筑凭证的"空投位置绑定"（服务端）
//   · 左键方块: 以"点击面相邻的那一格"为锚点（相当于选好建筑空投位置）
//   · 左键空气: 以玩家脚部所在方块为锚点
//   · 潜行+左键: 清除绑定
//   绑定时把锚点、维度、模板名与锚点偏移写进物品 NBT 的 RuinsPreview，客户端据此渲染预览，
//   并在物品描述里写入一行"空投位置：<维度> [x, y, z]"。
//   左键有 1 秒冷却（见 BTP_BIND_COOLDOWN_TICKS），避免连续左键反复重建预览造成卡顿。
//
// 模板参数（尺寸 / 锚点偏移）: 【已回退】原经预生成表 global.BTP_GEOMETRY 提供，现已删除；
//   客户端模组 udsd_preview 会在运行时自行解析 config/ruins_config/templateparser/*.tml 得到同样数据。
//   KubeJS 侧无法解析 .tml：类过滤强禁 java.io / java.nio（脚本读不了文件；JsonIO 只解析 JSON、
//   NBTIOWrapper 只解析 NBT），实测日志见 MalformedJsonException / Class is not allowed。
//
// 客户端预览：由纯客户端模组 udsd_preview 负责（原 client_scripts/building_token_preview_forgematica.js 已删除）；
// 本文件只负责"绑定/解绑空投位置"的服务端逻辑，写入 RuinsPreview{ Ver, Template, Dim, X, Y, Z } 供模组读取。
// 空投位置的实际生效见 tactical_items_logic.js 的 BUILDINGS 分支（同样由联合基地播报）。
//
// 改了脚本怎么生效（实测，两个都要做，缺一个都不生效）：
//   服务端脚本： /kubejs reload server_scripts  然后  /reload
//   客户端脚本： /kubejs reload client_scripts  然后  F3+T
//   （改了 .tml 或原理图则需要先跑生成脚本，再按上面重载；实在不确定就重启客户端）
// [DSH-Agent] 2026-09-24 改15次
//   改14次（2026-09-25）：曾把模板/预览缺失的提示接到 udsd_btp_template_check.js 的统一出口。
//   改15次（2026-09-25）：【回退预览相关功能】—— 删除几何表依赖（BTP_GEOMETRY/btpGeometry）、
//   不再往物品 NBT 写 OffX/OffY/OffZ，也不再引用已删除的自检脚本；本文件只保留
//   "绑定/解绑空投位置"（写 RuinsPreview: Ver/Template/Dim/X/Y/Z）供客户端模组 udsd_preview 读取。

const BTP = {
    enabled: true,
    debug: false
}

// 左键绑定/解绑的冷却（tick）：防止连续左键导致反复重载原理图预览而卡顿
const BTP_BIND_COOLDOWN_TICKS = 20   // 1 秒

// 与 tactical_items_logic.js 的 BUILDINGS 表保持同步：物品 -> testruin 模板名
const BTP_TEMPLATES = {
    'kubejs:mek_melon_power_plant_token': '1mek_melon_power_plant',
    'kubejs:armored_hall_32_token': '1armored_hall_32',
    'kubejs:armored_hall_48_token': '1armored_hall_48',
    'kubejs:mek_triple_ore_plant_token': '1mek_triple_ore_plant',
    'kubejs:villager_iron_factory_token': '1villager_iron_factory',
    'kubejs:create_ore_starter_token': '1create_ore_starter',
    'kubejs:create_gel_refinery_token': '1create_gel_refinery',
    'kubejs:create_gravel_iron_token': '1create_gravel_iron',
    'kubejs:ie_ore_plant_small_token': '1ie_ore_plant_small',
    'kubejs:ie_ore_plant_full_token': '1ie_ore_plant_full',
    'kubejs:surface_bunker_token': '1surface_bunker',
    'kubejs:field_hospital_token': '1field_hospital',
    'kubejs:vehicle_maintenance_center_token': '1vehicle_maintenance_center',
    'kubejs:thermoelectric_plant_token': '1thermoelectric_plant',
    'kubejs:solar_array_token': '1solar_array',
    'kubejs:bio_reactor_plant_token': '1bio_reactor_plant',
    'kubejs:diesel_generator_plant_token': '1diesel_generator_plant',
    'kubejs:create_mineral_workshop_token': '1create_mineral_workshop',
    'kubejs:munitions_factory_token': '1munitions_factory',
    'kubejs:ammo_assembly_line_token': '1ammo_assembly_line',
    'kubejs:large_ammo_factory_token': '1large_ammo_factory',
    'kubejs:infantry_demolition_factory_token': '1infantry_demolition_factory',
    'kubejs:landmine_factory_token': '1landmine_factory',
    'kubejs:turbine_power_center_token': '1turbine_power_center',
    'kubejs:fissile_fuel_factory_token': '1fissile_fuel_factory',
    'kubejs:mek_brine_center_token': '1mek_brine_center',
    'kubejs:create_brine_workshop_token': '1create_brine_workshop',
    'kubejs:blaze_cake_factory_token': '1blaze_cake_factory',
    'kubejs:arc_steel_plant_token': '1arc_steel_plant',
    'kubejs:mek_steel_workshop_token': '1mek_steel_workshop',
    'kubejs:fungal_material_recovery_token': '1fungal_material_recovery',
    'kubejs:bauxite_synthesis_plant_token': '1bauxite_synthesis_plant',
    'kubejs:small_medium_ammo_factory_token': '1small_medium_ammo_factory',
    'kubejs:oil_refinery_plant_token': '1oil_refinery_plant',
    'kubejs:ore_processing_plant_token': '1ore_processing_plant',
    'kubejs:gas_turbine_plant_token': '1gas_turbine_plant',
    'kubejs:solar_tower_token': '1solar_tower',
    'kubejs:fission_reactor_token': '1fission_reactor',
    'kubejs:fusion_reactor_token': '1fusion_reactor',
    'kubejs:xhg_towner_token': '1xhg_towner',
    'kubejs:xhg_center_token': '1xhg_center',
    'kubejs:starter_hut_rs_token': '1beginrs',
    'kubejs:early_create_workshop_token': '1early_create_workshop',
    'kubejs:starter_hut_ae2_token': '1beginae2',
    'kubejs:advanced_fortress_token': '1advanced_fortress',
    'kubejs:laser_defense_tower_token': '1heavy_laser_defense_tower',
    'kubejs:emp_tower_token': '1emp_tower_token',
    'kubejs:floating_industrial_platform_token': '1floating_industrial_platform_token',
    'kubejs:radar_station_token': '1radar_station_token',
    'kubejs:rapid_heavy_cannon_token': '1rapid_heavy_cannon_token',
    'kubejs:rapid_autocannon_token': '1rapid_autocannon_token',
    'kubejs:artillery_battery_token': '1artillery_battery_token'
}

// [DSH-Agent] 2026-09-25 改15次：几何表与预览偏移已回退（改由客户端模组 udsd_preview 从 .tml 自行计算），
// 这里不再有 BTP_CACHE / btpGeometry / global.BTP_GEOMETRY 依赖。

// 修复异常 NBT：历史上若写入过 null 值（会让 ItemStack.copy() -> CompoundTag.copy() NPE 崩服），
// 这里检测并把该键删掉。绑定/解除绑定前以及玩家登录时都会扫一遍。
function btpRepairItem(item) {
    if (item == null) return false
    try {
        let nbt = item.nbt
        if (nbt == null) return false
        if (!nbt.contains('RuinsPreview')) return false
        if (nbt.get('RuinsPreview') != null) return false

        nbt.remove('RuinsPreview')
        if (nbt.contains('RuinsPreview')) {
            let clean = {}
            let it = nbt.getAllKeys().iterator()
            while (it.hasNext()) {
                let k = String(it.next())
                if (k === 'RuinsPreview') continue
                let v = nbt.get(k)
                if (v == null) continue // 顺带清掉其它 null 值
                clean[k] = v
            }
            item.nbt = clean
        } else {
            item.nbt = nbt
        }
        console.warn('[建筑预览] 检测到损坏的 RuinsPreview（null 值）并已修复')
        return true
    } catch (err) {
        console.error('[建筑预览] 修复物品 NBT 失败: ' + err)
        return false
    }
}

// 物品描述里的"空投位置"行（display.Lore，与包内其它绑定类物品写法一致）：
//   line != null → 写入/覆盖；line == null → 清除（只删 Lore，保留 display.Name 等其它键）
function btpSetLore(nbt, line) {
    if (nbt == null) return
    try {
        if (line == null) {
            let disp = null
            try { disp = nbt.display } catch (errGet) { disp = null }
            if (disp != null) {
                try { disp.remove('Lore') } catch (errRm) { }
                try { if (disp.getAllKeys().isEmpty()) nbt.remove('display') } catch (errKeys) { }
            }
            return
        }
        nbt.display = nbt.display || {}
        nbt.display.Lore = [JSON.stringify({ text: line, color: 'aqua', italic: false })]
    } catch (err) {
        console.warn('[建筑预览] 写入/清除描述行失败: ' + err)
    }
}

// 已绑定凭证的位置描述行文本
function btpLoreLine(dim, x, y, z) {
    return `空投位置：${String(dim)} [${Math.floor(x)}, ${Math.floor(y)}, ${Math.floor(z)}]`
}

// 登录时把已绑定凭证的描述行同步成 NBT 里的实际坐标（旧绑定也能补上这一行）
function btpSyncLore(item) {
    if (item == null) return false
    try {
        let nbt = item.nbt
        if (nbt == null || !nbt.contains('RuinsPreview')) return false
        let pv = nbt.RuinsPreview
        if (pv == null) return false
        let want = btpLoreLine(pv.Dim, pv.X, pv.Y, pv.Z)
        let cur = null
        try {
            let disp = nbt.display
            if (disp != null && disp.contains('Lore')) {
                let lore = disp.get('Lore')
                if (lore != null && lore.size() > 0) cur = String(lore.getString(0))
            }
        } catch (errCur) { cur = null }
        let curText = null
        if (cur != null) {
            try { curText = JSON.parse(cur).text } catch (errParse) { curText = cur }
        }
        if (curText === want) return false
        btpSetLore(nbt, want)
        item.nbt = nbt
        return true
    } catch (err) {
        console.warn('[建筑预览] 同步描述行失败: ' + err)
        return false
    }
}

function btpBind(player, level, item, ax, ay, az, server) {
    if (!BTP.enabled) return false
    if (player == null || item == null || level == null) return false
    if (level.isClientSide()) return true
    if (server == null) server = level.server // 兜底：某些事件不直接给 server
    if (server == null) return false

    let template = BTP_TEMPLATES[String(item.id)]
    if (template == null) return false

    btpRepairItem(item)

    // 冷却与去抖（写法参考 kubejs:tactical_foundation_generator_* 的处理）：
    //   1) 同一次左键会同时触发 BlockEvents.leftClicked 与 ItemEvents.firstLeftClicked，
    //      两次事件相隔不超过 1 tick，用 2 tick 窗口吞掉重复的那次；
    //   2) 之后套 1 秒冷却，避免连续左键反复重建预览（原理图加载是卡顿来源）；
    //   3) 同时调用 addItemCooldown，让热键栏显示冷却进度（无需再刷聊天/动作栏）。
    let now = server.tickCount
    let last = player.persistentData.btpBindTick || -100
    if (now < last) last = -100
    let since = now - last
    if (since < 2) return true
    if (since < BTP_BIND_COOLDOWN_TICKS) return true
    player.persistentData.btpBindTick = now
    player.addItemCooldown(String(item.id), BTP_BIND_COOLDOWN_TICKS)

    // 潜行 + 左键 = 解除绑定
    if (player.isShiftKeyDown()) {
        let nbt = item.nbt || {}
        if (nbt.contains('RuinsPreview')) {
            // 切记：不能写 nbt.RuinsPreview = null —— 那样不会删除键，而是在 tag map 里留下一个
            // null 值，之后 ItemStack.copy() -> CompoundTag.copy() 会对 null 做 transform 直接
            // NPE（表现为 "Ticking entity" 崩服）。必须用 remove 删除键。
            nbt.remove('RuinsPreview')
            btpSetLore(nbt, null) // 同时清掉"空投位置"描述行
            if (nbt.contains('RuinsPreview')) {
                // 兜底：remove 未生效时，重建一个不含该键的 compound
                let clean = {}
                let it = nbt.getAllKeys().iterator()
                while (it.hasNext()) {
                    let k = String(it.next())
                    if (k === 'RuinsPreview') continue
                    let v = nbt.get(k)
                    if (v == null) continue // 顺带清掉其它 null 值，避免再次崩服
                    clean[k] = v
                }
                item.nbt = clean
            } else {
                item.nbt = nbt
            }
            player.tell('§e[联合基地] 已解除该凭证的空投位置绑定。')
            player.playSound('minecraft:block.lever.click', 1.0, 0.6)
        }
        return true
    }

    // 设定：建筑凭证只能在主世界使用（解除绑定不受限制，与激光指示器的规则一致）。
    // 判定方式与 homecheck.js 的 isOverworldLevel 相同。
    // [DSH-Agent] 2026-09-24 改1次
    if (String(level.dimension) !== 'minecraft:overworld') {
        player.tell('§c[联合基地] 建筑空投只能在主世界 (Overworld) 使用。')
        player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8)
        return true
    }

    let nbt = item.nbt || {}
    let savedDamage = Number(item.damageValue || 0)

    // [DSH-Agent] 2026-09-25 改15次：只写"绑定位置"本身，偏移由客户端模组按 .tml 计算
    //（所有值都必须是确定类型：绝不能出现 undefined / null，否则会在 tag map 里留下 null 值而崩服）
    // 空厂房的内墙自整区块边界开始。绑定与直接施工使用相同的最近网格。
    if (template === '1armored_hall_32' || template === '1armored_hall_48') {
        let shift = template === '1armored_hall_48' ? 8 : 0
        ax = Math.floor((ax - shift + 8) / 16) * 16 + shift
        az = Math.floor((az - shift + 8) / 16) * 16 + shift
    }
    nbt.RuinsPreview = {
        Ver: 2,
        Template: String(template),
        Dim: String(level.dimension),
        X: Math.floor(ax),
        Y: Math.floor(ay),
        Z: Math.floor(az)
    }

    // 物品描述里加一行显示绑定位置（用法提示已在物品注册处写死，不再刷聊天）
    btpSetLore(nbt, btpLoreLine(level.dimension, ax, ay, az))

    item.nbt = nbt
    item.damageValue = savedDamage

    player.tell(Text.of(`§b[联合基地] 空投位置已绑定：§f${String(level.dimension)} [${ax}, ${ay}, ${az}]`))
    player.playSound('minecraft:block.beacon.activate', 0.6, 1.4)
    player.swing()
    return true
}

// 左键方块：锚点 = 点击面的相邻格
BlockEvents.leftClicked(event => {
    let bound = false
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
        bound = btpBind(player, level, event.item, ax, ay, az, event.server)
    } catch (err) {
        console.error('[建筑预览] 左键方块绑定异常: ' + err)
    }
    // event.cancel() 必须放在 try/catch 之外：KubeJS 用 EventExit 异常实现取消，
    // 若在 catch 里吞掉它，KubeJS 会记一条 "EventExit: result" 的处理异常。
    if (bound) event.cancel()
})

// 左键空气：锚点 = 玩家脚部所在方块
ItemEvents.firstLeftClicked(event => {
    try {
        let player = event.player
        let level = event.level
        if (player == null || level == null) return
        let ax = Math.floor(player.x)
        let ay = Math.floor(player.y)
        let az = Math.floor(player.z)
        btpBind(player, level, event.item, ax, ay, az, event.server)
    } catch (err) {
        console.error('[建筑预览] 左键绑定异常: ' + err)
    }
})

// 登录时扫一遍背包：修复可能残留的损坏 NBT（防止一进服就因为 null 值崩服），
// 并把已绑定凭证的"空投位置"描述行同步成 NBT 里的实际坐标（旧绑定无需重新绑定即可补上）。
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
            if (btpRepairItem(stack)) fixed++
            if (btpSyncLore(stack)) synced++
        }
        if (fixed > 0) {
            console.warn(`[建筑预览] 登录扫描修复了 ${fixed} 个物品的损坏 NBT`)
        }
        if (synced > 0) {
            console.info(`[建筑预览] 已同步 ${synced} 个凭证的绑定位置描述行`)
        }
    } catch (err) {
        console.error('[建筑预览] 登录修复扫描失败: ' + err)
    }
})
