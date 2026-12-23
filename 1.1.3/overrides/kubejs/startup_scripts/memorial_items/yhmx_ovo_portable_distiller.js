// priority: 0
// 玩家 yhmx_OvO 的纪念道具。

StartupEvents.registry('item', event => {
    event.create('yhmx_ovo_portable_distiller')
        .displayName('§6yhmx_OvO的便携蒸馏器')
        .maxStackSize(1)
        .texture('layer0', 'kubejs:item/yhmx_ovo_portable_distiller')
        .tooltip('§7不够用就是不够多！')
        .tooltip('§7我们需要更多的盐水。');
});
