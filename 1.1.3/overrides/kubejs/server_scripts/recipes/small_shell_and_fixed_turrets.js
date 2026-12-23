// priority: 0
// 小口径炮弹工业化 + Dragonrise 固定手操炮台载具工作台配方
ServerEvents.recipes(event => {
    // =========================================================
    // 1. 小口径炮弹工业化 V3
    // ---------------------------------------------------------
    // 通用基础件：
    // 2 铜锭 + 1 火药 + 1 底火 -> 1「带有底火的小口径发射药」
    //
    // 成品基础产率（与既有手工炮弹产率一致，AA 已按平衡调整翻倍）：
    // AP 8 / HE 8 / GS 12 / AA 32
    //
    // 路线定位：
    // - 手工：通用发射药 + 对应弹芯即可直接组装；HE 的弹芯为高能炸药。
    // - Create：通用发射药作为序列装配基础物，安装弹芯后辊压；略微增产。
    //             HE 额外安装 1 高能炸药 + 1 钢锭后辊压，用额外钢材换取增产。
    // - Mekanism：材料利用率基本不变、流程最适合流水线；HE 可省去旧配方的 1 钢锭。
    // - IE：8 批为一组的大批量电弧炉生产，成品阶段约 12.5% 材料效率奖励
    //       （AA 为特例，8 批后额外补半组，等效 25%）。
    // =========================================================

    const PROPELLANT = 'kubejs:primed_small_shell_propellant';
    const MEK_CASING = 'kubejs:primed_small_shell_copper_casing';

    const shellDefs = [
        {
            id: 'ap',
            baseCount: 8,
            createCount: 9,
            ieCount: 72,
            trans: 'kubejs:incomplete_small_shell_ap',
            core: 'superbwarfare:tungsten_rod',
            createExtra: null,
            ieExtra: null,
            ieTime: 180,
            ieEnergy: 65536
        },
        {
            id: 'he',
            baseCount: 8,
            createCount: 10,
            ieCount: 72,
            trans: 'kubejs:incomplete_small_shell_he',
            // HE 的“对应弹芯”就是高能炸药；Mek/手工因此不再额外消耗钢锭。
            core: 'superbwarfare:high_energy_explosives',
            // Create / IE 仍使用钢质弹体结构；以额外钢材换取工业路线增产。
            createExtra: '#superbwarfare:ingots/steel',
            ieExtra: '#superbwarfare:ingots/steel',
            ieTime: 200,
            ieEnergy: 73728
        },
        {
            id: 'gs',
            baseCount: 12,
            createCount: 14,
            ieCount: 108,
            trans: 'kubejs:incomplete_small_shell_gs',
            core: '#superbwarfare:ingots/lead',
            createExtra: null,
            ieExtra: null,
            ieTime: 160,
            ieEnergy: 57344
        },
        {
            id: 'aa',
            baseCount: 32,
            createCount: 36,
            // AA 为特例：8 批 112.5% 是 288，另加半组(32) -> 320，正好 5 满组。
            ieCount: 320,
            trans: 'kubejs:incomplete_small_shell_aa',
            core: 'minecraft:iron_ingot',
            createExtra: null,
            ieExtra: null,
            ieTime: 160,
            ieEnergy: 57344
        }
    ];

    const ingredientJson = value => {
        if (value.startsWith('#')) return { tag: value.substring(1) };
        return { item: value };
    };

    const splitResultStacks = (item, count) => {
        const results = [];
        let left = count;
        while (left > 0) {
            const part = Math.min(64, left);
            results.push({ item: item, count: part });
            left -= part;
        }
        return results;
    };

    // ---------------------------------------------------------
    // A. 工作台：保留 SBW 原有四种有序合成，同时追加“通用发射药”有序合成。
    // 原始 superbwarfare:small_shell_* recipe ID 不删除；AA 原配方产量在数据包层改为 32。
    //
    // 新增快捷有序合成：
    // AP / GS / AA：弹芯在上、发射药在下，两格竖直排列。
    // HE：钢锭 -> 高能炸药 -> 发射药，三格竖直排列。
    // ---------------------------------------------------------
    event.shapeless(PROPELLANT, [
        '2x #forge:ingots/copper',
        'minecraft:gunpowder',
        'superbwarfare:primer'
    ]).id('kubejs:crafting/primed_small_shell_propellant');

    shellDefs.forEach(def => {
        if (def.id === 'he') {
            event.shaped(
                `${def.baseCount}x superbwarfare:small_shell_${def.id}`,
                [
                    'S',
                    'H',
                    'P'
                ],
                {
                    S: '#superbwarfare:ingots/steel',
                    H: 'superbwarfare:high_energy_explosives',
                    P: PROPELLANT
                }
            ).id('kubejs:crafting/small_shell_he_from_propellant');
        } else {
            event.shaped(
                `${def.baseCount}x superbwarfare:small_shell_${def.id}`,
                [
                    'C',
                    'P'
                ],
                {
                    C: def.core,
                    P: PROPELLANT
                }
            ).id(`kubejs:crafting/small_shell_${def.id}_from_propellant`);
        }
    });

    // ---------------------------------------------------------
    // B. Create：
    // 1) 通用发射药可用工作盆搅拌自动生产，材料利用率不变。
    // 2) 新增“工作盆辊压/压实”直制路线：不省料、不增产。
    //    AP / GS / AA = 1 发射药 + 1 对应弹芯 -> 基础产量。
    //    HE = 1 发射药 + 1 高能炸药 + 1 钢锭 -> 基础产量。
    // 3) 原有序列装配增产路线保持不变。
    // ---------------------------------------------------------
    event.recipes.create.mixing(PROPELLANT, [
        '2x #forge:ingots/copper',
        'minecraft:gunpowder',
        'superbwarfare:primer'
    ]).id('kubejs:create/mixing/primed_small_shell_propellant');

    shellDefs.forEach(def => {
        const basinInputs = [PROPELLANT, def.core];
        if (def.id === 'he') basinInputs.push('#superbwarfare:ingots/steel');

        event.recipes.create.compacting(
            `${def.baseCount}x superbwarfare:small_shell_${def.id}`,
            basinInputs
        ).id(`kubejs:create/compacting/small_shell_${def.id}_from_propellant`);
    });

    // 成品序列装配保持上一版不变：
    // AP/GS/AA = 安装 1 对应弹芯 -> 辊压（两步）
    // HE       = 安装 1 高能炸药 -> 安装 1 钢锭 -> 辊压
    // 基础物始终是 kubejs:primed_small_shell_propellant，和第一安装材料不会相同。
    shellDefs.forEach(def => {
        const steps = [
            event.recipes.create.deploying(def.trans, [def.trans, def.core])
        ];
        if (def.createExtra) {
            steps.push(event.recipes.create.deploying(def.trans, [def.trans, def.createExtra]));
        }
        steps.push(event.recipes.create.pressing(def.trans, def.trans));

        event.recipes.create.sequenced_assembly(
            [`${def.createCount}x superbwarfare:small_shell_${def.id}`],
            PROPELLANT,
            steps
        ).transitionalItem(def.trans).loops(1)
         .id(`kubejs:create/sequenced_small_shell_${def.id}_from_propellant`);
    });

    // ---------------------------------------------------------
    // C. Mekanism：等料、方便。
    // Combining 只有两路固体输入，因此发射药分两步：
    // 2 铜锭 + 底火 -> 已装底火铜壳；铜壳 + 火药 -> 通用发射药。
    // 总投入仍严格等于 2 铜锭 + 火药 + 底火。
    // ---------------------------------------------------------
    event.recipes.mekanism.combining(
        MEK_CASING,
        '2x #forge:ingots/copper',
        'superbwarfare:primer'
    ).id('kubejs:mekanism/combining/primed_small_shell_copper_casing');

    event.recipes.mekanism.combining(
        PROPELLANT,
        MEK_CASING,
        'minecraft:gunpowder'
    ).id('kubejs:mekanism/combining/primed_small_shell_propellant');

    // 1 通用发射药 + 1 对应弹芯 -> 基础产量。
    // HE 对应弹芯直接使用高能炸药，因此 Mek 路线相较旧工作台配方节约 1 钢锭。
    shellDefs.forEach(def => {
        event.recipes.mekanism.combining(
            `${def.baseCount}x superbwarfare:small_shell_${def.id}`,
            PROPELLANT,
            def.core
        ).id(`kubejs:mekanism/combining/small_shell_${def.id}_from_propellant`);
    });

    // ---------------------------------------------------------
    // D. IE：大批量生产。
    // 先用电弧炉一次处理 8 套发射药原料：
    // 16 铜锭 + 8 火药 + 8 底火 -> 8 通用发射药（中间件阶段不增产）。
    // 再一次投入 8 通用发射药 + 8 弹芯，输出基础产量的 112.5%；
    // AA 单独再补半组（32 个），最终 320 个 = 5 满组。
    // HE 额外投入 8 钢锭，与传统钢质高爆弹弹体结构保持一致。
    // ---------------------------------------------------------
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: PROPELLANT, count: 8 }],
        // 不再消耗电弧炉核心；铜锭由辅材提升为主材，并保留原有的 16 个用量。
        input: { base_ingredient: { tag: 'forge:ingots/copper' }, count: 16 },
        additives: [
            { base_ingredient: { item: 'minecraft:gunpowder' }, count: 8 },
            { base_ingredient: { item: 'superbwarfare:primer' }, count: 8 },
        ],
        time: 120,
        energy: 49152
    }).id('kubejs:ie/arc_furnace/primed_small_shell_propellant_bulk');

    shellDefs.forEach(def => {
        const additives = [
            { base_ingredient: { tag: 'kubejs:arc_precision_cores' }, count: 1 },
            { base_ingredient: ingredientJson(def.core), count: 8 }
        ];
        if (def.ieExtra) {
            additives.push({ base_ingredient: ingredientJson(def.ieExtra), count: 8 });
        }

        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: splitResultStacks(`superbwarfare:small_shell_${def.id}`, def.ieCount),
            input: {
                base_ingredient: { item: PROPELLANT },
                count: 8
            },
            additives: additives,
            time: def.ieTime,
            energy: def.ieEnergy
        }).id(`kubejs:ie/arc_furnace/small_shell_${def.id}_from_propellant_bulk`);
    });

    // =========================================================
    // 2. Dragonrise 固定手操炮台：载具工作台配方
    // 这些单位没有装甲底盘，因此不再使用整车级装甲/线材成本。
    // =========================================================
    const fixedTurrets = [
        {
            id: 'mk19', entity: 'dragonrise_reforge:mk19',
            inputs: [
                '24 #forge:plates/steel',
                '8 #forge:plates/iron',
                '8 create:sturdy_sheet',
                '8 immersiveengineering:plate_duroplast',
                'superbwarfare:rare_material_pack',
                'superbwarfare:cannon_core'
            ]
        },
        {
            id: 'zu23', entity: 'dragonrise_reforge:zu23',
            inputs: [
                '40 #forge:plates/steel',
                '16 #forge:plates/iron',
                '12 create:sturdy_sheet',
                '8 superbwarfare:cemented_carbide_ingot',
                'superbwarfare:rare_material_pack',
                'superbwarfare:cannon_core'
            ]
        },
        {
            id: 'hj8', entity: 'dragonrise_reforge:hj8',
            inputs: [
                '24 #forge:plates/steel',
                '8 #forge:plates/iron',
                '8 #forge:plates/aluminum',
                '8 create:sturdy_sheet',
                'superbwarfare:rare_material_pack',
                'superbwarfare:medium_armament_module',
                'kubejs:fire_control_core'
            ]
        },
        {
            id: '9m133', entity: 'dragonrise_reforge:9m133',
            inputs: [
                '28 #forge:plates/steel',
                '8 #forge:plates/iron',
                '8 #forge:plates/aluminum',
                '8 create:sturdy_sheet',
                '2 superbwarfare:rare_material_pack',
                'superbwarfare:medium_armament_module',
                'kubejs:fire_control_core'
            ]
        },
        {
            id: 'qjz89', entity: 'dragonrise_reforge:qjz89',
            inputs: [
                '20 #forge:plates/steel',
                '8 #forge:plates/iron',
                '6 create:sturdy_sheet',
                'superbwarfare:rare_material_pack',
                'superbwarfare:m_2_hb'
            ]
        },
        {
            id: 'dshk', entity: 'dragonrise_reforge:dshk',
            inputs: [
                '16 #forge:plates/steel',
                '8 #forge:plates/iron',
                '4 create:sturdy_sheet',
                'superbwarfare:common_material_pack',
                'superbwarfare:m_2_hb'
            ]
        },
        {
            id: 'm2', entity: 'dragonrise_reforge:m2',
            inputs: [
                '16 #forge:plates/steel',
                '8 #forge:plates/iron',
                '4 create:sturdy_sheet',
                'superbwarfare:common_material_pack',
                'superbwarfare:m_2_hb'
            ]
        },
        {
            id: 'shield', entity: 'dragonrise_reforge:shield',
            inputs: [
                '24 #forge:plates/steel',
                '8 #forge:plates/iron',
                '8 create:sturdy_sheet',
                '8 create_tank_defenses:ceramic_plate',
                'superbwarfare:common_material_pack'
            ]
        }
    ];

    fixedTurrets.forEach(def => {
        // Dragonrise 数据包里部分炮台已有旧配方；统一移除后由本脚本提供一套确定配方。
        event.remove({ id: `dragonrise_reforge:${def.id}` });
        event.custom({
            type: 'superbwarfare:vehicle_assembling',
            category: 'defense',
            inputs: def.inputs,
            result: { entity: def.entity }
        }).id(`kubejs:vehicle_assembling/${def.id}`);
    });
});
