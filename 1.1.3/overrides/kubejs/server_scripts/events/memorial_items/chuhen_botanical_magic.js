// priority: 0
// “chuhen的植物魔法”：用副手的原版花朵为 Mekanism 能量立方充能，并随机触发一种产能花效果。

const UDSD_CHUHEN_BOTANICAL_MAGIC = 'kubejs:chuhen_botanical_magic';
const UDSD_CHUHEN_BOTANICAL_MAGIC_COOLDOWN = 1200; // 60 秒
const UDSD_CHUHEN_FORGE_CAPABILITIES = Java.loadClass('net.minecraftforge.common.capabilities.ForgeCapabilities');
const UDSD_CHUHEN_ENERGY_CUBES = [
    'mekanism:basic_energy_cube',
    'mekanism:advanced_energy_cube',
    'mekanism:elite_energy_cube',
    'mekanism:ultimate_energy_cube',
    'mekanism:creative_energy_cube'
];

// 仅接受原版花朵；不用 forge 标签，避免把其他模组的花混入。
const UDSD_CHUHEN_VANILLA_FLOWERS = [
    'minecraft:dandelion', 'minecraft:poppy', 'minecraft:blue_orchid',
    'minecraft:allium', 'minecraft:azure_bluet', 'minecraft:red_tulip',
    'minecraft:orange_tulip', 'minecraft:white_tulip', 'minecraft:pink_tulip',
    'minecraft:oxeye_daisy', 'minecraft:cornflower', 'minecraft:lily_of_the_valley',
    'minecraft:wither_rose', 'minecraft:sunflower', 'minecraft:lilac',
    'minecraft:rose_bush', 'minecraft:peony', 'minecraft:torchflower',
    'minecraft:pitcher_plant'
];

const UDSD_CHUHEN_FOOD_REWARDS = [
    { id: 'minecraft:cake', count: 1 },
    { id: 'minecraft:carrot', count: 12 },
    { id: 'minecraft:baked_potato', count: 8 },
    { id: 'minecraft:cooked_beef', count: 4 },
    { id: 'minecraft:cooked_porkchop', count: 4 },
    { id: 'minecraft:cooked_chicken', count: 4 },
    { id: 'minecraft:cooked_cod', count: 4 },
    { id: 'minecraft:cooked_salmon', count: 4 },
    { id: 'minecraft:bread', count: 8 }
];

function udsdChuhenEnergyHandler(block) {
    try {
        var blockEntity = block.entity;
        if (!blockEntity) return null;
        return blockEntity
            .getCapability(UDSD_CHUHEN_FORGE_CAPABILITIES.ENERGY)
            .resolve()
            .orElse(null);
    } catch (error) {
        console.error('[chuhen的植物魔法] 无法取得能量立方的 FE 接口: ' + error);
        return null;
    }
}

function udsdChuhenSpawnPrimedTnt(level, x, y, z, delay) {
    level.server.scheduleInTicks(delay, () => {
        var tnt = level.createEntity('minecraft:tnt');
        if (!tnt) return;
        tnt.setPosition(x, y, z);
        tnt.mergeNbt({ Fuse: 80 });
        tnt.spawn();
    });
}

function udsdChuhenTriggerFlowerEffect(level, player, effectIndex) {
    if (effectIndex === 0) {
        player.give(Item.of('minecraft:charcoal', 32));
        player.setSecondsOnFire(10);
        player.statusMessage = Text.red('今天你遇到的是：火红莲！');
        return 0;
    }

    if (effectIndex === 1) {
        var reward = UDSD_CHUHEN_FOOD_REWARDS[
            Math.floor(Math.random() * UDSD_CHUHEN_FOOD_REWARDS.length)
        ];
        player.give(Item.of(reward.id, reward.count));
        // “饥饿 100”按玩家可见等级换算为放大器 99。
        player.potionEffects.add('minecraft:hunger', 600, 99, false, true);
        player.statusMessage = Text.lightPurple('今天你遇到的是：彼方兰！');
        return 0;
    }

    if (effectIndex === 2) {
        var x = Number(player.x);
        var y = Number(player.y);
        var z = Number(player.z);
        for (var index = 0; index < 4; index++) {
            udsdChuhenSpawnPrimedTnt(level, x, y, z, index * 10);
        }
        player.statusMessage = Text.gold('今天你遇到的是：热爆花！');
        return 0;
    }

    var levels = Math.max(0, Number(player.xpLevel));
    player.xp = 0;
    player.statusMessage = Text.aqua('今天你遇到的是：阿卡纳蔷薇！');
    return levels * 1000;
}

BlockEvents.rightClicked(event => {
    var level = event.level;
    var player = event.player;
    var block = event.block;
    var heldItem = event.item;

    if (!level || !player || !block || !heldItem || level.isClientSide()) return;
    if (String(heldItem.id) !== UDSD_CHUHEN_BOTANICAL_MAGIC) return;

    if (player.getCooldowns().isOnCooldown(heldItem.item)) {
        player.statusMessage = Text.yellow('植物魔法正在冷却');
        event.cancel();
        return;
    }

    if (UDSD_CHUHEN_ENERGY_CUBES.indexOf(String(block.id)) < 0) {
        player.statusMessage = Text.yellow('请对MEK能量立方使用');
        return;
    }

    var flowers = player.offHandItem;
    if (!flowers || UDSD_CHUHEN_VANILLA_FLOWERS.indexOf(String(flowers.id)) < 0 || Number(flowers.count) <= 0) {
        player.statusMessage = Text.yellow('缺少副手中的原版花朵');
        event.cancel();
        return;
    }

    var energyHandler = udsdChuhenEnergyHandler(block);
    if (!energyHandler) {
        player.statusMessage = Text.red('能量立方暂时无法接收能量');
        event.cancel();
        return;
    }

    var flowerCount = Number(flowers.count);
    flowers.shrink(flowerCount);

    var effectIndex = Math.floor(Math.random() * 4);
    var experienceEnergy = udsdChuhenTriggerFlowerEffect(level, player, effectIndex);
    var requestedEnergy = flowerCount * 5000 + experienceEnergy;
    energyHandler.receiveEnergy(Math.min(2147483647, requestedEnergy), false);

    player.getCooldowns().addCooldown(
        heldItem.item,
        UDSD_CHUHEN_BOTANICAL_MAGIC_COOLDOWN
    );

    level.playSound(null, block.x, block.y, block.z, 'minecraft:block.amethyst_block.chime', 'blocks', 1.0, 1.2);
    player.swing();
    event.cancel();
});

ItemEvents.rightClicked(UDSD_CHUHEN_BOTANICAL_MAGIC, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对MEK能量立方使用');
});

ItemEvents.entityInteracted(UDSD_CHUHEN_BOTANICAL_MAGIC, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对MEK能量立方使用');
});
