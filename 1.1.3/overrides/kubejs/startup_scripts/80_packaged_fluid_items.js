// priority: 80
// 文件名: startup_scripts/80_packaged_fluid_items.js
// 功能: 注册"包装流体"物品——便于运输、供任务提交与联合基地回收的一次性 250 mB 包装。
//
// 设计: 1 张塑料板（IE 工程塑胶板 / MEK 高密度聚乙烯片）注入 250 mB 流体封装，
//       拆分时只回收流体、不返还塑料，因此每次循环净耗塑料板。
//       封装与拆分的全部配方见 server_scripts/recipes/packaged_fluids.js。
// 贴图: 每种包装流体使用白色油桶母版染色生成的独立贴图。
//
// 注意: 新增物品属于注册表内容，修改后必须完整重启客户端/服务器，/reload 不足以生效。

const UDSD_PACKAGED_FLUID_ITEMS = [
    // ===== 基础工业流体 =====
    { id: 'packaged_distilled_water',   name: '包装蒸馏水', color: 0x6B4A2F },
    { id: 'packaged_brine',             name: '包装卤水',   color: 0xB9C4A8 },
    { id: 'packaged_redstone_acid',     name: '包装红石酸', color: 0x9E1B1B },
    { id: 'packaged_sulfuric_acid',     name: '包装硫酸',   color: 0xC8B22E },
    { id: 'packaged_hydrofluoric_acid', name: '包装氢氟酸', color: 0x63C9A8 },
    { id: 'packaged_hydrogen_chloride', name: '包装盐酸',   color: 0x9FB63A },

    // ===== 燃油与有机流体 =====
    { id: 'packaged_gasoline',          name: '包装汽油',     color: 0xD9A441 },
    { id: 'packaged_diesel',            name: '包装柴油',     color: 0xB5772E },
    { id: 'packaged_high_cetane_diesel', name: '包装高十六烷值柴油', color: 0xE3A12F },
    { id: 'packaged_napalm',            name: '包装凝固汽油', color: 0x8A2B0F },
    { id: 'packaged_kerosene',          name: '包装煤油',     color: 0xD6C98F },
    { id: 'packaged_lubricant',         name: '包装润滑油',   color: 0x6B5A2E },
    { id: 'packaged_creosote',          name: '包装杂酚油',   color: 0x3B2A16 },
    { id: 'packaged_naphtha',           name: '包装石脑油',   color: 0xCFC49A },
    { id: 'packaged_bioethanol',        name: '包装生物乙醇', color: 0x7FC08F },
    { id: 'packaged_ethanol',           name: '包装乙醇',     color: 0x9CC8D8 },
    { id: 'packaged_ethene',            name: '包装乙烯',     color: 0xB6D94A },
    { id: 'packaged_acetaldehyde',      name: '包装乙醛',     color: 0xC98FB5 },
    { id: 'packaged_seed_oil',          name: '包装种子油',   color: 0xE0C05A },
    { id: 'packaged_nutritional_paste', name: '包装营养糊',   color: 0x7A6B35 }
];

StartupEvents.registry('item', event => {
    UDSD_PACKAGED_FLUID_ITEMS.forEach(entry => {
        event.create(entry.id)
            .displayName(entry.name)
            .texture(`kubejs:item/${entry.id}`)
            .maxStackSize(64)
            .tooltip('§7便于运输的包装流体')
            .tooltip('§7联合基地指定回收物资');
    });
});
