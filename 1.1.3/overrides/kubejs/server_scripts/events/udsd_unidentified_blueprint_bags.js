// priority: 100
// 未鉴定蓝图袋只在使用时构造 IE 蓝图 NBT，不要求任何奖励系统传递 NBT。
ItemEvents.rightClicked(event => {
    const { player, item, level, hand } = event;
    if (level.isClientSide()) return;
    if (hand && String(hand) !== 'MAIN_HAND') return;

    let bagId = String(item.id);
    let bags = global.UDSD_IE_BLUEPRINT_BAGS || {};
    let pool = bags[bagId];
    if (!Array.isArray(pool)) return;

    if (pool.length <= 0) {
        player.tell(Text.red('§c该蓝图袋的奖池为空，物品未消耗。'));
        event.cancel();
        return;
    }

    let category = String(pool[Math.floor(Math.random() * pool.length)]);
    let blueprint = Item.of('immersiveengineering:blueprint', `{blueprint:"${category}"}`);

    if (!player.isCreative()) item.count--;
    player.give(blueprint);
    player.playSound('minecraft:item.book.page_turn', 1.0, 0.85);
    player.tell(Text.aqua('§b已鉴定出一张工程师蓝图。'));
    player.getCooldowns().addCooldown(item.item, 10);
    event.cancel();
});

