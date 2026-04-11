// priority: 10
// 文件名: spore_recipes_and_recycling.js
// 功能: 统合所有与 Spore 相关的合成表修改、物资回收、阶段加工配方

ServerEvents.recipes(event => {
    // ======================================================
    // 1. Spore 基础组织处理 & 聚合生物质回收
    // ======================================================
    
    // [Create 搅拌] 大脑 + 1桶营养膏 -> 脑残骸
    event.recipes.create.mixing(
        'spore:brain_remnants',
        ['spore:cerebrum', Fluid.of('mekanism:nutritional_paste', 1000)]
    ).id('kubejs:create/mixing_cerebrum_nutritional_paste');
    
    // [Mekanism 冶金灌注] 聚合生物质 -> 硝化粉
    event.recipes.mekanism.metallurgic_infusing(
        'createbigcannons:nitropowder', 
        '#spore:corrosive_parts', 
        '20x mekanism:carbon'
    ).id('kubejs:mekanism/infusing_amalgamated_biomass_to_nitropowder');

    // [Create 粉碎] 聚合生物质 -> 坦克装甲粉尘 / 下界合金粉 (抽奖)
    event.recipes.create.crushing([
        Item.of('create_tank_defenses:alpha_titanium_dust').withChance(0.25),
        Item.of('create_tank_defenses:titanium_dust').withChance(0.25),
        Item.of('create_tank_defenses:plastanium_dust').withChance(0.25),
        Item.of('mekanism:dust_netherite').withChance(0.01)
    ], '#spore:amalgamated_biomass').id('kubejs:crushing/spore_amalgamated_biomass_to_rare_dusts');

    // [Create 粉碎] Spore 感染部位 -> 随机污浊矿粉 (抽奖)
    event.recipes.create.crushing([
        Item.of('mekanism:dirty_dust_iron').withChance(0.1),
        Item.of('mekanism:dirty_dust_gold').withChance(0.1),
        Item.of('mekanism:dirty_dust_copper').withChance(0.1),
        Item.of('mekanism:dirty_dust_lead').withChance(0.1),
        Item.of('mekanism:dirty_dust_tin').withChance(0.1),
        Item.of('mekanism:dirty_dust_osmium').withChance(0.1),
        Item.of('mekanism:dirty_dust_uranium').withChance(0.1),
        Item.of('mekanism:dirty_netherite_scrap').withChance(0.01)
    ], '#spore:body_parts').id('kubejs:crushing/spore_inf_parts_to_dirty_dusts');

    // [Create 搅拌 - 加热] Spore 感染部位 + 水 -> 液态经验
    event.recipes.create.mixing(
        Fluid.of('create_enchantment_industry:experience', 9),
        ['#spore:inf_parts', Fluid.of('minecraft:water', 1000)]
    ).heated().id('kubejs:mixing/spore_inf_parts_to_xp');

    // ======================================================
    // 2. 深度化学生成 (Mekanism 联动)
    // ======================================================

    // [Mekanism 化学注入] 感染部位 + HCL -> 酸蚀晶簇
    event.recipes.mekanism.injecting(
        'kubejs:acid_etched_geode',        
        '#spore:body_parts',                
        '1x mekanism:hydrogen_chloride'  
    ).id('kubejs:injecting/spore_body_parts_to_geode');

    // [Create 粉碎] 酸蚀晶簇 -> 晶体矿物
    event.recipes.create.crushing([
        Item.of('mekanism:fluorite_gem').withChance(1.0), // 必掉
        Item.of('mekanism:crystal_iron').withChance(0.25),
        Item.of('mekanism:crystal_copper').withChance(0.25),
        Item.of('mekanism:crystal_gold').withChance(0.10),
        Item.of('mekanism:crystal_osmium').withChance(0.20),
        Item.of('mekanism:crystal_lead').withChance(0.15),
        Item.of('mekanism:crystal_tin').withChance(0.15),
        Item.of('mekanism:crystal_uranium').withChance(0.05)
    ], 'kubejs:acid_etched_geode').id('kubejs:crushing/acid_etched_geode');

    // ======================================================
    // 3. 特殊组织转化 (原版/洞穴联动)
    // ======================================================

    // [Create 洗涤] 缝合组织 -> 提取原版非金属矿物
    event.recipes.create.splashing([
        Item.of('minecraft:coal').withChance(0.80),
        Item.of('minecraft:amethyst_shard').withChance(0.20),
        Item.of('minecraft:quartz').withChance(0.20),
        Item.of('minecraft:lapis_lazuli').withChance(0.40),
        Item.of('minecraft:emerald').withChance(0.05),
        Item.of('minecraft:diamond').withChance(0.02)
    ], ['spore:tendons', 'spore:nerves']).id('kubejs:splashing/spore_stitches_to_vanilla_minerals');

    // [Create 缠魂] 腐败组织 -> 转化 Alex's Caves 掉落物
    event.recipes.create.haunting([
        Item.of('alexscaves:marine_snow').withChance(0.80),
        Item.of('alexscaves:moth_dust').withChance(0.45),
        Item.of('alexscaves:ferrouslime_ball').withChance(0.45),
        Item.of('alexscaves:pewen_sap').withChance(0.45),
        Item.of('alexscaves:bioluminesscence').withChance(0.40), 
        Item.of('alexscaves:floater').withChance(0.45),
        Item.of('alexscaves:raw_scarlet_neodymium').withChance(0.45),
        Item.of('alexscaves:raw_azure_neodymium').withChance(0.45)
    ], '#spore:putrid_parts').id('kubejs:haunting/spore_putrid_to_alex_drops');

    // ======================================================
    // 4. 关键装备与多方块合成
    // ======================================================

    // 孢子净化器 (自定义机器)
    event.shaped('kubejs:spore_purifier', [
        'AAA',
        'ABA',
        'AAA'
    ], {
        A: 'minecraft:amethyst_shard',  
        B: 'mekanism:steel_casing'      
    });

    // 聚合物粉 配方调整
    event.remove({ output: 'spore:compound' });
    event.recipes.create.mixing(
        'spore:compound',
        ['alexscaves:polymer_plate', 'spore:amethyst_dust']
    ).id('kubejs:mixing/alex_plate_to_spore_polymer');

    // CDU 序列组装
    let cdu_inter = 'create:andesite_casing';
    event.recipes.create.sequenced_assembly(
        ['spore:cdu'], 'refinedstorage:machine_casing', [
            event.recipes.create.deploying(cdu_inter, [cdu_inter, 'create:precision_mechanism']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, 'alexscaves:polymer_plate']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, '#forge:ingots/steel']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, '#forge:ingots/steel']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, 'alexscaves:polymer_plate'])
        ]
    ).transitionalItem(cdu_inter).loops(1).id('kubejs:sequenced_assembly/spore_cdu');
    
    // 冰罐 序列组装
    let ice_inter = 'spore:compound_plate'; 
    event.recipes.create.sequenced_assembly(
        ['spore:ice_canister'], 'spore:compound_plate', [
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, '#forge:nuggets/lead'])
        ]
    ).transitionalItem(ice_inter).loops(1).id('kubejs:sequenced_assembly/spore_ice_canister');
});