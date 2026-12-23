// 注意：这个脚本必须放在 kubejs/startup_scripts 文件夹内！
// 只能在游戏启动时修改方块属性，修改后必须重启游戏生效。
BlockEvents.modification(event => {
    // ==========================================
    // 1. 重型防御：抗性 12.0
    // 效果：完全免疫普通苦力怕(Power 3)，会被TNT(Power 4)及大炮摧毁
    // ==========================================
    const heavyDefense = [
        'create_tank_defenses:sandbag',         // 机械动力：坦克防御 - 沙袋
        'create_tank_defenses:red_sandbag',     // 机械动力：坦克防御 - 红色沙袋
        'alexscaves:hazmat_block',              // 警戒方块
        'alexscaves:hazmat_warning_block',      // 警告标志警戒方块
        'alexscaves:hazmat_skull_block',        // 骷髅头警戒方块
        'alexscaves:metal_rebar',
        'create:industrial_iron_block',
        'create:industrial_iron_window',
        'create:industrial_iron_window_pane',
        'mekanism:block_refined_glowstone',
        'alexscaves:cinder_block',              // 水泥砖块
        'alexscaves:cinder_brick',               // 水泥砖
        'spore:frozen_reinforced_door'
    ];

    heavyDefense.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 12.0;
        });
    });

    const door = [
        'spore:reinforced_door'
    ];

    door.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 25.0;
        });
    });
    
    // ==========================================
    // 2. 轻型防御：抗性 9.0 (参考原版末地石)
    // 效果：抵抗大多数苦力怕爆炸，但如果苦力怕贴脸爆炸，中心点仍会被破坏
    // ==========================================
    const lightDefense = [
        // --- 补给 (Supplementaries) 粗灰泥系列 ---
        'supplementaries:daub_frame',           // 粗灰泥篱笆框架
        'supplementaries:daub_brace',           // 粗灰泥篱笆支架
        'supplementaries:daub_cross_brace',     // 粗灰泥篱笆交叉支架
        'superbwarfare:sandbag',                // 卓越前线 - 沙袋
        'alexscaves:rusty_scrap_metal',                // Alex锈蚀金属
        'alexscaves:rusty_scaffolding', 
        'alexscaves:rusty_scrap_metal_plate', 
        'spore:rusted_reinforced_door',

    ];

    lightDefense.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 9.0;
        });
    });

    // ==========================================
    // 3. 炮塔类设施：硬度 1.0，抗性 1.0
    // ==========================================
    const turrets = [
        'mekanism_turrets:basic_laser_turret',
        'mekanism_turrets:advanced_laser_turret',
        'mekanism_turrets:elite_laser_turret',
        'mekanism_turrets:ultimate_laser_turret'
    ];

    turrets.forEach(blockID => {
        event.modify(blockID, block => {
            block.destroySpeed = 1.0;          // 挖掘硬度
            block.explosionResistance = 1.0;   // 防爆韧性
        });
    });

    // ==========================================
    // 4. 通量网络设备 + 孢子实验室方块：硬度 1.0，抗性 1.0
    // ==========================================
    const fluxNodes = [
        'fluxnetworks:flux_plug',
        'fluxnetworks:flux_point',
        'spore:infested_laboratory_block3',
        'spore:infested_laboratory_block1',
        'spore:infested_laboratory_block2',
        'spore:infested_laboratory_block'
    ];

    fluxNodes.forEach(blockID => {
        event.modify(blockID, block => {
            block.destroySpeed = 1.0;          // 挖掘硬度
            block.explosionResistance = 1.0;   // 防爆韧性
        });
    });

    // ==========================================
    // 5. AE2 陨石及附属方块：抗性 9.0
    // ==========================================
    const ae2SkyStoneBlocks = [
        // 陨石原石系列
        'ae2:sky_stone_block',
        'ae2:sky_stone_stairs',
        'ae2:sky_stone_slab',
        'ae2:sky_stone_wall',
        // 平滑陨石系列
        'ae2:smooth_sky_stone_block',
        'ae2:smooth_sky_stone_stairs',
        'ae2:smooth_sky_stone_slab',
        'ae2:smooth_sky_stone_wall',
        // 陨石砖系列
        'ae2:sky_stone_brick',
        'ae2:sky_stone_brick_stairs',
        'ae2:sky_stone_brick_slab',
        'ae2:sky_stone_brick_wall',
        // 陨石小石砖系列
        'ae2:sky_stone_small_brick',
        'ae2:sky_stone_small_brick_stairs',
        'ae2:sky_stone_small_brick_slab',
        'ae2:sky_stone_small_brick_wall'
    ];

    ae2SkyStoneBlocks.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 9.0;   // 仅将防爆统一修改为9，不影响原本的挖掘硬度
        });
    });

    // ==========================================
    // 6. 黑曜石（基础阵地装甲）：硬度 4.0，抗性 25.0
    // ==========================================
    const baseObsidian = [
        'minecraft:obsidian',
        'alexscaves:packed_galena'
    ];

    baseObsidian.forEach(blockID => {
        event.modify(blockID, block => {
            block.destroySpeed = 4.0;          // 挖掘硬度
            block.explosionResistance = 25.0;  // 防爆抗性
        });
    });

    // ==========================================
    // 7. 哭泣黑曜石（受侵蚀装甲）：硬度 1.5，抗性 12.0
    // ==========================================
    const degradedObsidian = [
        'minecraft:crying_obsidian'
    ];

    degradedObsidian.forEach(blockID => {
        event.modify(blockID, block => {
            block.destroySpeed = 1.5;          // 挖掘硬度大幅下降
            block.explosionResistance = 12.0;  // 防爆抗性下降至重型防御级别
        });
    });
    // ==========================================
    // 8. 沉浸工程 (IE) 矿渣建材：抗性 20.0（不改挖掘硬度）
    // 效果：仅针对指定的矿渣砖块与玻璃进行高强度强化
    // ==========================================
    const ieSlagBlocks = [
        'immersiveengineering:slag_brick',
        'immersiveengineering:slag_glass',
        'immersiveengineering:slab_slag_brick',
        'immersiveengineering:stairs_slag_brick',
        'immersiveengineering:wall_slag_brick'
    ];

    ieSlagBlocks.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 20.0;  
        });
    });
    // ==========================================
    // 9. 沉浸工程 (IE) 混凝土系列：抗爆性 25.0（保留原始挖掘硬度）
    // ==========================================
    const ieConcreteBlocks = [
        'superbwarfare:cemented_carbide_block',
        'immersiveengineering:concrete_tile',
        'immersiveengineering:concrete_pillar',
        'immersiveengineering:concrete_chiseled',
        'immersiveengineering:concrete_brick_cracked',
        'immersiveengineering:concrete_brick',
        'immersiveengineering:concrete',
        'immersiveengineering:stairs_concrete',
        'immersiveengineering:stairs_concrete_tile',
        'immersiveengineering:stairs_concrete_brick',
        'immersiveengineering:concrete_sheet',
        'immersiveengineering:concrete_quarter',
        'immersiveengineering:concrete_three_quarter',
        'immersiveengineering:slab_concrete',
        'immersiveengineering:slab_concrete_tile',
        'immersiveengineering:slab_concrete_brick'
    ];

    ieConcreteBlocks.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 25.0;  // 防爆抗性（同步提升以防被轻易炸毁，可按需修改）
        });
    });
    // ==========================================
    // 10. 沉浸工程 (IE) 强化板条箱与喷射混凝土：硬度 12.0
    // ==========================================
    const ieMiscHard12 = [
        'immersiveengineering:reinforced_crate',
        'immersiveengineering:concrete_sprayed'
    ];

    ieMiscHard12.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 12.0;  // 防爆抗性（保持同步，不需要可删除）
        });
    });

    // ==========================================
    // 11. 沉浸工程 (IE) 镀铅混凝土系列：硬度 80.0
    // 效果：极其坚固的顶级防线设施
    // ==========================================
    const ieLeadedConcrete = [
        'immersiveengineering:concrete_leaded',
        'immersiveengineering:slab_concrete_leaded',
        'immersiveengineering:stairs_concrete_leaded'
    ];

    ieLeadedConcrete.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 80.0;  // 防爆抗性（保持同步，不需要可删除）
        });
    });
    // ==========================================
    // 12. 强化黑曜石：抗爆性 250.0，与要塞钢装甲块一致，保留原生挖掘硬度。
    // ==========================================
    const ultimateDefenses = [
        'mekanism:block_refined_obsidian'
    ];

    ultimateDefenses.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 250.0;  // 防爆抗性
        });
    });

    // ==========================================
    // 13. 绝对核心屏障：硬度与抗性 300.0
    // ==========================================
    event.modify('minecraft:reinforced_deepslate', block => {
        block.destroySpeed = 4.0;        // 挖掘硬度
        block.explosionResistance = 300.0; // 防爆抗性
    });

    event.modify('superbwarfare:dragon_teeth', block => {
        block.destroySpeed = 4.0;        // 挖掘硬度
        block.explosionResistance = 250.0; // 防爆抗性
    });

    // ==========================================
    // 14. 沉浸石油 (IP) 沥青防线加固：挖掘硬度 2.0，抗爆性 25.0
    // 效果：将沥青路面提升为重型防线基带
    // ==========================================
    const asphaltBlocks = [
        'immersivepetroleum:asphalt',
        'immersivepetroleum:asphalt_slab',
        'immersivepetroleum:asphalt_stair'
    ];

    asphaltBlocks.forEach(blockID => {
        event.modify(blockID, block => {
            block.destroySpeed = 2.0;         // 与 IE 普通混凝土原始挖掘硬度一致（当前 IE 10.2.0-183）
            block.explosionResistance = 25.0;  // 防爆抗性
        });
    });
});