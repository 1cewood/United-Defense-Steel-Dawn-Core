// 文件名: server_scripts/recipes/pallet_recipes.js
// 功能: "一托盘XX块"物品的合成配方。
//
// 合成（两条路线，产物都是 1 个托盘）：
//   工作台无序合成：8 个对应方块 + 1 个包装底板（Create 纸板块 或 IE 纤维块，同一标签二选一）。
//   Create 工作盆 + 动力冲压机（不加热）：8 个对应方块 + 1 张 Create 纸板（create:cardboard）。
//   两者产物相同，但 Create 路线只需纸板物品（4 张纸板 = 1 纸板块），因此更廉价。
//
// 托盘吃标签输入：每个托盘注册一个 kubejs:pallet_input/<key> 标签，成员是该材料的
// 存储方块标签（或单个方块），因此同标签下不同模组的方块可以混用，例如
// 8 个铅块可以是 IE / MEK / SBW 任意组合。

// 标签 -> 分解时返还的方块（用于"同标签多物品"的托盘：任意来源的方块打成的托盘，
// 拆开统一返还该标签下的代表方块；这些方块本身互为标签等价物，不存在额外套利空间）。
const UDSD_PALLET_TAG_ITEMS = {
    'forge:storage_blocks/iron': 'minecraft:iron_block',
    'forge:storage_blocks/gold': 'minecraft:gold_block',
    'forge:storage_blocks/copper': 'minecraft:copper_block',
    'forge:storage_blocks/diamond': 'minecraft:diamond_block',
    'forge:storage_blocks/emerald': 'minecraft:emerald_block',
    'forge:storage_blocks/netherite': 'minecraft:netherite_block',
    'forge:storage_blocks/redstone': 'minecraft:redstone_block',
    'forge:storage_blocks/lapis': 'minecraft:lapis_block',
    'forge:storage_blocks/coal': 'minecraft:coal_block',
    'forge:storage_blocks/quartz': 'minecraft:quartz_block',
    'forge:storage_blocks/amethyst': 'minecraft:amethyst_block',
    'forge:storage_blocks/clay': 'minecraft:clay',
    'forge:storage_blocks/charcoal': 'mekanism:block_charcoal',
    'forge:storage_blocks/coal_coke': 'immersiveengineering:coke',
    'forge:storage_blocks/petcoke': 'immersivepetroleum:petcoke_block',
    'forge:storage_blocks/coal_petcoke': 'immersivepetroleum:petcoke_block',
    'forge:storage_blocks/fluorite': 'mekanism:block_fluorite',
    'forge:storage_blocks/refined_glowstone': 'mekanism:block_refined_glowstone',
    'forge:storage_blocks/refined_obsidian': 'mekanism:block_refined_obsidian',
    'forge:storage_blocks/pearl': 'alexscaves:block_of_pearl',
    'forge:storage_blocks/wax': 'immersivepetroleum:paraffin_wax_block',
    'forge:storage_blocks/wax/paraffin': 'immersivepetroleum:paraffin_wax_block',
    'forge:storage_blocks/certus_quartz': 'ae2:quartz_block',
    'forge:storage_blocks/aluminum': 'immersiveengineering:storage_aluminum',
    'forge:storage_blocks/bronze': 'mekanism:block_bronze',
    'forge:storage_blocks/constantan': 'immersiveengineering:storage_constantan',
    'forge:storage_blocks/electrum': 'immersiveengineering:storage_electrum',
    'forge:storage_blocks/nickel': 'immersiveengineering:storage_nickel',
    'forge:storage_blocks/osmium': 'mekanism:block_osmium',
    'forge:storage_blocks/tin': 'mekanism:block_tin',
    'forge:storage_blocks/zinc': 'create:zinc_block',
    'forge:storage_blocks/andesite_alloy': 'create:andesite_alloy_block',
    'forge:storage_blocks/brass': 'create:brass_block',
    'forge:storage_blocks/tungsten': 'superbwarfare:tungsten_block',
    'forge:storage_blocks/scheelite': 'superbwarfare:tungsten_block',
    'forge:storage_blocks/lead': 'immersiveengineering:storage_lead',
    'forge:storage_blocks/steel': 'immersiveengineering:storage_steel',
    'forge:storage_blocks/silver': 'immersiveengineering:storage_silver',
    'forge:storage_blocks/uranium': 'immersiveengineering:storage_uranium'
};

const UDSD_PALLETS = [
    // key, 托盘物品, 输入（存储方块标签或方块 id）
    { key: 'iron_block',              item: 'kubejs:pallet_iron_block',              inputs: ['#forge:storage_blocks/iron'] },
    { key: 'gold_block',              item: 'kubejs:pallet_gold_block',              inputs: ['#forge:storage_blocks/gold'] },
    { key: 'copper_block',            item: 'kubejs:pallet_copper_block',            inputs: ['#forge:storage_blocks/copper'] },
    { key: 'diamond_block',           item: 'kubejs:pallet_diamond_block',           inputs: ['#forge:storage_blocks/diamond'] },
    { key: 'emerald_block',           item: 'kubejs:pallet_emerald_block',           inputs: ['#forge:storage_blocks/emerald'] },
    { key: 'netherite_block',         item: 'kubejs:pallet_netherite_block',         inputs: ['#forge:storage_blocks/netherite'] },
    { key: 'redstone_block',          item: 'kubejs:pallet_redstone_block',          inputs: ['#forge:storage_blocks/redstone'] },
    { key: 'lapis_block',             item: 'kubejs:pallet_lapis_block',             inputs: ['#forge:storage_blocks/lapis'] },
    { key: 'coal_block',              item: 'kubejs:pallet_coal_block',              inputs: ['#forge:storage_blocks/coal'] },
    { key: 'quartz_block',            item: 'kubejs:pallet_quartz_block',            inputs: ['#forge:storage_blocks/quartz'] },
    { key: 'amethyst_block',          item: 'kubejs:pallet_amethyst_block',          inputs: ['#forge:storage_blocks/amethyst'] },
    { key: 'clay',                    item: 'kubejs:pallet_clay',                    inputs: ['#forge:storage_blocks/clay'] },
    { key: 'charcoal_block',          item: 'kubejs:pallet_charcoal_block',          inputs: ['#forge:storage_blocks/charcoal'] },
    { key: 'coal_coke_block',         item: 'kubejs:pallet_coal_coke_block',         inputs: ['#forge:storage_blocks/coal_coke'] },
    // 石油焦块同时注册在 coal_petcoke 与 petcoke 两个标签下，两个都收。
    { key: 'petcoke_block',           item: 'kubejs:pallet_petcoke_block',           inputs: ['#forge:storage_blocks/petcoke', '#forge:storage_blocks/coal_petcoke'] },
    { key: 'fluorite_block',          item: 'kubejs:pallet_fluorite_block',          inputs: ['#forge:storage_blocks/fluorite'] },
    { key: 'refined_glowstone_block', item: 'kubejs:pallet_refined_glowstone_block', inputs: ['#forge:storage_blocks/refined_glowstone'] },
    { key: 'refined_obsidian_block',  item: 'kubejs:pallet_refined_obsidian_block',  inputs: ['#forge:storage_blocks/refined_obsidian'] },
    { key: 'pearl_block',             item: 'kubejs:pallet_pearl_block',             inputs: ['#forge:storage_blocks/pearl'] },
    // 石蜡块同时注册在 wax 与 wax/paraffin 下，两个都收。
    { key: 'paraffin_wax_block',      item: 'kubejs:pallet_paraffin_wax_block',      inputs: ['#forge:storage_blocks/wax', '#forge:storage_blocks/wax/paraffin'] },
    { key: 'certus_quartz_block',     item: 'kubejs:pallet_certus_quartz_block',     inputs: ['#forge:storage_blocks/certus_quartz'] },

    { key: 'aluminum_block',          item: 'kubejs:pallet_aluminum_block',          inputs: ['#forge:storage_blocks/aluminum'] },
    { key: 'bronze_block',            item: 'kubejs:pallet_bronze_block',            inputs: ['#forge:storage_blocks/bronze'] },
    { key: 'constantan_block',        item: 'kubejs:pallet_constantan_block',        inputs: ['#forge:storage_blocks/constantan'] },
    { key: 'electrum_block',          item: 'kubejs:pallet_electrum_block',          inputs: ['#forge:storage_blocks/electrum'] },
    { key: 'nickel_block',            item: 'kubejs:pallet_nickel_block',            inputs: ['#forge:storage_blocks/nickel'] },
    { key: 'osmium_block',            item: 'kubejs:pallet_osmium_block',            inputs: ['#forge:storage_blocks/osmium'] },
    { key: 'tin_block',               item: 'kubejs:pallet_tin_block',               inputs: ['#forge:storage_blocks/tin'] },
    { key: 'zinc_block',              item: 'kubejs:pallet_zinc_block',              inputs: ['#forge:storage_blocks/zinc'] },
    { key: 'andesite_alloy_block',    item: 'kubejs:pallet_andesite_alloy_block',    inputs: ['#forge:storage_blocks/andesite_alloy'] },
    { key: 'brass_block',             item: 'kubejs:pallet_brass_block',             inputs: ['#forge:storage_blocks/brass'] },
    // 钨块同时注册在 tungsten 与 scheelite 下，两个都收。
    { key: 'tungsten_block',          item: 'kubejs:pallet_tungsten_block',          inputs: ['#forge:storage_blocks/tungsten', '#forge:storage_blocks/scheelite'] },
    // SBW 自建命名空间的硬质合金标签（其中指向 dreamaticvoyage 的条目是失效的可选引用）。
    // SBW 的硬质合金块没有子标签（它只在 forge:storage_blocks 根标签里），因此直接写方块 id。
    { key: 'cemented_carbide_block',  item: 'kubejs:pallet_cemented_carbide_block',  inputs: ['superbwarfare:cemented_carbide_block'] },

    { key: 'lead_block',              item: 'kubejs:pallet_lead_block',              inputs: ['#forge:storage_blocks/lead'] },
    { key: 'steel_block',             item: 'kubejs:pallet_steel_block',             inputs: ['#forge:storage_blocks/steel'] },
    { key: 'silver_block',            item: 'kubejs:pallet_silver_block',            inputs: ['#forge:storage_blocks/silver'] },
    { key: 'uranium_block',           item: 'kubejs:pallet_uranium_block',           inputs: ['#forge:storage_blocks/uranium'] },
    { key: 'neodymium_azure',         item: 'kubejs:pallet_azure_neodymium_block',   inputs: ['alexscaves:block_of_azure_neodymium'] },
    { key: 'neodymium_scarlet',       item: 'kubejs:pallet_scarlet_neodymium_block', inputs: ['alexscaves:block_of_scarlet_neodymium'] },

    { key: 'soap_block',              item: 'kubejs:pallet_soap_block',              inputs: ['supplementaries:soap_block'] },
    { key: 'sugar_block',             item: 'kubejs:pallet_sugar_block',             inputs: ['supplementaries:sugar_cube'] },
    { key: 'flint_block',             item: 'kubejs:pallet_flint_block',             inputs: ['supplementaries:flint_block'] },
    { key: 'feather_block',           item: 'kubejs:pallet_feather_block',           inputs: ['supplementaries:feather_block'] },
    { key: 'flax_block',              item: 'kubejs:pallet_flax_block',              inputs: ['supplementaries:flax_block'] },

    { key: 'hay_block',               item: 'kubejs:pallet_hay_block',               inputs: ['minecraft:hay_block'] },
    { key: 'bone_block',              item: 'kubejs:pallet_bone_block',              inputs: ['minecraft:bone_block'] },
    { key: 'slime_block',             item: 'kubejs:pallet_slime_block',             inputs: ['minecraft:slime_block'] },
    { key: 'honey_block',             item: 'kubejs:pallet_honey_block',             inputs: ['minecraft:honey_block'] },
    { key: 'dried_kelp_block',        item: 'kubejs:pallet_dried_kelp_block',        inputs: ['minecraft:dried_kelp_block'] },
    { key: 'nether_wart_block',       item: 'kubejs:pallet_nether_wart_block',       inputs: ['minecraft:nether_wart_block'] },

    // ===== 建材方块（参考 harden.js 的硬化建材；不含坦克防御方块） =====
    { key: 'bricks',                  item: 'kubejs:pallet_bricks',                  inputs: ['minecraft:bricks'] },
    { key: 'nether_bricks',           item: 'kubejs:pallet_nether_bricks',           inputs: ['minecraft:nether_bricks'] },
    { key: 'mud_bricks',              item: 'kubejs:pallet_mud_bricks',              inputs: ['minecraft:mud_bricks'] },
    { key: 'prismarine_bricks',       item: 'kubejs:pallet_prismarine_bricks',       inputs: ['minecraft:prismarine_bricks'] },
    { key: 'obsidian',                item: 'kubejs:pallet_obsidian',                inputs: ['minecraft:obsidian'] },
    { key: 'crying_obsidian',         item: 'kubejs:pallet_crying_obsidian',         inputs: ['minecraft:crying_obsidian'] },
    { key: 'slag_brick',              item: 'kubejs:pallet_slag_brick',              inputs: ['immersiveengineering:slag_brick'] },
    { key: 'slag_glass',              item: 'kubejs:pallet_slag_glass',              inputs: ['immersiveengineering:slag_glass'] },
    { key: 'blastbrick',              item: 'kubejs:pallet_blastbrick',              inputs: ['immersiveengineering:blastbrick'] },
    { key: 'reinforced_blastbrick',   item: 'kubejs:pallet_reinforced_blastbrick',   inputs: ['immersiveengineering:blastbrick_reinforced'] },
    { key: 'hempcrete',               item: 'kubejs:pallet_hempcrete',               inputs: ['immersiveengineering:hempcrete'] },
    { key: 'treated_wood',            item: 'kubejs:pallet_treated_wood',            inputs: ['immersiveengineering:treated_wood_packaged'] },
    { key: 'cinder_block',            item: 'kubejs:pallet_cinder_block',            inputs: ['alexscaves:cinder_block'] },
    { key: 'industrial_iron_block',   item: 'kubejs:pallet_industrial_iron_block',   inputs: ['create:industrial_iron_block'] },
    { key: 'asphalt',                 item: 'kubejs:pallet_asphalt',                 inputs: ['immersivepetroleum:asphalt'] },
    { key: 'concrete_leaded',         item: 'kubejs:pallet_concrete_leaded',         inputs: ['immersiveengineering:concrete_leaded'] },

    // ===== 结构中间件与常用单方块机器 =====
    { key: 'cokebrick',               item: 'kubejs:pallet_cokebrick',               inputs: ['immersiveengineering:cokebrick'] },
    { key: 'light_engineering',       item: 'kubejs:pallet_light_engineering',       inputs: ['immersiveengineering:light_engineering'] },
    { key: 'heavy_engineering',       item: 'kubejs:pallet_heavy_engineering',       inputs: ['immersiveengineering:heavy_engineering'] },
    { key: 'rs_engineering',          item: 'kubejs:pallet_rs_engineering',          inputs: ['immersiveengineering:rs_engineering'] },
    { key: 'reinforced_coke_brick',   item: 'kubejs:pallet_reinforced_coke_brick',   inputs: ['immersivetechnology:reinforced_coke_brick'] },
    { key: 'steel_casing',            item: 'kubejs:pallet_steel_casing',            inputs: ['mekanism:steel_casing'] },
    { key: 'copper_casing',           item: 'kubejs:pallet_copper_casing',           inputs: ['create:copper_casing'] },
    { key: 'andesite_casing',         item: 'kubejs:pallet_andesite_casing',         inputs: ['create:andesite_casing'] },
    { key: 'brass_casing',            item: 'kubejs:pallet_brass_casing',            inputs: ['create:brass_casing'] },
    { key: 'rotation_speed_controller', item: 'kubejs:pallet_rotation_speed_controller', inputs: ['create:rotation_speed_controller'] },

    // ===== IE 板金属与绝缘玻璃 =====
    { key: 'sheetmetal_iron',         item: 'kubejs:pallet_sheetmetal_iron',         inputs: ['immersiveengineering:sheetmetal_iron'] },
    { key: 'sheetmetal_steel',        item: 'kubejs:pallet_sheetmetal_steel',        inputs: ['immersiveengineering:sheetmetal_steel'] },
    { key: 'sheetmetal_aluminum',     item: 'kubejs:pallet_sheetmetal_aluminum',     inputs: ['immersiveengineering:sheetmetal_aluminum'] },
    { key: 'sheetmetal_lead',         item: 'kubejs:pallet_sheetmetal_lead',         inputs: ['immersiveengineering:sheetmetal_lead'] },
    { key: 'sheetmetal_constantan',   item: 'kubejs:pallet_sheetmetal_constantan',   inputs: ['immersiveengineering:sheetmetal_constantan'] },
    { key: 'sheetmetal_electrum',     item: 'kubejs:pallet_sheetmetal_electrum',     inputs: ['immersiveengineering:sheetmetal_electrum'] },
    { key: 'sheetmetal_copper',       item: 'kubejs:pallet_sheetmetal_copper',       inputs: ['immersiveengineering:sheetmetal_copper'] },
    { key: 'sheetmetal_gold',         item: 'kubejs:pallet_sheetmetal_gold',         inputs: ['immersiveengineering:sheetmetal_gold'] },
    { key: 'sheetmetal_nickel',       item: 'kubejs:pallet_sheetmetal_nickel',       inputs: ['immersiveengineering:sheetmetal_nickel'] },
    { key: 'sheetmetal_silver',       item: 'kubejs:pallet_sheetmetal_silver',       inputs: ['immersiveengineering:sheetmetal_silver'] },
    { key: 'sheetmetal_uranium',      item: 'kubejs:pallet_sheetmetal_uranium',      inputs: ['immersiveengineering:sheetmetal_uranium'] },
    { key: 'insulating_glass',        item: 'kubejs:pallet_insulating_glass',        inputs: ['immersiveengineering:insulating_glass'] },

    // ===== MEK 能量感应矩阵与反应堆组件 =====
    { key: 'basic_induction_cell',        item: 'kubejs:pallet_basic_induction_cell',        inputs: ['mekanism:basic_induction_cell'] },
    { key: 'advanced_induction_cell',     item: 'kubejs:pallet_advanced_induction_cell',     inputs: ['mekanism:advanced_induction_cell'] },
    { key: 'elite_induction_cell',        item: 'kubejs:pallet_elite_induction_cell',        inputs: ['mekanism:elite_induction_cell'] },
    { key: 'ultimate_induction_cell',     item: 'kubejs:pallet_ultimate_induction_cell',     inputs: ['mekanism:ultimate_induction_cell'] },
    { key: 'basic_induction_provider',    item: 'kubejs:pallet_basic_induction_provider',    inputs: ['mekanism:basic_induction_provider'] },
    { key: 'advanced_induction_provider', item: 'kubejs:pallet_advanced_induction_provider', inputs: ['mekanism:advanced_induction_provider'] },
    { key: 'elite_induction_provider',    item: 'kubejs:pallet_elite_induction_provider',    inputs: ['mekanism:elite_induction_provider'] },
    { key: 'ultimate_induction_provider', item: 'kubejs:pallet_ultimate_induction_provider', inputs: ['mekanism:ultimate_induction_provider'] },
    { key: 'electromagnetic_coil',        item: 'kubejs:pallet_electromagnetic_coil',        inputs: ['mekanismgenerators:electromagnetic_coil'] },
    { key: 'saturating_condenser',        item: 'kubejs:pallet_saturating_condenser',        inputs: ['mekanismgenerators:saturating_condenser'] },
    { key: 'pressure_disperser',          item: 'kubejs:pallet_pressure_disperser',          inputs: ['mekanism:pressure_disperser'] },
    { key: 'fission_fuel_assembly',       item: 'kubejs:pallet_fission_fuel_assembly',       inputs: ['mekanismgenerators:fission_fuel_assembly'] },

    // ===== Create 列车机壳与物品保险库 =====
    { key: 'railway_casing',          item: 'kubejs:pallet_railway_casing',          inputs: ['create:railway_casing'] },
    { key: 'item_vault',              item: 'kubejs:pallet_item_vault',              inputs: ['create:item_vault'] },
    { key: 'fluid_tank',              item: 'kubejs:pallet_fluid_tank',              inputs: ['create:fluid_tank'] },

    // ===== Vinery 26 种酒（8 合 1）=====
    // 酒在 Vinery 里是【可放置的方块物品】，但配方仍以物品 id 直接参与，
    // 不需要方块形态，因此 inputs 直接写酒 id（非标签）。
    // 这些托盘【只收不发】：不进入 00_udsd_pallet_reward_pool.js 的任何奖励池，
    // 也不作为任务请求道具；只有战地回收车会收（计分见 dailyjob.js 类别 9）。
    { key: 'wine_red',                item: 'kubejs:pallet_wine_red',                inputs: ['vinery:red_wine'] },
    { key: 'wine_noir',               item: 'kubejs:pallet_wine_noir',               inputs: ['vinery:noir_wine'] },
    { key: 'wine_strad',              item: 'kubejs:pallet_wine_strad',              inputs: ['vinery:strad_wine'] },
    { key: 'wine_cherry',             item: 'kubejs:pallet_wine_cherry',             inputs: ['vinery:cherry_wine'] },
    { key: 'wine_cristel',            item: 'kubejs:pallet_wine_cristel',            inputs: ['vinery:cristel_wine'] },
    { key: 'wine_lilitu',             item: 'kubejs:pallet_wine_lilitu',             inputs: ['vinery:lilitu_wine'] },
    { key: 'wine_jo_special_mixture', item: 'kubejs:pallet_wine_jo_special_mixture', inputs: ['vinery:jo_special_mixture'] },
    { key: 'wine_bolvar',             item: 'kubejs:pallet_wine_bolvar',             inputs: ['vinery:bolvar_wine'] },
    { key: 'wine_chorus',             item: 'kubejs:pallet_wine_chorus',             inputs: ['vinery:chorus_wine'] },
    { key: 'wine_magnetic',           item: 'kubejs:pallet_wine_magnetic',           inputs: ['vinery:magnetic_wine'] },
    { key: 'wine_stal',               item: 'kubejs:pallet_wine_stal',               inputs: ['vinery:stal_wine'] },
    { key: 'wine_chenet',             item: 'kubejs:pallet_wine_chenet',             inputs: ['vinery:chenet_wine'] },
    { key: 'wine_bottle_mojang_noir', item: 'kubejs:pallet_wine_bottle_mojang_noir', inputs: ['vinery:bottle_mojang_noir'] },
    { key: 'wine_glowing',            item: 'kubejs:pallet_wine_glowing',            inputs: ['vinery:glowing_wine'] },
    { key: 'wine_solaris',            item: 'kubejs:pallet_wine_solaris',            inputs: ['vinery:solaris_wine'] },
    { key: 'wine_mellohi',            item: 'kubejs:pallet_wine_mellohi',            inputs: ['vinery:mellohi_wine'] },
    { key: 'wine_jellie',             item: 'kubejs:pallet_wine_jellie',             inputs: ['vinery:jellie_wine'] },
    { key: 'wine_clark',              item: 'kubejs:pallet_wine_clark',              inputs: ['vinery:clark_wine'] },
    { key: 'wine_villagers_fright',   item: 'kubejs:pallet_wine_villagers_fright',   inputs: ['vinery:villagers_fright'] },
    { key: 'wine_creepers_crush',     item: 'kubejs:pallet_wine_creepers_crush',     inputs: ['vinery:creepers_crush'] },
    { key: 'wine_kelp_cider',         item: 'kubejs:pallet_wine_kelp_cider',         inputs: ['vinery:kelp_cider'] },
    { key: 'wine_aegis',              item: 'kubejs:pallet_wine_aegis',              inputs: ['vinery:aegis_wine'] },
    { key: 'wine_eiswein',            item: 'kubejs:pallet_wine_eiswein',            inputs: ['vinery:eiswein'] },
    { key: 'wine_apple_wine',         item: 'kubejs:pallet_wine_apple_wine',         inputs: ['vinery:apple_wine'] },
    { key: 'wine_apple_cider',        item: 'kubejs:pallet_wine_apple_cider',        inputs: ['vinery:apple_cider'] },
    { key: 'wine_mead',               item: 'kubejs:pallet_wine_mead',               inputs: ['vinery:mead'] }
];

// 托盘 -> 拆包后的代表方块（与分解配方的返还物一致）。
// 供计分系统使用：不定项回收车按"1 托盘 = 8 个代表方块"给分，等价于金属块的自动拆包。
global.udsdPalletRefundBlocks = {};
UDSD_PALLETS.forEach(pallet => {
    const refund = pallet.inputs
        .map(x => String(x).startsWith('#') ? UDSD_PALLET_TAG_ITEMS[String(x).slice(1)] : String(x))
        .filter(Boolean)[0];
    if (refund) global.udsdPalletRefundBlocks[pallet.item] = refund;
});

ServerEvents.tags('item', event => {
    // 包装底板：Create 纸板块 与 IE 纤维块 等价。
    event.add('kubejs:pallet_base', [
        'create:cardboard_block',
        'immersiveengineering:fiberboard'
    ]);

    // 每个托盘一个输入标签；成员可以是存储方块标签（嵌套引用）或具体方块。
    UDSD_PALLETS.forEach(pallet => {
        event.add(`kubejs:pallet_input/${pallet.key}`, pallet.inputs);
    });
});

ServerEvents.recipes(event => {
    UDSD_PALLETS.forEach(pallet => {
        const blockTag = `#kubejs:pallet_input/${pallet.key}`;

        // 1) 工作台无序合成：8 个对应方块 + 1 个包装底板。
        //    这里显式列 8 条相同标签，等价于要求 8 个满足该标签的方块。
        const grid = [];
        for (let i = 0; i < 8; i++) grid.push(blockTag);
        grid.push('#kubejs:pallet_base');
        event.shapeless(pallet.item, grid).id(`kubejs:pallet/${pallet.key}_craft`);

        // 2) Create 工作盆 + 动力冲压机（不加热）：8 个对应方块 + 1 张机械动力纸板。
        //    Create 打包更廉价：只消耗纸板物品（4 张纸板才合成 1 个纸板块），不必用整块底板。
        event.recipes.create.compacting(
            pallet.item,
            [`8x ${blockTag}`, 'create:cardboard']
        ).id(`kubejs:pallet/${pallet.key}_compacting`);

        // 3) 工作台分解：1 托盘 -> 8 个对应方块，包装底板不返还。
        const refund = pallet.inputs
            .map(x => String(x).startsWith('#') ? UDSD_PALLET_TAG_ITEMS[String(x).slice(1)] : String(x))
            .filter(Boolean)[0];
        if (refund) {
            event.shapeless(`8x ${refund}`, pallet.item).id(`kubejs:pallet/${pallet.key}_uncraft`);
        }
    });
});
