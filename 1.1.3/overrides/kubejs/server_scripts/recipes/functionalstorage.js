ServerEvents.recipes(event => {
    //功能性存储 抽入抽出升级转换
    event.shapeless(Item.of('functionalstorage:puller_upgrade', 1),['functionalstorage:pusher_upgrade'])
    event.shapeless(Item.of('functionalstorage:pusher_upgrade', 1),['functionalstorage:puller_upgrade'])

    //==========================================================
    // 功能性存储 抽屉无线/控制器 合成表重做
    // 目的：抑制卡服与滥用（压缩抽屉、存储控制器、控制器扩展）
    //==========================================================

    // ---------- 删除原合成表 ----------
    // 压缩抽屉
    event.remove({ id: 'functionalstorage:compacting_drawer' })
    event.remove({ id: 'functionalstorage:simple_compacting_drawer' })
    // 控制器与扩展（原表一并移除，避免绕过新表）
    event.remove({ id: 'functionalstorage:storage_controller' })
    event.remove({ id: 'functionalstorage:controller_extension' })
    // 兜底：任何仍然输出这些物品的配方一律移除
    event.remove({ output: 'functionalstorage:compacting_drawer' })
    event.remove({ output: 'functionalstorage:simple_compacting_drawer' })
    event.remove({ output: 'functionalstorage:storage_controller' })
    event.remove({ output: 'functionalstorage:controller_extension' })

    // ---------- 压缩抽屉 ----------
    // 石头 x5 + 高级压缩升级 + 抽屉 + 活塞位 -> 硬质合金锭，铁锭位 -> 石头
    event.shaped('functionalstorage:compacting_drawer', [
        'CCC',
        'ADA',
        'CSC'
    ], {
        C: '#superbwarfare:ingots/cemented_carbide',
        A: 'sophisticatedbackpacks:advanced_compacting_upgrade',
        D: '#functionalstorage:drawer',
        S: 'minecraft:stone'
    }).id('kubejs:functionalstorage/compacting_drawer')

    // 镶框压缩抽屉：压缩抽屉 + 一圈铁粒
    event.shaped('functionalstorage:compacting_framed_drawer', [
        'NNN',
        'NDN',
        'NNN'
    ], {
        N: 'minecraft:iron_nugget',
        D: 'functionalstorage:compacting_drawer'
    }).id('kubejs:functionalstorage/compacting_framed_drawer')

    // ---------- 简易压缩抽屉（消耗普通压缩升级）----------
    event.shaped('functionalstorage:simple_compacting_drawer', [
        'CCC',
        'ADA',
        'CSC'
    ], {
        C: '#superbwarfare:ingots/cemented_carbide',
        A: 'sophisticatedbackpacks:compacting_upgrade',
        D: '#functionalstorage:drawer',
        S: 'minecraft:stone'
    }).id('kubejs:functionalstorage/simple_compacting_drawer')

    // 镶框简易压缩抽屉
    event.shaped('functionalstorage:framed_simple_compacting_drawer', [
        'NNN',
        'NDN',
        'NNN'
    ], {
        N: 'minecraft:iron_nugget',
        D: 'functionalstorage:simple_compacting_drawer'
    }).id('kubejs:functionalstorage/framed_simple_compacting_drawer')

    // ---------- 存储控制器 ----------
    // 硬质合金块 x4 + 红石比较器 x4 + 精英控制电路/高级电子元件（二选一，两条配方）
    const storageControllerPattern = [
        'BDB',
        'DCD',
        'BDB'
    ]
    const storageControllerKeys = {
        B: '#superbwarfare:storage_blocks/cemented_carbide',
        D: 'minecraft:comparator'
    }
    // 方案一：Mekanism 精英控制电路
    event.shaped('functionalstorage:storage_controller', storageControllerPattern, Object.assign({
        C: 'mekanism:elite_control_circuit'
    }, storageControllerKeys)).id('kubejs:functionalstorage/storage_controller_mekanism')
    // 方案二：IE 高级电子元件
    event.shaped('functionalstorage:storage_controller', storageControllerPattern, Object.assign({
        C: 'immersiveengineering:component_electronic_adv'
    }, storageControllerKeys)).id('kubejs:functionalstorage/storage_controller_ie')

    // 镶框存储控制器：存储控制器 + 一圈铁粒
    event.shaped('functionalstorage:framed_storage_controller', [
        'NNN',
        'NDN',
        'NNN'
    ], {
        N: 'minecraft:iron_nugget',
        D: 'functionalstorage:storage_controller'
    }).id('kubejs:functionalstorage/framed_storage_controller')

    // ---------- 控制器扩展 ----------
    // 存储控制器 x1 + 发射器 x4 + 石头 x4 -> 2 个
    event.shaped('2x functionalstorage:controller_extension', [
        'TST',
        'SCS',
        'TST'
    ], {
        T: 'create:transmitter',
        S: 'minecraft:stone',
        C: 'functionalstorage:storage_controller'
    }).id('kubejs:functionalstorage/controller_extension')

    // 镶框控制器扩展：控制器扩展 + 一圈铁粒
    event.shaped('functionalstorage:framed_controller_extension', [
        'NNN',
        'NDN',
        'NNN'
    ], {
        N: 'minecraft:iron_nugget',
        D: 'functionalstorage:controller_extension'
    }).id('kubejs:functionalstorage/framed_controller_extension')
})
