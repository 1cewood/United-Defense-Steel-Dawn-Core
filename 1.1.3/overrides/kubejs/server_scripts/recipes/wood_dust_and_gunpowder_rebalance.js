// 木粉加工与基础火药路线重平衡。

ServerEvents.recipes(event => {
    const WOOD_DUST = 'immersiveengineering:dust_wood';
    const STRIPPED_LOGS = '#forge:stripped_logs';

    // 任意去皮原木的四种粉碎路线。
    event.recipes.create.crushing([
        WOOD_DUST,
        Item.of(WOOD_DUST).withChance(0.50)
    ], STRIPPED_LOGS)
        .id('kubejs:create/crushing/stripped_logs_to_wood_dust');

    event.recipes.create.milling(WOOD_DUST, STRIPPED_LOGS)
        .id('kubejs:create/milling/stripped_logs_to_wood_dust');

    event.custom({
        type: 'immersiveengineering:crusher',
        input: { tag: 'forge:stripped_logs' },
        result: { base_ingredient: { item: WOOD_DUST } },
        secondaries: [
            {
                chance: 0.50,
                output: { item: WOOD_DUST, count: 2 }
            }
        ],
        energy: 1600
    }).id('kubejs:ie/crusher/stripped_logs_to_wood_dust');

    event.recipes.mekanism.crushing(WOOD_DUST, STRIPPED_LOGS)
        .id('kubejs:mekanism/crushing/stripped_logs_to_wood_dust');

    // IE 普通工作台配方（非蓝图）：材料不变，产量由 2 个火药降为 1 个。
    event.remove({ id: 'immersiveengineering:crafting/gunpowder_from_dusts' });
    event.custom({
        type: 'minecraft:crafting_shapeless',
        category: 'misc',
        ingredients: [
            { tag: 'forge:dusts/saltpeter' },
            { tag: 'forge:dusts/saltpeter' },
            { tag: 'forge:dusts/saltpeter' },
            { tag: 'forge:dusts/saltpeter' },
            { tag: 'forge:dusts/sulfur' },
            { item: 'minecraft:charcoal' }
        ],
        result: { item: 'minecraft:gunpowder', count: 1 }
    }).id('immersiveengineering:crafting/gunpowder_from_dusts');

    // 余烬面粉灌注 25 mB 伤害药水只得到一小撮火药。
    event.remove({ id: 'create:filling/gunpowder' });
    event.custom({
        type: 'create:filling',
        ingredients: [
            { item: 'create:cinder_flour' },
            {
                amount: 25,
                fluid: 'create:potion',
                nbt: {
                    Bottle: 'REGULAR',
                    Potion: 'minecraft:harming'
                }
            }
        ],
        results: [
            { item: 'createbigcannons:gunpowder_pinch' }
        ]
    }).id('create:filling/gunpowder');
});
