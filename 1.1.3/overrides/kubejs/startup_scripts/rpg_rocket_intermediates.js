// Create 序列装配使用的 RPG 火箭中间产物。

StartupEvents.registry('item', event => {
    event.create('incomplete_rpg_rocket_standard')
        .displayName('加工中的RPG标准火箭')
        .texture('superbwarfare:item/rpg_rocket_standard')
        .maxStackSize(64)
        .tooltip('§8RPG标准火箭序列装配中间产物。');

    event.create('incomplete_rpg_rocket_tbg')
        .displayName('加工中的RPG温压火箭')
        .texture('superbwarfare:item/rpg_rocket_tbg')
        .maxStackSize(64)
        .tooltip('§8RPG温压火箭序列装配中间产物。');
});
