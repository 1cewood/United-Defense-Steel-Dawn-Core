// 文件名: server_scripts/military_and_industry.js

ServerEvents.recipes(event => {
    // ==========================================
    // 1. 全局清理 (Global Removals)
    // ==========================================
    const idsToRemove = [
        'create_tank_defenses:coke_coal_craft',
        'create_tank_defenses:steel_mixing',
        'immersiveengineering:jei_bucket_coal_fluid',
        'superbwarfare:wheel',
        'superbwarfare:large_motor',
        'superbwarfare:mortar_barrel',
        'superbwarfare:cannon_core',
        'superbwarfare:battery',
        'superbwarfare:cell',
        'superbwarfare:perk/he_bullet',
        'superbwarfare:large_propeller',
        'superbwarfare:motor',
        'superbwarfare:laser_unit',
        'createbigcannons:cannon_crafting_wand',
        'superbwarfare:compat/create/mixing/high_energy_explosives',
        'superbwarfare:high_energy_explosives',
        'superbwarfare:sniper_ammo',
        'superbwarfare:heavy_ammo',
        'mekanism:crushing/flint_to_gunpowder',
        'superbwarfare:bocek_smithing',
        'superbwarfare:aa_12_smithing',
        'superbwarfare:javelin_smithing',
        'superbwarfare:super_star_shooter_smithing',
        'superbwarfare:minigun_smithing',
        'superbwarfare:m_2_hb',
        'superbwarfare:m_2_hb_smithing',
        'mekanism_turrets:advanced_laser_turret',
        'mekanism_turrets:elite_laser_turret',
        'mekanism_turrets:ultimate_laser_turret',
        'superbwarfare:ql_1031_smithing',
        'superbwarfare:secondary_cataclysm_smithing',
        'superbwarfare:m_60_smithing',
        'superbwarfare:rpk_smithing',
        'superbwarfare:devotion_smithing',
        'superbwarfare:insidious_smithing',
        'superbwarfare:vector_smithing',
        'superbwarfare:qbz_191_smithing',
        'superbwarfare:dps_generator_deployer',
        // 0.8.9 沼气发电机发电量过高：取消制造，仅保留高价值奖励获取
        'superbwarfare:biogas_generator',
        'superbwarfare:killing_tally',
        'superbwarfare:trachelium_smithing',
        'superbwarfare:ak_47_smithing',
        'superbwarfare:ak_12_smithing',
        'superbwarfare:sks_smithing',
        'superbwarfare:m_4_smithing',
        'superbwarfare:hk_416_smithing',
        'superbwarfare:qbz_95_smithing',
        'superbwarfare:ntw_20_smithing',
        'superbwarfare:rpg_smithing',
        'superbwarfare:m_870_smithing',
        'superbwarfare:mk_14_smithing',
        'superbwarfare:marlin_smithing',
        'superbwarfare:k_98_smithing',
        'superbwarfare:m_79_smithing',
        'superbwarfare:hunting_rifle_smithing',
        'superbwarfare:sentinel_smithing',
        'superbwarfare:m_98b_smithing',
        'superbwarfare:mosin_nagant_smithing',
        'superbwarfare:svd_smithing',
        'superbwarfare:awm_smithing',
        'superbwarfare:igla_9k38_smithing',
        'superbwarfare:mp_5_smithing',
        // Spore 相关移除
        'spore:cdu',
        'spore:ice_canister',
        'superbwarfare:coal_iron_powder',
        // 火把大师
        'torchmaster:mega_torch',
        'torchmaster:megatorch',
        // Mekanism 栅栏
        'mekanism_turrets:electric_fence'
    ]
    idsToRemove.forEach(id => event.remove({ id: id }));
    
    // 针对 output 的移除
    const outputsToRemove = [
        'superbwarfare:wheel',
        'superbwarfare:perk/he_bullet',
        'superbwarfare:large_motor',
        'superbwarfare:mortar_barrel',
        'superbwarfare:cannon_core',
        'superbwarfare:battery',
        'superbwarfare:cell',
        'superbwarfare:large_propeller',
        'superbwarfare:motor',
        'superbwarfare:laser_unit',
        'superbwarfare:biogas_generator',
        // 卓越材料包改为高价值九宫格合成，移除原版/兼容配方
        'superbwarfare:superb_material_pack',
        'createbigcannons:cannon_crafting_wand',
        'spore:cdu',
        'spore:ice_canister',
        'superbwarfare:coal_iron_powder',
        'torchmaster:mega_torch'
    ]
    outputsToRemove.forEach(item => event.remove({ output: item }));

    // ==========================================
    // 2. 机械动力合成 (Mechanical Crafting) - 战争机器
    // ==========================================

    // SW: 车轮
    event.recipes.create.mechanical_crafting('2x superbwarfare:wheel', [
        'AAAAA', 'AI IA', 'A I A', 'AI IA', 'AAAAA'
    ], { A: 'create:andesite_alloy', I: 'minecraft:iron_ingot' }).id('kubejs:mechanical/sw_wheel');

    // SW: 大型电动机
    event.recipes.create.mechanical_crafting('4x superbwarfare:large_motor', [
        'RCCCR', 'CMMMC', 'CMBMC', 'CMMMC', 'RCCCR'
    ], {
        R: 'minecraft:redstone_block', C: 'minecraft:copper_block',
        M: 'immersiveengineering:wirecoil_electrum', B: '#forge:batteries'
    }).id('kubejs:mechanical/sw_large_motor');

    // SW: 大型螺旋桨
    event.recipes.create.mechanical_crafting('3x superbwarfare:large_propeller', [
        '  S  ', '  S  ', 'SSCSS', '  S  ', '  S  '
    ], { C: 'superbwarfare:cemented_carbide_block', S: '#forge:plates/steel' }).id('kubejs:mechanical/sw_large_propeller');

    // Torchmaster: 巨型火把
    event.recipes.create.mechanical_crafting('torchmaster:megatorch', [
        'SSS', 'RLR', 'PPP', 'MGM', 'PPP'
    ], {
        S: 'immersiveengineering:coke',
        R: 'alexscaves:radon_lamp_white', L: 'alexscaves:tesla_bulb',
        P: 'immersiveengineering:treated_wood_horizontal',
        M: 'alexscaves:amber', G: 'alexscaves:ambersol'
    }).id('kubejs:mechanical/megatorch');

    // ==========================================
    // 3. 序列组装 (Sequenced Assembly) - 军工流水线
    // ==========================================

    // 火炮加工手杖
    let trans_wand = 'kubejs:incomplete_cannon_wand'
    event.recipes.create.sequenced_assembly(['createbigcannons:cannon_crafting_wand'], 'superbwarfare:tungsten_rod', [
        event.recipes.create.deploying(trans_wand, [trans_wand, 'alexscaves:tectonic_shard']),
        event.recipes.create.filling(trans_wand, [trans_wand, Fluid.of('minecraft:lava', 250)]),
        event.recipes.create.deploying(trans_wand, [trans_wand, 'alexscaves:occult_gem']),
        event.recipes.create.filling(trans_wand, [trans_wand, Fluid.of('alexscaves:acid', 250)])
    ]).transitionalItem(trans_wand).loops(1).id('kubejs:seq/cannon_wand');

    // 创造机炮弹药箱 (128次循环)
    let trans_ammo = 'kubejs:incomplete_creative_ammo'
    event.recipes.create.sequenced_assembly(['createbigcannons:creative_autocannon_ammo_container'], 'createbigcannons:autocannon_ammo_container', [
        event.recipes.create.deploying(trans_ammo, [trans_ammo, 'immersiveengineering:gunpowder_barrel']),
        event.recipes.create.deploying(trans_ammo, [trans_ammo, 'create:brass_block']),
        event.recipes.create.deploying(trans_ammo, [trans_ammo, 'createbigcannons:impact_fuze']),
        event.recipes.create.deploying(trans_ammo, [trans_ammo, 'createbigcannons:timed_fuze']),
        event.recipes.create.deploying(trans_ammo, [trans_ammo, 'createbigcannons:proximity_fuze'])
    ]).transitionalItem(trans_ammo).loops(512).id('kubejs:seq/creative_ammo');

    // 迫击炮管
    let trans_barrel = 'kubejs:incomplete_mortar_barrel'
    event.recipes.create.sequenced_assembly([
        Item.of('superbwarfare:mortar_barrel').withChance(80.0),
        Item.of('mekanism:ingot_steel').withChance(5.0),
        Item.of('minecraft:iron_ingot').withChance(5.0),
        Item.of('minecraft:green_dye').withChance(5.0),
        Item.of('mekanism:dust_steel').withChance(5.0)
    ], '#forge:ingots/steel', [
        event.recipes.create.filling(trans_barrel, [trans_barrel, Fluid.of('minecraft:water', 100)]),
        event.recipes.create.pressing(trans_barrel, trans_barrel),
        event.recipes.create.deploying(trans_barrel, [trans_barrel, 'minecraft:green_dye'])
    ]).transitionalItem(trans_barrel).loops(4).id('kubejs:seq/mortar_barrel');

    // 火炮核心
    let trans_core = 'kubejs:incomplete_cannon_core'
    event.recipes.create.sequenced_assembly(['superbwarfare:cannon_core'], 'superbwarfare:cemented_carbide_action', [
        event.recipes.create.deploying(trans_core, [trans_core, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_core, [trans_core, 'mekanism:alloy_reinforced']),
        event.recipes.create.pressing(trans_core, trans_core),
        event.recipes.create.deploying(trans_core, [trans_core, '#forge:ingots/steel']),
        event.recipes.create.deploying(trans_core, [trans_core, '#forge:ingots/steel']),
        event.recipes.create.deploying(trans_core, [trans_core, '#forge:ingots/steel'])
    ]).transitionalItem(trans_core).loops(1).id('kubejs:seq/cannon_core');

    // 激光单元
    let trans_laser = 'kubejs:incomplete_laser_unit'
    event.recipes.create.sequenced_assembly([Item.of('superbwarfare:laser_unit', 3)], 'mekanism:laser', [
        event.recipes.create.deploying(trans_laser, [trans_laser, 'mekanism:hdpe_sheet']),
        event.recipes.create.deploying(trans_laser, [trans_laser, 'minecraft:amethyst_shard']),
        event.recipes.create.deploying(trans_laser, [trans_laser, 'mekanism:hdpe_sheet']),
        event.recipes.create.filling(trans_laser, [trans_laser, Fluid.of('alexscaves:acid', 100)])
    ]).transitionalItem(trans_laser).loops(1).id('kubejs:seq/laser_unit');

    // 传奇/卓越武器: Bocek, Super Star Shooter, M134, M2 重机枪
    // 武器序列装配附加成本：保留原 loops，以下附加材料随每次循环消耗。
    // Legendary / Virtual / Superb -> Medium Armament Module + 3x Epic Material Pack / loop
    // Epic                         -> Light Armament Module + 3x Rare Material Pack / loop
    // Rare                         -> IE Heavy Engineering + 3x Common Material Pack / loop
    // Common                       -> IE Light Engineering + 3x #forge:ingots/steel / loop
    let trans_bocek = 'kubejs:incomplete_bocek'
    event.recipes.create.sequenced_assembly('superbwarfare:bocek', 'superbwarfare:bocek_blueprint', [
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'mekanism:electric_bow']),
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'superbwarfare:virtual_material_pack']),
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'superbwarfare:virtual_material_pack']),
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'superbwarfare:virtual_material_pack'])
    ]).transitionalItem(trans_bocek).loops(1).id('kubejs:seq/bocek');

    // 0.8.9 已删除海月权杖，改为新版 Super Star Shooter。
    // 星星炮使用独立的序列装配中间产物，禁止继续复用旧海月权杖的过渡物品。
    // 消耗与 0.8.9 原版锻造配方一致：Superb Material Pack + Medium Armament Module。
    let trans_super_star_shooter = 'kubejs:incomplete_super_star_shooter'
    event.recipes.create.sequenced_assembly('superbwarfare:super_star_shooter', 'superbwarfare:super_star_shooter_blueprint', [
        event.recipes.create.deploying(trans_super_star_shooter, [trans_super_star_shooter, 'superbwarfare:superb_material_pack']),
        event.recipes.create.deploying(trans_super_star_shooter, [trans_super_star_shooter, 'superbwarfare:heavy_armament_module']),
        event.recipes.create.deploying(trans_super_star_shooter, [trans_super_star_shooter, 'superbwarfare:superb_material_pack']),
        event.recipes.create.deploying(trans_super_star_shooter, [trans_super_star_shooter, 'superbwarfare:heavy_armament_module']),
        event.recipes.create.deploying(trans_super_star_shooter, [trans_super_star_shooter, 'superbwarfare:superb_material_pack'])
    ]).transitionalItem(trans_super_star_shooter).loops(4).id('kubejs:seq/super_star_shooter');

    let trans_mini = 'kubejs:incomplete_minigun'
    event.recipes.create.sequenced_assembly('superbwarfare:minigun', 'superbwarfare:minigun_blueprint', [
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:large_motor']),
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:heavy_armament_module']),
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:heavy_armament_module']),
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_mini).loops(2).id('kubejs:seq/minigun');

    let trans_m2 = 'kubejs:incomplete_m2_hb'
    event.recipes.create.sequenced_assembly('superbwarfare:m_2_hb', 'superbwarfare:m_2_hb_blueprint', [
        event.recipes.create.deploying(trans_m2, [trans_m2, 'mekanism:enriched_refined_obsidian']),
        event.recipes.create.deploying(trans_m2, [trans_m2, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_m2, [trans_m2, 'mekanism:alloy_atomic']),
        event.recipes.create.deploying(trans_m2, [trans_m2, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_m2, [trans_m2, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_m2, [trans_m2, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_m2).loops(1).id('kubejs:seq/m2_hb');

    // 精密构件 (100% 成功率 - 润滑油版) - 已修正输入和过渡物品的冲突
    let trans_mech = 'kubejs:incomplete_precision_mechanism_lubricated';
    event.recipes.create.sequenced_assembly(
        [Item.of('create:precision_mechanism').withChance(100.0)], 'immersiveengineering:plate_duroplast', [
        event.recipes.create.deploying(trans_mech, [trans_mech, 'create:cogwheel']),
        event.recipes.create.deploying(trans_mech, [trans_mech, 'create:large_cogwheel']),
        event.recipes.create.deploying(trans_mech, [trans_mech, 'minecraft:iron_ingot']),
        event.recipes.create.filling(trans_mech, [trans_mech, Fluid.of('immersivepetroleum:lubricant', 25)])
    ]).transitionalItem(trans_mech).loops(5).id('kubejs:sequenced/precision_mechanism_lubricated');

    // 精密构件：黄铜板替代金板的平行路线。
    // 除基础材料换成 create:brass_sheet 外，序列、循环次数、产出概率与废料比例/内容
    // 完全照抄原版配方
    // (create-1.20.1-6.0.8.jar!/data/create/recipes/sequenced_assembly/precision_mechanism.json)。
    // 使用专属过渡物品，避免与 Create 的 incomplete_precision_mechanism 相互串味。
    let trans_mech_brass = 'kubejs:incomplete_precision_mechanism_brass';
    event.recipes.create.sequenced_assembly(
        [
            Item.of('create:precision_mechanism').withChance(120.0),
            Item.of('create:golden_sheet').withChance(8.0),
            Item.of('create:andesite_alloy').withChance(8.0),
            Item.of('create:cogwheel').withChance(5.0),
            Item.of('minecraft:gold_nugget').withChance(3.0),
            Item.of('create:shaft').withChance(2.0),
            Item.of('create:crushed_raw_gold').withChance(2.0),
            Item.of('minecraft:iron_ingot'),
            Item.of('minecraft:clock')
        ], 'create:brass_sheet', [
        event.recipes.create.deploying(trans_mech_brass, [trans_mech_brass, 'create:cogwheel']),
        event.recipes.create.deploying(trans_mech_brass, [trans_mech_brass, 'create:large_cogwheel']),
        event.recipes.create.deploying(trans_mech_brass, [trans_mech_brass, '#forge:nuggets/iron'])
    ]).transitionalItem(trans_mech_brass).loops(5).id('kubejs:sequenced/precision_mechanism_brass_sheet');

    // 批量精密构件以琥珀金板起步，每轮依次安装金粒、黄铜板、电子管和大齿轮。
    // 循环五次，100% 产出 4 个。
    let trans_mech_batch = 'kubejs:incomplete_precision_mechanism_batch';
    event.recipes.create.sequenced_assembly(
        [Item.of('create:precision_mechanism', 4).withChance(100.0)], '#forge:plates/electrum', [
        event.recipes.create.deploying(trans_mech_batch, [trans_mech_batch, 'minecraft:gold_nugget']),
        event.recipes.create.deploying(trans_mech_batch, [trans_mech_batch, 'create:brass_sheet']),
        event.recipes.create.deploying(trans_mech_batch, [trans_mech_batch, 'create:electron_tube']),
        event.recipes.create.deploying(trans_mech_batch, [trans_mech_batch, 'create:large_cogwheel'])
    ]).transitionalItem(trans_mech_batch).loops(5).id('kubejs:sequenced/precision_mechanism_batch');

    // ==========================================
    // 4. 重工业制造 (Heavy Industry Processing)
    // ==========================================

    // 机炮弹壳 (康铜板)
    let trans_constantan = 'kubejs:incomplete_constantan_cartridge';
    event.recipes.create.sequenced_assembly([Item.of('createbigcannons:autocannon_cartridge_sheet', 32)], 'immersiveengineering:plate_constantan', [
        event.recipes.create.filling(trans_constantan, [trans_constantan, Fluid.of('minecraft:lava', 10)]),
        event.recipes.create.cutting(trans_constantan, trans_constantan),
        event.recipes.create.cutting(trans_constantan, trans_constantan),
        event.recipes.create.cutting(trans_constantan, trans_constantan),
        event.recipes.create.pressing(trans_constantan, trans_constantan)
    ]).transitionalItem(trans_constantan).loops(1).id('kubejs:seq/constantan_cartridge');

    //火药回收
    event.shapeless('4x minecraft:gunpowder', ['create_tank_defenses:gunpowderbag']).id('kubejs:crafting/firework1');
    event.shapeless('4x minecraft:gunpowder', ['immersiveengineering:gunpowder_barrel']).id('kubejs:crafting/firework2');
    // 高能炸药 (各类配方)
    // IE 灌装机与 Create 注液器的单固体材料配方保持完全一致。
    event.recipes.create.filling('8x superbwarfare:high_energy_explosives', ['createbigcannons:nitropowder', Fluid.of('immersivepetroleum:napalm', 100)]).id('kubejs:filling/high_energy_explosives');
    event.recipes.create.filling('3x superbwarfare:high_energy_explosives', ['createbigcannons:nitropowder', Fluid.of('immersivepetroleum:diesel', 100)]).id('kubejs:create/filling/high_energy_explosives_from_diesel');
    event.recipes.create.filling('superbwarfare:high_energy_explosives', ['immersivepetroleum:petcoke_dust', Fluid.of('immersivepetroleum:napalm', 10)]).id('kubejs:create/filling/high_energy_explosives_from_petcoke_napalm');
    // 汽油直供的快速炸药路线：省去先制凝固汽油的中间步骤，以氧化铁粉作为固体反应剂。
    event.recipes.create.mixing(
        '10x superbwarfare:high_energy_explosives',
        [
            'createbigcannons:nitropowder',
            '#forge:dusts/iron_oxide',
            Fluid.of('immersivepetroleum:gasoline', 100)
        ]
    ).heated().id('kubejs:create/mixing/high_energy_explosives_from_gasoline');
    // 旧焦炭工作台路线作为存档兼容保底，产能降为新硝化火药粉路线的一半。
    event.shapeless('4x superbwarfare:high_energy_explosives', ['4x minecraft:gunpowder', 'createbigcannons:nitropowder', '4x mekanism:dust_lithium']).id('kubejs:crafting/super_explosives_napalm_v2');
    event.shapeless('2x superbwarfare:high_energy_explosives', ['4x minecraft:gunpowder', '1x immersiveengineering:dust_coke', '4x mekanism:dust_lithium']).id('kubejs:shapeless/explosives_nitro');
    event.shapeless('6x superbwarfare:high_energy_explosives', ['4x minecraft:gunpowder', '3x immersiveengineering:dust_coke', '2x createbigcannons:nitropowder']).id('kubejs:shapeless/explosives_nitro2');
    event.shapeless('8x superbwarfare:high_energy_explosives', ['4x minecraft:gunpowder', '3x immersiveengineering:dust_hop_graphite', '2x createbigcannons:nitropowder']).id('kubejs:shapeless/explosives_nitro2_hop_graphite');
    event.shapeless('3x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', '1x immersiveengineering:dust_coke', '3x alexscaves:moth_dust']).id('kubejs:shapeless/explosives_nitro3');
    event.shapeless('4x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', '1x immersiveengineering:dust_coke', '3x immersivepetroleum:petcoke_dust']).id('kubejs:shapeless/explosives_nitro4');
    event.shapeless('3x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', '1x immersiveengineering:dust_coke', '3x alexscaves:marine_snow']).id('kubejs:shapeless/explosives_nitro5');

    // 新硝化火药粉工作台路线：保留原火药与辅料数量，以硝化火药粉替代焦炭粉。
    event.shapeless('6x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', 'createbigcannons:nitropowder', '3x alexscaves:moth_dust']).id('kubejs:shapeless/high_energy_explosives_nitropowder_moth_dust');
    event.shapeless('8x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', 'createbigcannons:nitropowder', '3x immersivepetroleum:petcoke_dust']).id('kubejs:shapeless/high_energy_explosives_nitropowder_petcoke');
    event.shapeless('6x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', 'createbigcannons:nitropowder', '3x alexscaves:marine_snow']).id('kubejs:shapeless/high_energy_explosives_nitropowder_marine_snow');

    // Mekanism 低产基础路线。
    event.recipes.mekanismPurifying(
        'superbwarfare:high_energy_explosives',
        'createbigcannons:nitropowder',
        { gas: 'mekanism:oxygen', amount: 50 }
    ).id('kubejs:mekanism/purifying/nitropowder_to_high_energy_explosives');
    event.recipes.mekanism.metallurgic_infusing(
        'superbwarfare:high_energy_explosives',
        'createbigcannons:nitropowder',
        '80x mekanism:carbon'
    ).id('kubejs:mekanism/infusing/nitropowder_to_high_energy_explosives');

    // Mekanism PRC：凝固汽油产能为普通汽油/柴油的两倍，钠路线为氧气路线的两倍。
    const highExplosivePrcRecipes = [
        { id: 'oxygen_napalm', fluid: 'immersivepetroleum:napalm', gas: 'mekanism:oxygen', count: 16 },
        { id: 'oxygen_gasoline', fluid: 'immersivepetroleum:gasoline', gas: 'mekanism:oxygen', count: 8 },
        { id: 'oxygen_diesel', fluid: 'immersivepetroleum:diesel', gas: 'mekanism:oxygen', count: 8 },
        { id: 'sodium_napalm', fluid: 'immersivepetroleum:napalm', gas: 'mekanism:sodium', count: 32 },
        { id: 'sodium_gasoline', fluid: 'immersivepetroleum:gasoline', gas: 'mekanism:sodium', count: 16 },
        { id: 'sodium_diesel', fluid: 'immersivepetroleum:diesel', gas: 'mekanism:sodium', count: 16 }
    ];
    highExplosivePrcRecipes.forEach(recipe => {
        // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { ingredient: { item: 'createbigcannons:nitropowder' } },
        //     fluidInput: { amount: 100, fluid: recipe.fluid },
        //     gasInput: { amount: 50, gas: recipe.gas },
        //     itemOutput: { item: 'superbwarfare:high_energy_explosives', count: recipe.count },
        //     duration: recipe.gas === 'mekanism:sodium' ? 300 : 200,
        //     energyRequired: recipe.gas === 'mekanism:sodium' ? 4000 : 2000
        // }).id(`kubejs:mekanism/prc/high_energy_explosives_${recipe.id}`);
        event.custom({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { item: 'createbigcannons:nitropowder' } },
            fluidInput: { amount: 100, fluid: recipe.fluid },
            gasInput: { amount: 50, gas: recipe.gas },
            itemOutput: { item: 'superbwarfare:high_energy_explosives', count: recipe.count },
            duration: recipe.gas === 'mekanism:sodium' ? 300 : 200,
            energyRequired: recipe.gas === 'mekanism:sodium' ? 4000 : 2000
        }).id(`kubejs:mekanism/prc/high_energy_explosives_${recipe.id}`);
    });

    // Mekanism PRC：木炭粉经硫酸气体处理制火棉，必须压块后才能回制火药。
    // 3 火棉 -> 1 压实火棉 -> 最高档 16 火药；48/64 木炭粉制 1 火棉，
    // 最终为 9/12 木炭粉制 1 火药。输入不超过单槽 64 个，保留全部回制倍率。
    [
        { id: 'gasoline', fluid: 'immersivepetroleum:gasoline', charcoal: 48 },
        { id: 'diesel', fluid: 'immersivepetroleum:diesel', charcoal: 64 }
    ].forEach(recipe => {
        event.custom({
            type: 'mekanism:reaction',
            itemInput: { amount: recipe.charcoal, ingredient: { tag: 'forge:dusts/charcoal' } },
            fluidInput: { amount: 100, fluid: recipe.fluid },
            gasInput: { amount: 50, gas: 'mekanism:sulfuric_acid' },
            itemOutput: { item: 'createbigcannons:guncotton', count: 1 },
            duration: 200,
            energyRequired: 2000
        }).id(`kubejs:mekanism/prc/guncotton_from_charcoal_${recipe.id}`);
    });

    // 合成燃料与油化工
    event.recipes.mekanismPurifying('immersivepetroleum:bitumen', 'minecraft:coal_block', {gas: 'mekanism:ethene', amount: 2});
    // 沥青仅用于回收痕量原油，避免煤炭/毒膏经沥青路线绕过油井形成主产能。
    event.recipes.create.compacting(
        Fluid.of('immersivepetroleum:crudeoil', 25),
        '2x immersivepetroleum:bitumen'
    ).superheated().id('kubejs:create/compacting/bitumen_trace_crudeoil');
    event.recipes.mekanism.enriching('mekanism:dust_charcoal', 'immersivepetroleum:bitumen').id('kubejs:enriching/bitumen_to_charcoal');

    // 焦煤与杂酚油转换
    event.shapeless('immersiveengineering:coal_coke', ['create_tank_defenses:coke_coal']);
    event.recipes.create.mixing([Fluid.of('immersiveengineering:creosote', 100), 'create_tank_defenses:ash_pile'], [Fluid.of('create_tank_defenses:creosote_oil', 100), 'minecraft:sugar']);

    // Create：3 份煤炭热压得到 1 份焦煤；每份煤炭产出 25 mB CTD 杂酚油。
    event.recipes.create.compacting(
        [
            'create_tank_defenses:coke_coal',
            Fluid.of('create_tank_defenses:creosote_oil', 75)
        ],
        '3x minecraft:coal'
    ).heated().id('kubejs:create/compacting/coal_to_coke_and_creosote_oil');

    // Create：1 个煤炭块按 9 份煤炭折算，得到 3 份焦煤和 225 mB 杂酚油。
    event.recipes.create.compacting(
        [
            '3x create_tank_defenses:coke_coal',
            Fluid.of('create_tank_defenses:creosote_oil', 225)
        ],
        'minecraft:coal_block'
    ).heated().id('kubejs:create/compacting/coal_block_to_coke_and_creosote_oil');

    // IP 焦炭塔：16 份煤炭批量焦化，保持 IE 焦炉的 1:1 焦煤产率。
    // 焦炭塔会在排液前积压至多 64 批产物流体，因此单批流体必须不超过 125 mB；
    // 四条焦煤路线单批杂酚油为 100/60/100/60 mB，最大积压 6400 mB，给 8000 mB 塔室留余量。
    // 耗时规则（time / energy 均为"每个固体输入"的数值）：
    //   JEI 显示的 IF/t = energy / time；JEI 耗时 = 固体输入数 × (time + 7) / 20 秒。
    //   下方石油焦沿用原规则；四条焦煤路线普通 time=4、强化 time=2，固体利用率相同。

    // IP 原生石油焦配方重算时耗：2 份沥青 + 125 mB 水 -> 2 份石油焦。
    // 2 个固体 = 4 秒 ≤ 30 秒 → 512 IF/t、每个固体 2 秒（time 33，energy 16896，JEI 耗时 4.0 秒）。
    event.remove({ id: 'immersivepetroleum:coking/petcoke' });
    event.custom({
        type: 'immersivepetroleum:coker',
        input: {
            base_ingredient: { tag: 'forge:bitumen' },
            count: 2
        },
        inputfluid: { amount: 125, tag: 'minecraft:water' },
        result: { count: 2, item: 'immersivepetroleum:petcoke' },
        resultfluid: { amount: 27, fluid: 'immersivepetroleum:diesel_sulfur' },
        time: 33,
        energy: 16896
    }).id('kubejs:ip/coker/petcoke');

    // 普通煤炭：16 煤炭 → 16 焦煤，100 mB 烟道气；加工阶段 1024 IF/t。
    event.custom({
        "type": "immersivepetroleum:coker",
        "input": {
            "base_ingredient": {
                "tag": "kubejs:coker_coal"
            },
            "count": 16
        },
        "inputfluid": {
            "amount": 100,
            "tag": "immersivetechnology:flue_gas"
        },
        "result": {
            "count": 16,
            "item": "immersiveengineering:coal_coke"
        },
        "resultfluid": {
            "amount": 100,
            "fluid": "immersiveengineering:creosote"
        },
        "time": 4,
        "energy": 4096
    }).id('kubejs:ip/coker/coal_to_ie_coke_and_creosote_batch');

    // 普通木炭：16 木炭 → 12 焦煤，100 mB 烟道气；加工阶段 256 IF/t。
    event.custom({
        "type": "immersivepetroleum:coker",
        "input": {
            "base_ingredient": {
                "tag": "forge:charcoal"
            },
            "count": 16
        },
        "inputfluid": {
            "amount": 100,
            "tag": "immersivetechnology:flue_gas"
        },
        "result": {
            "count": 12,
            "item": "immersiveengineering:coal_coke"
        },
        "resultfluid": {
            "amount": 60,
            "fluid": "immersiveengineering:creosote"
        },
        "time": 4,
        "energy": 1024
    }).id('kubejs:ip/coker/charcoal_to_ie_coke_and_creosote_batch');

    // 强化煤炭块：16 煤炭块 → 16 焦煤块，保持煤炭 1:1 利用率；2048 IF/t。
    // 块按 9 个折算：加工阶段当量吞吐为普通路线 18 倍，JEI 耗时口径为 11 倍；整塔产速需实测。
    event.custom({
        "type": "immersivepetroleum:coker",
        "input": {
            "base_ingredient": {
                "tag": "forge:storage_blocks/coal"
            },
            "count": 16
        },
        "inputfluid": {
            "amount": 64,
            "tag": "kubejs:coal_fluid"
        },
        "result": {
            "count": 16,
            "item": "immersiveengineering:coke"
        },
        "resultfluid": {
            "amount": 100,
            "fluid": "immersiveengineering:creosote"
        },
        "time": 2,
        "energy": 4096
    }).id('kubejs:ip/coker/coal_fluid_boosted_coal_batch');

    // 强化木炭块：16 木炭块 → 12 焦煤块，保持木炭 3:4 利用率；1024 IF/t。
    // 块按 9 个折算：加工阶段当量吞吐为普通路线 18 倍，JEI 耗时口径为 11 倍；整塔产速需实测。
    event.custom({
        "type": "immersivepetroleum:coker",
        "input": {
            "base_ingredient": {
                "tag": "forge:storage_blocks/charcoal"
            },
            "count": 16
        },
        "inputfluid": {
            "amount": 64,
            "tag": "kubejs:coal_fluid"
        },
        "result": {
            "count": 12,
            "item": "immersiveengineering:coke"
        },
        "resultfluid": {
            "amount": 60,
            "fluid": "immersiveengineering:creosote"
        },
        "time": 2,
        "energy": 2048
    }).id('kubejs:ip/coker/coal_fluid_boosted_charcoal_batch');

    // IE 装瓶机：空桶只能使用 1000 mB CTD 煤炭流体灌装为煤炭流体桶。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: { item: 'minecraft:bucket' },
        results: [
            { item: 'create_tank_defenses:coal_fluid_bucket' }
        ],
        fluid: { amount: 1000, tag: 'kubejs:coal_fluid' }
    }).id('kubejs:ie/bottling/coal_fluid_bucket_exact');

    // =========================================================
    // 电弧炉批量焦化与炼钢
    //
    // 定位：焦炉/高炉的"大批量"替代路线，副产物仅为炉渣。
    // 主料为压缩块（2 煤炭块 = 18 煤 / 2 铁块 = 18 铁），一次 21 产出，
    // 对单质基准产率 +1/6，补偿放弃的杂酚油副产物。
    //
    // 基准对照：
    //   焦煤 —— IE 焦炉 1:1（外加 500 mB 杂酚油/煤）；
    //           IP 焦炭塔 16 -> 16（外加 8000 mB 杂酚油）。
    //   钢锭 —— IE 高炉 1 铁 + 1 焦煤 -> 1 钢锭（外加矿渣）。
    //
    // 电弧炉配方属于 immersiveengineering:arc_furnace 类型，两种高炉与焦炉
    // 都不会读取它，因此完全不影响原有炉子的产率与配方表。
    // =========================================================

    // 焦化：2 煤炭块（=18 煤）+ 1 红石粉（占位/增产辅料）-> 21 IE 焦煤 + 炉渣。
    // 21/18 ≈ 1.167 : 1，高于焦炉的 1:1 与焦炭塔的 16:16。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'immersiveengineering:coal_coke', count: 21 }
        ],
        input: { base_ingredient: { item: 'minecraft:coal_block' }, count: 2 },
        additives: [
            { base_ingredient: { item: 'minecraft:redstone' }, count: 1 }
        ],
        slag: { item: 'immersiveengineering:slag' },
        time: 200,
        energy: 204800
    }).id('kubejs:ie/arc_furnace/coal_to_coke_batch');

    // 炼钢：2 铁块（=18 铁）+ 4 焦煤粉（还原剂）-> 18 IE 钢锭 + 炉渣。
    // 金属产率限制为 1 铁 : 1 钢；焦煤粉作辅料与电弧炉手册的
    // "熔融铁中加焦煤粉制钢"原例一致。每 2 钢按一份原生炼钢配方
    // 的 204800 IF 计费，整批为 9 倍；10 秒批处理优势保留。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'immersiveengineering:ingot_steel', count: 18 }
        ],
        input: { base_ingredient: { item: 'minecraft:iron_block' }, count: 2 },
        additives: [
            { base_ingredient: { tag: 'forge:dusts/coal_coke' }, count: 4 }
        ],
        slag: { item: 'immersiveengineering:slag' },
        time: 200,
        energy: 1843200
    }).id('kubejs:ie/arc_furnace/iron_to_steel_batch');

    // Create：IE 杂酚油经黏液稳定后转化为 CTD 不纯杂酚油；5% 概率析出 Toxic Paste。
    // 125 mB IE Creosote + 1 Slime Ball -> 150 mB CTD Creosote Oil + 5% Toxic Paste；不加热。
    event.recipes.create.mixing(
        [
            Fluid.of('create_tank_defenses:creosote_oil', 150),
            Item.of('alexscaves:toxic_paste').withChance(0.05)
        ],
        [
            Fluid.of('immersiveengineering:creosote', 125),
            'minecraft:slime_ball'
        ]
    ).id('kubejs:create/mixing/ie_creosote_slime_to_ctd_creosote_oil');

    // Create：感染组织替代黏液的低效生物稳定路线。
    // 100 mB IE Creosote + 3x #spore:inf_parts -> 120 mB CTD Creosote Oil + 5% Spore Biomass；不产 Toxic Paste。
    event.recipes.create.mixing(
        [
            Fluid.of('create_tank_defenses:creosote_oil', 120),
            Item.of('spore:biomass').withChance(0.05)
        ],
        [
            Fluid.of('immersiveengineering:creosote', 100),
            '3x #spore:inf_parts'
        ]
    ).id('kubejs:create/mixing/ie_creosote_spore_parts_to_ctd_creosote_oil');

    // IE 大型搅拌机：以固体生物燃料吸收乙醇，转化为不纯生物杂酚油。
    // MixerRecipe 的流体输入只接受标签；整合包乙醇标签包含 Create Addition、Mekanism Generators 与 IE 的乙醇。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'mekanism:bio_fuel' },
                count: 16
            }
        ],
        fluid: {
            tag: 'kubejs:congealed_nitro_ethanol',
            amount: 50
        },
        result: {
            fluid: 'create_tank_defenses:creosote_oil',
            amount: 250
        },
        energy: 128000
    }).id('kubejs:ie/mixer/bio_fuel_ethanol_to_impure_creosote');

    // IE 大型搅拌机：低成本水解路线，产率显著低于乙醇路线。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'mekanism:bio_fuel' },
                count: 12
            }
        ],
        fluid: {
            tag: 'minecraft:water',
            amount: 50
        },
        result: {
            fluid: 'create_tank_defenses:creosote_oil',
            amount: 100
        },
        energy: 96000
    }).id('kubejs:ie/mixer/bio_fuel_water_to_impure_creosote');

    // IE 大型搅拌机：石脑油与沥青调和为不纯杂酚油。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'immersivepetroleum:bitumen' },
                count: 1
            }
        ],
        fluid: {
            tag: 'forge:naphtha',
            amount: 125
        },
        result: {
            fluid: 'create_tank_defenses:creosote_oil',
            amount: 250
        },
        energy: 128000
    }).id('kubejs:ie/mixer/naphtha_bitumen_to_impure_creosote');

    // IE 大型搅拌机：50 mB 石脑油 + 1 石油焦 -> 150 mB 纯 IE 杂酚油。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'immersivepetroleum:petcoke' },
                count: 1
            }
        ],
        fluid: {
            tag: 'forge:naphtha',
            amount: 50
        },
        result: {
            fluid: 'immersiveengineering:creosote',
            amount: 150
        },
        energy: 96000
    }).id('kubejs:ie/mixer/naphtha_petcoke_to_pure_creosote');

    // Create 加热搅拌：IE 大型搅拌机化工组的小批量平行路线。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { amount: 25, fluidTag: 'kubejs:congealed_nitro_ethanol' }
        ],
        results: [
            { amount: 125, fluid: 'create_tank_defenses:creosote_oil', nbt: {} }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:create/mixing/bio_fuel_ethanol_to_impure_creosote');

    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { item: 'mekanism:bio_fuel' },
            { amount: 25, fluid: 'minecraft:water', nbt: {} }
        ],
        results: [
            { amount: 50, fluid: 'create_tank_defenses:creosote_oil', nbt: {} }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:create/mixing/bio_fuel_water_to_impure_creosote');

    // 单个固体原料无法减半；沥青与石油焦均保留 1 个。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'immersivepetroleum:bitumen' },
            { amount: 75, fluidTag: 'forge:naphtha' }
        ],
        results: [
            { amount: 150, fluid: 'create_tank_defenses:creosote_oil', nbt: {} }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:create/mixing/naphtha_bitumen_to_impure_creosote');

    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'immersivepetroleum:petcoke' },
            { amount: 25, fluidTag: 'forge:naphtha' }
        ],
        results: [
            { amount: 75, fluid: 'immersiveengineering:creosote', nbt: {} }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:create/mixing/naphtha_petcoke_to_pure_creosote');

    // IE 发酵机：仅接受 IE 自己的木屑，不使用 Forge 木屑标签。
    // FermenterRecipe 无单配方时间字段；以高总能耗和极低流体产率表达慢速处理。
    event.custom({
        type: 'immersiveengineering:fermenter',
        input: {
            base_ingredient: { item: 'immersiveengineering:dust_wood' },
            count: 4
        },
        fluid: {
            fluid: 'create_tank_defenses:creosote_oil',
            amount: 25
        },
        energy: 51200
    }).id('kubejs:ie/fermenter/ie_wood_dust_to_impure_creosote');

    // IE 发酵机：孢子生物质低效发酵为不纯杂酚油。
    event.custom({
        type: 'immersiveengineering:fermenter',
        input: {
            base_ingredient: { item: 'spore:biomass' },
            count: 8
        },
        fluid: {
            fluid: 'create_tank_defenses:creosote_oil',
            amount: 75
        },
        energy: 25600
    }).id('kubejs:ie/fermenter/spore_biomass_to_impure_creosote');

    // Create 加热调和：不复制 IE 发酵机，而是以成品杂酚油作为液态载体继续增量。
    event.recipes.create.mixing(
        Fluid.of('create_tank_defenses:creosote_oil', 125),
        [
            '10x spore:biomass',
            Fluid.of('immersiveengineering:creosote', 50)
        ]
    ).heated().id('kubejs:create/mixing/ie_creosote_spore_biomass_to_impure_creosote');

    event.recipes.create.mixing(
        Fluid.of('create_tank_defenses:creosote_oil', 75),
        [
            '6x immersiveengineering:dust_wood',
            Fluid.of('immersiveengineering:creosote', 50)
        ]
    ).heated().id('kubejs:create/mixing/ie_creosote_wood_dust_to_impure_creosote');

    // Create：红石酸催化煤焦油裂解，牺牲大部分焦煤产率换取高杂酚油产量，并排放工业污水。
    event.recipes.create.mixing(
        [
            Fluid.of('adpother:polluted_water_still', 50),
            Fluid.of('create_tank_defenses:creosote_oil', 400),
            'create_tank_defenses:coke_coal'
        ],
        [
            '2x #minecraft:coals',
            Fluid.of('immersiveengineering:redstone_acid', 50)
        ]
    ).heated().id('kubejs:create/mixing/redstone_acid_coal_to_creosote_oil');

    // Mekanism：融合机将煤/木炭与空桶合成为 IE 杂酚油桶。
    // 12x #minecraft:coals + 1 空桶 -> 1 杂酚油桶（1000 mB）；抽空容器后可回收空桶。
    event.recipes.mekanism.combining(
        'immersiveengineering:creosote_bucket',
        '12x #minecraft:coals',
        'minecraft:bucket'
    ).id('kubejs:mekanism/combining/coal_to_creosote_bucket');
    // 电栅栏
    event.shaped('16x mekanism_turrets:electric_fence', ['RBR', 'IBI', '   '], { R: 'mekanism:alloy_infused', B: 'minecraft:iron_bars', I: 'minecraft:iron_ingot' }).id('kubejs:crafting/electric_fence_x16');

    // ==========================================
    // 4.1 原版铁轨回收 (Vanilla Rail Recycling)
    // ==========================================
    // IE 电弧炉：约 50% 主金属回收率。
    // Create：加热酸洗，约 44% 主金属回收率，并产生等量工业污水。
    // 木棍、红石、压力板等辅材视为拆解损耗，不返还。

    const railRecycling = [
        // 原版铁轨：16 个由 6 铁锭制成；50% = 27 铁粒。
        { id: 'rail', item: 'minecraft:rail', count: 16, metal: 'minecraft:iron_nugget', ieCount: 27, createCount: 24 },
        // 动力铁轨：6 个由 6 金锭制成；50% = 27 金粒。
        { id: 'powered_rail', item: 'minecraft:powered_rail', count: 6, metal: 'minecraft:gold_nugget', ieCount: 27, createCount: 24 },
        // 探测铁轨：6 个由 6 铁锭制成；50% = 27 铁粒。
        { id: 'detector_rail', item: 'minecraft:detector_rail', count: 6, metal: 'minecraft:iron_nugget', ieCount: 27, createCount: 24 },
        // 激活铁轨：6 个由 6 铁锭制成；50% = 27 铁粒。
        { id: 'activator_rail', item: 'minecraft:activator_rail', count: 6, metal: 'minecraft:iron_nugget', ieCount: 27, createCount: 24 }
    ];

    railRecycling.forEach(recipe => {
        // IE：精炼拆解，约 50% 回收。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: recipe.metal, count: recipe.ieCount }
            ],
            input: {
                base_ingredient: { item: recipe.item },
                count: recipe.count
            },
            additives: [],
            time: 100,
            energy: 51200
        }).id(`kubejs:ie/arc_furnace/recycle_vanilla_${recipe.id}`);

        // Create：酸液热浸回收。主金属略低于 IE，同时产生污水。
        event.recipes.create.mixing(
            [
                Item.of(recipe.metal, recipe.createCount),
                Fluid.of('adpother:polluted_water_still', 100)
            ],
            [
                `${recipe.count}x ${recipe.item}`,
                Fluid.of('alexscaves:acid', 100)
            ]
        ).heated().id(`kubejs:create/mixing/recycle_vanilla_${recipe.id}_acid`);
    });

    // ==========================================
    // 5. 资源生成 (Resource Generation)
    // ==========================================
    
    // 黑曜石 -> 钻石/黑曜石粉 (超级加热)
    event.recipes.create.mixing([
        'create:powdered_obsidian', Fluid.of('minecraft:lava', 20), Item.of('minecraft:diamond').withChance(0.01)
    ], 'minecraft:obsidian').superheated().id('kubejs:mixing/obsidian_to_treasure');
    
    // 已移除：黑曜石粉水洗不再产出钻石粉（原 kubejs:splashing/obsidian_dust_to_diamond_grit）。

    // 龙蛋/反物质虚空产矿已统一迁移到 integrated_tech_and_recipes.js 的
    // [模块四] 终局虚空产矿。此处不再保留重复配方，避免同一岩石出现两套概率体系。

    // ==========================================
    // 6. 杂项工作台配方 (Misc Crafting)
    // ==========================================

    // SBW 卓越材料包：高价值九宫格有序合成
    // 四角各消耗 1 个卓越蓝图数据芯片；其余四边分别放四级材料包；中心为下界之星。
    // 总成本：4x Superb Blueprint Data Chip + Common/Rare/Epic/Legendary Material Pack 各1 + Nether Star x1。
    event.shaped('4x superbwarfare:superb_material_pack', [
        'SCS',
        'RNE',
        'SLS'
    ], {
        S: 'superbwarfare:superb_blueprint_data_chip',
        C: 'superbwarfare:common_material_pack',
        R: 'superbwarfare:rare_material_pack',
        E: 'superbwarfare:epic_material_pack',
        L: 'superbwarfare:legendary_material_pack',
        N: 'minecraft:nether_star'
    }).id('kubejs:crafting/superb_material_pack_rebalanced');
    
    // SW 电池单元
    event.shaped('3x superbwarfare:cell', ['CAC', 'CBC', 'CAC'], { C: '#forge:plates/copper', A: 'createaddition:capacitor', B: 'create:electron_tube' }).id('kubejs:shaped/sw_cell');
    // SW 电池
    event.shaped('superbwarfare:battery', [
        ' C ',
        'PRP',
        'PRP'
    ], {
        C: 'createaddition:capacitor',
        P: 'superbwarfare:cell',
        R: 'minecraft:redstone_block'
    }).id('kubejs:shaped/sw_battery');
    // SW 螺旋桨 (手工)
    event.shaped('2x superbwarfare:large_propeller', [' A ', 'ACA', ' A '], { C: 'superbwarfare:cemented_carbide_block', A: 'mekanism:alloy_reinforced' }).id('kubejs:shaped/sw_propeller_manual');
    
    // SW 马达 (手工)
    event.shaped('superbwarfare:motor', ['RCR', 'CMC', 'RCR'], { R: 'minecraft:redstone', C: '#forge:ingots/copper', M: 'immersiveengineering:wirecoil_copper' }).id('kubejs:shaped/sw_motor_simple');

    // 激光单元 (工业版) —— 以 IE 高级电子元件为控制核心，产出 1。
    // 注意：原设计在图案顶行中间放了沉浸原油燃气发电机（immersivepetroleum:generator），
    // 但该 id 根本不存在。event.shaped 会把未知物品静默解析成「该格必须留空」，
    // 于是发电机这个核心前置凭空消失。此处直接删掉那一格，让代码与实际生效的配方一致。
    event.shaped('superbwarfare:laser_unit', ['SCS', ' P '], {
        S: 'immersiveengineering:component_steel',
        C: 'immersiveengineering:component_electronic_adv',
        P: 'immersiveengineering:plate_duroplast'
    }).id('kubejs:crafting/laser_unit_industrial');

    // 激光单元 (工业-感应版)：把工业路线的控制核心换成 MEK 高级感应元件，产出同样是 1。
    // 图案与工业版完全一致，两条配方靠原料区分，互不冲突。
    event.shaped('superbwarfare:laser_unit', ['SCS', ' P '], {
        S: 'immersiveengineering:component_steel',
        C: 'mekanism:advanced_induction_cell',
        P: 'immersiveengineering:plate_duroplast'
    }).id('kubejs:crafting/laser_unit_advanced_induction_cell');

    // 精密构件替代普通电子元件，较高的 Create 加工成本换取双倍产量。
    // 同上：原先顶行中间的发电机 id 不存在，已删除该格。
    event.shaped('2x superbwarfare:laser_unit', ['SMS', ' P '], {
        S: 'immersiveengineering:component_steel',
        M: 'create:precision_mechanism',
        P: 'immersiveengineering:plate_duroplast'
    }).id('kubejs:crafting/laser_unit_precision_mechanism');

    // 激光单元 (Mekanism版)
    event.shaped('4x superbwarfare:laser_unit', [
        'CLC', 
        ' B '
    ], { 
        C: 'mekanism:advanced_control_circuit',
        L: 'mekanism:laser',
        B: 'mekanism:basic_induction_cell'
    }).id('kubejs:crafting/laser_unit_mekanism');

    // 两个精密构件替代两个高级控制电路，产量保持 4 个。
    event.shaped('4x superbwarfare:laser_unit', [
        'PLP',
        ' B '
    ], {
        P: 'create:precision_mechanism',
        L: 'mekanism:laser',
        B: 'mekanism:basic_induction_cell'
    }).id('kubejs:crafting/laser_unit_precision_mechanism_mekanism');

    // 激光炮塔 (基础)
    event.shaped('mekanism_turrets:basic_laser_turret', [' R ', 'ACA', 'IEI'], { R: 'minecraft:redstone', A: 'create:andesite_alloy', C: 'refinedstorage:machine_casing', I: 'minecraft:iron_ingot', E: 'immersiveengineering:component_electronic_adv' }).id('kubejs:shaped/basic_laser_turret');

    // 基础激光炮塔平行路线：精密构件替代高级电子元件。
    event.shaped('mekanism_turrets:basic_laser_turret', [' R ', 'ACA', 'IPI'], { R: 'minecraft:redstone', A: 'create:andesite_alloy', C: 'refinedstorage:machine_casing', I: 'minecraft:iron_ingot', P: 'create:precision_mechanism' }).id('kubejs:shaped/basic_laser_turret_precision_mechanism');
    
    // 激光炮塔升级
    event.shapeless('mekanism_turrets:advanced_laser_turret', ['mekanism_turrets:basic_laser_turret', 'mekanism:energy_tablet', 'mekanism:alloy_infused']);
    event.shapeless('mekanism_turrets:elite_laser_turret', ['mekanism_turrets:advanced_laser_turret', 'mekanism:energy_tablet', 'mekanism:alloy_reinforced']);
    event.shapeless('mekanism_turrets:ultimate_laser_turret', ['mekanism_turrets:elite_laser_turret', 'mekanism:energy_tablet', 'mekanism:alloy_atomic']);


    // Mekanism 套装
    const MekaID = { hdpe: 'mekanism:hdpe_sheet', circuit: 'mekanism:ultimate_control_circuit', induction: 'mekanism:elite_induction_cell', core: 'alexscaves:fissile_core' };
    event.shaped('mekanism:mekasuit_helmet', ['ACA', 'ANA', 'FIF'], { A: MekaID.hdpe, C: MekaID.circuit, N: 'minecraft:netherite_helmet', I: MekaID.induction, F: MekaID.core });
    event.shaped('mekanism:mekasuit_bodyarmor', ['ACA', 'ANA', 'FIF'], { A: MekaID.hdpe, C: MekaID.circuit, N: 'minecraft:netherite_chestplate', I: MekaID.induction, F: MekaID.core });
    event.shaped('mekanism:mekasuit_pants', ['ACA', 'ANA', 'FIF'], { A: MekaID.hdpe, C: MekaID.circuit, N: 'minecraft:netherite_leggings', I: MekaID.induction, F: MekaID.core });
    event.shaped('mekanism:mekasuit_boots', ['ACA', 'ANA', 'FIF'], { A: MekaID.hdpe, C: MekaID.circuit, N: 'minecraft:netherite_boots', I: MekaID.induction, F: MekaID.core });

    // Mekanism 能量板
    event.shaped('mekanism:energy_tablet', ['LWL', 'AWA', 'LWL'], { L: 'mekanism:dust_lithium', W: 'createaddition:gold_wire', A: 'mekanism:alloy_infused' }).id('kubejs:crafting/mek_energy_tablet_modified');

    // IE 电子元件
    event.shaped('2x immersiveengineering:component_electronic', ['E', 'W', 'T'], { E: 'create:electron_tube', W: '#forge:wires/electrum', T: '#forge:treated_wood' }).id('kubejs:crafting/ie_electronic_component_vertical');
    event.shaped('immersiveengineering:electron_tube', ['E', 'N'], { E: 'create:electron_tube', N: 'immersiveengineering:plate_nickel' }).id('kubejs:crafting/ie_electron_tube_from_create');
    event.shaped('immersiveengineering:component_electronic_adv', ['T T', ' W ', ' P '], { T: 'immersiveengineering:electron_tube', W: 'immersiveengineering:wire_aluminum', P: 'immersiveengineering:plate_duroplast' }).id('kubejs:crafting/ie_component_electronic_adv_modified');

    // 跨模组电子装配：1 个精密构件 + 2 个 Create 电子管 -> 2 个 IE 高级电子元件。
    event.shapeless('2x immersiveengineering:component_electronic_adv', [
        'create:precision_mechanism',
        'create:electron_tube',
        'create:electron_tube'
    ]).id('kubejs:crafting/ie_component_electronic_adv_from_precision_mechanism');

    // 建材: 水泥砖
    const OUTPUT_BRICK = '32x alexscaves:cinder_brick';
    const SLAG = 'immersiveengineering:slag';
    event.shaped(OUTPUT_BRICK, ['CSC', 'SLS', 'CSC'], { L: SLAG, C: 'minecraft:clay_ball', S: 'minecraft:stone' }).id('kubejs:crafting/cinder_brick_manual');
    event.recipes.create.mixing(OUTPUT_BRICK, [SLAG, 'alexscaves:limestone', Fluid.of('minecraft:water', 250)]).id('kubejs:mixing/cinder_brick_limestone');
    event.recipes.create.mixing(OUTPUT_BRICK, [SLAG, 'create:cinder_flour', Fluid.of('minecraft:lava', 100)]).heated().id('kubejs:mixing/cinder_brick_thermal');
    event.recipes.create.mixing(OUTPUT_BRICK, [SLAG, 'minecraft:gravel', Fluid.of('immersiveengineering:concrete', 100)]).id('kubejs:mixing/cinder_brick_concrete');

    // ==========================================
    // 弹药升级 (Ammo Upgrading)
    // ==========================================

    // 1. Mekanism: 冶金灌注 (手枪弹药 + 10mB碳 -> 步枪弹药)
    event.recipes.mekanism.metallurgic_infusing(
        'superbwarfare:rifle_ammo',
        'superbwarfare:handgun_ammo',
        '10x mekanism:carbon'
    ).id('kubejs:mekanism/infusing_handgun_to_rifle_ammo');

    // 2. Mekanism: 冶金灌注 (步枪弹药 + 1mB钻石 -> 狙击枪弹药)
    event.recipes.mekanism.metallurgic_infusing(
        'superbwarfare:sniper_ammo',
        'superbwarfare:rifle_ammo',
        '1x mekanism:diamond'
    ).id('kubejs:mekanism/infusing_rifle_to_sniper_ammo');

    // 3. Mekanism: 冶金灌注 (狙击枪弹药 + 1mB强化黑曜石 -> 重型弹药)
    // 后面的反物质核合成路线保持原样，作为高吞吐量批处理路线。
    event.recipes.mekanism.metallurgic_infusing(
        'superbwarfare:heavy_ammo',
        'superbwarfare:sniper_ammo',
        '1x mekanism:refined_obsidian'
    ).id('kubejs:mekanism/infusing_sniper_to_heavy_ammo');

    // ==========================================
    // 全弹种自动化生产线 (Ammo Automation)
    // ==========================================

    // ------------------------------------------
    // 1. 手枪弹药 
    // ------------------------------------------
    let trans_handgun = 'kubejs:incomplete_handgun_ammo';
    event.recipes.create.sequenced_assembly(
        ['64x superbwarfare:handgun_ammo'], '#forge:plates/copper', [
            event.recipes.create.deploying(trans_handgun, [trans_handgun, 'superbwarfare:primer']),
            event.recipes.create.deploying(trans_handgun, [trans_handgun, 'minecraft:gunpowder']),
            event.recipes.create.pressing(trans_handgun, trans_handgun),
            event.recipes.create.pressing(trans_handgun, trans_handgun)
        ]
    ).transitionalItem(trans_handgun).loops(1).id('kubejs:seq/handgun_ammo');

    event.recipes.create.mechanical_crafting('6x superbwarfare:handgun_ammo_box', [
        '  C  ', ' GGG ', ' CCC ', ' PPP '
    ], { C: '#forge:ingots/copper', G: 'minecraft:gunpowder', P: 'superbwarfare:primer' }).id('kubejs:mech/handgun_ammo');

    event.recipes.create.mechanical_crafting('12x superbwarfare:handgun_ammo_box', [
        '  C  ', ' EEE ', ' CCC ', ' PPP '
    ], { C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/handgun_ammo_high_energy');

    // ------------------------------------------
    // 2. 步枪弹药
    // ------------------------------------------
    let trans_rifle = 'kubejs:incomplete_rifle_ammo';
    event.recipes.create.sequenced_assembly(
        ['96x superbwarfare:rifle_ammo'], '#forge:plates/copper', [
            event.recipes.create.deploying(trans_rifle, [trans_rifle, '#forge:ingots/steel']),
            event.recipes.create.deploying(trans_rifle, [trans_rifle, 'superbwarfare:high_energy_explosives']),
            event.recipes.create.deploying(trans_rifle, [trans_rifle, 'superbwarfare:primer']),
            event.recipes.create.pressing(trans_rifle, trans_rifle)
        ]
    ).transitionalItem(trans_rifle).loops(1).id('kubejs:seq/rifle_ammo');

    event.recipes.create.mechanical_crafting('4x superbwarfare:rifle_ammo_box', [
        '  S  ', ' GGG ', ' CCC ', ' PPP '
    ], { S: '#forge:ingots/steel', C: '#forge:ingots/copper', G: 'minecraft:gunpowder', P: 'superbwarfare:primer' }).id('kubejs:mech/rifle_ammo');

    event.recipes.create.mechanical_crafting('9x superbwarfare:rifle_ammo_box', [
        '  S  ', ' EEE ', ' CCC ', ' PPP '
    ], { S: '#forge:ingots/steel', C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/rifle_ammo_high_energy');

    // ------------------------------------------
    // 3. 霰弹枪弹药
    // ------------------------------------------
    let trans_shotgun = 'kubejs:incomplete_shotgun_ammo';
    event.recipes.create.sequenced_assembly(
        ['48x superbwarfare:shotgun_ammo'], '#forge:plates/copper', [
            event.recipes.create.deploying(trans_shotgun, [trans_shotgun, '#forge:ingots/lead']), 
            event.recipes.create.deploying(trans_shotgun, [trans_shotgun, 'superbwarfare:high_energy_explosives']),
            event.recipes.create.deploying(trans_shotgun, [trans_shotgun, 'superbwarfare:primer']),
            event.recipes.create.pressing(trans_shotgun, trans_shotgun)
        ]
    ).transitionalItem(trans_shotgun).loops(1).id('kubejs:seq/shotgun_ammo');

    event.recipes.create.mechanical_crafting('6x superbwarfare:shotgun_ammo_box', [
        ' LLL ', ' GGG ', ' CCC ', ' PPP '
    ], { L: '#forge:ingots/lead', C: '#forge:ingots/copper', G: 'minecraft:gunpowder', P: 'superbwarfare:primer' }).id('kubejs:mech/shotgun_ammo');

    event.recipes.create.mechanical_crafting('12x superbwarfare:shotgun_ammo_box', [
        ' LLL ', ' EEE ', ' CCC ', ' PPP '
    ], { L: '#forge:ingots/lead', C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/shotgun_ammo_high_energy');

    // ------------------------------------------
    // 4. 狙击枪弹药
    // ------------------------------------------
    // 替换 SBW 原生工作台配方：材料不变，单次产出由 16 发调整为 8 发。
    event.shaped('8x superbwarfare:sniper_ammo', [
        ' T ',
        'CGC',
        ' P '
    ], {
        T: '#forge:ingots/tungsten',
        C: '#forge:plates/copper',
        G: 'minecraft:gunpowder',
        P: 'superbwarfare:primer'
    }).id('kubejs:crafting/sniper_ammo_rebalanced');

    let trans_sniper = 'kubejs:incomplete_sniper_ammo';
    event.recipes.create.sequenced_assembly(
        ['16x superbwarfare:sniper_ammo'], '#forge:plates/copper', [
            event.recipes.create.deploying(trans_sniper, [trans_sniper, '#forge:ingots/tungsten']),
            event.recipes.create.deploying(trans_sniper, [trans_sniper, 'superbwarfare:high_energy_explosives']),
            event.recipes.create.deploying(trans_sniper, [trans_sniper, 'superbwarfare:primer']),
            event.recipes.create.pressing(trans_sniper, trans_sniper)
        ]
    ).transitionalItem(trans_sniper).loops(1).id('kubejs:seq/sniper_ammo');

    event.recipes.create.mechanical_crafting('2x superbwarfare:sniper_ammo_box', [
        '  T  ', ' EEE ', ' CCC ', ' PPP '
    ], { T: '#forge:ingots/tungsten', C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/sniper_ammo');

    // ------------------------------------------
    // 5. 重型弹药
    // ------------------------------------------
    // 替换 SBW 原生工作台配方：1 钢锭 + 2 铜锭 + 1 高能炸药 + 1 底火 -> 6 发。
    event.shaped('6x superbwarfare:heavy_ammo', [
        ' S ',
        'CEC',
        ' P '
    ], {
        S: '#superbwarfare:ingots/steel',
        C: '#forge:ingots/copper',
        E: 'superbwarfare:high_energy_explosives',
        P: 'superbwarfare:primer'
    }).id('kubejs:crafting/heavy_ammo_rebalanced');

    let trans_heavy = 'kubejs:incomplete_heavy_ammo';
    event.recipes.create.sequenced_assembly(
        ['12x superbwarfare:heavy_ammo'], '#forge:plates/copper', [
            event.recipes.create.deploying(trans_heavy, [trans_heavy, 'superbwarfare:high_energy_explosives']),
            event.recipes.create.deploying(trans_heavy, [trans_heavy, 'superbwarfare:high_energy_explosives']), 
            event.recipes.create.deploying(trans_heavy, [trans_heavy, '#forge:ingots/steel']),
            event.recipes.create.deploying(trans_heavy, [trans_heavy, 'superbwarfare:primer']),
            event.recipes.create.pressing(trans_heavy, trans_heavy)
        ]
    ).transitionalItem(trans_heavy).loops(1).id('kubejs:seq/heavy_ammo_automated');

    event.recipes.create.mechanical_crafting('27x superbwarfare:heavy_ammo', [
        ' SSS ', ' EEE ', ' CCC ', ' PPP '
    ], { S: '#forge:ingots/steel', C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/heavy_ammo_batch');

    // ==========================================
    // 弹药拆解回收 (Ammo Recycling) - Create 低损回收
    // ==========================================
    // 核心原则：绝不允许“弹药 -> 火药”成为增产路线。
    // 因此不再直接返还普通火药，而是按制造时投入的 HEE / 底火 / 金属折算。
    // Create 粉碎轮只做低效率回收；重型弹的强化黑曜石灌注升级原料为狙击弹，
    // 回收端仍维持保守低值，避免升级后拆解成为资源增产路线。

    const createAmmoRecycling = [
        {
            id: 'handgun_ammo', ammo: 'superbwarfare:handgun_ammo',
            outputs: [
                Item.of('superbwarfare:high_energy_explosives').withChance(0.0075),
                Item.of('superbwarfare:primer').withChance(0.0075),
                Item.of('create:copper_nugget').withChance(0.07)
            ]
        },
        {
            id: 'rifle_ammo', ammo: 'superbwarfare:rifle_ammo',
            outputs: [
                Item.of('superbwarfare:high_energy_explosives').withChance(0.005),
                Item.of('superbwarfare:primer').withChance(0.005),
                Item.of('create:copper_nugget').withChance(0.045),
                Item.of('immersiveengineering:nugget_steel').withChance(0.045)
            ]
        },
        {
            id: 'shotgun_ammo', ammo: 'superbwarfare:shotgun_ammo',
            outputs: [
                Item.of('superbwarfare:high_energy_explosives').withChance(0.005),
                Item.of('superbwarfare:primer').withChance(0.005),
                Item.of('create:copper_nugget').withChance(0.045),
                Item.of('immersiveengineering:nugget_lead').withChance(0.09)
            ]
        },
        {
            id: 'sniper_ammo', ammo: 'superbwarfare:sniper_ammo',
            outputs: [
                Item.of('superbwarfare:high_energy_explosives').withChance(0.015),
                Item.of('superbwarfare:primer').withChance(0.015),
                Item.of('create:copper_nugget').withChance(0.14),
                Item.of('superbwarfare:tungsten_ingot').withChance(0.015)
            ]
        },
        {
            id: 'heavy_ammo', ammo: 'superbwarfare:heavy_ammo',
            // 维持保守低回收率，不按当前任一高成本直造或升级路线全额返还。
            outputs: [
                Item.of('superbwarfare:high_energy_explosives').withChance(0.005),
                Item.of('superbwarfare:primer').withChance(0.005),
                Item.of('create:copper_nugget').withChance(0.045),
                Item.of('immersiveengineering:nugget_steel').withChance(0.045)
            ]
        }
    ];

    createAmmoRecycling.forEach(recipe => {
        event.recipes.create.crushing(recipe.outputs, recipe.ammo)
            .id(`kubejs:create/crushing/recycle_${recipe.id}`);
    });

    // ==========================================
    // 传奇武器增补 (Legendary Weapons)
    // ==========================================

    let trans_ql = 'kubejs:incomplete_ql_1031'
    event.recipes.create.sequenced_assembly('superbwarfare:ql_1031', 'superbwarfare:ql_1031_blueprint', [
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:battery']), 
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:virtual_material_pack']), 
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:medium_armament_module']), 
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:virtual_material_pack']),
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:virtual_material_pack'])
    ]).transitionalItem(trans_ql).loops(2).id('kubejs:seq/ql_1031');

    let trans_cataclysm = 'kubejs:incomplete_secondary_cataclysm'
    event.recipes.create.sequenced_assembly('superbwarfare:secondary_cataclysm', 'superbwarfare:secondary_cataclysm_blueprint', [
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:battery']), 
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:virtual_material_pack']),
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:battery']), 
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:virtual_material_pack']),
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:virtual_material_pack'])
    ]).transitionalItem(trans_cataclysm).loops(2).id('kubejs:seq/secondary_cataclysm');

    let trans_aa12 = 'kubejs:incomplete_aa_12';
    event.recipes.create.sequenced_assembly('superbwarfare:aa_12', 'superbwarfare:aa_12_blueprint', [
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'create:precision_mechanism']), 
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'minecraft:netherite_ingot']), 
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_aa12).loops(1).id('kubejs:seq/aa_12');

    let trans_javelin = 'kubejs:incomplete_javelin';
    event.recipes.create.sequenced_assembly('superbwarfare:javelin', 'superbwarfare:javelin_blueprint', [
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:laser_unit']), 
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:ancient_cpu']), 
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_javelin).loops(1).id('kubejs:seq/javelin');

    let trans_ntw20 = 'kubejs:incomplete_ntw_20';
    event.recipes.create.sequenced_assembly('superbwarfare:ntw_20', 'superbwarfare:ntw_20_blueprint', [
        event.recipes.create.deploying(trans_ntw20, [trans_ntw20, 'superbwarfare:legendary_material_pack']), 
        event.recipes.create.deploying(trans_ntw20, [trans_ntw20, 'minecraft:spyglass']),                    
        event.recipes.create.deploying(trans_ntw20, [trans_ntw20, 'superbwarfare:cemented_carbide_ingot']), 
        event.recipes.create.pressing(trans_ntw20, trans_ntw20),
        event.recipes.create.deploying(trans_ntw20, [trans_ntw20, 'superbwarfare:heavy_armament_module']),
        event.recipes.create.deploying(trans_ntw20, [trans_ntw20, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_ntw20).loops(2).id('kubejs:seq/ntw_20');

    // ==========================================
    // 史诗武器增补 (Epic Weapons)
    // ==========================================

    let trans_m60 = 'kubejs:incomplete_m_60';
    event.recipes.create.sequenced_assembly('superbwarfare:m_60', 'superbwarfare:m_60_blueprint', [
        event.recipes.create.deploying(trans_m60, [trans_m60, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_m60, [trans_m60, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_m60, [trans_m60, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_m60, trans_m60),
        event.recipes.create.deploying(trans_m60, [trans_m60, 'superbwarfare:light_armament_module']),
        event.recipes.create.deploying(trans_m60, [trans_m60, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_m60).loops(1).id('kubejs:seq/m_60');

    let trans_rpk = 'kubejs:incomplete_rpk';
    event.recipes.create.sequenced_assembly('superbwarfare:rpk', 'superbwarfare:rpk_blueprint', [
        event.recipes.create.deploying(trans_rpk, [trans_rpk, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_rpk, [trans_rpk, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_rpk, [trans_rpk, '#minecraft:logs']),
        event.recipes.create.pressing(trans_rpk, trans_rpk),
        event.recipes.create.deploying(trans_rpk, [trans_rpk, 'superbwarfare:light_armament_module']),
        event.recipes.create.deploying(trans_rpk, [trans_rpk, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_rpk).loops(1).id('kubejs:seq/rpk');

    let trans_devotion = 'kubejs:incomplete_devotion';
    event.recipes.create.sequenced_assembly('superbwarfare:devotion', 'superbwarfare:devotion_blueprint', [
        event.recipes.create.deploying(trans_devotion, [trans_devotion, 'superbwarfare:motor']), 
        event.recipes.create.deploying(trans_devotion, [trans_devotion, 'superbwarfare:virtual_material_pack']),
        event.recipes.create.deploying(trans_devotion, [trans_devotion, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_devotion, trans_devotion),
        event.recipes.create.deploying(trans_devotion, [trans_devotion, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_devotion, [trans_devotion, 'superbwarfare:virtual_material_pack'])
    ]).transitionalItem(trans_devotion).loops(1).id('kubejs:seq/devotion');

    let trans_insidious = 'kubejs:incomplete_insidious';
    event.recipes.create.sequenced_assembly('superbwarfare:insidious', 'superbwarfare:insidious_blueprint', [
        event.recipes.create.deploying(trans_insidious, [trans_insidious, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_insidious, [trans_insidious, 'superbwarfare:virtual_material_pack']),
        event.recipes.create.deploying(trans_insidious, [trans_insidious, 'superbwarfare:cemented_carbide_ingot']),
        event.recipes.create.pressing(trans_insidious, trans_insidious),
        event.recipes.create.deploying(trans_insidious, [trans_insidious, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_insidious, [trans_insidious, 'superbwarfare:virtual_material_pack'])
    ]).transitionalItem(trans_insidious).loops(1).id('kubejs:seq/insidious');

    let trans_vector = 'kubejs:incomplete_vector';
    event.recipes.create.sequenced_assembly('superbwarfare:vector', 'superbwarfare:vector_blueprint', [
        event.recipes.create.deploying(trans_vector, [trans_vector, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_vector, [trans_vector, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_vector, [trans_vector, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_vector, trans_vector),
        event.recipes.create.deploying(trans_vector, [trans_vector, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_vector).loops(1).id('kubejs:seq/vector');

    let trans_qbz = 'kubejs:incomplete_qbz_191';
    event.recipes.create.sequenced_assembly('superbwarfare:qbz_191', 'superbwarfare:qbz_191_blueprint', [
        event.recipes.create.deploying(trans_qbz, [trans_qbz, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_qbz, [trans_qbz, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_qbz, [trans_qbz, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_qbz, trans_qbz),
        event.recipes.create.deploying(trans_qbz, [trans_qbz, 'superbwarfare:light_armament_module']),
        event.recipes.create.deploying(trans_qbz, [trans_qbz, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_qbz).loops(1).id('kubejs:seq/qbz_191');

    let trans_trachelium = 'kubejs:incomplete_trachelium';
    event.recipes.create.sequenced_assembly('superbwarfare:trachelium', 'superbwarfare:trachelium_blueprint', [
        event.recipes.create.deploying(trans_trachelium, [trans_trachelium, 'superbwarfare:virtual_material_pack']),
        event.recipes.create.deploying(trans_trachelium, [trans_trachelium, 'superbwarfare:cemented_carbide_ingot']),
        event.recipes.create.deploying(trans_trachelium, [trans_trachelium, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_trachelium, trans_trachelium),
        event.recipes.create.deploying(trans_trachelium, [trans_trachelium, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_trachelium, [trans_trachelium, 'superbwarfare:virtual_material_pack'])
    ]).transitionalItem(trans_trachelium).loops(1).id('kubejs:seq/trachelium');

    let trans_mk14 = 'kubejs:incomplete_mk_14';
    event.recipes.create.sequenced_assembly('superbwarfare:mk_14', 'superbwarfare:mk_14_blueprint', [
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'superbwarfare:cemented_carbide_ingot']),
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'superbwarfare:cemented_carbide_ingot']),
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_mk14, trans_mk14),
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'superbwarfare:light_armament_module']),
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_mk14).loops(2).id('kubejs:seq/mk_14');

    let trans_sentinel = 'kubejs:incomplete_sentinel';
    event.recipes.create.sequenced_assembly('superbwarfare:sentinel', 'superbwarfare:sentinel_blueprint', [
        event.recipes.create.deploying(trans_sentinel, [trans_sentinel, 'superbwarfare:virtual_material_pack']), 
        event.recipes.create.deploying(trans_sentinel, [trans_sentinel, 'superbwarfare:cell']),               
        event.recipes.create.deploying(trans_sentinel, [trans_sentinel, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_sentinel, trans_sentinel),
        event.recipes.create.deploying(trans_sentinel, [trans_sentinel, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_sentinel, [trans_sentinel, 'superbwarfare:virtual_material_pack'])
    ]).transitionalItem(trans_sentinel).loops(2).id('kubejs:seq/sentinel');

    let trans_svd = 'kubejs:incomplete_svd';
    event.recipes.create.sequenced_assembly('superbwarfare:svd', 'superbwarfare:svd_blueprint', [
        event.recipes.create.deploying(trans_svd, [trans_svd, 'superbwarfare:epic_material_pack']),     
        event.recipes.create.deploying(trans_svd, [trans_svd, 'superbwarfare:cemented_carbide_ingot']), 
        event.recipes.create.deploying(trans_svd, [trans_svd, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_svd, trans_svd),
        event.recipes.create.deploying(trans_svd, [trans_svd, 'superbwarfare:light_armament_module']),
        event.recipes.create.deploying(trans_svd, [trans_svd, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_svd).loops(2).id('kubejs:seq/svd');

    let trans_m98b = 'kubejs:incomplete_m_98b';
    event.recipes.create.sequenced_assembly('superbwarfare:m_98b', 'superbwarfare:m_98b_blueprint', [
        event.recipes.create.deploying(trans_m98b, [trans_m98b, 'superbwarfare:epic_material_pack']), 
        event.recipes.create.deploying(trans_m98b, [trans_m98b, 'minecraft:spyglass']),               
        event.recipes.create.deploying(trans_m98b, [trans_m98b, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_m98b, trans_m98b),
        event.recipes.create.deploying(trans_m98b, [trans_m98b, 'superbwarfare:light_armament_module']),
        event.recipes.create.deploying(trans_m98b, [trans_m98b, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_m98b).loops(2).id('kubejs:seq/m_98b');

    let trans_awm = 'kubejs:incomplete_awm';
    event.recipes.create.sequenced_assembly('superbwarfare:awm', 'superbwarfare:awm_blueprint', [
        event.recipes.create.deploying(trans_awm, [trans_awm, 'superbwarfare:epic_material_pack']), 
        event.recipes.create.deploying(trans_awm, [trans_awm, 'minecraft:spyglass']),               
        event.recipes.create.deploying(trans_awm, [trans_awm, '#forge:ingots/steel']), 
        event.recipes.create.pressing(trans_awm, trans_awm),
        event.recipes.create.deploying(trans_awm, [trans_awm, 'superbwarfare:light_armament_module']),
        event.recipes.create.deploying(trans_awm, [trans_awm, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_awm).loops(2).id('kubejs:seq/awm');

    let trans_igla = 'kubejs:incomplete_igla_9k38';
    event.recipes.create.sequenced_assembly('superbwarfare:igla_9k38', 'superbwarfare:igla_9k38_blueprint', [
        event.recipes.create.deploying(trans_igla, [trans_igla, 'superbwarfare:epic_material_pack']), 
        event.recipes.create.deploying(trans_igla, [trans_igla, 'superbwarfare:ancient_cpu']),        
        event.recipes.create.deploying(trans_igla, [trans_igla, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_igla, trans_igla),
        event.recipes.create.deploying(trans_igla, [trans_igla, 'superbwarfare:medium_armament_module']),
        event.recipes.create.deploying(trans_igla, [trans_igla, 'superbwarfare:epic_material_pack'])
    ]).transitionalItem(trans_igla).loops(2).id('kubejs:seq/igla_9k38');


    // ==========================================
    // 稀有武器及以下增补 (Rare / Common Weapons)
    // ==========================================

    let trans_m79 = 'kubejs:incomplete_m_79';
    event.recipes.create.sequenced_assembly('superbwarfare:m_79', 'superbwarfare:m_79_blueprint', [
        event.recipes.create.deploying(trans_m79, [trans_m79, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_m79, [trans_m79, 'minecraft:dispenser']),              
        event.recipes.create.deploying(trans_m79, [trans_m79, 'minecraft:iron_ingot']), 
        event.recipes.create.pressing(trans_m79, trans_m79),
        event.recipes.create.deploying(trans_m79, [trans_m79, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_m79, [trans_m79, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_m79, [trans_m79, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_m79).loops(1).id('kubejs:seq/m_79');

    let trans_hunting = 'kubejs:incomplete_hunting_rifle';
    event.recipes.create.sequenced_assembly('superbwarfare:hunting_rifle', 'superbwarfare:hunting_rifle_blueprint', [
        event.recipes.create.deploying(trans_hunting, [trans_hunting, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_hunting, [trans_hunting, '#minecraft:logs']),                  
        event.recipes.create.deploying(trans_hunting, [trans_hunting, 'minecraft:iron_ingot']), 
        event.recipes.create.pressing(trans_hunting, trans_hunting),
        event.recipes.create.deploying(trans_hunting, [trans_hunting, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_hunting, [trans_hunting, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_hunting).loops(1).id('kubejs:seq/hunting_rifle');

    let trans_k98 = 'kubejs:incomplete_k_98';
    event.recipes.create.sequenced_assembly('superbwarfare:k_98', 'superbwarfare:k_98_blueprint', [
        event.recipes.create.deploying(trans_k98, [trans_k98, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_k98, [trans_k98, '#minecraft:logs']),                    
        event.recipes.create.deploying(trans_k98, [trans_k98, 'minecraft:iron_ingot']),               
        event.recipes.create.deploying(trans_k98, [trans_k98, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_k98, trans_k98),
        event.recipes.create.deploying(trans_k98, [trans_k98, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_k98, [trans_k98, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_k98).loops(1).id('kubejs:seq/k_98');

    let trans_ak47 = 'kubejs:incomplete_ak_47';
    event.recipes.create.sequenced_assembly('superbwarfare:ak_47', 'superbwarfare:ak_47_blueprint', [
        event.recipes.create.deploying(trans_ak47, [trans_ak47, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_ak47, [trans_ak47, '#minecraft:logs']),                  
        event.recipes.create.deploying(trans_ak47, [trans_ak47, 'minecraft:iron_ingot']),
        event.recipes.create.pressing(trans_ak47, trans_ak47),
        event.recipes.create.deploying(trans_ak47, [trans_ak47, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_ak47, [trans_ak47, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_ak47).loops(1).id('kubejs:seq/ak_47');

    let trans_ak12 = 'kubejs:incomplete_ak_12';
    event.recipes.create.sequenced_assembly('superbwarfare:ak_12', 'superbwarfare:ak_12_blueprint', [
        event.recipes.create.deploying(trans_ak12, [trans_ak12, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_ak12, [trans_ak12, '#forge:ingots/steel']),              
        event.recipes.create.deploying(trans_ak12, [trans_ak12, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_ak12, trans_ak12),
        event.recipes.create.deploying(trans_ak12, [trans_ak12, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_ak12, [trans_ak12, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_ak12).loops(1).id('kubejs:seq/ak_12');

    let trans_sks = 'kubejs:incomplete_sks';
    event.recipes.create.sequenced_assembly('superbwarfare:sks', 'superbwarfare:sks_blueprint', [
        event.recipes.create.deploying(trans_sks, [trans_sks, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_sks, [trans_sks, '#minecraft:logs']),
        event.recipes.create.deploying(trans_sks, [trans_sks, 'minecraft:iron_ingot']),
        event.recipes.create.pressing(trans_sks, trans_sks),
        event.recipes.create.deploying(trans_sks, [trans_sks, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_sks, [trans_sks, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_sks).loops(1).id('kubejs:seq/sks');

    let trans_m4 = 'kubejs:incomplete_m_4';
    event.recipes.create.sequenced_assembly('superbwarfare:m_4', 'superbwarfare:m_4_blueprint', [
        event.recipes.create.deploying(trans_m4, [trans_m4, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_m4, [trans_m4, '#forge:ingots/steel']),
        event.recipes.create.deploying(trans_m4, [trans_m4, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_m4, trans_m4),
        event.recipes.create.deploying(trans_m4, [trans_m4, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_m4, [trans_m4, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_m4).loops(1).id('kubejs:seq/m_4');

    let trans_hk416 = 'kubejs:incomplete_hk_416';
    event.recipes.create.sequenced_assembly('superbwarfare:hk_416', 'superbwarfare:hk_416_blueprint', [
        event.recipes.create.deploying(trans_hk416, [trans_hk416, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_hk416, [trans_hk416, '#forge:ingots/steel']),
        event.recipes.create.deploying(trans_hk416, [trans_hk416, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_hk416, trans_hk416),
        event.recipes.create.deploying(trans_hk416, [trans_hk416, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_hk416, [trans_hk416, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_hk416).loops(1).id('kubejs:seq/hk_416');

    let trans_qbz95 = 'kubejs:incomplete_qbz_95';
    event.recipes.create.sequenced_assembly('superbwarfare:qbz_95', 'superbwarfare:qbz_95_blueprint', [
        event.recipes.create.deploying(trans_qbz95, [trans_qbz95, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_qbz95, [trans_qbz95, 'mekanism:hdpe_sheet']),
        event.recipes.create.deploying(trans_qbz95, [trans_qbz95, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_qbz95, trans_qbz95),
        event.recipes.create.deploying(trans_qbz95, [trans_qbz95, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_qbz95, [trans_qbz95, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_qbz95).loops(1).id('kubejs:seq/qbz_95');

    let trans_m870 = 'kubejs:incomplete_m_870';
    event.recipes.create.sequenced_assembly('superbwarfare:m_870', 'superbwarfare:m_870_blueprint', [
        event.recipes.create.deploying(trans_m870, [trans_m870, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_m870, [trans_m870, '#forge:ingots/steel']),              
        event.recipes.create.deploying(trans_m870, [trans_m870, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_m870, trans_m870),
        event.recipes.create.deploying(trans_m870, [trans_m870, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_m870, [trans_m870, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_m870).loops(1).id('kubejs:seq/m_870');

    let trans_marlin = 'kubejs:incomplete_marlin';
    event.recipes.create.sequenced_assembly('superbwarfare:marlin', 'superbwarfare:marlin_blueprint', [
        event.recipes.create.deploying(trans_marlin, [trans_marlin, 'superbwarfare:common_material_pack']), 
        event.recipes.create.deploying(trans_marlin, [trans_marlin, '#minecraft:logs']),                    
        event.recipes.create.deploying(trans_marlin, [trans_marlin, 'minecraft:iron_ingot']),               
        event.recipes.create.deploying(trans_marlin, [trans_marlin, 'create:iron_sheet']), 
        event.recipes.create.pressing(trans_marlin, trans_marlin),
        event.recipes.create.deploying(trans_marlin, [trans_marlin, 'immersiveengineering:light_engineering']),
        event.recipes.create.deploying(trans_marlin, [trans_marlin, 'superbwarfare:common_material_pack'])
    ]).transitionalItem(trans_marlin).loops(1).id('kubejs:seq/marlin');

    let trans_rpg = 'kubejs:incomplete_rpg';
    event.recipes.create.sequenced_assembly('superbwarfare:rpg', 'superbwarfare:rpg_blueprint', [
        event.recipes.create.deploying(trans_rpg, [trans_rpg, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_rpg, [trans_rpg, 'superbwarfare:he_head']),            
        event.recipes.create.deploying(trans_rpg, [trans_rpg, '#forge:ingots/steel']),
        event.recipes.create.deploying(trans_rpg, [trans_rpg, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_rpg, [trans_rpg, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_rpg, [trans_rpg, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_rpg).loops(2).id('kubejs:seq/rpg');

    let trans_mosin = 'kubejs:incomplete_mosin_nagant';
    event.recipes.create.sequenced_assembly('superbwarfare:mosin_nagant', 'superbwarfare:mosin_nagant_blueprint', [
        event.recipes.create.deploying(trans_mosin, [trans_mosin, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_mosin, [trans_mosin, '#minecraft:logs']),                  
        event.recipes.create.deploying(trans_mosin, [trans_mosin, 'minecraft:iron_ingot']), 
        event.recipes.create.pressing(trans_mosin, trans_mosin),
        event.recipes.create.deploying(trans_mosin, [trans_mosin, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_mosin, [trans_mosin, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_mosin).loops(1).id('kubejs:seq/mosin_nagant');

    let trans_mp5 = 'kubejs:incomplete_mp_5';
    event.recipes.create.sequenced_assembly('superbwarfare:mp_5', 'superbwarfare:mp_5_blueprint', [
        event.recipes.create.deploying(trans_mp5, [trans_mp5, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_mp5, [trans_mp5, '#forge:ingots/iron']),               
        event.recipes.create.deploying(trans_mp5, [trans_mp5, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_mp5, trans_mp5),
        event.recipes.create.deploying(trans_mp5, [trans_mp5, 'immersiveengineering:heavy_engineering']),
        event.recipes.create.deploying(trans_mp5, [trans_mp5, 'superbwarfare:rare_material_pack'])
    ]).transitionalItem(trans_mp5).loops(1).id('kubejs:seq/mp_5');

    // 航弹 (7x7 动力合成，大量火药填充)
    event.remove({ output: 'superbwarfare:medium_aerial_bomb' }); // 移除原配方
    event.recipes.create.mechanical_crafting('superbwarfare:medium_aerial_bomb', [
        '  III  ',
        ' IGGGI ',
        'IGGEGGI',
        'IGGEGGI',
        'IGGEGGI',
        ' IGGGI ',
        'I  I  I'
    ], {
        I: '#forge:ingots/iron',
        E: 'superbwarfare:grain',
        G: 'superbwarfare:high_energy_explosives'
    }).id('kubejs:mechanical/aerial_bomb_expensive');
    
    // ==========================================
    // 基础资源：无掉落物高产造石 (Lagless Cobble Gen)
    // ==========================================

    event.recipes.create.mixing('minecraft:cobblestone', [
        Fluid.of('minecraft:water', 100),
        Fluid.of('minecraft:lava', 1)
    ]).id('kubejs:create/mixing/lagless_cobblestone');

    event.recipes.mekanism.enriching(
        '16x minecraft:cobblestone', 
        'minecraft:flint'
    ).id('kubejs:mekanism/enriching/flint_to_cobblestone');
    
    // ==========================================
    // 7. 紫水晶蚀刻与培育 (Amethyst Cultivation)
    // ==========================================

    event.recipes.create.haunting(
        'minecraft:amethyst_block', 
        'minecraft:quartz_block'
    ).id('kubejs:haunting/quartz_to_amethyst');

    // 使用单步序列组装替换原有的注液配方，以在 JEI 中正确显示概率
    event.recipes.create.sequenced_assembly(
        [
            Item.of('minecraft:budding_amethyst').withChance(10.0), // 10% 概率出母岩
            Item.of('minecraft:amethyst_block').withChance(90.0)    // 90% 概率失败（返还紫水晶块）
        ], 
        'minecraft:amethyst_block', // 输入原料
        [
            // 加工步骤：注液机喷洒酸液（输入输出都填原料即可）
            event.recipes.create.filling(
                'minecraft:amethyst_block', 
                ['minecraft:amethyst_block', Fluid.of('alexscaves:acid', 500)]
            )
        ]
    ).transitionalItem('minecraft:amethyst_block').loops(1).id('kubejs:seq/amethyst_acid_etching');
    
    // ==========================================
    // 8. 晶体蚀刻与缠魂转化 (Crystal Etching & Haunting)
    // ==========================================

    event.recipes.create.filling(
        'ae2:damaged_budding_quartz', 
        [
            'ae2:quartz_block', 
            Fluid.of('alexscaves:acid', 500)
        ]
    ).id('kubejs:filling/ae2_quartz_to_damaged_budding');

    event.recipes.create.filling(
        'ae2:chipped_budding_quartz', 
        [
            'ae2:damaged_budding_quartz', 
            Fluid.of('alexscaves:acid', 500)
        ]
    ).id('kubejs:filling/ae2_damaged_to_chipped_budding');

    // ------------------------------------------
    // Mekanism: 赛特斯石英母岩阶梯式提纯
    // ------------------------------------------

    event.recipes.mekanism.injecting(
        'ae2:damaged_budding_quartz',        
        'ae2:quartz_block',                  
        '5x mekanism:hydrogen_chloride'    
    ).id('kubejs:injecting/ae2_quartz_to_damaged_budding');

    event.recipes.mekanism.injecting(
        'ae2:chipped_budding_quartz', 
        'ae2:damaged_budding_quartz', 
        '5x mekanism:hydrogen_chloride'
    ).id('kubejs:injecting/ae2_damaged_to_chipped_budding');

    event.recipes.mekanism.injecting(
        'ae2:flawed_budding_quartz', 
        'ae2:chipped_budding_quartz', 
        '5x mekanism:hydrogen_chloride'
    ).id('kubejs:injecting/ae2_chipped_to_flawed_budding');

    event.recipes.mekanism.injecting(
        'ae2:flawless_budding_quartz', 
        'ae2:flawed_budding_quartz', 
        '5x mekanism:hydrogen_chloride'
    ).id('kubejs:injecting/ae2_flawed_to_flawless_budding');

    event.recipes.create.haunting(
        'minecraft:amethyst_shard', 
        'create_tank_defenses:quartz_plate'
    ).id('kubejs:haunting/quartz_plate_to_amethyst_shard');

    // ==========================================
    // 9. 硫磺粉转化与获取 (Sulfur Processing)
    // ==========================================

    // 基础粉碎配方
    event.recipes.create.crushing([
        Item.of('alexscaves:radrock').withChance(0.25)
    ], 'alexscaves:radrock_chiseled').id('kubejs:crushing/radrock_chiseled_to_sulfur');

    // --- 硫粉转化逻辑 ---

    // 三种硫粉工作台 1:1 免费互转；转换配方精确指定来源与目标，避免同 tag 配方冲突。
    event.shapeless('immersiveengineering:dust_sulfur', [
        'mekanism:dust_sulfur'
    ]).id('kubejs:shapeless/sulfur_mek_to_ie');

    event.shapeless('mekanism:dust_sulfur', [
        'immersiveengineering:dust_sulfur'
    ]).id('kubejs:shapeless/sulfur_ie_to_mek');

    event.shapeless('alexscaves:sulfur_dust', [
        'immersiveengineering:dust_sulfur'
    ]).id('kubejs:shapeless/sulfur_ie_to_alex');

    event.shapeless('immersiveengineering:dust_sulfur', [
        'alexscaves:sulfur_dust'
    ]).id('kubejs:shapeless/sulfur_alex_to_ie');

    event.shapeless('alexscaves:sulfur_dust', [
        'mekanism:dust_sulfur'
    ]).id('kubejs:shapeless/sulfur_mek_to_alex');

    event.shapeless('mekanism:dust_sulfur', [
        'alexscaves:sulfur_dust'
    ]).id('kubejs:shapeless/sulfur_alex_to_mek');

    // --- 其他副产物配方 ---

    /* 已停用：四条基片制火药配方，保留旧定义供查阅。
    // 基片 + 碳粉基础路线：8 个基片 + 1 个煤/木炭粉 -> 4 个小撮火药。
    // 分成两条等价配方，避免依赖一个可能为空的复合 Tag。
    event.shapeless('4x createbigcannons:gunpowder_pinch', [
        '8x mekanism:substrate',
        '#forge:dusts/charcoal'
    ]).id('kubejs:shapeless/substrate_charcoal_dust_to_gunpowder');

    event.shapeless('4x createbigcannons:gunpowder_pinch', [
        '8x mekanism:substrate',
        '#forge:dusts/coal'
    ]).id('kubejs:shapeless/substrate_coal_dust_to_gunpowder');

    // 基片 + 硫 + 碳粉强化路线：7 基片 + 1 硫粉 + 1 煤/木炭粉 -> 12 个小撮火药。
    event.shapeless('12x createbigcannons:gunpowder_pinch', [
        '7x mekanism:substrate',
        '#forge:dusts/sulfur',
        '#forge:dusts/charcoal'
    ]).id('kubejs:shapeless/substrate_sulfur_charcoal_dust_to_gunpowder');

    event.shapeless('12x createbigcannons:gunpowder_pinch', [
        '7x mekanism:substrate',
        '#forge:dusts/sulfur',
        '#forge:dusts/coal'
    ]).id('kubejs:shapeless/substrate_sulfur_coal_dust_to_gunpowder');
    */

    // ==========================================
    // 11. 违禁品销毁 (Banned Item Disposal)
    // ==========================================
    event.shapeless('alexscaves:guano', [
        'kubejs:banned_item_placeholder'
    ]).id('kubejs:shapeless/banned_item_to_guano');

    // ==================================
    // 每日任务系统调度控制 - 合成配方
    // ==================================
    event.shapeless('kubejs:dailyjob_toggle_token', [
        'minecraft:torch',
        'minecraft:glowstone_dust'
    ]);
    event.shapeless('kubejs:realtime_price_terminal', [
        'minecraft:paper',
        'minecraft:lime_dye',
        'create_radar:radar_receiver_block'
    ]).id('kubejs:shapeless/realtime_price_terminal');

    // ==================================
    // 物资回收请求器合成
    // ==================================
    event.shapeless('kubejs:material_recovery_requester', [
        'minecraft:echo_shard',
        'create:transmitter'  
    ]).id('kubejs:shapeless/material_recovery_requester');

    // ==========================================
    // Immersive Engineering (沉浸工程) - 高效精炼与量产方案
    // ==========================================

    // IE 工业拆解：单发弹药回收（安全版）
    // ----------------------------------------------------------
    // 设计原则：
    // 1. Crusher 的 input 只使用标准单物品 Ingredient，避免批量 count/base_ingredient 造成配方解析异常。
    // 2. 每次只消耗 1 发弹药；材料回收概率按旧半批次配方的数学期望等比例折算。
    // 3. IE Crusher 必须拥有合法的确定主产物，因此统一产出 1 个“弹药拆解残渣”。
    // 4. 禁止使用 minecraft:air / count:0 作为主产物，避免 Recipe Sync 出现 Invalid item: minecraft:air。
    // 5. 单发能耗进一步下调：普通弹种 256 IF，狙击弹 512 IF，以减少处理时间与工业回收耗能。
    const ieAmmoRecycling = [
        {
            id: 'handgun_ammo', ammo: 'superbwarfare:handgun_ammo', energy: 256,
            secondaries: [
                { output: { item: 'create:copper_nugget' }, chance: 0.0625 },
                { output: { item: 'superbwarfare:high_energy_explosives' }, chance: 0.015625 },
                { output: { item: 'superbwarfare:primer' }, chance: 0.0140625 }
            ]
        },
        {
            id: 'rifle_ammo', ammo: 'superbwarfare:rifle_ammo', energy: 256,
            secondaries: [
                { output: { item: 'create:copper_nugget' }, chance: 0.0416666667 },
                { output: { item: 'immersiveengineering:nugget_steel' }, chance: 0.0416666667 },
                { output: { item: 'superbwarfare:high_energy_explosives' }, chance: 0.0104166667 },
                { output: { item: 'superbwarfare:primer' }, chance: 0.009375 }
            ]
        },
        {
            id: 'shotgun_ammo', ammo: 'superbwarfare:shotgun_ammo', energy: 256,
            secondaries: [
                { output: { item: 'create:copper_nugget' }, chance: 0.0416666667 },
                { output: { item: 'immersiveengineering:nugget_lead' }, chance: 0.0833333333 },
                { output: { item: 'superbwarfare:high_energy_explosives' }, chance: 0.0104166667 },
                { output: { item: 'superbwarfare:primer' }, chance: 0.009375 }
            ]
        },
        {
            id: 'sniper_ammo', ammo: 'superbwarfare:sniper_ammo', energy: 512,
            secondaries: [
                { output: { item: 'create:copper_nugget' }, chance: 0.125 },
                { output: { item: 'superbwarfare:tungsten_ingot' }, chance: 0.015625 },
                { output: { item: 'superbwarfare:high_energy_explosives' }, chance: 0.03125 },
                { output: { item: 'superbwarfare:primer' }, chance: 0.028125 }
            ]
        },
        {
            id: 'heavy_ammo', ammo: 'superbwarfare:heavy_ammo', energy: 256,
            secondaries: [
                { output: { item: 'create:copper_nugget' }, chance: 0.0416666667 },
                { output: { item: 'immersiveengineering:nugget_steel' }, chance: 0.0416666667 },
                { output: { item: 'superbwarfare:high_energy_explosives' }, chance: 0.0104166667 },
                { output: { item: 'superbwarfare:primer' }, chance: 0.009375 }
            ]
        }
    ];

    ieAmmoRecycling.forEach(recipe => {
        event.custom({
            type: 'immersiveengineering:crusher',
            input: { item: recipe.ammo },
            result: {
                base_ingredient: { item: 'kubejs:ammo_recycling_residue' },
                count: 1
            },
            secondaries: recipe.secondaries,
            energy: recipe.energy
        }).id(`kubejs:ie/crusher/recycle_${recipe.id}_balanced`);
    });

    // 弹药拆解残渣水洗：极低概率回收机械动力火炮“小撮火药”。
    // 0.01% = 0.0001；绝大多数残渣水洗后直接消失，不形成稳定火药产能。
    event.recipes.create.splashing(
        Item.of('createbigcannons:gunpowder_pinch').withChance(0.0001),
        'kubejs:ammo_recycling_residue'
    ).id('kubejs:create/splashing/ammo_recycling_residue_to_gunpowder_pinch');

    event.custom({
        type: 'immersiveengineering:crusher',
        input: { item: 'alexscaves:coprolith' },
        result: { base_ingredient: { item: 'createbigcannons:gunpowder_pinch' }, count: 2 },
        secondaries: [
            { output: { item: 'minecraft:bone_meal' }, chance: 1.0 }
        ],
        energy: 16000
    }).id('kubejs:ie/crusher/coprolith_to_nitropowder_high_yield');

    // IE 与 Create 的单固体材料灌装/注液路线完全对齐。
    [
        { id: 'nitropowder_napalm', input: { item: 'createbigcannons:nitropowder' }, fluid: 'forge:napalm', amount: 100, count: 8 },
        { id: 'nitropowder_diesel', input: { item: 'createbigcannons:nitropowder' }, fluid: 'forge:diesel', amount: 100, count: 3 },
        { id: 'petcoke_napalm', input: { item: 'immersivepetroleum:petcoke_dust' }, fluid: 'forge:napalm', amount: 10, count: 1 }
    ].forEach(recipe => {
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: recipe.input,
            results: [
                { base_ingredient: { item: 'superbwarfare:high_energy_explosives' }, count: recipe.count }
            ],
            fluid: { tag: recipe.fluid, amount: recipe.amount },
            energy: 12800
        }).id(`kubejs:ie/bottling_machine/high_energy_explosives_${recipe.id}`);
    });

    // IE 电弧炉：不消耗液体燃油的硝化火药粉工业路线。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'superbwarfare:high_energy_explosives', count: 8 }],
        input: { base_ingredient: { item: 'createbigcannons:nitropowder' }, count: 1 },
        additives: [
            { base_ingredient: { tag: 'forge:dusts/sulfur' }, count: 2 },
            { base_ingredient: { tag: 'forge:dusts/coal_coke' }, count: 1 }
        ],
        time: 180,
        energy: 102400
    }).id('kubejs:ie/arc_furnace/high_energy_explosives_dry_synthesis');

    event.custom({
    type: 'immersiveengineering:arc_furnace',
    results: [ { item: 'immersiveengineering:nugget_uranium' } ],
    input: { item: 'alexscaves:toxic_paste' },
    additives: [], // 补全空数组
    slag: { item: 'immersiveengineering:slag' },
    time: 100,
    energy: 102400
    }).id('kubejs:ie/arc_furnace/toxic_paste_to_uranium_guaranteed');

    event.custom({
        type: 'immersiveengineering:crusher',
        input: { item: 'alexscaves:scarlet_neodymium_ingot' },
        result: { base_ingredient: { item: 'fluxnetworks:flux_dust' }, count: 1 },
        secondaries: [
            { output: { item: 'minecraft:redstone' }, chance: 1.0 },
            { output: { item: 'alexscaves:scarlet_neodymium_ingot' }, chance: 0.5 }
        ],
        energy: 32000
    }).id('kubejs:ie/crusher/scarlet_neo_to_flux_high_yield');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [ { item: 'refinedstorage:quartz_enriched_iron', count: 3 } ],
        input: { item: 'minecraft:iron_ingot' },
        additives: [ { base_ingredient: { item: 'alexscaves:abyssmarine' }, count: 1 } ],
        slag: { item: 'immersiveengineering:slag' },
        time: 200,
        energy: 204800
    }).id('kubejs:ie/arc_furnace/abyssmarine_to_enriched_iron_high_yield');
    
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [ { item: 'minecraft:obsidian' } ],
        input: { item: 'minecraft:cobblestone' },
        additives: [ { base_ingredient: { item: 'minecraft:magma_block' }, count: 1 } ],
        time: 100,
        energy: 102400
    }).id('kubejs:ie/arc_furnace/cobble_magma_to_obsidian');

    // ==========================================
    // Immersive Engineering (沉浸工程) - RS/AE2 廉价高耗能替代方案
    // ==========================================

    event.custom({
    type: 'immersiveengineering:arc_furnace',
    results: [ { item: 'refinedstorage:silicon' } ],
    input: { tag: 'minecraft:smelts_to_glass' }, 
    additives: [], // 补全空数组
    slag: { item: 'immersiveengineering:slag' },
    time: 100,
    energy: 204800
    }).id('kubejs:ie/arc_furnace/sand_to_rs_silicon');

    event.custom({
    type: 'immersiveengineering:arc_furnace',
    results: [ { item: 'ae2:silicon' } ],
    input: { tag: 'minecraft:smelts_to_glass' },
    additives: [], // 补全空数组
    slag: { item: 'immersiveengineering:slag' },
    time: 100,
    energy: 204800
    }).id('kubejs:ie/arc_furnace/sand_to_ae2_silicon');

    const rsProcessors = [
        { metal: 'minecraft:iron_ingot', result: 'refinedstorage:basic_processor' },
        { metal: 'minecraft:gold_ingot', result: 'refinedstorage:improved_processor' },
        { metal: 'minecraft:diamond', result: 'refinedstorage:advanced_processor' }
    ];

    // 全部 RS 处理器均恢复红石主材，不再消耗电弧炉核心。
    rsProcessors.forEach(proc => {
        const additives = [
            { base_ingredient: { item: proc.metal }, count: 1 },
            { base_ingredient: { tag: 'forge:silicon' }, count: 1 }
        ];
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [ { item: proc.result, count: 1 } ],
            input: { item: 'minecraft:redstone' },
            additives: additives,
            time: 300,
            energy: 450000 
        }).id(`kubejs:ie/arc_furnace/${proc.result.split(':')[1]}_batch`);
    });

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [ { item: 'refinedstorage:machine_casing' } ],
        input: { item: 'minecraft:stone' }, // 不再消耗核心；石头由辅材恢复为主材。
        additives: [
            { base_ingredient: { item: 'refinedstorage:quartz_enriched_iron' }, count: 4 }
        ],
        time: 400,
        energy: 409600
    }).id('kubejs:ie/arc_furnace/rs_machine_casing_cheap');

    // AE2：fluix 水晶的电弧炉配方已迁移至 recipes/ae2.js
    // （kubejs:ie/arc_furnace/fluix_crystal_efficient_fixed），此处不再重复注册。

    const ae2Processors = [
        { material: 'minecraft:gold_ingot', result: 'ae2:logic_processor' },
        { material: 'ae2:certus_quartz_crystal', result: 'ae2:calculation_processor' },
        { material: 'minecraft:diamond', result: 'ae2:engineering_processor' }
    ];

    // 全部 AE2 处理器均恢复红石主材，不再消耗电弧炉核心。
    ae2Processors.forEach(proc => {
        const additives = [
            { base_ingredient: { item: proc.material }, count: 1 },
            { base_ingredient: { tag: 'forge:silicon' }, count: 1 }
        ];
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [ { item: proc.result, count: 1 } ],
            input: { item: 'minecraft:redstone' },
            additives: additives,
            time: 300,
            energy: 450000 
        }).id(`kubejs:ie/arc_furnace/${proc.result.split(':')[1]}_batch`);
    });

    // ==========================================
    // Immersive Engineering (沉浸工程) - 大宗建材与跨模组代工
    // ==========================================

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mekanismgenerators:fission_reactor_casing', count: 8 }],
        input: { item: 'mekanism:steel_casing' }, // 不再消耗核心；钢质机壳恢复为主材。
        additives: [
            { base_ingredient: { tag: 'forge:ingots/lead' }, count: 4 }
        ],
        time: 400,        
        energy: 409600    
    }).id('kubejs:ie/arc_furnace/fission_casing_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mekanismgenerators:fission_fuel_assembly', count: 1 }],
        input: { item: 'mekanism:basic_chemical_tank' }, // 不再消耗核心；基础化学储罐恢复为主材。
        additives: [
            { base_ingredient: { tag: 'forge:ingots/lead' }, count: 2 },
            { base_ingredient: { tag: 'forge:ingots/steel' }, count: 2 }
        ],
        time: 400,
        energy: 409600
    }).id('kubejs:ie/arc_furnace/fission_fuel_assembly_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mekanismgenerators:control_rod_assembly', count: 4 }],
        input: { item: 'mekanism:basic_chemical_tank' }, // 不再消耗核心；基础化学储罐恢复为主材。
        additives: [
            { base_ingredient: { tag: 'forge:ingots/lead' }, count: 2 },
            { base_ingredient: { item: 'minecraft:redstone' }, count: 2 }
        ],
        time: 400,
        energy: 409600
    }).id('kubejs:ie/arc_furnace/control_rod_assembly_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mekanism:steel_casing', count: 4 }],
        input: { tag: 'forge:glass' }, // 不再消耗核心；玻璃恢复为主材。
        additives: [
            { base_ingredient: { tag: 'forge:ingots/steel' }, count: 4 },
            { base_ingredient: { tag: 'forge:ingots/osmium' }, count: 4 }
        ],
        time: 400,
        energy: 409600
    }).id('kubejs:ie/arc_furnace/mek_steel_casing_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'create:brass_ingot', count: 5 }],
        input: { item: 'minecraft:redstone' }, // 主输入改为红石粉作为催化剂
        additives: [
            { base_ingredient: { tag: 'forge:ingots/copper' }, count: 1 },
            { base_ingredient: { tag: 'forge:ingots/zinc' }, count: 1 }
        ],
        time: 300,        // 耗时增加至 300 tick (15秒)
        energy: 256000    // 相应提高总耗能
    }).id('kubejs:ie/arc_furnace/brass_ingot_high_yield');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'create:andesite_casing', count: 4 }],
        input: { tag: 'minecraft:logs' },
        additives: [{ base_ingredient: { item: 'create:andesite_alloy' }, count: 1 }],
        time: 400,
        energy: 409600
    }).id('kubejs:ie/arc_furnace/create_andesite_casing_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'create:brass_casing', count: 4 }],
        input: { tag: 'minecraft:logs' },
        additives: [{ base_ingredient: { tag: 'forge:ingots/brass' }, count: 1 }],
        time: 400,
        energy: 409600
    }).id('kubejs:ie/arc_furnace/create_brass_casing_bulk');
    
    event.custom({
        type: 'immersiveengineering:metal_press',
        mold: 'immersiveengineering:mold_gear',
        result: { item: 'create:steam_engine' },
        input: { 
            base_ingredient: { tag: 'forge:ingots/copper' }, 
            count: 1 
        },
        energy: 409600
    }).id('kubejs:ie/metal_press/create_steam_engine_cheap');

    // ------------------------------------------
    // 1. 机械动力 (Create) 产线
    // ------------------------------------------
    event.remove({ id: 'create:splashing/ice' });

    event.recipes.create.splashing('8x minecraft:packed_ice', 'minecraft:blue_ice')
        .id('kubejs:create/splashing/blue_ice_to_packed_ice');
    event.recipes.create.splashing('8x minecraft:ice', 'minecraft:packed_ice')
        .id('kubejs:create/splashing/packed_ice_to_ice');
    event.recipes.create.splashing('8x minecraft:snow_block', 'minecraft:ice')
        .id('kubejs:create/splashing/ice_to_snow_block');
    event.recipes.create.splashing('4x minecraft:snowball', 'minecraft:snow_block')
        .id('kubejs:create/splashing/snow_block_to_snowball');

    event.recipes.create.mixing('16x minecraft:snowball', [
        Fluid.of('minecraft:water', 250),
        'minecraft:snowball'
    ]).id('kubejs:create/mixing/water_to_snow');

    // ------------------------------------------
    // 2. 通用机械 (Mekanism) 产线
    // ------------------------------------------
    // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
    // event.custom({
    //     type: "mekanism:reaction",
    //     itemInput: { ingredient: { item: "minecraft:snow_block" } },
    //     fluidInput: { amount: 1000, fluid: "minecraft:water" },
    //     gasInput: { amount: 200, gas: "mekanism:oxygen" },
    //     itemOutput: { item: "minecraft:ice", count: 1 },
    //     gasOutput: { amount: 50, gas: "mekanism:oxygen" },
    //     duration: 100,
    //     energyRequired: 800
    // }).id('kubejs:mekanism/prc/water_to_ice');
    event.custom({
        type: "mekanism:reaction",
        itemInput: { ingredient: { item: "minecraft:snow_block" } },
        fluidInput: { amount: 1000, fluid: "minecraft:water" },
        gasInput: { amount: 200, gas: "mekanism:oxygen" },
        itemOutput: { item: "minecraft:ice", count: 1 },
        gasOutput: { amount: 50, gas: "mekanism:oxygen" },
        duration: 100,
        energyRequired: 800
    }).id('kubejs:mekanism/prc/water_to_ice');
    // 融合机提供更易自动化的一步式路线，并以盐作为额外催化材料。
    event.recipes.mekanism.combining('2x minecraft:blue_ice', '12x minecraft:packed_ice', '#forge:dusts/salt').id('kubejs:mekanism/combining/blue_ice_boost');

    // ------------------------------------------
    // 3. 沉浸工程 (IE) 产线
    // ------------------------------------------
    
    event.custom({
        type: 'immersiveengineering:metal_press',
        mold: 'immersiveengineering:mold_packing_9',
        result: { item: 'minecraft:ice' },
        input: { base_ingredient: { item: 'minecraft:snow_block' }, count: 4 },
        energy: 102400 
    }).id('kubejs:ie/metal_press/snow_to_ice');

    
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        inputs: [ 
            { base_ingredient: { item: 'minecraft:snowball' } } 
        ],
        results: [ 
            { item: 'minecraft:ice', count: 1 } 
        ],
        fluid: { tag: 'minecraft:water', amount: 1000 },
        energy: 64000 
    }).id('kubejs:ie/bottling_machine/industrial_ice_making');

    // ==========================================
    // 沉浸工程 (IE) - 蓝冰压缩路线
    // 64x 原版冰块 + 1x 盐(#forge:dusts/salt) -> 1x 蓝冰，必定副产 1x 雪球。
    // 按冰-浮冰-蓝冰的 9 合 1 压缩链折算。
    // 时间与能耗对齐 IE 原生电弧炉的基础烧锭档（如 dust_iron / dust_copper -> 锭）：
    // 100 tick / 51200 FE，与 30 条原生粉末烧锭配方完全一致。
    // ==========================================
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'minecraft:blue_ice', count: 1 }],
        input: { base_ingredient: { item: 'minecraft:ice' }, count: 64 },
        additives: [
            { base_ingredient: { tag: 'forge:dusts/salt' }, count: 1 }
        ],
        secondaries: [
            { output: { item: 'minecraft:snowball' }, chance: 1.0 }
        ],
        time: 100,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/snowball_to_blue_ice');

    // ==========================================
    // 矿物处理补充 (Ore Processing Fixes)
    // ==========================================
    event.recipes.mekanism.smelting(
        'superbwarfare:tungsten_ingot', 
        'superbwarfare:scheelite'
    ).id('kubejs:mekanism/smelting/scheelite_to_tungsten_ingot');

    event.recipes.mekanism.smelting(
        'superbwarfare:cemented_carbide_ingot', 
        'superbwarfare:raw_cemented_carbide_powder'
    ).id('kubejs:mekanism/smelting/raw_cemented_carbide_powder_to_ingot');

    // ==========================================
    // 硬质合金粉末的碳源扩展
    // ==========================================
    // SBW 原版配方（7 钨粉 + 1 铁粉 + 1 焦煤粉 -> 8 粉末）只接受焦煤粉。
    // 现改为三条并列配方，按碳源分档：
    //   煤炭粉（最廉价，劣化）-> 6
    //   焦煤粉（与原版持平）  -> 8
    //   石油焦粉（炼油副产）  -> 9，多产 1 个作为处理更复杂碳源的回报
    // 钨粉/铁粉用量与产出基数均保持不变。
    event.remove({ id: 'superbwarfare:raw_cemented_carbide_powder' });

    // ⚠ 严重警告：KubeJS 自带的 Rhino 分支不支持数组展开符。
    //    写成 `[...carbidePowderBase, x]` 会直接抛 syntax error，
    //    而语法错误 = 整个 military_and_industry.js 解析失败、文件内全部配方消失。
    //    必须用 concat 拼接（或用字面量数组）。
    const carbidePowderBase = [
        '7x #forge:dusts/tungsten',
        '1x #forge:dusts/iron'
    ];

    event.shapeless(
        '6x superbwarfare:raw_cemented_carbide_powder',
        carbidePowderBase.concat(['#forge:dusts/coal'])
    ).id('kubejs:shapeless/raw_cemented_carbide_powder_from_coal_dust');

    event.shapeless(
        '8x superbwarfare:raw_cemented_carbide_powder',
        carbidePowderBase.concat(['#forge:dusts/coal_coke'])
    ).id('kubejs:shapeless/raw_cemented_carbide_powder_from_coke_dust');

    event.shapeless(
        '9x superbwarfare:raw_cemented_carbide_powder',
        carbidePowderBase.concat(['immersivepetroleum:petcoke_dust'])
    ).id('kubejs:shapeless/raw_cemented_carbide_powder_from_petcoke_dust');

    // ==========================================
    // 1. 手枪弹药盒 (Handgun Ammo Box)
    // ==========================================
    // 配方 1: 使用 机械动力 纸板
    event.recipes.create.compacting(
        'superbwarfare:handgun_ammo_box', 
        ['30x superbwarfare:handgun_ammo', 'create:cardboard']
    );
    // 配方 2: 使用 沉浸工程 纤维板
    event.recipes.create.compacting(
        'superbwarfare:handgun_ammo_box', 
        ['30x superbwarfare:handgun_ammo', 'immersiveengineering:fiberboard']
    );

    // ==========================================
    // 2. 步枪弹药盒 (Rifle Ammo Box)
    // ==========================================
    // 配方 3: 使用 机械动力 纸板
    event.recipes.create.compacting(
        'superbwarfare:rifle_ammo_box', 
        ['30x superbwarfare:rifle_ammo', 'create:cardboard']
    );
    // 配方 4: 使用 沉浸工程 纤维板
    event.recipes.create.compacting(
        'superbwarfare:rifle_ammo_box', 
        ['30x superbwarfare:rifle_ammo', 'immersiveengineering:fiberboard']
    );

    // ==========================================
    // 3. 狙击枪弹药盒 (Sniper Ammo Box)
    // ==========================================
    // 配方 5: 使用 机械动力 纸板
    event.recipes.create.compacting(
        'superbwarfare:sniper_ammo_box', 
        ['12x superbwarfare:sniper_ammo', 'create:cardboard']
    );
    // 配方 6: 使用 沉浸工程 纤维板
    event.recipes.create.compacting(
        'superbwarfare:sniper_ammo_box', 
        ['12x superbwarfare:sniper_ammo', 'immersiveengineering:fiberboard']
    );

    // ==========================================
    // 4. 霰弹枪弹药盒 (Shotgun Ammo Box)
    // ==========================================
    // 配方 7: 使用 机械动力 纸板
    event.recipes.create.compacting(
        'superbwarfare:shotgun_ammo_box', 
        ['12x superbwarfare:shotgun_ammo', 'create:cardboard']
    );
    // 配方 8: 使用 沉浸工程 纤维板
    event.recipes.create.compacting(
        'superbwarfare:shotgun_ammo_box', 
        ['12x superbwarfare:shotgun_ammo', 'immersiveengineering:fiberboard']
    );
});

ServerEvents.recipes(event => {
// 1. 删除原有的穿甲弹模组配方
    event.remove({ id: 'superbwarfare:perk/ap_bullet' });

    // 2. 添加沉浸工程电弧炉新配方：空模组 + 钨块(tag) -> 穿甲弹模组
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:ap_bullet' } // 输出：穿甲弹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { tag: 'forge:storage_blocks/tungsten' }, count: 32 }, // 辅料：钨块 (使用 tag)
        ],
        slag: { item: 'immersiveengineering:slag' }, // 副产物
        time: 200,                          // 耗时
        energy: 51200                       // 耗能
    }).id('kubejs:ie/arc_furnace/ap_bullet');
    
    // 3. 删除原有的空尖弹模组配方
    event.remove({ id: 'superbwarfare:perk/jhp_bullet' });

    // 4. 添加沉浸工程电弧炉新配方：空模组 + 铜块(tag) -> 空尖弹模组
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:jhp_bullet' } // 输出：空尖弹模组
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { tag: 'forge:storage_blocks/copper' }, count: 32 }, // 辅料：铜块 (使用 tag)
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物（纸浆）
        time: 200,                          // 耗时
        energy: 51200                       // 耗能
    }).id('kubejs:ie/arc_furnace/jhp_bullet');

    // 5. 删除原有的银弹模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/silver_bullet' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:silver_bullet' } // 输出：银弹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { tag: 'forge:storage_blocks/silver' }, count: 32 }, // 辅料：银块 (使用 tag)
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/silver_bullet');

    // 6. 删除原有的淬毒弹模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/poisonous_bullet' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:poisonous_bullet' } // 输出：淬毒弹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { tag: 'forge:storage_blocks/lead' }, count: 32 }, // 辅料：铅块 (使用 tag)
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/poisonous_bullet');

    // 7. 删除原有的微型导弹模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/micro_missile' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:micro_missile' } // 输出：微型导弹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'superbwarfare:grain' }, count: 32 }, // 辅料：推进药柱 (保留 item，模组特有物品)
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/micro_missile');
    // 8. 删除原有的燃烧弹模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/incendiary_bullet' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:incendiary_bullet' } // 输出：燃烧弹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'minecraft:blaze_powder' }, count: 32 }, // 辅料：烈焰粉
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/incendiary_bullet');

    // 9. 删除原有的丘比特之箭模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/cupid_arrow' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:cupid_arrow' } // 输出：丘比特之箭
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' }, // 副材：空模组（原主料）
            { base_ingredient: { item: 'supplementaries:fodder' }, count: 32 }, // 副材：饲料堆
            { base_ingredient: { tag: 'forge:crops/nether_wart' }, count: 32 }, // 副材：下界疣
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/cupid_arrow');
    // 10. 删除原有的镇暴弹模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/riot_bullet' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:riot_bullet' } // 输出：镇暴弹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'minecraft:slime_block' }, count: 32 }, // 辅料：黏液块
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/riot_bullet');

    // 11. 删除原有的相位穿透弹模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/phase_penetrating_bullet' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:phase_penetrating_bullet' } // 输出：相位穿透弹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' }, // 副材：空模组（原主料）
            { base_ingredient: { tag: 'forge:ingots/netherite' }, count: 12 }, // 副材：下界合金锭
            { base_ingredient: { item: 'superbwarfare:ap_head' }, count: 32 }, // 副材：穿甲弹头
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/phase_penetrating_bullet');

    // 12. 删除原有的刀片弹模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/blade_bullet' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:blade_bullet' } // 输出：刀片弹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'superbwarfare:knife' }, count: 8 }, // 辅料：军刀
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/blade_bullet');
    // 13. 删除原有的再生模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/regeneration' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:regeneration' } // 输出：再生模组
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材；因红石总量 128 超过 IE 单格 64 上限，改为红石块并整体减半。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'minecraft:daylight_detector' }, count: 32 }, // 减半后：32（原 64）
            { base_ingredient: { item: 'minecraft:redstone_block' }, count: 16 }, // 红石块 16 个 = 144 红石，单格 16 远低于 64 上限
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/regeneration');
    // 14. 删除原有的涡轮增压器模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/turbo_charger' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:turbo_charger' } // 输出：涡轮增压器
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' }, // 副材：空模组（原主料）
            { base_ingredient: { item: 'minecraft:piston' }, count: 16 }, // 副材：活塞
            { base_ingredient: { item: 'create:propeller' }, count: 32 }, // 副材：扇叶
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/turbo_charger');

    // 15. 删除原有的强力吸引模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/powerful_attraction' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:powerful_attraction' } // 输出：强力吸引
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'alexscaves:telecore' }, count: 16 }, // 辅料：磁流核
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/powerful_attraction');

    // 16. 删除原有的智慧芯片模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/intelligent_chip' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:intelligent_chip' } // 输出：智慧芯片
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'superbwarfare:ancient_cpu' }, count: 16 }, // 辅料：古代处理器
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/intelligent_chip');
    // 17. 删除原有的背包连弹夹模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/backpack_linked_magazine' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:backpack_linked_magazine' } // 输出：背包连弹夹
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { tag: 'forge:chests/ender' }, count: 32 }, // 辅料：末影箱 (使用 tag)
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/backpack_linked_magazine');

    // 18. 删除原有的强效冷却器模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/powerful_cooler' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:powerful_cooler' } // 输出：强效冷却器
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材；因蓝冰总量 128 超过 IE 单格 64 上限，按蓝图 half-current 口径整体减半。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'minecraft:blue_ice' }, count: 64 }, // 减半后：64（原 64 + 64 = 128，合并后仍超上限，故按 half-current 再减半回 64）
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/powerful_cooler');

    // 19. 删除原有的萤火虫模组配方并添加新配方
    event.remove({ id: 'superbwarfare:perk/firefly' });
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:firefly' } // 输出：萤火虫
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主料与其余原料全部转为副材；因高能炸药总量 128 超过 IE 单格 64 上限，按蓝图 half-current 口径整体减半。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { item: 'superbwarfare:empty_perk' },
            { base_ingredient: { item: 'superbwarfare:high_energy_explosives' }, count: 64 } // 减半后：64（原 64 + 64 = 128，合并后仍超上限，故按 half-current 再减半回 64）
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/firefly');
    // Create Big Cannons 原版 Hardened Nitro 磨粉配方在当前整合环境中无法正常工作：
    // 明确移除原配方后，以相同机器类型重新注册 1 Hardened Nitro -> 2 Nitropowder。
    event.remove({ id: 'createbigcannons:milling/nitropowder' });
    event.recipes.create.milling(
        '2x createbigcannons:nitropowder',
        'createbigcannons:hardened_nitro'
    ).id('kubejs:create/milling/hardened_nitro_to_nitropowder');

    // 凝硝通过烟熏炉得到硝化粉
    event.smoking('createbigcannons:nitropowder', 'createbigcannons:congealed_nitro').xp(5.0).id('kubejs:smoking/congealed_nitro_to_powder');

    // 用化学压射室（注射仓）以过热钠处理岩浆膏；旧氧气路线已被替换。
    event.recipes.mekanism.injecting(
        'createbigcannons:congealed_nitro',
        'minecraft:magma_cream',
        { gas: 'mekanism:superheated_sodium', amount: 75 }
    ).id('kubejs:injecting/magma_to_nitro');
    // ==========================================
    // 沉浸工程 (IE) - 人造金刚石 (HOP石墨路线)
    // ==========================================

    // 1. 3x 烈焰粉（主材料）+ 1x HOP石墨锭（辅料）-> 1x 钻石
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'minecraft:diamond' }
        ],
        input: {
            base_ingredient: { item: 'minecraft:blaze_powder' },
            count: 3
        },                                                          // 主输入：3x 烈焰粉
        additives: [
            {
                base_ingredient: { item: 'immersiveengineering:ingot_hop_graphite' },
                count: 1
            }                                                       // 辅料：1x HOP石墨锭
        ],
        time: 200,       // 耗时 (200 tick = 10秒)
        energy: 102400   // 耗能 (参考了你脚本中其他矿物处理的平衡)
    }).id('kubejs:ie/arc_furnace/diamond_from_hop_graphite');

    // 2. 8x 烈焰粉 + 3x HOP石墨粉 -> 3x 钻石碎粒
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'createaddition:diamond_grit', count: 3 }
        ],
        input: {
            base_ingredient: { item: 'minecraft:blaze_powder' },
            count: 8
        },                                                          // 主输入：8x 烈焰粉
        additives: [
            { 
                base_ingredient: { item: 'immersiveengineering:dust_hop_graphite' }, 
                count: 3 
            }                                                       // 辅料：3x HOP石墨粉
        ],
        time: 200,
        energy: 102400
    }).id('kubejs:ie/arc_furnace/diamond_grit_from_hop_graphite');

    // 玫瑰石英块 -> 4x 玫瑰石英 (粉碎轮)
    event.recipes.create.crushing([
        Item.of('create:rose_quartz').withChance(0.25) 
    ], 'create:rose_quartz_block') 

    // ==========================================
    // 反质子核合成机 - 弹药晋升产线 (最终修复版)
    // ==========================================

    // 1. 64x 步枪弹药 + 1mB 反物质 -> 64x 重型弹药 (耗时 60秒 = 1200 ticks)
    event.custom({
        type: 'mekanism:nucleosynthesizing',
        itemInput: { amount: 64, ingredient: { item: 'superbwarfare:rifle_ammo' } },
        gasInput: { amount: 1, gas: 'mekanism:antimatter' },
        output: { item: 'superbwarfare:heavy_ammo', count: 64 }, // 这里改成了 output
        duration: 1200
    }).id('kubejs:mekanism/nucleosynthesizing/batch_rifle_to_heavy_ammo');

    // 2. 64x 狙击枪弹药 + 1mB 反物质 -> 64x 重型弹药 (耗时 30秒 = 600 ticks)
    event.custom({
        type: 'mekanism:nucleosynthesizing',
        itemInput: { amount: 64, ingredient: { item: 'superbwarfare:sniper_ammo' } },
        gasInput: { amount: 1, gas: 'mekanism:antimatter' },
        output: { item: 'superbwarfare:heavy_ammo', count: 64 }, // 这里改成了 output
        duration: 600
    }).id('kubejs:mekanism/nucleosynthesizing/batch_sniper_to_heavy_ammo');

    // 3. 64x 重型弹药 + 1mB 反物质 -> 64x 小口径炮弹 (耗时 60秒 = 1200 ticks)
    event.custom({
        type: 'mekanism:nucleosynthesizing',
        itemInput: { amount: 64, ingredient: { item: 'superbwarfare:heavy_ammo' } },
        gasInput: { amount: 1, gas: 'mekanism:antimatter' },
        output: { item: 'superbwarfare:small_shell_ap', count: 64 }, // 这里改成了 output
        duration: 1200
    }).id('kubejs:mekanism/nucleosynthesizing/batch_heavy_to_small_shell');

    // 4. 4x 小口径炮弹 + 1mB 反物质 -> 4x 小型火箭弹 (耗时 20秒 = 400 ticks)
    event.custom({
        type: 'mekanism:nucleosynthesizing',
        itemInput: { amount: 4, ingredient: { item: 'superbwarfare:small_shell_ap' } },
        gasInput: { amount: 1, gas: 'mekanism:antimatter' },
        output: { item: 'superbwarfare:small_rocket', count: 4 }, // 这里改成了 output
        duration: 400
    }).id('kubejs:mekanism/nucleosynthesizing/batch_small_shell_to_rocket');

    // 5. 6x 小型火箭弹 + 1mB 反物质 -> 6x 40mm榴弹 (耗时 30秒 = 600 ticks)
    event.custom({
        type: 'mekanism:nucleosynthesizing',
        itemInput: { amount: 6, ingredient: { item: 'superbwarfare:small_rocket' } },
        gasInput: { amount: 1, gas: 'mekanism:antimatter' },
        output: { item: 'superbwarfare:grenade_40mm', count: 6 },
        duration: 600
    }).id('kubejs:mekanism/nucleosynthesizing/batch_small_rocket_to_grenade_40mm');

    // 6. 6x 迫击炮弹 + 1mB 反物质 -> 6x 40mm榴弹 (耗时 60秒 = 1200 ticks)
    event.custom({
        type: 'mekanism:nucleosynthesizing',
        itemInput: { amount: 6, ingredient: { item: 'superbwarfare:mortar_shell' } },
        gasInput: { amount: 1, gas: 'mekanism:antimatter' },
        output: { item: 'superbwarfare:grenade_40mm', count: 6 },
        duration: 1200
    }).id('kubejs:mekanism/nucleosynthesizing/batch_mortar_shell_to_grenade_40mm');

    // 7. 12x 岩浆膏 + 1mB 反物质 -> 16x 凝硝 (耗时 60秒 = 1200 ticks)
    event.custom({
        type: 'mekanism:nucleosynthesizing',
        itemInput: { amount: 12, ingredient: { item: 'minecraft:magma_cream' } },
        gasInput: { amount: 1, gas: 'mekanism:antimatter' },
        output: { item: 'createbigcannons:congealed_nitro', count: 16 },
        duration: 1200
    }).id('kubejs:mekanism/nucleosynthesizing/batch_magma_to_congealed_nitro');
    // ==========================================
    // 0.8.9 白磷弹药补充 (WP Ammunition Supplement)
    // ==========================================

    // 迫击炮弹 + 白磷弹头 -> 白磷迫击炮弹
    // 四枚普通迫击炮弹共用一个 WP 弹头组件，产出四枚白磷迫击炮弹。
    event.shapeless('4x superbwarfare:mortar_shell_wp', [
        '4x superbwarfare:mortar_shell',
        'superbwarfare:wp_head'
    ]).id('kubejs:crafting/mortar_shell_wp_batch');

    // 白磷弹头替代配方：
    // 铁板作为弹头外壳；硫粉作为主要燃烧/点火材料；
    // 高能炸药负责弹头爆散。优先使用 Forge Tag 兼容跨模组材料。
    // 不删除 SBW 0.8.9 原配方，仅额外提供替代路线。
    event.shaped('2x superbwarfare:wp_head', [
        'ISI',
        'SES',
        'ISI'
    ], {
        I: '#forge:plates/iron',
        S: '#forge:dusts/sulfur',
        E: 'superbwarfare:high_energy_explosives'
    }).id('kubejs:crafting/wp_head_industrial_alternative');

    // Create：凝固汽油强化白磷弹头生产。
    // 相比手工路线提高单批产率，但需要加热搅拌与 Napalm 流体供应。
    event.recipes.create.mixing(
        '4x superbwarfare:wp_head',
        [
            '2x #forge:plates/iron',
            '2x #forge:dusts/sulfur',
            'superbwarfare:high_energy_explosives',
            Fluid.of('immersivepetroleum:napalm', 250)
        ]
    ).heated().id('kubejs:create/mixing/wp_head_napalm');

    // IE：工业灌装路线。
    // 直接将高爆弹头改装成白磷/凝固汽油弹头，体现 IE 的高吞吐化工优势。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        inputs: [
            { base_ingredient: { item: 'superbwarfare:he_head' } },
            { base_ingredient: { tag: 'forge:dusts/sulfur' }, count: 2 }
        ],
        results: [
            { item: 'superbwarfare:wp_head', count: 2 }
        ],
        fluid: {
            tag: 'forge:napalm',
            amount: 250
        },
        energy: 128000
    }).id('kubejs:ie/bottling_machine/wp_head_napalm');

    // Create：Napalm 辅助的白磷迫击炮弹批量装填。
    // 保留 1 个 WP 弹头作为核心组件，以 Napalm 提高同批次产率。
    event.recipes.create.mixing(
        '6x superbwarfare:mortar_shell_wp',
        [
            '4x superbwarfare:mortar_shell',
            'superbwarfare:wp_head',
            Fluid.of('immersivepetroleum:napalm', 250)
        ]
    ).heated().id('kubejs:create/mixing/mortar_shell_wp_napalm');

    // ==========================================
    // 铝热剂与钛装甲材料兼容修复 (Thermite Fix)
    // ==========================================

    // 1. 彻底删除原版可能写死物品 ID 的铝热剂配方
        event.remove({ output: 'create_tank_defenses:thermite_dust' });

    // 2. 添加支持通用矿物词典 (Tag) 的无序合成配方
    event.shapeless('2x create_tank_defenses:thermite_dust', [
        '3x #forge:dusts/iron_oxide',
        '#forge:dusts/aluminum'
    ]).id('kubejs:crafting/thermite_dust_tag_fix');

    // 3. 机械动力铝粉兜底配方
    // 防止 create_tank_defenses:aluminum_dust 在部分情况下未正确匹配铝粉 Tag
    event.shapeless('2x create_tank_defenses:thermite_dust', [
        '3x #forge:dusts/iron_oxide',
        'create_tank_defenses:aluminum_dust'
    ]).id('kubejs:crafting/thermite_dust_create_aluminum_fix');
    // ==========================================
    // 阿尔法钛锭材料兼容修复 (Alpha Titanium Fix)
    // ==========================================
    
    // 直接将产出为“阿尔法钛锭”的配方中，写死的铝锭替换为通用 Tag
    // 这里同时写了两条，防止原配方写死的是 Create 的铝锭或是 IE 的铝锭
    event.replaceInput(
        { output: 'create_tank_defenses:alpha_titanium_ingot', type: 'create:mixing' },
        'create_tank_defenses:aluminum_ingot',
        '#forge:ingots/aluminum'
    );
    
    event.replaceInput(
        { output: 'create_tank_defenses:alpha_titanium_ingot', type: 'create:mixing' },
        'immersiveengineering:ingot_aluminum',
        '#forge:ingots/aluminum'
    );

    // ==========================================
    // 物质炮 (Matter Cannon) - 重型机械动力装配
    // ==========================================
    
    // 移除原配方
    event.remove({ output: 'ae2:matter_cannon' });

    // 机械动力合成：8x5 枪械构型
    event.recipes.create.mechanical_crafting('ae2:matter_cannon', [
        '  MEM   ', // 顶部瞄准镜/导能模块
        'SCCCCFSS', // 上半枪管 (4个 256k 组件)
        'SAAAAFFS', // 下半枪管 (4个 AppFlux 核心)
        '     PP ', // 复合装甲板握把连接处
        '     PP '  // 复合装甲板底部握把
    ], {
        C: 'ae2:cell_component_256k',
        A: 'appflux:core_256k',
        F: 'ae2:formation_core',
        E: 'ae2:dense_energy_cell',
        M: 'ae2:molecular_assembler',
        P: 'spore:compound_plate',
        S: 'superbwarfare:cemented_carbide_ingot'
    }).id('kubejs:mechanical/ae2_matter_cannon_heavy');
    // ==========================================
    // SW: 龙牙反坦克路障 (金字塔构型)
    // ==========================================
    
    // 1. 先清除工作台或原模组的旧配方
    event.remove({ output: 'superbwarfare:dragon_teeth' });

    // 2. 机械动力装配线：1-3-5 金字塔矩阵 (1个硬质合金锭 + 8个混凝土)
    event.recipes.create.mechanical_crafting('4x superbwarfare:dragon_teeth', [
        '  M  ',
        ' CCC ',
        'CCCCC'
    ], {
        M: 'superbwarfare:cemented_carbide_ingot',
        // 兼容沉浸工程的普通混凝土与大麻混凝土
        C: ['immersiveengineering:concrete', 'immersiveengineering:hempcrete']
    }).id('kubejs:mechanical/sw_dragon_teeth_pyramid');

    // ==========================================
    // 生物孢子诱饵 (Biological Spore Bait) - 序列装配
    // ==========================================
    const baitInputs = [
        { item: 'create:sweet_roll', steps: 6 },
        { item: 'create:honeyed_apple', steps: 6 },
        { item: 'spore:stuffed_abomination', steps: 6 },
        { item: 'spore:amalgamated_roast', steps: 6 },
        { item: 'spore:eldritch_sushi', steps: 6 },
        { item: 'alexscaves:dinosaur_chop', steps: 3 }, 
        { item: 'alexscaves:slam', steps: 6 }
    ];
    
    const trans_biological_spore_bait = 'kubejs:incomplete_biological_spore_bait';

    baitInputs.forEach(input => {
        // 该系列均为多步序列装配，必须使用独立中间产物，不能直接拿成品自身充当过渡物品。
        let deploySteps = [];
        for (let i = 0; i < input.steps; i++) {
            deploySteps.push(event.recipes.create.deploying(trans_biological_spore_bait, [trans_biological_spore_bait, 'spore:bile_tumor']));
        }

        event.recipes.create.sequenced_assembly([
            'kubejs:biological_spore_bait'
        ], input.item, deploySteps)
        .transitionalItem(trans_biological_spore_bait)
        .loops(1)
        .id(`kubejs:sequenced_assembly/biological_spore_bait_${input.item.replace(':', '_')}`);
    });

    // ==========================================
    // 生物孢子诱饵 (Biological Spore Bait) - 跨模组工业配方 (电弧炉极效版)
    // ==========================================

    // 1. 机械动力 (Create)：加热搅拌机
    // 完美容纳所有 4 种肉类/肿瘤原材料与流体
    event.recipes.create.mixing([
        'kubejs:biological_spore_bait', 
        Item.of('kubejs:biological_spore_bait').withChance(0.5) 
    ], [
        '8x alexscaves:dinosaur_chop',
        '4x spore:bile_tumor',
        Fluid.of('mekanism:nutritional_paste', 1000)
    ]).heated().id('kubejs:mixing/biological_spore_bait_dino');

    // 融合机替代路线复核：三条诱饵路线均消耗 4x 胆汁肿瘤 + 高价值成品食物，
    // 已经属于高成本、低频的一步成型路线，因此本轮保持消耗不变。
    event.recipes.mekanism.combining(
        'kubejs:biological_spore_bait', 
        '4x spore:bile_tumor', 
        'spore:stuffed_abomination'
    ).id('kubejs:mekanism/combining/spore_bait_abomination');

    // 路线 B：融合烤肉 + 4个胆汁肿瘤
    event.recipes.mekanism.combining(
        'kubejs:biological_spore_bait', 
        '4x spore:bile_tumor', 
        'spore:amalgamated_roast'
    ).id('kubejs:mekanism/combining/spore_bait_roast');

    // 路线 C：古神寿司 + 4个胆汁肿瘤
    event.recipes.mekanism.combining(
        'kubejs:biological_spore_bait', 
        '4x spore:bile_tumor', 
        'spore:eldritch_sushi'
    ).id('kubejs:mekanism/combining/spore_bait_sushi');

    // 3. 沉浸工程 (Immersive Engineering)：电弧炉 (Arc Furnace)
    // 采用 100% 契合你本地文件（如第1024行后）的 event.custom 底层 JSON 结构
    // 完美利用多辅料槽，同时消耗被填充的憎恶、4个胆汁肿瘤、融合烤肉与古神寿司！
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [ 
            { item: 'kubejs:biological_spore_bait', count: 1 } 
        ],
        // 不再消耗电弧炉核心；生物质培根由辅材恢复为主材。
        input: { item: 'spore:biomass_bacon' },
        additives: [
            { base_ingredient: { item: 'spore:bile_tumor' }, count: 4 }, // 副材：胆汁肿瘤
            { base_ingredient: { item: 'spore:biomass' }, count: 16 }, // 副材：生物质
        ],
        slag: { item: 'spore:alveolic_sack' }, // 必定产出工业副产物
        time: 200,                                   // 合成时间 (Ticks)
        energy: 204800                               // 消耗总能量 (FE)
    }).id('kubejs:ie/arc_furnace/biological_spore_bait_industrial');
});

// ==========================================
// 0.8.9 数据芯片配方重平衡
// ==========================================
ServerEvents.recipes(event => {
    // 九种数据芯片：移除 SBW 原版工作台配方。
    // 只按原版 recipe ID 删除，不影响研究站的 researching 配方。
    const dataChipsToRemove = [
        'superbwarfare:common_blueprint_data_chip',
        'superbwarfare:rare_blueprint_data_chip',
        'superbwarfare:epic_blueprint_data_chip',
        'superbwarfare:legendary_blueprint_data_chip',
        'superbwarfare:superb_blueprint_data_chip',
        'superbwarfare:virtual_blueprint_data_chip',
        'superbwarfare:functional_perk_data_chip',
        'superbwarfare:ammo_perk_data_chip',
        'superbwarfare:damage_perk_data_chip'
    ];

    dataChipsToRemove.forEach(id => event.remove({ id: id }));

    // 五种可互换的电子耗材（追加 Create 精密构件）。
    // 每个工作台配方的 A 位共占 4 格，因此总计消耗 4 个；
    // 四格可以分别使用任意一种，也允许混搭。
    const dataChipAuxiliary = Ingredient.of([
        'create:electron_tube',
        'immersiveengineering:component_electronic',
        'mekanism:basic_control_circuit',
        'spore:circuit_board',
        'create:precision_mechanism'
    ]);

    // 前六种蓝图数据芯片及其对应的核心材料。
    // 保留 KubeJS 九宫格有序工作台路线；取消 Create 动力合成 x2 路线；
    // 另增 IE 电弧炉高耗能、长耗时批量制造路线。
    const blueprintDataChips = [
        {
            name: 'common',
            output: 'superbwarfare:common_blueprint_data_chip',
            core: 'minecraft:iron_ingot'
        },
        {
            name: 'rare',
            output: 'superbwarfare:rare_blueprint_data_chip',
            core: 'mekanism:alloy_reinforced'
        },
        {
            name: 'epic',
            output: 'superbwarfare:epic_blueprint_data_chip',
            core: 'mekanism:alloy_atomic'
        },
        {
            name: 'legendary',
            output: 'superbwarfare:legendary_blueprint_data_chip',
            core: 'minecraft:netherite_ingot'
        },
        {
            name: 'superb',
            output: 'superbwarfare:superb_blueprint_data_chip',
            core: 'kubejs:endgame_token'
        },
        {
            name: 'virtual',
            output: 'superbwarfare:virtual_blueprint_data_chip',
            core: 'mekanism:pellet_antimatter'
        }
    ];

    blueprintDataChips.forEach(chip => {
        // 工作台有序合成（保留）：
        // C A C
        // A S A
        // C A C
        //
        // S = 1x 数据芯片基板
        // C = 4x 对应等级核心材料
        // A = 4x 可互换电子耗材
        event.shaped(chip.output, [
            'CAC',
            'ASA',
            'CAC'
        ], {
            C: chip.core,
            A: dataChipAuxiliary,
            S: 'superbwarfare:data_chip_substrate'
        }).id(`kubejs:crafting/${chip.name}_blueprint_data_chip`);

        // IE 电弧炉新增批量路线：
        // “两份材料”按两份完整工作台主体材料计算：
        // 8x 对应等级核心材料 + 8x 电子辅料 + 3x 数据芯片基板 -> 3x 蓝图数据芯片。
        //
        // 工作台中的 A 位允许四种电子耗材自由混搭，但 IE 电弧炉对这种 Ingredient.of
        // 复合输入的显示/消耗兼容性不稳定，因此为每一种电子辅料分别注册独立配方。
        // 180 秒 = 3600 tick；总耗能 7,372,800 FE（约 2048 FE/t）。
        const ieAuxiliaries = [
            { name: 'create_electron_tube', item: 'create:electron_tube' },
            { name: 'ie_component_electronic', item: 'immersiveengineering:component_electronic' },
            { name: 'mek_basic_control_circuit', item: 'mekanism:basic_control_circuit' },
            { name: 'spore_circuit_board', item: 'spore:circuit_board' },
            { name: 'create_precision_mechanism', item: 'create:precision_mechanism' }
        ];

        ieAuxiliaries.forEach(aux => {
            event.custom({
                type: 'immersiveengineering:arc_furnace',
                results: [
                    { item: chip.output, count: 3 }
                ],
                // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
                // 同名材料合并为一条：原先「主输入 1× 核心材料 + 辅料 7× 核心材料」重复，现合并为 8 个；
                // 物资、能量、产量与耗时零变化。
                // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
                input: { tag: 'kubejs:arc_precision_cores' },
                additives: [
                    { base_ingredient: { item: chip.core }, count: 8 },
                    { base_ingredient: { item: aux.item }, count: 8 },
                    { base_ingredient: { item: 'superbwarfare:data_chip_substrate' }, count: 3 },
                ],
                time: 3600,
                energy: 7372800
            }).id(`kubejs:ie/arc_furnace/${chip.name}_blueprint_data_chip_x3_${aux.name}`);
        });
    });

    // functional_perk_data_chip / ammo_perk_data_chip /
    // damage_perk_data_chip 不添加任何工作台或动力合成配方。
    // 它们继续作为空投、村民交易等外部奖励来源。
});

// ==========================================
// 0.8.9 武装模块配方重写
// ==========================================
ServerEvents.recipes(event => {
    // 删除 SBW 原有及其他数据包可能添加的同名输出配方，
    // 统一改为九宫格有序工作台合成。
    const armamentModules = [
        'superbwarfare:light_armament_module',
        'superbwarfare:medium_armament_module',
        'superbwarfare:heavy_armament_module'
    ];
    armamentModules.forEach(id => event.remove({ output: id }));

    // 轻型武装模块：
    // E P E
    // P C P
    // E P E
    // E = 4x IE 轻型工程块
    // P = 4x 稀有材料包
    // C = 1x 稀有蓝图数据芯片
    event.shaped('superbwarfare:light_armament_module', [
        'EPE',
        'PCP',
        'EPE'
    ], {
        E: 'immersiveengineering:light_engineering',
        P: 'superbwarfare:rare_material_pack',
        C: 'superbwarfare:rare_blueprint_data_chip'
    }).id('kubejs:crafting/light_armament_module');

    // 中型武装模块：
    // E = 4x IE 重型工程块
    // P = 4x 史诗材料包
    // C = 1x 史诗蓝图数据芯片
    event.shaped('superbwarfare:medium_armament_module', [
        'EPE',
        'PCP',
        'EPE'
    ], {
        E: 'immersiveengineering:heavy_engineering',
        P: 'superbwarfare:epic_material_pack',
        C: 'superbwarfare:epic_blueprint_data_chip'
    }).id('kubejs:crafting/medium_armament_module');

    // 重型武装模块：
    // E = 4x 中型武装模块
    // P = 4x 传奇材料包
    // C = 1x 传奇蓝图数据芯片
    event.shaped('superbwarfare:heavy_armament_module', [
        'EPE',
        'PCP',
        'EPE'
    ], {
        E: 'superbwarfare:medium_armament_module',
        P: 'superbwarfare:legendary_material_pack',
        C: 'superbwarfare:legendary_blueprint_data_chip'
    }).id('kubejs:crafting/heavy_armament_module');
});

// ==========================================
// 0.8.9 研究系统经济平衡：基底与研究模块
// ==========================================
ServerEvents.recipes(event => {
    // ------------------------------------------
    // 0. Ancient CPU（古代处理器）重平衡
    // ------------------------------------------
    // 删除 SBW/其他数据包中所有工作台 Ancient CPU 配方。
    event.remove({
        output: 'superbwarfare:ancient_cpu',
        type: 'minecraft:crafting_shaped'
    });
    event.remove({
        output: 'superbwarfare:ancient_cpu',
        type: 'minecraft:crafting_shapeless'
    });

    // 工作台：
    // 4x Ancient Debris + 4x Gold Block + 1x Ancient CPU -> 4x Ancient CPU
    // 本质上是使用一个现有处理器作为母版进行昂贵复制。
    event.shaped('4x superbwarfare:ancient_cpu', [
        'DGD',
        'GCG',
        'DGD'
    ], {
        D: 'minecraft:ancient_debris',
        G: 'minecraft:gold_block',
        C: 'superbwarfare:ancient_cpu'
    }).id('kubejs:crafting/ancient_cpu_replication');

    // IE 电弧炉：相同材料成本，但工业化一次产出 5 个。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:ancient_cpu', count: 5 }
        ],
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主材料与其余原料全部转为副材；电弧炉消耗 1 个古代处理器母版，产量比工作台多 1 个。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { item: 'superbwarfare:ancient_cpu' }, count: 1 },
            { base_ingredient: { item: 'minecraft:ancient_debris' }, count: 4 },
            { base_ingredient: { item: 'minecraft:gold_block' }, count: 4 },
        ],
        time: 2400,
        energy: 4096000
    }).id('kubejs:ie/arc_furnace/ancient_cpu_replication');

    // ------------------------------------------
    // 1. 数据芯片基底 data_chip_substrate
    // ------------------------------------------
    event.remove({ id: 'superbwarfare:data_chip_substrate' });

    // Create：高成本、小批量，一次仅产出 1 个
    // 多步序列装配使用专属中间产物，避免与 Create 精密构件的未完成物品混用。
    let trans_data_chip_substrate = 'kubejs:incomplete_data_chip_substrate';
    event.recipes.create.sequenced_assembly(
        ['superbwarfare:data_chip_substrate'],
        'create:brass_sheet',
        [
            event.recipes.create.deploying(trans_data_chip_substrate, [trans_data_chip_substrate, 'create:electron_tube']),
            event.recipes.create.deploying(trans_data_chip_substrate, [trans_data_chip_substrate, 'create:precision_mechanism']),
            event.recipes.create.deploying(trans_data_chip_substrate, [trans_data_chip_substrate, 'minecraft:amethyst_shard']),
            event.recipes.create.deploying(trans_data_chip_substrate, [trans_data_chip_substrate, 'create:iron_sheet']),
            event.recipes.create.pressing(trans_data_chip_substrate, trans_data_chip_substrate)
        ]
    )
    .transitionalItem(trans_data_chip_substrate)
    .loops(1)
    .id('kubejs:seq/data_chip_substrate_create');

    // Mekanism：高级控制电路（红色）灌注锡，方便但单件消耗较高
    event.recipes.mekanism.metallurgic_infusing(
        'superbwarfare:data_chip_substrate',
        'mekanism:advanced_control_circuit',
        '40x mekanism:tin'
    ).id('kubejs:mekanism/infusing/data_chip_substrate_advanced_tin');

    // 精密构件替代高级控制电路；同样消耗 40 mB 锡并保持单件产量。
    event.recipes.mekanism.metallurgic_infusing(
        'superbwarfare:data_chip_substrate',
        'create:precision_mechanism',
        '40x mekanism:tin'
    ).id('kubejs:mekanism/infusing/data_chip_substrate_precision_tin');

    // Mekanism 高级批量路线：精英控制电路灌注金
    event.recipes.mekanism.metallurgic_infusing(
        '4x superbwarfare:data_chip_substrate',
        'mekanism:elite_control_circuit',
        '80x mekanism:gold'
    ).id('kubejs:mekanism/infusing/data_chip_substrate_elite_gold');

    // IE：产能大、产率高、耗能大、耗时长
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:data_chip_substrate', count: 16 }
        ],
        // 16 个基板属于真正的工业批处理：保持 4 块 Duroplast 总成本不变，
        // 但主输入只要求 1 块，其余 3 块移入第 4 个辅料槽。
        input: { item: 'immersiveengineering:plate_duroplast' },
        additives: [
            {
                base_ingredient: { item: 'immersiveengineering:plate_duroplast' },
                count: 3
            },
            {
                base_ingredient: { tag: 'forge:plates/copper' },
                count: 8
            },
            {
                base_ingredient: { item: 'immersiveengineering:component_electronic' },
                count: 4
            },
            {
                base_ingredient: { item: 'minecraft:amethyst_shard' },
                count: 8
            }
        ],
        time: 1200,
        energy: 1638400
    }).id('kubejs:ie/arc_furnace/data_chip_substrate_bulk');

    // 精密构件替代 4 个普通电子元件：其余工业批处理成本不变，产量由 16 提升到 20。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'superbwarfare:data_chip_substrate', count: 20 }
        ],
        input: { item: 'immersiveengineering:plate_duroplast' },
        additives: [
            {
                base_ingredient: { item: 'immersiveengineering:plate_duroplast' },
                count: 3
            },
            {
                base_ingredient: { tag: 'forge:plates/copper' },
                count: 8
            },
            {
                base_ingredient: { item: 'create:precision_mechanism' },
                count: 4
            },
            {
                base_ingredient: { item: 'minecraft:amethyst_shard' },
                count: 8
            }
        ],
        time: 1200,
        energy: 1638400
    }).id('kubejs:ie/arc_furnace/data_chip_substrate_bulk_precision_mechanism');

    // ------------------------------------------
    // 2. 四种研究升级模块
    // ------------------------------------------
    // 原版配方继续全部删除。
    const researchModulesToRemove = [
        'superbwarfare:boost_research_module',
        'superbwarfare:directional_research_module',
        'superbwarfare:effective_research_module',
        'superbwarfare:enlargement_research_module'
    ];
    researchModulesToRemove.forEach(id => event.remove({ id: id }));

    // 清理上一版 KubeJS 的廉价工作台配方（防止热重载/多版本残留）
    [
        'kubejs:crafting/boost_research_module_spore',
        'kubejs:crafting/directional_research_module_spore',
        'kubejs:crafting/effective_research_module_spore',
        'kubejs:crafting/enlargement_research_module_spore'
    ].forEach(id => event.remove({ id: id }));

    // =====================================================
    // 2A. Create 动力合成：严格按“当前基础成本 ×4”
    //
    // 普通模块模板精确消耗：
    // A = 16x 硬质合金锭
    // B =  8x 金锭
    // C =  4x 核心
    // D =  8x 对应孢子材料
    //
    // Boost 特例：
    // 基础配方为 4x frozen_tumor + 4x reprocessed_fissile_fragment，
    // 因此 ×4 后 D = 16x frozen_tumor，F = 16x reprocessed_fissile_fragment
    // =====================================================

    const mechPatternNormal = [
        '  AAA  ',
        ' ADBDA ',
        'ADBCBDA',
        'ABC CBA',
        'ADBCBDA',
        ' ADBDA ',
        '  AAA  '
    ];

    // Directional 特例：8 个“眼球位”中只有 4 个使用 Spore Vigil Eye，
    // 另外 4 个改用普通末影之眼，避免 Vigil Eye 成本过高。
    const mechPatternDirectional = [
        '  AAA  ',
        ' AVBVA ',
        'AEBCBEA',
        'ABC CBA',
        'AVBCBVA',
        ' AEBEA ',
        '  AAA  '
    ];

    const mechPatternBoost = [
        'AAFFFFAA',
        'ADDDDDDA',
        ' BCCCCB ',
        'FDBAABDF',
        'FDBAABDF',
        ' BFFFFB ',
        'ADDDDDDA',
        'AAFFFFAA'
    ];

    event.recipes.create.mechanical_crafting(
        'superbwarfare:boost_research_module',
        mechPatternBoost,
        {
            A: '#superbwarfare:ingots/cemented_carbide',
            B: '#forge:ingots/gold',
            C: 'superbwarfare:ancient_cpu',
            D: 'spore:frozen_tumor',
            F: 'mekanism:reprocessed_fissile_fragment'
        }
    ).id('kubejs:mechanical/boost_research_module_x4');

    event.recipes.create.mechanical_crafting(
        'superbwarfare:directional_research_module',
        mechPatternDirectional,
        {
            A: '#superbwarfare:ingots/cemented_carbide',
            B: '#forge:ingots/gold',
            C: 'superbwarfare:ancient_cpu',
            V: 'spore:vigil_eye',
            E: 'minecraft:ender_eye'
        }
    ).id('kubejs:mechanical/directional_research_module_x4');

    event.recipes.create.mechanical_crafting(
        'superbwarfare:effective_research_module',
        mechPatternNormal,
        {
            A: '#superbwarfare:ingots/cemented_carbide',
            B: '#forge:ingots/gold',
            C: 'superbwarfare:ancient_cpu',
            D: 'spore:circuit_board'
        }
    ).id('kubejs:mechanical/effective_research_module_x4');

    event.recipes.create.mechanical_crafting(
        'superbwarfare:enlargement_research_module',
        mechPatternNormal,
        {
            A: '#superbwarfare:ingots/cemented_carbide',
            B: '#forge:ingots/gold',
            C: 'superbwarfare:ancient_cpu',
            D: 'spore:brain_remnants'
        }
    ).id('kubejs:mechanical/enlargement_research_module_x4');

    // =====================================================
    // 2B. Mekanism：反质子核合成机路线
    //
    // 不再用普通工作台堆料，而是用反物质作为科技门槛。
    // 每个模块消耗 32 mB 反物质。
    // Directional 只消耗 1x vigil_eye；Effective / Enlargement 仍消耗 2x 对应孢子材料。
    // =====================================================

    const mekResearchModules = [
        {
            name: 'boost',
            input: 'mekanism:reprocessed_fissile_fragment',
            amount: 8,
            antimatter: 64,
            output: 'superbwarfare:boost_research_module'
        },
        {
            name: 'directional',
            input: 'spore:vigil_eye',
            amount: 1,
            output: 'superbwarfare:directional_research_module'
        },
        {
            name: 'effective',
            input: 'spore:circuit_board',
            amount: 2,
            output: 'superbwarfare:effective_research_module'
        },
        {
            name: 'enlargement',
            input: 'spore:brain_remnants',
            amount: 2,
            output: 'superbwarfare:enlargement_research_module'
        }
    ];

    mekResearchModules.forEach(recipe => {
        event.custom({
            type: 'mekanism:nucleosynthesizing',
            itemInput: {
                amount: recipe.amount,
                ingredient: { item: recipe.input }
            },
            gasInput: {
                amount: recipe.antimatter || 32,
                gas: 'mekanism:antimatter'
            },
            output: {
                item: recipe.output,
                count: 1
            },
            duration: 1200
        }).id(`kubejs:mekanism/nucleosynthesizing/${recipe.name}_research_module`);
    });

    // =====================================================
    // 2C. Create 序列装配：Mekanism 重材料路线
    //
    // 不使用反物质，但需要建立 Create 自动化并大量消耗 Mek 高级材料。
    // 16 次循环。每轮消耗不同类别的 Mek 高级材料：
    // - 1x Elite Control Circuit（电子控制）
    // - 1x HDPE Sheet（聚合物）
    // - 1x Enriched Refined Obsidian（高级复合材料）
    // - 1x Energy Tablet（储能元件）
    // - 1x 对应孢子材料
    //
    // 所有模块统一以 1x Ancient CPU 为装配基础。
    // 第一安装步骤必须是对应特殊材料：
    // Boost=frozen_tumor；Directional=ender_eye；
    // Effective=circuit_board；Enlargement=brain_remnants。
    //
    // 总计每个普通模块：
    // 16 精英电路 + 16 HDPE + 16 富集精炼黑曜石
    // + 16 能量板 + 16 对应特殊材料 + 1 Ancient CPU。
    //
    // Boost 额外再消耗 16x reprocessed_fissile_fragment。
    // =====================================================

    const createSequenceModules = [
        {
            name: 'boost',
            special: 'spore:frozen_tumor',
            output: 'superbwarfare:boost_research_module'
        },
        {
            name: 'directional',
            special: 'minecraft:ender_eye',
            output: 'superbwarfare:directional_research_module'
        },
        {
            name: 'effective',
            special: 'spore:circuit_board',
            output: 'superbwarfare:effective_research_module'
        },
        {
            name: 'enlargement',
            special: 'spore:brain_remnants',
            output: 'superbwarfare:enlargement_research_module'
        }
    ];

    createSequenceModules.forEach(recipe => {
        // 所有研究模块统一以 Ancient CPU 为装配基础。
        // 但 Ancient CPU 只作为序列输入；多步加工必须立即转入该模块自己的独立中间产物。
        // 第一安装步骤仍是该模块自己的特殊材料，确保四条装配线起始阶段互不冲突。
        const trans = `kubejs:incomplete_${recipe.name}_research_module`;

        let steps = [
            event.recipes.create.deploying(trans, [trans, recipe.special]),
            event.recipes.create.deploying(trans, [trans, 'mekanism:elite_control_circuit']),
            event.recipes.create.deploying(trans, [trans, 'mekanism:hdpe_sheet']),
            event.recipes.create.deploying(trans, [trans, 'mekanism:enriched_refined_obsidian']),
            event.recipes.create.deploying(trans, [trans, 'mekanism:energy_tablet'])
        ];

        // Boost 额外消耗再处理裂变碎片。
        if (recipe.name === 'boost') {
            steps.push(
                event.recipes.create.deploying(
                    trans,
                    [trans, 'mekanism:reprocessed_fissile_fragment']
                )
            );
        }

        event.recipes.create.sequenced_assembly(
            [recipe.output],
            'superbwarfare:ancient_cpu',
            steps
        )
        .transitionalItem(trans)
        .loops(16)
        .id(`kubejs:seq/${recipe.name}_research_module_mek_heavy`);
    });

    // =====================================================
    // 2D. Immersive Engineering：电弧炉路线
    //
    // 设计原则：IE 只能节省“通用次要材料”，不能节省研究模块的主要材料。
    // 因此 Ancient CPU 与各模块专属材料，均与 Create 动力合成路线保持同量；
    // IE 的优势仅体现在硬质合金、金锭等通用辅材减半，并承担高耗能、慢加工。
    //
    // 普通 Effective / Enlargement：
    // 8 硬质合金 + 4 金 + 4 Ancient CPU + 8 对应孢子材料
    // （对比 Create：16 硬质合金 + 8 金 + 4 Ancient CPU + 8 对应孢子材料）
    //
    // Directional：
    // 8 硬质合金 + 4 金 + 4 Ancient CPU + 4 Vigil Eye
    // IE 额外省去 Create 路线中的 4 个普通末影之眼。
    //
    // Boost：
    // 8 硬质合金 + 4 金 + 4 Ancient CPU
    // + 16 Frozen Tumor + 16 Reprocessed Fissile Fragment
    //
    // 每次仅产出 1 个模块。
    // =====================================================

    const ieResearchModules = [
        {
            name: 'boost',
            output: 'superbwarfare:boost_research_module',
            core: 'superbwarfare:ancient_cpu',
            spore: 'spore:frozen_tumor',
            sporeCount: 16,
            fissileCount: 16
        },
        {
            name: 'directional',
            output: 'superbwarfare:directional_research_module',
            core: 'superbwarfare:ancient_cpu',
            spore: 'spore:vigil_eye',
            sporeCount: 1
        },
        {
            name: 'effective',
            output: 'superbwarfare:effective_research_module',
            core: 'superbwarfare:ancient_cpu',
            spore: 'spore:circuit_board',
            sporeCount: 8
        },
        {
            name: 'enlargement',
            output: 'superbwarfare:enlargement_research_module',
            core: 'superbwarfare:ancient_cpu',
            spore: 'spore:brain_remnants',
            sporeCount: 8
        }
    ];

    ieResearchModules.forEach(recipe => {
        // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）；
        // 原主输入 4× 古代处理器转为副材，物资、能量、产量与耗时零变化。
        // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        let additives = [
            {
                base_ingredient: { item: recipe.core },
                count: 4
            },
            {
                base_ingredient: { tag: 'superbwarfare:ingots/cemented_carbide' },
                count: 8
            },
            {
                base_ingredient: { tag: 'forge:ingots/gold' },
                count: 4
            },
            {
                base_ingredient: { item: recipe.spore },
                count: recipe.sporeCount
            }
        ];

        if (recipe.fissileCount) {
            // IE 只有 4 个添加剂槽；倍率模块取消金锭，以裂变碎片替代该槽位。
            additives.splice(2, 1);
            additives.push({
                base_ingredient: { item: 'mekanism:reprocessed_fissile_fragment' },
                count: recipe.fissileCount
            });
        }

        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: recipe.output, count: 1 }
            ],
            input: { tag: 'kubejs:arc_precision_cores' },
            additives: additives,
            time: 2400,
            energy: 4096000
        }).id(`kubejs:ie/arc_furnace/${recipe.name}_research_module`);
    });
});


// ==========================================
// 0.8.9 蓝图研究台：白名单重建 / 禁止蓝图复制 / 分级材料与耗时
// ==========================================
//
// 设计原则：
// 1. 先删除全部 superbwarfare:researching 配方，再只重建需要保留的研究路线。
//    这样可以彻底清掉 SBW 本体、数据包或旧脚本中残留的蓝图复制/廉价/10秒配方。
// 2. 六级蓝图数据芯片 -> 蓝图：必须额外消耗与该芯片制造等级一致的核心材料。
//    Common    = Iron Ingot
//    Rare      = Reinforced Alloy
//    Epic      = Atomic Alloy
//    Legendary = Netherite Ingot
//    Superb    = Endgame Token
//    Virtual   = Antimatter Pellet
// 3. 普通 / Boost / Directional 的研究耗时完全相同。
//    Boost 只是以昂贵的倍率模块换取 2 份结果，不能再额外获得时间优势。
// 4. Effective 保留“高效研究”意义，但统一为同级标准耗时的 50%，且最低 60 秒。
// 5. Enlargement 为同级标准耗时的 150%。
// 6. 蓝图 -> 数据芯片的逆向研究，同样消耗对应等级核心材料，并使用同级标准耗时。
// 7. Perk 研究没有六级蓝图材料等级，保留其原有材料结构；仅统一耗时，防止异常短配方。

// 第一阶段：彻底清空研究台配方，避免任何未知 ID 的旧配方漏网。
ServerEvents.recipes(event => {
    event.remove({ type: 'superbwarfare:researching' });
});

// 第二阶段：只注册允许存在的研究台配方。
ServerEvents.recipes(event => {
    const blueprintResearchTiers = [
        {
            name: 'common',
            chip: 'superbwarfare:common_blueprint_data_chip',
            blueprintTag: 'superbwarfare:blueprint/common',
            enlargedTag: 'superbwarfare:blueprint/enlarged/common',
            material: 'minecraft:iron_ingot',
            time: 2400 // 2 min
        },
        {
            name: 'rare',
            chip: 'superbwarfare:rare_blueprint_data_chip',
            blueprintTag: 'superbwarfare:blueprint/rare',
            enlargedTag: 'superbwarfare:blueprint/enlarged/rare',
            material: 'mekanism:alloy_reinforced',
            time: 4800 // 4 min
        },
        {
            name: 'epic',
            chip: 'superbwarfare:epic_blueprint_data_chip',
            blueprintTag: 'superbwarfare:blueprint/epic',
            enlargedTag: 'superbwarfare:blueprint/enlarged/epic',
            material: 'mekanism:alloy_atomic',
            time: 7200 // 6 min
        },
        {
            name: 'legendary',
            chip: 'superbwarfare:legendary_blueprint_data_chip',
            blueprintTag: 'superbwarfare:blueprint/legendary',
            enlargedTag: 'superbwarfare:blueprint/enlarged/legendary',
            material: 'minecraft:netherite_ingot',
            time: 9600 // 8 min
        },
        {
            name: 'superb',
            chip: 'superbwarfare:superb_blueprint_data_chip',
            blueprintTag: 'superbwarfare:blueprint/superb',
            enlargedTag: null,
            material: 'kubejs:endgame_token',
            time: 12000 // 10 min
        },
        {
            name: 'virtual',
            chip: 'superbwarfare:virtual_blueprint_data_chip',
            blueprintTag: 'superbwarfare:blueprint/virtual',
            enlargedTag: null,
            material: 'mekanism:pellet_antimatter',
            time: 14400 // 12 min
        }
    ];

    blueprintResearchTiers.forEach(tier => {
        // A. 标准生产：1 数据芯片 + 纸 + 同级核心材料 -> 1 个对应等级蓝图
        event.custom({
            type: 'superbwarfare:researching',
            addition: { item: tier.material },
            base: { item: 'minecraft:paper' },
            input: { item: tier.chip },
            result: { tag: tier.blueprintTag },
            time: tier.time
        }).id(`superbwarfare:${tier.name}_blueprint_data_chip_researching`);

        // B. 倍率研究：材料与标准生产完全相同，额外消耗 Boost 模块，产出 2 份。
        //    耗时必须与标准生产完全相同，禁止“倍率 + 加速”双重收益。
        event.custom({
            type: 'superbwarfare:researching',
            addition: { item: tier.material },
            base: { item: 'minecraft:paper' },
            color: 1,
            input: { item: tier.chip },
            result: { count: 2, tag: tier.blueprintTag },
            special: { item: 'superbwarfare:boost_research_module' },
            time: tier.time
        }).id(`superbwarfare:${tier.name}_blueprint_data_chip_researching_boost`);

        // C. 定向研究：同级核心材料 + 同级标准耗时；额外消耗 Directional 模块以允许选择结果。
        event.custom({
            type: 'superbwarfare:researching',
            addition: { item: tier.material },
            base: { item: 'minecraft:paper' },
            color: 2,
            input: { item: tier.chip },
            result: { tag: tier.blueprintTag },
            selectable: true,
            special: { item: 'superbwarfare:directional_research_module' },
            time: tier.time
        }).id(`superbwarfare:${tier.name}_blueprint_data_chip_researching_directional`);

        // D. 高效研究：仍必须支付同级核心材料，只通过 Effective 模块缩短至 50%。
        //    最低强制 1200 tick（60 秒），彻底消除 10 秒级研究。
        const effectiveTime = Math.max(1200, Math.floor(tier.time / 2));
        event.custom({
            type: 'superbwarfare:researching',
            addition: { item: tier.material },
            base: { item: 'minecraft:paper' },
            color: 3,
            input: { item: tier.chip },
            result: { tag: tier.blueprintTag },
            special: { item: 'superbwarfare:effective_research_module' },
            time: effectiveTime
        }).id(`superbwarfare:${tier.name}_blueprint_data_chip_researching_effective`);

        // E. 扩容研究只存在于 Common~Legendary，耗时为标准的 150%。
        if (tier.enlargedTag) {
            event.custom({
                type: 'superbwarfare:researching',
                addition: { item: tier.material },
                base: { item: 'minecraft:paper' },
                color: 4,
                input: { item: tier.chip },
                result: { tag: tier.enlargedTag },
                special: { item: 'superbwarfare:enlargement_research_module' },
                time: Math.floor(tier.time * 1.5)
            }).id(`superbwarfare:${tier.name}_blueprint_data_chip_researching_enlargement`);
        }

        // F. 逆向研究：对应等级蓝图 + 数据芯片基板 + 同级核心材料 -> 对应等级数据芯片。
        //    不再使用更低级或与等级不匹配的材料，耗时与该等级标准蓝图生产一致。
        event.custom({
            type: 'superbwarfare:researching',
            addition: { item: tier.material },
            base: { item: 'superbwarfare:data_chip_substrate' },
            input: { tag: tier.blueprintTag },
            result: { item: tier.chip },
            time: tier.time
        }).id(`superbwarfare:${tier.name}_blueprint_data_chip_from_blueprint`);

        // 高效逆向研究：材料与产出不变，使用 Effective 模块将回收耗时缩短至 50%。
        event.custom({
            type: 'superbwarfare:researching',
            addition: { item: tier.material },
            base: { item: 'superbwarfare:data_chip_substrate' },
            input: { tag: tier.blueprintTag },
            result: { item: tier.chip },
            special: { item: 'superbwarfare:effective_research_module' },
            time: Math.max(1200, Math.floor(tier.time / 2))
        }).id(`superbwarfare:${tier.name}_blueprint_data_chip_from_blueprint_effective`);
    });

    // ==========================================
    // Perk 数据芯片研究
    // ==========================================
    // Perk 芯片没有 Common~Virtual 六级材料对应关系，因此保持其原有材料逻辑：
    // - 数据芯片 -> Perk：Empty Perk 作为基底；
    // - Perk -> 数据芯片：Advanced Compute + Valuable Spore Sample。
    // 只统一耗时，确保 Boost 与普通生产同速，Effective 仅提供明确的 50% 加速。
    const perkResearch = [
        {
            name: 'functional',
            chip: 'superbwarfare:functional_perk_data_chip',
            perkTag: 'superbwarfare:perk/researchable/functional'
        },
        {
            name: 'ammo',
            chip: 'superbwarfare:ammo_perk_data_chip',
            perkTag: 'superbwarfare:perk/researchable/ammo'
        },
        {
            name: 'damage',
            chip: 'superbwarfare:damage_perk_data_chip',
            perkTag: 'superbwarfare:perk/researchable/damage'
        }
    ];

    perkResearch.forEach(perk => {
        // 标准：4 分钟
        event.custom({
            type: 'superbwarfare:researching',
            base: { item: 'superbwarfare:empty_perk' },
            input: { item: perk.chip },
            result: { tag: perk.perkTag },
            time: 4800
        }).id(`superbwarfare:${perk.name}_perk_data_chip_researching`);

        // Boost：仍然 4 分钟，只增加产量。
        event.custom({
            type: 'superbwarfare:researching',
            base: { item: 'superbwarfare:empty_perk' },
            color: 1,
            input: { item: perk.chip },
            result: { count: 2, tag: perk.perkTag },
            special: { item: 'superbwarfare:boost_research_module' },
            time: 4800
        }).id(`superbwarfare:${perk.name}_perk_data_chip_researching_boost`);

        // Directional：4 分钟。
        event.custom({
            type: 'superbwarfare:researching',
            base: { item: 'superbwarfare:empty_perk' },
            color: 2,
            input: { item: perk.chip },
            result: { tag: perk.perkTag },
            selectable: true,
            special: { item: 'superbwarfare:directional_research_module' },
            time: 4800
        }).id(`superbwarfare:${perk.name}_perk_data_chip_researching_directional`);

        // Effective：2 分钟。
        event.custom({
            type: 'superbwarfare:researching',
            base: { item: 'superbwarfare:empty_perk' },
            color: 3,
            input: { item: perk.chip },
            result: { tag: perk.perkTag },
            special: { item: 'superbwarfare:effective_research_module' },
            time: 2400
        }).id(`superbwarfare:${perk.name}_perk_data_chip_researching_effective`);

        // Perk -> 数据芯片：6 分钟，保留原研究材料体系。
        event.custom({
            type: 'superbwarfare:researching',
            addition: { tag: 'superbwarfare:research_material/valuable_spore_sample' },
            base: { tag: 'superbwarfare:research_material/advanced_compute' },
            input: { tag: perk.perkTag },
            result: { item: perk.chip },
            time: 7200
        }).id(`superbwarfare:${perk.name}_perk_data_chip_from_blueprint`);

        // 高效 Perk 逆向研究：保持原材料和单份芯片产出，耗时由 6 分钟降至 3 分钟。
        event.custom({
            type: 'superbwarfare:researching',
            addition: { tag: 'superbwarfare:research_material/valuable_spore_sample' },
            base: { tag: 'superbwarfare:research_material/advanced_compute' },
            input: { tag: perk.perkTag },
            result: { item: perk.chip },
            special: { item: 'superbwarfare:effective_research_module' },
            time: 3600
        }).id(`superbwarfare:${perk.name}_perk_data_chip_from_blueprint_effective`);
    });
});

// ==========================================
// 0.8.9 蓝图研究台配方重写
// ==========================================
ServerEvents.recipes(event => {
    // 删除 SBW 原版及其他数据包可能添加的蓝图研究台配方。
    event.remove({ output: 'superbwarfare:blueprint_research_table' });

    // 新配方：7x 硬质合金锭 + 1x 大脑 + 1x 特斯拉灯泡。
    // C C C
    // C B C
    // C T C
    // C = Cemented Carbide Ingot x7
    // B = Spore Cerebrum x1
    // T = Alex's Caves Tesla Bulb x1
    event.shaped('superbwarfare:blueprint_research_table', [
        'CCC',
        'CBC',
        'CTC'
    ], {
        C: 'superbwarfare:cemented_carbide_ingot',
        B: 'spore:cerebrum',
        T: 'alexscaves:tesla_bulb'
    }).id('kubejs:crafting/blueprint_research_table_rebalanced');
});
