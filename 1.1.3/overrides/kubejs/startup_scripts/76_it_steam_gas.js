// PRC cannot output a Forge fluid directly, so this gas is the 1:1 chemical
// form of Immersive Technology steam. The 160:1 balance conversion itself is
// performed by the PRC recipes in immersive_technology_integration.js.
StartupEvents.registry('mekanism:gas', event => {
    event.create('it_steam')
        .displayName('IT 蒸汽（气态）')
        .color(0xDCEAF2)
        .barColor(0xDCEAF2)
        .hide();
});
