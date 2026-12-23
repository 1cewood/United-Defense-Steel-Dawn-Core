// priority: 90
// 将 Create 的稳定代理产物解译为严格互斥的 IE / SBW 两个 50% 奖池。
ItemEvents.rightClicked('kubejs:completed_repaired_document_bag', event => {
    const { player, item, level, server, hand } = event;
    if (level.isClientSide()) return;
    if (hand && String(hand) !== 'MAIN_HAND') return;

    let rewardGranted = false;

    if (Math.random() < 0.5) {
        let bags = global.UDSD_IE_BLUEPRINT_BAGS || {};
        let bagIds = Object.keys(bags);
        if (bagIds.length > 0) {
            let bagId = String(bagIds[Math.floor(Math.random() * bagIds.length)]);
            player.give(Item.of(bagId));
            player.tell(Text.aqua('§b[蓝图检索] 已识别为 IE 工业蓝图档案。'));
            rewardGranted = true;
        }
    } else {
        // SBW 原生蓝图表只含普通/稀有/史诗/传奇蓝图，天然排除虚幻与终极品质。
        let result = server.runCommandSilent(
            `loot give ${player.username} loot superbwarfare:containers/blueprints`
        );
        if (Number(result) > 0) {
            player.tell(Text.gold('§6[蓝图检索] 已识别为 SBW 武器蓝图档案。'));
            rewardGranted = true;
        }
    }

    if (!rewardGranted) {
        player.tell(Text.red('§c蓝图检索失败，文件未消耗。请检查蓝图奖池。'));
        player.playSound('minecraft:entity.villager.no', 1.0, 1.0);
        event.cancel();
        return;
    }

    if (!player.isCreative()) item.count--;
    player.playSound('minecraft:item.book.page_turn', 1.0, 0.9);
    player.getCooldowns().addCooldown(item.item, 10);
    event.cancel();
});
