// 五类未鉴定蓝图袋。奖励系统只需要处理普通 KJS 物品；右键时才生成带 NBT 的 IE 蓝图。
StartupEvents.registry('item', event => {
    [
        ['unidentified_blueprint_bag_infantry', '§a未鉴定蓝图袋：单兵武器', 0x6FAA57],
        ['unidentified_blueprint_bag_heavy_weapons', '§c未鉴定蓝图袋：重武器', 0xB8574C],
        ['unidentified_blueprint_bag_vehicle', '§6未鉴定蓝图袋：机械工业', 0xC58A3A],
        ['unidentified_blueprint_bag_electronics', '§b未鉴定蓝图袋：电子工业', 0x4AA9C7],
        ['unidentified_blueprint_bag_defense', '§d未鉴定蓝图袋：防御科技', 0x9A68C7]
    ].forEach(def => {
        event.create(def[0])
            .displayName(def[1])
            .maxStackSize(64)
            .texture('immersiveengineering:item/blueprint')
            .color(0, def[2])
            .glow(true)
            .tooltip('§7右键消耗并随机获得一张对应领域的工程师蓝图。')
            .tooltip('§8同一张蓝图可能出现在多个领域的蓝图袋中。');
    });
});
