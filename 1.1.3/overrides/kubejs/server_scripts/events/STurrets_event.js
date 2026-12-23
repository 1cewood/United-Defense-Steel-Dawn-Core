// priority: -100
// 文件名: server_scripts/STurrets_event.js
// 功能: Silence's Turrets 在“统合防御：钢铁晨曦”中的完整整合逻辑
// 目标：核心科技树、工业化炮塔制造、科技回收、难度抽奖、真菌截击风险事件。
// 注意：所有新增 S炮塔逻辑集中在本文件，不修改 tactical_items_logic.js / trade.js 等既有脚本。

const ST_VOUCHER = 'kubejs:st_defense_industry_voucher';
const ST_SCRAP = 'kubejs:st_turret_recovery_scrap';
const ST_RECOVERY_CRATE = 'kubejs:st_technology_recovery_crate';

// 科技回收箱允许青钕锭/赤钕锭混用。
ServerEvents.tags('item', event => {
    event.add('kubejs:st_neodymium_ingots', [
        'alexscaves:azure_neodymium_ingot',
        'alexscaves:scarlet_neodymium_ingot'
    ]);
});

// ======================================================
// 1. 防御工业券插件池
// 权重越大越常见。排除：
// - heavy_armor_2：炮塔护甲，应由实验室体系制造
// - sturdy_part_1：原版可直接合成，避免“廉价合成 -> 回收 -> Coin”套利
// - plague_silverfish_2：最新版语言文件标注为创造限定
// ======================================================
const ST_PROP_POOL = [
    { item: 'silence_s_defense_tower:power_chip_2', weight: 9 },
    { item: 'silence_s_defense_tower:tactical_chip_2', weight: 10 },
    { item: 'silence_s_defense_tower:power_chip_1', weight: 20 },
    { item: 'silence_s_defense_tower:tactical_chip_1', weight: 22 },
    { item: 'silence_s_defense_tower:leakage', weight: 18 },
    { item: 'silence_s_defense_tower:strong_acidity_1', weight: 20 },
    { item: 'silence_s_defense_tower:strong_acidity_2', weight: 9 },
    { item: 'silence_s_defense_tower:quick_loading_2', weight: 9 },
    { item: 'silence_s_defense_tower:quick_loading_1', weight: 20 },
    { item: 'silence_s_defense_tower:brand_new_1', weight: 18 },
    { item: 'silence_s_defense_tower:overload_1', weight: 18 },
    { item: 'silence_s_defense_tower:overload_2', weight: 8 },
    { item: 'silence_s_defense_tower:overclock', weight: 6 },
    { item: 'silence_s_defense_tower:electric_field_diffusion', weight: 10 },
    { item: 'silence_s_defense_tower:magic_shield', weight: 8 },
    { item: 'silence_s_defense_tower:energy_shield', weight: 10 },
    { item: 'silence_s_defense_tower:bouncy_ball', weight: 24 },
    { item: 'silence_s_defense_tower:molotov_cocktail_1', weight: 24 },
    { item: 'silence_s_defense_tower:pulse', weight: 6 },
    { item: 'silence_s_defense_tower:arrogance', weight: 14 },
    { item: 'silence_s_defense_tower:pact_of_blood_1', weight: 20 },
    { item: 'silence_s_defense_tower:soul_container_1', weight: 16 },
    { item: 'silence_s_defense_tower:emergency_maintenance_2', weight: 10 },
    { item: 'silence_s_defense_tower:living_lightning_1', weight: 8 },
    { item: 'silence_s_defense_tower:fracture_1', weight: 24 },
    { item: 'silence_s_defense_tower:electric_arc_1', weight: 12 },
    { item: 'silence_s_defense_tower:cruel_soul_1', weight: 12 },
    { item: 'silence_s_defense_tower:bloodthirsty_soul_1', weight: 18 },
    { item: 'silence_s_defense_tower:rubber_band_1', weight: 8 },
    { item: 'silence_s_defense_tower:explosives_1', weight: 22 },
    { item: 'silence_s_defense_tower:advanced_part', weight: 28 },
    { item: 'silence_s_defense_tower:aluminum_part', weight: 28 },
    { item: 'silence_s_defense_tower:emergency_maintenance_1', weight: 20 },
    { item: 'silence_s_defense_tower:enmity', weight: 20 },
    { item: 'silence_s_defense_tower:large_container', weight: 18 },
    { item: 'silence_s_defense_tower:impatient_soul_1', weight: 20 },
    { item: 'silence_s_defense_tower:weeping_soul_1', weight: 20 },
    { item: 'silence_s_defense_tower:frightened_soul', weight: 12 },
    { item: 'silence_s_defense_tower:impatient_soul_2', weight: 9 },
    { item: 'silence_s_defense_tower:magic_shield_2', weight: 4 },
    { item: 'silence_s_defense_tower:magic_shield_3', weight: 2 },
    { item: 'silence_s_defense_tower:blood_arrow_1', weight: 18 },
    { item: 'silence_s_defense_tower:blood_arrow_2', weight: 8 },
    { item: 'silence_s_defense_tower:blood_magic_1', weight: 16 },
    { item: 'silence_s_defense_tower:blood_magic_2', weight: 7 },
    { item: 'silence_s_defense_tower:battery_1', weight: 18 },
    { item: 'silence_s_defense_tower:arcane_missiles_1', weight: 12 },
    { item: 'silence_s_defense_tower:arcane_missiles_2', weight: 5 },
    { item: 'silence_s_defense_tower:ball_lightning_1', weight: 14 },
    { item: 'silence_s_defense_tower:ball_lightning_2', weight: 6 },
    { item: 'silence_s_defense_tower:particle_barrier_1', weight: 14 },
    { item: 'silence_s_defense_tower:particle_barrier_2', weight: 6 },
    { item: 'silence_s_defense_tower:large_fireworks_1', weight: 22 },
    { item: 'silence_s_defense_tower:large_fireworks_2', weight: 10 },
    { item: 'silence_s_defense_tower:dry_ice_1', weight: 28 },
    { item: 'silence_s_defense_tower:dry_ice_2', weight: 18 },
    { item: 'silence_s_defense_tower:dry_ice_3', weight: 9 },
    { item: 'silence_s_defense_tower:dry_ice_4', weight: 4 },
    { item: 'silence_s_defense_tower:battery_2', weight: 8 },
    { item: 'silence_s_defense_tower:shield_generator_1', weight: 12 },
    { item: 'silence_s_defense_tower:shield_generator_2', weight: 5 },
    { item: 'silence_s_defense_tower:fury_chip_1', weight: 16 },
    { item: 'silence_s_defense_tower:fury_chip_2', weight: 7 },
    { item: 'silence_s_defense_tower:fracture_2', weight: 12 },
    { item: 'silence_s_defense_tower:fracture_3', weight: 6 },
    { item: 'silence_s_defense_tower:molotov_cocktail_2', weight: 12 },
    { item: 'silence_s_defense_tower:molotov_cocktail_3', weight: 6 },
    { item: 'silence_s_defense_tower:cruel_soul_2', weight: 6 },
    { item: 'silence_s_defense_tower:cruel_soul_3', weight: 3 },
    { item: 'silence_s_defense_tower:bloodthirsty_soul_2', weight: 8 },
    { item: 'silence_s_defense_tower:bloodthirsty_soul_3', weight: 4 },
    { item: 'silence_s_defense_tower:enmity_2', weight: 10 },
    { item: 'silence_s_defense_tower:enmity_3', weight: 5 },
    { item: 'silence_s_defense_tower:strafing_1', weight: 8 },
    { item: 'silence_s_defense_tower:bursts_1', weight: 12 },
    { item: 'silence_s_defense_tower:multishot_1', weight: 10 },
    { item: 'silence_s_defense_tower:plague_silverfish_1', weight: 8 },
    { item: 'silence_s_defense_tower:speed_force_1', weight: 14 },
    { item: 'silence_s_defense_tower:speed_force_2', weight: 6 },
    { item: 'silence_s_defense_tower:explosives_2', weight: 10 },
    { item: 'silence_s_defense_tower:explosives_3', weight: 4 },
    { item: 'silence_s_defense_tower:pact_of_blood_2', weight: 10 },
    { item: 'silence_s_defense_tower:pact_of_blood_3', weight: 5 },
    { item: 'silence_s_defense_tower:weeping_soul_2', weight: 10 },
    { item: 'silence_s_defense_tower:weeping_soul_3', weight: 5 },
    { item: 'silence_s_defense_tower:soul_container_2', weight: 7 },
    { item: 'silence_s_defense_tower:soul_container_3', weight: 3 },
    { item: 'silence_s_defense_tower:armor_piercing_cartridge_1', weight: 18 },
    { item: 'silence_s_defense_tower:armor_piercing_cartridge_2', weight: 8 },
    { item: 'silence_s_defense_tower:armor_piercing_cartridge_3', weight: 4 },
    { item: 'silence_s_defense_tower:cold_wind_1', weight: 20 },
    { item: 'silence_s_defense_tower:cold_wind_2', weight: 9 },
    { item: 'silence_s_defense_tower:cold_wind_3', weight: 4 },
    { item: 'silence_s_defense_tower:ancient_virus_1', weight: 10 },
    { item: 'silence_s_defense_tower:ancient_virus_2', weight: 4 },
    { item: 'silence_s_defense_tower:brand_new_2', weight: 9 },
    { item: 'silence_s_defense_tower:brand_new_3', weight: 4 },
    { item: 'silence_s_defense_tower:lightning_chain_1', weight: 16 },
    { item: 'silence_s_defense_tower:lightning_chain_2', weight: 7 },
    { item: 'silence_s_defense_tower:lightning_chain_3', weight: 3 },
];

// 独立的“科技回收箱”奖池。
// 不放射程科技：基础炮塔射程已经按整合包规则大幅提高，继续叠全局射程会突破性能/平衡上限。
const ST_RECOVERY_POOL = [
    { item: 'silence_s_defense_tower:technology_damage_2', weight: 24 },
    { item: 'silence_s_defense_tower:technology_speed_2', weight: 24 },
    { item: 'silence_s_defense_tower:technology_health_2', weight: 18 },
    { item: 'silence_s_defense_tower:technology_heal_2', weight: 18 },
    { item: 'silence_s_defense_tower:large_fireworks_1', weight: 8 },
    { item: 'silence_s_defense_tower:explosives_1', weight: 8 }
];

const ST_ROUTES = {
    basic: [
        { id: 'create', items: ['create:electron_tube', 'create:andesite_alloy'] },
        { id: 'ie', items: ['immersiveengineering:component_electronic', 'immersiveengineering:component_iron'] },
        { id: 'mek', items: ['mekanism:basic_control_circuit', 'mekanism:alloy_infused'] }
    ],
    advanced: [
        { id: 'create', items: ['2x create:precision_mechanism'] },
        { id: 'ie', items: ['2x immersiveengineering:component_electronic_adv'] },
        { id: 'mek', items: ['2x mekanism:advanced_control_circuit'] }
    ],
    elite: [
        { id: 'create', items: ['2x create:precision_mechanism', 'createaddition:capacitor'] },
        { id: 'ie', items: ['2x immersiveengineering:component_electronic_adv', 'immersiveengineering:component_steel'] },
        { id: 'mek', items: ['2x mekanism:elite_control_circuit', 'mekanism:alloy_reinforced'] }
    ]
};

function stSanitizeId(id) {
    return String(id).replace(/[^a-zA-Z0-9_]/g, '_');
}

function stWeightedIndex(pool) {
    let total = 0;
    for (let i = 0; i < pool.length; i++) total += Math.max(0, Number(pool[i].weight || 0));
    if (total <= 0) return -1;

    let roll = Math.random() * total;
    let acc = 0;
    for (let i = 0; i < pool.length; i++) {
        acc += Math.max(0, Number(pool[i].weight || 0));
        if (roll < acc) return i;
    }
    return pool.length - 1;
}

function stDifficulty(player) {
    let diff = String(player.persistentData.difficultyLevel || 'normal');
    if (diff === 'master') return { id: 'master', draws: 9, sporeMin: 14, sporeMax: 18, name: '大师' };
    if (diff === 'expert') return { id: 'expert', draws: 4, sporeMin: 8, sporeMax: 12, name: '专家' };
    return { id: 'normal', draws: 1, sporeMin: 4, sporeMax: 6, name: '普通' };
}

function stScrapValue(weight) {
    let w = Number(weight || 0);
    if (w <= 4) return 4;
    if (w <= 9) return 3;
    if (w <= 16) return 2;
    return 1;
}

function stAddRouteRecipe(event, output, inputCore, routeTier, fixedItems, prefix) {
    let routes = ST_ROUTES[routeTier];
    routes.forEach(route => {
        let ingredients = [inputCore].concat(route.items).concat(fixedItems || []);
        event.shapeless(output, ingredients)
            .id(`kubejs:sturrets/${prefix}_${route.id}`);
    });
}

function stAddTurret(event, output, core, tier, special1, special2) {
    let fixed = [core, special1, special2];
    let safe = stSanitizeId(output.split(':')[1]);

    if (tier === 1) {
        event.shapeless(output, fixed.concat(['2x minecraft:iron_ingot']))
            .id(`kubejs:sturrets/turret_${safe}`);
        return;
    }

    let routeTier = tier === 2 ? 'basic' : (tier === 3 ? 'advanced' : 'elite');
    let base = tier === 2
        ? ['2x #forge:ingots/steel']
        : (tier === 3 ? ['3x #forge:plates/steel'] : ['2x #forge:plates/steel']);

    ST_ROUTES[routeTier].forEach(route => {
        let ingredients = fixed.concat(route.items).concat(base);
        event.shapeless(output, ingredients)
            .id(`kubejs:sturrets/turret_${safe}_${route.id}`);
    });
}

// ======================================================
// 2. 配方系统
// ======================================================
ServerEvents.recipes(event => {
    // --------------------------------------------------
    // 2.1 创造流体核心：移除 AE2 奇点捷径，只保留 Alex's Caves 高级材料路线。
    // 兼容既有 creative_utilities.js：既按 ID 移除，也做输入/输出兜底过滤。
    // --------------------------------------------------
    event.remove({ id: 'kubejs:shaped/creative_core_ae2' });
    event.remove({ output: 'kubejs:creative_fluid_core', input: 'ae2:singularity' });

    // --------------------------------------------------
    // 2.2 废弃旧练级系统的正常入口。
    // 核心升级台即使旧世界已经存在，也会被 TOML 的 999 击杀要求事实上锁死。
    // --------------------------------------------------
    event.remove({ output: 'silence_s_defense_tower:core_upgrade_table' });
    event.remove({ output: 'silence_s_defense_tower:variety_store' });
    event.remove({ output: 'silence_s_defense_tower:counter_1' });
    event.remove({ output: 'silence_s_defense_tower:counter_2' });

    // --------------------------------------------------
    // 2.3 核心：只允许 1 -> 2 -> 3 -> 4 套娃升级。
    // Create / IE / Mek 是平行工业路线，不要求玩家必须玩 Mek。
    // --------------------------------------------------
    const cores = [
        'silence_s_defense_tower:driving_core_1',
        'silence_s_defense_tower:driving_core_2',
        'silence_s_defense_tower:driving_core_3',
        'silence_s_defense_tower:driving_core_4',
        'silence_s_defense_tower:acid_core_1',
        'silence_s_defense_tower:acid_core_2',
        'silence_s_defense_tower:acid_core_3',
        'silence_s_defense_tower:nether_core_1',
        'silence_s_defense_tower:nether_core_2',
        'silence_s_defense_tower:nether_core_3',
        'silence_s_defense_tower:nether_core_4'
    ];
    cores.forEach(id => event.remove({ output: id }));

    event.shaped('silence_s_defense_tower:driving_core_1', [
        'IRI', 'RCR', 'IRI'
    ], {
        I: 'minecraft:iron_ingot',
        R: 'minecraft:redstone',
        C: '#forge:ingots/copper'
    }).id('kubejs:sturrets/driving_core_1');

    event.shaped('silence_s_defense_tower:acid_core_1', [
        'CSC', 'SRS', 'CSC'
    ], {
        C: 'minecraft:copper_ingot',
        S: 'minecraft:slime_ball',
        R: 'minecraft:redstone'
    }).id('kubejs:sturrets/acid_core_1');

    event.shaped('silence_s_defense_tower:nether_core_1', [
        'GNG', 'NRN', 'GNG'
    ], {
        G: 'minecraft:gold_nugget',
        N: 'minecraft:nether_wart',
        R: 'minecraft:redstone'
    }).id('kubejs:sturrets/nether_core_1');

    stAddRouteRecipe(event,
        'silence_s_defense_tower:driving_core_2',
        'silence_s_defense_tower:driving_core_1',
        'basic', ['2x #forge:ingots/steel'], 'driving_core_2');

    stAddRouteRecipe(event,
        'silence_s_defense_tower:driving_core_3',
        'silence_s_defense_tower:driving_core_2',
        'advanced', ['alexscaves:tesla_bulb', '2x #forge:plates/steel'], 'driving_core_3');

    // D3 -> D4：最高驱动核心使用高级工业电子 + SBW 火炮核心。
    stAddRouteRecipe(event,
        'silence_s_defense_tower:driving_core_4',
        'silence_s_defense_tower:driving_core_3',
        'elite', ['superbwarfare:cannon_core'], 'driving_core_4');

    stAddRouteRecipe(event,
        'silence_s_defense_tower:acid_core_2',
        'silence_s_defense_tower:acid_core_1',
        'basic', ['4x minecraft:copper_ingot', 'minecraft:slime_ball'], 'acid_core_2');

    // A2 -> A3：高级电子 + Alex's Caves 裂变核心。
    stAddRouteRecipe(event,
        'silence_s_defense_tower:acid_core_3',
        'silence_s_defense_tower:acid_core_2',
        'advanced', ['alexscaves:fissile_core', '2x minecraft:copper_ingot'], 'acid_core_3');

    stAddRouteRecipe(event,
        'silence_s_defense_tower:nether_core_2',
        'silence_s_defense_tower:nether_core_1',
        'basic', ['4x silence_s_defense_tower:nether_wart_sauce', 'minecraft:gold_ingot'], 'nether_core_2');

    stAddRouteRecipe(event,
        'silence_s_defense_tower:nether_core_3',
        'silence_s_defense_tower:nether_core_2',
        'advanced', ['alexscaves:pure_darkness', '2x minecraft:gold_ingot'], 'nether_core_3');

    stAddRouteRecipe(event,
        'silence_s_defense_tower:nether_core_4',
        'silence_s_defense_tower:nether_core_3',
        'elite', ['alexscaves:occult_gem', 'alexscaves:gazing_pearl'], 'nether_core_4');

    // --------------------------------------------------
    // 2.4 所有炮塔本体改为整合包工业化配方。
    // T1 低门槛；T2/T3/T4 各自允许 Create / IE / Mek 平行生产。
    // --------------------------------------------------
    const turretOutputs = [
        'silence_s_defense_tower:cannon_level1_p',
        'silence_s_defense_tower:crossbow_turret_level1_p',
        'silence_s_defense_tower:dart_launcher_level1_p',
        'silence_s_defense_tower:acid_eater_level1_p',
        'silence_s_defense_tower:acid_crossbow_turret_level1_p',
        'silence_s_defense_tower:hellraiser_level_1_p',
        'silence_s_defense_tower:cannon_level2_p',
        'silence_s_defense_tower:crossbow_turret_leavl2_p',
        'silence_s_defense_tower:ice_cannon_level1_p',
        'silence_s_defense_tower:healing_pylon_level1_p',
        'silence_s_defense_tower:dart_launcher_level2_p',
        'silence_s_defense_tower:acid_eater_level2_p',
        'silence_s_defense_tower:acid_crossbow_turret_level2_p',
        'silence_s_defense_tower:acid_mortar_level1_p',
        'silence_s_defense_tower:hellraiser_level_2_p',
        'silence_s_defense_tower:healing_pylon_level2_p',
        'silence_s_defense_tower:cannon_level3_p',
        'silence_s_defense_tower:heavy_crossbow_turret_p',
        'silence_s_defense_tower:giant_dart_launcher_level1_p',
        'silence_s_defense_tower:hurricane_crossbow_turret_level1_p',
        'silence_s_defense_tower:rapid_electro_turret_level1_p',
        'silence_s_defense_tower:sentry_gun_level1_p',
        'silence_s_defense_tower:submarine_p',
        'silence_s_defense_tower:candy_turret_level1_p',
        'silence_s_defense_tower:tesla_electric_tower',
        'silence_s_defense_tower:acid_eater_level3_p',
        'silence_s_defense_tower:acid_mortar_level2_p',
        'silence_s_defense_tower:acid_robot_factory_p',
        'silence_s_defense_tower:hellraiser_level_3_p',
        'silence_s_defense_tower:sticky_bomb_battery_p',
        'silence_s_defense_tower:tyrant_cannon_level1_p',
        'silence_s_defense_tower:soul_crossbow_turret_1_p',
        'silence_s_defense_tower:healing_pylon_level3_p',
        'silence_s_defense_tower:cannon_level4_p',
        'silence_s_defense_tower:ball_lightning_gennerator_p',
        'silence_s_defense_tower:plasma_turret_p',
        'silence_s_defense_tower:plasma_rail_turret_p',
        'silence_s_defense_tower:black_hole_generator_p',
        'silence_s_defense_tower:firework_launcher_p',
        'silence_s_defense_tower:giant_dart_launcher_level2_p',
        'silence_s_defense_tower:candy_turret_level2_p',
        'silence_s_defense_tower:bow_robot_factory_p',
        'silence_s_defense_tower:bomb_robot_factory',
        'silence_s_defense_tower:hurricane_crossbow_turret_level2_p',
        'silence_s_defense_tower:rapid_electro_turret_level2_p',
        'silence_s_defense_tower:sentry_gun_level2_p',
        'silence_s_defense_tower:hellraiser_level_4_p',
        'silence_s_defense_tower:amethyst_cannon_p',
        'silence_s_defense_tower:tyrant_cannon_level2_p',
        'silence_s_defense_tower:soul_crossbow_turret_2_p',
        'silence_s_defense_tower:cloud_cannon_p',
        'silence_s_defense_tower:crossbow_turret_leavl3_p',
        'silence_s_defense_tower:crossbow_turret_leavl4_p',
        'silence_s_defense_tower:ice_cannon_level2_p',
        'silence_s_defense_tower:ice_cannon_level3_p',
        'silence_s_defense_tower:healing_pylon_level4_p',
    ];
    turretOutputs.forEach(id => event.remove({ output: id }));

    stAddTurret(event, 'silence_s_defense_tower:cannon_level1_p', 'silence_s_defense_tower:driving_core_1', 1, 'minecraft:iron_block', '#minecraft:logs');
    stAddTurret(event, 'silence_s_defense_tower:crossbow_turret_level1_p', 'silence_s_defense_tower:driving_core_1', 1, 'minecraft:crossbow', 'minecraft:barrel');
    stAddTurret(event, 'silence_s_defense_tower:dart_launcher_level1_p', 'silence_s_defense_tower:driving_core_1', 1, 'minecraft:crossbow', 'minecraft:stone_bricks');
    stAddTurret(event, 'silence_s_defense_tower:acid_eater_level1_p', 'silence_s_defense_tower:acid_core_1', 1, 'minecraft:copper_block', 'minecraft:stone_bricks');
    stAddTurret(event, 'silence_s_defense_tower:acid_crossbow_turret_level1_p', 'silence_s_defense_tower:acid_core_1', 1, 'minecraft:crossbow', 'silence_s_defense_tower:glass_jar');
    stAddTurret(event, 'silence_s_defense_tower:hellraiser_level_1_p', 'silence_s_defense_tower:nether_core_1', 1, 'silence_s_defense_tower:glass_jar', 'minecraft:blaze_rod');
    stAddTurret(event, 'silence_s_defense_tower:cannon_level2_p', 'silence_s_defense_tower:driving_core_2', 2, 'minecraft:iron_block', 'minecraft:piston');
    stAddTurret(event, 'silence_s_defense_tower:crossbow_turret_leavl2_p', 'silence_s_defense_tower:driving_core_2', 2, 'minecraft:crossbow', 'minecraft:barrel');
    stAddTurret(event, 'silence_s_defense_tower:ice_cannon_level1_p', 'silence_s_defense_tower:driving_core_2', 2, 'minecraft:blue_ice', 'minecraft:iron_block');
    stAddTurret(event, 'silence_s_defense_tower:healing_pylon_level1_p', 'silence_s_defense_tower:driving_core_2', 2, 'minecraft:redstone_lamp', 'minecraft:glowstone');
    stAddTurret(event, 'silence_s_defense_tower:dart_launcher_level2_p', 'silence_s_defense_tower:acid_core_2', 2, 'minecraft:crossbow', 'silence_s_defense_tower:glass_jar');
    stAddTurret(event, 'silence_s_defense_tower:acid_eater_level2_p', 'silence_s_defense_tower:acid_core_2', 2, 'minecraft:copper_block', 'minecraft:stone_bricks');
    stAddTurret(event, 'silence_s_defense_tower:acid_crossbow_turret_level2_p', 'silence_s_defense_tower:acid_core_2', 2, 'minecraft:crossbow', 'silence_s_defense_tower:glass_jar');
    stAddTurret(event, 'silence_s_defense_tower:acid_mortar_level1_p', 'silence_s_defense_tower:acid_core_2', 2, 'minecraft:copper_block', 'silence_s_defense_tower:glass_jar');
    stAddTurret(event, 'silence_s_defense_tower:hellraiser_level_2_p', 'silence_s_defense_tower:nether_core_2', 2, 'silence_s_defense_tower:glass_jar', 'minecraft:blaze_rod');
    stAddTurret(event, 'silence_s_defense_tower:healing_pylon_level2_p', 'silence_s_defense_tower:nether_core_2', 2, 'minecraft:redstone_lamp', 'minecraft:glowstone');
    stAddTurret(event, 'silence_s_defense_tower:cannon_level3_p', 'silence_s_defense_tower:driving_core_3', 3, 'minecraft:iron_block', 'minecraft:blast_furnace');
    stAddTurret(event, 'silence_s_defense_tower:heavy_crossbow_turret_p', 'silence_s_defense_tower:driving_core_3', 3, 'minecraft:crossbow', 'minecraft:iron_block');
    stAddTurret(event, 'silence_s_defense_tower:giant_dart_launcher_level1_p', 'silence_s_defense_tower:driving_core_3', 3, 'minecraft:crossbow', 'minecraft:iron_block');
    stAddTurret(event, 'silence_s_defense_tower:hurricane_crossbow_turret_level1_p', 'silence_s_defense_tower:driving_core_3', 3, 'minecraft:crossbow', 'minecraft:feather');
    stAddTurret(event, 'silence_s_defense_tower:rapid_electro_turret_level1_p', 'silence_s_defense_tower:driving_core_3', 3, 'alexscaves:tesla_bulb', 'minecraft:copper_block');
    stAddTurret(event, 'silence_s_defense_tower:sentry_gun_level1_p', 'silence_s_defense_tower:driving_core_3', 3, 'superbwarfare:light_armament_module', 'minecraft:iron_block');
    stAddTurret(event, 'silence_s_defense_tower:submarine_p', 'silence_s_defense_tower:driving_core_3', 3, 'minecraft:copper_block', 'minecraft:yellow_stained_glass_pane');
    stAddTurret(event, 'silence_s_defense_tower:candy_turret_level1_p', 'silence_s_defense_tower:driving_core_3', 3, 'minecraft:cake', 'minecraft:honeycomb_block');
    stAddTurret(event, 'silence_s_defense_tower:tesla_electric_tower', 'silence_s_defense_tower:driving_core_3', 3, 'silence_s_defense_tower:tesla_electric_tower_base', 'alexscaves:tesla_bulb');
    stAddTurret(event, 'silence_s_defense_tower:acid_eater_level3_p', 'silence_s_defense_tower:acid_core_3', 3, 'minecraft:copper_block', 'alexscaves:radrock');
    stAddTurret(event, 'silence_s_defense_tower:acid_mortar_level2_p', 'silence_s_defense_tower:acid_core_3', 3, 'superbwarfare:mortar_barrel', 'minecraft:copper_block');
    stAddTurret(event, 'silence_s_defense_tower:acid_robot_factory_p', 'silence_s_defense_tower:acid_core_3', 3, 'minecraft:cauldron', 'alexscaves:toxic_paste');
    stAddTurret(event, 'silence_s_defense_tower:hellraiser_level_3_p', 'silence_s_defense_tower:nether_core_3', 3, 'silence_s_defense_tower:glass_jar', 'alexscaves:pure_darkness');
    stAddTurret(event, 'silence_s_defense_tower:sticky_bomb_battery_p', 'silence_s_defense_tower:nether_core_3', 3, 'superbwarfare:high_energy_explosives', 'minecraft:slime_ball');
    stAddTurret(event, 'silence_s_defense_tower:tyrant_cannon_level1_p', 'silence_s_defense_tower:nether_core_3', 3, 'minecraft:bone_block', 'spore:compound_plate');
    stAddTurret(event, 'silence_s_defense_tower:soul_crossbow_turret_1_p', 'silence_s_defense_tower:nether_core_3', 3, 'minecraft:crossbow', 'minecraft:soul_soil');
    stAddTurret(event, 'silence_s_defense_tower:healing_pylon_level3_p', 'silence_s_defense_tower:nether_core_3', 3, 'minecraft:glowstone', 'minecraft:ancient_debris');
    stAddTurret(event, 'silence_s_defense_tower:cannon_level4_p', 'silence_s_defense_tower:driving_core_4', 4, 'minecraft:iron_block', 'minecraft:blast_furnace');
    stAddTurret(event, 'silence_s_defense_tower:ball_lightning_gennerator_p', 'silence_s_defense_tower:driving_core_4', 4, 'alexscaves:tesla_bulb', 'minecraft:lightning_rod');
    stAddTurret(event, 'silence_s_defense_tower:plasma_turret_p', 'silence_s_defense_tower:driving_core_4', 4, 'alexscaves:tesla_bulb', 'minecraft:copper_block');
    stAddTurret(event, 'silence_s_defense_tower:plasma_rail_turret_p', 'silence_s_defense_tower:driving_core_4', 4, 'superbwarfare:cannon_core', 'minecraft:copper_block');
    stAddTurret(event, 'silence_s_defense_tower:black_hole_generator_p', 'silence_s_defense_tower:driving_core_4', 4, 'minecraft:obsidian', 'alexscaves:pure_darkness');
    stAddTurret(event, 'silence_s_defense_tower:firework_launcher_p', 'silence_s_defense_tower:driving_core_4', 4, 'superbwarfare:high_energy_explosives', 'minecraft:firework_rocket');
    stAddTurret(event, 'silence_s_defense_tower:giant_dart_launcher_level2_p', 'silence_s_defense_tower:driving_core_4', 4, 'silence_s_defense_tower:giant_dart_launcher_level1_p', 'minecraft:crossbow');
    stAddTurret(event, 'silence_s_defense_tower:candy_turret_level2_p', 'silence_s_defense_tower:driving_core_4', 4, 'silence_s_defense_tower:candy_turret_level1_p', 'minecraft:honeycomb_block');
    stAddTurret(event, 'silence_s_defense_tower:bow_robot_factory_p', 'silence_s_defense_tower:driving_core_4', 4, 'minecraft:fletching_table', 'minecraft:iron_block');
    stAddTurret(event, 'silence_s_defense_tower:bomb_robot_factory', 'silence_s_defense_tower:driving_core_4', 4, 'minecraft:blast_furnace', 'superbwarfare:high_energy_explosives');
    stAddTurret(event, 'silence_s_defense_tower:hurricane_crossbow_turret_level2_p', 'silence_s_defense_tower:driving_core_4', 4, 'silence_s_defense_tower:hurricane_crossbow_turret_level1_p', 'minecraft:phantom_membrane');
    stAddTurret(event, 'silence_s_defense_tower:rapid_electro_turret_level2_p', 'silence_s_defense_tower:driving_core_4', 4, 'silence_s_defense_tower:rapid_electro_turret_level1_p', 'alexscaves:tesla_bulb');
    stAddTurret(event, 'silence_s_defense_tower:sentry_gun_level2_p', 'silence_s_defense_tower:driving_core_4', 4, 'silence_s_defense_tower:sentry_gun_level1_p', 'superbwarfare:medium_armament_module');
    stAddTurret(event, 'silence_s_defense_tower:hellraiser_level_4_p', 'silence_s_defense_tower:nether_core_4', 4, 'silence_s_defense_tower:hellraiser_level_3_p', 'alexscaves:pure_darkness');
    stAddTurret(event, 'silence_s_defense_tower:amethyst_cannon_p', 'silence_s_defense_tower:nether_core_4', 4, 'minecraft:amethyst_block', 'alexscaves:azure_neodymium_ingot');
    stAddTurret(event, 'silence_s_defense_tower:tyrant_cannon_level2_p', 'silence_s_defense_tower:nether_core_4', 4, 'silence_s_defense_tower:tyrant_cannon_level1_p', 'spore:compound_plate');
    stAddTurret(event, 'silence_s_defense_tower:soul_crossbow_turret_2_p', 'silence_s_defense_tower:nether_core_4', 4, 'silence_s_defense_tower:soul_crossbow_turret_1_p', 'alexscaves:occult_gem');
    stAddTurret(event, 'silence_s_defense_tower:cloud_cannon_p', 'silence_s_defense_tower:nether_core_4', 4, 'minecraft:blue_ice', 'alexscaves:pure_darkness');
    stAddTurret(event, 'silence_s_defense_tower:crossbow_turret_leavl3_p', 'silence_s_defense_tower:driving_core_3', 3, 'silence_s_defense_tower:crossbow_turret_leavl2_p', 'minecraft:crossbow');
    stAddTurret(event, 'silence_s_defense_tower:crossbow_turret_leavl4_p', 'silence_s_defense_tower:driving_core_4', 4, 'silence_s_defense_tower:crossbow_turret_leavl3_p', 'minecraft:crossbow');
    stAddTurret(event, 'silence_s_defense_tower:ice_cannon_level2_p', 'silence_s_defense_tower:driving_core_3', 3, 'silence_s_defense_tower:ice_cannon_level1_p', 'minecraft:blue_ice');
    stAddTurret(event, 'silence_s_defense_tower:ice_cannon_level3_p', 'silence_s_defense_tower:driving_core_4', 4, 'silence_s_defense_tower:ice_cannon_level2_p', 'minecraft:blue_ice');
    stAddTurret(event, 'silence_s_defense_tower:healing_pylon_level4_p', 'silence_s_defense_tower:nether_core_4', 4, 'silence_s_defense_tower:healing_pylon_level3_p', 'minecraft:nether_star');

    // 生物干扰装置故意不提供直接合成：由售货机/科技回收/防御工业券等随机体系获取。

    // --------------------------------------------------
    // 2.5 S炮塔功能机器工业化。
    // 核心升级台/杂货铺不再重建；研究台、维护站、实验室和售货机保留。
    // --------------------------------------------------
    const machines = [
        'silence_s_defense_tower:vending_machine_1',
        'silence_s_defense_tower:maintenance_station0',
        'silence_s_defense_tower:research_table',
        'silence_s_defense_tower:laborartory'
    ];
    machines.forEach(id => event.remove({ output: id }));

    stAddTurret(event, 'silence_s_defense_tower:vending_machine_1', 'silence_s_defense_tower:driving_core_2', 2, 'minecraft:dropper', 'minecraft:barrel');
    stAddTurret(event, 'silence_s_defense_tower:maintenance_station0', 'silence_s_defense_tower:driving_core_2', 2, 'minecraft:anvil', 'minecraft:iron_block');
    stAddTurret(event, 'silence_s_defense_tower:research_table', 'silence_s_defense_tower:driving_core_3', 3, 'minecraft:bookshelf', 'alexscaves:holocoder');
    stAddTurret(event, 'silence_s_defense_tower:laborartory', 'silence_s_defense_tower:driving_core_4', 4, 'minecraft:ancient_debris', 'alexscaves:enigmatic_engine');

    // --------------------------------------------------
    // 2.6 防御工业券：三条高级工业路线。
    // 它不是商店货币；右键后直接抽取插件并触发真菌截击。
    // --------------------------------------------------
    event.shapeless(ST_VOUCHER, [
        'minecraft:paper',
        '2x create:precision_mechanism',
        'create:brass_ingot',
        'create:electron_tube'
    ]).id('kubejs:sturrets/defense_voucher_create');

    event.shapeless(ST_VOUCHER, [
        'minecraft:paper',
        '2x immersiveengineering:component_electronic_adv',
        'immersiveengineering:heavy_engineering',
        'immersiveengineering:plate_duroplast'
    ]).id('kubejs:sturrets/defense_voucher_ie');

    event.shapeless(ST_VOUCHER, [
        'minecraft:paper',
        '2x mekanism:advanced_control_circuit',
        'mekanism:alloy_reinforced',
        'mekanism:hdpe_sheet'
    ]).id('kubejs:sturrets/defense_voucher_mek');

    // 科技回收箱：4 个原生 S炮塔 Coin + 5 个 Alex's Caves 青/赤钕锭。
    // N 使用标签，因此五个位置可以任意混用青钕锭和赤钕锭。
    event.shaped(ST_RECOVERY_CRATE, [
        'NNN',
        'NCN',
        'CCC'
    ], {
        N: '#kubejs:st_neodymium_ingots',
        C: 'silence_s_defense_tower:coin'
    }).id('kubejs:sturrets/technology_recovery_crate');

    // --------------------------------------------------
    // 2.7 插件拆解 -> 回收件。
    // 越稀有（抽取权重越低）拆出的回收件越多。
    // --------------------------------------------------
    ST_PROP_POOL.forEach(entry => {
        let count = stScrapValue(entry.weight);
        event.shapeless(`${count}x ${ST_SCRAP}`, [entry.item])
            .id(`kubejs:sturrets/recycle_${stSanitizeId(entry.item.split(':')[1])}`);
    });
});

// ======================================================
// 3. 防御工业券风险事件：真菌截击
//
// 不再尝试生成 Silence's Turrets 的 modified 敌对炮塔：
// 1. 新版敌对炮塔实体需要配套底座/结构；
// 2. TOML 中关闭其自然生成后，直接创建实体也不适合作为稳定玩法入口。
//
// 改为在玩家 XYZ ±24 格内刷新与个人难度相匹配的 Spore 生物。
// 不使用灾厄级单位，避免一张工业券直接变成 Boss 召唤器。
// ======================================================
function stIsAir(id) {
    let s = String(id);
    return s === 'minecraft:air' || s === 'minecraft:cave_air' || s === 'minecraft:void_air';
}

function stRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

const ST_SPORE_BASIC = [
    { entity: 'spore:inf_human', weight: 16 },
    { entity: 'spore:inf_villager', weight: 14 },
    { entity: 'spore:inf_pillager', weight: 11 },
    { entity: 'spore:inf_husk', weight: 9 },
    { entity: 'spore:inf_witch', weight: 7 },
    { entity: 'spore:inf_wanderer', weight: 8 }
];

const ST_SPORE_EVOLVED = [
    { entity: 'spore:braiomil', weight: 12 },
    { entity: 'spore:griefer', weight: 11 },
    { entity: 'spore:leaper', weight: 10 },
    { entity: 'spore:slasher', weight: 10 },
    { entity: 'spore:howler', weight: 9 },
    { entity: 'spore:stalker', weight: 8 },
    { entity: 'spore:scavenger', weight: 7 }
];

const ST_SPORE_HEAVY = [
    { entity: 'spore:brute', weight: 10 },
    { entity: 'spore:gorgon', weight: 8 },
    { entity: 'spore:vervathorn', weight: 7 },
    { entity: 'spore:specter', weight: 6 },
    { entity: 'spore:reaper', weight: 6 }
];

const ST_SPORE_ELITE = [
    { entity: 'spore:axtwerfer', weight: 8 },
    { entity: 'spore:inquisitor', weight: 5 },
    { entity: 'spore:ogre', weight: 4 }
];

function stPickWeightedEntity(pool) {
    let index = stWeightedIndex(pool);
    return index >= 0 ? pool[index].entity : null;
}

function stBuildSporeAmbush(diffId, count) {
    let result = [];

    // 保证不同难度至少出现一定数量的高威胁单位，剩余位置再按混合池抽取。
    if (diffId === 'master') {
        result.push(stPickWeightedEntity(ST_SPORE_ELITE));
        result.push(stPickWeightedEntity(ST_SPORE_ELITE));

        for (let i = 0; i < 4 && result.length < count; i++) {
            result.push(stPickWeightedEntity(ST_SPORE_HEAVY));
        }

        let mixed = ST_SPORE_EVOLVED.concat(ST_SPORE_HEAVY).concat(ST_SPORE_BASIC);
        while (result.length < count) result.push(stPickWeightedEntity(mixed));
    }
    else if (diffId === 'expert') {
        result.push(stPickWeightedEntity(ST_SPORE_HEAVY));

        for (let i = 0; i < 2 && result.length < count; i++) {
            result.push(stPickWeightedEntity(ST_SPORE_EVOLVED));
        }

        let mixed = ST_SPORE_BASIC.concat(ST_SPORE_EVOLVED).concat(ST_SPORE_HEAVY);
        while (result.length < count) result.push(stPickWeightedEntity(mixed));
    }
    else {
        // Normal 至少带 1 只轻型进化体，其余以普通感染体为主。
        result.push(stPickWeightedEntity(ST_SPORE_EVOLVED));
        let mixed = ST_SPORE_BASIC.concat(ST_SPORE_BASIC).concat(ST_SPORE_EVOLVED);
        while (result.length < count) result.push(stPickWeightedEntity(mixed));
    }

    return result.filter(id => id);
}

function stFindSporeAmbushPosition(level, player) {
    const BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    const radius = 24;
    const minDistanceSq = 8 * 8;
    let px = Math.floor(player.x);
    let py = Math.floor(player.y);
    let pz = Math.floor(player.z);

    // 只在玩家 XYZ ±24 格、已经加载的区域中寻找合法站立位置。
    for (let attempt = 0; attempt < 64; attempt++) {
        let dx = stRandomInt(-radius, radius);
        let dz = stRandomInt(-radius, radius);
        if (dx * dx + dz * dz < minDistanceSq) continue;

        let x = px + dx;
        let z = pz + dz;
        let checkPos = new BlockPos(x, py, z);
        if (!level.isLoaded(checkPos)) continue;

        let top = Math.min(level.getMaxBuildHeight() - 2, py + radius);
        let bottom = Math.max(level.getMinBuildHeight() + 1, py - radius);

        // 从接近玩家高度的位置向上下交替寻找，避免总是刷到洞顶/山顶。
        for (let offset = 0; offset <= radius; offset++) {
            let ys = offset === 0 ? [py] : [py + offset, py - offset];
            for (let yi = 0; yi < ys.length; yi++) {
                let y = ys[yi];
                if (y < bottom || y > top) continue;

                let feet = String(level.getBlock(x, y, z).id);
                let head = String(level.getBlock(x, y + 1, z).id);
                let ground = String(level.getBlock(x, y - 1, z).id);

                if (
                    stIsAir(feet) &&
                    stIsAir(head) &&
                    !stIsAir(ground) &&
                    ground !== 'minecraft:water' &&
                    ground !== 'minecraft:lava'
                ) {
                    let sx = x + 0.5;
                    let sy = y;
                    let sz = z + 0.5;

                    // 严格保证最终实体坐标仍在玩家实际位置 XYZ ±24 格内。
                    if (
                        Math.abs(sx - player.x) <= radius &&
                        Math.abs(sy - player.y) <= radius &&
                        Math.abs(sz - player.z) <= radius
                    ) {
                        return { x: sx, y: sy, z: sz };
                    }
                }
            }
        }
    }

    return null;
}

function stSpawnSporeAmbushMob(level, player, entityId, pos) {
    if (!entityId || !pos) return false;

    let mob = level.createEntity(entityId);
    if (!mob) return false;

    mob.setPosition(pos.x, pos.y, pos.z);
    mob.persistentData.udsdSTurretVoucherAmbush = true;
    mob.persistentData.udsdSTurretVoucherOwner = String(player.uuid);
    mob.spawn();

    level.spawnParticles(
        'minecraft:spore_blossom_air',
        true,
        pos.x,
        pos.y + 1,
        pos.z,
        12,
        0.7,
        0.8,
        0.7,
        0.02
    );

    return true;
}

// ======================================================
// 4. 防御工业券：难度绑定抽取 + 真菌截击风险
// ======================================================
ItemEvents.rightClicked(event => {
    const { player, item, level, server, hand } = event;
    if (String(item.id) !== ST_VOUCHER) return;
    if (level.isClientSide()) return;
    if (hand && String(hand) !== 'MAIN_HAND') return;

    if (player.getCooldowns().isOnCooldown(item.item)) {
        event.cancel();
        return;
    }

    let diff = stDifficulty(player);
    let ambushCount = stRandomInt(diff.sporeMin, diff.sporeMax);
    let ambushWave = stBuildSporeAmbush(diff.id, ambushCount);

    // 先找出若干合法刷新锚点。只要完全找不到合法位置，本次就不消耗工业券，
    // 防止玩家在虚空/高空通过使用凭证规避风险。
    let desiredAnchors = diff.id === 'master' ? 6 : (diff.id === 'expert' ? 4 : 2);
    let anchors = [];

    for (let i = 0; i < desiredAnchors; i++) {
        let pos = stFindSporeAmbushPosition(level, player);
        if (pos) anchors.push(pos);
    }

    if (anchors.length === 0) {
        player.tell(Text.red('§c[防御工业采购] 当前 XYZ ±24 格范围内找不到可用的空投位置，请移动后再使用。'));
        player.playSound('minecraft:entity.villager.no', 1.0, 1.0);
        player.getCooldowns().addCooldown(item.item, 20);
        event.cancel();
        return;
    }

    let available = ST_PROP_POOL.map(entry => ({ item: entry.item, weight: entry.weight }));
    let rewards = [];

    // 同一张券内不重复抽到完全相同的插件，降低高难度多抽时的挫败感。
    for (let i = 0; i < diff.draws && available.length > 0; i++) {
        let index = stWeightedIndex(available);
        if (index < 0) break;
        rewards.push(available[index]);
        available.splice(index, 1);
    }

    if (!player.isCreative()) item.count--;
    player.getCooldowns().addCooldown(item.item, 40);
    player.swing();

    let rarest = 999;
    rewards.forEach(reward => {
        player.give(Item.of(reward.item));
        rarest = Math.min(rarest, Number(reward.weight || 999));
        let display = Item.of(reward.item).displayName;
        player.tell(Text.of('§b[防御工业采购] §7获得：').append(display));
    });

    // 刷怪点不需要与怪物一一对应；让一小群怪共用同一合法锚点，
    // 可以明显降低大量随机地形查询，同时仍保证全部实体位于玩家 XYZ ±24 格内。
    let spawned = 0;
    for (let i = 0; i < ambushWave.length; i++) {
        // 直接复用合法锚点，不再额外偏移，严格保证 XYZ ±24 格限制。
        let pos = anchors[i % anchors.length];
        if (stSpawnSporeAmbushMob(level, player, ambushWave[i], pos)) spawned++;
    }

    player.tell(Text.of(
        `§4[真菌截击] 采购广播遭到截获！` +
        `§c ${spawned}/${ambushWave.length} 个真菌单位已在你 附近出现！`
    ));
    player.playSound('minecraft:entity.warden.heartbeat', 1.0, 0.8);

    if (rarest <= 4 && rewards.length > 0) {
        server.tell(Text.gold(`★ ${player.username} 从防御工业采购中获得了高价值 S炮塔插件！`));
        player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 1.0);
    } else {
        player.playSound('minecraft:entity.experience_orb.pickup', 1.0, 1.0);
    }

    event.cancel();
});

// ======================================================
// 5. 科技回收箱：独立于官方售货机奖池
// ======================================================
ItemEvents.rightClicked(event => {
    const { player, item, level, hand } = event;
    if (String(item.id) !== ST_RECOVERY_CRATE) return;
    if (level.isClientSide()) return;
    if (hand && String(hand) !== 'MAIN_HAND') return;

    if (player.getCooldowns().isOnCooldown(item.item)) {
        event.cancel();
        return;
    }

    let index = stWeightedIndex(ST_RECOVERY_POOL);
    if (index < 0) return;

    let reward = ST_RECOVERY_POOL[index];
    if (!player.isCreative()) item.count--;
    player.getCooldowns().addCooldown(item.item, 20);
    player.swing();

    player.give(Item.of(reward.item));
    player.tell(Text.of('§d[科技回收箱] §7回收到：').append(Item.of(reward.item).displayName));
    player.playSound('minecraft:entity.player.levelup', 1.0, 1.3);
    event.cancel();
});
