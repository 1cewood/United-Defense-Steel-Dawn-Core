// 文件名: startup_scripts/ctd_armor_rebalance.js

BlockEvents.modification(event => {
    // ==========================================
    // 1. 防线物理硬度体系 (T1-T5) 
    // 已将玻璃类方块全部从 T1 移动至 T2 以免疫苦力怕
    // ==========================================

    // 【T1: 基础警戒层】 (硬度 1.5, 抗爆 12.0)
    // 涵盖: 钢格栅、铁丝网、灭火系统。
    // 修复: 兼容染色钢格栅，同时使用负向断言排除了 reinforced(强化) 级别，留给T3处理。
    event.modify(/create_tank_defenses:.*(steel_(?!.*reinforced).*cage_armor|barbed_wire|fire_.*system_block)$/, block => {
        block.destroySpeed = 1.5;
        block.explosionResistance = 12.0;
        block.hasCollision = true;
    });

    // 【T2: 基础阵地层】 (硬度 4.0, 抗爆 25.0)
    // 涵盖: 基础钢装甲、链甲块、所有玻璃类、基础钛制格栅、电磁/加压钢反应装甲。
    // 修复: 完美兼容 crimson, desert 等插在中间的变种。严格排除了强化、要塞、复合等高级词缀。
    event.modify(/create_tank_defenses:.*(steel_(?!.*(?:reinforced|fortified|explosive|composite|magnetic|pressurized|cage)).*armor_block|steel_.*magnetic_reactive_armor_block|steel_.*pressurized_reactive_armor_block|chain_armor_block|titanium_(?!.*reinforced).*cage_armor|.*glass)$/, block => {
        block.destroySpeed = 4.0;
        block.explosionResistance = 25.0;
        block.hasCollision = true;
    });

    // 【T3: 重装掩体层】 (硬度 8.0, 抗爆 80.0)
    // 涵盖: 复合/爆炸反应钢、基础钛装甲、钛/钢强化格栅、钛强化玻璃、电磁/加压钛装甲、强化钢装甲。
    // 修复: 兼容所有染色前缀，同时排除了钛装甲的高级版本。
    event.modify(/create_tank_defenses:.*(steel_.*explosive_reactive_armor_block|steel_.*reinforced_cage_armor|steel_.*composite_reactive_armor_block|steel_.*reinforced_armor_block|titanium_(?!.*(?:reinforced|fortified|explosive|composite|magnetic|pressurized|cage)).*armor_block|titanium_.*reinforced_blast_glass|titanium_.*reinforced_cage_armor|titanium_.*magnetic_reactive_armor_block|titanium_.*pressurized_reactive_armor_block)$/, block => {
        block.destroySpeed = 8.0;
        block.explosionResistance = 80.0;
        block.hasCollision = true;
    });

    // 【T4: 要塞核心层】 (硬度 15.0, 抗爆 250.0)
    // 涵盖: 钢要塞、钛制爆炸/复合反应、钛加固装甲。
    // 修复: 支持 woods 等前缀的 fortified_armor_block 及其他高级变种。
    event.modify(/create_tank_defenses:.*(steel_.*fortified_armor_block|titanium_.*explosive_reactive_armor_block|titanium_.*composite_reactive_armor_block|titanium_.*reinforced_armor_block)$/, block => {
        block.destroySpeed = 15.0;
        block.explosionResistance = 250.0;
        block.hasCollision = true;
    });

    // 【T5: 绝对防御层】 (硬度 25.0, 抗爆 300.0)
    // 涵盖: 钛制要塞装甲。
    // 修复: 同样加入了通配符以支持可能的染色钛要塞装甲。
    event.modify(/create_tank_defenses:.*(titanium_.*fortified_armor_block)$/, block => {
        block.destroySpeed = 25.0;
        block.explosionResistance = 300.0;
        block.hasCollision = true;
    });
});

/*
 * ==============================================================================
 * Unified Defense: Iron Dawn - 防御分级手册 (更新版)
 * ------------------------------------------------------------------------------
 * 【T1】 - 1.5/12.0: 格栅/铁丝网/消防系统。基础杂鱼防御。
 * 【T2】 - 4.0/25.0: 基础钢/链甲/【所有玻璃】。免疫苦力怕爆炸的核心观察位。
 * 【T3】 - 8.0/80.0: 重装钢/基础钛装甲。防御高级进化体撕扯的主力防线。
 * 【T4】 - 15.0/250.0: 要塞钢/反应钛。除了核爆无可撼动。
 * 【T5】 - 25.0/300.0: 钛要塞。物理防御神话，但也极其怕火。
 * ==============================================================================
 */