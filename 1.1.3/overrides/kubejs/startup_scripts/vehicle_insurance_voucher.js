// 载具投保凭证。绑定数据保存在单张凭证上，不能堆叠。
StartupEvents.registry('item', event => {
    event.create('vehicle_insurance_voucher')
        .displayName('§b载具投保凭证pro')
        .rarity('rare')
        .maxStackSize(1)
        .textureJson({ layer0: 'minecraft:item/map' })
        .tooltip('§7载具 3 格内普通右键空气：覆盖绑定最近的载具')
        .tooltip('§7潜行右键空气：重新召唤已绑定载具')
        .tooltip('§73 格内没有载具时普通右键空气：清空绑定')
        .tooltip('§8仅保存该载具武器可用的弹药，其他货物不保存')
        .tooltip('§8货舱弹药每种最多保存 128 枚，总计最多 512 枚')
        .tooltip('§8弹药的附加 NBT 不保存；创造模式召唤不消耗凭证');

    event.create('vehicle_insurance_voucher_basic')
        .displayName('§b载具投保凭证')
        .rarity('uncommon')
        .maxStackSize(1)
        .textureJson({ layer0: 'kubejs:item/vehicle_insurance_voucher_basic' })
        .tooltip('§7载具 3 格内普通右键空气：覆盖绑定最近的载具')
        .tooltip('§73 格内没有载具时普通右键空气：清空绑定')
        .tooltip('§7潜行右键空气：消耗凭证索赔，成功时召唤同款空货舱、零电量载具')
        .tooltip('§7仅可绑定最大生命值不超过 800 的载具')
        .tooltip('§7索赔有 50% 概率失效，补发一张未绑定的载具投保凭证');
});
