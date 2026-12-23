// 炮塔掉落回收终端：整合包侧配方。
// 模组 JAR 不再内置三个终端的默认配方，所有取得路线统一在这里维护。

ServerEvents.recipes(event => {
    const SAMPLE_TERMINAL = 'ud_drop_collector:collector';
    const BIOMASS_TERMINAL = 'ud_drop_collector:biomass_collector';
    const XP_TERMINAL = 'ud_drop_collector:data_collector';

    // 防止旧 JAR 或外部数据包残留同输出配方。
    event.remove({ output: SAMPLE_TERMINAL });
    event.remove({ output: BIOMASS_TERMINAL });
    event.remove({ output: XP_TERMINAL });

    // 样本回收终端：钢制机壳路线 / 任意钢块路线。
    event.shaped(SAMPLE_TERMINAL, [
        'SSS',
        'STS',
        'SSS'
    ], {
        S: 'mekanism:steel_casing',
        T: 'kubejs:endgame_token'
    }).id('kubejs:ud_drop_collector/sample_terminal_mek_casing');

    event.shaped(SAMPLE_TERMINAL, [
        'BBB',
        'BTB',
        'BBB'
    ], {
        B: '#forge:storage_blocks/steel',
        T: 'kubejs:endgame_token'
    }).id('kubejs:ud_drop_collector/sample_terminal_steel_blocks');

    // 样本回收终端的终局动力合成路线：外圈 16 个钢质机壳，内圈 8 个终极感应供应器，中心手术台。
    event.recipes.create.mechanical_crafting(SAMPLE_TERMINAL, [
        'CCCCC',
        'CUUUC',
        'CUSUC',
        'CUUUC',
        'CCCCC'
    ], {
        C: 'mekanism:steel_casing',
        U: 'mekanism:ultimate_induction_provider',
        S: 'spore:surgery_table'
    }).id('kubejs:ud_drop_collector/sample_terminal_mechanical_crafting');

    // 经验回收终端：钢制机壳路线 / 任意钢块路线。
    event.shaped(XP_TERMINAL, [
        'SSS',
        'SRS',
        'SSS'
    ], {
        S: 'mekanism:steel_casing',
        R: 'create_enchantment_industry:experience_rotor'
    }).id('kubejs:ud_drop_collector/xp_terminal_mek_casing');

    event.shaped(XP_TERMINAL, [
        'BBB',
        'BRB',
        'BBB'
    ], {
        B: '#forge:storage_blocks/steel',
        R: 'create_enchantment_industry:experience_rotor'
    }).id('kubejs:ud_drop_collector/xp_terminal_steel_blocks');

    // 生物质回收终端：机械动力 5x5 动力合成。
    // 外圈 16 个工业铁块；内部中心为 1 个变异心脏，其余 8 格每格可用 Create 搅拌器或任意钢板。
    const biomassAgitator = Ingredient.of(['create:whisk', '#forge:plates/steel']);
    event.recipes.create.mechanical_crafting(BIOMASS_TERMINAL, [
        'IIIII',
        'IWWWI',
        'IWHWI',
        'IWWWI',
        'IIIII'
    ], {
        I: 'create:industrial_iron_block',
        W: biomassAgitator,
        H: 'spore:mutated_heart'
    }).id('kubejs:ud_drop_collector/biomass_terminal_mechanical_crafting');

    // 沉浸工程电弧炉：1 个电弧装配核心 + 1 变异心脏
    // + 8 个 Create 搅拌器/任意钢板 + 9 任意钢块。
    event.custom({
        type: 'immersiveengineering:arc_furnace',
        results: [{ item: BIOMASS_TERMINAL, count: 1 }],
        input: { tag: 'kubejs:arc_precision_cores' },
        additives: [
            { base_ingredient: { item: 'spore:mutated_heart' }, count: 1 },
            {
                base_ingredient: [
                    { item: 'create:whisk' },
                    { tag: 'forge:plates/steel' }
                ],
                count: 8
            },
            { base_ingredient: { tag: 'forge:storage_blocks/steel' }, count: 9 }
        ],
        time: 600,
        energy: 819200
    }).id('kubejs:ud_drop_collector/biomass_terminal_arc_furnace');

    // 通用机械反质子核合成：经验终端 + 5 mB 反物质 -> 生物质终端。
    event.custom({
        type: 'mekanism:nucleosynthesizing',
        itemInput: { ingredient: { item: XP_TERMINAL } },
        gasInput: { amount: 5, gas: 'mekanism:antimatter' },
        output: { item: BIOMASS_TERMINAL },
        duration: 400
    }).id('kubejs:ud_drop_collector/biomass_terminal_nucleosynthesizing');
});
