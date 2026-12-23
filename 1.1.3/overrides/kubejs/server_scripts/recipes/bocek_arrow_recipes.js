// BOCEK 专用箭矢的手工、IE、Mekanism 与 Create 工业配方。

ServerEvents.recipes(event => {
    const PLASTIC_PLATE = '#forge:plates/plastic';
    const ALUMINUM_ROD = '#forge:rods/aluminum';
    const HDPE_STICK = 'mekanism:hdpe_stick';
    const HOP_GRAPHITE = 'immersiveengineering:ingot_hop_graphite';
    const DUROPLAST_PLATE = 'immersiveengineering:plate_duroplast';

    const arrows = [
        {
            id: 'modern_arrow',
            head: '#forge:ingots/steel',
            rod: ALUMINUM_ROD,
            batch: 4,
            mekBatch: 2,
            noArcCore: true
        },
        {
            id: 'carbon_reinforced_arrow',
            head: HOP_GRAPHITE,
            rod: ALUMINUM_ROD,
            batch: 2,
            mekBatch: 1,
            noArcCore: true
        },
        {
            id: 'depleted_uranium_arrow',
            head: 'mekanism:reprocessed_fissile_fragment',
            rod: ALUMINUM_ROD,
            batch: 12,
            mekBatch: 6,
            noArcCore: true
        },
        {
            id: 'tungsten_boosted_arrow',
            head: 'superbwarfare:cemented_carbide_ingot',
            rod: 'superbwarfare:tungsten_rod',
            auxiliary: 'superbwarfare:grain',
            batch: 4,
            fixedRod: true,
            noMekanism: true,
            noArcCore: true
        },
        {
            id: 'lead_heavy_boosted_arrow',
            head: '#forge:ingots/lead',
            rod: '#forge:rods/steel',
            auxiliary: 'superbwarfare:grain',
            batch: 4,
            fixedRod: true,
            noMekanism: true,
            noArcCore: true
        },
        {
            id: 'lightweight_titanium_reinforced_arrow',
            head: 'create_tank_defenses:alpha_titanium_sheet',
            rod: ALUMINUM_ROD,
            batch: 2,
            mekBatch: 1,
            noArcCore: true
        },
        {
            id: 'charged_crystal_arrow',
            head: 'ae2:charged_certus_quartz_crystal',
            rod: ALUMINUM_ROD,
            batch: 4,
            mekBatch: 2,
            noArcCore: true
        },
        {
            id: 'charged_redstone_crystal_arrow',
            head: 'appflux:charged_redstone',
            rod: ALUMINUM_ROD,
            batch: 4,
            mekBatch: 2,
            noArcCore: true
        },
        {
            id: 'annihilation_arrow',
            head: 'mekanism:pellet_antimatter',
            rod: 'mekanism:pellet_plutonium',
            batch: 12,
            mekBatch: 6,
            fixedRod: true,
            mekanismRod: 'mekanism:pellet_plutonium',
            noArcCore: true
        },
        {
            id: 'high_explosive_arrow',
            head: 'superbwarfare:large_shell_he',
            rod: '#forge:rods/steel',
            batch: 2,
            fixedRod: true,
            noMekanism: true,
            noArcCore: true
        },
        {
            id: 'deep_freeze_arrow',
            head: 'spore:ice_canister',
            rod: ALUMINUM_ROD,
            batch: 4,
            mekBatch: 2,
            noArcCore: true
        },
        {
            id: 'corrosive_arrow',
            head: 'spore:corrosive_sack',
            rod: ALUMINUM_ROD,
            batch: 4,
            mekBatch: 2,
            noArcCore: true
        },
        {
            id: 'shock_arrow',
            head: 'alexscaves:tesla_bulb',
            rod: ALUMINUM_ROD,
            batch: 2,
            mekBatch: 1,
            noArcCore: true
        },
        {
            id: 'trauma_arrow',
            head: 'immersiveengineering:sawblade',
            rod: ALUMINUM_ROD,
            batch: 2,
            mekBatch: 1,
            noArcCore: true
        },
        {
            id: 'smoke_arrow',
            head: 'superbwarfare:m18_smoke_grenade',
            rod: ALUMINUM_ROD,
            batch: 2,
            mekBatch: 1,
            noArcCore: true
        },
        {
            id: 'mine_arrow',
            head: 'superbwarfare:tm_62',
            rod: ALUMINUM_ROD,
            batch: 1,
            mekBatch: 1,
            // 地上部署的 TM-62 可以回收。电弧炉每产出一支也消耗一枚地雷。
            arcHeadCount: 2,
            noArcCore: true
        },
        {
            id: 'jungle_beast_beacon_arrow',
            head: 'alexscaves:serene_salad',
            auxiliary: 'alexscaves:dinosaur_chop',
            rod: ALUMINUM_ROD,
            batch: 1,
            mekBatch: 1,
            noArcCore: true
        },
        {
            id: 'deep_sea_guard_beacon_arrow',
            head: 'alexscaves:pearl',
            rod: ALUMINUM_ROD,
            batch: 1,
            mekBatch: 1,
            noArcCore: true
        }
    ];

    function output(count, id) {
        return count === 1 ? `kubejs:${id}` : `${count}x kubejs:${id}`;
    }

    function ingredientJson(ingredient) {
        return ingredient.charAt(0) === '#'
            ? { tag: ingredient.substring(1) }
            : { item: ingredient };
    }

    function arcIngredient(ingredient, count) {
        return {
            base_ingredient: ingredientJson(ingredient),
            count: count
        };
    }

    arrows.forEach(arrow => {
        // 基础有序合成：头材 / 塑料板-杆材-塑料板 / 塑料板-辅材-塑料板。
        const pattern = arrow.auxiliary ? [' H ', 'PRP', 'PAP'] : [' H ', 'PRP', 'P P'];
        const key = {
            H: arrow.head,
            R: arrow.rod,
            P: PLASTIC_PLATE
        };
        if (arrow.auxiliary) key.A = arrow.auxiliary;

        event.shaped(output(arrow.batch, arrow.id), pattern, key)
            .id(`kubejs:bocek_arrows/crafting/${arrow.id}_primary_rod`);

        // 未固定杆材的箭保留与原现代/碳素箭相同的 HDPE 棒平行配方。
        if (!arrow.fixedRod) {
            event.shaped(output(arrow.batch, arrow.id), pattern, Object.assign({}, key, { R: HDPE_STICK }))
                .id(`kubejs:bocek_arrows/crafting/${arrow.id}_hdpe_stick`);
        }

        // IE 电弧炉批量路线：通常用一个头材、两根对应杆材和八块热固塑料，产出两份基础批量。
        const additives = [];
        if (!arrow.noArcCore) additives.push(arcIngredient('#kubejs:arc_precision_cores', 1));
        additives.push(
            arcIngredient(arrow.rod, 2),
            arcIngredient(DUROPLAST_PLATE, 8)
        );
        if (arrow.auxiliary) additives.push(arcIngredient(arrow.auxiliary, 1));

        event.custom({
            type: 'immersiveengineering:arc_furnace',
            results: [{ item: `kubejs:${arrow.id}`, count: arrow.batch * 2 }],
            input: arcIngredient(arrow.head, arrow.arcHeadCount || 1),
            additives: additives,
            time: 200,
            energy: 102400
        }).id(`kubejs:bocek_arrows/arc_furnace/${arrow.id}`);

        // Mekanism 融合机路线：常规箭使用 HDPE；湮灭箭严格使用钚弹丸作为杆材。
        if (!arrow.noMekanism) {
            event.recipes.mekanism.combining(
                output(arrow.mekBatch, arrow.id),
                arrow.head,
                arrow.mekanismRod || HDPE_STICK
            ).id(`kubejs:bocek_arrows/mekanism/combining/${arrow.id}`);
        }

        // Create 序列装配：固定杆材箭以指定杆材为基底，其余箭沿用 HDPE 棒基底。
        const transitional = `kubejs:incomplete_${arrow.id}`;
        const sequenceBase = arrow.fixedRod ? arrow.rod : HDPE_STICK;
        const steps = [
            event.recipes.create.deploying(transitional, [transitional, arrow.head])
        ];
        if (arrow.auxiliary) {
            steps.push(event.recipes.create.deploying(transitional, [transitional, arrow.auxiliary]));
        }
        steps.push(
            event.recipes.create.deploying(transitional, [transitional, PLASTIC_PLATE]),
            event.recipes.create.deploying(transitional, [transitional, PLASTIC_PLATE])
        );

        event.recipes.create.sequenced_assembly(
            output(arrow.batch, arrow.id),
            sequenceBase,
            steps
        )
            .transitionalItem(transitional)
            .loops(1)
            .id(`kubejs:bocek_arrows/create/sequenced_assembly/${arrow.id}`);
    });
});
