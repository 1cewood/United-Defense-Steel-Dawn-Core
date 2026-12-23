// priority: 0
// 文件名: startup_scripts/10_tactical_support_items.js
// 内容: 空袭、增援、军团控制、真菌诱饵及便携式战术装备
// [DSH-Agent] 2026-09-24 改1次 —— 本文件只改了描述文案（激光目标指示器与建筑凭证的绑定/解绑提示），
//   具体说明见第 164 行附近的那条注释；纯注释/文案改动不计入"改N次"。

StartupEvents.registry('item', event => {
    // ==========================================
    // 空袭与火力支援
    // ==========================================
    event.create('call_fighter_strike')
        .displayName('§b呼叫：强击机快速空袭')
        .texture('minecraft:item/iron_sword')
        .color(0x00FFFF)
        .tooltip('§7启动距离: 面朝方向 §c16 §7格外开始扫射')
        .maxStackSize(1);

    event.create('call_attack_aircraft_he_strafe')
        .displayName('§6呼叫：强击机高爆弹扫射')
        .texture('minecraft:item/iron_sword')
        .color(0xFF8800)
        .tooltip('§7启动距离: 面朝方向 §c16 §7格外开始高爆扫射')
        .tooltip('§8测试用弹体与脑块重炮追加炮击完全相同')
        .maxStackSize(1);

    event.create('call_attack_helicopter_area_suppression')
        .displayName('§e呼叫：武装直升机区域压制')
        .texture('minecraft:item/iron_sword')
        .color(0xD4AF37)
        .tooltip('§7目标区域: 面朝方向 §c64 §7格外，半径 5 格轮射约 8 秒')
        .tooltip('§8每轮 3 发依次落下，共 8 轮、24 发')
        .maxStackSize(1);
    event.create('call_bomber_strike')
        .displayName('§c呼叫：水平轰炸机攻击')
        .texture('minecraft:item/iron_sword')
        .color(0xFF0000)
        .tooltip('§7启动距离: 面朝方向 §c32 §7格外开始覆盖')
        .maxStackSize(1);

    event.create('call_mortar_battery')
        .displayName('§a呼叫：迫击炮阵地打击')
        .texture('minecraft:item/iron_sword')
        .color(0x00FF00)
        .tooltip('§7启动距离: 面朝方向 §c32 §7格外开始徐进')
        .maxStackSize(1);

    event.create('call_heavy_mortar')
        .displayName('§e呼叫：大口径迫击炮打击')
        .texture('minecraft:item/iron_sword')
        .color(0xFFFF00)
        .tooltip('§7启动距离: 面朝方向 §c32 §7格外开始轰炸')
        .maxStackSize(1);

    event.create('call_joint_artillery')
        .displayName('§5呼叫：联合基地重炮徐进弹幕')
        .texture('minecraft:item/iron_sword')
        .color(0x800080)
        .tooltip('§7启动距离: 面朝方向 §c48 §7格外开始平推')
        .tooltip('§4警告：极其危险的广域杀伤火力！')
        .maxStackSize(1);

    event.create('call_minefield_ap')
        .displayName('§2呼叫：空投反步兵雷区')
        .texture('minecraft:item/iron_sword')
        .color(0x006400)
        .tooltip('§7散布范围: 面朝方向 §c32 §7至 §c92 §7格外')
        .maxStackSize(1);

    event.create('call_minefield_at')
        .displayName('§8呼叫：空投反坦克雷区')
        .texture('minecraft:item/iron_sword')
        .color(0x404040)
        .tooltip('§7散布范围: 面朝方向 §c32 §7至 §c96 §7格外')
        .maxStackSize(1);

    event.create('call_dive_bombing')
        .displayName('§6呼叫：重型航弹俯冲轰炸')
        .texture('minecraft:item/iron_sword')
        .color(0xFFA500)
        .tooltip('§7打击坐标: 面朝方向精准锁定 §c64 §7格外')
        .maxStackSize(1);

    // ==========================================
    // 空降增援
    // ==========================================
    event.create('call_airborne_squad')
        .displayName('§9呼叫：空降敢死队增援')
        .texture('minecraft:item/iron_sword')
        .color(0x0066FF)
        .tooltip('§7目标区域:您的头顶')
        .tooltip('§7空投联合基地敢死队构筑防线')
        .maxStackSize(1);

    event.create('call_airborne_elite')
        .displayName('§6呼叫：空降精英部队增援')
        .texture('minecraft:item/iron_sword')
        .color(0xFFD700)
        .tooltip('§7目标区域: 您的头顶')
        .tooltip('§7效果: 空投高阶特种部队增援')
        .maxStackSize(1);

    // ==========================================
    // 军团控制与真菌相关战术物品
    // ==========================================
    event.create('undead_killall_token')
        .displayName('§4军团肃清指令')
        .maxStackSize(64)
        .texture('minecraft:item/diamond')
        .color(0, 0xAA0000)
        .tooltip('§7所有难度下可用，呼叫联合基地战术打击部队歼灭当前波次，并获得波次奖励');

    event.create('undead_highlight_token')
        .displayName('§e军团高亮指令')
        .maxStackSize(64)
        .texture('minecraft:item/diamond')
        .color(0, 0xFFFF55)
        .tooltip('§7右键使用以呼叫轨道卫星支援，立刻扫描当前波次的所有军团生物');

    event.create('undead_stop_token')
        .displayName('§8军团停战指令')
        .maxStackSize(64)
        .texture('minecraft:item/diamond')
        .color(0, 0x555555)
        .tooltip('§7右键使用以呼叫联合基地支援，立刻强制停止当前的敌对入侵')
        .tooltip('§7最高难度下不可用！祝您旗开得胜，武运昌隆！');

    event.create('fungal_battle_standard')
        .displayName('§2真菌军旗')
        .maxStackSize(1)
        .texture('majruszsdifficulty:item/undead_battle_standard')
        .color(0, 0x44AA44)
        .tooltip('§7散发着浓烈孢子气息的战旗...')
        .tooltip('§e使用后将威胁度设为99，并在脚下生成肉囊节点。')
        .tooltip('§7击杀真菌可以减少附近敌人密度，降低区域威胁度。')
        .tooltip('§c击杀肉囊节点会释放支援孢气，增加1点威胁度。');

    // ==========================================
    // Arena 二阶段 Boss 测试道具
    // ==========================================
    event.create('arena_phase2_boss_tester')
        .displayName('§d脑块二阶段原型测试信标')
        .texture('minecraft:item/nether_star')
        .color(0, 0xAA55FF)
        .maxStackSize(1)
        .tooltip('§7右键：随机召唤一只脑块袭击二阶段原型 Boss。')
        .tooltip('§8测试用品');

    event.create('biological_spore_bait')
        .displayName('§6消耗性生物诱饵')
        .texture('minecraft:item/porkchop')
        .color(0xFF0000)
        .tooltip('§7使用后请尽快离开')
        .tooltip('§7效果: 牵引所在区块及相邻八个区块内所有非器官、非灾厄真菌生物')
        .tooltip('§7被牵引的生物获得 5 秒抗性提升 III 与 10 秒发光')
        .maxStackSize(1);

    // ==========================================
    // 今日新增：便携式战术装备
    // ==========================================
    event.create('coalition_tactical_terminal')
        .displayName('§b联合基地战术终端')
        .texture('minecraft:item/compass_00')
        .color(0, 0x66AACC)
        .maxStackSize(1)
        .tooltip('§7右键读取个人难度、每日任务、威胁度、袭击冷却与据点坐标。')
        .tooltip('§8所有信息仅对使用者可见。');

    event.create('laser_target_designator')
        // [DSH-Agent] 2026-09-24 改1次：绑定/解绑介绍改为"建筑凭证同款"（左键绑定、潜行+左键解绑）
        .displayName('§c激光目标指示器')
        .texture('minecraft:item/spyglass')
        .color(0, 0xCC3333)
        .maxDamage(32)
        .maxStackSize(1)
        .tooltip('§7主手左键：选定火力支援起始坐标（点方块取相邻格，点空气取脚下）。')
        .tooltip('§7潜行+左键：解除绑定。')
        .tooltip('§7副手持有：空袭从记录坐标起始，方向采用呼叫时的玩家朝向。')
        .tooltip('§8只能在主世界记录坐标；每次采用坐标的支援消耗 1 点耐久。')
        .tooltip('§8手持时左键不会破坏方块。')

    event.create('battlefield_lost_item_radar')
        .displayName('§e战场遗失物雷达')
        .texture('minecraft:item/recovery_compass_00')
        .color(0, 0xFFCC33)
        .maxDamage(16)
        .maxStackSize(1)
        .tooltip('§7右键扫描并高亮周围 64 格内 Corpse 模组生成的玩家遗体。')

    event.create('emergency_evac_beacon')
        .displayName('§b紧急撤离信标')
        .texture('kubejs:item/emergency_evac_beacon')
        .maxStackSize(1)
        .tooltip('§7主手右键：立即撤离至空投坐标上方 128 格。')
        .tooltip('§7倒地时：主手切换至信标，或副手持有信标，均会自动触发。')
        .tooltip('§b撤离后获得 60 秒缓降 II。')
        .tooltip('§c一次性道具；须绑定主世界专用空投坐标。');

    event.create('coalition_emergency_evac_beacon')
        .displayName('§b联合基地紧急撤离信标')
        .texture('kubejs:item/coalition_emergency_evac_beacon')
        .maxDamage(4)
        .maxStackSize(1)
        .tooltip('§7主手右键，或在倒地时持于任一手：撤离至专用空投坐标上方 128 格。')
        .tooltip('§b须绑定主世界专用空投坐标；撤离后获得 60 秒缓降 II。')
        .tooltip('§e每次成功撤离固定消耗 1 点耐久，耗尽时损毁。')
        .tooltip('§7铁砧：每颗末影珍珠和 1 级经验恢复 1 点耐久；支持经验修补。');

    // ==========================================
    // 地层空间撕裂器
    // ==========================================
    event.create('stratum_space_ripper')
        .displayName('§5地层空间撕裂器')
        .texture('kubejs:item/stratum_space_ripper')
        .maxDamage(2)
        .maxStackSize(1)
        .tooltip('§7右键：撕裂当前位置地下结构，强制植入一个半径 8 格的随机 IE 矿脉。')
        .tooltip('§d每次成功使用消耗 1 点耐久，共可使用 2 次。')
        .tooltip('§8矿脉类型从当前整合包允许的 IE 原版与自定义矿脉池中随机抽取。');

    // ==========================================
    // 油藏空间撕裂器
    // ==========================================
    event.create('oil_reservoir_ripper')
        .displayName('§5油藏空间撕裂器')
        .texture('kubejs:item/oil_reservoir_ripper')
        .maxDamage(2)
        .maxStackSize(1)
        .tooltip('§7右键：在当前位置强制植入一个半径约 8 格的随机 IP 地下储层。')
        .tooltip('§d可能会植入油层、水系、岩浆与孢子营养糊层。')
        .tooltip('§d空白区域成功使用消耗 1 点耐久，共可使用 2 次。')
        .tooltip('§c使用时若与已有 IP 储层重叠，会先删除旧储层再植入新储层，并会导致设备损坏。');

    event.create('damaged_oil_reservoir_ripper')
        .displayName('§8损坏的油藏撕裂器')
        .texture('kubejs:item/damaged_oil_reservoir_ripper')
        .maxStackSize(1)
        .tooltip('§7强制覆盖既有地下储层后损坏的空间撕裂设备。')
        .tooltip('§5锻造台修复：损坏的油藏撕裂器 + 终局凭证 + 传送核心 → 油藏空间撕裂器。');
});


// ==========================================
// 联合基地版紧急撤离信标铁砧维修
// ==========================================
ForgeEvents.onEvent('net.minecraftforge.event.AnvilUpdateEvent', event => {
    let left = event.getLeft();
    let right = event.getRight();
    if (left.isEmpty() || right.isEmpty() ||
        String(left.id) !== 'kubejs:coalition_emergency_evac_beacon' ||
        String(right.id) !== 'minecraft:ender_pearl') {
        return;
    }

    let damage = left.getDamageValue();
    let repairedPoints = Math.min(damage, right.count);
    if (repairedPoints <= 0) return;

    let output = left.copy();
    output.setDamageValue(damage - repairedPoints);
    event.setOutput(output);
    event.setCost(repairedPoints);
    event.setMaterialCost(repairedPoints);
});

// ==========================================
// 女仆抗菌甜食餐
// 注册物品；实际使用效果由 server_scripts/tactical_items_logic.js 实现。
// ==========================================
StartupEvents.registry('item', event => {
    // 完整版：2 耐久的医疗甜食工具，不作为普通食物直接进食。
    event.create('antibacterial_antidepressant_sweet_feast')
        .displayName('§6抗菌抗抑郁甜食全餐')
        .texture('minecraft:item/pumpkin_pie')
        .color(0, 0xFFD45A)
        .maxDamage(2)
        .maxStackSize(1)
        .tooltip('§7右键女仆：重置好感成长/生命属性，并重新培养至最高好感。')
        .tooltip('§7右键空气：净化真菌异常状态，获得 5 分钟生命恢复 II。')
        .tooltip('§a使用后 5 分钟内免疫真菌感染与疯狂。')
        .tooltip('§6完整制剂，可使用 2 次。');

    // 劣化版：真正的可食用物品；女仆使用时直接消耗 1 个。
    event.create('industrial_antibacterial_sweet_meal')
        .displayName('§b工业抗菌甜食餐')
        .texture('minecraft:item/pumpkin_pie')
        .color(0, 0x7FDBFF)
        .maxStackSize(64)
        .food(food => {
            food
                .hunger(8)
                .saturation(0.6)
                .alwaysEdible();
        })
        .tooltip('§7右键女仆：清空好感并恢复最低好感等级生命基准；需重新培养。')
        .tooltip('§7玩家食用：净化真菌异常状态，并获得 1 分钟真菌感染/疯狂免疫。')
        .tooltip('§4副作用：食用后获得 1 分钟凋零 I。');
});
