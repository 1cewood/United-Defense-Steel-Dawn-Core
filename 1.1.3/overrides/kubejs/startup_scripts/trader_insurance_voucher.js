// 交易员投保凭证。村民快照保存在单张凭证上，因此禁止堆叠。
// 只有村民可以投保：流浪商人不受理，也不会被记录或召唤。
StartupEvents.registry('item', event => {
    event.create('trader_insurance_voucher')
        .displayName('§a交易员投保凭证')
        .rarity('rare')
        .maxStackSize(1)
        .textureJson({ layer0: 'minecraft:item/map' })
        .tooltip('§7手持时左键村民：记录或覆盖其状态')
        .tooltip('§8流浪商人等其他实体不受理；旧版流浪商人记录已作废')
        .tooltip('§7潜行右键：消耗凭证并召唤已记录的交易员')
        .tooltip('§8保留职业、交易、交易次数、等级和交易锁定状态')
        .tooltip('§c新交易员由临近基地派遣并步行赶来，存在感染风险！')
        .tooltip('§8创造模式召唤不消耗凭证');
});
