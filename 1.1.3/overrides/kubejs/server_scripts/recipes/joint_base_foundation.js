ServerEvents.recipes(event => {
    const deployer = 'kubejs:joint_base_mainline_foundation_deployer';
    const washedSteel = 'kubejs:tactical_foundation_generator_washed_steel_fortified_armor_block';
    const concrete = 'kubejs:tactical_foundation_generator_concrete';

    event.shaped(Item.of(deployer, 8), ['WWW', 'WTW', 'WWW'], {
        W: washedSteel,
        T: 'kubejs:endgame_token'
    }).id('kubejs:crafting/joint_base_mainline_foundation_endgame');

    event.shapeless(deployer, [washedSteel, washedSteel, concrete, concrete])
        .id('kubejs:crafting/joint_base_mainline_foundation_standard');
});
