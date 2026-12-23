// 1.1.3 Immersive Technology / IE / IP 热水兼容。
// 原有普通水配方保持不变；本文件只注册独立热水路线与已确认的新工业配方。

ServerEvents.tags('fluid', event => {
    // IE、IP 与 IT 的机器配方使用 FluidTagInput，因此为 IT 热水建立精确的单流体标签。
    event.add('kubejs:it_hot_water', 'immersivetechnology:hot_water');
    event.add('kubejs:it_polluted_water', 'adpother:polluted_water_still');
});

ServerEvents.tags('item', event => {
    // 统一骨材标签：原版骨块与 Alex's Caves 大型骨块不再注册为两套配方。
    event.add('kubejs:bone_worm_hydrolysis_blocks', 'minecraft:bone_block');
    event.add('kubejs:bone_worm_hydrolysis_blocks', '#alexscaves:large_bone_blocks');
});

ServerEvents.recipes(event => {
    const hotWater = amount => Fluid.of('immersivetechnology:hot_water', amount);
    const water = amount => Fluid.of('minecraft:water', amount);
    const pollutedWater = amount => Fluid.of('adpother:polluted_water_still', amount);

    // ===== Create：沉浸系基础流体平行路线 =====

    // 红石酸：与 IE 原生搅拌机保持等体积转化，缩小为 125 mB 的机械动力批次。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'minecraft:redstone' },
            { amount: 125, fluid: 'minecraft:water', nbt: {} }
        ],
        results: [
            { amount: 125, fluid: 'immersiveengineering:redstone_acid', nbt: {} }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:1_1_3/immersive_fluids/create/redstone_acid');

    // 硫酸：50 mB 小批量机械动力路线；硫粉成本不随 IE 配方等比例缩减。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { tag: 'forge:dusts/sulfur' },
            { amount: 50, fluid: 'minecraft:water', nbt: {} }
        ],
        results: [
            { amount: 50, fluid: 'mekanism:sulfuric_acid', nbt: {} }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:1_1_3/immersive_fluids/create/sulfuric_acid');

    // 热水：先注册过热大批次，降低过热工作盆先匹配 50 mB 小批次的可能。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { amount: 250, fluid: 'minecraft:water', nbt: {} }
        ],
        results: [
            { amount: 250, fluid: 'immersivetechnology:hot_water', nbt: {} }
        ],
        heatRequirement: 'superheated'
    }).id('kubejs:1_1_3/immersive_fluids/create/hot_water_superheated');

    // 普通加热需要防爆沸介质；介质作为工作盆内的稳定载体，处理后 100% 返还。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'alexscaves:polymer_plate' },
            { amount: 50, fluid: 'minecraft:water', nbt: {} }
        ],
        results: [
            { item: 'alexscaves:polymer_plate' },
            { amount: 50, fluid: 'immersivetechnology:hot_water', nbt: {} }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:1_1_3/immersive_fluids/create/hot_water_heated_polymer_plate');

    event.custom({
        type: 'create:mixing',
        ingredients: [
            { item: 'mekanism:substrate' },
            { amount: 50, fluid: 'minecraft:water', nbt: {} }
        ],
        results: [
            { item: 'mekanism:substrate' },
            { amount: 50, fluid: 'immersivetechnology:hot_water', nbt: {} }
        ],
        heatRequirement: 'heated'
    }).id('kubejs:1_1_3/immersive_fluids/create/hot_water_heated_substrate');

    // ===== Create / IE：热水强化基础加工 =====

    // 纸浆：热水将单批产率提高到 2；不要求额外加热。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { tag: 'create:pulpifiable' },
            { tag: 'create:pulpifiable' },
            { tag: 'create:pulpifiable' },
            { tag: 'create:pulpifiable' },
            { amount: 125, fluid: 'immersivetechnology:hot_water', nbt: {} }
        ],
        results: [
            { count: 2, item: 'create:pulp' }
        ]
    }).id('kubejs:1_1_3/hot_water/create/cardboard_pulp');

    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: {
            base_ingredient: { tag: 'create:pulpifiable' },
            count: 4
        },
        results: [
            { base_ingredient: { item: 'create:pulp' }, count: 2 }
        ],
        fluid: { tag: 'kubejs:it_hot_water', amount: 125 },
        energy: 6400
    }).id('kubejs:1_1_3/hot_water/ie/cardboard_pulp');

    // 污染灰尘洗涤：热水减半耗水并将肥皂产率从 3 提升到 4。
    event.recipes.create.mixing(
        '4x supplementaries:soap',
        ['8x adpother:dust', hotWater(125)]
    ).id('kubejs:1_1_3/hot_water/create/pollution_dust_to_soap');

    // 煤渣砖：普通水配方继续输出 32；热水独立路线输出 48。
    event.recipes.create.mixing(
        '48x alexscaves:cinder_brick',
        ['immersiveengineering:slag', 'alexscaves:limestone', hotWater(125)]
    ).id('kubejs:1_1_3/hot_water/create/cinder_brick_limestone');

    // 骨虫催化骨材水解：所有兼容骨块共用一条配方，稳定产出 36 骨粉。
    // 骨虫与骨材均被消耗、不返还；125 mB 热水已经提供热量，因此无需额外加热。
    event.recipes.create.mixing(
        '36x minecraft:bone_meal',
        ['alexscaves:bone_worms', '#kubejs:bone_worm_hydrolysis_blocks', hotWater(125)]
    ).id('kubejs:1_1_3/hot_water/create/bone_worms_hydrolysis');

    // Muck 培养：冷热水各 125 mB，产出 5 管虫、返还骨块并产生 50 mB 污水。
    event.recipes.create.mixing(
        [
            '5x alexscaves:tube_worm',
            'minecraft:bone_block',
            pollutedWater(50)
        ],
        [
            'alexscaves:tube_worm',
            '3x alexscaves:muck',
            'minecraft:bone_block',
            hotWater(125),
            water(125)
        ]
    ).id('kubejs:1_1_3/hot_water/create/tube_worm_muck_growth');

    // 钙化肿瘤高密度培养：热水 250 mB、营养膏 250 mB，产出 48 管虫和 250 mB 污水。
    event.recipes.create.mixing(
        [
            '48x alexscaves:tube_worm',
            pollutedWater(250)
        ],
        [
            'alexscaves:tube_worm',
            Fluid.of('mekanism:nutritional_paste', 250),
            'spore:calcified_tumor',
            hotWater(250)
        ]
    ).id('kubejs:1_1_3/hot_water/create/tube_worm_calcified_tumor_culture');

    // 孢子组织提取经验：减半耗水、提高产率，且无需额外加热。
    event.recipes.create.mixing(
        Fluid.of('create_enchantment_industry:experience', 12),
        ['#spore:inf_parts', hotWater(125)]
    ).id('kubejs:1_1_3/hot_water/create/spore_inf_parts_to_xp');

    // 生物燃料水解：直接得到 IE 杂酚油，省去“不纯杂酚油”的后续提纯步骤。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            {
                base_ingredient: { item: 'mekanism:bio_fuel' },
                count: 12
            }
        ],
        fluid: { tag: 'kubejs:it_hot_water', amount: 50 },
        result: { fluid: 'immersiveengineering:creosote', amount: 100 },
        energy: 96000
    }).id('kubejs:1_1_3/hot_water/ie/bio_fuel_to_creosote');

    // Create 小批量热水水解：固体利用率低于 IE 大型搅拌机。
    event.recipes.create.mixing(
        Fluid.of('immersiveengineering:creosote', 25),
        [
            '4x mekanism:bio_fuel',
            hotWater(50)
        ]
    ).heated().id('kubejs:1_1_3/hot_water/create/bio_fuel_to_creosote');

    // 茶：热水版本不再要求工作盆额外加热。
    event.custom({
        type: 'create:mixing',
        ingredients: [
            { tag: 'minecraft:leaves' },
            { amount: 250, fluid: 'immersivetechnology:hot_water', nbt: {} },
            { amount: 250, fluidTag: 'forge:milk' }
        ],
        results: [
            { amount: 500, fluid: 'create:tea', nbt: {} }
        ]
    }).id('kubejs:1_1_3/hot_water/create/tea');

    // ===== IP：热水批处理 =====
    // 焦炭塔最多积压 64 批洗涤液，单批 inputfluid 不可超过 125 mB，
    // 否则内部 8000 mB 塔室会在 FLOODING 阶段无限抽取流体而无法进入排放阶段。

    // Create 超级加热焦化：小批量无电路线以损失一半固体产率为代价。
    event.recipes.create.mixing(
        [
            '4x immersivepetroleum:petcoke',
            Fluid.of('immersivepetroleum:diesel_sulfur', 60)
        ],
        [
            '8x #forge:bitumen',
            hotWater(500)
        ]
    ).superheated().id('kubejs:1_1_3/hot_water/create/bitumen_coking');

    // Create 热水加氢：保持主流体体积，仅显著削减工业副产物回收率。
    event.recipes.create.mixing(
        [
            Fluid.of('immersivepetroleum:diesel', 50),
            Item.of('immersiveengineering:dust_sulfur').withChance(0.10)
        ],
        [
            Fluid.of('immersivepetroleum:diesel_sulfur', 50),
            hotWater(25)
        ]
    ).heated().id('kubejs:1_1_3/hot_water/create/diesel_sulfur_hydrotreating');

    event.recipes.create.mixing(
        [
            Fluid.of('immersivepetroleum:petroleum_gas', 40),
            Item.of('immersiveengineering:dust_sulfur').withChance(0.01)
        ],
        [
            Fluid.of('immersivepetroleum:naphtha', 30),
            hotWater(10)
        ]
    ).heated().id('kubejs:1_1_3/hot_water/create/naphtha_hydrotreating');

    event.recipes.create.mixing(
        [
            Fluid.of('immersivepetroleum:diesel_sulfur', 80),
            Item.of('immersivepetroleum:paraffin_wax').withChance(0.10)
        ],
        [
            Fluid.of('immersivepetroleum:lubricant', 80),
            hotWater(20)
        ]
    ).heated().id('kubejs:1_1_3/hot_water/create/lubricant_hydrotreating');

    // 热水焦化：2 份沥青 + 125 mB 热水 -> 2 份石油焦 + 30 mB 柴油硫化物。
    // JEI 显示：IF/t = energy / time；耗时 = 固体输入数 × (time + 7) / 20 秒。
    // 2 个固体 = 4 秒 ≤ 30 秒 → 512 IF/t、每个固体 2 秒（time 33，energy 16896，JEI 耗时 4.0 秒）。
    event.custom({
        type: 'immersivepetroleum:coker',
        input: {
            base_ingredient: { tag: 'forge:bitumen' },
            count: 2
        },
        inputfluid: { amount: 125, tag: 'kubejs:it_hot_water' },
        result: { count: 2, item: 'immersivepetroleum:petcoke' },
        resultfluid: { amount: 30, fluid: 'immersivepetroleum:diesel_sulfur' },
        time: 33,
        energy: 16896
    }).id('kubejs:1_1_3/hot_water/ip/bitumen_coking');

    // 热水高压精炼仅保留提速：单位主产物耗电与对应非热水配方一致。
    event.custom({
        type: 'immersivepetroleum:hydrotreater',
        input: { amount: 2000, tag: 'forge:diesel_sulfur' },
        secondary_input: { amount: 1000, tag: 'kubejs:it_hot_water' },
        result: { amount: 2000, fluid: 'immersivepetroleum:diesel' },
        secondary_result: {
            chance: '1.0',
            count: 12,
            item: 'immersiveengineering:dust_sulfur'
        },
        time: 50,
        energy: 16000
    }).id('kubejs:1_1_3/hot_water/ip/diesel_sulfur_hydrotreating');

    event.custom({
        type: 'immersivepetroleum:hydrotreater',
        input: { amount: 3000, tag: 'forge:naphtha' },
        secondary_input: { amount: 1000, tag: 'kubejs:it_hot_water' },
        result: { amount: 4000, fluid: 'immersivepetroleum:petroleum_gas' },
        secondary_result: {
            chance: '1.0',
            count: 1,
            item: 'immersiveengineering:dust_sulfur'
        },
        time: 150,
        energy: 384000
    }).id('kubejs:1_1_3/hot_water/ip/naphtha_hydrotreating');

    event.custom({
        type: 'immersivepetroleum:hydrotreater',
        input: { amount: 4000, tag: 'forge:lubricant' },
        secondary_input: { amount: 1000, tag: 'kubejs:it_hot_water' },
        result: { amount: 4000, fluid: 'immersivepetroleum:diesel_sulfur' },
        secondary_result: {
            chance: '1.0',
            count: 5,
            item: 'immersivepetroleum:paraffin_wax'
        },
        time: 200,
        energy: 512000
    }).id('kubejs:1_1_3/hot_water/ip/lubricant_hydrotreating');

    event.custom({
        type: 'immersivepetroleum:hydrotreater',
        input: { amount: 2000, tag: 'kubejs:petroleum/sour_crude_oil' },
        secondary_input: { amount: 1000, tag: 'kubejs:it_hot_water' },
        result: { amount: 2000, fluid: 'kubejs:heavy_crude_oil' },
        secondary_result: {
            chance: '1.0',
            count: 3,
            item: 'immersiveengineering:dust_sulfur'
        },
        time: 50,
        energy: 16000
    }).id('kubejs:1_1_3/hot_water/ip/sour_crude_oil_hydrotreating');

    // ===== IT：新增污水 / 地下水资源回收 =====
    // 三条均为独立 IT 蒸馏器路线，不修改或替换已有的 Create / IP 配方。

    // 小型高纯净化：回收洁净水，并以 50% 概率分离硝石资源。
    event.custom({
        type: 'immersivetechnology:distiller',
        input: { amount: 1000, tag: 'kubejs:it_polluted_water' },
        result: { amount: 400, fluid: 'immersivetechnology:distilled_water' },
        item_output: { item: 'immersiveengineering:dust_saltpeter', chance: 0.50 },
        time: 80,
        energy: 40000
    }).id('kubejs:1_1_3/it/polluted_water_distillation');

    // 矿化卤水：从地下水中回收蒸馏水，并保留原路线的硝石长期产率。
    event.custom({
        type: 'immersivetechnology:distiller',
        input: { amount: 60, tag: 'kubejs:petroleum/aqueous/mineralized_brine' },
        result: { amount: 24, fluid: 'immersivetechnology:distilled_water' },
        item_output: { item: 'immersiveengineering:dust_saltpeter', chance: 0.60 },
        time: 20,
        energy: 12000
    }).id('kubejs:1_1_3/it/mineralized_brine_resource_separation');

    // 酸化卤水：回收少量蒸馏水，并分离其中的炉渣杂质。
    event.custom({
        type: 'immersivetechnology:distiller',
        input: { amount: 60, tag: 'kubejs:petroleum/aqueous/acidified_brine' },
        result: { amount: 20, fluid: 'immersivetechnology:distilled_water' },
        item_output: { item: 'immersiveengineering:slag', chance: 0.06 },
        time: 20,
        energy: 12000
    }).id('kubejs:1_1_3/it/acidified_brine_resource_separation');

    // 高级焦炉处理沥青：固体焦炭为主产物，副产 75 mB 杂酚油。
    event.custom({
        type: 'immersivetechnology:advanced_coke_oven',
        input: { tag: 'forge:bitumen' },
        result: { item: 'immersivepetroleum:petcoke' },
        creosote: 75,
        time: 1200
    }).id('kubejs:1_1_3/it/advanced_coke_oven/bitumen');
});
