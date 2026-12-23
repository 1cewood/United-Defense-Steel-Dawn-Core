ServerEvents.tags('fluid', event => {
    // 之前修复 Mekanism 冲突的代码
    event.remove('minecraft:water', 'adpother:polluted_water_still');
    event.remove('minecraft:water', 'adpother:polluted_water_flowing'); 
    event.remove('forge:water', 'adpother:polluted_water_still');
    event.remove('forge:water', 'adpother:polluted_water_flowing');

    // CTD 错误地将煤炭流体声明为水；移除后可防止任意水匹配煤炭流体灌装配方。
    event.remove('minecraft:water', 'create_tank_defenses:coal_fluid');
    event.remove('minecraft:water', 'create_tank_defenses:flowing_coal_fluid');
    event.remove('forge:water', 'create_tank_defenses:coal_fluid');
    event.remove('forge:water', 'create_tank_defenses:flowing_coal_fluid');

    // Create Crafts & Additions 错误地将种子油和生物乙醇声明为水。
    // 同时清理静态与流动形态，避免任何水配方或机器误识别这些工业流体。
    event.remove('minecraft:water', 'createaddition:seed_oil');
    event.remove('minecraft:water', 'createaddition:flowing_seed_oil');
    event.remove('minecraft:water', 'createaddition:bioethanol');
    event.remove('minecraft:water', 'createaddition:flowing_bioethanol');
    event.remove('forge:water', 'createaddition:seed_oil');
    event.remove('forge:water', 'createaddition:flowing_seed_oil');
    event.remove('forge:water', 'createaddition:bioethanol');
    event.remove('forge:water', 'createaddition:flowing_bioethanol');
    
    // 【新增】为污水创建一个专用的 forge 标签，专供 IE 机器读取
    event.add('forge:polluted_water', 'adpother:polluted_water_still');

    // IE 1.20.1 搅拌机的流体输入必须使用 Fluid Tag。
    // 这三个流体在“远古肥料 -> 原油”和“煤类 -> 煤油”的 IE 搅拌机配方中完全等价。
    event.add('kubejs:crudeoil_multiplier_oils', [
        'immersiveengineering:creosote',
        'immersiveengineering:plantoil',
        'createaddition:seed_oil'
    ]);

    // 增油线的中间产物（辅助油料溶解煤类后得到的油浆）。
    // 与上面的油料标签同理：IE 搅拌机的流体输入只接受 tag + amount。
    event.add('kubejs:crudeoil_multiplier_slurry', 'kubejs:coal_loaded_carrier_oil');
    event.add('kubejs:coal_water_slurry', 'kubejs:coal_water_slurry');

    // IP 焦炭塔和 IE 装瓶机的流体输入只接受 Fluid Tag。
    // 使用独立标签，避免重新把 CTD 煤炭流体归入 water。
    event.add('kubejs:coal_fluid', [
        'create_tank_defenses:coal_fluid',
        'create_tank_defenses:flowing_coal_fluid'
    ]);
});

// ===== 卓越前线 0.8.9：研究站燃料重平衡 =====
ServerEvents.tags('item', event => {
    // 清空 SBW 原版研究燃料标签
    event.removeAll('superbwarfare:research_fuel');

    // SBW 把普通煤炭粉 superbwarfare:coal_powder 错注册成了焦煤粉标签
    // forge:dusts/coal_coke，会使煤炭粉被焦煤配方误接受（例如电弧炉炼钢的
    // 焦煤粉输入、焦煤粉助剂）。移除该错误登记，并归入正确的煤炭粉标签。
    // 注意：只移除这一个物品，不影响 IE 的 immersiveengineering:dust_coke。
    event.remove('forge:dusts/coal_coke', 'superbwarfare:coal_powder');
    event.add('forge:dusts/coal', 'superbwarfare:coal_powder');

    // 【本包自用】炼钢/电解质用碳源：焦炭粉或石油焦粉皆可。
    // 刻意不把石油焦粉写进 forge:dusts/coal_coke，以免全局放宽焦炭粉语义
    // 而影响后续维护；只有下面两条明确指定的配方引用此标签：
    //   1) IE 搅拌机碳电解质（矿物倍增线，aluminum_ie_multiplication.js）
    //   2) 电弧炉 TNT 工业合成（trinitrotoluene_and_congealed_nitro.js）
    event.add('kubejs:blasting_carbon_sources', [
        '#forge:dusts/coal_coke',
        'immersivepetroleum:petcoke_dust'
    ]);

    // 让 Create: Tank Defenses 的焦煤兼容 Forge 通用焦煤配方。
    event.add('forge:coal_coke', 'create_tank_defenses:coke_coal');

    // IP 焦炭塔的固体输入只接受 Item Tag；该标签刻意仅包含普通煤炭，
    // 防止木炭或焦煤误匹配普通煤炭批次配方。
    event.add('kubejs:coker_coal', 'minecraft:coal');

    // 仅允许以下高价值材料作为研究燃料
    event.add('superbwarfare:research_fuel', [
        'alexscaves:amber_curiosity',
        'mekanism:pellet_polonium',
        'mekanism:pellet_plutonium',
        'alexscaves:radiant_essence',
        'alexscaves:pure_darkness',
        'spore:documents',
        'refinedstorage:64k_storage_part',
        'ae2:cell_component_64k',
        'appflux:core_64k'
    ]);
});

// ===== 琥珀粉碎配方重平衡 =====
ServerEvents.recipes(event => {
    // 移除 Create: Oppenheimered 原版：
    // 琥珀 -> 琥珀珍品
    event.remove({
        id: 'create_oppenheimered:crushing/amber_curiosity_from_crushing'
    });

    // 新配方：
    // 琥珀 -> 1 个 Pewen Sap（必出）
    //       + 20% 鹦鹉螺壳
    //       + 5% 琥珀珍品
    event.recipes.create.crushing([
        'alexscaves:pewen_sap',
        Item.of('minecraft:nautilus_shell').withChance(0.20),
        Item.of('alexscaves:amber_curiosity').withChance(0.01)
    ], 'alexscaves:amber')
    .id('kubejs:crushing/amber_rebalanced');
});

// ===== 待办 26：污染视觉防护目镜 =====
ServerEvents.tags('item', event => {
    // 两种目镜都装备在 Curios 头部槽。
    event.add('curios:head', [
        'kubejs:pollution_visual_filter',
        'kubejs:advanced_pollution_visual_filter'
    ]);

    // 基础目镜的透明防护材料只允许这两种高等级玻璃。
    event.add('kubejs:pollution_visual_filter_glass', [
        'mekanismgenerators:reactor_glass',
        'alexscaves:depth_glass'
    ]);

    // 面罩输入不使用通用 tag；四种合法面罩在配方文件中逐条注册。
});

// ===== 污染过滤材料：碱性滤材输入 =====
ServerEvents.tags('item', event => {
    // 两种石灰岩都属于碳酸钙体系，允许在碱性滤网配方中混用。
    event.add('kubejs:alkaline_filter_materials', [
        'alexscaves:limestone',
        'create:limestone'
    ]);
});

// ===== 抗腐蚀静电滤床：可替换膜材 =====
ServerEvents.tags('item', event => {
    // 幻翼膜与菌染类器官膜在 5x5 升级配方中完全等价，可任意混用。
    event.add('kubejs:corrosion_filter_membranes', [
        'minecraft:phantom_membrane',
        'spore:organoid_membrane'
    ]);
});


// ===== 铝加工跨模组兼容 =====
ServerEvents.tags('item', event => {
    // Create Tank Defenses 的粗铝纳入 Forge 通用粗铝标签，供 Mekanism / 其他科技线统一识别。
    event.add('forge:raw_materials/aluminum', 'create_tank_defenses:raw_aluminum');

    // Create Tank Defenses 的粗铝块纳入 Forge 通用粗铝块标签。
    event.add('forge:storage_blocks/raw_aluminum', 'create_tank_defenses:raw_aluminum_block');
});
