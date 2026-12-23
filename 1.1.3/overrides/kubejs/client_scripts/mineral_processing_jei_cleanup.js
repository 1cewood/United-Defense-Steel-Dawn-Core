// 文件名: client_scripts/mineral_processing_jei_cleanup.js
// 功能: 从 JEI 右侧原料列表隐藏矿物倍增线的工序中间物。
//
// 注意：JEI 1.20.1 不支持像 REI 那样把同类条目折叠成组，因此采用“仅隐藏原料
// 列表”的方式。配方本身没有删除；从粗矿、成品锭或机器用途进入配方页时，中间物
// 仍会在输入/输出槽中显示，也仍可点击继续追踪上下游。

const UDSD_MINERAL_PROCESSING_JEI_METALS = [
    'iron', 'copper', 'gold', 'osmium', 'tin', 'lead', 'uranium',
    'aluminum', 'zinc', 'nickel', 'titanium', 'silver', 'tungsten'
];

const udsdMineralProcessingJeiItemIds = metal => [
    `acid_washed_raw_${metal}`,
    `enriched_raw_${metal}`,
    `aggregated_acid_washed_raw_${metal}`,
    `${metal}_cathode_intermediate`,
    `water_washed_${metal}_cathode_cake`,
    `polluted_${metal}_cathode_cake`,
    `crushed_water_washed_${metal}_cathode_cake`,
    `hot_water_washed_${metal}_cathode_cake`,
    `deep_washed_${metal}_cathode_cake`,
    `crushed_deep_washed_${metal}_cathode_cake`
];

const udsdMineralProcessingJeiFluidIds = metal => [
    `${metal}_mineral_gel`,
    `sulfurized_${metal}_gel`,
    metal === 'aluminum' ? 'carbon_alumina_electrolyte' : `carbon_${metal}_electrolyte`,
    `cathode_${metal}_mineral_gel`,
    `raw_${metal}_catholyte`,
    `purified_${metal}_catholyte`,
    `dilute_${metal}_cathode_liquor`,
    `loaded_${metal}_extract`,
    `semi_purified_${metal}_liquor`,
    `ultrapure_${metal}_electrolyte`,
    `molten_${metal}_concentrate`
];

JEIEvents.hideItems(event => {
    UDSD_MINERAL_PROCESSING_JEI_METALS.forEach(metal => {
        udsdMineralProcessingJeiItemIds(metal)
            .forEach(id => event.hide(`kubejs:${id}`));

        // JEI 会把自动生成的流体桶同时当普通物品列出，需要与流体条目一起隐藏。
        udsdMineralProcessingJeiFluidIds(metal)
            .forEach(id => event.hide(`kubejs:${id}_bucket`));
    });

    event.hide('kubejs:fluoride_waste_water_bucket');
});

JEIEvents.hideFluids(event => {
    UDSD_MINERAL_PROCESSING_JEI_METALS.forEach(metal => {
        udsdMineralProcessingJeiFluidIds(metal)
            .forEach(id => event.hide(`kubejs:${id}`));
    });

    event.hide('kubejs:fluoride_waste_water');
});
