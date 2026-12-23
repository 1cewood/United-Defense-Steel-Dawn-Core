// priority: 1000
// 统一维护 UDSD 的 IE 工程师蓝图类型，供每日任务、脑块袭击和正式袭击奖励复用。
global.UDSD_IE_BLUEPRINT_CATEGORIES = [
    'udsd_aerial_rockets',
    'udsd_armament_modules',
    'udsd_battery_assembly_1',
    'udsd_battery_assembly_2',
    'udsd_biological_spore_bait',
    'udsd_c4_bomb',
    'udsd_data_chip_substrate',
    'udsd_data_electronics',
    'udsd_electrical_assembly',
    'udsd_focus_matrix',
    'udsd_forcefield_projector',
    'udsd_guided_missiles',
    'udsd_industrial_plates',
    'udsd_large_components',
    'udsd_large_projectiles',
    'udsd_universal_ammo_conversion_large',
    'udsd_universal_ammo_conversion_small',
    'udsd_laser_unit',
    'udsd_light_ammunition',
    'udsd_machine_components',
    'udsd_mffs_battery',
    'udsd_pollution_visual_filter',
    'udsd_precision_assembly',
    'udsd_precision_mechanism',
    'udsd_processor_etching',
    'udsd_research_modules',
    'udsd_small_projectiles_1',
    'udsd_small_projectiles_2',
    'udsd_special_arrows',
    'udsd_special_demolition',
    'udsd_turret_acid_cores',
    'udsd_turret_driving_cores',
    'udsd_turret_nether_cores',
    'udsd_vehicle_cores',
    'udsd_warhead_components',
    'udsd_weapon_module_ap_bullet',
    'udsd_weapon_module_jhp_bullet',
    'udsd_weapon_module_poisonous_bullet',
    'udsd_weapon_module_silver_bullet',
    'udsd_weapon_module_cupid_arrow',
    'udsd_weapon_module_incendiary_bullet',
    'udsd_weapon_module_micro_missile',
    'udsd_weapon_module_riot_bullet',
    'udsd_weapon_module_blade_bullet',
    'udsd_weapon_module_firefly',
    'udsd_weapon_module_phase_penetrating_bullet',
    'udsd_weapon_module_powerful_attraction',
    'udsd_weapon_module_regeneration',
    'udsd_weapon_module_turbo_charger',
    'udsd_weapon_module_backpack_linked_magazine',
    'udsd_weapon_module_intelligent_chip',
    'udsd_weapon_module_powerful_cooler'
];

global.udsdRandomIeBlueprintCategory = function () {
    let categories = global.UDSD_IE_BLUEPRINT_CATEGORIES || [];
    if (categories.length <= 0) return '';
    return String(categories[Math.floor(Math.random() * categories.length)]);
};

// 工程师蓝图不能只是 AE2/RS/MEK 工作台自动合成的重复品：
// 1. 唯一且明确来自工作台的配方，整数允许时给予至多 1.5 倍产出；
// 2. 单次产出为 1（或已达一组）时，只削减仍会继续消耗的批量材料；
// 3. 平行/替代路线和纯转换路线留待人工选择，避免擅自改变路线优先级或制造循环增殖。
// 生成的四份蓝图清单在注册时统一经过这里，避免逐份手改生成文件。
// S 炮塔普通合成与 IE 蓝图共用同一份成本规则。
// 升级必须消耗同系前一级核心；蓝图每批 2 -> 2，必要升级材料仍每批至少一份。
global.udsdStCoreCost = function (rawRecipe, blueprint) {
    let recipe = JSON.parse(JSON.stringify(rawRecipe));
    let match = /^silence_s_defense_tower:(acid|driving|nether)_core_([1-4])$/.exec(recipe.result.item);
    if (!match) return recipe;
    let family = match[1];
    let tier = Number(match[2]);
    let batch = blueprint ? 2 : 1;
    recipe.result.count = batch;
    if (tier === 1) {
        recipe.inputs.forEach(entry => entry.count = Math.min(Number(entry.count || 1), 2));
        return recipe;
    }
    let previous = 'silence_s_defense_tower:' + family + '_core_' + (tier - 1);
    if (!recipe.inputs.some(entry => entry.ingredient.item === previous)) return null;
    let electronics = [
        'create:electron_tube', 'immersiveengineering:component_electronic', 'mekanism:basic_control_circuit',
        'create:precision_mechanism', 'immersiveengineering:component_electronic_adv',
        'mekanism:advanced_control_circuit', 'mekanism:elite_control_circuit'
    ];
    let main = recipe.inputs.find(entry => electronics.indexOf(entry.ingredient.item) >= 0);
    if (!main) throw new Error('Missing S-turret electronics: ' + recipe.result.item);
    let materials = {
        acid_2: [{ item: 'minecraft:slime_ball' }],
        acid_3: [{ item: 'alexscaves:fissile_core' }],
        driving_2: [{ tag: 'forge:ingots/steel' }],
        driving_3: [{ item: 'alexscaves:tesla_bulb' }],
        driving_4: [{ item: 'superbwarfare:cannon_core' }],
        nether_2: [{ item: 'silence_s_defense_tower:nether_wart_sauce' }],
        nether_3: [{ item: 'alexscaves:pure_darkness' }],
        nether_4: [{ item: 'alexscaves:occult_gem' }, { item: 'alexscaves:gazing_pearl' }]
    }[family + '_' + tier];
    if (!materials) throw new Error('Unknown S-turret core tier: ' + recipe.result.item);
    recipe.inputs = [
        { count: batch, ingredient: { item: previous } },
        { count: 1, ingredient: main.ingredient }
    ].concat(materials.map(ingredient => ({ count: 1, ingredient: ingredient })));
    return recipe;
};

global.udsdBalanceWorkbenchBlueprintBase = function (rawRecipe) {
    let recipe = JSON.parse(JSON.stringify(rawRecipe));
    let source = String(recipe.source || '').toLowerCase();
    let item = recipe.result.item;

    let findItem = function (id) {
        return recipe.inputs.find(entry => entry.ingredient && entry.ingredient.item === id);
    };
    let findTag = function (id) {
        return recipe.inputs.find(entry => entry.ingredient && entry.ingredient.tag === id);
    };

    // 删除没有制造意义的一对一转换蓝图。
    if (item === 'silence_s_defense_tower:nether_core_2' && source.indexOf('nether_core_321.json') >= 0) return null;

    // 中型对地导弹改用两份标枪原料产出三个，并移动到标枪所在的航空火箭蓝图。
    if (item === 'superbwarfare:medium_anti_ground_missile') {
        recipe.category = 'udsd_aerial_rockets';
        recipe.result.count = 3;
        recipe.inputs = [
            { count: 2, ingredient: { item: 'superbwarfare:seeker' } },
            { count: 4, ingredient: { tag: 'forge:ingots/iron' } },
            { count: 2, ingredient: { item: 'superbwarfare:ap_head' } },
            { count: 2, ingredient: { item: 'superbwarfare:missile_engine' } }
        ];
        return recipe;
    }

    // SBW 电池链重设计。
    // cell(电池)、battery(大型电池) 与三种电池组都是不可堆叠物品，而 IE 的
    // BlueprintCraftingRecipe.getMaxCrafted 会先按同 NBT 物品合并计数，再对每条输入贪心消耗：
    //   - req>1 的不可堆叠输入永远凑不齐（同一格放不下 4 个）；
    //   - 把 count>1 拆成多条 1x 也不行：第一条会把场上所有同名物品一次吃光，后续条目无料可用；
    //   - 三种电池组按原比例展开成可堆叠基材又会超出工程师工作台 3x3 九格。
    // 因此三种电池组不再提供蓝图配方（原版工作台的有序配方不看 NBT，仍然可用），
    // 蓝图只保留「电池」与「大型电池」两条，并改写为可堆叠基材。
    if (item === 'superbwarfare:small_battery_pack'
        || item === 'superbwarfare:medium_battery_pack'
        || item === 'superbwarfare:large_battery_pack') return null;
    // 电池本身：6 铜板 + 2 电容 + 1 电子管 -> 3，输入全部可堆叠，保持原样。
    if (item === 'superbwarfare:cell') return recipe;
    // 大型电池：原配方 1 电容 + 4 电池 + 2 红石块。改为「1 个电池实物 + 一批(3 个)电池的基材」，
    // 合计仍是 4 个电池的价值，但单项都不超过 6 个材料。
    if (item === 'superbwarfare:battery') {
        recipe.inputs = [
            { count: 1, ingredient: { item: 'superbwarfare:cell' } },
            { count: 6, ingredient: { tag: 'forge:plates/copper' } },
            { count: 2, ingredient: { item: 'createaddition:capacitor' } },
            { count: 1, ingredient: { item: 'create:electron_tube' } },
            { count: 2, ingredient: { item: 'minecraft:redstone_block' } }
        ];
        return recipe;
    }

    // MEK 钢制机壳：以钢和玻璃为主体，锇只作为框架掺料；该配方已有
    // 明确的六件批次，因此在后续军工蓝图批量化中保持原数量。
    if (item === 'mekanism:steel_casing') {
        recipe.result.count = 6;
        recipe.inputs = [
            { count: 16, ingredient: { tag: 'forge:ingots/steel' } },
            { count: 16, ingredient: { tag: 'forge:glass' } },
            { count: 4, ingredient: { tag: 'forge:ingots/osmium' } }
        ];
        return recipe;
    }

    // 陶瓷板蓝图沿用 MEK 路线的 8 个烧制砖，但免除陶瓦主料。
    if (item === 'create_tank_defenses:ceramic_plate') {
        recipe.inputs = [
            { count: 8, ingredient: { tag: 'forge:ingots/brick' } }
        ];
        return recipe;
    }
    if (item === 'create_tank_defenses:electrical_conductive_plate') {
        recipe.inputs = [
            { count: 9, ingredient: { tag: 'forge:ingots/copper' } }
        ];
        return recipe;
    }
    if (item === 'create_tank_defenses:thermal_conductive_plate') {
        recipe.inputs = [
            { count: 9, ingredient: { tag: 'forge:ingots/aluminum' } }
        ];
        return recipe;
    }

    // 小型航弹直接请求中型航弹的 7x7 底材，并保留 4→6 的蓝图增产。
    if (item === 'superbwarfare:small_aerial_bomb') {
        recipe.result.count = 6;
        recipe.inputs = [
            { count: 16, ingredient: { tag: 'forge:ingots/iron' } },
            { count: 18, ingredient: { item: 'superbwarfare:high_energy_explosives' } },
            { count: 3, ingredient: { item: 'superbwarfare:grain' } }
        ];
        return recipe;
    }

    // 用户确认的平行路线调整。
    if (item === 'superbwarfare:c4_bomb') {
        let explosives = findItem('superbwarfare:high_energy_explosives');
        if (explosives) explosives.count = 6;
        return recipe;
    }
    if (item.indexOf('superbwarfare:') === 0 && item.indexOf('_blueprint_data_chip') > 0) {
        let tierMaterial = recipe.inputs[0];
        if (tierMaterial && tierMaterial.count === 4) tierMaterial.count = 3;
        return recipe;
    }
    if (item === 'superbwarfare:data_chip_substrate') {
        recipe.result.count = Number(recipe.result.count || 1) + 2;
        return recipe;
    }
    if (item === 'superbwarfare:laser_unit') {
        if (Number(recipe.result.count || 1) === 4) recipe.result.count = 5;
        return recipe;
    }
    if (item === 'mffs:battery') return recipe;
    // 机械动力模块化蓄电池：金线与琥珀金线两条路线材料翻倍，一次产出 3 个。
    if (item === 'createaddition:modular_accumulator') {
        recipe.category = 'udsd_battery_assembly_2';
        recipe.inputs.forEach(entry => entry.count *= 2);
        recipe.result.count = 3;
        return recipe;
    }
    if (item === 'kubejs:pollution_visual_filter') {
        let glass = findTag('kubejs:pollution_visual_filter_glass');
        if (glass) glass.count = 1;
        return recipe;
    }
    if (item === 'superbwarfare:wp_head') {
        recipe.result.count = 3;
        return recipe;
    }

    // 同步普通合成的核心材料规则，蓝图享受 2 -> 2 的批量加工优惠。
    if (/^silence_s_defense_tower:(acid|driving|nether)_core_[1-4]$/.test(item)) {
        return global.udsdStCoreCost(recipe, true);
    }

    // 已确认可堆叠的单件产物：两份工作台材料产出三个。
    let batchableSingles = [
        'superbwarfare:javelin_missile',
        'superbwarfare:medium_rocket_ap', 'superbwarfare:medium_rocket_cm', 'superbwarfare:medium_rocket_he',
        'create:electron_tube', 'superbwarfare:medium_anti_air_missile',
        'superbwarfare:large_shell_ap', 'superbwarfare:large_shell_cm', 'superbwarfare:large_shell_gs',
        'superbwarfare:large_shell_he', 'superbwarfare:large_shell_wp', 'superbwarfare:ptkm_1r'
    ];

    // PTKM-1R 的校频幽匿感测体按要求简化为一个紫水晶碎片；批量化在后面统一翻倍。
    if (item === 'superbwarfare:ptkm_1r') {
        let sensor = findItem('minecraft:calibrated_sculk_sensor');
        if (sensor) sensor.ingredient = { item: 'minecraft:amethyst_shard' };
    }
    if (batchableSingles.indexOf(item) >= 0) {
        recipe.inputs.forEach(entry => entry.count *= 2);
        recipe.result.count = 3;
        return recipe;
    }

    // 原版绊线钩一次产出 2 个。单钩配方以两份原配方批量化，双钩配方可直接整除。
    if (item === 'superbwarfare:blu_43_mine') {
        recipe.result.count = 24;
        recipe.inputs = [
            { count: 2, ingredient: { item: 'superbwarfare:high_energy_explosives' } },
            { count: 2, ingredient: { item: 'minecraft:green_concrete' } },
            { count: 1, ingredient: { tag: 'forge:ingots/iron' } },
            { count: 1, ingredient: { item: 'minecraft:stick' } },
            { count: 1, ingredient: { tag: 'minecraft:planks' } }
        ];
        return recipe;
    }
    if (item === 'superbwarfare:tm_62') {
        recipe.result.count = 6;
        recipe.inputs = [
            { count: 12, ingredient: { item: 'superbwarfare:high_energy_explosives' } },
            { count: 4, ingredient: { item: 'minecraft:green_concrete' } },
            { count: 1, ingredient: { tag: 'forge:ingots/iron' } },
            { count: 1, ingredient: { item: 'minecraft:stick' } },
            { count: 1, ingredient: { tag: 'minecraft:planks' } }
        ];
        return recipe;
    }
    if (item === 'superbwarfare:claymore_mine') {
        recipe.result.count = 6;
        recipe.inputs = [
            { count: 2, ingredient: { item: 'superbwarfare:high_energy_explosives' } },
            { count: 5, ingredient: { tag: 'forge:ingots/iron' } },
            { count: 5, ingredient: { item: 'minecraft:stick' } },
            { count: 1, ingredient: { tag: 'minecraft:planks' } }
        ];
        return recipe;
    }
    if (item === 'superbwarfare:hand_grenade') {
        recipe.result.count = 12;
        recipe.inputs = [
            { count: 4, ingredient: { item: 'superbwarfare:high_energy_explosives' } },
            { count: 9, ingredient: { tag: 'forge:ingots/iron' } },
            { count: 1, ingredient: { item: 'minecraft:stick' } },
            { count: 1, ingredient: { tag: 'minecraft:planks' } }
        ];
        return recipe;
    }
    if (item === 'superbwarfare:rgo_grenade') {
        recipe.result.count = 6;
        recipe.inputs = [
            { count: 2, ingredient: { item: 'superbwarfare:high_energy_explosives' } },
            { count: 5, ingredient: { tag: 'forge:ingots/iron' } },
            { count: 1, ingredient: { item: 'minecraft:stick' } },
            { count: 1, ingredient: { tag: 'minecraft:planks' } }
        ];
        return recipe;
    }

    // 导引头：按要求不再消耗石头和木棍，只保留铁锭、石英、红石与紫水晶碎片。
    if (item === 'superbwarfare:seeker') {
        recipe.inputs = [
            { count: 6, ingredient: { tag: 'forge:ingots/iron' } },
            { count: 3, ingredient: { tag: 'forge:gems/quartz' } },
            { count: 4, ingredient: { item: 'minecraft:redstone' } },
            { count: 1, ingredient: { item: 'minecraft:amethyst_shard' } }
        ];
    }

    // 原版 TNT、避雷针和 1 火药烟花火箭展开为底层材料。
    let expandedInputs = [];
    recipe.inputs.forEach(entry => {
        if (entry.ingredient && entry.ingredient.item === 'minecraft:tnt') {
            expandedInputs.push({ count: entry.count * 4, ingredient: { tag: 'minecraft:sand' } });
            expandedInputs.push({ count: entry.count * 5, ingredient: { item: 'minecraft:gunpowder' } });
        } else if (entry.ingredient && entry.ingredient.item === 'minecraft:lightning_rod') {
            expandedInputs.push({ count: entry.count * 3, ingredient: { tag: 'forge:ingots/copper' } });
        } else if (entry.ingredient && entry.ingredient.item === 'minecraft:firework_rocket') {
            expandedInputs.push({ count: entry.count, ingredient: { item: 'minecraft:paper' } });
            expandedInputs.push({ count: entry.count, ingredient: { item: 'minecraft:gunpowder' } });
        } else {
            expandedInputs.push(entry);
        }
    });
    recipe.inputs = expandedInputs;

    // ------------------------------------------------------------------
    // 玩家确认的蓝图平衡调整（1.1.3）
    // 注意：只有需要固定产出的条目才 return，其余继续走下面的通用增产/节材逻辑，
    // 以免顺手改掉此前的既有档位。
    // ------------------------------------------------------------------

    // MEK 能量板：把消耗的 2 个灌注合金换成 2 个铁锭（继续走通用节材：锂粉 4 -> 3）。
    if (item === 'mekanism:energy_tablet') {
        let infused = findItem('mekanism:alloy_infused');
        if (infused) infused.ingredient = { item: 'minecraft:iron_ingot' };
    }

    // 精密构件专属蓝图（udsd_precision_mechanism）：三条路线都按真实配方原样呈现，
    // 不再叠加通用增产/节材，避免把 5 小齿轮 / 5 大齿轮 / 5 铁粒削成 4。
    if (recipe.category === 'udsd_precision_mechanism') return recipe;

    // 机械动力电容：2 锌板 + 2 铜板 + 3 红石 -> 3；装配工序免除木棍。
    if (item === 'createaddition:capacitor') {
        recipe.result.count = 3;
        recipe.inputs = [
            { count: 2, ingredient: { tag: 'forge:plates/zinc' } },
            { count: 2, ingredient: { tag: 'forge:plates/copper' } },
            { count: 3, ingredient: { item: 'minecraft:redstone' } }
        ];
        return recipe;
    }

    // 卓越前线武装模块：工程块材料保持 3（不还原成 4），材料包降到 3。
    // 只改蓝图，工作台那条 4 工程块 + 4 材料包的配方保持原样。
    if (item === 'superbwarfare:light_armament_module'
        || item === 'superbwarfare:medium_armament_module'
        || item === 'superbwarfare:heavy_armament_module') {
        recipe.inputs.forEach(entry => {
            let id = entry.ingredient && entry.ingredient.item;
            if (id === 'immersiveengineering:light_engineering'
                || id === 'immersiveengineering:heavy_engineering'
                || id === 'superbwarfare:medium_armament_module') entry.count = 3;
            else if (id && id.indexOf('_material_pack') > 0) entry.count = 3;
        });
        return recipe;
    }

    // 大型对地导弹：六种材料的复杂配方改为一次产出 2 个（TNT 已展开为沙子与火药）。
    if (item === 'superbwarfare:large_anti_ground_missile') {
        recipe.result.count = 2;
        return recipe;
    }

    // 小口径对空炮弹：蓝图产出由通用增产后的 24 提到 48（原基线 16）。
    if (item === 'superbwarfare:small_shell_aa') {
        recipe.result.count = 48;
        return recipe;
    }

    // 蜂群无人机：卓越前线电池换成机械动力电子管 / IE 高级电子元件（二选一原料）。
    // 产出沿用通用 4 -> 6 的蓝图增产。
    if (item === 'superbwarfare:swarm_drone') {
        let cell = findItem('superbwarfare:cell');
        if (cell) cell.ingredient = [
            { item: 'create:electron_tube' },
            { item: 'immersiveengineering:component_electronic_adv' }
        ];
    }

    // 火箭发动机：不再消耗纸（原烟花火箭展开出的那一项）。
    // 产出沿用通用 4 -> 6 的蓝图增产。
    if (item === 'superbwarfare:missile_engine') {
        recipe.inputs = recipe.inputs.filter(entry => {
            let id = entry.ingredient && entry.ingredient.item;
            return id !== 'minecraft:paper';
        });
    }

    // 古代处理器：5 金块 + 4 远古残骸 + 1 古代处理器 -> 6。
    if (item === 'superbwarfare:ancient_cpu') {
        let gold = findItem('minecraft:gold_block');
        if (gold) gold.count = 5;
        recipe.result.count = 6;
        return recipe;
    }

    if (item === 'create_tank_defenses:carbon_plate') {
        recipe.inputs[0].count = 2;
        return recipe;
    }
    let isWorkbench = source.indexOf('workbench') >= 0 || source.indexOf('installed jar:') >= 0;
    let needsChoice = source.indexOf('parallel') >= 0 || source.indexOf('alternative') >= 0;
    let isPureConversion = recipe.inputs.length <= 1;
    if (!isWorkbench || needsChoice || isPureConversion) return recipe;

    let oldCount = Number(recipe.result.count || 1);
    if (oldCount >= 2 && oldCount < 64) {
        recipe.result.count = Math.min(64, Math.floor(oldCount * 1.5));
        return recipe;
    }

    // 只动至少为 3 的最大一项；ceil(n/1.5) 保证该材料的效率不超过 1.5 倍，且不会归零。
    let target = null;
    recipe.inputs.forEach(entry => {
        if (entry.count >= 3 && (!target || entry.count > target.count)) target = entry;
    });
    if (target) target.count = Math.ceil(target.count / 1.5);
    return recipe;
};

// 军工蓝图批量化：先完成原有平衡，再等比放大，避免前面的早退分支漏处理。
// 不改变 IE 蓝图固定的加工时间/耗电；每件材料成本保持批量化前的比例。
global.udsdBatchMilitaryBlueprint = function (recipe) {
    if (!recipe) return null;
    if (recipe.category === 'udsd_special_demolition') {
        // 拉杆/绊线钩的木质部分由机械加工省略；保留展开后已有的铁用量。
        recipe.inputs = recipe.inputs.filter(entry => {
            let ingredient = entry.ingredient || {};
            return ingredient.item !== 'minecraft:stick'
                && ingredient.tag !== 'forge:rods/wooden'
                && ingredient.tag !== 'minecraft:planks'
                && ingredient.tag !== 'minecraft:logs';
        });
    }

    // 用户要求保留所有散装子弹配方；整盒生产在独立的新增配方中处理。
    if (global.UDSD_BLUEPRINT_AMMO_PER_BOX[recipe.result.item]) return recipe;
    if (recipe.result.item === 'mekanism:steel_casing') return recipe;

    // 批量耗材及其军工上游；储能设备、力场设备、面罩和武器升级模块不纳入。
    let categories = [
        'udsd_aerial_rockets', 'udsd_armament_modules', 'udsd_c4_bomb',
        'udsd_data_chip_substrate', 'udsd_data_electronics', 'udsd_electrical_assembly',
        'udsd_guided_missiles', 'udsd_industrial_plates', 'udsd_large_components',
        'udsd_large_projectiles', 'udsd_laser_unit', 'udsd_light_ammunition',
        'udsd_machine_components', 'udsd_precision_assembly', 'udsd_precision_mechanism',
        'udsd_processor_etching', 'udsd_research_modules',
        'udsd_small_projectiles_1', 'udsd_small_projectiles_2', 'udsd_special_arrows',
        'udsd_special_demolition', 'udsd_turret_acid_cores', 'udsd_turret_driving_cores',
        'udsd_turret_nether_cores', 'udsd_vehicle_cores', 'udsd_warhead_components'
    ];
    if (categories.indexOf(recipe.category) < 0) return recipe;
    // 大型电机含电池标签，标签中的充电物品可能不可堆叠，保留原批量。
    if (recipe.result.item === 'superbwarfare:large_motor') return recipe;

    let stackLimit = function (ingredient) {
        if (Array.isArray(ingredient)) {
            return Math.min.apply(null, ingredient.map(stackLimit));
        }
        if (ingredient.item) return Math.min(64, Item.of(ingredient.item).getMaxStackSize());
        // 本白名单涉及的板材、锭、粉、棒、玻璃等材料标签均按一组 64 计。
        return 64;
    };
    // 自动装配台产物直接经 DroppingMultiblockOutput 写入相邻库存/掉落，
    // 不占单个输出槽；沿用现有蓝图的批次数量规则（如 12 颗迫击炮弹）。
    // 产物批次上限 64，入库由物品处理器按各物品的实际堆叠上限分配。
    let factor = Math.min(4, Math.floor(64 / Number(recipe.result.count || 1)));
    recipe.inputs.forEach(entry => {
        factor = Math.min(factor, Math.floor(stackLimit(entry.ingredient) / entry.count));
    });
    // 每种输入至多一组，六种材料至多六格；禁止拆分同一材料规避数量限制。
    factor = Math.max(1, factor);
    recipe.inputs.forEach(entry => entry.count *= factor);
    recipe.result.count = Number(recipe.result.count || 1) * factor;
    return recipe;
};

global.udsdBalanceWorkbenchBlueprint = function (rawRecipe) {
    return global.udsdBatchMilitaryBlueprint(global.udsdBalanceWorkbenchBlueprintBase(rawRecipe));
};

global.UDSD_BLUEPRINT_AMMO_PER_BOX = {
    'superbwarfare:handgun_ammo': 30,
    'superbwarfare:rifle_ammo': 30,
    'superbwarfare:shotgun_ammo': 12,
    'superbwarfare:sniper_ammo': 12
};

global.udsdBoxedAmmunitionBlueprint = function (rawRecipe) {
    let perBox = global.UDSD_BLUEPRINT_AMMO_PER_BOX[rawRecipe.result.item];
    if (rawRecipe.category !== 'udsd_light_ammunition' || !perBox) return null;
    let recipe = global.udsdBalanceWorkbenchBlueprintBase(rawRecipe);
    // 新增整盒生产：原蓝图四批材料，每盒一张纸板或纤维板。
    // 手枪/步枪 256 发向下取整为 8 盒（240 发），不增发、不额外放大材料。
    let boxes = Math.floor(Number(recipe.result.count || 1) * 4 / perBox);
    recipe.inputs.forEach(entry => entry.count *= 4);
    recipe.inputs.push({ count: boxes, ingredient: [
        { item: 'create:cardboard' }, { item: 'immersiveengineering:fiberboard' }
    ] });
    recipe.result.item += '_box';
    recipe.result.count = boxes;
    return recipe;
};

// 蓝图袋按使用场景划分，允许交叉收录；SBW 武器模组蓝图例外，仅由军械商人出售。
global.UDSD_IE_BLUEPRINT_BAGS = {
    // 小口径转化可服务反器材步枪与轻型载具，因此进入单兵武器袋。
    'kubejs:unidentified_blueprint_bag_infantry': [
        'udsd_special_demolition', 'udsd_c4_bomb', 'udsd_special_arrows',
        'udsd_light_ammunition', 'udsd_small_projectiles_2', 'udsd_universal_ammo_conversion_small', 'udsd_guided_missiles',
        'bullet', 'specialBullet', 'bannerpatterns'
    ],
    // 大口径转化仅进入重武器袋；小口径转化在此交叉收录，覆盖车载机炮后勤。
    'kubejs:unidentified_blueprint_bag_heavy_weapons': [
        'udsd_aerial_rockets', 'udsd_guided_missiles', 'udsd_laser_unit',
        'udsd_small_projectiles_1', 'udsd_small_projectiles_2',
        'udsd_large_projectiles', 'udsd_universal_ammo_conversion_large', 'udsd_universal_ammo_conversion_small',
        'udsd_warhead_components', 'udsd_armament_modules',
        'udsd_large_components', 'udsd_c4_bomb'
    ],
    'kubejs:unidentified_blueprint_bag_vehicle': [
        'udsd_vehicle_cores', 'udsd_large_components', 'udsd_armament_modules',
        'udsd_machine_components', 'udsd_precision_assembly', 'udsd_precision_mechanism', 'udsd_electrical_assembly',
        'udsd_battery_assembly_2', 'udsd_laser_unit',
        'udsd_industrial_plates',
        'components', 'molds'
    ],
    'kubejs:unidentified_blueprint_bag_electronics': [
        'udsd_battery_assembly_1', 'udsd_battery_assembly_2', 'udsd_mffs_battery',
        'udsd_data_chip_substrate', 'udsd_data_electronics',
        'udsd_electrical_assembly', 'udsd_processor_etching', 'udsd_precision_assembly',
        'udsd_precision_mechanism', 'udsd_research_modules', 'udsd_machine_components', 'electrode'
    ],
    'kubejs:unidentified_blueprint_bag_defense': [
        'udsd_biological_spore_bait', 'udsd_focus_matrix', 'udsd_forcefield_projector',
        'udsd_pollution_visual_filter', 'udsd_industrial_plates',
        'udsd_turret_acid_cores', 'udsd_turret_driving_cores', 'udsd_turret_nether_cores',
        'udsd_machine_components', 'udsd_electrical_assembly', 'udsd_battery_assembly_2'
    ]
};
