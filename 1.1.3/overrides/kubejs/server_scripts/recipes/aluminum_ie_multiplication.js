// priority: 7
// Complete 4x/5x/6x Immersive-family processing for every mineral gel.
// Multipliers are measured from one raw ore: the standard upstream route turns
// one raw ore into 100 mB of its canonical mineral gel.

const UDSD_IE_MULTIPLICATION_METALS = [
    { id: 'iron', cn: '铁', ingot: 'minecraft:iron_ingot', dust: 'immersiveengineering:dust_iron' },
    { id: 'copper', cn: '铜', ingot: 'minecraft:copper_ingot', dust: 'immersiveengineering:dust_copper' },
    { id: 'gold', cn: '金', ingot: 'minecraft:gold_ingot', dust: 'immersiveengineering:dust_gold' },
    { id: 'osmium', cn: '锇', ingot: 'mekanism:ingot_osmium', dust: 'mekanism:dust_osmium' },
    { id: 'tin', cn: '锡', ingot: 'mekanism:ingot_tin', dust: 'mekanism:dust_tin' },
    { id: 'lead', cn: '铅', ingot: 'immersiveengineering:ingot_lead', dust: 'immersiveengineering:dust_lead' },
    { id: 'uranium', cn: '铀', ingot: 'immersiveengineering:ingot_uranium', dust: 'immersiveengineering:dust_uranium' },
    { id: 'aluminum', cn: '铝', ingot: 'immersiveengineering:ingot_aluminum', dust: 'immersiveengineering:dust_aluminum' },
    { id: 'zinc', cn: '锌', ingot: 'create:zinc_ingot', dust: 'kubejs:zinc_dust' },
    { id: 'nickel', cn: '镍', ingot: 'immersiveengineering:ingot_nickel', dust: 'immersiveengineering:dust_nickel' },
    { id: 'titanium', cn: '钛', ingot: 'create_tank_defenses:titanium_ingot', dust: 'create_tank_defenses:titanium_dust' },
    { id: 'silver', cn: '银', ingot: 'immersiveengineering:ingot_silver', dust: 'immersiveengineering:dust_silver' },
    { id: 'tungsten', cn: '钨', ingot: 'superbwarfare:tungsten_ingot', dust: 'superbwarfare:tungsten_powder' }
];

const udsdIeFluids = metal => ({
    gel: `${metal.id}_mineral_gel`,
    sulfurized: `sulfurized_${metal.id}_gel`,
    carbon: metal.id === 'aluminum' ? 'carbon_alumina_electrolyte' : `carbon_${metal.id}_electrolyte`,
    cathodeGel: `cathode_${metal.id}_mineral_gel`,
    raw: `raw_${metal.id}_catholyte`,
    purified: `purified_${metal.id}_catholyte`,
    dilute: `dilute_${metal.id}_cathode_liquor`,
    loaded: `loaded_${metal.id}_extract`,
    semi: `semi_purified_${metal.id}_liquor`,
    ultra: `ultrapure_${metal.id}_electrolyte`,
    molten: `molten_${metal.id}_concentrate`
});

const udsdIeItems = metal => ({
    cathode: `${metal.id}_cathode_intermediate`,
    washed: `water_washed_${metal.id}_cathode_cake`,
    polluted: `polluted_${metal.id}_cathode_cake`,
    crushedWashed: `crushed_water_washed_${metal.id}_cathode_cake`,
    hotWashed: `hot_water_washed_${metal.id}_cathode_cake`,
    deepWashed: `deep_washed_${metal.id}_cathode_cake`,
    crushedDeep: `crushed_deep_washed_${metal.id}_cathode_cake`
});

ServerEvents.tags('fluid', event => {
    UDSD_IE_MULTIPLICATION_METALS.forEach(metal => {
        const fluids = udsdIeFluids(metal);
        const root = `kubejs:${metal.id}_processing`;
        Object.keys(fluids).forEach(stage => {
            event.add(`${root}/${fluids[stage]}`, `kubejs:${fluids[stage]}`);
        });
    });
    event.add('kubejs:immersive_mineral_processing/naphtha', 'immersivepetroleum:naphtha');

    // 含氟废水标签：供 IE 灌装机等只能按标签读取流体的配方使用。
    event.add('kubejs:fluoride_waste_water', 'kubejs:fluoride_waste_water');
});

ServerEvents.recipes(event => {
    // Moderate distilled-water alternatives. Ordinary water loses 25% volume;
    // hot water keeps its volume and avoids the Create heat requirement.
    event.recipes.create.mixing(
        Fluid.of('immersivetechnology:distilled_water', 750),
        [Fluid.of('minecraft:water', 1000), 'kubejs:activated_carbon']
    ).heated().id('kubejs:immersive_mineral_processing/distilled_water/create_water');

    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [{ item: 'kubejs:activated_carbon' }],
        fluid: { tag: 'minecraft:water', amount: 1000 },
        result: { fluid: 'immersivetechnology:distilled_water', amount: 750 },
        energy: 6400
    }).id('kubejs:immersive_mineral_processing/distilled_water/ie_water');

    event.recipes.create.mixing(
        Fluid.of('immersivetechnology:distilled_water', 250),
        [Fluid.of('immersivetechnology:hot_water', 400), 'kubejs:activated_carbon']
    ).id('kubejs:immersive_mineral_processing/distilled_water/create_hot_water');

    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [{ item: 'kubejs:activated_carbon' }],
        fluid: { tag: 'immersivetechnology:hot_water', amount: 400 },
        result: { fluid: 'immersivetechnology:distilled_water', amount: 300 },
        energy: 4800
    }).id('kubejs:immersive_mineral_processing/distilled_water/ie_hot_water');

    UDSD_IE_MULTIPLICATION_METALS.forEach(metal => {
        const fluids = udsdIeFluids(metal);
        const items = udsdIeItems(metal);
        const root = `kubejs:${metal.id}_processing`;
        const fluidTag = stage => `${root}/${fluids[stage]}`;

        // 阴极中间物及六类滤饼均可用普通熔炉或高炉回收 1 个对应金属锭。
        // 完整的 IE/IT 处理线仍能提供更高产出。
        [
            items.cathode,
            items.washed,
            items.polluted,
            items.crushedWashed,
            items.hotWashed,
            items.deepWashed,
            items.crushedDeep
        ].forEach(item => {
            event.smelting(metal.ingot, `kubejs:${item}`)
                .id(`${root}/recovery/smelting/${item}`);
            event.blasting(metal.ingot, `kubejs:${item}`)
                .id(`${root}/recovery/blasting/${item}`);
        });

        // Create 注液器低保回收。煤粉使用 forge 标签兼容各模组煤粉；所有配方
        // 都只产出 1 份对应金属粉，显著低于继续走完整倍增线的金属产能。
        [
            { stage: 'gel', amount: 100 },
            { stage: 'sulfurized', amount: 100 },
            { stage: 'carbon', amount: 100 },
            { stage: 'cathodeGel', recipeId: 'cathode_gel', amount: 100 },
            { stage: 'raw', amount: 100 },
            { stage: 'purified', amount: 100 },
            { stage: 'semi', amount: 100 },
            { stage: 'ultra', amount: 100 },
            { stage: 'dilute', amount: 200 },
            { stage: 'loaded', amount: 200 }
        ].forEach(recovery => {
            event.recipes.create.filling(
                metal.dust,
                [
                    '#forge:dusts/coal',
                    Fluid.of(`kubejs:${fluids[recovery.stage]}`, recovery.amount)
                ]
            ).id(`${root}/recovery/create_filling/${recovery.recipeId || recovery.stage}`);
        });

        // Shared front end: the upstream route yields 100 mB gel per raw ore;
        // these two mixer steps deliberately process 150 mB batches to improve
        // solid-reagent efficiency before the electrolytic cathode stage.
        //
        // 原来的单条配方同时要求"碳源 + 硫粉"两种固体输入，而 IE 搅拌机只有
        // 8 个通用物品槽：只要其中一种试剂断供，另一种就会被继续灌进机器、
        // 直到占满全部槽位，之后正确的试剂再也插不进去，配方永久无法匹配。
        // 现拆成两条各自只吃一种粉末的配方，从根本上消除这种互堵：
        //   1) 150 mB 矿物凝胶 + 1 硫粉   -> 150 mB 硫化凝胶
        //   2) 150 mB 硫化凝胶 + 1 碳源   -> 150 mB 碳电解质
        // 碳源接受焦炭粉或石油焦粉（见 tags.js 的 kubejs:blasting_carbon_sources）。
        //
        // 单批流体量由 100 mB 提高到 150 mB，因此每 150 mB 凝胶才消耗 1 份
        // 硫粉与 1 份碳源（原来每 100 mB 各消耗 1 份），固体试剂效率 +50%。
        // 每步耗时仍由流体输出量决定（各 150 tick）；能量按拆分前的
        // 640 FE/mB 折算为 48000 FE/步，两步合计 96000 FE/150 mB，
        // 与拆分前的 64000 FE/100 mB 完全一致，只有固体用量变省。
        //
        // 注意：IE 搅拌机只要罐内出现第二种流体，就会持续把最后加入的那种
        // 流体（即产物）从背面自动输出，因此这两步必须由两台搅拌机串联：
        // 前一台的流体输出面接后一台的流体输入面，中间产物不能在单台机器里
        // 停留，否则会被直接排出而无法进入第二步。
        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [
                { tag: 'forge:dusts/sulfur' }
            ],
            fluid: { tag: fluidTag('gel'), amount: 150 },
            result: { fluid: `kubejs:${fluids.sulfurized}`, amount: 150 },
            energy: 48000
        }).id(`${root}/common/sulfurized_gel`);

        event.custom({
            type: 'immersiveengineering:mixer',
            inputs: [
                { tag: 'kubejs:blasting_carbon_sources' }
            ],
            fluid: { tag: fluidTag('sulfurized'), amount: 150 },
            result: { fluid: `kubejs:${fluids.carbon}`, amount: 150 },
            energy: 48000
        }).id(`${root}/common/carbon_electrolyte`);

        event.custom({
            type: 'immersivetechnology:electrolytic_crucible_battery',
            input: { amount: 100, tag: fluidTag('carbon') },
            result0: { amount: 100, fluid: `kubejs:${fluids.cathodeGel}` },
            // 废电解质是氟富集的：电解质源自盐卤，氟比氯更难放电，
            // 因此在电解时浓缩于残液而非随氯气逸出。见 60_mineral_processing_materials.js。
            result1: { amount: 75, fluid: 'kubejs:fluoride_waste_water' },
            result2: { amount: 25, fluid: 'immersivetechnology:flue_gas' },
            item_output: { item: 'immersiveengineering:slag' },
            energy: 614400,
            time: 300
        }).id(`${root}/common/electrolytic_cathode`);

        // IE Bottling Machine deposits the cathode gel onto a consumed steel nugget.
        // This is a real cathode substrate, not a reusable conveyor template.
        // 钢粒基底改用 forge:nuggets/steel 标签（IE、Mekanism、CBC 的钢粒都可使用），
        // 不再只认 IE 自家的 immersiveengineering:nugget_steel。
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { tag: 'forge:nuggets/steel' },
            results: [
                { base_ingredient: { item: `kubejs:${items.cathode}` }, count: 1 }
            ],
            fluid: { tag: fluidTag('cathodeGel'), amount: 100 }
        }).id(`${root}/common/cathode_gel_precipitation`);

        // 4x: one cathode batch from one raw ore is reduced to four ingots.
        event.custom({
            type: 'immersiveengineering:arc_furnace',
            input: { item: `kubejs:${items.cathode}` },
            additives: [{ base_ingredient: { tag: 'forge:dusts/coal_coke' }, count: 1 }],
            results: [
                { item: metal.ingot, count: 4 },
                { item: 'immersiveengineering:nugget_steel' }
            ],
            slag: { item: 'immersiveengineering:slag' },
            time: 400,
            energy: 512000
        }).id(`${root}/quadruple/direct_arc_reduction`);

        // 5x: distilled-water wash and a 50% crushing secondary. Long-term
        // balance: 1.5 cakes * 200 mB * 500/600 = 250 mB melt = five ingots.
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: `kubejs:${items.cathode}` },
            results: [{ base_ingredient: { item: `kubejs:${items.washed}` }, count: 1 }],
            fluid: { tag: 'immersivetechnology:distilled_water', amount: 250 }
        }).id(`${root}/quintuple/distilled_water_wash`);

        event.custom({
            type: 'immersiveengineering:crusher',
            input: { item: `kubejs:${items.washed}` },
            result: { item: `kubejs:${items.crushedWashed}` },
            secondaries: [
                { chance: 0.50, output: { item: `kubejs:${items.crushedWashed}` } },
                { chance: 1.0, output: { item: 'immersiveengineering:nugget_steel' } }
            ],
            energy: 6400
        }).id(`${root}/quintuple/ie_cake_crushing`);

        // 3 1/3x ordinary-water side route: lower metal recovery in exchange
        // for extra slag used by fortification and foundation construction.
        // Three cathode batches yield 600 mB raw catholyte, then 500 mB melt
        // and ten ingots through the shared 5x back end. The crusher averages
        // two slag per batch (one guaranteed plus a 50% chance for two more).
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: `kubejs:${items.cathode}` },
            results: [{ base_ingredient: { item: `kubejs:${items.polluted}` }, count: 1 }],
            fluid: { tag: 'minecraft:water', amount: 500 }
        }).id(`${root}/ordinary_water_wash/polluted_cathode_wash`);

        event.custom({
            type: 'immersiveengineering:crusher',
            input: { item: `kubejs:${items.polluted}` },
            result: { item: `kubejs:${items.crushedWashed}` },
            secondaries: [
                { chance: 1.0, output: { item: 'immersiveengineering:slag' } },
                { chance: 0.50, output: { item: 'immersiveengineering:slag', count: 2 } }
            ],
            energy: 6400
        }).id(`${root}/ordinary_water_wash/ie_polluted_cake_crushing`);

        event.recipes.create.crushing(
            [
                `kubejs:${items.crushedWashed}`,
                Item.of(`kubejs:${items.crushedWashed}`).withChance(0.50),
                'immersiveengineering:nugget_steel'
            ],
            `kubejs:${items.washed}`
        ).id(`${root}/quintuple/create_cake_crushing`);

        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { item: `kubejs:${items.crushedWashed}` },
            fluid: { fluid: `kubejs:${fluids.raw}`, amount: 200 },
            energy: 16000
        }).id(`${root}/quintuple/catholyte_pressing`);

        event.custom({
            type: 'immersivepetroleum:distillation',
            input: { amount: 600, tag: fluidTag('raw') },
            results: [
                { amount: 500, fluid: `kubejs:${fluids.purified}` },
                { amount: 100, fluid: 'adpother:polluted_water_still' }
            ],
            time: 120,
            energy: 2048
        }).id(`${root}/quintuple/catholyte_distillation`);

        event.custom({
            type: 'immersivetechnology:melting',
            input: { amount: 500, tag: fluidTag('purified') },
            output: { amount: 500, fluid: `kubejs:${fluids.molten}` },
            requiredTemp: 1000.0,
            time: 100
        }).id(`${root}/quintuple/catholyte_melting`);

        // 6x: hot-water wash, distilled-water deep wash, exact crushing,
        // pressing, naphtha extraction, fractionation and deep distillation.
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: `kubejs:${items.cathode}` },
            results: [{ base_ingredient: { item: `kubejs:${items.hotWashed}` }, count: 1 }],
            fluid: { tag: 'immersivetechnology:hot_water', amount: 250 }
        }).id(`${root}/sextuple/hot_water_wash`);

        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: `kubejs:${items.hotWashed}` },
            results: [{ base_ingredient: { item: `kubejs:${items.deepWashed}` }, count: 1 }],
            fluid: { tag: 'immersivetechnology:distilled_water', amount: 250 }
        }).id(`${root}/sextuple/distilled_water_wash`);

        event.custom({
            type: 'immersiveengineering:crusher',
            input: { item: `kubejs:${items.deepWashed}` },
            result: { item: `kubejs:${items.crushedDeep}` },
            secondaries: [
                { chance: 1.0, output: { item: 'immersiveengineering:nugget_steel' } }
            ],
            energy: 6400
        }).id(`${root}/sextuple/ie_cake_crushing`);

        event.recipes.create.crushing(
            [
                `kubejs:${items.crushedDeep}`,
                'immersiveengineering:nugget_steel'
            ],
            `kubejs:${items.deepWashed}`
        ).id(`${root}/sextuple/create_cake_crushing`);

        event.custom({
            type: 'immersiveengineering:squeezer',
            input: { item: `kubejs:${items.crushedDeep}` },
            fluid: { fluid: `kubejs:${fluids.dilute}`, amount: 600 },
            energy: 24000
        }).id(`${root}/sextuple/deep_cake_pressing`);

        // IE 精炼厂单次只运行 1 tick，缓存上限 16000 FE。分四次萃取，600 mB 总耗电仍为 64000 FE。
        event.custom({
            type: 'immersiveengineering:refinery',
            input0: { amount: 150, tag: fluidTag('dilute') },
            input1: { amount: 25, tag: 'kubejs:immersive_mineral_processing/naphtha' },
            catalyst: { tag: 'forge:plates/silver' },
            result: { fluid: `kubejs:${fluids.loaded}`, amount: 150 },
            energy: 16000
        }).id(`${root}/sextuple/naphtha_extraction`);

        event.custom({
            type: 'immersivepetroleum:distillation',
            input: { amount: 600, tag: fluidTag('loaded') },
            results: [
                { amount: 400, fluid: `kubejs:${fluids.semi}` },
                { amount: 100, fluid: 'immersivepetroleum:naphtha' },
                { amount: 100, fluid: 'adpother:polluted_water_still' }
            ],
            time: 160,
            energy: 4096
        }).id(`${root}/sextuple/extract_fractionation`);

        event.custom({
            type: 'immersivetechnology:distiller',
            input: { amount: 400, tag: fluidTag('semi') },
            result: { amount: 300, fluid: `kubejs:${fluids.ultra}` },
            item_output: { item: 'alexscaves:sulfur_dust', chance: 0.50 },
            // IT 蒸馏器上限 512 FE/t，按 500 FE/t 运行，保留原总耗电。
            time: 320,
            energy: 160000
        }).id(`${root}/sextuple/electrolyte_distillation`);

        event.custom({
            type: 'immersivetechnology:melting',
            input: { amount: 300, tag: fluidTag('ultra') },
            output: { amount: 300, fluid: `kubejs:${fluids.molten}` },
            requiredTemp: 1000.0,
            time: 100
        }).id(`${root}/sextuple/electrolyte_melting`);

        // Coke precipitates each 50 mB concentrate batch into one metal powder.
        // No reusable mold enters or leaves the Bottling Machine conveyor.
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: {
                base_ingredient: { tag: 'forge:dusts/coal_coke' },
                count: 1
            },
            results: [
                { base_ingredient: { item: metal.dust }, count: 1 }
            ],
            fluid: { tag: fluidTag('molten'), amount: 50 }
        }).id(`${root}/common/molten_powder_precipitation`);

        // The packing mold stays in the Metal Press mold slot and is never emitted
        // onto the item conveyor, avoiding the Bottling Machine template loop.
        event.custom({
            type: 'immersiveengineering:metal_press',
            mold: 'immersiveengineering:mold_packing_9',
            input: {
                base_ingredient: { item: metal.dust },
                count: 1
            },
            result: {
                base_ingredient: { item: metal.ingot },
                count: 1
            },
            energy: 6400
        }).id(`${root}/common/dust_compaction`);
    });

    // =========================================================
    // 含氟废水 -> 氟石
    //
    // 矿物倍增线电解坩埚排出的废电解质（kubejs:fluoride_waste_water）是氟富集的，
    // 与骨粉（羟基磷灰石，天然钙源）反应即可沉淀出氟石 CaF2。
    // 三条路线分属 IE / MEK / Create，投料与代价各不相同。
    // =========================================================
    const FLUORIDE_WASTE_WATER = 'kubejs:fluoride_waste_water';

    // IE 灌装机：3 骨粉 + 500 mB 废水 -> 2 氟石。
    // （IE 搅拌机只能产出流体，无法直接产出物品，故走灌装机。）
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: { item: 'minecraft:bone_meal', count: 3 },
        results: [
            { base_ingredient: { item: 'mekanism:fluorite_gem' }, count: 2 }
        ],
        fluid: { tag: 'kubejs:fluoride_waste_water', amount: 500 }
    }).id('kubejs:fluoride_waste_water/ie_fluorite_from_bone_meal');

    // MEK PRC：1 骨粉 + 300 mB 废水 + 50 mB 氧气 -> 1 氟石 + 25 mB 氧气。
    // 氧气为氧化介质，只有一半随反应消耗。
    // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: { ingredient: { item: 'minecraft:bone_meal' } },
    //     fluidInput: { amount: 300, fluid: FLUORIDE_WASTE_WATER },
    //     gasInput: { amount: 50, gas: 'mekanism:oxygen' },
    //     itemOutput: { item: 'mekanism:fluorite_gem' },
    //     gasOutput: { amount: 25, gas: 'mekanism:oxygen' },
    //     duration: 100,
    //     energyRequired: 10000
    // }).id('kubejs:fluoride_waste_water/mekanism_fluorite_from_bone_meal');
    event.custom(global.udsdBatchPrcRecipe({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'minecraft:bone_meal' } },
        fluidInput: { amount: 300, fluid: FLUORIDE_WASTE_WATER },
        gasInput: { amount: 50, gas: 'mekanism:oxygen' },
        itemOutput: { item: 'mekanism:fluorite_gem' },
        gasOutput: { amount: 25, gas: 'mekanism:oxygen' },
        duration: 100,
        energyRequired: 10000
    })).id('kubejs:fluoride_waste_water/mekanism_fluorite_from_bone_meal');

    // Create 加热搅拌：2 骨粉 + 250 mB 废水 -> 1 氟石，需热源。
    event.recipes.create.mixing(
        [Item.of('mekanism:fluorite_gem')],
        [
            '2x minecraft:bone_meal',
            Fluid.of(FLUORIDE_WASTE_WATER, 250)
        ]
    ).heated().id('kubejs:fluoride_waste_water/create_fluorite_from_bone_meal');
});
