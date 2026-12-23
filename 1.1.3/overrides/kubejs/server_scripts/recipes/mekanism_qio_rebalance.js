// Mekanism QIO 配方重做
// - 注销 Mekanism 10.4.16.80 的 10 个原生 QIO 配方。
// - QIO 主设备沿用原配方布局，只把钋靶丸替换为 forge:silicon，
//   兼容 AE2 与 Refined Storage 的硅。
// - 四级 QIO 驱动器使用单独指定的升级材料。

ServerEvents.recipes(event => {
    const qioRecipePaths = [
        'portable_qio_dashboard',
        'qio_dashboard',
        'qio_drive_array',
        'qio_drive_base',
        'qio_drive_hyper_dense',
        'qio_drive_supermassive',
        'qio_drive_time_dilating',
        'qio_exporter',
        'qio_importer',
        'qio_redstone_adapter'
    ]

    qioRecipePaths.forEach(path => {
        event.remove({ id: `mekanism:${path}` })
    })

    function addQioRecipe(path, type, pattern, key) {
        event.custom({
            type: type,
            pattern: pattern,
            key: key,
            result: { item: `mekanism:${path}` }
        }).id(`kubejs:mekanism/qio/${path}`)
    }

    // QIO 仪表板：3 钋靶丸 -> 3 硅。
    addQioRecipe('qio_dashboard', 'minecraft:crafting_shaped', [
        'ISI',
        'SGS',
        'ITI'
    ], {
        I: { tag: 'forge:ingots/lead' },
        S: { tag: 'forge:silicon' },
        G: { tag: 'forge:glass_panes' },
        T: { item: 'mekanism:teleportation_core' }
    })

    // 便携式 QIO 仪表板：7 钋靶丸 -> 7 硅。
    addQioRecipe('portable_qio_dashboard', 'minecraft:crafting_shaped', [
        'SSS',
        'S#S',
        'STS'
    ], {
        S: { tag: 'forge:silicon' },
        '#': { item: 'mekanism:qio_dashboard' },
        T: { item: 'mekanism:teleportation_core' }
    })

    // QIO 驱动器阵列：4 钋靶丸 -> 4 硅；保留 mek_data 数据继承配方类型。
    addQioRecipe('qio_drive_array', 'mekanism:mek_data', [
        'SGS',
        'C#C',
        'STS'
    ], {
        S: { tag: 'forge:silicon' },
        G: { tag: 'forge:glass_panes' },
        C: { tag: 'forge:circuits/ultimate' },
        '#': { tag: 'mekanism:personal_storage' },
        T: { item: 'mekanism:teleportation_core' }
    })

    // QIO 输出端口：2 钋靶丸 -> 2 硅。
    addQioRecipe('qio_exporter', 'minecraft:crafting_shaped', [
        'ITI',
        'SCS',
        ' # '
    ], {
        I: { tag: 'forge:ingots/lead' },
        T: { item: 'mekanism:teleportation_core' },
        S: { tag: 'forge:silicon' },
        C: { tag: 'forge:circuits/ultimate' },
        '#': { item: 'minecraft:piston' }
    })

    // QIO 输入端口：2 钋靶丸 -> 2 硅。
    addQioRecipe('qio_importer', 'minecraft:crafting_shaped', [
        'ITI',
        'SCS',
        ' # '
    ], {
        I: { tag: 'forge:ingots/lead' },
        T: { item: 'mekanism:teleportation_core' },
        S: { tag: 'forge:silicon' },
        C: { tag: 'forge:circuits/ultimate' },
        '#': { item: 'minecraft:sticky_piston' }
    })

    // QIO 红石适配器：4 钋靶丸 -> 4 硅。
    addQioRecipe('qio_redstone_adapter', 'minecraft:crafting_shaped', [
        'SWS',
        'CRC',
        'STS'
    ], {
        S: { tag: 'forge:silicon' },
        W: { item: 'minecraft:redstone_torch' },
        C: { tag: 'forge:circuits/ultimate' },
        R: { tag: 'forge:dusts/redstone' },
        T: { item: 'mekanism:teleportation_core' }
    })

    // 基础 QIO 驱动器：中心钋靶丸 -> 终极控制电路；
    // 原有的 4 个终极控制电路 -> 4 个灌注合金。
    addQioRecipe('qio_drive_base', 'minecraft:crafting_shaped', [
        'IAI',
        'A#A',
        'IAI'
    ], {
        I: { tag: 'forge:ingots/lead' },
        A: { item: 'mekanism:alloy_infused' },
        '#': { item: 'mekanism:ultimate_control_circuit' }
    })

    // 超密集 QIO 驱动器：中心钻石 -> 强化合金。
    addQioRecipe('qio_drive_hyper_dense', 'mekanism:mek_data', [
        'IPI',
        'P#P',
        'IPI'
    ], {
        I: { tag: 'forge:ingots/lead' },
        P: { item: 'mekanism:qio_drive_base' },
        '#': { item: 'mekanism:alloy_reinforced' }
    })

    // 时间膨胀 QIO 驱动器：中心绿宝石 -> 原子合金。
    addQioRecipe('qio_drive_time_dilating', 'mekanism:mek_data', [
        'IPI',
        'P#P',
        'IPI'
    ], {
        I: { tag: 'forge:ingots/lead' },
        P: { item: 'mekanism:qio_drive_hyper_dense' },
        '#': { item: 'mekanism:alloy_atomic' }
    })

    // 超质量 QIO 驱动器：中心反物质靶丸 -> 再处理裂变碎片。
    addQioRecipe('qio_drive_supermassive', 'mekanism:mek_data', [
        'IPI',
        'P#P',
        'IPI'
    ], {
        I: { tag: 'forge:ingots/lead' },
        P: { item: 'mekanism:qio_drive_time_dilating' },
        '#': { item: 'mekanism:reprocessed_fissile_fragment' }
    })
})
