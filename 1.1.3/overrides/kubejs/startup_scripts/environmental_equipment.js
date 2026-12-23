// priority: 0
// 文件名: startup_scripts/30_environmental_equipment.js
// 内容: 手持环境治理装备、消耗型裂解装置与固定防化设施
// [DSH-Agent] 2026-09-24 改1次 —— 提醒：本文件用 KubeJS 注册的**方块**已全部加入 Create 扳手回收标签
//   （`create:wrench_pickup`，见 kubejs/data/create/tags/blocks/wrench_pickup.json）。
//   **以后在这里新增方块时，请重跑 `node kubejs/docs/generate_kubejs_block_tag.js`**，
//   或在那个 JSON 的 values 里手工补一行，否则新方块不会被扳手"潜行+右键"回收。
//   Reminder: KubeJS blocks are wrench-pickup-able via the Create tag; after adding a block here,
//   re-run `node kubejs/docs/generate_kubejs_block_tag.js` (or append the id to that JSON).

StartupEvents.registry('item', event => {
    // ==========================================
    // 环境塑性器
    // ==========================================
    event.create('reusable_terraformer_sil')
        .displayName('复用性环境灭杀器')
        .maxDamage(25)
        .texture('kubejs:item/reusable_terraformer_sil')
        .tooltip('§7右键释放高能脉冲，将周围 16 格内的真菌感染替换为幽匿感染。')
        .tooltip('§c警告：频繁使用可能导致环境重载卡顿。');

    event.create('reusable_terraformer_sil_assembly')
        .displayName('组装中的复用型环境灭杀器')
        .maxStackSize(1)
        .texture('kubejs:item/reusable_terraformer_sil_assembly')
        .tooltip('§o(该物品处于组装阶段，需进一步合成以激活功能)');

    event.create('reusable_terraformer')
        .displayName('复用性环境塑性器')
        .maxDamage(50)
        .texture('kubejs:item/reusable_terraformer')
        .tooltip('§7右键释放高能脉冲，清除周围 16 格内的真菌感染。')
        .tooltip('§c警告：频繁使用可能导致环境重载卡顿。');

    // ==========================================
    // 便携式防化设备
    // ==========================================
    event.create('portable_gas_scrubber')
        .displayName('§b便携式气动洗刷器')
        .maxDamage(16)
        .maxStackSize(1)
        .texture('kubejs:item/portable_gas_scrubber')
        .tooltip('§7[便携防化设备]')
        .tooltip('§7利用微型气流涡轮，瞬间吸附清理周围 (半径4格) 的常规污染。')
        .tooltip('§c警告：常规物理滤网无法阻隔高危生化孢子。')
        .tooltip('§8每次启动固定消耗耐久。');

    event.create('cryogenic_spore_sweeper')
        .displayName('§b便携式液氮抑制器')
        .maxDamage(8)
        .maxStackSize(1)
        .texture('kubejs:item/cryogenic_spore_sweeper')
        .tooltip('§7[生化抑制设备]')
        .tooltip('§7通过绝热膨胀瞬间释放强效低温液氮射流。')
        .tooltip('§7彻底冻结并粉碎周围 (半径8格) 的高危变异孢子云。')
        .tooltip('§8每次启动固定消耗耐久。');

    event.create('base_portable_gas_scrubber')
        .displayName('§e基地版便携式气动洗刷器')
        .maxDamage(64)
        .maxStackSize(1)
        .texture('kubejs:item/base_portable_gas_scrubber')
        .glow(true)
        .tooltip('§7[联合基地军用级防化设备]')
        .tooltip('§7利用大功率微型涡轮，瞬间吸附清理周围 (半径4格) 的常规污染。')
        .tooltip('§a智能伺服：仅在成功清理污染时才会消耗耐久。');

    event.create('base_cryogenic_spore_sweeper')
        .displayName('§e基地版便携式液氮抑制器')
        .maxDamage(64)
        .maxStackSize(1)
        .texture('kubejs:item/base_cryogenic_spore_sweeper')
        .glow(true)
        .tooltip('§7[联合基地军用级生化抑制设备]')
        .tooltip('§7通过绝热膨胀瞬间释放强效低温液氮射流，粉碎周围 (半径8格) 变异孢子云。')
        .tooltip('§a智能伺服：仅在命中并冻结孢子时才会消耗耐久。');

    // ==========================================
    // 污染视觉防护目镜（待办 26）
    // ==========================================
    event.create('pollution_visual_filter')
        .displayName('§b污染防护目镜')
        .maxStackSize(1)
        .texture('kubejs:item/pollution_visual_filter')
        .tooltip('§7[工业级污染视觉过滤设备]')
        .tooltip('§7装备于 Curios 头部槽后，消除 AdPother 污染雾对可视距离的压缩。')
        .tooltip('§8污染染色与空气污染粒子仍会保留，用于提示环境危险。')
        .tooltip('§c不会清除污染、不会降低区块污染计数，也不会移除任何状态效果。');

    event.create('advanced_pollution_visual_filter')
        .displayName('§6联合基地污染防护目镜')
        .maxStackSize(1)
        .texture('kubejs:item/advanced_pollution_visual_filter')
        .glow(true)
        .tooltip('§7[联合基地军用级视觉过滤设备]')
        .tooltip('§7装备于 Curios 头部槽后，完全屏蔽 AdPother 污染雾、雾染色与污染粒子。')
        .tooltip('§7屏蔽失明、黑暗、反胃、闪光、触电抖屏及模组状态效果的视野遮挡。')
        .tooltip('§e仅隐藏视觉表现：对应 Buff/Debuff 本体、持续时间、属性与伤害效果仍然存在。')
        .tooltip('§c不会清除世界污染，也不会改变区块污染计数。');

    event.create('incomplete_pollution_visual_filter')
        .displayName('§7组装中的污染防护目镜')
        .maxStackSize(1)
        .texture('kubejs:item/incomplete_pollution_visual_filter')
        .tooltip('§8序列装配中间产物。');

    // ==========================================
    // 污染过滤材料（待办 27 前置：原生 Filter Material 体系）
    // ==========================================
    event.create('activated_carbon')
        .displayName('§8活性炭')
        .maxStackSize(64)
        .texture('layer0', 'minecraft:item/charcoal')
        .color(0, 0x202020)
        .glow(true)
        .tooltip('§7[高比表面积吸附材料]')
        .tooltip('§7可直接作为 AdPother 过滤材料：§8Carbon 96 §7/ §eSulfur 64。')
        .tooltip('§8无法过滤 Dust 或 Spore。');

    event.create('universal_filter_mesh')
        .displayName('§f通用滤网')
        .maxStackSize(64)
        .texture('kubejs:item/universal_filter_mesh')
        .glow(true)
        .tooltip('§7[通用工业滤材]')
        .tooltip('§8Carbon 48 §7/ §fDust 64 §7/ §eSulfur 32 §7/ §4Spore 64')
        .tooltip('§7可继续改装为专用高容量滤网。');

    event.create('cryogenic_biomass_filter_mesh')
        .displayName('§b低温生物质滤网')
        .maxStackSize(64)
        .texture('kubejs:item/cryogenic_biomass_filter_mesh')
        .glow(true)
        .tooltip('§7[低温生化捕获滤材]')
        .tooltip('§4Spore 256')
        .tooltip('§7吸附饱和后回收为 §dSpore Biomass§7。');

    event.create('sticky_filter_mesh')
        .displayName('§6粘性滤网')
        .maxStackSize(64)
        .texture('kubejs:item/sticky_filter_mesh')
        .glow(true)
        .tooltip('§7[树脂粘附滤材]')
        .tooltip('§8Carbon 192 §7/ §fDust 256')
        .tooltip('§7无法过滤 Sulfur 或 Spore。');

    event.create('magnetic_filter_mesh')
        .displayName('§d磁性滤网')
        .maxStackSize(64)
        .texture('kubejs:item/magnetic_filter_mesh')
        .glow(true)
        .tooltip('§7[钕磁颗粒捕获滤材]')
        .tooltip('§fDust 1024')
        .tooltip('§7专用于大规模工业粉尘治理。');

    event.create('alkaline_filter_mesh')
        .displayName('§e碱性滤网')
        .maxStackSize(64)
        .texture('kubejs:item/alkaline_filter_mesh')
        .glow(true)
        .tooltip('§7[碳酸盐碱性脱硫滤材]')
        .tooltip('§eSulfur 512')
        .tooltip('§7使用石灰岩体系中和并固定硫污染。');


    event.create('molecular_sieve_filter_mesh')
        .displayName('§b分子筛滤网')
        .maxStackSize(64)
        .texture('kubejs:item/molecular_sieve_filter_mesh')
        .glow(true)
        .tooltip('§7[铝硅酸盐分子筛滤材]')
        .tooltip('§8Carbon 384 §7/ §eSulfur 256')
        .tooltip('§7以石英与铝粉构成的多孔筛孔选择性吸附酸性气体。');

    event.create('toxic_polymer_membrane_filter_mesh')
        .displayName('§5毒化聚合物膜滤网')
        .maxStackSize(64)
        .texture('kubejs:item/toxic_polymer_membrane_filter_mesh')
        .glow(true)
        .tooltip('§7[毒化洞穴耐腐蚀聚合物膜]')
        .tooltip('§8Carbon 192 §7/ §eSulfur 512')
        .tooltip('§7偏重酸性含硫气体分离，同时保留一定碳污染吸附能力。');

    event.create('biological_sponge_filter_mesh')
        .displayName('§a生物海绵滤网')
        .maxStackSize(64)
        .texture('kubejs:item/biological_sponge_filter_mesh')
        .glow(true)
        .tooltip('§7[渊海多孔生物滤材]')
        .tooltip('§fDust 512 §7/ §4Spore 512')
        .tooltip('§7利用高孔隙生物组织同时截留颗粒物与孢子气溶胶。');

    // ==========================================
    // 消耗型裂解装置
    // ==========================================
    event.create('area_pollution_cracker')
        .displayName('§a区域污染裂解装置')
        .maxStackSize(64)
        .texture('kubejs:item/area_pollution_cracker')
        .glow(true)
        .tooltip('§7[消耗型环境净化装置]')
        .tooltip('§7右键瞬间裂解你所在区块内的所有常规污染方块与实体。')
        .tooltip('§c警告：该装置对高危变异孢子云无效。')
        .tooltip('§8使用后消耗。');

    event.create('area_infection_cracker')
        .displayName('§a区域感染裂解装置')
        .maxStackSize(64)
        .texture('kubejs:item/area_infection_cracker')
        .glow(true)
        .tooltip('§7[消耗型生化净化装置]')
        .tooltip('§7右键瞬间裂解你所在区块内的所有污染实体与高危变异孢子云。')
        .tooltip('§8使用后消耗。');

    event.create('wide_area_waste_cleanup_device')
        .displayName('§a广域垃圾清理装置')
        .maxStackSize(16)
        .texture('kubejs:item/wide_area_waste_cleanup_device')
        .glow(true)
        .tooltip('§7[一次性服务器维护装置]')
        .tooltip('§7右键启动，§e15 秒§7后清理所有已加载维度中的掉落物。')
        .tooltip('§7同时清理 Spore 的全部§c支离破碎的灾厄之躯§7。')
        .tooltip('§8生存模式消耗一个；创造模式不消耗。');
});

StartupEvents.registry('block', event => {
    // ==========================================
    // 固定环境治理设施
    // ==========================================
    event.create('area_denial_device')
        .displayName('§6区域拒止装置')
        .soundType('metal')
        .mapColor('metal')
        .hardness(5.0)
        .resistance(10.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/area_denial_device')
        .item(i => {
            i.tooltip('§7[区块防御系统]');
            i.tooltip('§7部署后将当前区块 (16x16) 注册为安全区。');
            i.tooltip('§7拦截大部分低阶变异实体的生成，并周期性裂解区块内的高危孢子云。');
            i.tooltip('§c警告：无法拦截首领级变异体。');
        });

    event.create('non_combatant_barrier')
        .displayName('§6非战斗人员屏障')
        .soundType('metal')
        .mapColor('metal')
        .hardness(5.0)
        .resistance(10.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/non_combatant_barrier')
        .item(i => {
            i.tooltip('§7[平民庇护设施]');
            i.tooltip('§7展开区域力场，为附近 (半径 8 格) 的村民与流浪商人提供最高级别的抗性加成。');
            i.tooltip('§a在恶劣的交战区保护非战斗人员免受物理与生化波及。');
        });

    event.create('spore_purifier')
        .displayName('§b脉冲净化仓')
        .mapColor('metal')
        .hardness(2.0)
        .tagBlock('minecraft:mineable/pickaxe')
        .soundType('netherite_block')
        .lightLevel(1.0)
        .textureAll('kubejs:block/sporecleanblock')
        .item(i => {
            i.tooltip('§7[高频净化设施]');
            i.tooltip('§7依靠内部的脉冲发生器工作');
            i.tooltip('§7部署后可清除周围生物体内的真菌感染。');
        });

    event.create('area_spore_absorber')
        .displayName('§d区域孢子吸纳器')
        .soundType('metal')
        .mapColor('metal')
        .hardness(5.0)
        .resistance(10.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/area_spore_absorber')
        .item(i => {
            i.tooltip('§7[区块生化吸附装置]');
            i.tooltip('§7周期性吸收当前区块内的所有高危孢子云。');
            i.tooltip('§e工作条件：正上方不能有任何方块遮挡。');
        });

    event.create('industrial_purification_tower')
        .displayName('§a重型阵列净化塔')
        .soundType('metal')
        .mapColor('metal')
        .hardness(5.0)
        .resistance(1200.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/industrial_purification_tower')
        .item(i => {
            i.tooltip('§7[固定净化阵列]');
            i.tooltip('§7依靠强大的内部负压泵工作。');
            i.tooltip('§7放置后，每隔一段时间自动清理所在区块的常规污染。');
            i.tooltip('§b同时冻结并清除区块内的 Spore 支援孢气。');
        });
    event.create('electrostatic_filter_bed_scarlet')
        .displayName('§c静电滤床—赤钕')
        .mapColor('metal')
        .soundType('metal')
        .hardness(4.0)
        .resistance(25.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/electrostatic_filter_bed_scarlet')
        .item(i => {
            i.tooltip('§7直接接触 §8Carbon§7或§fDust §7时，会转化极性并消耗污染。');
            i.tooltip('§eSulfur §7与§dSpore Cloud §7会损坏滤床。');
        });

    event.create('electrostatic_filter_bed_azure')
        .displayName('§b静电滤床—青钕')
        .mapColor('metal')
        .soundType('metal')
        .hardness(4.0)
        .resistance(25.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/electrostatic_filter_bed_azure')
        .item(i => {
            i.tooltip('§7直接接触 §8Carbon§7或§fDust §7时，会转化极性并消耗污染。');
            i.tooltip('§eSulfur §7与§dSpore Cloud §7会损坏滤床。');
        });

    event.create('corrosion_resistant_electrostatic_filter_bed_scarlet')
        .displayName('§6抗腐蚀静电滤床—赤钕')
        .mapColor('metal')
        .soundType('metal')
        .hardness(4.0)
        .resistance(25.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/corrosion_resistant_electrostatic_filter_bed_scarlet')
        .item(i => {
            i.tooltip('§7直接接触 §8Carbon§7、§fDust §7或 §eSulfur §7时，会转化极性并消耗污染。');
            i.tooltip('§dSpore Cloud §7不会与其发生反应。');
        });

    event.create('corrosion_resistant_electrostatic_filter_bed_azure')
        .displayName('§6抗腐蚀静电滤床—青钕')
        .mapColor('metal')
        .soundType('metal')
        .hardness(4.0)
        .resistance(25.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('kubejs:block/corrosion_resistant_electrostatic_filter_bed_azure')
        .item(i => {
            i.tooltip('§7直接接触 §8Carbon§7、§fDust §7或 §eSulfur §7时，会转化极性并消耗污染。');
            i.tooltip('§dSpore Cloud §7不会与其发生反应。');
        });

});
