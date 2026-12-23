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
        'alexscaves:alex_meal', 'alexscaves:sundae', 'spore:meaty_icecream', 
        'createaddition:chocolate_cake', 'createaddition:honey_cake'
    ]);

    // 工业抗菌甜食餐：铅粉与糖按 1:1 完全等价，可混合凑满 64 份。
    event.add('kubejs:industrial_antibacterial_sweetener', '#forge:dusts/lead');
    event.add('kubejs:industrial_antibacterial_sweetener', 'minecraft:sugar');
    
    // 禁用物品强制统一标签（SBW 已整体移出禁用清单）
    event.add('forge:banned_items', 'mekanism:cardboard_box');       
    event.add('forge:banned_items', 'kubejs:banned_item_placeholder'); 

    // 结界矩阵仅保留方块访问模块，其余专用模块全部禁用。
    event.add('forge:banned_items', 'mffs:warn_module');
    event.add('forge:banned_items', 'mffs:block_alter_module');
    event.add('forge:banned_items', 'mffs:anti_friendly_module');
    event.add('forge:banned_items', 'mffs:anti_hostile_module');
    event.add('forge:banned_items', 'mffs:anti_personnel_module');
    event.add('forge:banned_items', 'mffs:anti_spawn_module');
    event.add('forge:banned_items', 'mffs:confiscation_module');
    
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
    event.remove({ output: 'kubejs:laser_defense_tower_token' });
    event.remove({ output: 'mffs:steel_compound' });
    event.remove({ output: 'mffs:steel_ingot' });
    // 结界矩阵仅保留 mffs:block_access_module 的合成表。
    event.remove({ output: 'mffs:warn_module' });
    event.remove({ output: 'mffs:block_alter_module' });
    event.remove({ output: 'mffs:anti_friendly_module' });
    event.remove({ output: 'mffs:anti_hostile_module' });
    event.remove({ output: 'mffs:anti_personnel_module' });
    event.remove({ output: 'mffs:anti_spawn_module' });
    event.remove({ output: 'mffs:confiscation_module' });
    event.remove({ output: 'mffs:focus_matrix' });
    event.remove({ output: 'mffs:battery' });
    event.remove({ output: 'mffs:shock_module' });
    event.remove({ output: 'mffs:inverter_module' });
    event.remove({ output: 'mffs:collection_module' });
    event.remove({ output: 'mffs:scale_module' });
    event.remove({ output: 'mffs:speed_module' });
    event.remove({ output: 'mffs:projector' });
    event.remove({ output: 'mffs:disintegration_module' });

    // MFFS 电池路线 A：IE 材料工作台装配，结构稳定且产出 1 个。
    event.shaped('mffs:battery', [
        'PAP',
        'WCW',
        'PAP'
    ], {
        P: '#forge:plates/lead',
        A: 'immersiveengineering:component_electronic_adv',
        W: 'immersiveengineering:wirecoil_copper',
        C: 'immersiveengineering:component_steel'
    }).id('kubejs:crafting/mffs_battery_ie');

    // MFFS 电池 Create 平行路线：2 个精密构件替代 2 个高级电子元件，产量保持 1。
    event.shaped('mffs:battery', [
        'PAP',
        'WCW',
        'PAP'
    ], {
        P: '#forge:plates/lead',
        A: 'create:precision_mechanism',
        W: 'immersiveengineering:wirecoil_copper',
        C: 'immersiveengineering:component_steel'
    }).id('kubejs:crafting/mffs_battery_precision_mechanism');

    // MFFS 电池路线 B：Create 序列装配，材料便宜但必须完成两轮部署与冲压。
    let mffsBatteryTransition = 'create:electron_tube';
    event.recipes.create.sequenced_assembly(
        'mffs:battery',
        'create:electron_tube',
        [
            event.recipes.create.deploying(mffsBatteryTransition, [mffsBatteryTransition, '#forge:plates/lead']),
            event.recipes.create.deploying(mffsBatteryTransition, [mffsBatteryTransition, 'create:copper_sheet']),
            event.recipes.create.deploying(mffsBatteryTransition, [mffsBatteryTransition, 'minecraft:redstone']),
            event.recipes.create.pressing(mffsBatteryTransition, mffsBatteryTransition)
        ]
    )
    .transitionalItem(mffsBatteryTransition)
    .loops(2)
    .id('kubejs:create/sequenced_assembly/mffs_battery');

    // MFFS 电池路线 C：Mekanism 融合机加工，单次材料最贵但产出 2 个。
    event.recipes.mekanism.combining(
        '2x mffs:battery',
        '8x mekanism:dust_lithium',
        '8x #forge:plates/lead'
    ).id('kubejs:mekanism/combining/mffs_battery');

    // 聚焦矩阵路线 A：基础工作台批量压制，4 个钢块、4 个铅块与硬质合金块产出 4 个。
    event.shaped('4x mffs:focus_matrix', [
        'SLS',
        'LCL',
        'SLS'
    ], {
        S: '#forge:storage_blocks/steel',
        L: '#forge:storage_blocks/lead',
        C: 'superbwarfare:cemented_carbide_block'
    }).id('kubejs:crafting/mffs_focus_matrix_block_batch');

    // 聚焦矩阵路线 B：Mekanism 融合机，一步成型但单件成本最高。
    event.recipes.mekanism.combining(
        'mffs:focus_matrix',
        '16x superbwarfare:cemented_carbide_ingot',
        'mekanism:ultimate_control_circuit'
    ).id('kubejs:mekanism/combining/mffs_focus_matrix');

    // 三种物品无法同时进入融合机，改由 IE 电弧炉执行：石墨替代方案。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mffs:focus_matrix', count: 4 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { item: 'mekanism:ultimate_control_circuit' }, count: 1 },
            { base_ingredient: { item: 'superbwarfare:cemented_carbide_ingot' }, count: 8 },
            { base_ingredient: { item: 'immersiveengineering:ingot_hop_graphite' }, count: 8 },
        ],
        time: 400,
        energy: 512000
    }).id('kubejs:ie/arc_furnace/mffs_focus_matrix_mek_graphite');

    // 三种物品无法同时进入融合机，改由 IE 电弧炉执行：钢板替代方案。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mffs:focus_matrix', count: 4 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { item: 'mekanism:ultimate_control_circuit' }, count: 1 },
            { base_ingredient: { item: 'superbwarfare:cemented_carbide_ingot' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/steel' }, count: 64 },
        ],
        time: 600,
        energy: 768000
    }).id('kubejs:ie/arc_furnace/mffs_focus_matrix_mek_steel');

    // 聚焦矩阵路线 C：4 钢制机壳 + 4 铅板 + 1 精密构件 -> 1。
    event.recipes.create.mechanical_crafting('mffs:focus_matrix', [
        'CLC',
        'LPL',
        'CLC'
    ], {
        C: 'create_tank_defenses:steel_casing',
        L: '#forge:plates/lead',
        P: 'create:precision_mechanism'
    }).id('kubejs:create/mechanical_crafting/mffs_focus_matrix_precision_compact');

    // 聚焦矩阵路线 D：4 钢制机壳 + 4 铅板 + 1 硬质合金锭 -> 2。
    event.recipes.create.mechanical_crafting('2x mffs:focus_matrix', [
        'CLC',
        'LXL',
        'CLC'
    ], {
        C: 'create_tank_defenses:steel_casing',
        L: '#forge:plates/lead',
        X: 'superbwarfare:cemented_carbide_ingot'
    }).id('kubejs:create/mechanical_crafting/mffs_focus_matrix_carbide_compact');

    // 聚焦矩阵路线 E：外圈铅板、内圈钢制机壳、精密构件核心 -> 3。
    event.recipes.create.mechanical_crafting('3x mffs:focus_matrix', [
        'LLLLL',
        'LCCCL',
        'LCPCL',
        'LCCCL',
        'LLLLL'
    ], {
        L: '#forge:plates/lead',
        C: 'create_tank_defenses:steel_casing',
        P: 'create:precision_mechanism'
    }).id('kubejs:create/mechanical_crafting/mffs_focus_matrix_precision_batch');

    // 聚焦矩阵路线 F：外圈铅板、内圈钢制机壳、硬质合金核心 -> 5。
    event.recipes.create.mechanical_crafting('5x mffs:focus_matrix', [
        'LLLLL',
        'LCCCL',
        'LCXCL',
        'LCCCL',
        'LLLLL'
    ], {
        L: '#forge:plates/lead',
        C: 'create_tank_defenses:steel_casing',
        X: 'superbwarfare:cemented_carbide_ingot'
    }).id('kubejs:create/mechanical_crafting/mffs_focus_matrix_carbide_batch');

    // 聚焦矩阵路线 G：IE 电弧炉批量生产，每次产出 4 个聚焦矩阵。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mffs:focus_matrix', count: 4 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { item: 'superbwarfare:cemented_carbide_ingot' }, count: 8 },
            { base_ingredient: { item: 'immersiveengineering:ingot_hop_graphite' }, count: 8 },
            { base_ingredient: { tag: 'forge:plates/lead' }, count: 16 },
            { base_ingredient: { tag: 'forge:plates/steel' }, count: 16 },
        ],
        time: 1200,
        energy: 2048000
    }).id('kubejs:ie/arc_furnace/mffs_focus_matrix_bulk');

    // MFFS 分解模块：4 聚焦矩阵、1 末影镐、1 电池、2 下界合金镐、1 终局凭证。
    event.shaped('mffs:disintegration_module', [
        'FPF',
        'NTN',
        'FBF'
    ], {
        F: 'mffs:focus_matrix',
        P: 'majruszsdifficulty:enderium_pickaxe',
        N: 'minecraft:netherite_pickaxe',
        T: 'kubejs:endgame_token',
        B: 'mffs:battery'
    }).id('kubejs:crafting/mffs_disintegration_module');

    // [停用留档] 旧版 MFFS 电击模块平行配方。
    // 这些配方保留在源码中便于查阅，但不再向 KubeJS 注册。
    /*
    event.shaped('mffs:shock_module', ['FFF', 'FCF', 'FFF'], {
        F: 'mffs:focus_matrix',
        C: 'create_tank_defenses:capacitor_mechanism'
    }).id('kubejs:crafting/mffs_shock_module_capacitor_mechanism');

    event.shaped('mffs:shock_module', ['FFF', 'FCF', 'FFF'], {
        F: 'mffs:focus_matrix',
        C: 'minecraft:diamond_block'
    }).id('kubejs:crafting/mffs_shock_module_diamond_block');

    event.shaped('mffs:shock_module', ['FFF', 'FCF', 'FFF'], {
        F: 'mffs:focus_matrix',
        C: 'mekanism:laser'
    }).id('kubejs:crafting/mffs_shock_module_mekanism_laser');

    event.shaped('mffs:shock_module', ['FFF', 'FCF', 'FFF'], {
        F: 'mffs:focus_matrix',
        C: 'immersiveengineering:tesla_coil'
    }).id('kubejs:crafting/mffs_shock_module_ie_tesla_coil');

    event.shaped('mffs:shock_module', ['FFF', 'FCF', 'FFF'], {
        F: 'mffs:focus_matrix',
        C: 'createaddition:tesla_coil'
    }).id('kubejs:crafting/mffs_shock_module_createaddition_tesla_coil');

    event.shaped('3x mffs:shock_module', ['FFF', 'FCF', 'FFF'], {
        F: 'mffs:focus_matrix',
        C: 'kubejs:power_management_core'
    }).id('kubejs:crafting/mffs_shock_module_power_management_core');

    event.shaped('2x mffs:shock_module', ['FFF', 'FCF', 'FFF'], {
        F: 'mffs:focus_matrix',
        C: 'mekanism:ultimate_energy_cube'
    }).id('kubejs:crafting/mffs_shock_module_ultimate_energy_cube');
    */

    // MFFS 电击模块：8 个聚焦矩阵 + 1 个钋丸 -> 4 个。
    event.shaped('4x mffs:shock_module', ['FFF', 'FPF', 'FFF'], {
        F: 'mffs:focus_matrix',
        P: '#forge:pellets/polonium'
    }).id('kubejs:crafting/mffs_shock_module_endgame_token');

    // MFFS 反转模块：四角聚焦矩阵、四边电力管理核心、中央青金石块。
    event.shaped('mffs:inverter_module', [
        'FCF',
        'CLC',
        'FCF'
    ], {
        F: 'mffs:focus_matrix',
        C: 'kubejs:power_management_core',
        L: '#forge:storage_blocks/lapis'
    }).id('kubejs:crafting/mffs_inverter_module');

    // MFFS 收集模块：四角聚焦矩阵、四边存储控制器扩展、中央漏斗。
    event.shaped('mffs:collection_module', [
        'FEF',
        'EHE',
        'FEF'
    ], {
        F: 'mffs:focus_matrix',
        E: 'functionalstorage:controller_extension',
        H: 'minecraft:hopper'
    }).id('kubejs:crafting/mffs_collection_module');

    // MFFS 延展模块：左右两列聚焦矩阵，中间一列黄铜板；每次产出 2 个。
    event.shaped('2x mffs:scale_module', [
        'FBF',
        'FBF',
        'FBF'
    ], {
        F: 'mffs:focus_matrix',
        B: '#forge:plates/brass'
    }).id('kubejs:crafting/mffs_scale_module');

    // MFFS 速度模块：上下两排聚焦矩阵，中间一排红石块；每次产出 1 个。
    event.shaped('mffs:speed_module', [
        'FFF',
        'RRR',
        'FFF'
    ], {
        F: 'mffs:focus_matrix',
        R: 'minecraft:redstone_block'
    }).id('kubejs:crafting/mffs_speed_module');

    // MFFS 投影仪：5x5 框架，13 钢锭、3 电池、4 钻石、4 聚焦矩阵、1 电力管理核心。
    event.recipes.create.mechanical_crafting('mffs:projector', [
        'SSBSS',
        'SFDFS',
        'BDPDB',
        'SFDFS',
        'SSSSS'
    ], {
        S: '#forge:ingots/steel',
        B: 'mffs:battery',
        F: 'mffs:focus_matrix',
        D: 'minecraft:diamond',
        P: 'kubejs:power_management_core'
    }).id('kubejs:create/mechanical_crafting/mffs_projector');

    // MEK 材料替代版：强化合金替换钻石，能量板替换 MFFS 电池。
    event.recipes.create.mechanical_crafting('mffs:projector', [
        'SSBSS',
        'SFDFS',
        'BDPDB',
        'SFDFS',
        'SSSSS'
    ], {
        S: '#forge:ingots/steel',
        B: 'mekanism:energy_tablet',
        F: 'mffs:focus_matrix',
        D: 'mekanism:alloy_reinforced',
        P: 'kubejs:power_management_core'
    }).id('kubejs:create/mechanical_crafting/mffs_projector_mek_materials');

    // IE 电弧炉：增加钢框架用量并耗电加工，免去三个独立电池。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mffs:projector', count: 1 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { item: 'kubejs:power_management_core' }, count: 1 },
            { base_ingredient: { item: 'mffs:focus_matrix' }, count: 4 },
            { base_ingredient: { item: 'minecraft:diamond' }, count: 4 },
            { base_ingredient: { tag: 'forge:ingots/steel' }, count: 24 },
        ],
        time: 800,
        energy: 1024000
    }).id('kubejs:ie/arc_furnace/mffs_projector');

    // IE 强化合金替代版：4 个强化合金替代全部钻石，其余成本与加工参数相同。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: 'mffs:projector', count: 1 }], // 主输入槽统一为电弧精密核心（#kubejs:arc_precision_cores，电弧催化核心 / 电弧生物核心 二选一）； // 原主料与其余原料全部转为副材，物资、能量、产量与耗时零变化。 // 副材槽位顺序统一为：核心 → 金属 → 化工 → 辅件 → 生物。
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { item: 'kubejs:power_management_core' }, count: 1 },
            { base_ingredient: { item: 'mffs:focus_matrix' }, count: 4 },
            { base_ingredient: { item: 'mekanism:alloy_reinforced' }, count: 4 },
            { base_ingredient: { tag: 'forge:ingots/steel' }, count: 24 },
        ],
        time: 800,
        energy: 1024000
    }).id('kubejs:ie/arc_furnace/mffs_projector_reinforced_alloy');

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
    ], { W: W_Armor, I: 'minecraft:iron_block', H: 'minecraft:hay_block', A: 'minecraft:anvil', C: 'refinedstorage:controller', D: 'refinedstorage:disk_drive' });

    event.recipes.create.mechanical_crafting('kubejs:starter_hut_ae2_token', [
        'WWWWW', 'WIHIW', 'WEAFW', 'WIHIW', 'WWWWW'
    ], { W: W_Armor, I: 'minecraft:iron_block', H: 'minecraft:hay_block', A: 'minecraft:anvil', E: 'ae2:dense_energy_cell', F: 'ae2:controller' });

    // 重炮、EMP、雷达、机炮与远程炮兵凭证通过任务或袭击等途径获取。
    event.recipes.create.mechanical_crafting('kubejs:floating_industrial_platform_token', [
        'WWWWWWWWW', 'WIIIIIIIW', 'WIGGGGGIW', 'WIGFAFGIW', 'WIGACAGIW', 'WIGFAFGIW', 'WIGGGGGIW', 'WIIIIIIIW', 'WWWWWWWWW'
    ], { W: W_Armor, I: 'minecraft:iron_block', G: 'create_tank_defenses:washed_bulletproof_glass', F: 'alexscaves:floater', A: 'mekanism:advanced_control_circuit', C: 'mekanism:elite_control_circuit' });

    // 浮空工业平台平行路线：4 个精密构件替代高级控制电路，中央精英电路门槛保留。
    event.recipes.create.mechanical_crafting('kubejs:floating_industrial_platform_token', [
        'WWWWWWWWW', 'WIIIIIIIW', 'WIGGGGGIW', 'WIGFPFGIW', 'WIGPCPGIW', 'WIGFPFGIW', 'WIGGGGGIW', 'WIIIIIIIW', 'WWWWWWWWW'
    ], { W: W_Armor, I: 'minecraft:iron_block', G: 'create_tank_defenses:washed_bulletproof_glass', F: 'alexscaves:floater', P: 'create:precision_mechanism', C: 'mekanism:elite_control_circuit' }).id('kubejs:create/mechanical_crafting/floating_industrial_platform_token_precision_mechanism');

    event.recipes.create.mechanical_crafting('kubejs:advanced_fortress_token', [
        'FFFFFFFFF', 'FIIIIIIIF', 'FISSSSSIF', 'FISIIISIF', 'FISIBISIF', 'FISIIISIF', 'FISSSSSIF', 'FIIIIIIIF', 'FFFFFFFFF'
    ], { F: 'create_tank_defenses:steel_fortified_armor_block', I: 'minecraft:iron_ingot', S: '#forge:ingots/steel', B: 'minecraft:iron_block' });

    // ------------------------------------------
    // C. 序列装配 (Sequenced Assembly) - 军团控制与空袭信号 (已修复过渡物品)
    // ------------------------------------------
    
    // 军团停战指令
    let t_stop = 'kubejs:incomplete_undead_stop_token'; 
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
    let t_kill = 'kubejs:incomplete_undead_killall_token'; 
    event.recipes.create.sequenced_assembly(['kubejs:undead_killall_token'], 'minecraft:diamond', [
        event.recipes.create.deploying(t_kill, [t_kill, 'mekanism:pellet_antimatter']),
        event.recipes.create.deploying(t_kill, [t_kill, 'refinedstorage:16k_storage_part']),
        event.recipes.create.deploying(t_kill, [t_kill, 'ae2:cell_component_64k']),
        event.recipes.create.deploying(t_kill, [t_kill, 'immersivepetroleum:gas_generator']),
        event.recipes.create.deploying(t_kill, [t_kill, 'mekanism:pellet_polonium']),
        event.recipes.create.deploying(t_kill, [t_kill, 'mekanism:pellet_plutonium']),
        event.recipes.create.pressing(t_kill, t_kill)
    ]).transitionalItem(t_kill).loops(10).id('kubejs:seq/undead_killall_token_assembly');

    // 空袭信号系列辅助函数修复：动态传递安全的过渡物品参数
    let deploy = (transItem, item, count) => {
        let steps = [];
        for (let i = 0; i < count; i++) steps.push(event.recipes.create.deploying(transItem, [transItem, item]));
        return steps;
    };

    // 1. 战斗机快速空袭
    let t_fs = 'kubejs:incomplete_call_fighter_strike';
    event.recipes.create.sequenced_assembly('kubejs:call_fighter_strike', 'create:transmitter', deploy(t_fs, 'superbwarfare:heavy_ammo', 6)).transitionalItem(t_fs).loops(16);
    
    // 1A. 强击机高爆弹扫射：沿用快速空袭的装配规模，共消耗 96 发 HE。
    let t_he_strafe = 'kubejs:incomplete_call_attack_aircraft_he_strafe';
    event.recipes.create.sequenced_assembly('kubejs:call_attack_aircraft_he_strafe', 'create:transmitter', deploy(t_he_strafe, 'superbwarfare:small_shell_he', 6)).transitionalItem(t_he_strafe).loops(16);

    // 1B. 武装直升机区域压制：8 轮装配，每轮安装 3 发 AP，共消耗 24 发。
    let t_heli_ap = 'kubejs:incomplete_call_attack_helicopter_area_suppression';
    event.recipes.create.sequenced_assembly('kubejs:call_attack_helicopter_area_suppression', 'create:transmitter', deploy(t_heli_ap, 'superbwarfare:small_shell_ap', 3)).transitionalItem(t_heli_ap).loops(8);
    // 2. 重型轰炸机洗地
    let t_bs = 'kubejs:incomplete_call_bomber_strike';
    event.recipes.create.sequenced_assembly('kubejs:call_bomber_strike', 'create:transmitter', deploy(t_bs, 'superbwarfare:medium_anti_ground_missile', 5)).transitionalItem(t_bs).loops(1);
    
    // 3. 常规迫击炮阵地打击
    let t_mb = 'kubejs:incomplete_call_mortar_battery';
    event.recipes.create.sequenced_assembly('kubejs:call_mortar_battery', 'create:transmitter', deploy(t_mb, 'superbwarfare:mortar_shell', 3)).transitionalItem(t_mb).loops(10);
    
    // 4. 大口径重型迫击炮轰炸
    let t_hm = 'kubejs:incomplete_call_heavy_mortar';
    event.recipes.create.sequenced_assembly('kubejs:call_heavy_mortar', 'create:transmitter', [
        event.recipes.create.deploying(t_hm, [t_hm, 'createbigcannons:drop_mortar_shell']), event.recipes.create.deploying(t_hm, [t_hm, 'createbigcannons:drop_mortar_shell']),
        event.recipes.create.deploying(t_hm, [t_hm, 'createbigcannons:powder_charge']), event.recipes.create.deploying(t_hm, [t_hm, 'createbigcannons:powder_charge'])
    ]).transitionalItem(t_hm).loops(4);
    
    // 5. 联合基地重炮徐进弹幕
    let t_ja = 'kubejs:incomplete_call_joint_artillery';
    event.recipes.create.sequenced_assembly('kubejs:call_joint_artillery', 'create:transmitter', [
        event.recipes.create.deploying(t_ja, [t_ja, 'superbwarfare:rpg_rocket_tbg']), event.recipes.create.deploying(t_ja, [t_ja, 'superbwarfare:mortar_shell']),
        event.recipes.create.deploying(t_ja, [t_ja, 'superbwarfare:mortar_shell']), event.recipes.create.deploying(t_ja, [t_ja, 'createbigcannons:drop_mortar_shell']),
        event.recipes.create.deploying(t_ja, [t_ja, 'superbwarfare:large_anti_ground_missile'])
    ]).transitionalItem(t_ja).loops(5);
    
    // 6. 空投反步兵雷区
    let t_map = 'kubejs:incomplete_call_minefield_ap';
    event.recipes.create.sequenced_assembly('kubejs:call_minefield_ap', 'create:transmitter', [
        event.recipes.create.deploying(t_map, [t_map, 'superbwarfare:blu_43_mine']), event.recipes.create.deploying(t_map, [t_map, 'superbwarfare:blu_43_mine']), event.recipes.create.deploying(t_map, [t_map, 'superbwarfare:blu_43_mine'])
    ]).transitionalItem(t_map).loops(5);
    
    // 7. 空投反坦克雷区
    let t_mat = 'kubejs:incomplete_call_minefield_at';
    event.recipes.create.sequenced_assembly('kubejs:call_minefield_at', 'create:transmitter', [
        event.recipes.create.deploying(t_mat, [t_mat, 'superbwarfare:ptkm_1r']), event.recipes.create.deploying(t_mat, [t_mat, 'superbwarfare:tm_62'])
    ]).transitionalItem(t_mat).loops(6);
    
    // 8. 俯冲轰炸
    let t_db = 'kubejs:incomplete_call_dive_bombing';
    event.recipes.create.sequenced_assembly('kubejs:call_dive_bombing', 'create:transmitter', deploy(t_db, 'superbwarfare:medium_aerial_bomb', 1)).transitionalItem(t_db).loops(1);

    // 9. 空降敢死队增援
    let t_squad = 'kubejs:incomplete_call_airborne_squad';
    event.recipes.create.sequenced_assembly('kubejs:call_airborne_squad', 'minecraft:emerald_block', [
        event.recipes.create.deploying(t_squad, [t_squad, 'minecraft:iron_block']),
        event.recipes.create.deploying(t_squad, [t_squad, 'minecraft:iron_block']),
        event.recipes.create.deploying(t_squad, [t_squad, 'minecraft:iron_block']),
        event.recipes.create.deploying(t_squad, [t_squad, 'minecraft:iron_block']),
        event.recipes.create.deploying(t_squad, [t_squad, 'minecraft:crossbow']),
        event.recipes.create.deploying(t_squad, [t_squad, 'minecraft:pumpkin'])
    ]).transitionalItem(t_squad).loops(1);

    // 10. 空降精英部队增援
    let t_elite = 'kubejs:incomplete_call_airborne_elite';
    event.recipes.create.sequenced_assembly('kubejs:call_airborne_elite', 'kubejs:call_airborne_squad', [
        // 安装钢块 (使用 forge 标签以兼容沉浸工程或通用机械的钢块)
        event.recipes.create.deploying(t_elite, [t_elite, '#forge:storage_blocks/steel']),
        // 注液流体：100mb 超级经验液
        event.recipes.create.filling(t_elite, [t_elite, Fluid.of('create_enchantment_industry:hyper_experience', 100)]),
        // 安装铁块
        event.recipes.create.deploying(t_elite, [t_elite, 'minecraft:iron_block']),
        // 安装绿宝石块
        event.recipes.create.deploying(t_elite, [t_elite, 'minecraft:emerald_block'])
    ]).transitionalItem(t_elite).loops(8);


    // 地层空间撕裂器
    // 顶部中央增加 IE 岩芯钻机；保留 4×传送核心 + 2×反物质颗粒
    // + 1×终局令牌 + 1×末影合金镐。
    event.shaped(
        'kubejs:stratum_space_ripper',
        [
            'TDT',
            'TET',
            'APA'
        ],
        {
            T: 'mekanism:teleportation_core',
            D: 'immersiveengineering:sample_drill',
            A: 'mekanism:pellet_antimatter',
            E: 'kubejs:supreme_domination_certificate',
            P: 'majruszsdifficulty:enderium_pickaxe'
        }
    ).id('kubejs:stratum_space_ripper');


    // 油藏空间撕裂器
    // 顶部中央使用 IP 震波探测器；底部中央仍消耗末影合金镐。
    event.shaped(
        'kubejs:oil_reservoir_ripper',
        [
            'TST',
            'TET',
            'APA'
        ],
        {
            T: 'mekanism:teleportation_core',
            S: 'immersivepetroleum:seismic_survey',
            A: 'mekanism:pellet_antimatter',
            E: 'kubejs:supreme_domination_certificate',
            P: 'majruszsdifficulty:enderium_pickaxe'
        }
    ).id('kubejs:oil_reservoir_ripper');

    // 损坏的油藏空间撕裂器：标准锻造台修复
    // 模板：终局凭证；基础：损坏的油藏撕裂器；追加材料：传送核心。
    // 沿用本整合包现有可用的 KubeJS event.smithing(...) 写法；输出恢复为满耐久。
    event.smithing(
        Item.of('kubejs:oil_reservoir_ripper', '{Damage:0}'),
        'kubejs:endgame_token',
        'kubejs:damaged_oil_reservoir_ripper',
        'mekanism:teleportation_core'
    ).id('kubejs:repair_oil_reservoir_ripper');
});

// ==========================================
// 女仆抗菌甜食餐：通用原料标签
// ==========================================
ServerEvents.tags('item', event => {
    // 四种高品质甜食：完整版 Create 核心配方与工业路线可用。
    event.add('kubejs:antibacterial_cake_bases', [
        'alexscaves:sundae',
        'createaddition:chocolate_cake',
        'minecraft:cake',
        'createaddition:honey_cake'
    ]);

    // 劣化版 IE 路线额外允许烤制蛋糕胚作为主材料。
    event.add('kubejs:industrial_antibacterial_cake_bases', [
        'alexscaves:sundae',
        'createaddition:chocolate_cake',
        'minecraft:cake',
        'createaddition:honey_cake',
        'createaddition:cake_base_baked'
    ]);

    // 终局令牌替代配方中的“随机明胶”槽：每一格可独立使用任意一种颜色。
    event.add('kubejs:antibacterial_gelatins', [
        'alexscaves:gelatin_red',
        'alexscaves:gelatin_green',
        'alexscaves:gelatin_yellow',
        'alexscaves:gelatin_blue',
        'alexscaves:gelatin_pink'
    ]);
});

ServerEvents.tags('fluid', event => {
    // 明确补齐石脑油 Forge 流体标签，当前实际流体为 Immersive Petroleum 的 naphtha。
    event.add('forge:naphtha', 'immersivepetroleum:naphtha');
});

// ==========================================
// 女仆抗菌甜食餐配方
// ==========================================
ServerEvents.recipes(event => {
    // ==========================================
    // 五色明胶：Create 加热搅拌替代路线
    //
    // 每份：50 mB 石脑油 + 3 糖 + 1 个对应颜色原版染料
    // -> 1 个对应颜色的 Alex's Caves 明胶
    // ==========================================
    const UDSD_GELATIN_MIXING_RECIPES = [
        ['red',    'minecraft:red_dye',    'alexscaves:gelatin_red'],
        ['green',  'minecraft:green_dye',  'alexscaves:gelatin_green'],
        ['yellow', 'minecraft:yellow_dye', 'alexscaves:gelatin_yellow'],
        ['blue',   'minecraft:blue_dye',   'alexscaves:gelatin_blue'],
        ['pink',   'minecraft:pink_dye',   'alexscaves:gelatin_pink']
    ];

    UDSD_GELATIN_MIXING_RECIPES.forEach(recipe => {
        event.recipes.create.mixing(
            recipe[2],
            [
                '3x minecraft:sugar',
                recipe[1],
                Fluid.of('immersivepetroleum:naphtha', 50)
            ]
        )
        .heated()
        .id(`kubejs:create/mixing/gelatin_${recipe[0]}_from_naphtha`);

        // IE 电弧炉快速路线：
        // 1 石蜡 + 3 糖 + 1 对应染料 -> 1 对应颜色明胶
        // 40 tick（2 秒）快速加工，但总耗能 512,000 FE。
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: recipe[2] }
            ],
            input: {
                item: 'immersivepetroleum:paraffin_wax'
            },
            additives: [
                {
                    base_ingredient: { item: 'minecraft:sugar' },
                    count: 3
                },
                {
                    base_ingredient: { item: recipe[1] },
                    count: 1
                }
            ],
            time: 20,
            energy: 256000
        }).id(`kubejs:ie/arc_furnace/gelatin_${recipe[0]}_from_paraffin_wax`);
    });

    /*
     * 完整版 Create 高级食品路线：9×9 动力合成。
     * 原 7×7 食品核心完全保留，外围完整增加一圈 32 个蓝冰。
     * 内部仍为：五色明胶各3、四类甜点各1、南瓜派4、薄煎饼12、
     * 五种高级食品各1、巧克力条9。
     */
    event.recipes.create.mechanical_crafting(
        'kubejs:antibacterial_antidepressant_sweet_feast',
        [
            'IIIIIIIII',
            'IXRGYBPXI',
            'IXPBRGYXI',
            'IXYGPBRXI',
            'INSUNUCNI',
            'INKUNUHNI',
            'INAXEXONI',
            'INLNXNQNI',
            'IIIIIIIII'
        ],
        {
            I: 'minecraft:blue_ice',

            R: 'alexscaves:gelatin_red',
            G: 'alexscaves:gelatin_green',
            Y: 'alexscaves:gelatin_yellow',
            B: 'alexscaves:gelatin_blue',
            P: 'alexscaves:gelatin_pink',

            S: 'alexscaves:sundae',
            C: 'createaddition:chocolate_cake',
            K: 'minecraft:cake',
            H: 'createaddition:honey_cake',

            U: 'minecraft:pumpkin_pie',
            N: 'supplementaries:pancake',

            A: 'alexscaves:serene_salad',
            O: 'alexscaves:primordial_soup',
            L: 'alexscaves:caramel_apple',
            E: 'minecraft:enchanted_golden_apple',
            Q: 'create:honeyed_apple',

            X: 'create:bar_of_chocolate'
        }
    ).id('kubejs:mechanical/antibacterial_antidepressant_sweet_feast');

    /*
     * 完整版 Create 终局替代路线：同样保持 9×9 蓝冰外壳与原来 9 个巧克力位置。
     * 原核心的其余 40 格改为：1 个终局令牌 + 39 个任意五色明胶。
     * “随机明胶”使用标签实现，因此每个 G 槽可独立接受任意颜色。
     */
    event.recipes.create.mechanical_crafting(
        'kubejs:antibacterial_antidepressant_sweet_feast',
        [
            'IIIIIIIII',
            'IGGGGGGGI',
            'IGGGXGGGI',
            'IGGXXXGGI',
            'IGGXEXGGI',
            'IGGXXXGGI',
            'IGGGGGGGI',
            'IGGGGGGGI',
            'IIIIIIIII'
        ],
        {
            I: 'minecraft:blue_ice',
            G: '#kubejs:antibacterial_gelatins',
            E: 'kubejs:endgame_token',
            X: 'create:bar_of_chocolate'
        }
    ).id('kubejs:mechanical/antibacterial_antidepressant_sweet_feast_endgame_substitute');

    /*
     * 完整版 IE 电弧炉路线：终局令牌取代复杂食品核心。
     * 主输入：1 个 endgame_token。
     * 添加剂：4×64 巧克力条，总计 256。
     * 保留极长加工时间：12000 tick（10分钟），总耗能 12,288,000 FE。
     */
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'kubejs:antibacterial_antidepressant_sweet_feast' }
        ],
        input: {
            item: 'kubejs:endgame_token'
        },
        additives: [
            { base_ingredient: { item: 'create:bar_of_chocolate' }, count: 64 },
            { base_ingredient: { item: 'create:bar_of_chocolate' }, count: 64 },
            { base_ingredient: { item: 'create:bar_of_chocolate' }, count: 64 },
            { base_ingredient: { item: 'create:bar_of_chocolate' }, count: 64 }
        ],
        time: 12000,
        energy: 12288000
    }).id('kubejs:ie/arc_furnace/antibacterial_antidepressant_sweet_feast');

    /*
     * 劣化版工业搅拌：需要加热。
     * 64 份甜味工业原料（铅粉/糖可任意比例混用）+ 64 蓝冰
     * + 1000 mB 营养糊剂 + 1000 mB 石脑油
     * + 任意 1 个四类蛋糕/圣代 + 48 肥料 + 64 纸板
     * -> 2 个固定 + 50% 额外 1 个工业抗菌甜食餐
     * -> 固定副产 4 个 toxic_paste
     */
    event.recipes.create.mixing(
        [
            '2x kubejs:industrial_antibacterial_sweet_meal',
            Item.of('kubejs:industrial_antibacterial_sweet_meal').withChance(0.5),
            '4x alexscaves:toxic_paste'
        ],
        [
            '64x #kubejs:industrial_antibacterial_sweetener',
            '64x minecraft:blue_ice',
            '#kubejs:antibacterial_cake_bases',
            '48x immersiveengineering:fertilizer',
            '64x create:cardboard',
            Fluid.of('mekanism:nutritional_paste', 1000),
            Fluid.of('immersivepetroleum:naphtha', 1000)
        ]
    ).heated().id('kubejs:create/mixing/industrial_antibacterial_sweet_meal');

    /*
     * 劣化版 IE 电弧炉替代路线：
     * 主输入可为四种蛋糕/圣代中的任意一个，或 createaddition:cake_base_baked。
     * 四组添加剂各 32：蓝冰、纸板、肥料、甜味工业原料（铅粉/糖二选一等价替换）。
     * 相比完整版更短，但仍保持明显的工业加工时间与耗电。
     */
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'kubejs:industrial_antibacterial_sweet_meal' }
        ],
        input: {
            tag: 'kubejs:industrial_antibacterial_cake_bases'
        },
        additives: [
            { base_ingredient: { item: 'minecraft:blue_ice' }, count: 32 },
            { base_ingredient: { item: 'create:cardboard' }, count: 32 },
            { base_ingredient: { item: 'immersiveengineering:fertilizer' }, count: 32 },
            { base_ingredient: { tag: 'kubejs:industrial_antibacterial_sweetener' }, count: 32 }
        ],
        time: 6000,
        energy: 6144000
    }).id('kubejs:ie/arc_furnace/industrial_antibacterial_sweet_meal');


    // ==========================================
    // 待办 26：污染视觉防护目镜
    //
    // 基础版提供三条等价工业路线：
    // 1. Create 序列装配
    // 2. Create 动力合成
    // 3. IE 电弧炉
    //
    // 三条路线统一成本：
    // 合法面罩 ×1（仅下列四种）
    //   - alexscaves:hazmat_mask
    //   - createbigcannons:gas_mask
    //   - mekanism:hazmat_mask
    //   - spore:gas_mask
    // 高等级防护玻璃 ×2（Mek 反应堆玻璃 / Alex's Caves 深海玻璃二选一，可混用）
    // 铝棒 ×2
    // IE 工程塑胶板 ×2
    //
    // 升级版不再使用工业机器：
    // 污染防护目镜 + 终局令牌 -> 联合基地污染防护目镜
    // ==========================================

    const pollutionFilterIncomplete = 'kubejs:incomplete_pollution_visual_filter';
    const pollutionFilterGlass = '#kubejs:pollution_visual_filter_glass';

    // 不使用通用面罩 tag：三条路线逐一生成四个配方，确保不存在其它呼吸器旁路。
    const pollutionFilterMasks = [
        {
            id: 'alexscaves_hazmat_mask',
            createInput: 'alexscaves:hazmat_mask',
            ieInput: { item: 'alexscaves:hazmat_mask' }
        },
        {
            id: 'createbigcannons_gas_mask',
            createInput: 'createbigcannons:gas_mask',
            ieInput: { item: 'createbigcannons:gas_mask' }
        },
        {
            id: 'mekanism_hazmat_mask',
            createInput: 'mekanism:hazmat_mask',
            ieInput: { item: 'mekanism:hazmat_mask' }
        },
        {
            id: 'spore_gas_mask',
            createInput: 'spore:gas_mask',
            ieInput: { item: 'spore:gas_mask' }
        }
    ];

    pollutionFilterMasks.forEach(mask => {
        // --------------------------------------
        // 路线 A：Create 序列装配
        // --------------------------------------
        event.recipes.create.sequenced_assembly(
            'kubejs:pollution_visual_filter',
            mask.createInput,
            [
                event.recipes.create.pressing(pollutionFilterIncomplete, pollutionFilterIncomplete),
                event.recipes.create.deploying(pollutionFilterIncomplete, [pollutionFilterIncomplete, pollutionFilterGlass]),
                event.recipes.create.deploying(pollutionFilterIncomplete, [pollutionFilterIncomplete, pollutionFilterGlass]),
                event.recipes.create.deploying(pollutionFilterIncomplete, [pollutionFilterIncomplete, '#forge:rods/aluminum']),
                event.recipes.create.deploying(pollutionFilterIncomplete, [pollutionFilterIncomplete, '#forge:rods/aluminum']),
                event.recipes.create.deploying(pollutionFilterIncomplete, [pollutionFilterIncomplete, 'immersiveengineering:plate_duroplast']),
                event.recipes.create.deploying(pollutionFilterIncomplete, [pollutionFilterIncomplete, 'immersiveengineering:plate_duroplast'])
            ]
        )
        .transitionalItem(pollutionFilterIncomplete)
        .loops(1)
        .id(`kubejs:create/sequenced_assembly/pollution_visual_filter/${mask.id}`);

        // --------------------------------------
        // 路线 B：Create 动力合成
        // G = 反应堆玻璃 / 深海玻璃
        // P = IE 工程塑胶板
        // A = 铝棒
        // M = 当前合法面罩
        // --------------------------------------
        event.recipes.create.mechanical_crafting(
            'kubejs:pollution_visual_filter',
            [
                'GPG',
                'AMA',
                ' P '
            ],
            {
                G: pollutionFilterGlass,
                P: 'immersiveengineering:plate_duroplast',
                A: '#forge:rods/aluminum',
                M: mask.createInput
            }
        ).id(`kubejs:create/mechanical_crafting/pollution_visual_filter/${mask.id}`);

        // --------------------------------------
        // 路线 C：IE 电弧炉
        // 主输入为当前合法面罩；辅料与 Create 两条路线一致。
        // --------------------------------------
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'kubejs:pollution_visual_filter' }
            ],
            input: mask.ieInput,
            additives: [
                { base_ingredient: { tag: 'kubejs:arc_precision_cores' }, count: 1 },
                { base_ingredient: { tag: 'kubejs:pollution_visual_filter_glass' }, count: 2 },
                { base_ingredient: { tag: 'forge:rods/aluminum' }, count: 2 },
                { base_ingredient: { item: 'immersiveengineering:plate_duroplast' }, count: 2 },
            ],
            time: 240,
            energy: 614400
        }).id(`kubejs:ie/arc_furnace/pollution_visual_filter/${mask.id}`);
    });

    // ------------------------------------------
    // 联合基地升级版：工作台直接升级
    // 基础目镜 + 1 个终局令牌 -> 升级版
    // ------------------------------------------
    event.shapeless(
        'kubejs:advanced_pollution_visual_filter',
        [
            'kubejs:pollution_visual_filter',
            'kubejs:endgame_token'
        ]
    ).id('kubejs:crafting/advanced_pollution_visual_filter');


    // ==========================================
    // 污染过滤材料
    // ==========================================

    // 活性炭：以高温杂酚油活化木炭粉。
    // 4 木炭粉 + 25 mB IE 杂酚油，超级加热 -> 1 活性炭。
    event.recipes.create.mixing(
        'kubejs:activated_carbon',
        [
            '4x mekanism:dust_charcoal',
            Fluid.of('immersiveengineering:creosote', 25)
        ]
    ).superheated().id('kubejs:create/mixing/activated_carbon');

    // 活性炭硫酸路线：化学活化木炭。
    // 8 木炭 + 25 mB 硫酸，加热搅拌 -> 8 活性炭 + 25 mB 污水。
    // 使用 #forge:charcoal，避免普通煤被误当作木炭。
    event.recipes.create.mixing(
        [
            '8x kubejs:activated_carbon',
            Fluid.of('adpother:polluted_water_still', 25)
        ],
        [
            '8x #forge:charcoal',
            Fluid.of('mekanism:sulfuric_acid', 25)
        ]
    ).heated().id('kubejs:create/mixing/activated_carbon_sulfuric_acid');

    // 前期低效路线：Alex 酸液纯度较低，耗酸更多且活化效率很低。
    // 8 木炭 + 100 mB Alex 酸液 -> 1 活性炭 + 100 mB 污水。
    event.recipes.create.mixing(
        [
            'kubejs:activated_carbon',
            Fluid.of('adpother:polluted_water_still', 100)
        ],
        [
            '8x #forge:charcoal',
            Fluid.of('alexscaves:acid', 100)
        ]
    ).heated().id('kubejs:create/mixing/activated_carbon_alex_acid');

    // Mekanism 化学注入路线：8 木炭 + 250 单位硫酸 -> 4 活性炭。
    // 工厂升级可并行处理，工业优势来自吞吐量而非额外物料增产。
    event.recipes.mekanism.injecting(
        '4x kubejs:activated_carbon',
        '8x #forge:charcoal',
        { gas: 'mekanism:sulfuric_acid', amount: 250 }
    ).id('kubejs:mekanism/injecting/activated_carbon_sulfuric_acid_bulk');

    // IE 装瓶机浸酸：8 木炭 + 125 mB 硫酸 -> 8 活性炭；木炭按 1:1 转化。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        inputs: [
            {
                base_ingredient: { tag: 'forge:charcoal' },
                count: 8
            }
        ],
        results: [
            {
                base_ingredient: { item: 'kubejs:activated_carbon' },
                count: 8
            }
        ],
        fluid: {
            tag: 'forge:sulfuric_acid',
            amount: 125
        },
        energy: 6400
    }).id('kubejs:ie/bottling_machine/activated_carbon_sulfuric_acid_bulk');

    // 通用滤网：8 张工业大麻布 + 1 个粘液球 -> 4 张。
    event.shaped(
        '4x kubejs:universal_filter_mesh',
        [
            'HHH',
            'HSH',
            'HHH'
        ],
        {
            H: 'immersiveengineering:hemp_fabric',
            S: 'minecraft:slime_ball'
        }
    ).id('kubejs:crafting/universal_filter_mesh');

    // 低温生物质滤网：通用滤网 + 8 蓝冰。
    event.shaped(
        'kubejs:cryogenic_biomass_filter_mesh',
        [
            'BBB',
            'BFB',
            'BBB'
        ],
        {
            B: 'minecraft:blue_ice',
            F: 'kubejs:universal_filter_mesh'
        }
    ).id('kubejs:crafting/cryogenic_biomass_filter_mesh');

    // 粘性滤网：通用滤网 + 8 南洋杉树脂（Pewen Sap）。
    event.shaped(
        'kubejs:sticky_filter_mesh',
        [
            'RRR',
            'RFR',
            'RRR'
        ],
        {
            R: 'alexscaves:pewen_sap',
            F: 'kubejs:universal_filter_mesh'
        }
    ).id('kubejs:crafting/sticky_filter_mesh');

    // 磁性滤网：通用滤网 + 4 粗青钕 + 4 粗赤钕。
    event.shaped(
        'kubejs:magnetic_filter_mesh',
        [
            'ASA',
            'SFS',
            'ASA'
        ],
        {
            A: 'alexscaves:raw_azure_neodymium',
            S: 'alexscaves:raw_scarlet_neodymium',
            F: 'kubejs:universal_filter_mesh'
        }
    ).id('kubejs:crafting/magnetic_filter_mesh');

    // 碱性滤网：通用滤网 + 8 份石灰岩体系碱性材料。
    // 自定义 tag 同时接受 Alex's Caves / Create 石灰岩，并允许混用。
    event.shaped(
        'kubejs:alkaline_filter_mesh',
        [
            'LLL',
            'LFL',
            'LLL'
        ],
        {
            L: '#kubejs:alkaline_filter_materials',
            F: 'kubejs:universal_filter_mesh'
        }
    ).id('kubejs:crafting/alkaline_filter_mesh');

    // 分子筛滤网：通用滤网 + 4 石英粉 + 4 铝粉。
    // 对应现实中的多孔铝硅酸盐/沸石分子筛路线。
    event.shaped(
        'kubejs:molecular_sieve_filter_mesh',
        [
            'QAQ',
            'AFA',
            'QAQ'
        ],
        {
            Q: '#forge:dusts/quartz',
            A: '#forge:dusts/aluminum',
            F: 'kubejs:universal_filter_mesh'
        }
    ).id('kubejs:crafting/molecular_sieve_filter_mesh');

    // 毒化聚合物膜滤网：Alex's Caves Polymer Plate 与 Mek HDPE 交替铺膜。
    event.shaped(
        'kubejs:toxic_polymer_membrane_filter_mesh',
        [
            'PHP',
            'HFH',
            'PHP'
        ],
        {
            P: 'alexscaves:polymer_plate',
            H: 'mekanism:hdpe_sheet',
            F: 'kubejs:universal_filter_mesh'
        }
    ).id('kubejs:crafting/toxic_polymer_membrane_filter_mesh');

    // 生物海绵滤网：通用滤网 + 8 个渊海 Ping-Pong Sponge。
    event.shaped(
        'kubejs:biological_sponge_filter_mesh',
        [
            'SSS',
            'SFS',
            'SSS'
        ],
        {
            S: 'alexscaves:ping_pong_sponge',
            F: 'kubejs:universal_filter_mesh'
        }
    ).id('kubejs:crafting/biological_sponge_filter_mesh');


    // ==========================================
    // 静电滤床（待办 27：ABA 无限净化基床）
    // ==========================================

    event.shaped(
        'kubejs:electrostatic_filter_bed_scarlet',
        [
            'OOO',
            'OGO',
            'OOO'
        ],
        {
            O: 'mekanism:ingot_osmium',
            G: 'alexscaves:energized_galena_scarlet'
        }
    ).id('kubejs:crafting/electrostatic_filter_bed_scarlet');

    event.shaped(
        'kubejs:electrostatic_filter_bed_azure',
        [
            'OOO',
            'OGO',
            'OOO'
        ],
        {
            O: 'mekanism:ingot_osmium',
            G: 'alexscaves:energized_galena_azure'
        }
    ).id('kubejs:crafting/electrostatic_filter_bed_azure');

    // 抗腐蚀静电滤床：5x5 动力合成。
    // 四角金块 + 外圈 12 个膜材（幻翼膜/类器官膜可混用）+ 中心 3x3 九个同色静电滤床 -> 9 个抗腐蚀版本。
    event.recipes.create.mechanical_crafting(
        '9x kubejs:corrosion_resistant_electrostatic_filter_bed_scarlet',
        [
            'GPPPG',
            'PFFFP',
            'PFFFP',
            'PFFFP',
            'GPPPG'
        ],
        {
            G: 'minecraft:gold_block',
            P: '#kubejs:corrosion_filter_membranes',
            F: 'kubejs:electrostatic_filter_bed_scarlet'
        }
    ).id('kubejs:create/mechanical_crafting/corrosion_resistant_electrostatic_filter_bed_scarlet');

    event.recipes.create.mechanical_crafting(
        '9x kubejs:corrosion_resistant_electrostatic_filter_bed_azure',
        [
            'GPPPG',
            'PFFFP',
            'PFFFP',
            'PFFFP',
            'GPPPG'
        ],
        {
            G: 'minecraft:gold_block',
            P: '#kubejs:corrosion_filter_membranes',
            F: 'kubejs:electrostatic_filter_bed_azure'
        }
    ).id('kubejs:create/mechanical_crafting/corrosion_resistant_electrostatic_filter_bed_azure');

    // 替代路线：不使用膜材，以更多黄金和耐腐蚀聚合物换取单块升级。
    // 4 金块 + 4 Polymer Plate + 1 个同色基础静电滤床 -> 1 个抗腐蚀静电滤床。
    event.recipes.create.mechanical_crafting(
        'kubejs:corrosion_resistant_electrostatic_filter_bed_scarlet',
        [
            'GPG',
            'PFP',
            'GPG'
        ],
        {
            G: 'minecraft:gold_block',
            P: 'alexscaves:polymer_plate',
            F: 'kubejs:electrostatic_filter_bed_scarlet'
        }
    ).id('kubejs:create/mechanical_crafting/corrosion_resistant_electrostatic_filter_bed_scarlet_polymer');

    event.recipes.create.mechanical_crafting(
        'kubejs:corrosion_resistant_electrostatic_filter_bed_azure',
        [
            'GPG',
            'PFP',
            'GPG'
        ],
        {
            G: 'minecraft:gold_block',
            P: 'alexscaves:polymer_plate',
            F: 'kubejs:electrostatic_filter_bed_azure'
        }
    ).id('kubejs:create/mechanical_crafting/corrosion_resistant_electrostatic_filter_bed_azure_polymer');

});




