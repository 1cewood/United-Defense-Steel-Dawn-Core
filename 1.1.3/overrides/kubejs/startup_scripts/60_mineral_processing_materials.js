// priority: 60
// 文件名: startup_scripts/60_mineral_processing_materials.js
// 功能: Create 多级矿物倍增线的酸洗/富集中间产物、矿物凝胶、聚合凝胶与电解凝胶
// 注意: 本文件新增物品与流体，修改后需要完整重启客户端/服务器，/reload 无法注册新内容。

const UDSD_MINERAL_PROCESSING_MATERIALS = [
    { id: 'iron',     cn: '铁', washed: 0xA9C86C, enriched: 0xC7D883, polymerized: 0xAFCB73, electrolyzed: 0xA7E1B8 },
    { id: 'copper',   cn: '铜', washed: 0xB9C862, enriched: 0xD0D67A, polymerized: 0xBECE6A, electrolyzed: 0xB5E0AC },
    { id: 'gold',     cn: '金', washed: 0xD4D46B, enriched: 0xE4DF80, polymerized: 0xD6D875, electrolyzed: 0xD0EBB5 },
    { id: 'osmium',   cn: '锇', washed: 0x9FCB86, enriched: 0xB8D99B, polymerized: 0xA8CF8F, electrolyzed: 0xA8E5CF },
    { id: 'tin',      cn: '锡', washed: 0xC4D58B, enriched: 0xD7E2A2, polymerized: 0xC8D997, electrolyzed: 0xC4EAD5 },
    { id: 'lead',     cn: '铅', washed: 0xA6B95F, enriched: 0xBEC875, polymerized: 0xAEBE69, electrolyzed: 0xA9D9B4 },
    { id: 'uranium',  cn: '铀', washed: 0x9FC74C, enriched: 0xB8D366, polymerized: 0xA5C957, electrolyzed: 0x9BE39C },
    { id: 'aluminum', cn: '铝', washed: 0xCAD88A, enriched: 0xE1E7B0, polymerized: 0xCADB95, electrolyzed: 0xC7F0D8 },
    { id: 'zinc',     cn: '锌', washed: 0xB9D47A, enriched: 0xC8E091, polymerized: 0xBDD682, electrolyzed: 0xB6E9C7 },
    { id: 'nickel',   cn: '镍', washed: 0xAFCB63, enriched: 0xC0D778, polymerized: 0xB2CA70, electrolyzed: 0xA7E1B9 },
    { id: 'titanium', cn: '钛', washed: 0xD6CF76, enriched: 0xE5DA91, polymerized: 0xD8D184, electrolyzed: 0xD0EBC8 },
    { id: 'silver',   cn: '银', washed: 0xD5DEA0, enriched: 0xE8EBC0, polymerized: 0xDCE5AD, electrolyzed: 0xDCF5E5 },
    { id: 'tungsten', cn: '钨', washed: 0xC8B77A, enriched: 0xDDD09A, polymerized: 0xC9BC87, electrolyzed: 0xC5E0CE }
];

const UDSD_IE_MULTIPLICATION_FLUIDS = material => [
    // 硫化凝胶：矿物凝胶与硫粉在 IE 搅拌机中的中间产物。
    // 它的存在只为把"凝胶 + 硫粉 + 碳源"这条双固体配方拆成两条单固体配方，
    // 让每台搅拌机在任何时刻只接受一种粉末，避免缺料时另一种粉堵满 8 个物品槽。
    {
        id: `sulfurized_${material.id}_gel`,
        name: `硫化${material.cn}凝胶`,
        color: material.enriched
    },
    {
        id: material.id === 'aluminum' ? 'carbon_alumina_electrolyte' : `carbon_${material.id}_electrolyte`,
        name: material.id === 'aluminum' ? '含碳氧化铝电解质' : `含碳${material.cn}电解质`,
        color: material.washed
    },
    {
        id: `cathode_${material.id}_mineral_gel`,
        name: `阴极${material.cn}矿物凝胶`,
        color: material.electrolyzed
    },
    { id: `raw_${material.id}_catholyte`, name: `粗${material.cn}阴极液`, color: material.enriched },
    { id: `purified_${material.id}_catholyte`, name: `高纯${material.cn}阴极液`, color: material.electrolyzed },
    { id: `dilute_${material.id}_cathode_liquor`, name: `稀${material.cn}阴极液`, color: material.washed },
    { id: `loaded_${material.id}_extract`, name: `载${material.cn}萃取液`, color: material.polymerized },
    { id: `semi_purified_${material.id}_liquor`, name: `半纯化${material.cn}溶液`, color: material.enriched },
    { id: `ultrapure_${material.id}_electrolyte`, name: `超纯${material.cn}电解液`, color: material.electrolyzed },
    { id: `molten_${material.id}_concentrate`, name: `熔融${material.cn}精矿`, color: material.enriched }
];

StartupEvents.registry('item', event => {
    // Create does not provide a zinc dust item. Keep a dedicated compatibility
    // powder so every mineral-gel route can share the same powder/press endpoint.
    event.create('zinc_dust')
        .displayName('锌粉')
        .texture('immersiveengineering:item/metal_dust_iron')
        .color(0, 0xB9D47A)
        .maxStackSize(64)
        .tooltip('§7由矿物凝胶或熔融锌精矿回收，可在 IE 金属冲压机中压制为锌锭。');

    UDSD_MINERAL_PROCESSING_MATERIALS.forEach(material => {
        // 酸洗粗矿：使用矿物本色的独立粗矿贴图。
        event.create(`acid_washed_raw_${material.id}`)
            .displayName(`§a酸洗${material.cn}粗矿`)
            .texture(`kubejs:item/acid_washed_raw_${material.id}`)
            .maxStackSize(64)
            .tooltip('§7硫酸预处理后的粗矿，是各级矿物增产线的共同中间产物。');

        // 富集粗矿：同族母版，以亮度和酸洗阶段区分。
        event.create(`enriched_raw_${material.id}`)
            .displayName(`§e富集${material.cn}粗矿`)
            .texture(`kubejs:item/enriched_raw_${material.id}`)
            .maxStackSize(64)
            .tooltip('§7经煤油萃取富集的粗矿，可进一步制成矿物凝胶。');

        // 聚合酸洗粗矿：把 8 个酸洗粗矿捆绑成一个可整批处理的单元。
        // 仅用于解决"上游批量制、下游单件制"的节拍失衡，见 server_scripts/recipes/mineral_processing.js。
        event.create(`aggregated_acid_washed_raw_${material.id}`)
            .displayName(`§2聚合酸洗${material.cn}粗矿`)
            .texture(`kubejs:item/aggregated_acid_washed_raw_${material.id}`)
            .maxStackSize(64)
            .tooltip('§78 个酸洗粗矿的聚合单元。')
            .tooltip('§7用于绕过单件式灌注/逐件加工设备，整批完成富集工序。');

        event.create(`polymerized_${material.id}_mineral_gel`)
            .displayName(`§b聚合${material.cn}矿物凝胶`)
            .texture(`kubejs:item/polymerized_${material.id}_mineral_gel`)
            .maxStackSize(64)
            .tooltip('§7由 50 mB 矿物凝胶与木炭粉聚合形成，可送入充电器进行电化学处理。');

        event.create(`electrolyzed_${material.id}_mineral_gel`)
            .displayName(`§3电解${material.cn}矿物凝胶`)
            .texture(`kubejs:item/electrolyzed_${material.id}_mineral_gel`)
            .glow(true)
            .maxStackSize(64)
            .tooltip('§7高电势处理后的固态矿物凝胶，用于高级矿物增产工艺。');
    });

    UDSD_MINERAL_PROCESSING_MATERIALS.forEach(material => {
        [
            [`${material.id}_cathode_intermediate`, `${material.cn}阴极中间物`],
            [`water_washed_${material.id}_cathode_cake`, `蒸馏水洗${material.cn}阴极滤饼`],
            [`polluted_${material.id}_cathode_cake`, `污染${material.cn}阴极滤饼`],
            [`crushed_water_washed_${material.id}_cathode_cake`, `粉碎水洗${material.cn}阴极滤饼`],
            [`hot_water_washed_${material.id}_cathode_cake`, `热水洗${material.cn}阴极滤饼`],
            [`deep_washed_${material.id}_cathode_cake`, `深洗${material.cn}阴极滤饼`],
            [`crushed_deep_washed_${material.id}_cathode_cake`, `粉碎深洗${material.cn}阴极滤饼`]
        ].forEach(entry => {
            event.create(entry[0])
                .displayName(entry[1])
                .texture(`kubejs:item/${entry[0]}`);
        });
    });

});

StartupEvents.registry('fluid', event => {
    UDSD_MINERAL_PROCESSING_MATERIALS.forEach(material => {
        event.create(`${material.id}_mineral_gel`)
            .displayName(`${material.cn}矿物凝胶`)
            .thickTexture(material.polymerized)
            .bucketColor(material.polymerized);
    });

    UDSD_MINERAL_PROCESSING_MATERIALS.forEach(material => {
        UDSD_IE_MULTIPLICATION_FLUIDS(material).forEach(fluid => {
            event.create(fluid.id)
                .displayName(fluid.name)
                .thickTexture(fluid.color)
                .bucketColor(fluid.color);
        });
    });

    // 含氟废水：矿物倍增线电解坩埚（IE/IT 路线）排出的废电解质。
    // 电解质源自盐卤，而盐卤天然含氟；氟比氯更难放电，因此在电解过程中
    // 被浓缩在残液里而不是随氯气逸出，故这股废水是氟富集的。
    // 它独立于通用的 adpother 污染水，专门用于与钙源（骨粉）制备氟石。
    event.create('fluoride_waste_water')
        .displayName('含氟废水')
        .stillTexture('minecraft:block/water_still')
        .flowingTexture('minecraft:block/water_flow')
        .bucketColor(0x5FD9C4);
});

// PRC 只能输出物品或 MEK 化学品，不能直接输出流体。
// 因此 MEK 并行线先在 PRC 中生成等量的“雾化矿物凝胶”，再用旋转式冷凝机
// 1:1 转回与 Create/IE 线完全相同的矿物凝胶流体。
StartupEvents.registry('mekanism:gas', event => {
    UDSD_MINERAL_PROCESSING_MATERIALS.forEach(material => {
        event.create(`${material.id}_mineral_gel_vapor`)
            .displayName(`雾化${material.cn}矿物凝胶`)
            .color(material.polymerized)
            .barColor(material.polymerized)
            // MEK 化学品没有创造栏条目；hidden 只不将它注册到 JEI
            // 右侧原料列表，不会删除注册表或配方页中的输入/输出显示。
            .hide();
    });
});

// 这些物品与流体桶只是矿物倍增流水线中的工序载体，不应占满 KubeJS 创造栏。
// 这里只改变创造模式展示；注册表、配方和机器物流中的实际物品/流体完全保留。
// JEI 的对应清理在 client_scripts/mineral_processing_jei_cleanup.js 中完成。
StartupEvents.modifyCreativeTab('kubejs:tab', event => {
    UDSD_MINERAL_PROCESSING_MATERIALS.forEach(material => {
        [
            `acid_washed_raw_${material.id}`,
            `enriched_raw_${material.id}`,
            `aggregated_acid_washed_raw_${material.id}`,
            `${material.id}_cathode_intermediate`,
            `water_washed_${material.id}_cathode_cake`,
            `polluted_${material.id}_cathode_cake`,
            `crushed_water_washed_${material.id}_cathode_cake`,
            `hot_water_washed_${material.id}_cathode_cake`,
            `deep_washed_${material.id}_cathode_cake`,
            `crushed_deep_washed_${material.id}_cathode_cake`
        ].forEach(id => event.remove(`kubejs:${id}`));

        // KubeJS 流体会自动生成同名的桶物品，创造栏中需要移除的是桶。
        [`${material.id}_mineral_gel`]
            .concat(UDSD_IE_MULTIPLICATION_FLUIDS(material).map(fluid => fluid.id))
            .forEach(id => event.remove(`kubejs:${id}_bucket`));
    });

    event.remove('kubejs:fluoride_waste_water_bucket');
});
