// priority: 0
// “xhg的回到过去”：清理周围 3×3 区块，并召回一位来自过去的访客。

const UDSD_XHG_PAST_ITEM = 'kubejs:xhg_back_to_the_past';
const UDSD_XHG_PAST_AABB = Java.loadClass('net.minecraft.world.phys.AABB');

// 交易表全部直接写进这只流浪商人的 Offers，不经过全局流浪商人随机交易池。
const UDSD_XHG_PAST_TRADES = [
    { cost: 'minecraft:emerald', costCount: 10, result: 'superbwarfare:handgun_ammo_box', resultCount: 2 },
    { cost: 'minecraft:emerald', costCount: 16, result: 'superbwarfare:rifle_ammo_box', resultCount: 2 },
    { cost: 'minecraft:emerald', costCount: 16, result: 'superbwarfare:shotgun_ammo_box', resultCount: 2 },
    { cost: 'minecraft:emerald', costCount: 24, result: 'superbwarfare:sniper_ammo_box', resultCount: 2 },
    { cost: 'minecraft:emerald', costCount: 32, result: 'superbwarfare:heavy_ammo', resultCount: 48 },
    { cost: 'minecraft:emerald', costCount: 48, result: 'superbwarfare:small_shell_ap', resultCount: 48 },
    { cost: 'minecraft:emerald', costCount: 48, result: 'superbwarfare:large_shell_ap', resultCount: 12 },
    { cost: 'minecraft:bedrock', costCount: 64, result: 'superbwarfare:beast_bullet', resultCount: 1 }
];

function udsdXhgPastOfferNbt(definition) {
    return {
        buy: { id: definition.cost, Count: definition.costCount },
        sell: { id: definition.result, Count: definition.resultCount },
        uses: 0,
        maxUses: 12,
        rewardExp: false,
        xp: 0,
        priceMultiplier: 0.0,
        specialPrice: 0,
        demand: 0
    };
}

function udsdXhgPastSpawnTrader(level, x, y, z) {
    let recipes = [];
    for (let i = 0; i < UDSD_XHG_PAST_TRADES.length; i++) {
        recipes.push(udsdXhgPastOfferNbt(UDSD_XHG_PAST_TRADES[i]));
    }

    let trader = level.createEntity('minecraft:wandering_trader');
    if (!trader) throw new Error('无法创建 minecraft:wandering_trader');

    trader.setPosition(x, y, z);
    trader.setCustomName(Text.of('来自过去的村民'));
    trader.setCustomNameVisible(true);
    trader.mergeNbt({
        DespawnDelay: 48000,
        Offers: { Recipes: recipes }
    });
    trader.spawn();
    return trader;
}

function udsdXhgPastSpawnSpecter(level, x, y, z) {
    let specter = level.createEntity('spore:specter');
    if (!specter) throw new Error('无法创建 spore:specter');

    specter.setPosition(x, y, z);
    specter.setCustomName(Text.of('来自过去的刁民'));
    // 不常驻显示名牌，否则会暴露永久隐身幽灵的位置。
    specter.setCustomNameVisible(false);
    specter.spawn();

    // 在 spawn 后覆盖属性，避免 Spore 或整合包的生成事件再次改写基础生命值。
    let maxHealth = specter.getAttribute('minecraft:generic.max_health');
    if (maxHealth) maxHealth.setBaseValue(800.0);
    specter.setHealth(800.0);
    specter.potionEffects.add('minecraft:invisibility', 72000, 0, false, false);
    specter.potionEffects.add('minecraft:resistance', 72000, 1, false, false);
    return specter;
}

ItemEvents.rightClicked(UDSD_XHG_PAST_ITEM, event => {
    const player = event.player;
    const level = event.level;

    // 物品可重复使用；30 秒冷却避免短时间内反复清理和生成访客。
    player.addItemCooldown(event.item, 600);
    player.swing();

    const chunkX = Math.floor(player.x / 16);
    const chunkZ = Math.floor(player.z / 16);
    const minX = (chunkX - 1) * 16;
    const minZ = (chunkZ - 1) * 16;
    const maxX = (chunkX + 2) * 16;
    const maxZ = (chunkZ + 2) * 16;
    const minY = level.getMinBuildHeight();
    const maxY = level.getMaxBuildHeight();
    const cleanupBox = new UDSD_XHG_PAST_AABB(minX, minY, minZ, maxX, maxY, maxZ);

    let pollutionCount = 0;
    let droppedItemCount = 0;
    level.getEntitiesWithin(cleanupBox).forEach(entity => {
        const type = String(entity.type);
        if (type.startsWith('adpother:')) {
            entity.discard();
            pollutionCount++;
        } else if (type === 'minecraft:item') {
            entity.discard();
            droppedItemCount++;
        }
    });

    // 75% 直接生成幽灵，25% 生成拥有固定报价的流浪商人。
    const spawnX = player.x + 1.5;
    const spawnY = player.y;
    const spawnZ = player.z + 0.5;
    let visitorName;
    try {
        if (Math.random() < 0.75) {
            udsdXhgPastSpawnSpecter(level, spawnX, spawnY, spawnZ);
            visitorName = '来自过去的刁民';
        } else {
            udsdXhgPastSpawnTrader(level, spawnX, spawnY, spawnZ);
            visitorName = '来自过去的村民';
        }
    } catch (error) {
        console.error('[xhg的回到过去] 访客生成失败: ' + error);
        player.tell('§c过去似乎拒绝回应。请让管理员检查服务器日志。');
        return;
    }

    player.tell('§8[回到过去] §7清除了 ' + pollutionCount + ' 个污染实体与 '
        + droppedItemCount + ' 个掉落物；§f' + visitorName + '§7 已经抵达。');
});
