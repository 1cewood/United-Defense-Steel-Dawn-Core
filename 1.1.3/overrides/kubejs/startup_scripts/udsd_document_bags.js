// 文件修复与蓝图检索链所需物品。
StartupEvents.registry('item', event => {
    event.create('unrepaired_document_bag')
        .displayName('§7未修复的文件袋')
        .maxStackSize(64)
        .texture('spore:item/documents')
        .color(0, 0x7A6B59)
        .tooltip('§7从污染文件中拼合出的破损档案。')
        .tooltip('§8需要使用墨水重新修复和装订。');

    event.create('unidentified_document_bag')
        .displayName('§e未鉴定的文件袋')
        .maxStackSize(64)
        .texture('spore:item/documents')
        .color(0, 0xC9A95B)
        .tooltip('§7内容已经修复，但技术归属仍未确认。')
        .tooltip('§b可使用高浓度经验进行蓝图检索。');

    event.create('incomplete_unrepaired_document_bag')
        .displayName('§8装配中的文件袋')
        .maxStackSize(1)
        .texture('spore:item/documents')
        .color(0, 0x51483D)
        .tooltip('§8Create 序列装配中间物。');

    // Create 搅拌配方不能表达互斥的两个 50% 随机池，因此由该产物在右键时完成抽取。
    event.create('completed_repaired_document_bag')
        .displayName('§b完成修复的文件袋')
        .maxStackSize(16)
        .texture('immersiveengineering:item/blueprint')
        .color(0, 0x6FAFD1)
        .glow(true)
        .tooltip('§7右键解译：必定获得一份蓝图结果。')
        .tooltip('§b50%：随机一种 IE 未鉴定蓝图袋。')
        .tooltip('§650%：随机一张 SBW 武器蓝图。')
        .tooltip('§8SBW 池不含虚幻与终极品质。');
});
