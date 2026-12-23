// 富尔顿回收装置：沦陷区等无法使用 home/back 时的消耗式回收手段。
StartupEvents.registry('item', event => {
    event.create('fulton_recovery_device')
        .displayName('§6富尔顿回收装置')
        .maxStackSize(16)
        .texture('kubejs:item/fulton_recovery_device')
        .tooltip('§7右键当前生命值不超过 1000 的非玩家生物，或已关闭的原版木桶。')
        .tooltip('§7需登记定居点。优先投送到专用空投坐标，未绑定时投送到定居点。')
        .tooltip('§c不适用于卓越前线/龙之崛起载具。目标区域必须已加载。')
        .tooltip('§8成功使用后消耗一个，冷却 10 秒。');
});
