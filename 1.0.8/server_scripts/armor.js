// 文件名: server_scripts/ctd_armor_recipes.js

ServerEvents.recipes(event => {
    // ==========================================
    // Create Tank Defenses (CTD) 装甲板配方修改
    // ==========================================

    // 1. 移除原版昂贵的钢装甲块配方
    // (使用截图中的配方 ID 进行精准移除)
    event.remove({ id: 'create_tank_defenses:steel_armor_block_craft' });
    // 为了保险起见，把根据 output 产物的也移除一下
    event.remove({ output: 'create_tank_defenses:steel_armor_block' });

    // 2. 添加全新的钢装甲块配方 (一次产出 16 个)
    event.shaped('16x create_tank_defenses:steel_armor_block', [
        'III',
        'ICI',
        'III'
    ], {
        I: '#forge:ingots/steel',                   // 钢锭标签，兼容通用机械和火炮的钢
        C: 'create_tank_defenses:steel_casing'      // CTD 钢外壳
    }).id('kubejs:shaped/steel_armor_block_x16');

    // --------------------------------------------------------
    // 【模板】如果你还有其他材质的装甲块（比如铁、铜等），可以直接复制下面这段自行修改：
    // --------------------------------------------------------
    /*
    let ironArmor = 'create_tank_defenses:iron_armor_block';
    event.remove({ output: ironArmor });
    event.shaped(`16x ${ironArmor}`, [
        'III',
        'ICI',
        'III'
    ], {
        I: '#forge:ingots/iron',
        C: 'create:andesite_casing' // 请在游戏里按 R 确认它中间用的外壳是什么 ID
    }).id('kubejs:shaped/iron_armor_block_x16');
    */
   // ==========================================
    // 3. 钢制爆炸反应装甲块 (一次产出 16 个)
    // ==========================================

    // 移除原版爆反装甲配方
    event.remove({ id: 'create_tank_defenses:steel_explosive_reactive_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:steel_explosive_reactive_armor_block' });

    // 添加 1出16 新配方
    event.shaped('16x create_tank_defenses:steel_explosive_reactive_armor_block', [
        'III',
        'TCT',
        'III'
    ], {
        I: '#forge:ingots/steel',                          // 上下排：钢锭
        T: 'create_tank_defenses:trinitrotoluene',         // 左右侧：三硝基甲苯
        C: 'create_tank_defenses:steel_casing'             // 中心：钢外壳
    }).id('kubejs:shaped/steel_explosive_reactive_armor_block_x16');
    // ==========================================
    // 4. 钢制复合反应装甲块 (一次产出 16 个)
    // ==========================================

    // 移除原版复合爆反装甲配方
    event.remove({ id: 'create_tank_defenses:steel_composite_reactive_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:steel_composite_reactive_armor_block' });

    // 添加 1出16 新配方
    event.shaped('16x create_tank_defenses:steel_composite_reactive_armor_block', [
        'III',
        'CQR', // 左:碳板(C), 中:石英板(Q), 右:陶瓷板(R)
        'ISI'  // 左:钢锭(I), 中:钢外壳(S), 右:钢锭(I)
    ], {
        I: '#forge:ingots/steel',                          // 钢锭
        C: 'create_tank_defenses:carbon_plate',            // 碳板
        Q: 'create_tank_defenses:quartz_plate',            // 石英板
        R: 'create_tank_defenses:ceramic_plate',           // 陶瓷板
        S: 'create_tank_defenses:steel_casing'             // 钢外壳
    }).id('kubejs:shaped/steel_composite_reactive_armor_block_x16');
    // ==========================================
    // 5. 钢制格栅装甲 (一次产出 48 个)
    // ==========================================

    // 移除原版格栅装甲配方
    event.remove({ id: 'create_tank_defenses:steel_cage_armor_craft' });
    event.remove({ output: 'create_tank_defenses:steel_cage_armor' });

    // 添加 6锭出48 新配方
    event.shaped('48x create_tank_defenses:steel_cage_armor', [
        'III',
        'III'
    ], {
        I: '#forge:ingots/steel'  // 两排钢锭
    }).id('kubejs:shaped/steel_cage_armor_x48');
    // ==========================================
    // 6. 钢制强化格栅装甲 (一次产出 32 个)
    // ==========================================

    // 移除原版强化格栅装甲配方
    // (注意这个原版配方ID稍微有点不一样，前缀是reinforced_steel)
    event.remove({ id: 'create_tank_defenses:reinforced_steel_cage_armor_craft' });
    event.remove({ output: 'create_tank_defenses:steel_reinforced_cage_armor' });

    // 添加 4钢锭+2钢块 出 32 个的新配方
    event.shaped('32x create_tank_defenses:steel_reinforced_cage_armor', [
        'IBI',
        'IBI'
    ], {
        I: '#forge:ingots/steel',                 // 左右两侧：钢锭
        B: '#forge:storage_blocks/steel'          // 中间一列：钢块 (使用标签兼容所有模组的钢块)
    }).id('kubejs:shaped/steel_reinforced_cage_armor_x32');
    // ==========================================
    // 7. 钢制强化装甲块 (Reinforced - 加固型) (一次产出 12 个)
    // ==========================================

    // 移除原版配方
    event.remove({ id: 'create_tank_defenses:steel_reinforced_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:steel_reinforced_armor_block' });

    // 添加新配方：四角钢块，十字钢锭，中心钢外壳
    event.shaped('12x create_tank_defenses:steel_reinforced_armor_block', [
        'BIB',
        'ICI',
        'BIB'
    ], {
        B: '#forge:storage_blocks/steel',         // 四角：钢块
        I: '#forge:ingots/steel',                 // 十字边缘：钢锭
        C: 'create_tank_defenses:steel_casing'    // 中心：钢外壳
    }).id('kubejs:shaped/steel_reinforced_armor_block_x32');


    // ==========================================
    // 8. 钢制强化装甲块 (Fortified - 要塞型) (一次产出 12 个)
    // ==========================================

    // 移除原版配方 (注意这个原版配方ID是 fortified_armor_craft)
    event.remove({ id: 'create_tank_defenses:steel_fortified_armor_craft' });
    event.remove({ output: 'create_tank_defenses:steel_fortified_armor_block' });

    // 添加新配方：一圈8个钢块包围1个钢外壳
    event.shaped('12x create_tank_defenses:steel_fortified_armor_block', [
        'BBB',
        'BCB',
        'BBB'
    ], {
        B: '#forge:storage_blocks/steel',         // 外围一圈：钢块
        C: 'create_tank_defenses:steel_casing'    // 中心：钢外壳
    }).id('kubejs:shaped/steel_fortified_armor_block_x32');
// ==========================================
    // 9. 钢制电磁反应装甲块 (一次产出 16 个)
    // ==========================================

    // 移除原版配方 (防一手作者乱加/少加 _block 后缀，把两个可能的名字都删了)
    event.remove({ id: 'create_tank_defenses:steel_electromagnetic_reactive_armor_craft' });
    event.remove({ id: 'create_tank_defenses:steel_electromagnetic_reactive_armor_block_craft' });
    // 移除原版产出
    event.remove({ output: 'create_tank_defenses:steel_electromagnetic_reactive_armor_block' });

    // 添加 1出16 新配方 (使用正确的全名 ID)
    event.shaped('16x create_tank_defenses:steel_electromagnetic_reactive_armor_block', [
        'III',
        'PCP', // 左：导电极，中：电容机制，右：导电极
        'ISI'  // 左：钢锭，中：钢外壳，右：钢锭
    ], {
        I: '#forge:ingots/steel',                              
        P: 'create_tank_defenses:electrical_conductive_plate', 
        C: 'create_tank_defenses:capacitor_mechanism',         
        S: 'create_tank_defenses:steel_casing'                 
    }).id('kubejs:shaped/steel_electromagnetic_reactive_armor_block_x16');


    // ==========================================
    // 10. 钢制加压反应装甲块 (一次产出 16 个)
    // ==========================================

    // 移除原版加压反应装甲配方
    event.remove({ id: 'create_tank_defenses:steel_pressurized_reactive_armor_craft' });
    event.remove({ output: 'create_tank_defenses:steel_pressurized_reactive_armor_block' });

    // 添加 1出16 新配方
    event.shaped('16x create_tank_defenses:steel_pressurized_reactive_armor_block', [
        'III',
        'TBT', // 左：导热板，中：沸腾机制，右：导热板
        'ISI'  // 左：钢锭，中：钢外壳，右：钢锭
    ], {
        I: '#forge:ingots/steel',                              // 钢锭
        T: 'create_tank_defenses:thermal_conductive_plate',    // 导热板
        B: 'create_tank_defenses:boiling_mechanism',           // 沸腾机制
        S: 'create_tank_defenses:steel_casing'                 // 钢外壳
    }).id('kubejs:shaped/steel_pressurized_reactive_armor_block_x16');
    // ==========================================
    // 11. 苔藓防弹玻璃 (一次产出 32 个)
    // ==========================================

    // 移除原版配方
    event.remove({ id: 'create_tank_defenses:bulletproof_glass_craft' });
    event.remove({ output: 'create_tank_defenses:moss_bulletproof_glass' });

    // 添加 1出32 新配方：上下塑料钛锭，左右玻璃，中间塑料钛外壳
    event.shaped('32x create_tank_defenses:moss_bulletproof_glass', [
        ' I ',
        'GCG',
        ' I '
    ], {
        I: '#forge:ingots/plastanium',               // 塑料钛锭
        G: '#forge:glass',                           // 玻璃
        C: 'create_tank_defenses:plastanium_casing'  // 塑料钛外壳
    }).id('kubejs:shaped/moss_bulletproof_glass_x32');


    // ==========================================
    // 12. 苔藓链甲块 (一次产出 24 个)
    // ==========================================

    // 移除原版配方
    event.remove({ id: 'create_tank_defenses:chain_armor_craft' });
    event.remove({ output: 'create_tank_defenses:moss_chain_armor_block' });

    // 添加 1出24 新配方：四角塑料钛锭，十字锁链，中间塑料钛外壳
    event.shaped('24x create_tank_defenses:moss_chain_armor_block', [
        'IHI',
        'HCH',
        'IHI'
    ], {
        I: '#forge:ingots/plastanium',               // 塑料钛锭
        H: 'minecraft:chain',                        // 锁链
        C: 'create_tank_defenses:plastanium_casing'  // 塑料钛外壳
    }).id('kubejs:shaped/moss_chain_armor_block_x24');
    // ==========================================
    // 13. 苔藓灭火系统块 (一次产出 8 个)
    // ==========================================

    // 移除原版配方 (彻头彻尾的单 p: supression)
    event.remove({ id: 'create_tank_defenses:fire_supression_system_craft' });
    event.remove({ output: 'create_tank_defenses:moss_fire_supression_system_block' });

    // 添加新配方：四角留空，上下塑料钛锭，左右铁桶，中心外壳，一次出8个
    event.shaped('8x create_tank_defenses:moss_fire_supression_system_block', [
        ' I ',
        'BCB',
        ' I '
    ], {
        I: '#forge:ingots/plastanium',               
        B: 'minecraft:bucket',                       
        C: 'create_tank_defenses:plastanium_casing'  
    }).id('kubejs:shaped/moss_fire_supression_system_block_x8');
    // ==========================================
    // 14. 钢制防爆玻璃 (一次产出 16 个)
    // ==========================================

    // 移除原版配方
    event.remove({ id: 'create_tank_defenses:steel_blast_glass_craft' });
    event.remove({ output: 'create_tank_defenses:steel_blast_glass' });

    // 添加新配方：十字钢锭，中心玻璃，一次出16个
    event.shaped('16x create_tank_defenses:steel_blast_glass', [
        ' I ',
        'IGI',
        ' I '
    ], {
        I: '#forge:ingots/steel',                 // 钢锭
        G: '#forge:glass'                         // 普通玻璃 (兼容所有玻璃)
    }).id('kubejs:shaped/steel_blast_glass_x16');


    // ==========================================
    // 15. 钢制强化防爆玻璃 (一次产出 12 个)
    // ==========================================

    // 移除原版配方
    event.remove({ id: 'create_tank_defenses:steel_reinforced_blast_glass_craft' });
    event.remove({ output: 'create_tank_defenses:steel_reinforced_blast_glass' });

    // 添加新配方：十字钢块，中心普通玻璃，一次出12个
    // (注：严格按照你的要求，中心使用了普通玻璃。如果你后续想改回用“基础防爆玻璃”作为垫材，只需把 G 的标签换成 'create_tank_defenses:steel_blast_glass' 即可)
    event.shaped('12x create_tank_defenses:steel_reinforced_blast_glass', [
        ' B ',
        'BGB',
        ' B '
    ], {
        B: '#forge:storage_blocks/steel',         // 钢块
        G: '#forge:glass'                         // 普通玻璃
    }).id('kubejs:shaped/steel_reinforced_blast_glass_x12');
    // ==========================================
    // 钛系终极防线 (Alpha Titanium Series) 
    // ==========================================
    
    // 定义钛系核心材料变量，方便后续统一修改
    const T_INGOT = '#forge:ingots/alpha_titanium';
    const T_BLOCK = 'create_tank_defenses:alpha_titanium_block';
    const T_CASING = 'create_tank_defenses:alpha_titanium_casing';

    // 16. 钛装甲块 (一次产出 16 个)
    event.remove({ id: 'create_tank_defenses:titanium_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_armor_block' });
    event.shaped('16x create_tank_defenses:titanium_armor_block', [
        'III',
        'ICI',
        'III'
    ], {
        I: T_INGOT,
        C: T_CASING
    }).id('kubejs:shaped/titanium_armor_block_x16');


    // 17. 钛制强化装甲块 (Reinforced - 一次产出 12 个)
    event.remove({ id: 'create_tank_defenses:titanium_reinforced_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_reinforced_armor_block' });
    event.shaped('12x create_tank_defenses:titanium_reinforced_armor_block', [
        'BIB',
        'ICI',
        'BIB'
    ], {
        B: T_BLOCK,
        I: T_INGOT,
        C: T_CASING
    }).id('kubejs:shaped/titanium_reinforced_armor_block_x12');


    // 18. 钛强化装甲块 (Fortified / 要塞型 - 一次产出 12 个)
    event.remove({ id: 'create_tank_defenses:titanium_fortified_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_fortified_armor_block' });
    event.shaped('12x create_tank_defenses:titanium_fortified_armor_block', [
        'BBB',
        'BCB',
        'BBB'
    ], {
        B: T_BLOCK,
        C: T_CASING
    }).id('kubejs:shaped/titanium_fortified_armor_block_x12');


    // 19. 钛制爆炸反应装甲块 (一次产出 16 个)
    event.remove({ id: 'create_tank_defenses:titanium_explosive_reactive_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_explosive_reactive_armor_block' });
    event.shaped('16x create_tank_defenses:titanium_explosive_reactive_armor_block', [
        'III',
        'TCT',
        'III'
    ], {
        I: T_INGOT,
        T: 'create_tank_defenses:trinitrotoluene',
        C: T_CASING
    }).id('kubejs:shaped/titanium_explosive_reactive_armor_block_x16');


    // 20. 钛制复合反应装甲块 (一次产出 16 个)
    event.remove({ id: 'create_tank_defenses:titanium_composite_reactive_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_composite_reactive_armor_block' });
    event.shaped('16x create_tank_defenses:titanium_composite_reactive_armor_block', [
        'III',
        'CQR',
        'ISI'
    ], {
        I: T_INGOT,
        C: 'create_tank_defenses:carbon_plate',
        Q: 'create_tank_defenses:quartz_plate',
        R: 'create_tank_defenses:ceramic_plate',
        S: T_CASING
    }).id('kubejs:shaped/titanium_composite_reactive_armor_block_x16');


    // 21. 钛制电磁反应装甲块 (一次产出 16 个)
    // ⚠️ 极其离谱：配方ID拼写是 electromagnetic，但生成的方块ID少了个c变成了 eletromagnetic！
    event.remove({ id: 'create_tank_defenses:titanium_electromagnetic_reactive_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_eletromagnetic_reactive_armor_block' });
    event.shaped('16x create_tank_defenses:titanium_eletromagnetic_reactive_armor_block', [
        'III',
        'PMP',
        'ISI'
    ], {
        I: T_INGOT,
        P: 'create_tank_defenses:electrical_conductive_plate',
        M: 'create_tank_defenses:capacitor_mechanism',
        S: T_CASING
    }).id('kubejs:shaped/titanium_eletromagnetic_reactive_armor_block_x16');


    // 22. 钛制加压反应装甲块 (一次产出 16 个)
    event.remove({ id: 'create_tank_defenses:titanium_pressurized_reactive_armor_block_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_pressurized_reactive_armor_block' });
    event.shaped('16x create_tank_defenses:titanium_pressurized_reactive_armor_block', [
        'III',
        'HBH',
        'ISI'
    ], {
        I: T_INGOT,
        H: 'create_tank_defenses:thermal_conductive_plate',
        B: 'create_tank_defenses:boiling_mechanism',
        S: T_CASING
    }).id('kubejs:shaped/titanium_pressurized_reactive_armor_block_x16');


    // 23. 钛制格栅装甲 (一次产出 48 个)
    event.remove({ id: 'create_tank_defenses:titanium_cage_armor_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_cage_armor' });
    event.shaped('48x create_tank_defenses:titanium_cage_armor', [
        'III',
        'III'
    ], {
        I: T_INGOT
    }).id('kubejs:shaped/titanium_cage_armor_x48');


    // 24. 钛制强化格栅装甲 (一次产出 32 个)
    event.remove({ id: 'create_tank_defenses:titanium_reinforced_cage_armor_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_reinforced_cage_armor' });
    event.shaped('32x create_tank_defenses:titanium_reinforced_cage_armor', [
        'IBI',
        'IBI'
    ], {
        I: T_INGOT,
        B: T_BLOCK
    }).id('kubejs:shaped/titanium_reinforced_cage_armor_x32');


    // 25. 钛制防爆玻璃 (一次产出 16 个)
    event.remove({ id: 'create_tank_defenses:titanium_blast_glass_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_blast_glass' });
    event.shaped('16x create_tank_defenses:titanium_blast_glass', [
        ' I ',
        'IGI',
        ' I '
    ], {
        I: T_INGOT,
        G: '#forge:glass'
    }).id('kubejs:shaped/titanium_blast_glass_x16');


    // 26. 钛制强化防爆玻璃 (一次产出 12 个)
    event.remove({ id: 'create_tank_defenses:titanium_reinforced_blast_glass_craft' });
    event.remove({ output: 'create_tank_defenses:titanium_reinforced_blast_glass' });
    event.shaped('12x create_tank_defenses:titanium_reinforced_blast_glass', [
        ' B ',
        'BGB',
        ' B '
    ], {
        B: T_BLOCK,
        G: '#forge:glass'
    }).id('kubejs:shaped/titanium_reinforced_blast_glass_x12');
});