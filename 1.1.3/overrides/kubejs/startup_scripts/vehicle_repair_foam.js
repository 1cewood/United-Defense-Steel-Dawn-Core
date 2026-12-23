StartupEvents.registry('item', event => {
    event.create('vehicle_repair_foam_capsule')
        .displayName('载具修复泡沫胶囊')
        .maxStackSize(16)
        .texture('kubejs:item/vehicle_repair_foam_capsule_v2')
        .tooltip('§7右键立即修复半径 8 格内的 SBW 和龙之崛起载具。')
        .tooltip('§7每辆恢复 15% 最大生命值。消耗 1 枚，冷却 60 秒。')
        .tooltip('§7范围内玩家获得 30 秒抗火、40 点伤害吸收和缓慢 I。');
});

StartupEvents.registry('fluid', event => {
    const redOrange = 0xE55327;
    event.create('self_setting_metal_foam')
        .displayName('自固化金属泡沫')
        .thickTexture(redOrange)
        .bucketColor(redOrange);
});

StartupEvents.registry('block', event => {
    event.create('vehicle_repair_foam_generator')
        .displayName('载具修复泡沫发生器')
        .soundType('metal')
        .hardness(4.0)
        .resistance(0.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/vehicle_repair_foam_generator_side')
        .texture('up', 'kubejs:block/vehicle_repair_foam_generator_top')
        .texture('down', 'kubejs:block/vehicle_repair_foam_generator_bottom')
        .blockEntity(info => {
            info.serverTick(blockEntity => {
                if (typeof global.udsdTickVehicleRepairFoam === 'function') {
                    global.udsdTickVehicleRepairFoam(blockEntity);
                }
            });
        })
        .item(item => {
            item.tooltip('§7每 5 秒检查一次。储能超过 128 FE 时，修复周围 5×5×5 格内的载具。');
            item.tooltip('§7SBW 和龙之崛起载具合计至多 4 台，每台恢复 5% 最大生命值。');
            item.tooltip('§7持续消耗 128 FE/t，内部缓冲 12,800 FE。');
            item.tooltip('§8任意面可接电，空手右键查看储能。');
        });
});
