// priority: 0
// 纪念道具统一工作台配方：可分解为一枚“最高敬意”，也可用八枚敬意环绕主题材料重制。

const UDSD_MEMORIAL_RESPECT = 'kubejs:1cewood_highest_respect';
const UDSD_MEMORIAL_CRAFTING = [
    { key: 'xhg_back_to_the_past', item: 'kubejs:xhg_back_to_the_past', material: 'minecraft:clock' },
    { key: 'enderman_free_flight', item: 'kubejs:enderman_free_flight', material: 'minecraft:phantom_membrane' },
    { key: 'inuyasha_maid_army', item: 'kubejs:inuyasha_endless_call', material: 'minecraft:cake' },
    { key: 'zmmlol_deus_ex_machina', item: 'kubejs:zmmlol_deus_ex_machina', material: 'minecraft:carved_pumpkin' },
    { key: 'feng_wine', item: 'kubejs:feng_wine', material: 'minecraft:glass_bottle' },
    { key: 'tura1j_endless_labor', item: 'kubejs:tura1j_endless_labor', material: 'minecraft:iron_hoe' },
    { key: '181_radiation_relief', item: 'kubejs:181_radiation_relief', material: '#forge:ingots/lead' },
    { key: 'iganyu_canine_fishing_rod', item: 'kubejs:iganyu_canine_fishing_rod', material: 'minecraft:fishing_rod' },
    { key: 'gbpotato_botato', item: 'kubejs:gbpotato_botato', material: 'minecraft:potato' },
    { key: 'carbrion_calamity_raid', item: 'kubejs:carbrion_calamity_raid', material: 'minecraft:porkchop' },
    { key: 'gugugu_ancestral_method', item: 'kubejs:gugugu_ancestral_method', material: 'minecraft:iron_shovel' },
    { key: 'goushifu_mechanical_prayer', item: 'kubejs:goushifu_mechanical_prayer', material: 'minecraft:diamond' },
    { key: 'suzukinan_directional_beacon', item: 'kubejs:suzukinan_directional_beacon', material: 'minecraft:compass' },
    { key: 'baobaozi_silent_eternity', item: 'kubejs:baobaozi_silent_eternity', material: 'minecraft:dark_oak_sapling' },
    { key: 'yhmx_ovo_portable_distiller', item: 'kubejs:yhmx_ovo_portable_distiller', material: 'minecraft:furnace' },
    { key: 'chuhen_botanical_magic', item: 'kubejs:chuhen_botanical_magic', material: 'minecraft:lily_of_the_valley' },
    { key: 'scheiren_nuclear_solution', item: 'kubejs:scheiren_nuclear_solution', material: 'minecraft:lapis_lazuli' },
    { key: 'abei_mysterious_wrench', item: 'kubejs:abei_mysterious_wrench', material: 'minecraft:stick' },
    { key: 'zjie_engineering_beacon', item: 'kubejs:zjie_engineering_beacon', material: 'minecraft:oak_sapling' },
    { key: 'sujing_death_wish', item: 'kubejs:sujing_death_wish', material: 'minecraft:cod' }
];

ServerEvents.recipes(event => {
    UDSD_MEMORIAL_CRAFTING.forEach(definition => {
        event.shapeless(
            Item.of(UDSD_MEMORIAL_RESPECT),
            [definition.item]
        ).id('kubejs:memorial_items/disassemble_' + definition.key);

        event.shaped(
            Item.of(definition.item),
            [
                'RRR',
                'RMR',
                'RRR'
            ],
            {
                R: UDSD_MEMORIAL_RESPECT,
                M: definition.material
            }
        ).id('kubejs:memorial_items/craft_' + definition.key);
    });

    // “女仆大军（已耗尽）”同样属于纪念道具状态，可直接回收为一枚最高敬意。
    event.shapeless(
        Item.of(UDSD_MEMORIAL_RESPECT),
        ['kubejs:inuyasha_endless_call_depleted']
    ).id('kubejs:memorial_items/disassemble_inuyasha_maid_army_depleted');
});
