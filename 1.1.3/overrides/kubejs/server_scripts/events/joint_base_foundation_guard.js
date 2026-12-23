const UDSD_JOINT_FOUNDATION_BLOCK = 'kubejs:joint_base_reinforced_concrete_foundation';

// 生存模式：硬度 -1 已经让所有挖取手段（含机器、结构）无法推进破坏进度，
// 这里再兜一层 BlockEvent.BreakEvent：只要不是创造模式就取消。
// 创造模式：与基岩一致，直接拆除（不拦 setblock / fill / 创造右键）。
BlockEvents.broken(UDSD_JOINT_FOUNDATION_BLOCK, event => {
    const player = event.player;
    if (player && player.isCreative()) return;
    event.cancel();
});

// 爆炸：地基单元抗爆等同基岩（resistance 3600000），这里再把快照里出现的地基剔除一次。
LevelEvents.afterExplosion(event => {
    if (event.level.isClientSide()) return;

    // getAffectedBlocks 是快照。只移除永久地基，保留其他方块和实体的原有结算。
    event.getAffectedBlocks().forEach(block => {
        if (String(block.id) === UDSD_JOINT_FOUNDATION_BLOCK) event.removeAffectedBlock(block);
    });
});
