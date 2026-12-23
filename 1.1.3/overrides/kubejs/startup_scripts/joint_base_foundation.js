// priority: 0
const UDSD_JOINT_FOUNDATION_INSTRUMENT = Java.loadClass('net.minecraft.world.level.block.state.properties.NoteBlockInstrument');

StartupEvents.registry('block', event => {
    event.create('joint_base_reinforced_concrete_foundation')
        .displayName('联合基地钢混凝土地基单元')
        .hardness(-1)
        .resistance(3600000)
        .opaque(true)
        .fullBlock(true)
        .stoneSoundType()
        .mapColor('stone')
        .instrument(UDSD_JOINT_FOUNDATION_INSTRUMENT.BASEDRUM)
        .noValidSpawns(true)
        .noDrops()
        // 保留方块物品（和基岩一致）：物品图标由方块模型生成，不需要单独的 item 贴图。
        .textureAll('kubejs:block/joint_base_reinforced_concrete_foundation')
        .tagBlock('minecraft:dragon_immune')
        .tagBlock('minecraft:wither_immune')
        .tagBlock('create:non_movable');
});

StartupEvents.registry('item', event => {
    event.create('joint_base_mainline_foundation_deployer')
        .displayName('联合基地主防线地基铺设器')
        .texture('kubejs:item/joint_base_mainline_foundation_deployer')
        .glow(true)
        .maxStackSize(1)
        .tooltip('§c仅个人大师难度可使用。')
        .tooltip('§7右键：处理当前 16×16 标准区块。')
        .tooltip('§7从世界最低高度至 Y=64 填充联合基地钢混凝土地基。')
        .tooltip('§7Y=65 至使用者当前高度将被清空。')
        .tooltip('§7保留原有基岩和联合基地钢混凝土地基。')
        .tooltip('§c一次性战术工程设备。');
});
