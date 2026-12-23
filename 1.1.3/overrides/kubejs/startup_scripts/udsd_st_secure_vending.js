// The terminal intentionally has no block entity or item capability. Native vending
// packets and pipes therefore cannot treat arbitrary inserted stacks as currency.
StartupEvents.registry('block', event => {
    event.create('st_secure_vending_machine')
        .displayName('炮塔售货机（安全交易终端）')
        .mapColor('metal')
        .soundType('metal')
        .hardness(3.0)
        .resistance(6.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('minecraft:block/iron_block');
});

// Convert loaded legacy inventories once instead of polling all blocks every tick.
ForgeEvents.onEvent('net.minecraftforge.event.level.ChunkEvent$Load', event => {
    const level = event.getLevel();
    if (level.isClientSide()) return;
    const chunk = event.getChunk();
    if (typeof chunk.getBlockEntities !== 'function') return;
    const positions = [];
    chunk.getBlockEntities().values().forEach(blockEntity => {
        positions.push(blockEntity.getBlockPos().immutable());
    });
    if (positions.length === 0) return;
    level.getServer().scheduleInTicks(1, () => {
        if (typeof global.udsdMigrateStVending !== 'function') return;
        positions.forEach(pos => global.udsdMigrateStVending(level, pos, null));
    });
});
