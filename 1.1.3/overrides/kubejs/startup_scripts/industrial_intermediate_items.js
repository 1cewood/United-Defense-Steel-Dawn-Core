// priority: 0
// 文件名: startup_scripts/40_industrial_intermediate_items.js
// 内容: 创造流体产线与机械、武器、弹药、战术序列装配中间产物

StartupEvents.registry('item', event => {
    event.create('pressurized_coal_feedstock')
        .displayName('加压煤料')
        .texture('kubejs:item/pressurized_coal_feedstock')
        .tooltip('§7高压精炼水煤浆所得，用于搅拌机直制煤油。');

    // ==========================================
    // 创造流体储罐产线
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

    // Mekanism 炼钢的二次渗碳中间产物。
    event.create('dense_carburized_iron_mixture')
        .displayName('§8蜂窝状碳铁混合物')
        .texture('kubejs:item/dense_carburized_iron_mixture')
        .maxStackSize(64)
        .tooltip('§7富集铁经高剂量碳灌注形成的蜂窝状炼钢中间物。')
        .tooltip('§8可继续灌注碳、加热辊压，或烧炼回收富集铁。');

    // ==========================================
    // 机械与重工类中间产物
    // ==========================================
    const mechItems = {
        'incomplete_cannon_wand': '加工中的加农炮法杖',
        'incomplete_creative_ammo': '加工中的创造弹药',
        'incomplete_mortar_barrel': '加工中的迫击炮管',
        'incomplete_cannon_core': '加工中的加农炮核心',
        'incomplete_laser_unit': '加工中的激光单元',
        'incomplete_precision_mechanism_lubricated': '加工中的润滑精密构件',
        'incomplete_precision_mechanism_brass': '加工中的黄铜精密构件',
        'incomplete_precision_mechanism_batch': '加工中的批量精密构件',
        'incomplete_constantan_cartridge': '加工中的康铜弹壳',
        'incomplete_ice_canister': '加工中的冰罐',
        'incomplete_data_chip_substrate': '加工中的数据芯片基底',
        'incomplete_biological_spore_bait': '加工中的生物孢子诱饵',
        'incomplete_boost_research_module': '加工中的倍率研究模块',
        'incomplete_directional_research_module': '加工中的定向研究模块',
        'incomplete_effective_research_module': '加工中的高效研究模块',
        'incomplete_enlargement_research_module': '加工中的扩容研究模块'
    };

    Object.entries(mechItems).forEach(([id, name]) => {
        event.create(id)
            .displayName(name)
            .texture(`kubejs:item/${id}`)
            .tooltip('§8序列装配中间产物');
    });

    // ==========================================
    // 武器与枪械类中间产物
    // ==========================================
    const weaponItems = {
        'incomplete_bocek': '加工中的波塞克长弓',
        'incomplete_super_star_shooter': '加工中的星星炮',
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
            .texture(`kubejs:item/${id}`)
            .tooltip('§8序列装配中间产物');
    });

    // ==========================================
    // 弹药类中间产物
    // ==========================================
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
            .texture(`kubejs:item/${id}`)
            .tooltip('§8序列装配中间产物');
    });

    // IE 弹药拆解的结构性主产物。
    // 本身无直接工业价值，仅可通过机械动力鼓风水洗以 0.01% 概率回收 1 个小撮火药。
    event.create('ammo_recycling_residue')
        .displayName('§8弹药拆解残渣')
        .texture('minecraft:item/gunpowder')
        .color(0, 0x555555)
        .tooltip('§7工业拆解弹药后留下的惰性残渣。')
        .tooltip('§8水洗时仅有极低概率回收到可用火药。');


    // Alex's Caves 恐龙组织工业增殖产线中间产物。
    event.create('abnormal_dinosaur_tissue')
        .displayName('§7异常增生恐龙组织')
        .texture('minecraft:item/beef')
        .color(0, 0xD3D3D3)
        .tooltip('§7经异常增殖处理获得的恐龙生物组织，可进一步加工为恐龙肉与骨质资源。');

    // ==========================================
    // 战术打击与控制类中间产物
    // ==========================================
    const tacticalItems = {
        'incomplete_undead_stop_token': '加工中的停战指令',
        'incomplete_undead_killall_token': '加工中的肃清指令',
        'incomplete_call_fighter_strike': '申请中的战斗机空袭',
        'incomplete_call_attack_aircraft_he_strafe': '申请中的强击机高爆弹扫射',
        'incomplete_call_attack_helicopter_area_suppression': '申请中的武装直升机区域压制',
        'incomplete_call_bomber_strike': '申请中的重型轰炸',
        'incomplete_call_mortar_battery': '申请中的迫击炮阵地打击',
        'incomplete_call_heavy_mortar': '申请中的重型迫击炮轰炸',
        'incomplete_call_joint_artillery': '申请中的联合重炮弹幕',
        'incomplete_call_minefield_ap': '布置中的反步兵雷区',
        'incomplete_call_minefield_at': '布置中的反坦克雷区',
        'incomplete_call_dive_bombing': '申请中的俯冲轰炸',
        'incomplete_call_airborne_squad': '申请中的敢死队增援',
        'incomplete_call_airborne_elite': '申请中的精英部队增援'
    };

    Object.entries(tacticalItems).forEach(([id, name]) => {
        event.create(id)
            .displayName(name)
            .texture(`kubejs:item/${id}`)
            .tooltip('§8序列装配中间产物');
    });
});
