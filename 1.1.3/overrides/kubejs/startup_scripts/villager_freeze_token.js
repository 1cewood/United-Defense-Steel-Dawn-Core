// 交易员静滞令牌。
// 定位：交易所性能工具。左键村民切换其原版 NoAI 状态，冻结后村民不再 tick brain、不再寻路、不再移动，
//       但右键交易界面、交易内容（Offers）、经验与交易锁定全部保留。代价是不再补货，需用同一物品解冻恢复。
// 关键约定：
//   · 左键就是一次普通攻击，会正常造成伤害（脚本里不取消 hurt 事件），因此只认村民，流浪商人等一律不响应；
//   · 物品永不消耗，既不需要耐久也不需要数量（脚本里不做任何 count 操作）；
//   · 蹲下右键只做解冻，不做方向切换（避免想解冻时反而把一片村民冻上）。
// 贴图：原版绿宝石染成蓝色（minecraft:textures/item/emerald.png + tint），不改动已有资源。
StartupEvents.registry('item', event => {
    event.create('villager_freeze_token')
        .displayName('§b交易员静滞令牌')
        .rarity('rare')
        .maxStackSize(1)
        .texture('layer0', 'minecraft:item/emerald')
        .color(0, 0x66E0FF)
        .glow(true)
        .tooltip('§7左键村民：切换静滞（NoAI）状态')
        .tooltip('§7蹲下右键：解冻周围 8 格内全部村民')
        .tooltip('§8本物品不消耗，可无限次使用')
        .tooltip('§8静滞村民仍可正常交易：职业、交易、交易次数与锁定状态全部保留')
        .tooltip('§c静滞村民不再认领/使用工作站，因此不会补货；需要补货时请先用本物品解冻。');
});
