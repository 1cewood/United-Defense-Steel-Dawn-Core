// priority: 0
// 文件名: startup_scripts/item_registry.js

StartupEvents.registry('item', event => {

    // ==========================================
    // 1. 定居点系统相关物品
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
        .texture('minecraft:item/redstone_torch') 
        .color(0, 0xFFFF55) 
        .glow(true)
        .tooltip('§7【创造/管理专属】')
        .tooltip('§7无视设施数量要求，强制将你的当前坐标设为定居点。')
        .tooltip('§c右键使用，使用后消耗。');

    // ==========================================
    // 2. 创造流体储罐产线相关物品
    // ==========================================
    event.create('creative_fluid_core')
        .displayName('§d创造流体核心')
        .texture('minecraft:item/heart_of_the_sea')
        .color(0, 0xFF00FF) 
        .glow(true)
        .tooltip('§7拥有无限流体能量的核心。');

    event.create('incomplete_creative_tank')
        .displayName('§d未完成的创造无限储罐')
        .texture('minecraft:item/bucket')
        .color(0, 0xFFAA00) 
        .tooltip('§7创造级流体容器加工流水线的中间产物。');

    event.create('broken_fluid_tank')
        .displayName('§c破损的创造流体储罐')
        .texture('minecraft:item/bucket')
        .color(0, 0x8B0000) 
        .tooltip('§7发生意外破裂的废弃储罐。');

    // ==========================================
    // 3. 每日任务与经济系统相关物品
    // ==========================================
    event.create('realtime_price_terminal')
        .displayName('§e实时物价终端')
        .texture('minecraft:item/paper')
        .color(0, 0x55FF55) 
        .glow(true)
        .tooltip('§7右键查看联合基地实时大宗物价表。');

    event.create('material_recovery_requester')
        .displayName('§6物资回收请求器')
        .texture('minecraft:item/echo_shard')
        .color(0, 0xFFAA00) 
        .glow(true)
        .tooltip('§7右键发送高频信号，强制呼叫战地回收车。');

    // ==========================================
    // 4. 流水线加工过渡物品 (独立命名版)
    // ==========================================
    
    // 【机械/重工类中间产物】 -> 橙色系，原版铁粒材质
    const mechItems = {
        'incomplete_cannon_wand': '加工中的加农炮法杖',
        'incomplete_creative_ammo': '加工中的创造弹药',
        'incomplete_mortar_barrel': '加工中的迫击炮管',
        'incomplete_cannon_core': '加工中的加农炮核心',
        'incomplete_laser_unit': '加工中的激光单元',
        'incomplete_precision_mechanism_lubricated': '加工中的润滑精密构件',
        'incomplete_constantan_cartridge': '加工中的康铜弹壳'
    };
    
    Object.entries(mechItems).forEach(([id, name]) => {
        event.create(id)
            .displayName(name) // 动态读取上方设定的独立名字
            .texture('minecraft:item/iron_nugget') 
            .color(0, 0xFFAA00) 
            .tooltip('§8序列装配中间产物'); 
    });

    // 【武器/枪械类中间产物】 -> 蓝色系，原版铁锭材质
    const weaponItems = {
        'incomplete_bocek': '加工中的波塞克长弓',
        'incomplete_aurelia_sceptre': '加工中的权杖',
        'incomplete_minigun': '加工中的迷你机枪',
        'incomplete_m2_hb': '加工中的M2重机枪',
        'incomplete_ql_1031': '加工中的QL-1031',
        'incomplete_secondary_cataclysm': '加工中的二次灾变',
        'incomplete_aa_12': '加工中的AA-12霰弹枪',
        'incomplete_javelin': '加工中的标枪导弹发射器',
        'incomplete_ntw_20': '加工中的NTW-20狙击枪',
        'incomplete_m_60': '加工中的M60机枪',
        'incomplete_rpk': '加工中的RPK轻机枪',
        'incomplete_devotion': '加工中的专注轻机枪',
        'incomplete_insidious': '加工中的阴险步枪',
        'incomplete_vector': '加工中的维克托冲锋枪',
        'incomplete_qbz_191': '加工中的Qbz-191步枪',
        'incomplete_trachelium': '加工中的左轮手枪',
        'incomplete_mk_14': '加工中的Mk14射手步枪',
        'incomplete_sentinel': '加工中的哨兵狙击枪',
        'incomplete_svd': '加工中的SVD狙击枪',
        'incomplete_m_98b': '加工中的M98B狙击枪',
        'incomplete_awm': '加工中的AWM狙击枪',
        'incomplete_igla_9k38': '加工中的9K38防空导弹发射器',
        'incomplete_m_79': '加工中的M79榴弹发射器',
        'incomplete_hunting_rifle': '加工中的猎枪',
        'incomplete_k_98': '加工中的Kar98k步枪',
        'incomplete_ak_47': '加工中的AK-47步枪',
        'incomplete_ak_12': '加工中的AK-12步枪',
        'incomplete_sks': '加工中的SKS步枪',
        'incomplete_m_4': '加工中的M4步枪',
        'incomplete_hk_416': '加工中的HK416步枪',
        'incomplete_qbz_95': '加工中的QBZ-95步枪',
        'incomplete_m_870': '加工中的M870霰弹枪',
        'incomplete_marlin': '加工中的马林杠杆步枪',
        'incomplete_rpg': '加工中的RPG火箭筒',
        'incomplete_mosin_nagant': '加工中的莫辛纳甘步枪',
        'incomplete_mp_5': '加工中的MP5冲锋枪'
    };

    Object.entries(weaponItems).forEach(([id, name]) => {
        event.create(id)
            .displayName(name)
            .texture('minecraft:item/iron_ingot') 
            .color(0, 0x5555FF) 
            .tooltip('§8序列装配中间产物');
    });

    // 【弹药类中间产物】 -> 红色系，原版火药材质
    const ammoItems = {
        'incomplete_handgun_ammo': '加工中的手枪弹药',
        'incomplete_rifle_ammo': '加工中的步枪弹药',
        'incomplete_shotgun_ammo': '加工中的霰弹枪弹药',
        'incomplete_sniper_ammo': '加工中的狙击枪弹药',
        'incomplete_heavy_ammo': '加工中的重型弹药'
    };

    Object.entries(ammoItems).forEach(([id, name]) => {
        event.create(id)
            .displayName(name)
            .texture('minecraft:item/gunpowder') 
            .color(0, 0xFF5555) 
            .tooltip('§8序列装配中间产物');
    });

});
