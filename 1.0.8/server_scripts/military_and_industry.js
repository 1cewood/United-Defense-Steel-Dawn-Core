// 文件名: server_scripts/military_and_industry.js

ServerEvents.recipes(event => {
    // ==========================================
    // 1. 全局清理 (Global Removals)
    // ==========================================
    const idsToRemove = [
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
        'mekanism:crushing/flint_to_gunpowder',
        'superbwarfare:bocek_smithing',
        'superbwarfare:aa_12_smithing',
        'superbwarfare:javelin_smithing',
        'superbwarfare:aurelia_sceptre_smithing',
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

    // 传奇武器: Bocek, 海月权杖, M134, M2 重机枪
    let trans_bocek = 'kubejs:incomplete_bocek'
    event.recipes.create.sequenced_assembly('superbwarfare:bocek', 'superbwarfare:bocek_blueprint', [
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'mekanism:electric_bow']),
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'mekanism:pellet_plutonium']),
        event.recipes.create.deploying(trans_bocek, [trans_bocek, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_bocek).loops(1).id('kubejs:seq/bocek');

    let trans_sceptre = 'kubejs:incomplete_aurelia_sceptre'
    event.recipes.create.sequenced_assembly('superbwarfare:aurelia_sceptre', 'superbwarfare:aurelia_sceptre_blueprint', [
        event.recipes.create.deploying(trans_sceptre, [trans_sceptre, 'alexscaves:sea_staff']),
        event.recipes.create.deploying(trans_sceptre, [trans_sceptre, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_sceptre, [trans_sceptre, 'alexscaves:occult_gem']),
        event.recipes.create.deploying(trans_sceptre, [trans_sceptre, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_sceptre).loops(1).id('kubejs:seq/aurelia_sceptre');

    let trans_mini = 'kubejs:incomplete_minigun'
    event.recipes.create.sequenced_assembly('superbwarfare:minigun', 'superbwarfare:minigun_blueprint', [
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:large_motor']),
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_mini, [trans_mini, 'mekanism:pellet_polonium']),
        event.recipes.create.deploying(trans_mini, [trans_mini, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_mini).loops(1).id('kubejs:seq/minigun');

    let trans_m2 = 'kubejs:incomplete_m2_hb'
    event.recipes.create.sequenced_assembly('superbwarfare:m_2_hb', 'superbwarfare:m_2_hb_blueprint', [
        event.recipes.create.deploying(trans_m2, [trans_m2, 'mekanism:enriched_refined_obsidian']),
        event.recipes.create.deploying(trans_m2, [trans_m2, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_m2, [trans_m2, 'mekanism:alloy_atomic']),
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
    event.recipes.create.filling('12x superbwarfare:high_energy_explosives', ['createbigcannons:nitropowder', Fluid.of('immersivepetroleum:napalm', 100)]).id('kubejs:filling/high_energy_explosives');
    event.shapeless('16x superbwarfare:high_energy_explosives', ['4x minecraft:gunpowder', 'createbigcannons:nitropowder', '4x mekanism:dust_lithium']).id('kubejs:crafting/super_explosives_napalm_v2');
    event.shapeless('8x superbwarfare:high_energy_explosives', ['4x minecraft:gunpowder', '1x immersiveengineering:dust_coke', '4x mekanism:dust_lithium']).id('kubejs:shapeless/explosives_nitro');
    event.shapeless('32x superbwarfare:high_energy_explosives', ['4x minecraft:gunpowder', '3x immersiveengineering:dust_coke', '2x createbigcannons:nitropowder']).id('kubejs:shapeless/explosives_nitro2');
    event.shapeless('24x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', '2x immersiveengineering:dust_coke', '2x alexscaves:moth_dust']).id('kubejs:shapeless/explosives_nitro3');
    event.shapeless('16x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', '1x immersiveengineering:dust_coke', '3x immersivepetroleum:petcoke_dust']).id('kubejs:shapeless/explosives_nitro4');
    event.shapeless('24x superbwarfare:high_energy_explosives', ['5x minecraft:gunpowder', '1x immersiveengineering:dust_coke', '3x alexscaves:marine_snow']).id('kubejs:shapeless/explosives_nitro5');

    // 合成燃料与油化工
    event.recipes.mekanismPurifying('immersivepetroleum:bitumen', '#minecraft:coals', {gas: 'mekanism:hydrogen', amount: 2});
    event.recipes.create.compacting(Fluid.of('immersivepetroleum:crudeoil', 50),"immersivepetroleum:bitumen").superheated();
    event.recipes.mekanism.enriching('mekanism:dust_charcoal', 'immersivepetroleum:bitumen').id('kubejs:enriching/bitumen_to_charcoal');

    // 焦煤与杂酚油转换
    event.shapeless('immersiveengineering:coal_coke', ['create_tank_defenses:coke_coal']);
    event.recipes.create.mixing([Fluid.of('immersiveengineering:creosote', 100), 'create_tank_defenses:ash_pile'], [Fluid.of('create_tank_defenses:creosote_oil', 100), 'minecraft:sugar']);

    // 电栅栏
    event.shaped('16x mekanism_turrets:electric_fence', ['RBR', 'IBI', '   '], { R: 'mekanism:alloy_infused', B: 'minecraft:iron_bars', I: 'minecraft:iron_ingot' }).id('kubejs:crafting/electric_fence_x16');

    // ==========================================
    // 5. 资源生成 (Resource Generation)
    // ==========================================
    
    // 黑曜石 -> 钻石/黑曜石粉 (超级加热)
    event.recipes.create.mixing([
        'create:powdered_obsidian', Fluid.of('minecraft:lava', 500), Item.of('minecraft:diamond').withChance(0.2)
    ], 'minecraft:obsidian').superheated().id('kubejs:mixing/obsidian_to_treasure');
    
    event.recipes.create.splashing([Item.of('createaddition:diamond_grit').withChance(0.3)], 'create:powdered_obsidian').id('kubejs:splashing/obsidian_dust_to_diamond_grit');

    // 龙蛋矿机 (Dragon Egg Mining)
    event.recipes.create.mixing(['minecraft:dragon_egg', Item.of('minecraft:raw_iron').withChance(0.12), Item.of('minecraft:raw_gold').withChance(0.12), Item.of('minecraft:raw_copper').withChance(0.12)], ['minecraft:dragon_egg', 'minecraft:gravel']).heated();
    event.recipes.create.mixing(['minecraft:dragon_egg', Item.of('immersiveengineering:raw_aluminum').withChance(0.06), Item.of('immersiveengineering:raw_lead').withChance(0.06), Item.of('immersiveengineering:raw_silver').withChance(0.06), Item.of('immersiveengineering:raw_nickel').withChance(0.06), Item.of('immersiveengineering:raw_uranium').withChance(0.06)], ['minecraft:dragon_egg', 'alexscaves:guanostone']).heated();
    event.recipes.create.mixing(['minecraft:dragon_egg', Item.of('mekanism:raw_osmium').withChance(0.06), Item.of('mekanism:raw_tin').withChance(0.06), Item.of('mekanism:raw_lead').withChance(0.06), Item.of('mekanism:raw_uranium').withChance(0.06)], ['minecraft:dragon_egg', 'alexscaves:coprolith']).heated();
    event.recipes.create.mixing(['minecraft:dragon_egg', Item.of('create:raw_zinc').withChance(0.06), Item.of('alexscaves:raw_scarlet_neodymium').withChance(0.06), Item.of('alexscaves:raw_azure_neodymium').withChance(0.06), Item.of('superbwarfare:raw_silver').withChance(0.06), Item.of('superbwarfare:galena').withChance(0.06), Item.of('create_tank_defenses:raw_titanium').withChance(0.06), Item.of('create_tank_defenses:raw_aluminum').withChance(0.06)], ['minecraft:dragon_egg', 'alexscaves:limestone']).heated();
    event.recipes.create.mixing(['minecraft:dragon_egg', Item.of('minecraft:glowstone_dust').withChance(0.02), Item.of('mekanism:dust_fluorite').withChance(0.02), Item.of('mekanism:dust_lapis_lazuli').withChance(0.02), Item.of('mekanism:dust_quartz').withChance(0.02), Item.of('mekanism:dust_emerald').withChance(0.02), Item.of('mekanism:dust_diamond').withChance(0.02), Item.of('mekanism:dust_obsidian').withChance(0.02)], ['minecraft:dragon_egg', 'minecraft:end_stone']).heated();

    // ==========================================
    // 6. 杂项工作台配方 (Misc Crafting)
    // ==========================================
    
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

    // 激光单元 (工业版)
    event.shaped('superbwarfare:laser_unit', [
        ' G ', 
        'SCS', 
        ' P '
    ], { 
        G: 'immersivepetroleum:generator', 
        S: 'immersiveengineering:component_steel',
        C: 'immersiveengineering:component_electronic', 
        P: 'immersiveengineering:plate_duroplast' 
    }).id('kubejs:crafting/laser_unit_industrial');

    // 激光单元 (Mekanism版)
    event.shaped('4x superbwarfare:laser_unit', [
        'CLC', 
        ' B '
    ], { 
        C: 'mekanism:advanced_control_circuit',
        L: 'mekanism:laser',
        B: 'mekanism:basic_induction_cell'
    }).id('kubejs:crafting/laser_unit_mekanism');

    // 激光炮塔 (基础)
    event.shaped('mekanism_turrets:basic_laser_turret', [' R ', 'ACA', 'IEI'], { R: 'minecraft:redstone', A: 'create:andesite_alloy', C: 'refinedstorage:machine_casing', I: 'minecraft:iron_ingot', E: 'immersiveengineering:component_electronic_adv' }).id('kubejs:shaped/basic_laser_turret');
    
    // 激光炮塔升级
    event.shapeless('mekanism_turrets:advanced_laser_turret', ['mekanism_turrets:basic_laser_turret', 'mekanism:energy_tablet', 'mekanism:alloy_infused']);
    event.shapeless('mekanism_turrets:elite_laser_turret', ['mekanism_turrets:advanced_laser_turret', 'mekanism:energy_tablet', 'mekanism:alloy_reinforced']);
    event.shapeless('mekanism_turrets:ultimate_laser_turret', ['mekanism_turrets:elite_laser_turret', 'mekanism:energy_tablet', 'mekanism:alloy_atomic']);

    // 远古CPU
    event.shaped('superbwarfare:ancient_cpu', ['CBC', 'BAB', 'CBC'], { A: 'refinedstorage:advanced_processor', B: 'minecraft:emerald', C: 'minecraft:gold_ingot' });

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

    // 3. Mekanism: 冶金灌注 (步枪弹药 + 10mB铁 -> 重型弹药)
    event.recipes.mekanism.metallurgic_infusing(
        'superbwarfare:heavy_ammo',  
        'superbwarfare:rifle_ammo',  
        '10x mekanism:carbon'          
    ).id('kubejs:mekanism/infusing_rifle_to_heavy_ammo');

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
            event.recipes.create.deploying(trans_handgun, [trans_handgun, 'superbwarfare:high_energy_explosives']),
            event.recipes.create.pressing(trans_handgun, trans_handgun),
            event.recipes.create.pressing(trans_handgun, trans_handgun)
        ]
    ).transitionalItem(trans_handgun).loops(1).id('kubejs:seq/handgun_ammo');

    event.recipes.create.mechanical_crafting('256x superbwarfare:handgun_ammo', [
        '  C  ', ' EEE ', ' CCC ', ' PPP '
    ], { C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/handgun_ammo');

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

    event.recipes.create.mechanical_crafting('128x superbwarfare:rifle_ammo', [
        '  S  ', ' EEE ', ' CCC ', ' PPP '
    ], { S: '#forge:ingots/steel', C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/rifle_ammo');

    // ------------------------------------------
    // 3. 霰弹枪弹药
    // ------------------------------------------
    let trans_shotgun = 'kubejs:incomplete_shotgun_ammo';
    event.recipes.create.sequenced_assembly(
        ['96x superbwarfare:shotgun_ammo'], '#forge:plates/copper', [
            event.recipes.create.deploying(trans_shotgun, [trans_shotgun, '#forge:ingots/lead']),
            event.recipes.create.deploying(trans_shotgun, [trans_shotgun, '#forge:ingots/lead']), 
            event.recipes.create.deploying(trans_shotgun, [trans_shotgun, 'superbwarfare:high_energy_explosives']),
            event.recipes.create.deploying(trans_shotgun, [trans_shotgun, 'superbwarfare:primer']),
            event.recipes.create.pressing(trans_shotgun, trans_shotgun)
        ]
    ).transitionalItem(trans_shotgun).loops(1).id('kubejs:seq/shotgun_ammo');

    event.recipes.create.mechanical_crafting('128x superbwarfare:shotgun_ammo', [
        ' LLL ', ' EEE ', ' CCC ', ' PPP '
    ], { L: '#forge:ingots/lead', C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/shotgun_ammo');

    // ------------------------------------------
    // 4. 狙击枪弹药
    // ------------------------------------------
    let trans_sniper = 'kubejs:incomplete_sniper_ammo';
    event.recipes.create.sequenced_assembly(
        ['32x superbwarfare:sniper_ammo'], '#forge:plates/copper', [
            event.recipes.create.deploying(trans_sniper, [trans_sniper, '#forge:ingots/tungsten']),
            event.recipes.create.deploying(trans_sniper, [trans_sniper, 'superbwarfare:high_energy_explosives']),
            event.recipes.create.deploying(trans_sniper, [trans_sniper, 'superbwarfare:primer']),
            event.recipes.create.pressing(trans_sniper, trans_sniper)
        ]
    ).transitionalItem(trans_sniper).loops(1).id('kubejs:seq/sniper_ammo');

    event.recipes.create.mechanical_crafting('24x superbwarfare:sniper_ammo', [
        '  T  ', ' EEE ', ' CCC ', ' PPP '
    ], { T: '#forge:ingots/tungsten', C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/sniper_ammo');

    // ------------------------------------------
    // 5. 重型弹药
    // ------------------------------------------
    let trans_heavy = 'kubejs:incomplete_heavy_ammo';
    event.recipes.create.sequenced_assembly(
        ['48x superbwarfare:heavy_ammo'], '#forge:plates/copper', [
            event.recipes.create.deploying(trans_heavy, [trans_heavy, 'superbwarfare:high_energy_explosives']),
            event.recipes.create.deploying(trans_heavy, [trans_heavy, 'superbwarfare:high_energy_explosives']), 
            event.recipes.create.deploying(trans_heavy, [trans_heavy, '#forge:ingots/steel']),
            event.recipes.create.deploying(trans_heavy, [trans_heavy, 'superbwarfare:primer']),
            event.recipes.create.pressing(trans_heavy, trans_heavy)
        ]
    ).transitionalItem(trans_heavy).loops(1).id('kubejs:seq/heavy_ammo_automated');

    event.recipes.create.mechanical_crafting('64x superbwarfare:heavy_ammo', [
        ' SSS ', ' EEE ', ' CCC ', ' PPP '
    ], { S: '#forge:ingots/steel', C: '#forge:ingots/copper', E: 'superbwarfare:high_energy_explosives', P: 'superbwarfare:primer' }).id('kubejs:mech/heavy_ammo_batch');

    // ==========================================
    // 弹药拆解回收 (Ammo Recycling)
    // ==========================================

    event.recipes.create.crushing([
        Item.of('minecraft:gunpowder').withChance(0.05), Item.of('create:copper_nugget').withChance(0.01)
    ], 'superbwarfare:handgun_ammo').id('kubejs:create/crushing/recycle_handgun_ammo');

    event.recipes.create.crushing([
        Item.of('minecraft:gunpowder').withChance(0.05), Item.of('immersiveengineering:nugget_steel').withChance(0.01)
    ], 'superbwarfare:rifle_ammo').id('kubejs:create/crushing/recycle_rifle_ammo');

    event.recipes.create.crushing([
        Item.of('minecraft:gunpowder').withChance(0.05), Item.of('immersiveengineering:nugget_lead').withChance(0.01)
    ], 'superbwarfare:shotgun_ammo').id('kubejs:create/crushing/recycle_shotgun_ammo');

    event.recipes.create.crushing([
        Item.of('minecraft:gunpowder').withChance(0.05), Item.of('immersiveengineering:nugget_nickel').withChance(0.01)
    ], 'superbwarfare:sniper_ammo').id('kubejs:create/crushing/recycle_sniper_ammo');

    event.recipes.create.crushing([
        Item.of('minecraft:gunpowder').withChance(0.05), Item.of('immersiveengineering:nugget_steel').withChance(0.01)
    ], 'superbwarfare:heavy_ammo').id('kubejs:create/crushing/recycle_heavy_ammo');

    // ==========================================
    // 传奇武器增补 (Legendary Weapons)
    // ==========================================

    let trans_ql = 'kubejs:incomplete_ql_1031'
    event.recipes.create.sequenced_assembly('superbwarfare:ql_1031', 'superbwarfare:ql_1031_blueprint', [
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:battery']), 
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:legendary_material_pack']), 
        event.recipes.create.deploying(trans_ql, [trans_ql, 'mekanism:pellet_polonium']), 
        event.recipes.create.deploying(trans_ql, [trans_ql, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_ql).loops(1).id('kubejs:seq/ql_1031');

    let trans_cataclysm = 'kubejs:incomplete_secondary_cataclysm'
    event.recipes.create.sequenced_assembly('superbwarfare:secondary_cataclysm', 'superbwarfare:secondary_cataclysm_blueprint', [
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:battery']), 
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'mekanism:pellet_plutonium']), 
        event.recipes.create.deploying(trans_cataclysm, [trans_cataclysm, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_cataclysm).loops(1).id('kubejs:seq/secondary_cataclysm');

    let trans_aa12 = 'kubejs:incomplete_aa_12';
    event.recipes.create.sequenced_assembly('superbwarfare:aa_12', 'superbwarfare:aa_12_blueprint', [
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'create:precision_mechanism']), 
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'minecraft:netherite_ingot']), 
        event.recipes.create.deploying(trans_aa12, [trans_aa12, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_aa12).loops(1).id('kubejs:seq/aa_12');

    let trans_javelin = 'kubejs:incomplete_javelin';
    event.recipes.create.sequenced_assembly('superbwarfare:javelin', 'superbwarfare:javelin_blueprint', [
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:laser_unit']), 
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:legendary_material_pack']),
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:ancient_cpu']), 
        event.recipes.create.deploying(trans_javelin, [trans_javelin, 'superbwarfare:legendary_material_pack'])
    ]).transitionalItem(trans_javelin).loops(1).id('kubejs:seq/javelin');

    let trans_ntw20 = 'kubejs:incomplete_ntw_20';
    event.recipes.create.sequenced_assembly('superbwarfare:ntw_20', 'superbwarfare:ntw_20_blueprint', [
        event.recipes.create.deploying(trans_ntw20, [trans_ntw20, 'superbwarfare:legendary_material_pack']), 
        event.recipes.create.deploying(trans_ntw20, [trans_ntw20, 'minecraft:spyglass']),                    
        event.recipes.create.deploying(trans_ntw20, [trans_ntw20, 'superbwarfare:cemented_carbide_ingot']), 
        event.recipes.create.pressing(trans_ntw20, trans_ntw20)                                             
    ]).transitionalItem(trans_ntw20).loops(4).id('kubejs:seq/ntw_20');

    // ==========================================
    // 史诗武器增补 (Epic Weapons)
    // ==========================================

    let trans_m60 = 'kubejs:incomplete_m_60';
    event.recipes.create.sequenced_assembly('superbwarfare:m_60', 'superbwarfare:m_60_blueprint', [
        event.recipes.create.deploying(trans_m60, [trans_m60, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_m60, [trans_m60, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_m60, [trans_m60, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_m60, trans_m60)
    ]).transitionalItem(trans_m60).loops(1).id('kubejs:seq/m_60');

    let trans_rpk = 'kubejs:incomplete_rpk';
    event.recipes.create.sequenced_assembly('superbwarfare:rpk', 'superbwarfare:rpk_blueprint', [
        event.recipes.create.deploying(trans_rpk, [trans_rpk, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_rpk, [trans_rpk, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_rpk, [trans_rpk, '#minecraft:logs']),
        event.recipes.create.pressing(trans_rpk, trans_rpk)
    ]).transitionalItem(trans_rpk).loops(1).id('kubejs:seq/rpk');

    let trans_devotion = 'kubejs:incomplete_devotion';
    event.recipes.create.sequenced_assembly('superbwarfare:devotion', 'superbwarfare:devotion_blueprint', [
        event.recipes.create.deploying(trans_devotion, [trans_devotion, 'superbwarfare:motor']), 
        event.recipes.create.deploying(trans_devotion, [trans_devotion, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_devotion, [trans_devotion, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_devotion, trans_devotion)
    ]).transitionalItem(trans_devotion).loops(1).id('kubejs:seq/devotion');

    let trans_insidious = 'kubejs:incomplete_insidious';
    event.recipes.create.sequenced_assembly('superbwarfare:insidious', 'superbwarfare:insidious_blueprint', [
        event.recipes.create.deploying(trans_insidious, [trans_insidious, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_insidious, [trans_insidious, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_insidious, [trans_insidious, 'superbwarfare:cemented_carbide_ingot']),
        event.recipes.create.pressing(trans_insidious, trans_insidious)
    ]).transitionalItem(trans_insidious).loops(1).id('kubejs:seq/insidious');

    let trans_vector = 'kubejs:incomplete_vector';
    event.recipes.create.sequenced_assembly('superbwarfare:vector', 'superbwarfare:vector_blueprint', [
        event.recipes.create.deploying(trans_vector, [trans_vector, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_vector, [trans_vector, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_vector, [trans_vector, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_vector, trans_vector)
    ]).transitionalItem(trans_vector).loops(1).id('kubejs:seq/vector');

    let trans_qbz = 'kubejs:incomplete_qbz_191';
    event.recipes.create.sequenced_assembly('superbwarfare:qbz_191', 'superbwarfare:qbz_191_blueprint', [
        event.recipes.create.deploying(trans_qbz, [trans_qbz, 'create:precision_mechanism']),
        event.recipes.create.deploying(trans_qbz, [trans_qbz, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_qbz, [trans_qbz, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_qbz, trans_qbz)
    ]).transitionalItem(trans_qbz).loops(1).id('kubejs:seq/qbz_191');

    let trans_trachelium = 'kubejs:incomplete_trachelium';
    event.recipes.create.sequenced_assembly('superbwarfare:trachelium', 'superbwarfare:trachelium_blueprint', [
        event.recipes.create.deploying(trans_trachelium, [trans_trachelium, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_trachelium, [trans_trachelium, 'superbwarfare:cemented_carbide_ingot']),
        event.recipes.create.deploying(trans_trachelium, [trans_trachelium, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_trachelium, trans_trachelium)
    ]).transitionalItem(trans_trachelium).loops(1).id('kubejs:seq/trachelium');

    let trans_mk14 = 'kubejs:incomplete_mk_14';
    event.recipes.create.sequenced_assembly('superbwarfare:mk_14', 'superbwarfare:mk_14_blueprint', [
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'superbwarfare:epic_material_pack']),
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'superbwarfare:cemented_carbide_ingot']),
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'superbwarfare:cemented_carbide_ingot']),
        event.recipes.create.deploying(trans_mk14, [trans_mk14, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_mk14, trans_mk14)                                              
    ]).transitionalItem(trans_mk14).loops(4).id('kubejs:seq/mk_14');

    let trans_sentinel = 'kubejs:incomplete_sentinel';
    event.recipes.create.sequenced_assembly('superbwarfare:sentinel', 'superbwarfare:sentinel_blueprint', [
        event.recipes.create.deploying(trans_sentinel, [trans_sentinel, 'superbwarfare:epic_material_pack']), 
        event.recipes.create.deploying(trans_sentinel, [trans_sentinel, 'superbwarfare:cell']),               
        event.recipes.create.deploying(trans_sentinel, [trans_sentinel, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_sentinel, trans_sentinel)                                         
    ]).transitionalItem(trans_sentinel).loops(2).id('kubejs:seq/sentinel');

    let trans_svd = 'kubejs:incomplete_svd';
    event.recipes.create.sequenced_assembly('superbwarfare:svd', 'superbwarfare:svd_blueprint', [
        event.recipes.create.deploying(trans_svd, [trans_svd, 'superbwarfare:epic_material_pack']),     
        event.recipes.create.deploying(trans_svd, [trans_svd, 'superbwarfare:cemented_carbide_ingot']), 
        event.recipes.create.deploying(trans_svd, [trans_svd, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_svd, trans_svd)                                             
    ]).transitionalItem(trans_svd).loops(2).id('kubejs:seq/svd');

    let trans_m98b = 'kubejs:incomplete_m_98b';
    event.recipes.create.sequenced_assembly('superbwarfare:m_98b', 'superbwarfare:m_98b_blueprint', [
        event.recipes.create.deploying(trans_m98b, [trans_m98b, 'superbwarfare:epic_material_pack']), 
        event.recipes.create.deploying(trans_m98b, [trans_m98b, 'minecraft:spyglass']),               
        event.recipes.create.deploying(trans_m98b, [trans_m98b, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_m98b, trans_m98b)                                         
    ]).transitionalItem(trans_m98b).loops(2).id('kubejs:seq/m_98b');

    let trans_awm = 'kubejs:incomplete_awm';
    event.recipes.create.sequenced_assembly('superbwarfare:awm', 'superbwarfare:awm_blueprint', [
        event.recipes.create.deploying(trans_awm, [trans_awm, 'superbwarfare:epic_material_pack']), 
        event.recipes.create.deploying(trans_awm, [trans_awm, 'minecraft:spyglass']),               
        event.recipes.create.deploying(trans_awm, [trans_awm, '#forge:ingots/steel']), 
        event.recipes.create.pressing(trans_awm, trans_awm)                                         
    ]).transitionalItem(trans_awm).loops(2).id('kubejs:seq/awm');

    let trans_igla = 'kubejs:incomplete_igla_9k38';
    event.recipes.create.sequenced_assembly('superbwarfare:igla_9k38', 'superbwarfare:igla_9k38_blueprint', [
        event.recipes.create.deploying(trans_igla, [trans_igla, 'superbwarfare:epic_material_pack']), 
        event.recipes.create.deploying(trans_igla, [trans_igla, 'superbwarfare:ancient_cpu']),        
        event.recipes.create.deploying(trans_igla, [trans_igla, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_igla, trans_igla)                                         
    ]).transitionalItem(trans_igla).loops(2).id('kubejs:seq/igla_9k38');


    // ==========================================
    // 稀有武器及以下增补 (Rare / Common Weapons)
    // ==========================================

    let trans_m79 = 'kubejs:incomplete_m_79';
    event.recipes.create.sequenced_assembly('superbwarfare:m_79', 'superbwarfare:m_79_blueprint', [
        event.recipes.create.deploying(trans_m79, [trans_m79, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_m79, [trans_m79, 'minecraft:dispenser']),              
        event.recipes.create.deploying(trans_m79, [trans_m79, 'minecraft:iron_ingot']), 
        event.recipes.create.pressing(trans_m79, trans_m79)                                         
    ]).transitionalItem(trans_m79).loops(1).id('kubejs:seq/m_79');

    let trans_hunting = 'kubejs:incomplete_hunting_rifle';
    event.recipes.create.sequenced_assembly('superbwarfare:hunting_rifle', 'superbwarfare:hunting_rifle_blueprint', [
        event.recipes.create.deploying(trans_hunting, [trans_hunting, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_hunting, [trans_hunting, '#minecraft:logs']),                  
        event.recipes.create.deploying(trans_hunting, [trans_hunting, 'minecraft:iron_ingot']), 
        event.recipes.create.pressing(trans_hunting, trans_hunting)                                         
    ]).transitionalItem(trans_hunting).loops(1).id('kubejs:seq/hunting_rifle');

    let trans_k98 = 'kubejs:incomplete_k_98';
    event.recipes.create.sequenced_assembly('superbwarfare:k_98', 'superbwarfare:k_98_blueprint', [
        event.recipes.create.deploying(trans_k98, [trans_k98, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_k98, [trans_k98, '#minecraft:logs']),                    
        event.recipes.create.deploying(trans_k98, [trans_k98, 'minecraft:iron_ingot']),               
        event.recipes.create.deploying(trans_k98, [trans_k98, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_k98, trans_k98)                                           
    ]).transitionalItem(trans_k98).loops(1).id('kubejs:seq/k_98');

    let trans_ak47 = 'kubejs:incomplete_ak_47';
    event.recipes.create.sequenced_assembly('superbwarfare:ak_47', 'superbwarfare:ak_47_blueprint', [
        event.recipes.create.deploying(trans_ak47, [trans_ak47, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_ak47, [trans_ak47, '#minecraft:logs']),                  
        event.recipes.create.deploying(trans_ak47, [trans_ak47, 'minecraft:iron_ingot']),
        event.recipes.create.pressing(trans_ak47, trans_ak47)                                         
    ]).transitionalItem(trans_ak47).loops(1).id('kubejs:seq/ak_47');

    let trans_ak12 = 'kubejs:incomplete_ak_12';
    event.recipes.create.sequenced_assembly('superbwarfare:ak_12', 'superbwarfare:ak_12_blueprint', [
        event.recipes.create.deploying(trans_ak12, [trans_ak12, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_ak12, [trans_ak12, '#forge:ingots/steel']),              
        event.recipes.create.deploying(trans_ak12, [trans_ak12, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_ak12, trans_ak12)                                         
    ]).transitionalItem(trans_ak12).loops(1).id('kubejs:seq/ak_12');

    let trans_sks = 'kubejs:incomplete_sks';
    event.recipes.create.sequenced_assembly('superbwarfare:sks', 'superbwarfare:sks_blueprint', [
        event.recipes.create.deploying(trans_sks, [trans_sks, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_sks, [trans_sks, '#minecraft:logs']),
        event.recipes.create.deploying(trans_sks, [trans_sks, 'minecraft:iron_ingot']),
        event.recipes.create.pressing(trans_sks, trans_sks)
    ]).transitionalItem(trans_sks).loops(1).id('kubejs:seq/sks');

    let trans_m4 = 'kubejs:incomplete_m_4';
    event.recipes.create.sequenced_assembly('superbwarfare:m_4', 'superbwarfare:m_4_blueprint', [
        event.recipes.create.deploying(trans_m4, [trans_m4, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_m4, [trans_m4, '#forge:ingots/steel']),
        event.recipes.create.deploying(trans_m4, [trans_m4, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_m4, trans_m4)
    ]).transitionalItem(trans_m4).loops(1).id('kubejs:seq/m_4');

    let trans_hk416 = 'kubejs:incomplete_hk_416';
    event.recipes.create.sequenced_assembly('superbwarfare:hk_416', 'superbwarfare:hk_416_blueprint', [
        event.recipes.create.deploying(trans_hk416, [trans_hk416, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_hk416, [trans_hk416, '#forge:ingots/steel']),
        event.recipes.create.deploying(trans_hk416, [trans_hk416, 'create:precision_mechanism']),
        event.recipes.create.pressing(trans_hk416, trans_hk416)
    ]).transitionalItem(trans_hk416).loops(1).id('kubejs:seq/hk_416');

    let trans_qbz95 = 'kubejs:incomplete_qbz_95';
    event.recipes.create.sequenced_assembly('superbwarfare:qbz_95', 'superbwarfare:qbz_95_blueprint', [
        event.recipes.create.deploying(trans_qbz95, [trans_qbz95, 'superbwarfare:rare_material_pack']),
        event.recipes.create.deploying(trans_qbz95, [trans_qbz95, 'mekanism:hdpe_sheet']),
        event.recipes.create.deploying(trans_qbz95, [trans_qbz95, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_qbz95, trans_qbz95)
    ]).transitionalItem(trans_qbz95).loops(1).id('kubejs:seq/qbz_95');

    let trans_m870 = 'kubejs:incomplete_m_870';
    event.recipes.create.sequenced_assembly('superbwarfare:m_870', 'superbwarfare:m_870_blueprint', [
        event.recipes.create.deploying(trans_m870, [trans_m870, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_m870, [trans_m870, '#forge:ingots/steel']),              
        event.recipes.create.deploying(trans_m870, [trans_m870, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_m870, trans_m870)                                         
    ]).transitionalItem(trans_m870).loops(1).id('kubejs:seq/m_870');

    let trans_marlin = 'kubejs:incomplete_marlin';
    event.recipes.create.sequenced_assembly('superbwarfare:marlin', 'superbwarfare:marlin_blueprint', [
        event.recipes.create.deploying(trans_marlin, [trans_marlin, 'superbwarfare:common_material_pack']), 
        event.recipes.create.deploying(trans_marlin, [trans_marlin, '#minecraft:logs']),                    
        event.recipes.create.deploying(trans_marlin, [trans_marlin, 'minecraft:iron_ingot']),               
        event.recipes.create.deploying(trans_marlin, [trans_marlin, 'create:iron_sheet']), 
        event.recipes.create.pressing(trans_marlin, trans_marlin)                                           
    ]).transitionalItem(trans_marlin).loops(1).id('kubejs:seq/marlin');

    let trans_rpg = 'kubejs:incomplete_rpg';
    event.recipes.create.sequenced_assembly('superbwarfare:rpg', 'superbwarfare:rpg_blueprint', [
        event.recipes.create.deploying(trans_rpg, [trans_rpg, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_rpg, [trans_rpg, 'superbwarfare:he_head']),            
        event.recipes.create.deploying(trans_rpg, [trans_rpg, '#forge:ingots/steel']),
        event.recipes.create.pressing(trans_rpg, trans_rpg)                                         
    ]).transitionalItem(trans_rpg).loops(2).id('kubejs:seq/rpg');

    let trans_mosin = 'kubejs:incomplete_mosin_nagant';
    event.recipes.create.sequenced_assembly('superbwarfare:mosin_nagant', 'superbwarfare:mosin_nagant_blueprint', [
        event.recipes.create.deploying(trans_mosin, [trans_mosin, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_mosin, [trans_mosin, '#minecraft:logs']),                  
        event.recipes.create.deploying(trans_mosin, [trans_mosin, 'minecraft:iron_ingot']), 
        event.recipes.create.pressing(trans_mosin, trans_mosin)                                         
    ]).transitionalItem(trans_mosin).loops(1).id('kubejs:seq/mosin_nagant');

    let trans_mp5 = 'kubejs:incomplete_mp_5';
    event.recipes.create.sequenced_assembly('superbwarfare:mp_5', 'superbwarfare:mp_5_blueprint', [
        event.recipes.create.deploying(trans_mp5, [trans_mp5, 'superbwarfare:rare_material_pack']), 
        event.recipes.create.deploying(trans_mp5, [trans_mp5, '#forge:ingots/iron']),               
        event.recipes.create.deploying(trans_mp5, [trans_mp5, 'create:precision_mechanism']), 
        event.recipes.create.pressing(trans_mp5, trans_mp5)                                         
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

    event.recipes.create.filling(
        [
            Item.of('minecraft:budding_amethyst').withChance(0.1),
            Item.of('minecraft:amethyst_block').withChance(0.9) 
        ], 
        [
            'minecraft:amethyst_block', 
            Fluid.of('alexscaves:acid', 1000)
        ]
    ).id('kubejs:filling/amethyst_acid_etching');
    
    // ==========================================
    // 8. 晶体蚀刻与缠魂转化 (Crystal Etching & Haunting)
    // ==========================================

    event.recipes.create.filling(
        'ae2:damaged_budding_quartz', 
        [
            'ae2:quartz_block', 
            Fluid.of('alexscaves:acid', 1000)
        ]
    ).id('kubejs:filling/ae2_quartz_to_damaged_budding');

    event.recipes.create.filling(
        'ae2:chipped_budding_quartz', 
        [
            'ae2:damaged_budding_quartz', 
            Fluid.of('alexscaves:acid', 1000)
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

    // 定义转化介质：基片或炉渣
    let mediumD = Ingredient.of(['#forge:slag', 'mekanism:substrate']);

    // --- 硫粉转化逻辑 ---

    // 1. Mek 硫粉 <-> IE 硫粉 (1:1 自由双向转化，无需介质)
    event.shapeless('immersiveengineering:dust_sulfur', [
        'mekanism:dust_sulfur'
    ]).id('kubejs:shapeless/sulfur_mek_to_ie_direct');

    event.shapeless('mekanism:dust_sulfur', [
        'immersiveengineering:dust_sulfur'
    ]).id('kubejs:shapeless/sulfur_ie_to_mek_direct');

    // 2. IE 硫粉 <-> Alex's Caves 硫粉 (双向转化，需要消耗基片或炉渣)
    event.shapeless('alexscaves:sulfur_dust', [
        'immersiveengineering:dust_sulfur', 
        mediumD
    ]).id('kubejs:shapeless/sulfur_ie_to_alex');

    event.shapeless('immersiveengineering:dust_sulfur', [
        'alexscaves:sulfur_dust', 
        mediumD
    ]).id('kubejs:shapeless/sulfur_alex_to_ie');

    // --- 其他副产物配方 ---
    
    event.shapeless('2x minecraft:gunpowder', [
        '8x mekanism:substrate',
        '#minecraft:coals'  
    ]).id('kubejs:shapeless/substrate_coal_to_gunpowder');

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

    const ammoRecyclingFixed = [
        { ammo: 'superbwarfare:handgun_ammo', metal: 'create:copper_nugget', chance: 0.018 },
        { ammo: 'superbwarfare:rifle_ammo', metal: 'immersiveengineering:nugget_steel', chance: 0.035 },
        { ammo: 'superbwarfare:shotgun_ammo', metal: 'immersiveengineering:nugget_lead', chance: 0.035 },
        { ammo: 'superbwarfare:sniper_ammo', metal: 'immersiveengineering:nugget_nickel', chance: 0.18 },
        { ammo: 'superbwarfare:heavy_ammo', metal: 'immersiveengineering:nugget_steel', chance: 0.07 }
    ];

    ammoRecyclingFixed.forEach(recipe => {
        event.custom({
            type: 'immersiveengineering:crusher',
            input: { item: recipe.ammo },
            result: { base_ingredient: { item: 'minecraft:gunpowder' }, count: 1 }, 
            secondaries: [
                { output: { item: recipe.metal }, chance: recipe.chance },  
                { output: { item: 'minecraft:gunpowder' }, chance: 0.02 }   
            ],
            energy: 12800
        }).id(`kubejs:ie/crusher/recycle_${recipe.ammo.split(':')[1]}_fixed`);
    });

    event.custom({
        type: 'immersiveengineering:crusher',
        input: { item: 'alexscaves:coprolith' },
        result: { base_ingredient: { item: 'createbigcannons:gunpowder_pinch' }, count: 2 },
        secondaries: [
            { output: { item: 'minecraft:bone_meal' }, chance: 1.0 }
        ],
        energy: 16000
    }).id('kubejs:ie/crusher/coprolith_to_nitropowder_high_yield');

    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [ { item: 'createbigcannons:nitropowder' } ],
        result: { item: 'superbwarfare:high_energy_explosives', count: 16 },
        fluid: { tag: 'forge:napalm', amount: 50 }, 
        energy: 12800
    }).id('kubejs:ie/mixer/high_energy_explosives_efficient');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [ { item: 'immersiveengineering:nugget_uranium' } ],
        input: { item: 'alexscaves:toxic_paste' },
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
        slag: { item: 'immersiveengineering:slag' },
        time: 100,
        energy: 204800
    }).id('kubejs:ie/arc_furnace/sand_to_rs_silicon');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [ { item: 'ae2:silicon' } ],
        input: { tag: 'minecraft:smelts_to_glass' },
        slag: { item: 'immersiveengineering:slag' },
        time: 100,
        energy: 204800
    }).id('kubejs:ie/arc_furnace/sand_to_ae2_silicon');

    const rsProcessors = [
        { metal: 'minecraft:iron_ingot', result: 'refinedstorage:basic_processor' },
        { metal: 'minecraft:gold_ingot', result: 'refinedstorage:improved_processor' },
        { metal: 'minecraft:diamond', result: 'refinedstorage:advanced_processor' }
    ];

    rsProcessors.forEach(proc => {
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [ { item: proc.result, count: 1 } ], 
            // 将主输入改为硅，并使用 tag 兼容所有模组的硅
            input: { tag: 'forge:silicon' }, 
            additives: [
                { base_ingredient: { item: proc.metal }, count: 1 }, // 金属移至辅料槽
                { base_ingredient: { item: 'minecraft:redstone' }, count: 1 }
            ],
            time: 300,
            energy: 450000 
        }).id(`kubejs:ie/arc_furnace/${proc.result.split(':')[1]}_batch`);
    });

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [ { item: 'refinedstorage:machine_casing' } ],
        input: { item: 'minecraft:stone' },
        additives: [
            { base_ingredient: { item: 'refinedstorage:quartz_enriched_iron' }, count: 4 }
        ],
        time: 400,
        energy: 409600
    }).id('kubejs:ie/arc_furnace/rs_machine_casing_cheap');

    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            { item: 'ae2:certus_quartz_crystal' }, 
            { item: 'minecraft:redstone' },
            { item: 'minecraft:quartz' }
        ],
        result: { item: 'ae2:fluix_crystal', count: 4 }, 
        fluid: { tag: 'minecraft:water', amount: 1000 },
        energy: 64000
    }).id('kubejs:ie/mixer/fluix_crystal_efficient');

    const ae2Processors = [
        { material: 'minecraft:gold_ingot', result: 'ae2:logic_processor' },
        { material: 'ae2:certus_quartz_crystal', result: 'ae2:calculation_processor' },
        { material: 'minecraft:diamond', result: 'ae2:engineering_processor' }
    ];

    ae2Processors.forEach(proc => {
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [ { item: proc.result, count: 1 } ], 
            // 将主输入改为红石
            input: { item: 'minecraft:redstone' }, 
            additives: [
                { base_ingredient: { item: proc.material }, count: 1 }, // 核心材料移至辅料槽
                { base_ingredient: { tag: 'forge:silicon' }, count: 1 } // 硅使用 tag
            ],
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
        input: { item: 'mekanism:steel_casing' },
        additives: [
            { base_ingredient: { tag: 'forge:ingots/lead' }, count: 4 }
        ],
        time: 400,        
        energy: 409600    
    }).id('kubejs:ie/arc_furnace/fission_casing_bulk');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mekanismgenerators:fission_fuel_assembly', count: 1 }],
        input: { item: 'mekanism:basic_chemical_tank' },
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
        input: { item: 'mekanism:basic_chemical_tank' },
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
        input: { tag: 'forge:glass' },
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
        mold: { item: 'immersiveengineering:mold_gear' },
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
    event.recipes.create.mixing('16x minecraft:snowball', [
        Fluid.of('minecraft:water', 1000),
        'minecraft:snowball'
    ]).id('kubejs:create/mixing/water_to_snow');

    // ------------------------------------------
    // 2. 通用机械 (Mekanism) 产线
    // ------------------------------------------
    event.custom({
        type: "mekanism:reaction",
        itemInput: { ingredient: { item: "minecraft:snowball" } }, 
        fluidInput: { amount: 1000, fluid: "minecraft:water" },
        gasInput: { amount: 200, gas: "mekanism:oxygen" },        
        itemOutput: { item: "minecraft:ice", count: 4 },
        duration: 100,
        energyRequired: 800 
    }).id('kubejs:mekanism/prc/water_to_ice');

    event.recipes.mekanism.combining('1x minecraft:blue_ice', '4x minecraft:packed_ice', 'mekanism:dust_osmium').id('kubejs:mekanism/combining/blue_ice_boost');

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
        type: 'immersiveengineering:mixer',
        inputs: [{ item: 'minecraft:snow_block' }],
        result: { item: 'minecraft:ice', count: 2 },
        fluid: { tag: 'minecraft:water', amount: 1000 },
        energy: 64000 
    }).id('kubejs:ie/mixer/industrial_ice_making');

    // ==========================================
    // 沉浸工程 (IE) - 雪球极效液化路线
    // ==========================================
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'minecraft:blue_ice' }],
        input: { item: 'minecraft:ice' },
        additives: [
            { base_ingredient: { item: 'minecraft:snowball' }, count: 4 }
        ],
        time: 1200,
        energy: 103200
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
        ['12x superbwarfare:rifle_ammo_box', 'create:cardboard']
    );
    // 配方 6: 使用 沉浸工程 纤维板
    event.recipes.create.compacting(
        'superbwarfare:sniper_ammo_box', 
        ['12x superbwarfare:rifle_ammo_box', 'immersiveengineering:fiberboard']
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入
        additives: [
            { 
                base_ingredient: { tag: 'forge:storage_blocks/tungsten' }, 
                count: 16
            }                               // 辅料：钨块 (使用 tag)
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { tag: 'forge:storage_blocks/copper' }, 
                count: 16 
            }                               // 辅料：铜块 (使用 tag)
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { tag: 'forge:storage_blocks/silver' }, 
                count: 16 
            }                               // 辅料：银块 (使用 tag)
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { tag: 'forge:storage_blocks/lead' }, 
                count: 16 
            }                               // 辅料：铅块 (使用 tag)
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'superbwarfare:grain' }, 
                count: 16 
            }                               // 辅料：推进药柱 (保留 item，模组特有物品)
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'minecraft:blaze_powder' }, 
                count: 16 
            }                               // 辅料：烈焰粉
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'supplementaries:fodder' }, 
                count: 16 
            },                              // 辅料 1：饲料堆 (特定方块)
            { 
                base_ingredient: { tag: 'forge:crops/nether_wart' }, 
                count: 16 
            }                               // 辅料 2：下界疣 (使用 tag)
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'minecraft:slime_block' }, 
                count: 16 
            }                               // 辅料：黏液块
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { tag: 'forge:ingots/netherite' }, 
                count: 6 
            },                              // 辅料 1：下界合金锭 (使用 tag)
            { 
                base_ingredient: { item: 'superbwarfare:ap_head' }, 
                count: 16 
            }                               // 辅料 2：穿甲弹头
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'superbwarfare:knife' }, 
                count: 4 
            }                               // 辅料：军刀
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'minecraft:daylight_detector' }, 
                count: 32 
            },                              // 辅料 1：阳光探测器
            { 
                base_ingredient: { item: 'minecraft:redstone' }, 
                count: 64 
            }                               // 辅料 2：电池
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'minecraft:piston' }, 
                count: 8 
            },                              // 辅料 1：活塞
            { 
                base_ingredient: { item: 'create:propeller' }, 
                count: 16 
            }                               // 辅料 2：扇叶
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'alexscaves:telecore' }, 
                count: 8 
            }                               // 辅料：磁流核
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'superbwarfare:ancient_cpu' }, 
                count: 8 
            }                               // 辅料：古代处理器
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { tag: 'forge:chests/ender' }, 
                count: 16 
            }                               // 辅料：末影箱 (使用 tag)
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'minecraft:blue_ice' }, 
                count: 64 
            }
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
        input: { item: 'superbwarfare:empty_perk' },  // 主输入：空模组
        additives: [
            { 
                base_ingredient: { item: 'superbwarfare:high_energy_explosives' }, 
                count: 64 
            }                               // 辅料：高能炸药
        ],
        slag: { item: 'immersiveengineering:slag' },      // 副产物：纸浆
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/firefly');
    // 凝硝通过烟熏炉得到硝化粉
    event.smoking('createbigcannons:nitropowder', 'createbigcannons:congealed_nitro').xp(5.0).id('kubejs:smoking/congealed_nitro_to_powder');

    // 用化学压射室（注射仓）将氧气高压压入岩浆膏
    event.recipes.mekanism.injecting('createbigcannons:congealed_nitro', 'minecraft:magma_cream', { gas: 'mekanism:oxygen', amount: 4 }).id('kubejs:injecting/magma_to_nitro');
    // ==========================================
    // 沉浸工程 (IE) - 人造金刚石 (HOP石墨路线)
    // ==========================================

    // 1. 1x HOP石墨锭 + 1x 烈焰粉 -> 1x 钻石
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'minecraft:diamond' }
        ],
        input: { item: 'immersiveengineering:ingot_hop_graphite' }, // 主输入：HOP石墨锭
        additives: [
            { 
                base_ingredient: { item: 'minecraft:blaze_powder' }, 
                count: 1 
            }                                                       // 辅料：烈焰粉
        ],
        time: 200,       // 耗时 (200 tick = 10秒)
        energy: 102400   // 耗能 (参考了你脚本中其他矿物处理的平衡)
    }).id('kubejs:ie/arc_furnace/diamond_from_hop_graphite');

    // 2. 1x 烈焰粉 + 3x HOP石墨粉 -> 3x 钻石碎粒
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'createaddition:diamond_grit', count: 3 }
        ],
        input: { item: 'minecraft:blaze_powder' },                  // 主输入：烈焰粉
        additives: [
            { 
                base_ingredient: { item: 'immersiveengineering:dust_hop_graphite' }, 
                count: 3 
            }                                                       // 辅料：3x HOP石墨粉
        ],
        time: 200,
        energy: 102400
    }).id('kubejs:ie/arc_furnace/diamond_grit_from_hop_graphite');
});