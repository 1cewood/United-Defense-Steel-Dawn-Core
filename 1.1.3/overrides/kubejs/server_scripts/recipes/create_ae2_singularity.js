ServerEvents.recipes(event => {
    event.recipes.create.crushing(
        'ae2:singularity',
        'create:crushing_wheel'
    ).id('kubejs:create/crushing/crushing_wheel_to_singularity');
});
