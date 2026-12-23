// priority: 6
// 文件名: server_scripts/mineral_processing.js
// 功能: 13 种金属/矿物的 Create 2x、3x、4x 分支矿物处理线
//
// 共通前处理：8 粗矿 + 250 mB 硫酸 -> 8 酸洗粗矿 + 125 mB 污水（无需加热）
// 2x 分支：酸洗粗矿 + 水 + 肥皂 -> 粒（加热，期望 18 粒 = 2 锭）
// 3x 分支：酸洗粗矿 -> 煤油富集 -> 盐水凝胶化 -> 红石酸萃取为粉碎粗矿
// 4x 分支：与 3x 共用到矿物凝胶；50 mB 凝胶 + 木炭粉聚合成固态凝胶，
//           经 CreateAddition 充电后，再用凝固汽油 + 红石酸热处理为 3 个粉碎粗矿。
//
// 倍率核算（以 1 个粗矿为起点）：
// 2x：1 酸洗粗矿 -> 9 粒 + 50%×18 粒，期望 18 粒 = 2 锭。
// 3x 基准（杂酚油）：1 酸洗粗矿 -> 2 富集粗矿 -> 100 mB 凝胶 -> 两次 50 mB 萃取；每次期望 1.5 crushed_raw，总期望 3。
// 煤油富集另有 50% 概率将整批富集产物翻倍，进一步提高平均产出。
// 4x：1 酸洗粗矿 -> 2 富集粗矿 -> 100 mB 凝胶 -> 两个聚合凝胶 -> 两个电解凝胶；每个期望 2 crushed_raw，总期望 4。

ServerEvents.tags('item', event => {
    // forge:dusts/salt 原生已含 immersivetechnology:salt 与 mekanism:salt，
    // 这里再登记一次作为兜底。IT 自己的盐浆液搅拌机配方、MEK 的氧化制盐水
    // 配方以及盐的互转链都读取该标签。
    event.add('forge:dusts/salt', 'immersivetechnology:salt');
    event.add('forge:dusts/zinc', 'kubejs:zinc_dust');
});

ServerEvents.tags('fluid', event => {
    event.add('kubejs:mineral_processing/sulfuric_acid', 'mekanism:sulfuric_acid');
    event.add('kubejs:mineral_processing/brine', 'mekanism:brine');
    // IE 1.20.1 的装瓶机只接受 FluidTagInput；该标签精确包含 IP 煤油。
    event.add('kubejs:mineral_processing/kerosene', 'immersivepetroleum:kerosene');

    // One canonical gel per mineral. Downstream recipes deliberately do not
    // distinguish whether the upstream enrichment used kerosene or gasoline.
    [
        'iron', 'copper', 'gold', 'osmium', 'tin', 'lead', 'uranium',
        'aluminum', 'zinc', 'nickel', 'titanium', 'silver', 'tungsten'
    ].forEach(metal => {
        event.add(`kubejs:mineral_gel/${metal}`, `kubejs:${metal}_mineral_gel`);
    });
});

ServerEvents.recipes(event => {
    // The generic batch helper scales consumable gases with the item batch.
    // Mineral enrichment deliberately uses one fixed process-atmosphere charge
    // for every batch: 10 mB oxygen in, 5 mB returned.
    const batchMineralEnrichmentPrc = recipe => {
        const batched = global.udsdBatchPrcRecipe(recipe);
        batched.gasInput.amount = 10;
        batched.gasOutput.amount = 5;
        return batched;
    };

    const recoveryDusts = {
        iron: 'immersiveengineering:dust_iron',
        copper: 'immersiveengineering:dust_copper',
        gold: 'immersiveengineering:dust_gold',
        osmium: 'mekanism:dust_osmium',
        tin: 'mekanism:dust_tin',
        lead: 'immersiveengineering:dust_lead',
        uranium: 'immersiveengineering:dust_uranium',
        aluminum: 'immersiveengineering:dust_aluminum',
        zinc: 'kubejs:zinc_dust',
        nickel: 'immersiveengineering:dust_nickel',
        titanium: 'create_tank_defenses:titanium_dust',
        silver: 'immersiveengineering:dust_silver',
        tungsten: 'superbwarfare:tungsten_powder'
    };

    const metals = [
        {
            id: 'iron',
            cn: '铁',
            rawInputs: ['#forge:raw_materials/iron'],
            nugget: 'minecraft:iron_nugget',
            ingot: 'minecraft:iron_ingot',
            crushed: 'create:crushed_raw_iron'
        },
        {
            id: 'copper',
            cn: '铜',
            rawInputs: ['#forge:raw_materials/copper'],
            nugget: 'create:copper_nugget',
            ingot: 'minecraft:copper_ingot',
            crushed: 'create:crushed_raw_copper'
        },
        {
            id: 'gold',
            cn: '金',
            rawInputs: ['#forge:raw_materials/gold'],
            nugget: 'minecraft:gold_nugget',
            ingot: 'minecraft:gold_ingot',
            crushed: 'create:crushed_raw_gold'
        },
        {
            id: 'osmium',
            cn: '锇',
            rawInputs: ['#forge:raw_materials/osmium'],
            nugget: 'mekanism:nugget_osmium',
            ingot: 'mekanism:ingot_osmium',
            crushed: 'create:crushed_raw_osmium'
        },
        {
            id: 'tin',
            cn: '锡',
            rawInputs: ['#forge:raw_materials/tin'],
            nugget: 'mekanism:nugget_tin',
            ingot: 'mekanism:ingot_tin',
            crushed: 'create:crushed_raw_tin'
        },
        {
            id: 'lead',
            cn: '铅',
            rawInputs: ['#forge:raw_materials/lead'],
            nugget: 'immersiveengineering:nugget_lead',
            ingot: 'immersiveengineering:ingot_lead',
            crushed: 'create:crushed_raw_lead'
        },
        {
            id: 'uranium',
            cn: '铀',
            rawInputs: ['immersiveengineering:raw_uranium'],
            nugget: 'immersiveengineering:nugget_uranium',
            ingot: 'immersiveengineering:ingot_uranium',
            crushed: 'create:crushed_raw_uranium'
        },
        {
            id: 'aluminum',
            cn: '铝',
            rawInputs: [
                'immersiveengineering:raw_aluminum',
                'create_tank_defenses:raw_aluminum'
            ],
            nugget: 'immersiveengineering:nugget_aluminum',
            ingot: 'immersiveengineering:ingot_aluminum',
            crushed: 'create:crushed_raw_aluminum'
        },
        {
            id: 'zinc',
            cn: '锌',
            rawInputs: ['create:raw_zinc'],
            nugget: 'create:zinc_nugget',
            ingot: 'create:zinc_ingot',
            crushed: 'create:crushed_raw_zinc'
        },
        {
            id: 'nickel',
            cn: '镍',
            rawInputs: ['immersiveengineering:raw_nickel'],
            nugget: 'immersiveengineering:nugget_nickel',
            ingot: 'immersiveengineering:ingot_nickel',
            crushed: 'create:crushed_raw_nickel'
        },
        {
            id: 'titanium',
            cn: '钛',
            rawInputs: ['create_tank_defenses:raw_titanium'],
            nugget: 'create_tank_defenses:titanium_nugget',
            ingot: 'create_tank_defenses:titanium_ingot',
            crushed: 'create_tank_defenses:crushed_raw_titanium'
        },
        {
            id: 'silver',
            cn: '银',
            rawInputs: [
                'immersiveengineering:raw_silver',
                'superbwarfare:raw_silver'
            ],
            nugget: 'immersiveengineering:nugget_silver',
            ingot: 'immersiveengineering:ingot_silver',
            crushed: 'create:crushed_raw_silver'
        },
        {
            id: 'tungsten',
            cn: '钨',
            rawInputs: ['superbwarfare:scheelite'],
            // SBW 的白钨矿没有对应的 crushed_raw / nugget 形态；倍增线直接输出钨粉。
            directDoubleOutput: 'superbwarfare:tungsten_powder',
            ingot: 'superbwarfare:tungsten_ingot',
            crushed: 'superbwarfare:tungsten_powder'
        }
    ];

    // 将标签/物品 ID 转成安全的配方 ID 片段。
    const safeRecipeKey = ingredient => String(ingredient)
        .replace(/^#/, 'tag_')
        .replace(/[^a-zA-Z0-9_]/g, '_');

    const ingredientJson = ingredient => String(ingredient).startsWith('#')
        ? { tag: String(ingredient).substring(1) }
        : { item: String(ingredient) };

    // 硫酸制备：250 mB 水 + 1 硫粉 -> 250 mB 硫酸，物料比 1 硫 : 250 mB。
    // 原先走 immersiveengineering:refinery，但 IE 精炼厂的催化剂按设计不会被消耗
    // （官方手册 manual/en_us/refinery.txt："This catalyst is not consumed"；
    //  RefineryRecipe 没有物品输入表，RefineryLogic 也只把催化剂槽用于配方匹配），
    // 于是 1 个硫粉就能永久换来每 tick 250 mB 硫酸，酸洗线的硫酸成本实际归零。
    // 搅拌机按配方真正消耗物品输入，才能实现"1 硫粉 = 250 mB 硫酸"。
    // 搅拌机处理时间 = 流体输出量 = 250 tick，故 4000 FE 即 16 FE/t，
    // 与旧精炼厂配方的 4000 FE/250 mB 单位能耗完全一致。
    // 本配方只吃硫粉一种固体，不会与 IT 的"水 + 盐 -> 盐浆液"配方互相遮蔽。
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            { tag: 'forge:dusts/sulfur' }
        ],
        fluid: { tag: 'minecraft:water', amount: 250 },
        result: { fluid: 'mekanism:sulfuric_acid', amount: 250 },
        energy: 4000
    }).id('kubejs:mineral_processing/ie/sulfuric_acid_from_sulfur');

    // 已删除：kubejs:mineral_processing/ie/brine_from_salt
    // 原配方为 4x #forge:dusts/salt + 1000 mB minecraft:water -> 1000 mB mekanism:brine。
    // 删除原因：IT 原生配方 immersivetechnology:mixer/salt_slurry 的物品与流体输入
    // 与本配方逐字相同，而 IE 的 MixerRecipe.findRecipe() 只返回配方表顺序里第一条
    // 匹配的配方，两条注册在同一台搅拌机上必然互相遮蔽，且哪条生效不受 JSON 控制。
    // 盐 -> 盐水现在只剩「盐 -> IT 盐浆液 -> 60 mB 盐水/1000 mB 盐浆液」这条单向桥，
    // 以及 MEK 原生的 1 盐粉 -> 15 mB 盐水气体，两者都等价于 15 mB 盐水/盐。

    metals.forEach(metal => {
        const washed = `kubejs:acid_washed_raw_${metal.id}`;
        const enriched = `kubejs:enriched_raw_${metal.id}`;
        const gel = `kubejs:${metal.id}_mineral_gel`;
        const polymerizedGel = `kubejs:polymerized_${metal.id}_mineral_gel`;
        const electrolyzedGel = `kubejs:electrolyzed_${metal.id}_mineral_gel`;

        // 熔炉直炼兼容：酸洗粗矿可直接还原为 1 锭，富集粗矿可烧成 1 粒。
        // 白钨矿在本整合包中没有钨粒，改为产出 1 个 MEK 基片；若直接给钨粉，
        // 后续按“1 粉 = 1 锭”换算会令这条熔炼旁路意外放大到 9 倍。
        const enrichedSmeltingOutput = metal.nugget || 'mekanism:substrate';
        event.smelting(metal.ingot, washed)
            .id(`kubejs:mineral_processing/smelting/${metal.id}_ingot_from_acid_washed`);
        event.smelting(enrichedSmeltingOutput, enriched)
            .id(`kubejs:mineral_processing/smelting/${metal.id}_nugget_from_enriched`);

        // =====================================================
        // 共同第一步：硫酸酸洗
        // 8 粗矿 + 250 mB 硫酸 -> 8 酸洗粗矿 + 125 mB 污水。
        // 铀额外有 2% 概率产生 1 个 Toxic Paste。
        // =====================================================
        metal.rawInputs.forEach(raw => {
            const outputs = [
                Item.of(washed, 8),
                Fluid.of('adpother:polluted_water_still', 125)
            ];

            if (metal.id === 'uranium') {
                outputs.push(Item.of('alexscaves:toxic_paste').withChance(0.02));
            }

            event.recipes.create.mixing(
                outputs,
                [
                    `8x ${raw}`,
                    Fluid.of('mekanism:sulfuric_acid', 250)
                ]
            ).id(`kubejs:mineral_processing/acid_wash/${metal.id}_${safeRecipeKey(raw)}`);

            event.custom({
                type: 'immersiveengineering:bottling_machine',
                input: {
                    base_ingredient: ingredientJson(raw),
                    count: 8
                },
                results: [
                    { base_ingredient: { item: washed }, count: 8 }
                ],
                fluid: {
                    tag: 'kubejs:mineral_processing/sulfuric_acid',
                    amount: 250
                }
            }).id(`kubejs:mineral_processing/ie/acid_wash/${metal.id}_${safeRecipeKey(raw)}`);
        });

        // =====================================================
        // 2x 分支：肥皂热水洗涤
        // 常规金属：1 酸洗粗矿 + 500 mB 水 + 1 肥皂 -> 固定 9 粒 + 50% 再出 18 粒。
        // 白钨矿：因 SBW 没有钨粒/粉碎白钨矿，直接产钨粉；期望值同样保持 2x。
        // 肥皂均有 50% 概率返还。
        // =====================================================
        const doubleOutputs = metal.directDoubleOutput
            ? [
                // 白钨矿没有矿粒形态：1 钨粉 + 50% 概率额外 2 钨粉，期望值正好为 2 粉（2x）。
                Item.of(metal.directDoubleOutput),
                Item.of(metal.directDoubleOutput, 2).withChance(0.50),
                Item.of('supplementaries:soap').withChance(0.50)
            ]
            : [
                Item.of(metal.nugget, 9),
                Item.of(metal.nugget, 18).withChance(0.50),
                Item.of('supplementaries:soap').withChance(0.50)
            ];

        event.recipes.create.mixing(
            doubleOutputs,
            [
                washed,
                'supplementaries:soap',
                Fluid.of('minecraft:water', 500)
            ]
        ).heated().id(`kubejs:mineral_processing/double/${metal.id}_soap_wash`);

        // =====================================================
        // 3x / 4x 共用第二步：油品萃取富集
        // Create 同时兼容煤油和杂酚油：煤油有 50% 概率将整批产物翻倍，
        // 杂酚油保持基础产量。IE 与 MEK 的普通酸洗矿路线仅使用杂酚油。
        // 仅铁矿会副产氧化铁粉：5% 概率 + 额外独立 1% 概率。
        // 其它金属没有任何氧化铁粉副产物。
        // =====================================================
        const keroseneOutputs = [
            Item.of(enriched, 2),
            Item.of(enriched, 2).withChance(0.50)
        ];
        if (metal.id === 'iron') {
            keroseneOutputs.push(Item.of('create_tank_defenses:iron_oxide_dust').withChance(0.05));
            keroseneOutputs.push(Item.of('create_tank_defenses:iron_oxide_dust').withChance(0.01));
        }

        event.recipes.create.mixing(
            keroseneOutputs,
            [
                washed,
                Fluid.of('immersivepetroleum:kerosene', 20)
            ]
        ).id(`kubejs:mineral_processing/enrichment/${metal.id}_kerosene`);

        event.recipes.create.mixing(
            [Item.of(enriched, 2)],
            [
                washed,
                Fluid.of('immersiveengineering:creosote', 40)
            ]
        ).id(`kubejs:mineral_processing/enrichment/${metal.id}_creosote`);

        // Fully IE-machine enrichment: creosote replaces IP kerosene while
        // preserving the exact 1 washed -> 2 enriched material balance.
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: washed },
            results: [
                { base_ingredient: { item: enriched }, count: 2 }
            ],
            fluid: { tag: 'forge:creosote', amount: 40 }
        }).id(`kubejs:mineral_processing/ie/enrichment/${metal.id}_creosote`);

        // MEK 普通路线仅兼容杂酚油。氧气进出均为 20 mB，只作为反应介质，
        // 不产生净消耗。
        // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { ingredient: { item: washed } },
        //     fluidInput: { amount: 40, fluid: 'immersiveengineering:creosote' },
        //     gasInput: { amount: 20, gas: 'mekanism:oxygen' },
        //     itemOutput: { item: enriched, count: 2 },
        //     gasOutput: { amount: 20, gas: 'mekanism:oxygen' },
        //     duration: 40,
        //     energyRequired: 8000
        // }).id(`kubejs:mineral_processing/mekanism/enrichment/${metal.id}_creosote`);
        event.custom(batchMineralEnrichmentPrc({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { item: washed } },
            fluidInput: { amount: 40, fluid: 'immersiveengineering:creosote' },
            gasInput: { amount: 10, gas: 'mekanism:oxygen' },
            itemOutput: { item: enriched, count: 2 },
            gasOutput: { amount: 5, gas: 'mekanism:oxygen' },
            duration: 40,
            energyRequired: 8000
        })).id(`kubejs:mineral_processing/mekanism/enrichment/${metal.id}_creosote`);

        // 高级汽油萃取：作为第三条并行路线，产出 2 固定 + 50% 额外 1；
        // 每次仅消耗 10 mB 汽油，同时不替代完整的 3x/4x 后续工序。
        const gasolineOutputs = [
            Item.of(enriched, 2),
            Item.of(enriched).withChance(0.50)
        ];
        if (metal.id === 'iron') {
            gasolineOutputs.push(Item.of('create_tank_defenses:iron_oxide_dust').withChance(0.03));
            gasolineOutputs.push(Item.of('create_tank_defenses:iron_oxide_dust').withChance(0.01));
        }

        event.recipes.create.mixing(
            gasolineOutputs,
            [
                washed,
                Fluid.of('immersivepetroleum:gasoline', 10)
            ]
        ).id(`kubejs:mineral_processing/enrichment/${metal.id}_gasoline_premium`);

        // =====================================================
        // 节拍补偿：聚合酸洗粗矿（8 个捆绑为一个整批处理单元）
        //
        // 背景：酸洗是批量制（8 粗矿 -> 8 酸洗粗矿），而 IE 灌注机等设备是
        // 逐件处理（每件固定 60 tick）。两者批量粒度差 8 倍，下游必须堆叠
        // 8 台设备才能追上上游节拍。
        //
        // 解决办法：先把 8 个酸洗粗矿聚合为一个物品，再让该物品只走一次
        // 单件式加工，直接解包出 8 倍产物（即 8 酸洗粗矿 -> 16 富集粗矿）。
        // 材料比与逐件路线完全一致，只是把 8 次操作压成 1 次。
        // =====================================================

        const aggregated = `kubejs:aggregated_acid_washed_raw_${metal.id}`;

        // 工作台无序合成：8 酸洗粗矿 + 1 粘合剂 -> 1 聚合酸洗粗矿。
        // 粘合剂双配方展开：Mek 基片 或 任意煤炭粉（#forge:dusts/coal）。
        // 不新增专用粘合物品，两种粘合剂均可直接使用。
        [
            { key: 'mek_substrate', ingredient: 'mekanism:substrate' },
            { key: 'coal_dust', ingredient: '#forge:dusts/coal' }
        ].forEach(binder => {
            event.shapeless(aggregated, [
                `8x ${washed}`,
                binder.ingredient
            ]).id(`kubejs:mineral_processing/aggregate/${metal.id}_${binder.key}`);
        });

        // 兼容现有倍矿线：聚合单元可在工作台无损拆回对应的 8 个酸洗粗矿。
        event.shapeless(Item.of(washed, 8), [aggregated])
            .id(`kubejs:mineral_processing/aggregate/${metal.id}_unpack`);

        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: aggregated },
            results: [
                { base_ingredient: { item: enriched }, count: 16 }
            ],
            fluid: { tag: 'forge:creosote', amount: 320 }
        }).id(`kubejs:mineral_processing/ie/enrichment/${metal.id}_creosote_bulk`);

        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: aggregated },
            results: [
                { base_ingredient: { item: enriched }, count: 24 }
            ],
            fluid: { tag: 'kubejs:mineral_processing/kerosene', amount: 160 }
        }).id(`kubejs:mineral_processing/ie/enrichment/${metal.id}_kerosene_bulk`);

        // MEK 聚合路线兼容杂酚油和煤油；所有批次固定输入10 mB氧气，返还5 mB。
        // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { ingredient: { item: aggregated } },
        //     fluidInput: { amount: 320, fluid: 'immersiveengineering:creosote' },
        //     gasInput: { amount: 20, gas: 'mekanism:oxygen' },
        //     itemOutput: { item: enriched, count: 16 },
        //     gasOutput: { amount: 20, gas: 'mekanism:oxygen' },
        //     duration: 40,
        //     energyRequired: 64000
        // }).id(`kubejs:mineral_processing/mekanism/enrichment/${metal.id}_creosote_bulk`);
        event.custom(batchMineralEnrichmentPrc({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { item: aggregated } },
            fluidInput: { amount: 320, fluid: 'immersiveengineering:creosote' },
            gasInput: { amount: 10, gas: 'mekanism:oxygen' },
            itemOutput: { item: enriched, count: 16 },
            gasOutput: { amount: 5, gas: 'mekanism:oxygen' },
            duration: 40,
            energyRequired: 64000
        })).id(`kubejs:mineral_processing/mekanism/enrichment/${metal.id}_creosote_bulk`);

        // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { ingredient: { item: aggregated } },
        //     fluidInput: { amount: 160, fluid: 'immersivepetroleum:kerosene' },
        //     gasInput: { amount: 20, gas: 'mekanism:oxygen' },
        //     itemOutput: { item: enriched, count: 24 },
        //     gasOutput: { amount: 20, gas: 'mekanism:oxygen' },
        //     duration: 40,
        //     energyRequired: 64000
        // }).id(`kubejs:mineral_processing/mekanism/enrichment/${metal.id}_kerosene_bulk`);
        event.custom(batchMineralEnrichmentPrc({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { item: aggregated } },
            fluidInput: { amount: 160, fluid: 'immersivepetroleum:kerosene' },
            gasInput: { amount: 10, gas: 'mekanism:oxygen' },
            itemOutput: { item: enriched, count: 24 },
            gasOutput: { amount: 5, gas: 'mekanism:oxygen' },
            duration: 40,
            energyRequired: 64000
        })).id(`kubejs:mineral_processing/mekanism/enrichment/${metal.id}_kerosene_bulk`);

        event.recipes.create.mixing(
            [
                Item.of(enriched, 16),
                Item.of(enriched, 16).withChance(0.50)
            ],
            [
                aggregated,
                Fluid.of('immersivepetroleum:kerosene', 160)
            ]
        ).id(`kubejs:mineral_processing/enrichment/${metal.id}_kerosene_bulk`);

        event.recipes.create.mixing(
            [Item.of(enriched, 16)],
            [
                aggregated,
                Fluid.of('immersiveengineering:creosote', 320)
            ]
        ).id(`kubejs:mineral_processing/enrichment/${metal.id}_creosote_bulk`);

        // =====================================================
        // 3x / 4x 共用第三步：盐水凝胶化
        // 1 富集粗矿 + 100 mB 盐水 -> 50 mB 矿物凝胶。
        // 三条平行线代价不同：Create 需热源、IE 需耗电 6400 FE、MEK 需氧气。
        // =====================================================
        // Create：走原生 JSON 以便用 fluidTag 引用盐水标签（KubeJS 的
        // Fluid.of 只接受具体流体，无法表达标签）。走标签而非字面量，
        // 使后续新增盐水源时本路线自动兼容。heatRequirement 等价于 .heated()。
        event.custom({
            type: 'create:mixing',
            ingredients: [
                { item: enriched },
                { amount: 100, fluidTag: 'kubejs:mineral_processing/brine' }
            ],
            results: [
                { amount: 50, fluid: gel }
            ],
            heatRequirement: 'heated'
        }).id(`kubejs:mineral_processing/gel/${metal.id}_from_brine`);

        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [
                { item: enriched }
            ],
            fluid: { tag: 'kubejs:mineral_processing/brine', amount: 100 },
            result: { fluid: gel, amount: 50 },
            energy: 6400
        }).id(`kubejs:mineral_processing/ie/gel/${metal.id}_from_brine`);

        // MEK：PRC 反应。PRC 的原生输出只有物品与气体，没有流体输出槽；
        // 原配方写入 fluidOutput 后会被配方架构丢弃，所以 JEI 显示无输出。
        // 现改为输出 50 mB 雾化矿物凝胶，再经旋转式冷凝机 1:1 得到
        // 50 mB 同名矿物凝胶流体，最终产出与 Create/IE 并行配方一致。
        // 由于 MEK 线额外增加了一次冷凝工序，PRC 同时副产 1 个基片作为补偿。
        // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
        // event.custom({
        //     type: 'mekanism:reaction',
        //     itemInput: { ingredient: { item: enriched } },
        //     fluidInput: { amount: 100, fluid: 'mekanism:brine' },
        //     gasInput: { amount: 50, gas: 'mekanism:oxygen' },
        //     itemOutput: { item: 'mekanism:substrate' },
        //     gasOutput: { amount: 50, gas: `kubejs:${metal.id}_mineral_gel_vapor` },
        //     duration: 60,
        //     energyRequired: 6400
        // }).id(`kubejs:mineral_processing/mekanism/gel/${metal.id}_from_brine`);
        event.custom(global.udsdBatchPrcRecipe({
            type: 'mekanism:reaction',
            itemInput: { ingredient: { item: enriched } },
            fluidInput: { amount: 100, fluid: 'mekanism:brine' },
            gasInput: { amount: 50, gas: 'mekanism:oxygen' },
            itemOutput: { item: 'mekanism:substrate' },
            gasOutput: { amount: 50, gas: `kubejs:${metal.id}_mineral_gel_vapor` },
            duration: 60,
            energyRequired: 6400
        })).id(`kubejs:mineral_processing/mekanism/gel/${metal.id}_from_brine`);

        event.custom({
            type: 'mekanism:rotary',
            gasInput: { amount: 1, gas: `kubejs:${metal.id}_mineral_gel_vapor` },
            fluidOutput: { amount: 1, fluid: gel }
        }).id(`kubejs:mineral_processing/mekanism/gel/${metal.id}_vapor_condensation`);

        // No-multiplication recovery: coal dust precipitates 100 mB gel into one
        // metal powder. No reusable template enters the Bottling Machine conveyor.
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: {
                base_ingredient: { tag: 'forge:dusts/coal' },
                count: 1
            },
            results: [
                { base_ingredient: { item: recoveryDusts[metal.id] }, count: 1 }
            ],
            fluid: { tag: `kubejs:mineral_gel/${metal.id}`, amount: 100 }
        }).id(`kubejs:mineral_processing/recovery/${metal.id}_gel_powder_precipitation`);

        // IT's Melting Crucible accepts fluids only. The IE squeezer is the
        // functional item-to-fluid recovery path: one ball restores its exact
        // original 50 mB gel and returns no charcoal or other enhancement.
        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { item: polymerizedGel },
            fluid: { fluid: gel, amount: 50 },
            energy: 6400
        }).id(`kubejs:mineral_processing/gel_recovery/${metal.id}_polymerized_ball`);

        // MEK 富集仓可将聚合凝胶和电解凝胶各回收为 1 锭。
        event.recipes.mekanism.enriching(
            metal.ingot,
            polymerizedGel
        ).id(`kubejs:mineral_processing/gel_reduction/mekanism_${metal.id}_ingot`);
        event.recipes.mekanism.enriching(metal.ingot, electrolyzedGel)
            .id(`kubejs:mineral_processing/gel_reduction/mekanism/${metal.id}_electrolyzed_gel`);

        // 两种固态凝胶都可低产直烧。钨没有金属粒，沿用富集白钨矿的基片替代品。
        const gelSmeltingOutput = metal.nugget ? Item.of(metal.nugget, 3) : enrichedSmeltingOutput;
        [
            { stage: 'polymerized', item: polymerizedGel },
            { stage: 'electrolyzed', item: electrolyzedGel }
        ].forEach(gelStage => {
            event.smelting(gelSmeltingOutput, gelStage.item)
                .id(`kubejs:mineral_processing/gel_reduction/smelting/${metal.id}_${gelStage.stage}_gel`);
            event.blasting(gelSmeltingOutput, gelStage.item)
                .id(`kubejs:mineral_processing/gel_reduction/blasting/${metal.id}_${gelStage.stage}_gel`);
        });

        // Create can depolymerize a ball back into fluid, but only recovers
        // 40 of its original 50 mB (20% process loss).
        event.recipes.create.mixing(
            Fluid.of(gel, 40),
            polymerizedGel
        ).id(`kubejs:mineral_processing/gel_recovery/create_${metal.id}_lossy`);

        // =====================================================
        // 3x 末端：红石酸萃取
        // 50 mB 凝胶 + 125 mB 红石酸
        // -> 固定 1 粉碎粗矿 + 50% 再出 1 粉碎粗矿 + 125 mB 污水。
        // 一枚酸洗粗矿最终形成 100 mB 凝胶，可运行两次：
        // 每次期望 1.5 crushed_raw，总期望 3 crushed_raw。
        // =====================================================
        event.recipes.create.mixing(
            [
                Item.of(metal.crushed),
                Item.of(metal.crushed).withChance(0.50),
                Fluid.of('adpother:polluted_water_still', 125)
            ],
            [
                Fluid.of(gel, 50),
                Fluid.of('immersiveengineering:redstone_acid', 125)
            ]
        ).id(`kubejs:mineral_processing/triple/${metal.id}_redstone_acid`);

        // =====================================================
        // 4x 分支：凝胶聚合
        // 50 mB 矿物凝胶 + 1 木炭粉 -> 1 聚合矿物凝胶（无需加热）。
        // 一枚酸洗粗矿共产生 100 mB 凝胶，因此会得到 2 个聚合凝胶。
        // =====================================================
        event.recipes.create.mixing(
            polymerizedGel,
            [
                Fluid.of(gel, 50),
                '#forge:dusts/charcoal'
            ]
        ).id(`kubejs:mineral_processing/quadruple/${metal.id}_gel_polymerization`);

        // Create Crafts & Additions 充电：4.0 kFE。
        event.custom({
            type: 'createaddition:charging',
            input: {
                item: polymerizedGel,
                count: 1
            },
            result: {
                item: electrolyzedGel,
                count: 1
            },
            energy: 4000,
            maxChargeRate: 200
        }).id(`kubejs:mineral_processing/quadruple/${metal.id}_gel_charging`);

        // =====================================================
        // 4x 末端：电解凝胶热还原
        // 1 电解凝胶 + 25 mB Napalm + 125 mB 红石酸
        // -> 固定 1 粉碎粗矿 + 两次独立 50% 的额外 1 粉碎粗矿 + 150 mB 污水。
        // 单个电解凝胶期望产出 = 1 + 0.5 + 0.5 = 2 crushed_raw。
        // 100 mB 凝胶会形成 2 个电解凝胶，所以总期望产出 4 crushed_raw。
        // =====================================================
        event.recipes.create.mixing(
            [
                Item.of(metal.crushed),
                Item.of(metal.crushed).withChance(0.50),
                Item.of(metal.crushed).withChance(0.50),
                Fluid.of('adpother:polluted_water_still', 150)
            ],
            [
                electrolyzedGel,
                Fluid.of('immersivepetroleum:napalm', 25),
                Fluid.of('immersiveengineering:redstone_acid', 125)
            ]
        ).heated().id(`kubejs:mineral_processing/quadruple/${metal.id}_electrolyzed_reduction`);
    });
});
