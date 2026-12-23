// priority: 0
// 文件名: startup_scripts/00_system_settlement_items.js
// 内容: 定居点、每日任务、难度、经济终端及通用系统物品

StartupEvents.registry('item', event => {
    // ==========================================
    // 定居点系统
    // ==========================================
    event.create('settlement_scanner')
        .displayName('§b定居点扫描仪')
        .maxStackSize(64)
        .texture('minecraft:item/spyglass')
        .color(0, 0x55FFFF)
        .tooltip('§7附近拥有超过20种科技模组方块将被视为定居点。')
        .tooltip('§7右键点击立刻启动定居点环境扫描');

    event.create('forced_settlement_beacon')
        .displayName('§e强制定居点标记信标')
        .maxStackSize(64)
        .texture('minecraft:block/redstone_torch')
        .color(0, 0xFFFF55)
        .glow(true)
        .tooltip('§7【创造/管理专属】')
        .tooltip('§7无视设施数量要求，强制将你的当前坐标设为定居点。')
        .tooltip('§c右键使用，使用后消耗。');

    event.create('portable_airdrop_beacon')
        .displayName('§7便携式空投信标')
        .maxStackSize(1)
        .texture('minecraft:block/redstone_torch')
        .color(0, 0x808080)
        .tooltip('§7右键将当前位置登记为专用空投坐标。')
        .tooltip('§e必须先登记有效定居点，且只能在主世界使用。')
        .tooltip('§8新闻空投与十分钟安全空投将优先投放至该坐标周围 3×3 范围。');

    // ==========================================
    // 每日任务与个人难度
    // ==========================================
    event.create('dailyjob_toggle_token')
        .displayName('§e每日任务调度信标')
        .maxStackSize(1)
        .texture('minecraft:block/torch')
        .color(0, 0xFFFF55)
        .tooltip('§7右键使用以开启或关闭你的每日任务接收状态。')
        .tooltip('§c关闭即记为未完成，重新开启后需完成新任务恢复资格。')
        .tooltip('§7回收车按已交货物结算，手动叫车不计入每日任务。');

    event.create('normal_token')
        .displayName('§f普通难度设定凭证')
        .maxStackSize(64)
        .texture('minecraft:item/honeycomb')
        .color(0, 0xFFFFFF)
        .tooltip('§7右键使用以将你的个人难度等级与奖励等级设定为§f普通');

    event.create('expert_token')
        .displayName('§c专家难度设定凭证')
        .maxStackSize(64)
        .texture('minecraft:item/honeycomb')
        .color(0, 0xFF5555)
        .tooltip('§7右键使用以将你的个人难度等级与奖励等级设定为§c专家');

    event.create('master_token')
        .displayName('§5大师难度设定凭证')
        .maxStackSize(64)
        .texture('minecraft:item/honeycomb')
        .color(0, 0xAA00AA)
        .tooltip('§7右键使用以将你的个人难度等级与奖励等级设定为§5大师');

    // ==========================================
    // 经济与任务终端
    // ==========================================
    event.create('realtime_price_terminal')
        .displayName('§e实时物价终端')
        .texture('minecraft:item/paper')
        .color(0, 0x55FF55)
        .glow(true)
        .tooltip('§7右键分页查看非×1.0物资报价；蹲下查看本车锁定报价。');

    event.create('material_recovery_requester')
        .displayName('§6物资回收请求器')
        .texture('minecraft:item/echo_shard')
        .color(0, 0xFFAA00)
        .glow(true)
        .tooltip('§7在主世界右键呼叫战地回收车。')
        .tooltip('§7进行中的普通每日任务立即判定超时。')
        .tooltip('§7已有回收车会立即尝试结算，结算完成后才能派新车。')
        .tooltip('§7道具召来的回收车照常结算，不计入每日任务完成。')
        .tooltip('§7首次呼叫有20%概率惊扰菌群，连续呼叫必定惊扰。')
        .tooltip('§7完成击杀、救援人质、坠机或尸体回收任务可解除连续呼叫。')
        .tooltip('§7托盘与包装流体计分；所有交货不返还，×0计0分。')
        .tooltip('§7单品超过50分直接换颗粒、不进总分；奖励档位余分也换颗粒。');

    // ==========================================
    // 禁用物品占位符
    // ==========================================
    event.create('banned_item_placeholder')
        .displayName('§c被整合包禁用的物品')
        .maxStackSize(64)
        .texture('alexscaves:item/guano')
        .tooltip('§7由于破坏平衡或存在已知Bug，该物品已被统帅部列为违禁品。')
        .tooltip('§e你可以将其放在工作台中，分解为一坨粪便以发泄情绪。');
});
