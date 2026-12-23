// priority: 10
// 文件名: spore_recipes_and_recycling.js
// 功能: 统合所有与 Spore 相关的合成表修改、物资回收、阶段加工配方

ServerEvents.recipes(event => {
    // ======================================================
    // 0. Spore 2.2.0j 卤素灯原配方兼容修复
    // ======================================================
    // JAR 原始 JSON 使用了 result.id（新版格式），在 MC 1.20.1 Forge 上结果物解析为空。
    // 这里严格保持 JAR 原始材料与结构，仅将结果字段按 1.20.1 格式修正为 result.item。
    event.remove({ id: 'spore:halogen_light' });
    event.remove({ id: 'spore:broken_halogen_light' });

    // 原 JAR: data/spore/recipes/halogen_light.json
    // XRX / TRT / XRX；R=无色玻璃板，T=红石，X=铁粒 -> 卤素灯。
    event.custom({
        type: 'minecraft:crafting_shaped',
        pattern: [
            'XRX',
            'TRT',
            'XRX'
        ],
        key: {
            R: { tag: 'forge:glass_panes/colorless' },
            T: { item: 'minecraft:redstone' },
            X: { item: 'minecraft:iron_nugget' }
        },
        result: { item: 'spore:halogen_light' }
    }).id('spore:halogen_light');

    // 原 JAR: data/spore/recipes/broken_halogen_light.json
    // 破损卤素灯 + 无色玻璃板 -> 修复为正常卤素灯。
    event.custom({
        type: 'minecraft:crafting_shapeless',
        ingredients: [
            { item: 'spore:broken_halogen_light' },
            { tag: 'forge:glass_panes/colorless' }
        ],
        result: { item: 'spore:halogen_light' }
    }).id('spore:broken_halogen_light');

    // ======================================================
    // 1. Spore 基础组织处理 & 聚合生物质回收
    // ======================================================
    

// [Create 搅拌] 大脑 + 1桶营养膏
// -> 必定返还1个大脑
// -> 50%额外获得1个大脑
// -> 5%额外获得1个脑块
event.recipes.create.mixing(
    [
        'spore:cerebrum',
        Item.of('spore:cerebrum').withChance(0.5),
        Item.of('spore:brain_remnants').withChance(0.05)
    ],
    [
        'spore:cerebrum',
        Fluid.of('mekanism:nutritional_paste', 1000)
    ]
).id('kubejs:create/mixing_cerebrum_nutritional_paste');

    // [Create 搅拌] 卷曲蕨 + 250 mB 营养糊剂
    // -> 返还卷曲蕨，产生 50 mB 污水，并有 10% 概率获得蕨菜嫩芽。
    event.recipes.create.mixing(
        [
            'alexscaves:curly_fern',
            Item.of('alexscaves:fiddlehead').withChance(0.1),
            Fluid.of('adpother:polluted_water_still', 50)
        ],
        [
            'alexscaves:curly_fern',
            Fluid.of('mekanism:nutritional_paste', 250)
        ]
    ).id('kubejs:create/mixing/curly_fern_cultivation');

    // [Create 加热搅拌] 4 腐生质 + 卷曲蕨 + 125 mB 营养糊剂
    // -> 1 腐烂蕨与 1 蕨菜嫩芽。
    event.recipes.create.mixing(
        [
            'spore:rotten_fern',
            'alexscaves:fiddlehead'
        ],
        [
            '4x spore:biomass',
            'alexscaves:curly_fern',
            Fluid.of('mekanism:nutritional_paste', 125)
        ]
    ).heated().id('kubejs:create/mixing/rotten_fern_cultivation');
    
    // [Mekanism 冶金灌注] 聚合生物质 -> 硝化粉
    event.recipes.mekanism.metallurgic_infusing(
        'createbigcannons:nitropowder', 
        '#spore:corrosive_parts', 
        '20x mekanism:carbon'
    ).id('kubejs:mekanism/infusing_amalgamated_biomass_to_nitropowder');

    // [Create 粉碎] 聚合生物质 -> 坦克装甲粉尘 / 下界合金粉 (抽奖)
    event.recipes.create.crushing([
        Item.of('create_tank_defenses:alpha_titanium_dust').withChance(0.25),
        Item.of('create_tank_defenses:titanium_dust').withChance(0.25),
        Item.of('create_tank_defenses:plastanium_dust').withChance(0.25),
        Item.of('mekanism:dust_netherite').withChance(0.01)
    ], '#spore:amalgamated_biomass').id('kubejs:crushing/spore_amalgamated_biomass_to_rare_dusts');

    // [Create 粉碎] Spore 感染部位 -> 随机污浊矿粉（各项独立判定）。
    // 普通金属 4%，金/锇/铀 2%；恢复锡粉并移除污浊下界合金碎片。
    const sporeBodyPartDirtyDustOutputs = [
        Item.of('mekanism:dirty_dust_iron').withChance(0.04),
        Item.of('mekanism:dirty_dust_copper').withChance(0.04),
        Item.of('mekanism:dirty_dust_tin').withChance(0.04),
        Item.of('mekanism:dirty_dust_lead').withChance(0.04),
        Item.of('mekanism:dirty_dust_gold').withChance(0.02),
        Item.of('mekanism:dirty_dust_osmium').withChance(0.02),
        Item.of('mekanism:dirty_dust_uranium').withChance(0.02)
    ];

    event.recipes.create.crushing(
        sporeBodyPartDirtyDustOutputs,
        '#spore:body_parts'
    ).id('kubejs:crushing/spore_inf_parts_to_dirty_dusts');

    // [Create 搅拌 - 加热] Spore 感染部位 + 250mB 水 -> 液态经验（高频回收，避免 1000mB 工作盆卡液）
    event.recipes.create.mixing(
        Fluid.of('create_enchantment_industry:experience', 9),
        ['#spore:inf_parts', Fluid.of('minecraft:water', 250)]
    ).heated().id('kubejs:mixing/spore_inf_parts_to_xp');

    // ======================================================
    // 2. 深度化学生成 (Mekanism 联动)
    // ======================================================

    // [Mekanism 加压反应室] 感染部位 + 100 mB 盐酸 -> 酸蚀晶簇。
    // 氢气作为还原/保护气：输入 2 mB、返还 1 mB，净损耗一半。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { tag: 'spore:body_parts' } },
        fluidInput: { amount: 100, fluid: 'mekanism:hydrogen_chloride' },
        gasInput: { amount: 2, gas: 'mekanism:hydrogen' },
        itemOutput: { item: 'kubejs:acid_etched_geode', count: 1 },
        gasOutput: { amount: 1, gas: 'mekanism:hydrogen' },
        duration: 100,
        energyRequired: 2048
    }).id('kubejs:mekanism/prc/spore_body_parts_hydrochloric_acid_to_geode');

    // [Create 粉碎] 酸蚀晶簇 -> 对应矿物碎块（各项独立判定）。
    // 不再由粉碎直接产氟石；恢复锡碎块。
    const acidEtchedGeodeShardOutputs = [
        Item.of('mekanism:shard_iron').withChance(0.25),
        Item.of('mekanism:shard_copper').withChance(0.25),
        Item.of('mekanism:shard_tin').withChance(0.25),
        Item.of('mekanism:shard_gold').withChance(0.15),
        Item.of('mekanism:shard_osmium').withChance(0.20),
        Item.of('mekanism:shard_lead').withChance(0.15),
        Item.of('mekanism:shard_uranium').withChance(0.05)
    ];

    event.recipes.create.crushing(
        acidEtchedGeodeShardOutputs,
        'kubejs:acid_etched_geode'
    ).id('kubejs:crushing/acid_etched_geode');

    // [Mekanism 富集仓] 保留氟石定向回收：1 晶簇 -> 1 氟石。
    event.recipes.mekanism.enriching(
        'mekanism:fluorite_gem',
        'kubejs:acid_etched_geode'
    ).id('kubejs:mekanism/enriching/acid_etched_geode_to_fluorite');

    // ======================================================
    // 3. 特殊组织转化 (原版/洞穴联动)
    // ======================================================

    // [已禁用] Create 洗涤：spore:tendons / spore:nerves -> 原版非金属矿物
    // 这两条路线会让可持续获取的真菌组织直接转化为煤炭、紫水晶、石英、青金石、绿宝石和钻石，现整体停用。
    /*
    ['spore:tendons', 'spore:nerves'].forEach(inputItem => {
        let itemName = inputItem.split(':')[1];
        event.recipes.create.splashing([
            Item.of('minecraft:coal').withChance(0.80),
            Item.of('minecraft:amethyst_shard').withChance(0.20),
            Item.of('minecraft:quartz').withChance(0.20),
            Item.of('minecraft:lapis_lazuli').withChance(0.40),
            Item.of('minecraft:emerald').withChance(0.05),
            Item.of('minecraft:diamond').withChance(0.02)
        ], inputItem).id(`kubejs:splashing/${itemName}_to_vanilla_minerals`);
    });
    */

    // [Create 缠魂] 腐败组织 -> 转化 Alex's Caves 掉落物
    event.recipes.create.haunting([
        Item.of('alexscaves:marine_snow').withChance(0.80),
        Item.of('alexscaves:moth_dust').withChance(0.45),
        Item.of('alexscaves:ferrouslime_ball').withChance(0.45),
        Item.of('alexscaves:pewen_sap').withChance(0.45),
        Item.of('alexscaves:bioluminesscence').withChance(0.40), 
        Item.of('alexscaves:floater').withChance(0.45),
        Item.of('alexscaves:raw_scarlet_neodymium').withChance(0.45),
        Item.of('alexscaves:raw_azure_neodymium').withChance(0.45)
    ], '#spore:putrid_parts').id('kubejs:haunting/spore_putrid_to_alex_drops');

    // ======================================================
    // 4. 关键装备与多方块合成
    // ======================================================

    // 孢子净化器 (自定义机器)
    event.shaped('kubejs:spore_purifier', [
        'AAA',
        'ABA',
        'AAA'
    ], {
        A: 'minecraft:amethyst_shard',  
        B: 'mekanism:steel_casing'      
    });

    // 聚合物粉 配方调整
    event.remove({ output: 'spore:compound' });
    event.recipes.create.mixing(
        'spore:compound',
        ['alexscaves:polymer_plate', 'spore:amethyst_dust']
    ).id('kubejs:mixing/alex_plate_to_spore_polymer');

    // CDU 序列组装
    let cdu_inter = 'create:andesite_casing';
    event.recipes.create.sequenced_assembly(
        ['spore:cdu'], 'refinedstorage:machine_casing', [
            event.recipes.create.deploying(cdu_inter, [cdu_inter, 'create:precision_mechanism']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, 'alexscaves:polymer_plate']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, '#forge:ingots/steel']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, '#forge:ingots/steel']),
            event.recipes.create.deploying(cdu_inter, [cdu_inter, 'alexscaves:polymer_plate'])
        ]
    ).transitionalItem(cdu_inter).loops(1).id('kubejs:sequenced_assembly/spore_cdu');
    
    // 冰罐 序列組裝
    let ice_inter = 'kubejs:incomplete_ice_canister'; 
    event.recipes.create.sequenced_assembly(
        ['spore:ice_canister'], 'spore:compound_plate', [
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, 'minecraft:blue_ice']),
            event.recipes.create.deploying(ice_inter, [ice_inter, '#forge:nuggets/lead'])
        ]
    ).transitionalItem(ice_inter).loops(1).id('kubejs:sequenced_assembly/spore_ice_canister');

    // 躯干与对应的糊剂产出量 (mB)
    const torsoData = {
        'spore:cooked_torso': 700,
        'spore:stuffed_torso': 350,
        'spore:decayed_torso': 100
    }

    for (let torso in torsoData) {
        let amount = torsoData[torso]

        // 仅保留 Create 机械搅拌（加热）配方
        event.recipes.create.mixing(
            Fluid.of('mekanism:nutritional_paste', amount), 
            torso
        ).heated()
    }

    for (let torso in torsoData) {
        let amount = torsoData[torso];
        let torsoName = torso.split(':')[1];

        // ==========================================
        // 方案 B：加压反应室 (PRC) - JSON 格式修复版
        // 使用 event.custom 绕过 KubeJS 的字符串解析 Bug，完美兼容合法的气体输入输出
        // ==========================================
        // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
        // event.custom({
        //     type: "mekanism:reaction",
        //     itemInput: { ingredient: { item: torso } },
        //     fluidInput: { amount: 100, fluid: "minecraft:water" },
        //     gasInput: { amount: 10, gas: "mekanism:oxygen" },
        //     itemOutput: { item: "mekanism:bio_fuel", count: 2 },
        //     gasOutput: { amount: 10, gas: "mekanism:oxygen" },
        //     duration: 100,
        //     energyRequired: 800
        // }).id(`kubejs:mekanism/prc/${torsoName}_to_paste_fixed`);
        event.custom({
            type: "mekanism:reaction",
            itemInput: { ingredient: { item: torso } },
            fluidInput: { amount: 100, fluid: "minecraft:water" },
            gasInput: { amount: 10, gas: "mekanism:oxygen" },
            itemOutput: { item: "mekanism:bio_fuel", count: 2 },
            gasOutput: { amount: 10, gas: "mekanism:oxygen" },
            duration: 100,
            energyRequired: 800
        }).id(`kubejs:mekanism/prc/${torsoName}_to_paste_fixed`);
    }
    // ======================================================
    // 5. 肿瘤合成产出平衡调整 (8 -> 1)
    // ======================================================

    // 移除原有的高产出配方
    event.remove({ output: 'spore:sicken_tumor' });
    event.remove({ output: 'spore:calcified_tumor' });
    event.remove({ output: 'spore:bile_tumor' });
    event.remove({ output: 'spore:frozen_tumor' });

    // 重新添加配方，输出量修改为 1
    // 腐蚀肿瘤
    event.shaped('1x spore:sicken_tumor', [
        'TTT',
        'TCT',
        'TTT'
    ], {
        T: 'spore:tumor',
        C: 'spore:corrosive_sack'
    }).id('kubejs:shaped/sicken_tumor_nerf');

    // 钙化肿瘤
    event.shaped('1x spore:calcified_tumor', [
        'TTT',
        'TST',
        'TTT'
    ], {
        T: 'spore:tumor',
        S: 'spore:spine_fragment'
    }).id('kubejs:shaped/calcified_tumor_nerf');

    // 胆汁肿瘤
    event.shaped('1x spore:bile_tumor', [
        'TTT',
        'TBT',
        'TTT'
    ], {
        T: 'spore:tumor',
        B: 'spore:bucket_of_bile' 
    }).id('kubejs:shaped/bile_tumor_nerf');

    // 冰冻肿瘤
    event.shaped('1x spore:frozen_tumor', [
        'TTT',
        'TIT',
        'TTT'
    ], {
        T: 'spore:tumor',
        I: 'spore:ice_canister'
    }).id('kubejs:shaped/frozen_tumor_nerf');

    // ======================================================
    // 6. 肿瘤批量生产 (Create 机械搅拌)
    // ======================================================

    // 腐蚀肿瘤 (加热；量产线流体统一压到 500mB)
    event.recipes.create.mixing(
        '4x spore:sicken_tumor',
        [
            '8x spore:tumor', 
            'spore:corrosive_sack', 
            Fluid.of('mekanism:nutritional_paste', 500)
        ]
    ).heated().id('kubejs:mixing/sicken_tumor_mass_produce');

    // 钙化肿瘤 (加热)
    event.recipes.create.mixing(
        '4x spore:calcified_tumor',
        [
            '8x spore:tumor', 
            'spore:spine_fragment', 
            Fluid.of('mekanism:nutritional_paste', 500)
        ]
    ).heated().id('kubejs:mixing/calcified_tumor_mass_produce');

    // 胆汁肿瘤 (加热，额外返还空桶)
    // 注意：输出端使用数组来同时输出肿瘤和空桶
    event.recipes.create.mixing(
        ['4x spore:bile_tumor', 'minecraft:bucket'],
        [
            '8x spore:tumor', 
            'spore:bucket_of_bile', 
            Fluid.of('mekanism:nutritional_paste', 500)
        ]
    ).heated().id('kubejs:mixing/bile_tumor_mass_produce');

    // 冰冻肿瘤 (常温，额外需要8个蓝冰)
    // 注意：去掉了 .heated()，并在输入数组中追加了蓝冰
    event.recipes.create.mixing(
        '4x spore:frozen_tumor',
        [
            '8x spore:tumor', 
            'spore:ice_canister', 
            '8x minecraft:blue_ice',
            Fluid.of('mekanism:nutritional_paste', 500)
        ]
    ).id('kubejs:mixing/frozen_tumor_mass_produce');

    // ======================================================
    // 肿瘤增殖与工业化培养 (Tumor Cultivation)
    // ======================================================

    // 1. 工作台基准：1 个肿瘤 + 8 个腐生质 = 2 个肿瘤。
    event.remove({ id: 'spore:tumor' }); // 移除原高产配方
    event.shaped('2x spore:tumor', [
        'BBB',
        'BTB',
        'BBB'
    ], {
        T: 'spore:tumor',
        B: 'spore:biomass'
    }).id('kubejs:shaped/tumor_multiplication_nerfed');

    // ------------------------------------------
    // 2. 机械动力 (Create)：单次加热搅拌培养。
    // 消耗 1 肿瘤与 800 mB 营养糊；保底返还 1 肿瘤，50% 概率额外产出 1 肿瘤。
    // ------------------------------------------
    event.recipes.create.mixing(
        [
            'spore:tumor',
            Item.of('spore:tumor').withChance(0.5)
        ],
        [
            'spore:tumor',
            Fluid.of('mekanism:nutritional_paste', 800)
        ]
    ).heated().id('kubejs:create/mixing/tumor_cultivation_chance');

    // ------------------------------------------
    // 4. 通用机械 (Mekanism)：PRC 核燃料催化肿瘤培养。
    // 8 腐生质等价营养糊 = 1600 mB。三条路线均消耗 10 mB 核系气体，产出 2 肿瘤与 10 mB 氧气。
    // PRC 默认基础能耗为 5 J/t；energyRequired=15 使总功率恰为 20 J/t（默认的 4 倍）。
    // ------------------------------------------
    const tumorNuclearCatalysts = [
        { id: 'fissile_fuel', gas: 'mekanism:fissile_fuel' },
        { id: 'spent_nuclear_waste', gas: 'mekanism:spent_nuclear_waste' },
        { id: 'fusion_fuel', gas: 'mekanismgenerators:fusion_fuel' }
    ];

    tumorNuclearCatalysts.forEach(catalyst => {
        event.custom({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { item: 'spore:tumor' } },
            fluidInput: { amount: 1600, fluid: 'mekanism:nutritional_paste' },
            gasInput: { amount: 10, gas: catalyst.gas },
            itemOutput: { item: 'spore:tumor', count: 2 },
            gasOutput: { amount: 10, gas: 'mekanism:oxygen' },
            duration: 100,
            energyRequired: 15
        }).id(`kubejs:mekanism/prc/tumor_cultivation_${catalyst.id}`);
    });

    // 用尽的核废料补充路线：不需要肿瘤母体，以突变纤维作为培养核。
    // energyRequired=35 + 基础 5 = 40 J/t，即 PRC 默认功率的 8 倍。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'spore:mutated_fiber' } },
        fluidInput: { amount: 1600, fluid: 'mekanism:nutritional_paste' },
        gasInput: { amount: 1000, gas: 'mekanism:spent_nuclear_waste' },
        itemOutput: { item: 'spore:tumor', count: 1 },
        duration: 100,
        energyRequired: 35
    }).id('kubejs:mekanism/prc/tumor_cultivation_spent_waste_supplement');

    // ==============================================================================
    // 肿瘤电弧炉模块化量产线 (Arc Furnace Tumor Production)
    // 腐生质路线：64 添加剂 -> 9 肿瘤；其他路线保持原添加剂数量 -> 2 肿瘤。
    // ==============================================================================
    
    const tumorRecipes = [
        { id: 'biomass', item: 'spore:biomass', count: 64, output: 9, time: 200, energy: 128000 },
        { id: 'bio_fuel', item: 'mekanism:bio_fuel', count: 64, output: 2, time: 200, energy: 128000 },
        { id: 'toxic_paste', item: 'alexscaves:toxic_paste', count: 64, output: 2, time: 400, energy: 256000 },
        { id: 'marine_snow', item: 'alexscaves:marine_snow', count: 64, output: 2, time: 400, energy: 256000 },
        { id: 'guano', item: 'alexscaves:guano', count: 64, output: 2, time: 400, energy: 256000 },
        { id: 'gelatins1', item: 'alexscaves:gelatin_blue', count: 24, output: 2, time: 300, energy: 192000 },
        { id: 'gelatins2', item: 'alexscaves:gelatin_pink', count: 24, output: 2, time: 300, energy: 192000 },
        { id: 'gelatins3', item: 'alexscaves:gelatin_yellow', count: 24, output: 2, time: 300, energy: 192000 },
        { id: 'gelatins4', item: 'alexscaves:gelatin_green', count: 24, output: 2, time: 300, energy: 192000 },
        { id: 'gelatins5', item: 'alexscaves:gelatin_red', count: 24, output: 2, time: 300, energy: 192000 },
        { id: 'caramel', item: 'alexscaves:caramel', count: 24, output: 2, time: 300, energy: 192000 },
        { id: 'biomass_pellet', item: 'createaddition:biomass_pellet', count: 32, output: 2, time: 300, energy: 192000 }
    ];

    tumorRecipes.forEach(recipe => {
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [
                { item: 'spore:tumor', count: recipe.output }
            ],
            input: { item: 'spore:tumor' }, // 母体引导
            additives: [
                { base_ingredient: { item: recipe.item }, count: recipe.count }
            ],
            slag: { item: 'immersiveengineering:slag' },
            time: recipe.time,
            energy: recipe.energy
        }).id(`kubejs:ie/arc_furnace/tumor_production_${recipe.id}`);
    });
});

ServerEvents.recipes(event => {
    // 重型陣列淨化塔 - 5x5 機械動力合成配方
    event.recipes.create.mechanical_crafting('kubejs:industrial_purification_tower', [
        'SSSSS',
        'SPAPS',
        'SACAS',
        'SPAPS',
        'SSSSS'
    ], {
        S: 'mekanism:steel_casing',
        A: 'create:encased_fan', // 已替換為機殼風扇
        P: 'sophisticatedbackpacks:advanced_pump_upgrade',
        C: 'mekanism:advanced_control_circuit' // 已替換為進階控制電路
    });

    // Create 平行路线：精密构件替代中心高级控制电路，产量保持不变。
    event.recipes.create.mechanical_crafting('kubejs:industrial_purification_tower', [
        'SSSSS',
        'SPAPS',
        'SACAS',
        'SPAPS',
        'SSSSS'
    ], {
        S: 'mekanism:steel_casing',
        A: 'create:encased_fan',
        P: 'sophisticatedbackpacks:advanced_pump_upgrade',
        C: 'create:precision_mechanism'
    }).id('kubejs:create/mechanical_crafting/industrial_purification_tower_precision_mechanism');
});

ServerEvents.recipes(event => {
    // 区域孢子吸纳器 - 5x5 机械动力合成配方
    event.recipes.create.mechanical_crafting('kubejs:area_spore_absorber', [
        'SSSSS',
        'SPAPS',
        'SACAS',
        'SPAPS',
        'SSSSS'
    ], {
        S: 'mekanism:steel_casing',
        A: 'spore:container', // 替换了鼓风机 (create:encased_fan)
        P: 'spore:cdu', // 替换了高级泵升级 (sophisticatedbackpacks:advanced_pump_upgrade)
        C: 'mekanism:advanced_control_circuit' // 沿用之前中心替换的进阶控制电路
    });

    // Create 平行路线：精密构件替代中心高级控制电路，保留容器与 CDU 成本。
    event.recipes.create.mechanical_crafting('kubejs:area_spore_absorber', [
        'SSSSS',
        'SPAPS',
        'SACAS',
        'SPAPS',
        'SSSSS'
    ], {
        S: 'mekanism:steel_casing',
        A: 'spore:container',
        P: 'spore:cdu',
        C: 'create:precision_mechanism'
    }).id('kubejs:create/mechanical_crafting/area_spore_absorber_precision_mechanism');

    // 移除 spore:zoaholic 可能存在的原有配方（视需求决定是否保留这行）
    event.remove({ output: 'spore:zoaholic' });

    // 机械动力：动力合成 spore:zoaholic
    event.recipes.create.mechanical_crafting('spore:zoaholic', [
        'S    ',
        'B EEE',
        'HHHHH',
        'HGFGH',
        'HHHHH'
    ], {
        // 使用数组来实现物品的平替：HOP石墨锭 或 硬质合金锭
        H: ['immersiveengineering:ingot_hop_graphite', 'superbwarfare:cemented_carbide_ingot', 'createbigcannons:cast_iron_ingot'],
        // 反应堆玻璃
        G: 'mekanismgenerators:reactor_glass',
        // 脑残骸
        B: 'spore:brain_remnants',
        // 电子控制件平替：Spore 电路板、高级电子元件或 Create 精密构件
        E: ['spore:circuit_board', 'immersiveengineering:component_electronic_adv', 'create:precision_mechanism'],
        F: ['spore:container'],
        // 钢锭
        S: 'immersiveengineering:ingot_steel'
        // 注：空格 ' ' 在 KubeJS 的 Create 配方中默认代表空槽（空气），无需单独定义
    }).id('kubejs:mechanical_crafting/spore_zoaholic');

    // 移除原有的工作台配方（同时排除了有序和无序，避免遗漏）
    event.remove({ output: 'spore:container', type: 'minecraft:crafting_shaped' });
    event.remove({ output: 'spore:container', type: 'minecraft:crafting_shapeless' });

    // 机械动力：5x5 动力合成 spore:container (一次产出 2 个)
    event.recipes.create.mechanical_crafting('2x spore:container', [
        'PPPPP',
        'CG GC',
        'CG GC',
        'CG GC',
        'PPPPP'
    ], {
        // 复合装甲板 / 复合板
        P: 'spore:compound_plate',
        // 硬质合金锭
        C: 'superbwarfare:cemented_carbide_ingot',
        // 反应堆玻璃
        G: 'mekanismgenerators:reactor_glass'
        // 空格 ' ' 代表中间的空气/空槽
    }).id('kubejs:mechanical_crafting/spore_container');
    
    // 彻底移除 spore:incubator 的原有配方
    event.remove({ output: 'spore:incubator' });

    // 机械动力：5x4 动力合成 spore:incubator
    event.recipes.create.mechanical_crafting('spore:incubator', [
        'SSDSS',
        'SCCCS',
        'SCFCS',
        'SSSSS'
    ], {
        // 钢块 (使用 Forge 矿物词典标签，提升兼容性)
        S: '#forge:storage_blocks/steel',
        // 孢子容器 (上一环刚做好的产物)
        C: 'spore:container',
        F: 'spore:cdu',
        // 加固门
        D: 'spore:reinforced_door'
    }).id('kubejs:mechanical_crafting/spore_incubator');

    // 移除原有配方，确保配方唯一性
    event.remove({ output: 'spore:surgery_table' });

    // 声明任意注射器合集
    const any_syringe = [
        'spore:vampiric_syringe', 
        'spore:calcified_syringe', 
        'spore:bezerk_syringe',
        'spore:rotten_syringe', 
        'spore:toxic_syringe', 
        'spore:reinforced_syringe',
        'spore:skeletal_syringe', 
        'spore:drowned_syringe', 
        'spore:charred_syringe'
    ];

    // 声明桌腿合金平替材质
    const leg_material = [
        'superbwarfare:cemented_carbide_ingot',
        'immersiveengineering:ingot_hop_graphite',
        'createbigcannons:cast_iron_ingot'
    ];

    // 机械动力：5x5 动力合成 spore:surgery_table
    event.recipes.create.mechanical_crafting('spore:surgery_table', [
        'YPYKY',  // 手术器械：注射器、PCI、注射器、小刀、注射器
        'CCCCC',  // 手术台面：复合板
        'L   L',  // 桌腿与中间留空
        'L   L',  
        'L   L'   
    ], {
        // Y: 注射器 (任意一种，3个位置独立计算，玩家可以混用不同注射器)
        Y: any_syringe,
        
        // P: 满耐久 (无损) 的 PCI 
        P: 'spore:pci',
        
        // K: 赛特斯石英刀或其它 AE2 刀具
        K: '#ae2:knife',
        
        // C: 复合板
        C: 'spore:compound_plate',
        
        // L: 高强度桌腿材质
        L: leg_material
    }).id('kubejs:mechanical_crafting/spore_surgery_table');

    // 移除这三种门可能存在的原有配方
    event.remove({ output: 'spore:reinforced_door' });
    event.remove({ output: 'spore:frozen_reinforced_door' });
    event.remove({ output: 'spore:rusted_reinforced_door' });

    // ==========================================
    // 1. 加固门 (5x3 机械动力合成)
    // ==========================================
    // 设计说明：5x3 的矩阵，把阀门把手放在右侧中间位置，模拟重型金库门的结构。
    event.recipes.create.mechanical_crafting('spore:reinforced_door', [
        'SSS',
        'SSS',
        'SVS',
        'SSS',
        'SSS'
    ], {
        // 指定沉浸工程的钢块
        S: 'immersiveengineering:storage_steel',
        // 机械动力：阀门把手 (支持各种颜色的把手平替)
        V: '#create:valve_handles'
    }).id('kubejs:mechanical_crafting/spore_reinforced_door');

    // ==========================================
    // 2. 冰封加固门 (原版有序合成)
    // ==========================================
    // 1 个加固门被 8 个蓝冰紧紧包裹
    event.shaped('spore:frozen_reinforced_door', [
        'III',
        'IDI',
        'III'
    ], {
        I: 'minecraft:blue_ice',
        D: 'spore:reinforced_door'
    }).id('kubejs:shaped/spore_frozen_reinforced_door');

    // ==========================================
    // 3. 锈蚀加固门 (原版有序合成)
    // ==========================================
    // 1 个加固门和 8 桶水。机制会自动将 8 个空桶留在玩家的合成槽内。
    event.shaped('spore:rusted_reinforced_door', [
        'WWW',
        'WDW',
        'WWW'
    ], {
        W: 'minecraft:water_bucket',
        D: 'spore:reinforced_door'
    }).id('kubejs:shaped/spore_rusted_reinforced_door');

    // ==========================================
    // 4. 冰封门解冻恢复 (高炉烧炼)
    // ==========================================
    // 放入高炉进行高温烘烤，去除冰层恢复为普通加固门
    // event.blasting(输出, 输入)
    event.blasting('spore:reinforced_door', 'spore:frozen_reinforced_door')
         .id('kubejs:blasting/thaw_frozen_reinforced_door');



});
