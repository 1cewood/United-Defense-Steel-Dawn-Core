StartupEvents.registry('fluid', event => {
    event.create('aluminum_slurry')
        .displayName('含铝泥浆')
        .thickTexture(0x91543A)
        .bucketColor(0x91543A);

    event.create('aluminum_filtrate')
        .displayName('含铝滤液')
        .thinTexture(0xD4A878)
        .bucketColor(0xD4A878);

    event.create('aluminum_concentrate')
        .displayName('含铝浓液')
        .thickTexture(0xAD7445)
        .bucketColor(0xAD7445);
});
