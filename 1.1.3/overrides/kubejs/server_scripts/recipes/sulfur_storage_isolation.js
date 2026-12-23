// 三种硫粉共享工业通用标签，配方输入统一接受此标签。
ServerEvents.tags('item', event => {
    event.add('forge:dusts/sulfur', [
        'alexscaves:sulfur_dust',
        'immersiveengineering:dust_sulfur',
        'mekanism:dust_sulfur'
    ]);
});

ServerEvents.recipes(event => {
    // 已核查 sulfur、sulfur_cluster、sulfur_bud_small/medium/large 的掉落：
    // 原版均只掉落 Alex 硫粉或自身；原子计划的硫簇粉碎也只产出 Alex 硫粉。
    // 这些配方/掉落本身不使用工业硫粉标签，因此保留原样。
    // 只有 Alex 提供固体硫块；本包安装的 IE/MEK 没有硫粉储存块。
    // 三种硫粉均可压成 Alex 硫磺晶体，与免费互转规则一致。
    event.remove({ id: 'alexscaves:sulfur_from_dust' });
    event.shaped('alexscaves:sulfur', [
        'SSS',
        'SSS',
        'SSS'
    ], {
        S: '#forge:dusts/sulfur'
    }).id('alexscaves:sulfur_from_dust');

    // 原子计划提供的拆解也固定为 Alex 硫块 -> Alex 硫粉。
    event.remove({ id: 'create_oppenheimered:sulfur_unpackaging' });
    event.shapeless('9x alexscaves:sulfur_dust', [
        'alexscaves:sulfur'
    ]).id('create_oppenheimered:sulfur_unpackaging');
});
