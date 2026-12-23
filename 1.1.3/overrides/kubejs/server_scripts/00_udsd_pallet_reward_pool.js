// priority: 0
// 文件名: server_scripts/00_udsd_pallet_reward_pool.js
// 功能: 「联合基地指定回收物资」统一奖励池 —— 一托盘XX块（103）+ 包装流体（20），共 123 项。
//       供 dailyjob / 物资车 / endgame / hit / homecheck / news 按难度与概率投放。
//
// 为什么单独成池：把 122 项直接塞进各奖励表会把表稀释到 40% 以上，而且奖励表是等概率的，
// 无法表达"概率极低""每次最多 N 个""箱子已满就不再追加"这类规则。
//
// 稀有度分档（托盘与包装流体统一使用同一套 常见/中等/稀有）：
//   常见 56 项 / 中等 50 项 / 稀有 17 项
// 多档托盘池按条目等概率合并。普通奖励改用下方的独立单件池。
// 交易计价和求援车提交要求继续使用原托盘目录。
//
// 本文件必须以 00_ 前缀先于使用方加载；使用方都应加 typeof 保护。

const UDSD_RECYCLABLE_COMMON = [
    // ---- 托盘：基础方块与廉价建材 ----
    'kubejs:pallet_clay', 'kubejs:pallet_coal_block', 'kubejs:pallet_charcoal_block', 'kubejs:pallet_coal_coke_block',
    'kubejs:pallet_gold_block', 'kubejs:pallet_redstone_block', 'kubejs:pallet_flint_block', 'kubejs:pallet_feather_block',
    'kubejs:pallet_flax_block', 'kubejs:pallet_soap_block', 'kubejs:pallet_sugar_block', 'kubejs:pallet_hay_block',
    'kubejs:pallet_bone_block', 'kubejs:pallet_dried_kelp_block', 'kubejs:pallet_nether_wart_block',
    'kubejs:pallet_andesite_alloy_block', 'kubejs:pallet_emerald_block',
    'kubejs:pallet_bricks', 'kubejs:pallet_nether_bricks', 'kubejs:pallet_mud_bricks', 'kubejs:pallet_obsidian',
    'kubejs:pallet_crying_obsidian', 'kubejs:pallet_slag_brick', 'kubejs:pallet_slag_glass', 'kubejs:pallet_blastbrick',
    'kubejs:pallet_hempcrete', 'kubejs:pallet_treated_wood', 'kubejs:pallet_cinder_block',
    'kubejs:pallet_industrial_iron_block', 'kubejs:pallet_asphalt',
    'kubejs:pallet_cokebrick', 'kubejs:pallet_andesite_casing', 'kubejs:pallet_copper_casing', 'kubejs:pallet_steel_casing',
    'kubejs:pallet_sheetmetal_iron', 'kubejs:pallet_sheetmetal_steel', 'kubejs:pallet_sheetmetal_aluminum',
    'kubejs:pallet_sheetmetal_lead', 'kubejs:pallet_sheetmetal_constantan', 'kubejs:pallet_sheetmetal_electrum',
    'kubejs:pallet_sheetmetal_copper', 'kubejs:pallet_sheetmetal_gold', 'kubejs:pallet_sheetmetal_nickel',
    'kubejs:pallet_sheetmetal_silver', 'kubejs:pallet_sheetmetal_uranium',
    'kubejs:pallet_railway_casing', 'kubejs:pallet_item_vault', 'kubejs:pallet_fluid_tank',
    // ---- 包装流体：常见档 ----
    'kubejs:packaged_distilled_water', 'kubejs:packaged_brine', 'kubejs:packaged_creosote', 'kubejs:packaged_seed_oil',
    'kubejs:packaged_bioethanol', 'kubejs:packaged_nutritional_paste', 'kubejs:packaged_ethene', 'kubejs:packaged_lubricant'
];

const UDSD_RECYCLABLE_MEDIUM = [
    // ---- 托盘：金属块与中阶结构件 ----
    'kubejs:pallet_iron_block', 'kubejs:pallet_copper_block', 'kubejs:pallet_lapis_block', 'kubejs:pallet_quartz_block',
    'kubejs:pallet_amethyst_block', 'kubejs:pallet_zinc_block', 'kubejs:pallet_tin_block', 'kubejs:pallet_lead_block',
    'kubejs:pallet_aluminum_block', 'kubejs:pallet_nickel_block', 'kubejs:pallet_osmium_block',
    'kubejs:pallet_paraffin_wax_block', 'kubejs:pallet_slime_block', 'kubejs:pallet_tungsten_block',
    'kubejs:pallet_certus_quartz_block', 'kubejs:pallet_petcoke_block', 'kubejs:pallet_fluorite_block',
    'kubejs:pallet_bronze_block', 'kubejs:pallet_constantan_block', 'kubejs:pallet_electrum_block',
    'kubejs:pallet_brass_block', 'kubejs:pallet_steel_block', 'kubejs:pallet_silver_block', 'kubejs:pallet_uranium_block',
    'kubejs:pallet_honey_block', 'kubejs:pallet_azure_neodymium_block', 'kubejs:pallet_scarlet_neodymium_block',
    'kubejs:pallet_prismarine_bricks', 'kubejs:pallet_concrete_leaded', 'kubejs:pallet_reinforced_blastbrick',
    'kubejs:pallet_light_engineering', 'kubejs:pallet_heavy_engineering', 'kubejs:pallet_rs_engineering',
    'kubejs:pallet_reinforced_coke_brick', 'kubejs:pallet_brass_casing', 'kubejs:pallet_rotation_speed_controller',
    'kubejs:pallet_insulating_glass',
    // 感应类托盘分档：基础元件/供应器在中等档，高级及以上在稀有档（见 UDSD_RECYCLABLE_RARE）。
    'kubejs:pallet_basic_induction_cell', 'kubejs:pallet_basic_induction_provider',
    'kubejs:pallet_electromagnetic_coil',
    'kubejs:pallet_saturating_condenser', 'kubejs:pallet_pressure_disperser', 'kubejs:pallet_fission_fuel_assembly',
    // ---- 包装流体：中等档 ----
    'kubejs:packaged_naphtha', 'kubejs:packaged_kerosene', 'kubejs:packaged_gasoline', 'kubejs:packaged_diesel',
    'kubejs:packaged_ethanol', 'kubejs:packaged_sulfuric_acid', 'kubejs:packaged_redstone_acid'
];

const UDSD_RECYCLABLE_RARE = [
    // ---- 托盘：稀有块 ----
    'kubejs:pallet_diamond_block', 'kubejs:pallet_netherite_block', 'kubejs:pallet_refined_obsidian_block',
    'kubejs:pallet_cemented_carbide_block', 'kubejs:pallet_refined_glowstone_block', 'kubejs:pallet_pearl_block',
    // ---- 托盘：高级及以上的感应元件 / 感应供应器（稀有度只影响投放，回收基础分统一0.2）----
    'kubejs:pallet_advanced_induction_cell', 'kubejs:pallet_elite_induction_cell',
    'kubejs:pallet_ultimate_induction_cell',
    'kubejs:pallet_advanced_induction_provider', 'kubejs:pallet_elite_induction_provider',
    'kubejs:pallet_ultimate_induction_provider',
    // ---- 包装流体：稀有档 ----
    'kubejs:packaged_hydrofluoric_acid', 'kubejs:packaged_hydrogen_chloride', 'kubejs:packaged_acetaldehyde',
    'kubejs:packaged_napalm', 'kubejs:packaged_high_cetane_diesel'
];

global.udsdRecyclableRewardTiers = {
    common: UDSD_RECYCLABLE_COMMON,
    medium: UDSD_RECYCLABLE_MEDIUM,
    rare: UDSD_RECYCLABLE_RARE
};
global.udsdRecyclableRewardAll = [].concat(
    UDSD_RECYCLABLE_COMMON, UDSD_RECYCLABLE_MEDIUM, UDSD_RECYCLABLE_RARE
);

// 普通补给和正式袭击共用单件白名单。只在发奖时查拆包表，避免依赖配方脚本加载顺序。
// 不抽整托、流体包、感应元件/供应器、反应堆部件和下界合金块。
const UDSD_NORMAL_SINGLE_COMMON = [
    'coal_block', 'redstone_block', 'andesite_alloy_block', 'bricks', 'obsidian',
    'slag_brick', 'slag_glass', 'blastbrick', 'treated_wood', 'industrial_iron_block',
    'cokebrick', 'andesite_casing', 'copper_casing', 'steel_casing', 'sheetmetal_iron',
    'sheetmetal_steel', 'sheetmetal_aluminum', 'sheetmetal_copper', 'item_vault', 'fluid_tank'
];
const UDSD_NORMAL_SINGLE_MEDIUM = [
    'iron_block', 'copper_block', 'lapis_block', 'quartz_block', 'zinc_block',
    'tin_block', 'lead_block', 'aluminum_block', 'osmium_block', 'brass_block',
    'steel_block', 'light_engineering', 'brass_casing'
];
// 稀有档仍占 1%。给一小组洞穴原料，避免直接发整块高价值矿物。
const UDSD_NORMAL_SINGLE_RARE = [
    ['alexscaves:marine_snow', 4, 12],
    ['alexscaves:pearl', 1, 3],
    ['alexscaves:moth_dust', 4, 10],
    ['alexscaves:sea_glass_shards', 4, 10],
    ['alexscaves:bioluminesscence', 2, 6],
    ['alexscaves:pewen_sap', 2, 6]
];

global.udsdRollNormalSingleReward = function () {
    let roll = Math.random();
    if (roll < 0.01) {
        let rare = UDSD_NORMAL_SINGLE_RARE[Math.floor(Math.random() * UDSD_NORMAL_SINGLE_RARE.length)];
        return { id: rare[0], Count: rare[1] + Math.floor(Math.random() * (rare[2] - rare[1] + 1)) };
    }
    let pool = roll < 0.25 ? UDSD_NORMAL_SINGLE_MEDIUM : UDSD_NORMAL_SINGLE_COMMON;
    let suffix = pool[Math.floor(Math.random() * pool.length)];
    let refunds = global.udsdPalletRefundBlocks;
    let id = refunds && refunds['kubejs:pallet_' + suffix];
    return { id: id || 'minecraft:iron_ingot', Count: 1 };
};

// 从指定档位池里抽一项回收物资，返回 { id, Count }（抽不到返回 null）。
global.udsdRollRecyclableReward = function (tiers, minCount, maxCount) {
    const pools = global.udsdRecyclableRewardTiers;
    if (!pools) return null;
    let pool = [];
    (tiers || ['common']).forEach(tier => { if (pools[tier]) pool = pool.concat(pools[tier]); });
    if (pool.length <= 0) return null;
    const id = pool[Math.floor(Math.random() * pool.length)];
    const min = Math.max(1, Number(minCount) || 1);
    const max = Math.max(min, Number(maxCount) || min);
    const count = min + Math.floor(Math.random() * (max - min + 1));
    return { id: id, Count: count };
};

// 先掷概率再抽；未命中返回 null。
global.udsdTryRecyclableReward = function (chance, tiers, minCount, maxCount) {
    if (Math.random() >= Number(chance)) return null;
    return global.udsdRollRecyclableReward(tiers, minCount, maxCount);
};

// 兼容旧名（托盘专用时期的调用写法）。
global.udsdPalletRewardTiers = global.udsdRecyclableRewardTiers;
global.udsdPalletRewardAll = global.udsdRecyclableRewardAll;
global.udsdRollPalletReward = global.udsdRollRecyclableReward;
global.udsdTryPalletReward = global.udsdTryRecyclableReward;

// 包装流体回收基础单价统一0.1；回收车按具体ID查目录，不再使用旧分类单价。
// 保留此全局单价表供脚本引用，其他任务的稀有度与奖励投放不变。
global.udsdRecyclableFluidScores = {};
global.udsdRecyclableRewardAll.forEach(id => {
    if (String(id).indexOf('kubejs:packaged_') === 0) global.udsdRecyclableFluidScores[id] = 0.1;
});
