ServerEvents.recipes(event => {
    const capsule = 'kubejs:vehicle_repair_foam_capsule';
    const metalFoam = 'kubejs:self_setting_metal_foam';
    const resin = 'alexscaves:pewen_sap';
    const polymer = 'alexscaves:polymer_plate';
    const bottle = 'minecraft:glass_bottle';
    const carbidePowder = 'superbwarfare:raw_cemented_carbide_powder';
    const salt = '#forge:dusts/salt';
    const steelDust = '#forge:dusts/steel';
    const foamBase = [carbidePowder, salt, salt, salt];
    const fourSteelDust = [steelDust, steelDust, steelDust, steelDust];
    const counted = (item, count) => ({ base_ingredient: { item: item }, count: count });

    event.shaped(capsule, [
        'RPR',
        'PBP',
        'RPR'
    ], { R: resin, P: polymer, B: bottle }).id(capsule);

    event.shapeless(capsule, foamBase.concat(fourSteelDust, bottle))
        .id('kubejs:vehicle_repair_foam_capsule_from_metal_powders');

    event.shaped('kubejs:vehicle_repair_foam_generator', [
        'CHC',
        'HMH',
        'CHC'
    ], {
        C: 'superbwarfare:cemented_carbide_block',
        H: 'alexscaves:heart_of_iron',
        M: 'superbwarfare:large_motor'
    }).id('kubejs:vehicle_repair_foam_generator');

    event.recipes.create.mixing(Fluid.of(metalFoam, 300), foamBase.concat(fourSteelDust, steelDust))
        .heated().id('kubejs:create/mixing/metal_foam_from_steel_dust');

    // 整合包中一锭钢对应 90 mB CBC 熔融钢。
    event.recipes.create.mixing(Fluid.of(metalFoam, 300), foamBase.concat([
        Fluid.of('createbigcannons:molten_steel', 450)
    ])).heated().id('kubejs:create/mixing/metal_foam_from_molten_steel');

    for (const fuel of ['diesel', 'gasoline', 'naphtha']) {
        event.recipes.create.mixing(Fluid.of(metalFoam, 75), [
            resin,
            polymer,
            Fluid.of('immersivepetroleum:' + fuel, 75)
        ]).id('kubejs:create/mixing/vehicle_repair_foam_capsule_' + fuel);
    }

    event.recipes.create.filling(capsule, [bottle, Fluid.of(metalFoam, 75)])
        .id('kubejs:create/filling/vehicle_repair_foam_capsule');

    event.custom({
        type: 'immersiveengineering:arc_furnace',
        input: counted(bottle, 1),
        additives: [counted(resin, 4), counted(polymer, 4)],
        results: [{ item: capsule, count: 2 }],
        time: 100,
        energy: 25600
    }).id('kubejs:ie/arc_furnace/vehicle_repair_foam_capsule');

    event.recipes.mekanism.combining(capsule, '3x ' + resin, '3x ' + polymer)
        .id('kubejs:mekanism/combining/vehicle_repair_foam_capsule');

    event.custom({
        type: 'immersiveengineering:blueprint',
        category: 'udsd_vehicle_cores',
        inputs: [counted(bottle, 1), counted(resin, 4), counted(polymer, 1)],
        result: { item: capsule }
    }).id('kubejs:ie_blueprint/udsd_vehicle_cores/vehicle_repair_foam_capsule');
});
