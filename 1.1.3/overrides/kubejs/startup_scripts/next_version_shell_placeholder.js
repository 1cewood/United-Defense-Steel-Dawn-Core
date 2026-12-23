// priority: 0
// 下版本占位符：卓越前线系大口径炮弹。
//
// 本文件只注册一个物品：暂无合成表、暂无任何功能，
// 仅作为后续版本（制导 / 弹道 / 装填 / 炮塔弹药）的物品锚点先行占位。
// 贴图临时复用原版烟花火箭；专用贴图就绪后只需替换 .texture() 的参数。
//
// 注意：注册表改动需要完整重启游戏，/reload 不足以生效。

StartupEvents.registry('item', event => {
    event.create('large_shell_udsd_super_holy')
        .displayName('增程被帽风帽钨芯尾翼稳定脱壳穿甲高爆燃烧白磷霰弹')
        .texture('minecraft:item/firework_rocket')
        .tooltip('§6你不觉得这很神圣吗？');
});
