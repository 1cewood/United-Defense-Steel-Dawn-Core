// 文件修复、注墨和蓝图检索工艺。
ServerEvents.recipes(event => {
    const UNREPAIRED = 'kubejs:unrepaired_document_bag';
    const UNIDENTIFIED = 'kubejs:unidentified_document_bag';
    const INCOMPLETE = 'kubejs:incomplete_unrepaired_document_bag';
    const DECODED = 'kubejs:completed_repaired_document_bag';

    // 1 份 Spore 文件作为基底；纸、纸板、纸为一轮，共循环八轮。
    // 序列装配结果为互斥权重：80% 成品；20% 废料再按 80/10/10 分配。
    event.recipes.create.sequenced_assembly([
        Item.of(UNREPAIRED).withChance(80),
        Item.of('spore:documents').withChance(16),
        Item.of('create:cardboard').withChance(2),
        Item.of('minecraft:paper').withChance(2)
    ], 'spore:documents', [
        event.recipes.create.deploying(INCOMPLETE, [INCOMPLETE, 'minecraft:paper']),
        event.recipes.create.deploying(INCOMPLETE, [INCOMPLETE, '#forge:plates/cardboard']),
        event.recipes.create.deploying(INCOMPLETE, [INCOMPLETE, 'minecraft:paper'])
    ])
        .transitionalItem(INCOMPLETE)
        .loops(8)
        .id('kubejs:documents/sequenced_assembly/unrepaired_document_bag');

    // 500 mB 墨水修复一份破损文件袋。
    event.recipes.create.filling(UNIDENTIFIED, [
        UNREPAIRED,
        Fluid.of('create_enchantment_industry:ink', 500)
    ]).id('kubejs:documents/filling/unidentified_document_bag');

    // 无需加热。配方输出稳定代理物品，右键时执行严格互斥的 50/50 抽取。
    event.recipes.create.mixing(DECODED, [
        UNIDENTIFIED,
        Fluid.of('create_enchantment_industry:hyper_experience', 50)
    ]).id('kubejs:documents/mixing/random_blueprint_file');

    // 八份原始文件配一份古董墨水，直接批量获得八个未鉴定文件袋。
    event.shaped(`8x ${UNIDENTIFIED}`, [
        'DDD',
        'DID',
        'DDD'
    ], {
        D: 'spore:documents',
        I: 'supplementaries:antique_ink'
    }).id('kubejs:documents/crafting/unidentified_document_bag_bulk');
});
