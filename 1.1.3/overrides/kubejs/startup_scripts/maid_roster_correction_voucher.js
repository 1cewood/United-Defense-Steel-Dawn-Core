// priority: 0
// 女仆名册修正凭证：仅由管理员用于修复女仆计数器错误。

StartupEvents.registry('item', event => {
    event.create('maid_roster_correction_voucher')
        .displayName('§d女仆名册修正凭证')
        .rarity('rare')
        .maxStackSize(16)
        .glow(true)
        .textureJson({
            layer0: 'minecraft:item/paper'
        })
        .tooltip('§c管理员道具§7：无法通过合成获得')
        .tooltip('§7用于修复“女仆计数器错误的 Bug”')
        .tooltip('§e右键使用后减少 1 已有女仆计数')
        .tooltip('§8由管理员确认问题后发放，生存模式可正常使用');
});
