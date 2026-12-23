// 补齐金属锭到粉的 1:1 机器兼容。Mekanism 原生已有铅、铀、锡、锇、青铜，
// 铝的 Mekanism / Create 配方已在 integrated_tech_and_recipes.js 中注册。
ServerEvents.recipes(event => {
    const metals = [
        { id: 'nickel', dust: 'immersiveengineering:dust_nickel', mekanism: true },
        { id: 'silver', dust: 'immersiveengineering:dust_silver', mekanism: true },
        { id: 'lead', dust: 'immersiveengineering:dust_lead' },
        { id: 'uranium', dust: 'immersiveengineering:dust_uranium' },
        { id: 'constantan', dust: 'immersiveengineering:dust_constantan', mekanism: true },
        { id: 'electrum', dust: 'immersiveengineering:dust_electrum', mekanism: true },
        { id: 'tin', dust: 'mekanism:dust_tin' },
        { id: 'osmium', dust: 'mekanism:dust_osmium' },
        { id: 'bronze', dust: 'mekanism:dust_bronze' },
        { id: 'zinc', dust: 'kubejs:zinc_dust', mekanism: true }
    ];

    metals.forEach(metal => {
        const ingot = `#forge:ingots/${metal.id}`;
        event.recipes.create.crushing(metal.dust, ingot)
            .id(`kubejs:create/crushing/${metal.id}_ingot_to_dust`);

        if (metal.mekanism) {
            event.recipes.mekanism.crushing(metal.dust, ingot)
                .id(`kubejs:mekanism/crushing/${metal.id}_ingot_to_dust`);
        }
    });

    event.smelting('create:zinc_ingot', '#forge:dusts/zinc')
        .id('kubejs:smelting/zinc_ingot_from_dust');
    event.blasting('create:zinc_ingot', '#forge:dusts/zinc')
        .id('kubejs:blasting/zinc_ingot_from_dust');
});
