// 铸铁锭炼钢的流体平行输入：1 铸铁锭 = 90 mB CBC 熔融铸铁。
// 仅替换铸铁输入形态，原有 Create 的含砂/无砂产率、煤耗、副产物与加热要求不变。
// 对应 integrated_tech_and_recipes.js 模块十二；不删除或覆盖固体铸铁配方。
ServerEvents.recipes(event => {
    event.recipes.create.mixing(
        [
            Fluid.of('createbigcannons:molten_steel', 180),
            Fluid.of('create_tank_defenses:coal_fluid', 10),
            Item.of('create_tank_defenses:ash_pile', 9).withChance(0.5)
        ],
        [
            Fluid.of('createbigcannons:molten_cast_iron', 180),
            '#minecraft:coals',
            '1x createbigcannons:casting_sand'
        ]
    ).heated().id('kubejs:create/mixing/steel_from_molten_cast_iron_with_sand');

    event.recipes.create.mixing(
        [
            Fluid.of('createbigcannons:molten_steel', 90),
            Fluid.of('create_tank_defenses:coal_fluid', 10),
            Item.of('create_tank_defenses:slag_scraps', 1).withChance(0.5)
        ],
        [
            Fluid.of('createbigcannons:molten_cast_iron', 180),
            '#minecraft:coals'
        ]
    ).heated().id('kubejs:create/mixing/steel_from_molten_cast_iron_without_sand');
});
