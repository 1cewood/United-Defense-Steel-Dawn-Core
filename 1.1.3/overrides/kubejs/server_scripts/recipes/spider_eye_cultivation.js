// priority: 10
// 蜘蛛眼工业培养：Create、IE 与 Mekanism 三条直接加工路线。
// 三条路线统一投入：1 发酵蜘蛛眼 + 300 mB 营养糊；统一产出：2 蜘蛛眼。

// IE 1.20.1 的装瓶机使用 FluidTagInput，不能在 fluid 字段中直接填写流体 ID。
ServerEvents.tags('fluid', event => {
    event.add('kubejs:spider_eye_cultivation/nutritional_paste', 'mekanism:nutritional_paste');
});

ServerEvents.recipes(event => {
    const SPIDER_EYE = 'minecraft:spider_eye';
    const FERMENTED_SPIDER_EYE = 'minecraft:fermented_spider_eye';
    const NUTRITIONAL_PASTE = 'mekanism:nutritional_paste';

    // Create：加热搅拌，一步完成培养。
    event.recipes.create.mixing(
        '2x minecraft:spider_eye',
        [
            FERMENTED_SPIDER_EYE,
            Fluid.of(NUTRITIONAL_PASTE, 300)
        ]
    ).heated().id('kubejs:spider_eye_cultivation/create/heated_mixing');

    // IE：灌装机给发酵蜘蛛眼注入 300 mB 营养糊。
    event.custom({
        type: 'immersiveengineering:bottling_machine',
        input: { item: FERMENTED_SPIDER_EYE },
        results: [
            {
                base_ingredient: { item: SPIDER_EYE },
                count: 2
            }
        ],
        fluid: {
            tag: 'kubejs:spider_eye_cultivation/nutritional_paste',
            amount: 300
        }
    }).id('kubejs:spider_eye_cultivation/ie/bottling');

    // Mekanism：加压反应室注入 300 mB 营养糊。
    // 1 mB 氧气作为循环气氛等量返还，因此不是额外净消耗。
    // 2026-10-22：原配方留档；按最新要求取消倍增，恢复单份投入产出；耗电与工时不变。
    // event.custom({
    //     type: 'mekanism:reaction',
    //     itemInput: {
    //         ingredient: { item: FERMENTED_SPIDER_EYE }
    //     },
    //     fluidInput: {
    //         amount: 300,
    //         fluid: NUTRITIONAL_PASTE
    //     },
    //     gasInput: {
    //         amount: 1,
    //         gas: 'mekanism:oxygen'
    //     },
    //     itemOutput: {
    //         item: SPIDER_EYE,
    //         count: 2
    //     },
    //     gasOutput: {
    //         amount: 1,
    //         gas: 'mekanism:oxygen'
    //     },
    //     duration: 100,
    //     energyRequired: 2048
    // }).id('kubejs:spider_eye_cultivation/mekanism/prc');
    event.custom({
        type: 'mekanism:reaction',
        itemInput: {
            ingredient: { item: FERMENTED_SPIDER_EYE }
        },
        fluidInput: {
            amount: 300,
            fluid: NUTRITIONAL_PASTE
        },
        gasInput: {
            amount: 2,
            gas: 'mekanism:oxygen'
        },
        itemOutput: {
            item: SPIDER_EYE,
            count: 2
        },
        gasOutput: {
            amount: 1,
            gas: 'mekanism:oxygen'
        },
        duration: 100,
        energyRequired: 2048
    }).id('kubejs:spider_eye_cultivation/mekanism/prc');
});
