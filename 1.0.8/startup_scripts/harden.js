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

        // --- Alex's Caves 警戒/工业系列 ---
        'alexscaves:cinder_block',              // 水泥砖块
        'alexscaves:cinder_brick'               // 水泥砖
    ];

    lightDefense.forEach(blockID => {
        event.modify(blockID, block => {
            block.explosionResistance = 9.0;
        });
    });

    // ==========================================
    // 3. 炮塔类设施：硬度 1.0，抗性 6.0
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
    // 4. 通量网络设备：硬度 1.0，抗性 3.0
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
});