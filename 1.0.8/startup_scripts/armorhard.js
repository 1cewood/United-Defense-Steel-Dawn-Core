// 文件名: startup_scripts/ctd_armor_rebalance.js
// ⚠️ 修改后必须彻底重启整个游戏/服务端生效！

BlockEvents.modification(event => {
    // ==========================================
    // 1. 防线物理硬度体系 (T1-T5) 
    // 已将玻璃类方块全部从 T1 移动至 T2 以免疫苦力怕
    // ==========================================

    // 【T1: 基础警戒层】 (硬度 1.5, 抗爆 12.0)
    // 涵盖: 钢格栅、铁丝网、灭火系统。
    // 防御表现：勉强防苦力怕，进化体随手拆。
    event.modify(/create_tank_defenses:.*(steel_cage_armor|barbed_wire|fire_.*system_block)$/, block => {
        block.destroySpeed = 1.5;
        block.explosionResistance = 12.0;
        block.hasCollision = true;
    });

    // 【T2: 基础阵地层】 (硬度 4.0, 抗爆 25.0)
    // 涵盖: 基础钢装甲、链甲块、所有玻璃类(防爆玻璃/防弹玻璃)、钛制格栅。
    // 防御表现：免疫苦力怕，会被进化体/实验员炸毁。实验体(硬度5)可物理拆除。
    event.modify(/create_tank_defenses:.*(steel_armor_block|steel_reinforced_blast_glass|steel_ele.*magnetic_reactive_armor_block|steel_pressurized_reactive_armor_block|chain_armor_block|titanium_cage_armor|.*glass)$/, block => {
        block.destroySpeed = 4.0;
        block.explosionResistance = 25.0;
        block.hasCollision = true;
    });

    // 【T3: 重装掩体层】 (硬度 8.0, 抗爆 80.0)
    // 涵盖: 复合/爆炸反应钢、基础钛装甲、钛强化格栅/玻璃、电磁/加压钛装甲。
    // 防御表现：免疫常规爆炸，仅灾厄生物(硬度10)可强拆。
    event.modify(/create_tank_defenses:.*(steel_explosive_reactive_armor_block|steel_reinforced_cage_armor|steel_composite_reactive_armor_block|steel_reinforced_armor_block|titanium_armor_block|titanium_reinforced_blast_glass|titanium_reinforced_cage_armor|titanium_ele.*magnetic_reactive_armor_block|titanium_pressurized_reactive_armor_block)$/, block => {
        block.destroySpeed = 8.0;
        block.explosionResistance = 80.0;
        block.hasCollision = true;
    });

    // 【T4: 要塞核心层】 (硬度 15.0, 抗爆 250.0)
    // 涵盖: 钢要塞、钛制爆炸/复合反应、钛加固装甲。
    // 防御表现：免疫所有生物爆炸，生物无法物理挖掘。
    event.modify(/create_tank_defenses:.*(steel_fortified_armor_block|titanium_explosive_reactive_armor_block|titanium_composite_reactive_armor_block|titanium_reinforced_armor_block)$/, block => {
        block.destroySpeed = 15.0;
        block.explosionResistance = 250.0;
        block.hasCollision = true;
    });

    // 【T5: 绝对防御层】 (硬度 25.0, 抗爆 300.0)
    // 涵盖: 钛制要塞装甲。
    // 定位：物理防御顶点，但保留钛系“怕火”特性。
    event.modify(/create_tank_defenses:.*(titanium_fortified_armor_block)$/, block => {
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