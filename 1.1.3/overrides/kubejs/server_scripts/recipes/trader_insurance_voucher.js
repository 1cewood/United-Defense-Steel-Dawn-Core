ServerEvents.recipes(event => {
    event.shaped('kubejs:trader_insurance_voucher', [
        'EEE',
        'EVE',
        'EEE'
    ], {
        E: 'minecraft:emerald_block',
        V: 'minecraft:villager_spawn_egg'
    });
});
