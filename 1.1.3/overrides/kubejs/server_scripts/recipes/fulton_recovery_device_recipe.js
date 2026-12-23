// IE 气球在上、两根原版线在下，工作台内纵向有序合成。
ServerEvents.recipes(event => {
    event.shaped(
        Item.of('kubejs:fulton_recovery_device'),
        [
            ' B ',
            ' S ',
            ' S '
        ],
        {
            B: 'immersiveengineering:balloon',
            S: 'minecraft:string'
        }
    ).id('kubejs:fulton_recovery_device');
});
