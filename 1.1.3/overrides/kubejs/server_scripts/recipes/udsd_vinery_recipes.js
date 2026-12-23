// 文件名: server_scripts/recipes/udsd_vinery_recipes.js
// 功能: 九种「真菌发酵汁」的获取与工业制汁——全部走工作台无序合成。
//
// ===========================================================================
// 〇、核心结论：原生压榨从来不凭空产生瓶子
// ===========================================================================
// 反汇编 GrapevinePotBlock 得到两条关键逻辑：
//
// (1) 存量与阶段（use 方法）
//       if (STAGE > 3 || STORAGE >= 6) && 手持葡萄 -> PASS（不再吃葡萄）
//       否则消耗 1 葡萄，STORAGE += 1
//       lookupswitch(STORAGE): 3 / 6 / 9 且 STAGE < 3 -> STAGE += 1
//     即每 3 个同种葡萄推进 1 个阶段，阶段决定能取几瓶汁。
//
// (2) 取汁必须自带容器（canTakeWine 方法）
//       lookupswitch(STORAGE): 3 / 6 / 9 -> true
//       && STAGE == 6
//       && 手持物品 is vinery:wine_bottle      <- 关键
//     即取汁时玩家【手持葡萄酒瓶】，瓶子被消耗、换成等量的葡萄汁瓶。
//
// 结论：原生是「3 葡萄 + 1 瓶 -> 1 汁瓶」，瓶子 1 进 1 出，从不净增。
// 之前几版我让 Create 压床 / 工作盆 / MEK / IE 直接产出果汁瓶，等于凭空造瓶，
// 全部作废。现在只保留工作台合成两条（制汁有序、倍增无序），且每一步都自带容器。
//
// ===========================================================================
// 一、两条配方
// ===========================================================================
// 制汁（有序）：8 同种葡萄 + 1 葡萄酒瓶 -> 1 对应葡萄汁
//           pattern 为 3×3 满格：8 葡萄围一圈、葡萄酒瓶居中，正好 9 格填满，
//           因此每个符号天然代表 1 个物品，不需要额外数量写法。
//               GGG
//               GBG
//               GGG
//           苹果同理：8 苹果 + 1 葡萄酒瓶 -> 1 苹果汁。
//           瓶子 1 进 1 出。刻意做成"亏大量葡萄"：原生压榨盆 3 葡萄可出 1 瓶，
//           这里要 8 个，作为不建压榨线、纯手工跳步的代价。
//
// 倍增（无序）：1 对应汁 + 3 葡萄酒瓶 + 5 菌质 -> 4 对应真菌发酵汁
//           槽位 3 格（汁 1 格 + 酒瓶 1 堆 + 菌质 1 堆），放得进 3×3。
//           瓶子 4 进（1 果汁瓶 + 3 酒瓶）4 出，净增 0；果汁 1 -> 4 只做倍增。
//
// 注：葡萄"混放"在原版压榨盆里是允许的（成品品种取决于第 1 个葡萄），但按需求
//     这里视为【同类葡萄才能合成】，因此每种葡萄各自一条配方，不提供混放配方。
//
// ===========================================================================
// 二、为什么是九种真菌汁
// ===========================================================================
// Vinery 陈酿桶的配方匹配是 FermentationBarrelRecipe.matches() 里的
// getJuiceType().equals(recipe.juiceType)——严格相等、单值；而 JuiceUtil.getJuiceType()
// 对一个物品只返回一个类型。因此一个物品只能替代一种汁，必须 8 种葡萄汁档 + 苹果
// 各注册一种，共 9 种，覆盖全部 26 个原生发酵配方。
//
// ===========================================================================
// 三、菌质材料
// ===========================================================================
// 统一使用 Spore 原生标签 #spore:inf_parts（利爪残片 / 甲质残片 / 突变纤维 /
// 神经 / 脊柱碎片 / 肌腱 / 变异脾脏）。
// 注意：刻意不用 #spore:amalgamated_biomass——那是灾厄的最终材料。
//
// ===========================================================================
// 四、维护提示
// ===========================================================================
//     UDSD_JUICE_TYPES 的 grape/juice/fungal/suffix 必须与
//     startup_scripts/82_udsd_vinery_items.js 的九个物品一一对应。

// 菌质材料标签。
const UDSD_FUNGAL_MATERIAL = '#spore:inf_parts';

// 倍增规格：1 汁 + 3 瓶 + 5 菌质 -> 4 真菌汁（瓶子 4 进 4 出）。
const UDSD_FUNGAL_BATCH = {
    bottles: 3,   // 投入的葡萄酒瓶数
    spore: 5,     // 投入的菌质数
    output: 4     // 产出的真菌发酵汁瓶数
};

// 制汁规格：8 同种原料（葡萄/苹果）+ 1 葡萄酒瓶 -> 1 对应汁（瓶子 1 进 1 出）。
// 做成"亏大量葡萄"是有意为之：原生压榨盆 3 葡萄 = 1 瓶，这里要 8 个。
const UDSD_JUICE_BATCH = {
    fruit: 8,     // 投入的葡萄 / 苹果数
    bottles: 1,   // 投入的葡萄酒瓶数
    output: 1     // 产出的对应汁瓶数
};

// ===========================================================================
// 九种汁：原料 -> 汁 -> 真菌汁
//   fruit  : 制汁用的原料（8 种葡萄按产地分开；苹果用原版苹果）
//   juice  : 制汁产物，同时也是 Vinery 原生发酵的输入
//   fungal : 对应的真菌发酵汁物品 id
//   suffix : 配方 id 片段
// ===========================================================================
const UDSD_JUICE_TYPES = [
    { fruit: 'vinery:red_grape',            juice: 'vinery:red_grapejuice',           fungal: 'kubejs:fungal_ferment_juice_red',           suffix: 'red' },
    { fruit: 'vinery:savanna_grapes_red',   juice: 'vinery:red_savanna_grapejuice',   fungal: 'kubejs:fungal_ferment_juice_red_savanna',   suffix: 'red_savanna' },
    { fruit: 'vinery:taiga_grapes_red',     juice: 'vinery:red_taiga_grapejuice',     fungal: 'kubejs:fungal_ferment_juice_red_taiga',     suffix: 'red_taiga' },
    { fruit: 'vinery:jungle_grapes_red',    juice: 'vinery:red_jungle_grapejuice',    fungal: 'kubejs:fungal_ferment_juice_red_jungle',    suffix: 'red_jungle' },
    { fruit: 'vinery:white_grape',          juice: 'vinery:white_grapejuice',         fungal: 'kubejs:fungal_ferment_juice_white',         suffix: 'white' },
    { fruit: 'vinery:savanna_grapes_white', juice: 'vinery:white_savanna_grapejuice', fungal: 'kubejs:fungal_ferment_juice_white_savanna', suffix: 'white_savanna' },
    { fruit: 'vinery:taiga_grapes_white',   juice: 'vinery:white_taiga_grapejuice',   fungal: 'kubejs:fungal_ferment_juice_white_taiga',   suffix: 'white_taiga' },
    { fruit: 'vinery:jungle_grapes_white',  juice: 'vinery:white_jungle_grapejuice',  fungal: 'kubejs:fungal_ferment_juice_white_jungle',  suffix: 'white_jungle' },
    { fruit: 'minecraft:apple',             juice: 'vinery:apple_juice',              fungal: 'kubejs:fungal_ferment_juice_apple',         suffix: 'apple' }
];

// ---------------------------------------------------------------------------
// 标签：每种真菌汁只登记【自己的】那一个汁标签。
// JuiceUtil.getJuiceType() 按 red -> white -> apple 顺序取首个命中标签就 return，
// 一个物品若挂多个标签，实际类型会取决于遍历顺序而不可控。
// ---------------------------------------------------------------------------
ServerEvents.tags('item', event => {
    event.add('vinery:red_grapejuice',           'kubejs:fungal_ferment_juice_red');
    event.add('vinery:red_savanna_grapejuice',   'kubejs:fungal_ferment_juice_red_savanna');
    event.add('vinery:red_taiga_grapejuice',     'kubejs:fungal_ferment_juice_red_taiga');
    event.add('vinery:red_jungle_grapejuice',    'kubejs:fungal_ferment_juice_red_jungle');
    event.add('vinery:white_grapejuice',         'kubejs:fungal_ferment_juice_white');
    event.add('vinery:white_savanna_grapejuice', 'kubejs:fungal_ferment_juice_white_savanna');
    event.add('vinery:white_taiga_grapejuice',   'kubejs:fungal_ferment_juice_white_taiga');
    event.add('vinery:white_jungle_grapejuice',  'kubejs:fungal_ferment_juice_white_jungle');
    // 苹果汁在 Vinery 里没有对应标签（只有 vinery:apple_juice 物品），故不登记。
});

ServerEvents.recipes(event => {

    // =======================================================================
    // 一、制汁（有序合成）：8 同种原料 + 1 葡萄酒瓶 -> 1 对应汁
    //     pattern 3×3 满格：8 原料围一圈、葡萄酒瓶居中。
    //         GGG
    //         GBG        G = 原料（同种），B = 葡萄酒瓶
    //         GGG
    //     瓶子 1 进 1 出。8 个原料是"不建压榨线"的代价（原生 3 个即可）。
    // =======================================================================
    UDSD_JUICE_TYPES.forEach(entry => {
        event.shaped(`${UDSD_JUICE_BATCH.output}x ${entry.juice}`, [
            'GGG',
            'GBG',
            'GGG'
        ], {
            G: entry.fruit,
            B: 'vinery:wine_bottle'
        }).id(`kubejs:vinery/juice_manual/${entry.suffix}`);
    });

    // =======================================================================
    // 二、倍增（工作台无序）：1 对应汁 + 3 葡萄酒瓶 + 5 菌质 -> 4 真菌发酵汁
    //     槽位占用：3 个堆叠（1 汁 + 1 堆 3 酒瓶 + 1 堆 5 菌质），放得进 3×3。
    //     堆叠内数量不占格，所以"5 菌质"只算 1 格。
    //     瓶子：1（果汁瓶）+ 3（酒瓶）= 4 进，4 出，净增 0。
    //     果汁：1 -> 4，真菌只做倍增，不无中生有。
    // =======================================================================
    UDSD_JUICE_TYPES.forEach(entry => {
        event.shapeless(`${UDSD_FUNGAL_BATCH.output}x ${entry.fungal}`, [
            entry.juice,
            `${UDSD_FUNGAL_BATCH.bottles}x vinery:wine_bottle`,
            `${UDSD_FUNGAL_BATCH.spore}x ${UDSD_FUNGAL_MATERIAL}`
        ]).id(`kubejs:vinery/fungal_manual/${entry.suffix}`);
    });
});
