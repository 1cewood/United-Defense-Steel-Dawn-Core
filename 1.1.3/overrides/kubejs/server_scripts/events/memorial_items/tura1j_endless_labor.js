// priority: 0
// “Tura1J的无尽劳作”：复制原版花草，或从原版农作物中无损取得 1 个产物。

const UDSD_TURA1J_ENDLESS_LABOR = 'kubejs:tura1j_endless_labor';

// 不在 minecraft:flowers 标签内、但属于原版“花草”范畴的方块。
const UDSD_TURA1J_GRASS_PRODUCTS = {
    'minecraft:grass': 'minecraft:grass',
    'minecraft:tall_grass': 'minecraft:tall_grass',
    'minecraft:fern': 'minecraft:fern',
    'minecraft:large_fern': 'minecraft:large_fern',
    'minecraft:dead_bush': 'minecraft:dead_bush',
    'minecraft:seagrass': 'minecraft:seagrass',
    'minecraft:tall_seagrass': 'minecraft:seagrass',
    'minecraft:crimson_roots': 'minecraft:crimson_roots',
    'minecraft:warped_roots': 'minecraft:warped_roots',
    'minecraft:nether_sprouts': 'minecraft:nether_sprouts',
    'minecraft:hanging_roots': 'minecraft:hanging_roots'
};

// 原版作物方块到“1 个产物”的明确映射。取得产物不会改变作物或生长阶段。
const UDSD_TURA1J_CROP_PRODUCTS = {
    'minecraft:wheat': 'minecraft:wheat',
    'minecraft:carrots': 'minecraft:carrot',
    'minecraft:potatoes': 'minecraft:potato',
    'minecraft:beetroots': 'minecraft:beetroot',
    'minecraft:nether_wart': 'minecraft:nether_wart',
    'minecraft:cocoa': 'minecraft:cocoa_beans',
    'minecraft:sweet_berry_bush': 'minecraft:sweet_berries',
    'minecraft:melon_stem': 'minecraft:melon',
    'minecraft:attached_melon_stem': 'minecraft:melon',
    'minecraft:pumpkin_stem': 'minecraft:pumpkin',
    'minecraft:attached_pumpkin_stem': 'minecraft:pumpkin',
    'minecraft:sugar_cane': 'minecraft:sugar_cane',
    'minecraft:cactus': 'minecraft:cactus',
    'minecraft:bamboo': 'minecraft:bamboo',
    'minecraft:torchflower_crop': 'minecraft:torchflower',
    'minecraft:pitcher_crop': 'minecraft:pitcher_plant'
};

function udsdTura1jRewardForBlock(block) {
    const blockId = String(block.id);

    if (Object.prototype.hasOwnProperty.call(UDSD_TURA1J_CROP_PRODUCTS, blockId)) {
        return UDSD_TURA1J_CROP_PRODUCTS[blockId];
    }

    if (Object.prototype.hasOwnProperty.call(UDSD_TURA1J_GRASS_PRODUCTS, blockId)) {
        return UDSD_TURA1J_GRASS_PRODUCTS[blockId];
    }

    // 所有原版花卉（含大小花、凋零玫瑰、樱花花瓣等）复制自身。
    if (block.hasTag('minecraft:flowers') && blockId.startsWith('minecraft:')) {
        return blockId;
    }

    return null;
}

function udsdTura1jMaybeSpawnMound(level, block) {
    if (Math.random() >= 0.10) return;

    const mound = level.createEntity('spore:mound');
    if (!mound) return;

    mound.setPosition(
        Number(block.x) + 0.5,
        Number(block.y) + 1.0,
        Number(block.z) + 0.5
    );
    mound.customName = Text.of('我怎么会种出这个');
    // 隐身期间不显示悬浮名称，确保视觉上完全隐身；效果结束后再显示名称。
    mound.customNameVisible = false;
    mound.spawn();

    // 在肉囊最终生成属性的基础上额外增加 100 点最大生命，并立即补满。
    const maxHealth = mound.getAttribute('minecraft:generic.max_health');
    if (maxHealth) {
        maxHealth.setBaseValue(Number(maxHealth.getBaseValue()) + 100.0);
        mound.setHealth(mound.getMaxHealth());
    }

    // 30 秒完全隐身：不显示药水粒子。
    mound.potionEffects.add('minecraft:invisibility', 600, 0, false, false);

    level.server.scheduleInTicks(600, () => {
        if (mound.isAlive()) mound.customNameVisible = true;
    });
}

BlockEvents.rightClicked(event => {
    const level = event.level;
    const player = event.player;
    const block = event.block;
    const heldItem = event.item;

    if (!level || !player || !block || !heldItem || level.isClientSide()) return;
    if (String(heldItem.id) !== UDSD_TURA1J_ENDLESS_LABOR) return;

    const rewardId = udsdTura1jRewardForBlock(block);
    if (!rewardId) {
        player.statusMessage = Text.yellow('请对原版花草或农作物使用');
        return;
    }

    player.give(Item.of(rewardId));
    udsdTura1jMaybeSpawnMound(level, block);
    player.swing();

    // 成功使用时阻止目标方块的原生右键逻辑，避免同时采摘浆果等作物。
    event.cancel();
});

// 右键空气或实体均不满足本物品的使用条件。
ItemEvents.rightClicked(UDSD_TURA1J_ENDLESS_LABOR, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对原版花草或农作物使用');
});

ItemEvents.entityInteracted(UDSD_TURA1J_ENDLESS_LABOR, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对原版花草或农作物使用');
});
