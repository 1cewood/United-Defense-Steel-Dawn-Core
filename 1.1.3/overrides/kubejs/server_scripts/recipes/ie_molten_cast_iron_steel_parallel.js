// 原生 IE 搅拌机的流体铸铁炼钢平行路线。
// 8 铸铁锭 = 720 mB 熔融铸铁；4 煤炭当量和 1 铸造砂整批消耗。
// IE 只支持单种流体输入，因此此路线按用户选择使用固体煤炭类材料。
// 720:720 原生等体积转换，直接输出已有熔融钢，不使用料浆或 IT 电坩埚。
ServerEvents.recipes(event => {
    event.custom({
        type: 'immersiveengineering:mixer',
        inputs: [
            { base_ingredient: { tag: 'minecraft:coals' }, count: 4 },
            { item: 'createbigcannons:casting_sand' }
        ],
        // CBC 原生标签同时接受静态及流动态熔融铸铁。
        fluid: { tag: 'forge:molten_cast_iron', amount: 720 },
        result: { fluid: 'createbigcannons:molten_steel', amount: 720 },
        // IE 原生基础工时等于流体输出量：720 tick（36 秒），512 IF/t。
        energy: 368640
    }).id('kubejs:ie/mixer/steel_from_molten_cast_iron_with_sand');
});
