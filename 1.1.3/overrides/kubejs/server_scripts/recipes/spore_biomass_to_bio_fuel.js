// priority: 10
// Spore 生物质 -> Mekanism 生物燃料的三模组加工配方。
// Create 压实保持 2:1；各类粉碎设备按机器能力提供不同产率。

ServerEvents.recipes(event => {
    const BIOMASS = 'spore:biomass';
    const BIO_FUEL = 'mekanism:bio_fuel';

    // Create：工作盆动力压实，无需加热。
    event.recipes.create.compacting(
        BIO_FUEL,
        `2x ${BIOMASS}`
    ).id('kubejs:spore_biomass_to_bio_fuel/create/compacting');

    // Create：粉碎轮和石磨均保底产出 1 个，并有 50% 概率额外产出 1 个。
    // 长期期望产率为每个生物质得到 1.5 个生物燃料。
    const CREATE_GRINDING_OUTPUTS = [
        BIO_FUEL,
        Item.of(BIO_FUEL).withChance(0.5)
    ];

    event.recipes.create.crushing(
        CREATE_GRINDING_OUTPUTS,
        BIOMASS
    ).id('kubejs:spore_biomass_to_bio_fuel/create/crushing');

    event.recipes.create.milling(
        CREATE_GRINDING_OUTPUTS,
        BIOMASS
    ).id('kubejs:spore_biomass_to_bio_fuel/create/milling');

    // IE：挤压机采用稳定 1:1 的基础加工路线。
    event.custom({
        type: 'immersiveengineering:squeezer',
        input: { item: BIOMASS },
        result: {
            base_ingredient: { item: BIO_FUEL },
            count: 1
        },
        energy: 3200
    }).id('kubejs:spore_biomass_to_bio_fuel/ie/squeezer');

    // IE：工业粉碎机的高效路线，稳定产出 2 个生物燃料。
    event.custom({
        type: 'immersiveengineering:crusher',
        input: { item: BIOMASS },
        result: {
            base_ingredient: { item: BIO_FUEL },
            count: 2
        },
        secondaries: [],
        energy: 6400
    }).id('kubejs:spore_biomass_to_bio_fuel/ie/crusher');

    // Mekanism：当前版本的粉碎配方不支持概率副产物，因此保持稳定 1:1。
    event.custom({
        type: 'mekanism:crushing',
        input: {
            amount: 1,
            ingredient: { item: BIOMASS }
        },
        output: {
            item: BIO_FUEL,
            count: 1
        }
    }).id('kubejs:spore_biomass_to_bio_fuel/mekanism/crushing');
});
