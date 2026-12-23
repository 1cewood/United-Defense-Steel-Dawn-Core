// 压缩火棉回制原版火药：Create 低产路线与 IE 批量路线。
// 对照当前普通钠 PRC：8 压缩火棉 + 400 mB 燃料 -> 16/32/64 火药。
// Create：火棉同量，燃料及产出减半，不耗气体；不加热，200 tick。
// IE：普通钠 PRC 的火棉批量及产出，燃料额外消耗 100 mB，无硝石粉；使用灌装机原生耗电与工时。
const UDSD_GUNCOTTON_RECOVERY_FUELS = [
    { id: 'createaddition_bioethanol', fluid: 'createaddition:bioethanol', multiplier: 1 },
    { id: 'mekanism_bioethanol', fluid: 'mekanismgenerators:bioethanol', multiplier: 1 },
    { id: 'immersive_engineering_ethanol', fluid: 'immersiveengineering:ethanol', multiplier: 1 },
    { id: 'gasoline', fluid: 'immersivepetroleum:gasoline', multiplier: 2 },
    { id: 'napalm', fluid: 'immersivepetroleum:napalm', multiplier: 4 }
];

// IE 灌装机读取 FluidTagInput，以独立标签精确兼容 PRC 的五种燃料。
ServerEvents.tags('fluid', event => {
    UDSD_GUNCOTTON_RECOVERY_FUELS.forEach(fuel => {
        event.add(`kubejs:gunpowder_recovery/${fuel.id}`, fuel.fluid);
    });
});

ServerEvents.recipes(event => {
    UDSD_GUNCOTTON_RECOVERY_FUELS.forEach(fuel => {
        // Create 的物品 Ingredient 不读取 count，按八份输入展开。
        const ingredients = [];
        for (let i = 0; i < 8; i++) {
            ingredients.push({ item: 'createbigcannons:packed_guncotton' });
        }
        ingredients.push({ fluid: fuel.fluid, amount: 200, nbt: {} });
        event.custom({
            type: 'create:mixing',
            ingredients: ingredients,
            results: [{ item: 'minecraft:gunpowder', count: 8 * fuel.multiplier }],
            processingTime: 200
        }).id(`kubejs:create/mixing/gunpowder_from_packed_guncotton_${fuel.id}`);

        // 不填写 energy/time，直接采用 IE 灌装机及服务器配置的默认值。
        // 单一固体输入，数量由 IngredientWithSize 读取；无需凑齐第二种材料。
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { base_ingredient: { item: 'createbigcannons:packed_guncotton' }, count: 8 },
            fluid: { tag: `kubejs:gunpowder_recovery/${fuel.id}`, amount: 500 },
            results: [{ item: 'minecraft:gunpowder', count: 16 * fuel.multiplier }]
        }).id(`kubejs:ie/bottling_machine/gunpowder_from_packed_guncotton_${fuel.id}`);
    });
});
