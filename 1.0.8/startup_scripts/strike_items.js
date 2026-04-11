StartupEvents.registry('item', event => {
    // 1. 战斗机快速空袭 (青色)
    event.create('call_fighter_strike')
        .displayName('§b呼叫：强击机快速空袭')
        .texture('minecraft:item/iron_sword')
        .color(0x00FFFF)
        .tooltip('§7启动距离: 面朝方向 §c16 §7格外开始扫射')
        .maxStackSize(1);

    // 2. 重型轰炸机洗地 (红色)
    event.create('call_bomber_strike')
        .displayName('§c呼叫：水平轰炸机攻击')
        .texture('minecraft:item/iron_sword')
        .color(0xFF0000)
        .tooltip('§7启动距离: 面朝方向 §c32 §7格外开始覆盖')
        .maxStackSize(1);

    // 3. 常规迫击炮阵地打击 (绿色)
    event.create('call_mortar_battery')
        .displayName('§a呼叫：迫击炮阵地打击')
        .texture('minecraft:item/iron_sword')
        .color(0x00FF00)
        .tooltip('§7启动距离: 面朝方向 §c32 §7格外开始徐进')
        .maxStackSize(1);

    // 4. 大口径重型迫击炮轰炸 (黄色)
    event.create('call_heavy_mortar')
        .displayName('§e呼叫：大口径迫击炮打击')
        .texture('minecraft:item/iron_sword')
        .color(0xFFFF00)
        .tooltip('§7启动距离: 面朝方向 §c32 §7格外开始轰炸')
        .maxStackSize(1);

    // 5. 联合基地重炮徐进弹幕 (紫色)
    event.create('call_joint_artillery')
        .displayName('§5呼叫：联合基地重炮徐进弹幕')
        .texture('minecraft:item/iron_sword')
        .color(0x800080)
        .tooltip('§7启动距离: 面朝方向 §c48 §7格外开始平推')
        .tooltip('§4警告：极其危险的广域杀伤火力！') // 给终极大招加个红字警告
        .maxStackSize(1);

    // 6. 空投反步兵雷区 (深绿色)
    event.create('call_minefield_ap')
        .displayName('§2呼叫：空投反步兵雷区')
        .texture('minecraft:item/iron_sword')
        .color(0x006400)
        .tooltip('§7散布范围: 面朝方向 §c32 §7至 §c92 §7格外')
        .maxStackSize(1);

    // 7. 空投反坦克雷区 (深灰色)
    event.create('call_minefield_at')
        .displayName('§8呼叫：空投反坦克雷区')
        .texture('minecraft:item/iron_sword')
        .color(0x404040)
        .tooltip('§7散布范围: 面朝方向 §c32 §7至 §c96 §7格外')
        .maxStackSize(1);

    // 8. 俯冲轰炸 (橙色)
    event.create('call_dive_bombing')
        .displayName('§6呼叫：重型航弹俯冲轰炸')
        .texture('minecraft:item/iron_sword')
        .color(0xFFA500)
        .tooltip('§7打击坐标: 面朝方向精准锁定 §c64 §7格外')
        .maxStackSize(1);
});