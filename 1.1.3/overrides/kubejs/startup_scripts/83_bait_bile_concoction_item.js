StartupEvents.registry('item', event => {
    event.create('bait_bile_concoction')
        .displayName('§6诱饵胆汁合剂')
        .texture('spore:item/bile_vial')
        .maxStackSize(16)
        .tooltip('§7我需要一名志愿者~')
        .tooltip('§7右键对玩家、村民或是刌民使用，将其转化为活体诱饵')
        .tooltip('§7潜行右键可以对自己使用，你确定吗？')
        .tooltip('§c注意！实验性药剂！存在失败风险！');
});
