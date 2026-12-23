// priority: 81
// 文件名: startup_scripts/81_pallet_items.js
// 功能: 注册"一托盘XX块"物品——8 个存储方块打成的一托盘货物，供任务提交与联合基地回收。
//
// 设计: 一个存储方块标签对应一个托盘物品；托盘吃标签输入，因此同一标签下不同模组的
//       方块视为同一种块（例如 IE / MEK / SBW 的铅块可以混用）。
//       合成配方见 server_scripts/recipes/pallet_recipes.js。
//
// 贴图: 每个托盘使用 assets/kubejs/textures/item/pallet_*.png 独立贴图。
//
// 注意: 新增物品属于注册表内容，修改后必须完整重启客户端/服务器，/reload 不足以生效。

const UDSD_PALLET_ITEMS = [
    // ===== 基础/通用存储块 =====
    { id: 'pallet_iron_block',              name: '一托盘铁块',       color: 0xFFFFFF },
    { id: 'pallet_gold_block',              name: '一托盘金块',       color: 0xFFE34D },
    { id: 'pallet_copper_block',            name: '一托盘铜块',       color: 0xE07A4F },
    { id: 'pallet_diamond_block',           name: '一托盘钻石块',     color: 0x4AEDD9 },
    { id: 'pallet_emerald_block',           name: '一托盘绿宝石块',   color: 0x17DD62 },
    { id: 'pallet_netherite_block',         name: '一托盘下界合金块', color: 0x4A4145 },
    { id: 'pallet_redstone_block',          name: '一托盘红石块',     color: 0xFF3A2E },
    { id: 'pallet_lapis_block',             name: '一托盘青金石块',   color: 0x2E5BD8 },
    { id: 'pallet_coal_block',              name: '一托盘煤炭块',     color: 0x2B2B2B },
    { id: 'pallet_quartz_block',            name: '一托盘石英块',     color: 0xF0EBE0 },
    { id: 'pallet_amethyst_block',          name: '一托盘紫水晶块',   color: 0xA66BD8 },
    { id: 'pallet_clay',                    name: '一托盘黏土',       color: 0xA9AFB5 },
    { id: 'pallet_charcoal_block',          name: '一托盘木炭块',     color: 0x33302C },
    { id: 'pallet_coal_coke_block',         name: '一托盘焦煤块',     color: 0x1E1E1E },
    { id: 'pallet_petcoke_block',           name: '一托盘石油焦块',   color: 0x22262B },
    { id: 'pallet_fluorite_block',          name: '一托盘氟石块',     color: 0x9FE0C0 },
    { id: 'pallet_refined_glowstone_block', name: '一托盘强化荧石',   color: 0xFFE9A0 },
    { id: 'pallet_refined_obsidian_block',  name: '一托盘强化黑曜石', color: 0x2B2340 },
    { id: 'pallet_pearl_block',             name: '一托盘珍珠块',     color: 0xF2F0E4 },
    { id: 'pallet_paraffin_wax_block',      name: '一托盘石蜡块',     color: 0xF4F1DC },
    { id: 'pallet_certus_quartz_block',     name: '一托盘赛特斯石英块', color: 0xC9E4F0 },

    // ===== 金属/合金块 =====
    { id: 'pallet_aluminum_block',          name: '一托盘铝块',       color: 0xE3E7EA },
    { id: 'pallet_bronze_block',            name: '一托盘青铜块',     color: 0xC97B45 },
    { id: 'pallet_constantan_block',        name: '一托盘康铜块',     color: 0xD9A06A },
    { id: 'pallet_electrum_block',          name: '一托盘琥珀金块',   color: 0xF7E07A },
    { id: 'pallet_nickel_block',            name: '一托盘镍块',       color: 0xE0E4C0 },
    { id: 'pallet_osmium_block',            name: '一托盘锇块',       color: 0xBFD6E8 },
    { id: 'pallet_tin_block',               name: '一托盘锡块',       color: 0xD8DCE0 },
    { id: 'pallet_zinc_block',              name: '一托盘锌块',       color: 0xC9D3CE },
    { id: 'pallet_andesite_alloy_block',    name: '一托盘安山合金块', color: 0x8A8D8F },
    { id: 'pallet_brass_block',             name: '一托盘黄铜块',     color: 0xE0B44C },
    { id: 'pallet_tungsten_block',          name: '一托盘钨块',       color: 0x4A4A55 },
    { id: 'pallet_cemented_carbide_block',  name: '一托盘硬质合金块', color: 0x3A3F45 },

    // ===== 同标签多物品的材料块（托盘吃标签，各家方块可混用） =====
    { id: 'pallet_lead_block',              name: '一托盘铅块',       color: 0x6E6E80 },
    { id: 'pallet_steel_block',             name: '一托盘钢块',       color: 0x9AA0A6 },
    { id: 'pallet_silver_block',            name: '一托盘银块',       color: 0xE8E8EE },
    { id: 'pallet_uranium_block',           name: '一托盘铀块',       color: 0x3FA33F },
    // 钕有两种颜色，各自单独一个托盘。
    { id: 'pallet_azure_neodymium_block',   name: '一托盘青钕块',     color: 0x5A7FD8 },
    { id: 'pallet_scarlet_neodymium_block', name: '一托盘赤钕块',     color: 0xD8544F },

    // ===== 非金属杂项存储块 =====
    { id: 'pallet_soap_block',              name: '一托盘肥皂块',     color: 0xF4E7B8 },
    { id: 'pallet_sugar_block',             name: '一托盘糖块',       color: 0xF8F8F8 },
    { id: 'pallet_flint_block',             name: '一托盘燧石块',     color: 0x4A4A4A },
    { id: 'pallet_feather_block',           name: '一托盘羽毛块',     color: 0xF0F0F0 },
    { id: 'pallet_flax_block',              name: '一托盘亚麻捆',     color: 0xD9C48A },

    // ===== 额外补充的原版存储块（无存储方块标签） =====
    { id: 'pallet_hay_block',               name: '一托盘干草块',     color: 0xE0C24A },
    { id: 'pallet_bone_block',              name: '一托盘骨块',       color: 0xE8E4CE },
    { id: 'pallet_slime_block',             name: '一托盘黏液块',     color: 0x7FD46A },
    { id: 'pallet_honey_block',             name: '一托盘蜜块',       color: 0xF0A93C },
    { id: 'pallet_dried_kelp_block',        name: '一托盘干海带块',   color: 0x3E3A2A },
    { id: 'pallet_nether_wart_block',       name: '一托盘下界疣块',   color: 0x7A1F1F },

    // ===== 建材方块（参考 harden.js 的硬化建材；已剔除坦克防御方块） =====
    { id: 'pallet_bricks',                  name: '一托盘砖块',       color: 0xA85B4A },
    { id: 'pallet_nether_bricks',           name: '一托盘下界砖',     color: 0x2E1A1F },
    { id: 'pallet_mud_bricks',              name: '一托盘泥砖',       color: 0x8A6E4B },
    { id: 'pallet_prismarine_bricks',       name: '一托盘海晶石砖',   color: 0x63A79A },
    { id: 'pallet_obsidian',                name: '一托盘黑曜石',     color: 0x1A1226 },
    { id: 'pallet_crying_obsidian',         name: '一托盘哭泣的黑曜石', color: 0x3A1E5E },
    { id: 'pallet_slag_brick',              name: '一托盘矿渣砖',     color: 0x5A5A50 },
    { id: 'pallet_slag_glass',              name: '一托盘矿渣玻璃',   color: 0x3A4A3A },
    { id: 'pallet_blastbrick',              name: '一托盘高炉砖',     color: 0x6B4A3A },
    { id: 'pallet_reinforced_blastbrick',   name: '一托盘强化高炉砖', color: 0x4A3A4A },
    { id: 'pallet_hempcrete',               name: '一托盘麻凝土',     color: 0x9A9A6A },
    { id: 'pallet_treated_wood',            name: '一托盘防腐木板',   color: 0x6B4A2A },
    { id: 'pallet_cinder_block',            name: '一托盘水泥砖块',   color: 0x4A4A4A },
    { id: 'pallet_industrial_iron_block',   name: '一托盘工业铁块',   color: 0x8A8A8A },
    { id: 'pallet_asphalt',                 name: '一托盘沥青混凝土', color: 0x2A2A2A },
    { id: 'pallet_concrete_leaded',         name: '一托盘镀铅混凝土', color: 0x7A7A85 },

    // ===== 结构中间件与常用单方块机器 =====
    { id: 'pallet_cokebrick',               name: '一托盘焦炉砖',       color: 0x3A2A22 },
    { id: 'pallet_light_engineering',       name: '一托盘轻型工程块',   color: 0xC8C8C0 },
    { id: 'pallet_heavy_engineering',       name: '一托盘重型工程块',   color: 0x8A8A92 },
    { id: 'pallet_rs_engineering',          name: '一托盘红石工程块',   color: 0xB03A2A },
    { id: 'pallet_reinforced_coke_brick',   name: '一托盘强化焦炭砖',   color: 0x3A3A44 },
    { id: 'pallet_steel_casing',            name: '一托盘钢质机壳',     color: 0xA8A8B0 },
    { id: 'pallet_copper_casing',           name: '一托盘铜机壳',       color: 0xE07A4F },
    { id: 'pallet_andesite_casing',         name: '一托盘安山机壳',     color: 0x8A8D8F },
    { id: 'pallet_brass_casing',            name: '一托盘黄铜机壳',     color: 0xE0B44C },
    { id: 'pallet_rotation_speed_controller', name: '一托盘转速控制器', color: 0x9AA0A6 },

    // ===== IE 板金属与绝缘玻璃 =====
    { id: 'pallet_sheetmetal_iron',         name: '一托盘铁板金属',   color: 0xE0E0E0 },
    { id: 'pallet_sheetmetal_steel',        name: '一托盘钢板金属',   color: 0xA8A8B0 },
    { id: 'pallet_sheetmetal_aluminum',     name: '一托盘铝板金属',   color: 0xE8ECEF },
    { id: 'pallet_sheetmetal_lead',         name: '一托盘铅板金属',   color: 0x6E6E80 },
    { id: 'pallet_sheetmetal_constantan',   name: '一托盘康铜板金属', color: 0xD9A06A },
    { id: 'pallet_sheetmetal_electrum',     name: '一托盘琥珀金板金属', color: 0xF7E07A },
    { id: 'pallet_sheetmetal_copper',       name: '一托盘铜板金属',   color: 0xE07A4F },
    { id: 'pallet_sheetmetal_gold',         name: '一托盘金板金属',   color: 0xFFE34D },
    { id: 'pallet_sheetmetal_nickel',       name: '一托盘镍板金属',   color: 0xE0E4C0 },
    { id: 'pallet_sheetmetal_silver',       name: '一托盘银板金属',   color: 0xE8E8EE },
    { id: 'pallet_sheetmetal_uranium',      name: '一托盘铀板金属',   color: 0x3FA33F },
    { id: 'pallet_insulating_glass',        name: '一托盘绝缘玻璃',   color: 0x9FD8E8 },

    // ===== MEK 能量感应矩阵与反应堆组件 =====
    { id: 'pallet_basic_induction_cell',       name: '一托盘基础感应元件',   color: 0x8A8A92 },
    { id: 'pallet_advanced_induction_cell',    name: '一托盘高级感应元件',   color: 0xC8A05A },
    { id: 'pallet_elite_induction_cell',       name: '一托盘精英感应元件',   color: 0x9A6AD8 },
    { id: 'pallet_ultimate_induction_cell',    name: '一托盘终极感应元件',   color: 0xE05A5A },
    { id: 'pallet_basic_induction_provider',   name: '一托盘基础感应供应器', color: 0x7A7A82 },
    { id: 'pallet_advanced_induction_provider', name: '一托盘高级感应供应器', color: 0xB89050 },
    { id: 'pallet_elite_induction_provider',   name: '一托盘精英感应供应器', color: 0x8A5AC8 },
    { id: 'pallet_ultimate_induction_provider', name: '一托盘终极感应供应器', color: 0xD04A4A },
    { id: 'pallet_electromagnetic_coil',       name: '一托盘电磁线圈',       color: 0xD8A02A },
    { id: 'pallet_saturating_condenser',       name: '一托盘饱和冷凝器',     color: 0x6AC8D8 },
    { id: 'pallet_pressure_disperser',         name: '一托盘分压元件',       color: 0x9AA0A6 },
    { id: 'pallet_fission_fuel_assembly',      name: '一托盘裂变燃料组件',   color: 0x4AC86A },

    // ===== Create 列车机壳、物品保险库与流体储罐 =====
    { id: 'pallet_railway_casing',          name: '一托盘列车机壳',   color: 0x8A6A4A },
    { id: 'pallet_item_vault',              name: '一托盘物品保险库', color: 0xA8752E },
    { id: 'pallet_fluid_tank',              name: '一托盘流体储罐',   color: 0xBFD9E6 },

    // ===== Vinery 26 种酒（8 合 1；仅供联合基地回收，不作为奖励或请求道具）=====
    { id: 'pallet_wine_red',                    name: '一托盘红葡萄酒',           color: 0x8E2432 },
    { id: 'pallet_wine_noir',                   name: '一托盘诺耶红葡萄酒',       color: 0x6E1A26 },
    { id: 'pallet_wine_strad',                  name: '一托盘Strad唱片白葡萄酒',  color: 0xD8CBA0 },
    { id: 'pallet_wine_cherry',                 name: '一托盘樱桃酒',             color: 0xA8263C },
    { id: 'pallet_wine_cristel',                name: '一托盘信徒葡萄酒',         color: 0x7A1F4A },
    { id: 'pallet_wine_lilitu',                 name: '一托盘Miss Lilitus红葡萄酒', color: 0x9B1F3A },
    { id: 'pallet_wine_jo_special_mixture',     name: '一托盘Jo\'s特调混合酒',    color: 0x4A2A6A },
    { id: 'pallet_wine_bolvar',                 name: '一托盘伯瓦尔什锦红葡萄酒', color: 0x8A3A2A },
    { id: 'pallet_wine_chorus',                 name: '一托盘紫颂果酒',           color: 0x8A4AA8 },
    { id: 'pallet_wine_magnetic',               name: '一托盘磁石葡萄酒',         color: 0xB03A3A },
    { id: 'pallet_wine_stal',                   name: '一托盘Stal唱片红葡萄酒',   color: 0x7A2A2A },
    { id: 'pallet_wine_chenet',                 name: '一托盘香奈红葡萄酒',       color: 0xA03050 },
    { id: 'pallet_wine_bottle_mojang_noir',     name: '一托盘“Mojang诺耶”红葡萄酒', color: 0x5A1420 },
    { id: 'pallet_wine_glowing',                name: '一托盘阳光白葡萄酒',       color: 0xF2E8A0 },
    { id: 'pallet_wine_solaris',                name: '一托盘阳光白葡萄酒(日耀)', color: 0xF0DFA8 },
    { id: 'pallet_wine_mellohi',                name: '一托盘Mellohi唱片白葡萄酒', color: 0xD8CFA8 },
    { id: 'pallet_wine_jellie',                 name: '一托盘Jellie猫咪葡萄酒',   color: 0xC8B090 },
    { id: 'pallet_wine_clark',                  name: '一托盘克拉克白葡萄酒',     color: 0xE0D8B0 },
    { id: 'pallet_wine_villagers_fright',       name: '一托盘“村民梦魇”',         color: 0xC8C8A0 },
    { id: 'pallet_wine_creepers_crush',         name: '一托盘“苦力怕的威压”',     color: 0x9AB04A },
    { id: 'pallet_wine_kelp_cider',             name: '一托盘海带苹果西打酒',     color: 0x6A8A4A },
    { id: 'pallet_wine_aegis',                  name: '一托盘神盾葡萄酒',         color: 0xD0C878 },
    { id: 'pallet_wine_eiswein',                name: '一托盘冰酒',               color: 0xC8E4F0 },
    { id: 'pallet_wine_apple_wine',             name: '一托盘苹果葡萄酒',         color: 0xD8B04A },
    { id: 'pallet_wine_apple_cider',            name: '一托盘苹果西打酒',         color: 0xC89A3A },
    { id: 'pallet_wine_mead',                   name: '一托盘蜂蜜酒',             color: 0xD8A828 }
];

StartupEvents.registry('item', event => {
    UDSD_PALLET_ITEMS.forEach(entry => {
        event.create(entry.id)
            .displayName(entry.name)
            .texture(`kubejs:item/${entry.id}`)
            .maxStackSize(64)
            .tooltip('§7便于运输的托盘货物')
            .tooltip('§7联合基地指定回收物资');
    });
});
