// Immersive Technology integration and power-balance rules.
// Target: a complete gas-turbine combined cycle produces about 64,000 FE/t:
// 32,000 FE/t from the gas turbine and 32,000 FE/t from recovered flue-gas heat.

ServerEvents.tags('fluid', event => {
    event.add('kubejs:viscous_lava', 'kubejs:viscous_lava');
    // Exact one-fluid tag for IT recipes that consume FluidTagInput. Using
    // forge:steam here would also admit unrelated mods' low-density steam.
    event.add('kubejs:mekanism_steam', 'mekanism:steam');
    // IE bottling recipes consume FluidTagInput, so keep two exact one-fluid
    // tags instead of using broad Forge acid tags.
    event.add('kubejs:volcanic_leaching/alex_acid', 'alexscaves:acid');
    event.add('kubejs:volcanic_leaching/sulfuric_acid', 'mekanism:sulfuric_acid');

    // Do not let Mekanism's generic bidirectional forge:steam recipe claim IT
    // steam. The only custom rotary bridge below is IT steam gas <-> IT steam
    // fluid at 1:1; Mekanism's native gas <-> Mek fluid recipe stays untouched.
    event.remove('forge:steam', 'immersivetechnology:steam');
});

ServerEvents.recipes(event => {
    // Prevent unscaled Mekanism steam from powering IT turbines through the
    // broad Forge tag. Scaled compatibility recipes are added below.
    event.remove({ id: 'immersivetechnology:steam_turbine/steam_forge' });

    // PRC catalyst cycle. Because the chamber cannot output a fluid, the
    // forward recipe emits 5 mB of a dedicated gaseous form of IT steam. A
    // strict 1:1 rotary recipe below changes only its phase into IT steam fluid.
    // The reverse recipe receives its 10 mB water as Mekanism water vapor since
    // the chamber has only one fluid input. Native Mek converts water <-> vapor.
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'mekanism:substrate' } },
        fluidInput: { amount: 10, fluid: 'minecraft:water' },
        gasInput: { amount: 800, gas: 'mekanism:steam' },
        itemOutput: { item: 'mekanism:dye_base' },
        gasOutput: { amount: 5, gas: 'kubejs:it_steam' },
        duration: 100,
        energyRequired: 20000
    }).id('kubejs:immersivetechnology/reaction/mekanism_steam_to_it_steam');
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'mekanism:dye_base' } },
        fluidInput: { amount: 5, fluid: 'immersivetechnology:steam' },
        gasInput: { amount: 10, gas: 'mekanism:water_vapor' },
        itemOutput: { item: 'mekanism:substrate' },
        gasOutput: { amount: 800, gas: 'mekanism:steam' },
        duration: 100,
        energyRequired: 20000
    }).id('kubejs:immersivetechnology/reaction/it_steam_dye_base_to_mekanism_steam');

    // This machine performs phase conversion only. It never converts IT steam
    // directly to Mek steam and therefore cannot bypass the PRC's 800:5 ratio.
    event.custom({
        type: 'mekanism:rotary',
        fluidInput: { amount: 1, fluid: 'immersivetechnology:steam' },
        fluidOutput: { amount: 1, fluid: 'immersivetechnology:steam' },
        gasInput: { amount: 1, gas: 'kubejs:it_steam' },
        gasOutput: { amount: 1, gas: 'kubejs:it_steam' }
    }).id('kubejs:immersivetechnology/rotary/it_steam_phase_conversion');

    // The IT heat exchanger performs the actual fluid bridge and emits the
    // requested hot-water byproduct. 800 Mek steam (4 FE/mB) and 5 IT steam
    // (640 FE/mB) each represent about 3,200 FE at peak conversion efficiency.
    // The additional 160 FE/t machine cost makes either direction lossy.
    event.custom({
        type: 'immersivetechnology:heat_exchanger',
        input0: { amount: 800, tag: 'kubejs:mekanism_steam' },
        input1: { amount: 10, tag: 'minecraft:water' },
        output0: { amount: 5, fluid: 'immersivetechnology:steam' },
        output1: { amount: 10, fluid: 'immersivetechnology:hot_water' },
        energy: 160,
        time: 1
    }).id('kubejs:immersivetechnology/heat_exchanger/mekanism_steam_to_it');
    event.custom({
        type: 'immersivetechnology:heat_exchanger',
        input0: { amount: 5, tag: 'immersivetechnology:steam' },
        input1: { amount: 10, tag: 'minecraft:water' },
        output0: { amount: 800, fluid: 'mekanism:steam' },
        output1: { amount: 10, fluid: 'immersivetechnology:hot_water' },
        energy: 160,
        time: 1
    }).id('kubejs:immersivetechnology/heat_exchanger/it_steam_to_mekanism');

    // Hydrogen is a chemical/storage route, not a positive-power fuel loop.
    // At 64,000 FE/t alternator output this contributes roughly 320 FE/t directly;
    // its tiny flue-gas stream contributes at most another ~320 FE/t on average.
    event.remove({ id: 'immersivetechnology:gas_turbine/hydrogen' });
    event.custom({
        type: 'immersivetechnology:gas_turbine',
        input: { amount: 100, tag: 'immersivetechnology:hydrogen' },
        output: { amount: 10, fluid: 'immersivetechnology:flue_gas' },
        time: 10,
        torque: 0.01
    }).id('kubejs:immersivetechnology/gas_turbine/hydrogen_low_torque');

    // One IT steam turbine consumes 100 mB/t. These rates require about
    // 18 ordinary-water towers or 8 distilled-water towers at full temperature.
    event.remove({ id: 'immersivetechnology:solar_tower/distilled_water' });
    event.remove({ id: 'immersivetechnology:solar_tower/water' });
    event.custom({
        type: 'immersivetechnology:solar_tower',
        input: { amount: 250, tag: 'immersivetechnology:distilled_water' },
        output: { amount: 500, fluid: 'immersivetechnology:steam' },
        requiredTemp: 600.0,
        time: 40
    }).id('kubejs:immersivetechnology/solar_tower/distilled_water_nerfed');
    event.custom({
        type: 'immersivetechnology:solar_tower',
        input: { amount: 250, tag: 'minecraft:water' },
        output: { amount: 450, fluid: 'immersivetechnology:steam' },
        requiredTemp: 600.0,
        time: 80
    }).id('kubejs:immersivetechnology/solar_tower/water_nerfed');

    // Require solar heat for the final conversion, including reheating returned salt slurry.
    event.remove({ id: 'immersivetechnology:melting/heated_salt' });
    event.custom({
        type: 'immersivetechnology:solar_tower',
        input: { amount: 1000, tag: 'immersivetechnology:heated_salt_slurry' },
        output: { amount: 500, fluid: 'immersivetechnology:molten_salt' },
        requiredTemp: 1000.0,
        time: 20
    }).id('kubejs:immersivetechnology/solar_tower/heated_salt');

    // Low-efficiency alternatives for heating gravel slurry. The native IT
    // solar-tower recipe remains untouched and is still the best-yield route
    // at 1000 mB -> 500 mB.
    event.custom({
        type: 'mekanism:evaporating',
        input: { amount: 50, fluid: 'immersivetechnology:gravel_slurry' },
        output: { amount: 20, fluid: 'immersivetechnology:heated_gravel_slurry' }
    }).id('kubejs:immersivetechnology/gravel_slurry/mekanism_thermal_evaporation');

    event.recipes.create.mixing(
        Fluid.of('immersivetechnology:heated_gravel_slurry', 25),
        Fluid.of('immersivetechnology:gravel_slurry', 100)
    ).heated().processingTime(200)
        .id('kubejs:immersivetechnology/gravel_slurry/create_heated_mixing');

    // Mekanism 10.4 supports genuinely directional rotary recipes. Only the
    // fluid -> gas half is declared, so no reverse recipe can produce IT fluid.
    event.custom({
        type: 'mekanism:rotary',
        fluidInput: { amount: 1, fluid: 'immersivetechnology:hydrogen' },
        gasOutput: { amount: 1, gas: 'mekanism:hydrogen' }
    }).id('kubejs:immersivetechnology/rotary/hydrogen_to_mekanism');
    event.custom({
        type: 'mekanism:rotary',
        fluidInput: { amount: 1, fluid: 'immersivetechnology:chlorine' },
        gasOutput: { amount: 1, gas: 'mekanism:chlorine' }
    }).id('kubejs:immersivetechnology/rotary/chlorine_to_mekanism');
    // Gravel slurry now yields a concentrated melt instead of a token amount
    // of ordinary lava. It keeps the original temperature, time and 500 mB yield.
    event.remove({ id: 'immersivetechnology:melting/heated_gravel_slurry' });
    event.custom({
        type: 'immersivetechnology:melting',
        input: { amount: 1000, tag: 'immersivetechnology:heated_gravel_slurry' },
        output: { amount: 500, fluid: 'kubejs:viscous_lava' },
        requiredTemp: 1000.0,
        time: 20
    }).id('kubejs:immersivetechnology/melting/heated_gravel_slurry_to_viscous_lava');

    // Three technology-family routes share the same 1:10 dilution ratio.
    // Create: 16 cobblestone act as the carrier/dilution medium for the molten
    // concentrate. Deliberately NOT heated, so this recipe lives in an ordinary
    // mixer and never shares the heated-mixer whitelist with the other
    // viscous-lava routes.
    event.recipes.create.mixing(
        Fluid.of('minecraft:lava', 10),
        [
            Fluid.of('kubejs:viscous_lava', 1),
            '16x minecraft:cobblestone'
        ]
    ).id('kubejs:viscous_lava/create_dilution');
    event.custom({
        type: 'immersiveengineering:refinery',
        input0: { amount: 1, tag: 'kubejs:viscous_lava' },
        result: { amount: 10, fluid: 'minecraft:lava' },
        energy: 800
    }).id('kubejs:viscous_lava/ie_refinery_dilution');
    event.custom({
        type: 'mekanism:evaporating',
        input: { amount: 1, fluid: 'kubejs:viscous_lava' },
        output: { amount: 10, fluid: 'minecraft:lava' }
    }).id('kubejs:viscous_lava/mekanism_evaporation_dilution');

    // 黑曜石路线（两步）：
    //
    // 原先的写法是"煤炭系列 + 粘稠岩浆 + 10 mB 锇气体"一步出强化黑曜石粉，
    // 但锇气体的提取链极长，一次性吃掉 10 mB 让这条路线几乎不可用。
    // 现拆成两步，并用焦炭取代煤炭（更贵）：
    //
    //   1) PRC：焦炭粉 + 100 mB 粘稠岩浆 + 氧气 -> 锇化岩浆结核
    //   2) 锇压缩机：锇化岩浆结核 + 5 mB 锇气体 -> 强化黑曜石粉
    //
    // 第一步刻意只接受焦炭粉（#forge:dusts/coal_coke），不接受普通煤炭，
    // 因此比原来的 minecraft:coals 配方更贵。
    //
    // 锇用量参考：MEK 原版唯一使用锇压缩机的强化黑曜石配方是
    //   mekanism:processing/refined_obsidian/ingot/from_dust
    //   （1 mB 锇气体 + 强化黑曜石粉 -> 强化黑曜石锭）。
    // 原版强化黑曜石“粉”本身走的是冶金灌注机（10 点钻石灌注 + 粉碎黑曜石），
    // 不消耗锇。这里按整合包平衡取 10 mB（与拆分前的旧配方持平）。

    // 第一步：水蒸气冷却、焦炭粉固定，把熔融岩浆固化成结核；
    // 500 mB普通水蒸气中有50 mB作为可发电蒸汽回收。
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { amount: 8, ingredient: { tag: 'forge:dusts/coal_coke' } },
        fluidInput: { amount: 800, fluid: 'kubejs:viscous_lava' },
        // Non-generating water vapor cools the melt; one tenth is recovered as
        // power-generation steam.
        gasInput: { amount: 500, gas: 'mekanism:water_vapor' },
        itemOutput: { item: 'kubejs:cooled_magma_nodule', count: 8 },
        gasOutput: { amount: 50, gas: 'mekanism:steam' },
        duration: 200,
        energyRequired: 20000
    }).id('kubejs:viscous_lava/mekanism_magma_nodule');

    // 第二步：锇压缩机重结晶为强化黑曜石粉。
    event.custom({
        type: 'mekanism:compressing',
        itemInput: { ingredient: { item: 'kubejs:cooled_magma_nodule' } },
        chemicalInput: { amount: 10, gas: 'mekanism:osmium' },
        output: { item: 'mekanism:dust_refined_obsidian' }
    }).id('kubejs:viscous_lava/cooled_magma_nodule_to_refined_obsidian_dust');

    // Three concentration routes converge on the same intermediate.
    // 五倍批量压块：额外消耗 1 个通用硫粉作为捕收剂。
    event.recipes.create.compacting(
        '5x kubejs:volcanic_metal_concentrate',
        [
            Fluid.of('kubejs:viscous_lava', 1000),
            '#forge:dusts/sulfur'
        ]
    ).heated().id('kubejs:viscous_lava/create_metal_concentration_bulk');

    // IE: coal dust acts as the carrier/collector on the bottling conveyor.
    // (The IE bottling machine cannot physically start without an item input.)
    // 注意：这里用的是煤炭粉而非焦炭粉——与矿物倍增线中同类的
    // "凝胶粉末沉淀"载体配方（mineral_processing.js 的 recovery/..._gel_powder_precipitation）
    // 保持一致，两者都是碳质载体，不参与还原反应。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: { tag: 'forge:dusts/coal' },
        results: [
            { base_ingredient: { item: 'kubejs:volcanic_metal_concentrate' }, count: 1 }
        ],
        fluid: { tag: 'kubejs:viscous_lava', amount: 200 }
    }).id('kubejs:viscous_lava/ie_metal_concentration');

    // Mek: sulfur acts as a collector and oxygen drives the reaction, reducing
    // the viscous-lava requirement to 150 mB.
    // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: { ingredient: { item: 'alexscaves:sulfur_dust' } },
    //     fluidInput: { amount: 150, fluid: 'kubejs:viscous_lava' },
    //     gasInput: { amount: 25, gas: 'mekanism:oxygen' },
    //     itemOutput: { item: 'kubejs:volcanic_metal_concentrate' },
    //     duration: 100,
    //     energyRequired: 10000
    // }).id('kubejs:viscous_lava/mekanism_metal_concentration');
    event.custom(global.udsdBatchPrcRecipe({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { tag: 'forge:dusts/sulfur' } },
        fluidInput: { amount: 150, fluid: 'kubejs:viscous_lava' },
        gasInput: { amount: 25, gas: 'mekanism:oxygen' },
        itemOutput: { item: 'kubejs:volcanic_metal_concentrate' },
        duration: 100,
        energyRequired: 10000
    })).id('kubejs:viscous_lava/mekanism_metal_concentration');

    // Basic dry separation: Create guarantees cinder flour, with independent
    // 10% nugget rolls.
    const volcanicMetalOutputs = [
        Item.of('create:cinder_flour'),
        Item.of('immersiveengineering:nugget_nickel').withChance(0.10),
        Item.of('immersiveengineering:nugget_lead').withChance(0.10),
        Item.of('immersiveengineering:nugget_uranium').withChance(0.10),
        Item.of('create:zinc_nugget').withChance(0.10)
    ];
    event.recipes.create.crushing(
        volcanicMetalOutputs,
        'kubejs:volcanic_metal_concentrate'
    ).id('kubejs:viscous_lava/create_concentrate_crushing');
    event.custom({
        type: 'immersiveengineering:crusher',
        input: { item: 'kubejs:volcanic_metal_concentrate' },
        result: { item: 'create:cinder_flour' },
        secondaries: [
            { chance: 0.20, output: { item: 'immersiveengineering:nugget_nickel' } },
            { chance: 0.20, output: { item: 'immersiveengineering:nugget_lead' } },
            { chance: 0.20, output: { item: 'immersiveengineering:nugget_uranium' } },
            { chance: 0.20, output: { item: 'create:zinc_nugget' } }
        ],
        energy: 6400
    }).id('kubejs:viscous_lava/ie_concentrate_crushing');

    // Mek dry processing is intentionally simple and deterministic: its
    // crusher trades the multi-metal rolls of Create/IE for one redstone dust.
    event.recipes.mekanism.crushing(
        'minecraft:redstone',
        'kubejs:volcanic_metal_concentrate'
    ).id('kubejs:viscous_lava/mekanism_concentrate_crushing');

    // Acidic hot separation: Alex's Caves acid is the bulk/weak-acid option;
    // Mekanism sulfuric acid is more concentrated and therefore uses less.
    // Both routes deliberately have identical outputs.
    const volcanicAcidLeachingOutputs = () => [
        Item.of('minecraft:gold_nugget', 3),
        Item.of('immersiveengineering:nugget_silver', 3),
        Item.of('mekanism:dust_diamond').withChance(0.05)
    ];
    event.recipes.create.mixing(
        volcanicAcidLeachingOutputs(),
        [
            'kubejs:volcanic_metal_concentrate',
            Fluid.of('alexscaves:acid', 125)
        ]
    ).heated().id('kubejs:viscous_lava/create_concentrate_alex_acid_leaching');
    event.recipes.create.mixing(
        volcanicAcidLeachingOutputs(),
        [
            'kubejs:volcanic_metal_concentrate',
            Fluid.of('mekanism:sulfuric_acid', 50)
        ]
    ).heated().id('kubejs:viscous_lava/create_concentrate_sulfuric_acid_leaching');

    // IE parallel routes: the bottling machine performs the acid leach, then
    // the crusher separates the fixed gold/silver yield and the diamond roll.
    // The intermediate is necessary because an IE crusher cannot consume fluid.
    [
        { key: 'alex_acid', tag: 'kubejs:volcanic_leaching/alex_acid', amount: 125 },
        { key: 'sulfuric_acid', tag: 'kubejs:volcanic_leaching/sulfuric_acid', amount: 50 }
    ].forEach(acid => {
        event.custom({
            type: 'immersiveengineering:bottling_machine',
            input: { item: 'kubejs:volcanic_metal_concentrate' },
            results: [
                { base_ingredient: { item: 'kubejs:acid_leached_volcanic_metal_concentrate' }, count: 1 }
            ],
            fluid: { tag: acid.tag, amount: acid.amount },
            energy: 6400
        }).id(`kubejs:viscous_lava/ie_concentrate_${acid.key}_leaching`);
    });

    // Create separation: every output roll is independent.
    event.recipes.create.crushing(
        [
            Item.of('mekanism:dust_diamond').withChance(0.05),
            Item.of('immersiveengineering:nugget_nickel').withChance(0.40),
            Item.of('immersiveengineering:nugget_lead').withChance(0.40),
            Item.of('immersiveengineering:nugget_uranium').withChance(0.40),
            Item.of('create:zinc_nugget').withChance(0.40)
        ],
        'kubejs:acid_leached_volcanic_metal_concentrate'
    ).id('kubejs:viscous_lava/create_acid_leached_concentrate_crushing');

    event.custom({
        type: 'immersiveengineering:crusher',
        input: { item: 'kubejs:acid_leached_volcanic_metal_concentrate' },
        result: { item: 'immersiveengineering:nugget_aluminum' },
        secondaries: [
            { chance: 0.60, output: { item: 'minecraft:gold_nugget' } },
            { chance: 0.60, output: { item: 'immersiveengineering:nugget_silver' } },
            { chance: 0.10, output: { item: 'mekanism:dust_diamond' } }
        ],
        energy: 6400
    }).id('kubejs:viscous_lava/ie_acid_leached_concentrate_separation');

    // Mek parallel route: the PRC hydrates sulfuric-acid gas with water during
    // leaching. Alex acid is intentionally unsupported by Mekanism.
    // 2026-10-22：原配方留档；下方同 ID 配方批量化（最多 8 倍，循环气体/耗电/工时不变）。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: { ingredient: { item: 'kubejs:volcanic_metal_concentrate' } },
    //     fluidInput: { amount: 125, fluid: 'minecraft:water' },
    //     gasInput: { amount: 50, gas: 'mekanism:sulfuric_acid' },
    //     itemOutput: { item: 'kubejs:acid_leached_volcanic_metal_concentrate' },
    //     duration: 100,
    //     energyRequired: 10000
    // }).id('kubejs:viscous_lava/mekanism_concentrate_hydrated_sulfuric_acid_leaching');
    event.custom(global.udsdBatchPrcRecipe({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { item: 'kubejs:volcanic_metal_concentrate' } },
        fluidInput: { amount: 125, fluid: 'minecraft:water' },
        gasInput: { amount: 50, gas: 'mekanism:sulfuric_acid' },
        itemOutput: { item: 'kubejs:acid_leached_volcanic_metal_concentrate' },
        duration: 100,
        energyRequired: 10000
    })).id('kubejs:viscous_lava/mekanism_concentrate_hydrated_sulfuric_acid_leaching');

    // One sawmill pass: two osmium nuggets are guaranteed and diamond dust is
    // an independent 20% secondary. Gold and silver have no output chance.
    event.custom({
        type: 'mekanism:sawing',
        input: { ingredient: { item: 'kubejs:acid_leached_volcanic_metal_concentrate' } },
        mainOutput: { item: 'mekanism:nugget_osmium', count: 2 },
        secondaryOutput: { item: 'mekanism:dust_diamond' },
        secondaryChance: 0.20
    }).id('kubejs:viscous_lava/mekanism_acid_leached_concentrate_separation');

    // Tungsten has no nugget form in this pack, so it uses a separate acidic
    // leaching recipe. Iron dust acts as the reducing/collecting reagent.
    event.recipes.create.mixing(
        [
            Item.of('superbwarfare:tungsten_powder').withChance(0.25),
            Fluid.of('adpother:polluted_water_still', 50)
        ],
        [
            Fluid.of('kubejs:viscous_lava', 200),
            Fluid.of('alexscaves:acid', 50),
            '#forge:dusts/iron'
        ]
    ).heated().id('kubejs:viscous_lava/create_tungsten_leaching');

    // Deterministic Mek tungsten treatment. Iron dust is the solid reducing/
    // collecting reagent and chlorine is consumed as the reactive gas.
    // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: { ingredient: { tag: 'forge:dusts/iron' } },
    //     fluidInput: { amount: 1000, fluid: 'kubejs:viscous_lava' },
    //     gasInput: { amount: 100, gas: 'mekanism:chlorine' },
    //     itemOutput: { item: 'superbwarfare:tungsten_powder' },
    //     duration: 200,
    //     energyRequired: 20000
    // }).id('kubejs:viscous_lava/mekanism_tungsten_treatment');
    event.custom({
        type: 'mekanism:reaction',
        itemInput: { ingredient: { tag: 'forge:dusts/iron' } },
        fluidInput: { amount: 1000, fluid: 'kubejs:viscous_lava' },
        gasInput: { amount: 100, gas: 'mekanism:chlorine' },
        itemOutput: { item: 'superbwarfare:tungsten_powder' },
        duration: 200,
        energyRequired: 20000
    }).id('kubejs:viscous_lava/mekanism_tungsten_treatment');

    // Produce solid salt directly from Mekanism brine.
    event.custom({
        type: 'immersivetechnology:distiller',
        input: { amount: 60, tag: 'forge:brine' },
        result: { amount: 30, fluid: 'immersivetechnology:distilled_water' },
        item_output: { item: 'immersivetechnology:salt', count: 2, chance: 1.0 },
        time: 40,
        energy: 8000
    }).id('kubejs:immersivetechnology/distiller/brine_to_salt');

    event.custom({
        type: 'immersivepetroleum:distillation',
        input: { amount: 600, tag: 'forge:brine' },
        results: [{ amount: 300, fluid: 'minecraft:water' }],
        byproducts: [{ item: 'immersivetechnology:salt', count: 20, chance: '1.0' }],
        time: 100,
        energy: 24000
    }).id('kubejs:immersivetechnology/distillation/brine_to_salt');

    // Create route: heated mechanical concentration with direct condensate recovery.
    event.recipes.create.mixing(
        [
            Fluid.of('mekanism:brine', 60),
            Fluid.of('immersivetechnology:distilled_water', 500)
        ],
        Fluid.of('immersivetechnology:salt_slurry', 1000)
    ).heated().id('kubejs:immersivetechnology/salt_slurry/create_brine_concentration');

    // Mekanism route: electro-separation produces brine gas and water vapor.
    // Existing rotary recipes convert brine gas to brine fluid and water vapor
    // back to water; that water can then be distilled by the IT distiller.
    event.custom({
        type: 'mekanism:separating',
        input: { amount: 1000, fluid: 'immersivetechnology:salt_slurry' },
        leftGasOutput: { amount: 60, gas: 'mekanism:brine' },
        rightGasOutput: { amount: 500, gas: 'mekanism:water_vapor' },
        energyRequired: 120000
    }).id('kubejs:immersivetechnology/salt_slurry/mekanism_brine_separation');

    // IE-family industrial route: Immersive Petroleum distillation supports
    // two fluid outputs, allowing direct recovery of IT distilled water.
    // Process a 4x batch with the same duration and energy cost.
    event.custom({
        type: 'immersivepetroleum:distillation',
        input: {
            amount: 4000,
            tag: 'immersivetechnology:salt_slurry'
        },
        results: [
            { amount: 240, fluid: 'mekanism:brine' },
            { amount: 2000, fluid: 'immersivetechnology:distilled_water' }
        ],
        time: 80,
        energy: 2048
    }).id('kubejs:immersivetechnology/salt_slurry/ie_brine_distillation');
});
