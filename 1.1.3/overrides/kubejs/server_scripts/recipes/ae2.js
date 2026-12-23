// =============================================================================
// AE2 / 应用通量（AppliedFlux）配方
// -----------------------------------------------------------------------------
// 简写约定：
//   AE2  = 应用能源2（appliedenergistics2）
//   AFX  = 应用通量（AppliedFlux）
//   IE   = 沉浸工程（ImmersiveEngineering）
//   MEK  = 通用机械（Mekanism）
// 译名说明：fluix 在 AE2 中有水晶、粉末、水晶块、线缆等多种物品，
//   为避免简写歧义，一律写全名：fluix 水晶 / fluix 粉 / fluix 块 / fluix 线缆；
//   ae2:sky_stone_block 陨石 / ae2:sky_dust 陨石粉。
// 最后修改：2026-10-03 13:32（deepseek-flash）
// =============================================================================

// AE2 相关配方
ServerEvents.recipes(event => {
    // AE2 压印器：红石晶体
    // 上槽：AE2 陨石粉 / 中槽：红石块 / 下槽：fluix 粉 -> AFX 红石晶体
    // mode: press 表示无需压印模板，三个输入槽按位置匹配
    event.custom({
        type: 'ae2:inscriber',
        mode: 'press',
        ingredients: {
            top: Item.of('ae2:sky_dust').toJson(),
            middle: Item.of('minecraft:redstone_block').toJson(),
            bottom: Item.of('ae2:fluix_dust').toJson()
        },
        result: Item.of('appflux:redstone_crystal').toJson()
    }).id('ae2:inscriber/redstone_crystal')

    // IE 电弧炉：充能红石水晶批量生产
    // 主料槽 1 个 fluix 块；辅料槽 4 个红石块 + 4 个陨石材料（陨石或陨石粉皆可）
    // 输出 4 个充能红石水晶，与原版 AE2 充能器（红石晶体 -> 充能红石）1:1 对齐：
    //   4 红石块 = 36 红石 -> 4 充能红石水晶，即 1 红石块 -> 1 充能红石水晶
    // 注：产物刻意不用红石晶体而直接产充能红石水晶，用于简化合成流程；
    //     "电弧炉" 为 IE 机器的官方中文译名，此处产线命名亦是对它的呼应。
    //
    // 主料/辅料分工说明：主料槽放数量为 1 的 fluix 块，
    // 因为它单次消耗正好是 1 个；需要按数量消耗的红石块与陨石材料放在辅料槽，
    // 辅料槽的 count 由 ArcFurnaceRecipe.getConsumedAdditives 逐项按量扣除。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'appflux:charged_redstone', count: 4 }
        ],
        input: { item: 'ae2:fluix_block', count: 1 },
        additives: [
            { base_ingredient: { item: 'minecraft:redstone_block' }, count: 4 },
            // 陨石与陨石粉等价，见下方 kubejs:ae2_sky_stone_materials 标签
            { base_ingredient: { tag: 'kubejs:ae2_sky_stone_materials' }, count: 4 }
        ],
        time: 200,
        energy: 51200
    }).id('kubejs:ie/arc_furnace/fluix_block_charged_redstone_bulk')

    // IE 电弧炉：fluix 水晶（由 military_and_industry.js 迁移至此）
    // 主料槽 1 个赛特斯石英水晶；辅料槽 1 个红石粉 + 1 个下界石英 -> 4 个 fluix 水晶。
    // 原配方第三个辅料槽的冰块（用于替代 1000 mB 液态水）已按要求删除，
    // 现在只靠红石粉与下界石英完成转化，耗时与能耗沿用原值。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [
            { item: 'ae2:fluix_crystal', count: 4 }
        ],
        input: { item: 'ae2:certus_quartz_crystal' }, // 主输入槽：赛特斯石英
        additives: [
            { base_ingredient: { item: 'minecraft:redstone' }, count: 1 }, // 辅料 1：红石粉
            { base_ingredient: { item: 'minecraft:quartz' }, count: 1 }    // 辅料 2：下界石英
        ],
        time: 200,      // 耗时 10 秒
        energy: 64000   // 维持原设定的总能耗
    }).id('kubejs:ie/arc_furnace/fluix_crystal_efficient_fixed')

    // =========================================================================
    // 电路切片机（AE2 扩展 ExtendedAE 的 expatternprovider:circuit_cutter）
    // 1 充能红石水晶 + 100 mB 水 -> 1 能量电路板
    // 与 ExtendedAE 自带的切片配方同构：item_input/fluid_input 都用 ingredient 包裹。
    // =========================================================================
    event.custom({
        type: 'expatternprovider:circuit_cutter',
        item_input: {
            amount: 1,
            ingredient: { item: 'appflux:charged_redstone' }
        },
        fluid_input: {
            amount: 100,
            ingredient: { fluid: 'minecraft:water' }
        },
        output: { item: 'appflux:printed_energy_processor' }
    }).id('kubejs:expatternprovider/circuit_cutter/printed_energy_processor')

    // =========================================================================
    // MEK 冶金灌注机：320 mB 灌注红石 + 1 fluix 粉 -> 1 红石晶体
    // 注意：灌注机的主料槽是"被灌注的基底物品"，因此把 fluix 粉放在主料槽，
    // 红石以灌注液（mekanism:redstone 灌注类型）形式参与，不存在主料数量限制问题。
    // =========================================================================
    event.custom({
        type: 'mekanism:metallurgic_infusing',
        itemInput: { ingredient: { item: 'ae2:fluix_dust' } },
        chemicalInput: { amount: 320, infuse_type: 'mekanism:redstone' },
        output: { item: 'appflux:redstone_crystal' }
    }).id('kubejs:mekanism/infusing/redstone_crystal_from_fluix_dust')

    // =========================================================================
    // Create 混合搅拌：1 红石块 + 1 陨石粉 + 1 fluix 粉 + 250 mB 水 -> 1 红石晶体
    // 与压印器配方共用同一套原料（红石 / 陨石粉 / fluix 粉），
    // 但把三种固体加水的湿法路线收敛为一次搅拌，省去压印器与水的往返。
    // =========================================================================
    event.recipes.create.mixing(
        Item.of('appflux:redstone_crystal'),
        [
            'minecraft:redstone_block',
            'ae2:sky_dust',
            'ae2:fluix_dust',
            Fluid.of('minecraft:water', 250)
        ]
    ).id('kubejs:create/mixing/redstone_crystal_from_redstone_block')

    // =========================================================================
    // 原版熔炼：1 充能红石水晶 -> 1 红石晶体（放掉充能，作为回收/降级回路）
    // =========================================================================
    event.smelting('appflux:redstone_crystal', 'appflux:charged_redstone')
        .xp(0.1).cookingTime(200)
        .id('kubejs:smelting/redstone_crystal_from_charged_redstone')
})

// 陨石材料标签：电弧炉辅料槽中，陨石与陨石粉完全等价
ServerEvents.tags('item', event => {
    event.add('kubejs:ae2_sky_stone_materials', [
        'ae2:sky_stone_block',
        'ae2:sky_dust'
    ]);
})
