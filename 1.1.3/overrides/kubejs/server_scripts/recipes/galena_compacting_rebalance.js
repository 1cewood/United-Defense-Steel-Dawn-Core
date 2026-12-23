// priority: 0
// 方铅岩压块调整；保留全部金属砂、废金属和锈蚀废金属加工配方。

ServerEvents.recipes(event => {
    // 替换原子计划的 1 铁粒版本；保留原来的石料标签和 25 mB 普通岩浆。
    event.remove({ id: 'create_oppenheimered:compacting/galena' });
    event.custom({
        type: 'create:compacting',
        ingredients: [
            { tag: 'forge:ore_bearing_ground/stone' },
            { item: 'minecraft:iron_nugget' },
            { item: 'minecraft:iron_nugget' },
            { item: 'minecraft:iron_nugget' },
            { fluid: 'minecraft:lava', amount: 25 }
        ],
        results: [{ item: 'alexscaves:galena', count: 1 }]
    }).id('create_oppenheimered:compacting/galena');

    // IT 产出的粘稠岩浆在本包注册为 kubejs:viscous_lava。
    // 两条新路线只消耗下列金属粒和流体，不额外要求石料。
    event.custom({
        type: 'create:compacting',
        ingredients: [
            { item: 'createbigcannons:cast_iron_nugget' },
            { fluid: 'kubejs:viscous_lava', amount: 5 }
        ],
        results: [{ item: 'alexscaves:galena', count: 1 }]
    }).id('kubejs:compacting/galena_from_cast_iron_viscous_lava');

    // 弱化路线回洗可返还 2 铁粒，但仍消耗 25 mB 粘稠岩浆。
    event.custom({
        type: 'create:compacting',
        ingredients: [
            { item: 'minecraft:iron_nugget' },
            { item: 'minecraft:iron_nugget' },
            { fluid: 'kubejs:viscous_lava', amount: 25 }
        ],
        results: [{ item: 'alexscaves:galena', count: 1 }]
    }).id('kubejs:compacting/galena_from_iron_viscous_lava');
});
