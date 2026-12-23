// priority: 75
// Registers the concentrated volcanic melt produced by Immersive Technology.
// Registry changes require a full game/server restart; /reload is not enough.

StartupEvents.registry('fluid', event => {
    event.create('viscous_lava')
        .displayName('粘稠岩浆')
        .stillTexture('minecraft:block/lava_still')
        .flowingTexture('minecraft:block/lava_flow')
        .bucketColor(0xFF6A00)
        // Match vanilla lava's Forge fluid attributes.
        .luminosity(15)
        .density(3000)
        .temperature(1300)
        .viscosity(6000);
});

StartupEvents.registry('item', event => {
    event.create('volcanic_metal_concentrate')
        .displayName('火山金属浓缩物')
        .texture('kubejs:item/volcanic_metal_concentrate')
        .tooltip('§7从粘稠岩浆中富集的多金属混合物，可粉碎或酸浸分选。');

    event.create('acid_leached_volcanic_metal_concentrate')
        .displayName('酸浸火山金属浓缩物')
        .texture('kubejs:item/acid_leached_volcanic_metal_concentrate')
        .tooltip('§7火山金属浓缩物经酸液浸出后的贵金属富集物。');

    // 冷却岩浆结核：粘稠岩浆被氧气氧化、并由焦炭固定的固态中间产物。
    // 它随后在锇压缩机中与锇气体结合，重结晶为强化黑曜石粉。
    // 命名注意：本阶段尚未接触锇，因此不能叫“锇化…”；锇在第二步才引入。
    // 设计意图：把原先"直接消耗锇气体"的单步配方拆成两步，
    // 使难产的锇气体单次消耗量可控。
    event.create('cooled_magma_nodule')
        .displayName('§8冷却岩浆结核')
        .texture('kubejs:item/cooled_magma_nodule')
        .maxStackSize(64)
        .tooltip('§7粘稠岩浆经氧气氧化、焦炭固定后形成的玄武质结核。')
        .tooltip('§7尚不稳定，需要在锇压缩机中与锇气体结合才能重结晶。');
});
