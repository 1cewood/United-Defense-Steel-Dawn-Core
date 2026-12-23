// priority: 0
// “GBPotato的Botato”：召唤一名只做马铃薯生意的流浪商人。

const UDSD_GBPOTATO_BOTATO_ITEM = 'kubejs:gbpotato_botato';

const UDSD_GBPOTATO_BOTATO_TRADES = [
    {
        first: 'minecraft:potato', firstCount: 32,
        result: 'minecraft:poisonous_potato', resultCount: 1
    },
    {
        first: 'minecraft:potato', firstCount: 4,
        result: 'minecraft:baked_potato', resultCount: 1
    },
    {
        first: 'minecraft:poisonous_potato', firstCount: 64,
        result: 'spore:mound_spawnegg', resultCount: 1
    },
    {
        first: 'minecraft:poisonous_potato', firstCount: 64,
        result: 'spore:scamper_spawnegg', resultCount: 1
    },
    {
        first: 'minecraft:poisonous_potato', firstCount: 64,
        second: 'minecraft:poisonous_potato', secondCount: 64,
        result: 'spore:hive_spawnegg', resultCount: 1
    },
    {
        first: 'minecraft:poisonous_potato', firstCount: 64,
        second: 'minecraft:poisonous_potato', secondCount: 64,
        result: 'spore:gastgaber_spawnegg', resultCount: 1
    }
];

function udsdGbpotatoOfferNbt(definition) {
    const offer = {
        buy: { id: definition.first, Count: definition.firstCount },
        sell: { id: definition.result, Count: definition.resultCount },
        uses: 0,
        maxUses: 12,
        rewardExp: false,
        xp: 0,
        priceMultiplier: 0.0,
        specialPrice: 0,
        demand: 0
    };

    // 128 个毒马铃薯拆成两个合法的 64 堆输入。
    if (definition.second) {
        offer.buyB = { id: definition.second, Count: definition.secondCount };
    }

    return offer;
}

function udsdGbpotatoSpawnBotato(level, player) {
    const recipes = [];
    UDSD_GBPOTATO_BOTATO_TRADES.forEach(definition => {
        recipes.push(udsdGbpotatoOfferNbt(definition));
    });

    const trader = level.createEntity('minecraft:wandering_trader');
    if (!trader) throw new Error('无法创建 minecraft:wandering_trader');

    trader.setPosition(player.x + 1.5, player.y, player.z + 0.5);
    trader.setCustomName(Text.of('Botato'));
    trader.setCustomNameVisible(true);
    trader.mergeNbt({
        DespawnDelay: 48000,
        Offers: { Recipes: recipes }
    });
    trader.spawn();
}

ItemEvents.rightClicked(UDSD_GBPOTATO_BOTATO_ITEM, event => {
    const level = event.level;
    const player = event.player;
    if (!level || !player || level.isClientSide()) return;

    try {
        udsdGbpotatoSpawnBotato(level, player);
        player.swing();
    } catch (error) {
        console.error('[GBPotato的Botato] 商人生成失败: ' + error);
        player.tell('§c[Botato] 马铃薯市场暂时停止交易，请让管理员检查服务器日志。');
    }
});
