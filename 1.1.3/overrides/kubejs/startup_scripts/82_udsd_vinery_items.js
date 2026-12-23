// priority: 82
// 文件名: startup_scripts/82_udsd_vinery_items.js
// 功能: 注册 [Let's Do] Vinery 联动道具——九种「真菌发酵汁」。
//
// ===========================================================================
// 为什么是九种（机制原因，不要减成 3 种）
// ===========================================================================
// Vinery 陈酿桶（FermentationBarrelBlockEntity）的配方匹配是 FermentationBarrelRecipe
// .matches() 里的 getJuiceType().equals(recipe.juiceType)，而 JuiceUtil.getJuiceType()
// 对一个物品只返回【一个】类型（按 red -> white -> apple 顺序取首个命中标签后 return）。
// 已用 javap 反汇编 canCraft() 核对，判定链为：
//     fluidLevel >= recipe.getJuiceAmount()
//     && barrel.juiceType.equals(recipe.juiceType)          <- 严格相等、单值
//     && (!wineBottleRequired || WINE_BOTTLE_SLOT 内是 vinery:wine_bottle)
// 因此一个真菌汁物品在机制上只能替代一种汁类型。要做到"真菌可以倍增所有类型的
// 原料果汁"，就必须每个汁类型各注册一种：8 种葡萄汁档 + 苹果 = 9 种。
//
// 覆盖对照（juice.type -> 原生酒，共 26 个发酵配方）：
//     red_general    -> red_wine / noir_wine / strad_wine / cherry_wine /
//                       cristel_wine / bottle_mojang_noir            （6）
//     red_savanna    -> jo_special_mixture / lilitu_wine            （2）
//     red_taiga      -> bolvar_wine / chorus_wine                   （2）
//     red_jungle     -> chenet_wine / magnetic_wine / stal_wine     （3）
//     white_general  -> glowing_wine / jellie_wine / mellohi_wine /
//                       solaris_wine                                （4）
//     white_savanna  -> creepers_crush / kelp_cider                 （2）
//     white_taiga    -> aegis_wine / eiswein                        （2）
//     white_jungle   -> clark_wine / villagers_fright               （2）
//     apple          -> apple_cider / apple_wine / mead             （3）
//
// ===========================================================================
// 定位
// ===========================================================================
// 工业原料，不可食用。刻意不调用 .food()，避免落入 dailyjob.js 的 isEdible()
// 分支（类别 7 生存资源）。「生产商概不负责」只作为笑点，不接入任何 spore 事件。
//
// 注意: 新增物品属于注册表内容，修改后必须完整重启客户端/服务器，/reload 不足以生效。
//       命名沿用本包既有做法（displayName + 代码内 tooltip），不写 lang 文件。
//       物品 id 必须与 server_scripts/recipes/udsd_vinery_recipes.js 的 juiceType/suffix
//       一一对应，改一边必须同步另一边。

const UDSD_VINERY_TOOLTIP = [
    '§7饮用该制品造成的区域感染爆发',
    '§7生产商概不负责',
    '§8反正你们也不知道生产商是谁',
    '§8——工业原料，请勿直接饮用'
];

const UDSD_VINERY_FUNGAL_ITEMS = [
    // ---- 红葡萄系 ----
    { id: 'fungal_ferment_juice_red',          name: '红葡萄真菌发酵汁',     texture: 'vinery:item/red_grapejuice' },
    { id: 'fungal_ferment_juice_red_savanna',  name: '草原红葡萄真菌发酵汁', texture: 'vinery:item/red_savanna_grapejuice' },
    { id: 'fungal_ferment_juice_red_taiga',    name: '针叶红葡萄真菌发酵汁', texture: 'vinery:item/red_taiga_grapejuice' },
    { id: 'fungal_ferment_juice_red_jungle',   name: '丛林红葡萄真菌发酵汁', texture: 'vinery:item/red_jungle_grapejuice' },
    // ---- 白葡萄系 ----
    { id: 'fungal_ferment_juice_white',        name: '白葡萄真菌发酵汁',     texture: 'vinery:item/white_grapejuice' },
    { id: 'fungal_ferment_juice_white_savanna',name: '草原白葡萄真菌发酵汁', texture: 'vinery:item/white_savanna_grapejuice' },
    { id: 'fungal_ferment_juice_white_taiga',  name: '针叶白葡萄真菌发酵汁', texture: 'vinery:item/white_taiga_grapejuice' },
    { id: 'fungal_ferment_juice_white_jungle', name: '丛林白葡萄真菌发酵汁', texture: 'vinery:item/white_jungle_grapejuice' },
    // ---- 苹果 ----
    { id: 'fungal_ferment_juice_apple',        name: '苹果真菌发酵汁',       texture: 'vinery:item/apple_juice' }
];

StartupEvents.registry('item', event => {
    UDSD_VINERY_FUNGAL_ITEMS.forEach(entry => {
        const builder = event.create(entry.id)
            .displayName(entry.name)
            .texture(entry.texture)
            // 不可食用：不调用 .food()。
            .maxStackSize(64);

        UDSD_VINERY_TOOLTIP.forEach(line => builder.tooltip(line));
    });
});
