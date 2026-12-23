// priority: 70
// 文件名: startup_scripts/70_petroleum_crude_fluids.js
// 功能: 注册沉浸原油扩展油品、地下水系流体与批量净化中间流体。
// 注意: 新流体属于注册表内容，修改后必须完整重启客户端/服务器，/reload 不足以生效。

const UDSD_PETROLEUM_CRUDE_FLUIDS = [
    { id: 'polluted_crude_oil',  name: '污染原油',   color: 0x4A4E2A },
    { id: 'heavy_crude_oil',     name: '重质原油',   color: 0x2B1A13 },
    { id: 'sour_crude_oil',      name: '硫化原油',   color: 0x7C6B24 },
    { id: 'light_crude_oil',     name: '轻质原油',   color: 0xC58A2A },
    { id: 'paraffinic_crude_oil',name: '石蜡基原油', color: 0xBBAA72 },
    { id: 'naphthenic_crude_oil',name: '环烷基原油', color: 0x3F5A50 },
    { id: 'high_cetane_diesel',  name: '高十六烷值柴油', color: 0xE3A12F },
    { id: 'mineralized_brine',   name: '矿化卤水',     color: 0x78998C },
    { id: 'mineralized_nutritional_paste', name: '矿化营养糊', color: 0x7A6B35 },
    { id: 'acidified_brine', name: '酸化卤水', color: 0x91A85F, texture: 'thin' },
    { id: 'acidic_distillate', name: '酸性馏出液', color: 0x58B879, texture: 'thin' },
    { id: 'heavy_metal_polluted_crude_oil', name: '重金属污染原油', color: 0x35423A },
    { id: 'mud_treated_heavy_metal_crude_oil', name: '粗糙净化重金属原油悬浊液', color: 0x554A36 },
    { id: 'packed_mud_treated_heavy_metal_crude_oil', name: '净化重金属原油悬浊液', color: 0x4B4432 },
    // 载煤油浆：辅助油料（杂酚油/植物油/籽油）溶解煤类后的中间产物。
    // 它的存在只为把"煤 + 肥料"这条双固体搅拌机配方拆成两条单固体配方，
    // 详见 server_scripts/recipes/integrated_tech_and_recipes.js。
    { id: 'coal_loaded_carrier_oil', name: '载煤油浆', color: 0x241C14 },
    { id: 'coal_water_slurry', name: '水煤浆', color: 0x38383C }
];

StartupEvents.registry('fluid', event => {
    UDSD_PETROLEUM_CRUDE_FLUIDS.forEach(fluid => {
        const builder = event.create(fluid.id).displayName(fluid.name);

        if (fluid.texture === 'thin') {
            builder.thinTexture(fluid.color);
        } else {
            builder.thickTexture(fluid.color);
        }

        builder.bucketColor(fluid.color);
    });
});
