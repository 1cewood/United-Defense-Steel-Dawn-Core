// priority: 5
// 文件名: server_scripts/tactical_items_recipes.js
// 功能: 统合所有战术物品的标签定义、动力合成及序列装配配方

// ==========================================
// 1. 物品与实体标签设定 (Tags)
// ==========================================
ServerEvents.tags('item', event => {
    event.add('forge:battle_standards/fungal', 'majruszsdifficulty:undead_battle_standard');
    event.add('forge:battle_standards/fungal', 'kubejs:fungal_battle_standard');

    event.add('kubejs:maid_sweets', [
        'minecraft:cake', 'alexscaves:sundae', 'spore:meaty_icecream', 
        'createaddition:chocolate_cake', 'createaddition:honey_cake'
    ]);
    
    // 禁用物品强制统一标签
    event.add('forge:banned_items', 'superbwarfare:he_bullet');      
    event.add('forge:banned_items', 'mekanism:cardboard_box');       
    event.add('forge:banned_items', 'superbwarfare:killing_tally'); 
    event.add('forge:banned_items', 'kubejs:banned_item_placeholder'); 
    
    // 禁用魔理沙的扫帚
    event.add('forge:banned_items', 'touhou_little_maid:broom'); 
});

ServerEvents.tags('entity_type', event => {
    event.add('kubejs:spore_targets', /superbwarfare:.*/);
    event.add('kubejs:spore_targets', /dragonrise_reforge:.*/);
});

// ==========================================
// 2. 合成配方定义 (Recipes)
// ==========================================
ServerEvents.recipes(event => {
    
    // --- 移除指定物品的所有合成表 (包括祭坛等自定义合成) ---
    event.remove({ output: 'touhou_little_maid:broom' });
    event.remove({ output: 'mekanism:cardboard_box' });

    // ------------------------------------------
    // A. 基础合成 (Shaped)
    // ------------------------------------------
    event.shaped('kubejs:undead_highlight_token', ['GGG', 'GDG', 'GGG'], {
        G: 'minecraft:glowstone_dust', D: 'minecraft:diamond'
    }).id('kubejs:recipe_undead_highlight_token'); 

    // ------------------------------------------
    // B. 机械动力合成 (Mechanical Crafting) - 建筑空投
    // ------------------------------------------
    let W_Armor = 'create_tank_defenses:washed_steel_armor_block';

    event.recipes.create.mechanical_crafting('kubejs:starter_hut_rs_token', [
        'WWWWW', 'WIHIW', 'WDCAW', 'WIHIW', 'WWWWW'
    ], { W: W_Armor, I: 'minecraft:iron_block', H: 'minecraft:hay_block', A: 'minecraft:anvil', C: 'refinedstorage:creative_controller', D: 'refinedstorage:disk_drive' });

    event.recipes.create.mechanical_crafting('kubejs:starter_hut_ae2_token', [
        'WWWWW', 'WIHIW', 'WEAFW', 'WIHIW', 'WWWWW'
    ], { W: W_Armor, I: 'minecraft:iron_block', H: 'minecraft:hay_block', A: 'minecraft:anvil', E: 'ae2:creative_energy_cell', F: 'ae2:controller' });

    event.recipes.create.mechanical_crafting('kubejs:rapid_heavy_cannon_token', [
        ' WWWWW ', 'WIIIIIW', 'WICCCIW', 'WICMCIW', 'WICCCIW', 'WIRRRIW', ' WWWWW '
    ], { W: W_Armor, I: '#forge:ingots/steel', C: 'superbwarfare:mortar_barrel', M: 'create:deployer', R: 'minecraft:redstone_block' });

    event.recipes.create.mechanical_crafting('kubejs:emp_tower_token', [
        'SCS', 'CTC', 'SCS'
    ], { S: '#forge:storage_blocks/steel', C: 'minecraft:copper_block', T: 'alexscaves:tesla_bulb' });

    event.recipes.create.mechanical_crafting('kubejs:radar_station_token', [
        'WWWWWWWWW', 'WAACACAAW', 'WAAACAAAW', 'WCCRRRCCW', 'WACFVFCAW', 'WCCRRRCCW', 'WAAACAAAW', 'WAACACAAW', 'WWWWWWWWW'
    ], { W: W_Armor, A: 'immersiveengineering:wire_aluminum', C: 'minecraft:copper_block', R: 'mekanism:advanced_control_circuit', F: 'superbwarfare:fumo_25', V: 'create_radar:radar_receiver_block' });

    event.recipes.create.mechanical_crafting('kubejs:laser_defense_tower_token', [
        'WWWWWWW', 'WCCTCCW', 'WCLLLCW', 'WTLULTW', 'WCLLLCW', 'WCCTCCW', 'WWWWWWW'
    ], { W: W_Armor, C: 'mekanism:elite_control_circuit', T: 'alexscaves:tesla_bulb', L: 'superbwarfare:laser_unit', U: 'mekanism:ultimate_energy_cube' });

    event.recipes.create.mechanical_crafting('kubejs:rapid_autocannon_token', [
        ' WWWWW ', 'WIIIIIW', 'WISSSIW', 'WISMSIW', 'WISSSIW', 'WIRRRIW', ' WWWWW '
    ], { W: W_Armor, I: 'minecraft:iron_ingot', S: '#forge:ingots/steel', M: 'create:deployer', R: 'minecraft:redstone' });

    event.recipes.create.mechanical_crafting('kubejs:floating_industrial_platform_token', [
        'WWWWWWWWW', 'WIIIIIIIW', 'WIGGGGGIW', 'WIGFAFGIW', 'WIGACAGIW', 'WIGFAFGIW', 'WIGGGGGIW', 'WIIIIIIIW', 'WWWWWWWWW'
    ], { W: W_Armor, I: 'minecraft:iron_block', G: 'create_tank_defenses:washed_bulletproof_glass', F: 'alexscaves:floater', A: 'mekanism:advanced_control_circuit', C: 'mekanism:elite_control_circuit' });

    event.recipes.create.mechanical_crafting('kubejs:advanced_fortress_token', [
        'FFFFFFFFF', 'FIIIIIIIF', 'FISSSSSIF', 'FISIIISIF', 'FISIBISIF', 'FISIIISIF', 'FISSSSSIF', 'FIIIIIIIF', 'FFFFFFFFF'
    ], { F: 'create_tank_defenses:steel_fortified_armor_block', I: 'minecraft:iron_ingot', S: '#forge:ingots/steel', B: 'minecraft:iron_block' });

    event.recipes.create.mechanical_crafting('kubejs:artillery_battery_token', [
        ' WWWWW ', 'WSBBBSW', 'WBCCCBW', 'WBCMCBW', 'WBCCCBW', 'WSBBBSW', ' WWWWW '
    ], { W: W_Armor, S: '#forge:storage_blocks/steel', B: 'create_tank_defenses:gunpowderbag', C: 'superbwarfare:mortar_barrel', M: 'create:deployer' });

    // ------------------------------------------
    // C. 序列装配 (Sequenced Assembly) - 军团控制与空袭信号
    // ------------------------------------------
    
    // 军团停战指令
    let t_stop = 'minecraft:diamond'; 
    event.recipes.create.sequenced_assembly(['kubejs:undead_stop_token'], 'minecraft:diamond', [
        event.recipes.create.deploying(t_stop, [t_stop, 'mekanism:hdpe_sheet']),
        event.recipes.create.deploying(t_stop, [t_stop, 'refinedstorage:4k_storage_part']),
        event.recipes.create.deploying(t_stop, [t_stop, 'ae2:cell_component_4k']),
        event.recipes.create.deploying(t_stop, [t_stop, 'superbwarfare:ancient_cpu']),
        event.recipes.create.deploying(t_stop, [t_stop, 'create:precision_mechanism']),
        event.recipes.create.deploying(t_stop, [t_stop, 'mekanism:ultimate_control_circuit']),
        event.recipes.create.pressing(t_stop, t_stop)
    ]).transitionalItem(t_stop).loops(4).id('kubejs:seq/undead_stop_token_assembly');

    // 军团肃清指令
    let t_kill = 'minecraft:diamond'; 
    event.recipes.create.sequenced_assembly(['kubejs:undead_killall_token'], 'minecraft:diamond', [
        event.recipes.create.deploying(t_kill, [t_kill, 'mekanism:pellet_antimatter']),
        event.recipes.create.deploying(t_kill, [t_kill, 'refinedstorage:16k_storage_part']),
        event.recipes.create.deploying(t_kill, [t_kill, 'ae2:cell_component_64k']),
        event.recipes.create.deploying(t_kill, [t_kill, 'immersivepetroleum:gas_generator']),
        event.recipes.create.deploying(t_kill, [t_kill, 'mekanism:pellet_polonium']),
        event.recipes.create.deploying(t_kill, [t_kill, 'mekanism:pellet_plutonium']),
        event.recipes.create.pressing(t_kill, t_kill)
    ]).transitionalItem(t_kill).loops(10).id('kubejs:seq/undead_killall_token_assembly');

    // 空袭信号系列辅助函数
    const trans = 'create:transmitter';
    let deploy = (item, count) => {
        let steps = [];
        for (let i = 0; i < count; i++) steps.push(event.recipes.createDeploying(trans, [trans, item]));
        return steps;
    };

    // 1. 战斗机快速空袭
    event.recipes.create.sequenced_assembly('kubejs:call_fighter_strike', trans, deploy('superbwarfare:heavy_ammo', 6)).transitionalItem(trans).loops(16);
    // 2. 重型轰炸机洗地
    event.recipes.create.sequenced_assembly('kubejs:call_bomber_strike', trans, deploy('superbwarfare:medium_anti_ground_missile', 5)).transitionalItem(trans).loops(1);
    // 3. 常规迫击炮阵地打击
    event.recipes.create.sequenced_assembly('kubejs:call_mortar_battery', trans, deploy('superbwarfare:mortar_shell', 3)).transitionalItem(trans).loops(10);
    // 4. 大口径重型迫击炮轰炸
    event.recipes.create.sequenced_assembly('kubejs:call_heavy_mortar', trans, [
        event.recipes.createDeploying(trans, [trans, 'createbigcannons:drop_mortar_shell']), event.recipes.createDeploying(trans, [trans, 'createbigcannons:drop_mortar_shell']),
        event.recipes.createDeploying(trans, [trans, 'createbigcannons:powder_charge']), event.recipes.createDeploying(trans, [trans, 'createbigcannons:powder_charge'])
    ]).transitionalItem(trans).loops(4);
    // 5. 联合基地重炮徐进弹幕
    event.recipes.create.sequenced_assembly('kubejs:call_joint_artillery', trans, [
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:mortar_shell']), event.recipes.createDeploying(trans, [trans, 'superbwarfare:mortar_shell']),
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:rpg_rocket_tbg']), event.recipes.createDeploying(trans, [trans, 'createbigcannons:drop_mortar_shell']),
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:large_anti_ground_missile'])
    ]).transitionalItem(trans).loops(5);
    // 6. 空投反步兵雷区
    event.recipes.create.sequenced_assembly('kubejs:call_minefield_ap', trans, [
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:blu_43_mine']), event.recipes.createDeploying(trans, [trans, 'superbwarfare:blu_43_mine']), event.recipes.createDeploying(trans, [trans, 'superbwarfare:blu_43_mine'])
    ]).transitionalItem(trans).loops(5);
    // 7. 空投反坦克雷区
    event.recipes.create.sequenced_assembly('kubejs:call_minefield_at', trans, [
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:ptkm_1r']), event.recipes.createDeploying(trans, [trans, 'superbwarfare:tm_62'])
    ]).transitionalItem(trans).loops(6);
    // 8. 俯冲轰炸
    event.recipes.create.sequenced_assembly('kubejs:call_dive_bombing', trans, deploy('superbwarfare:medium_aerial_bomb', 1)).transitionalItem(trans).loops(1);
});