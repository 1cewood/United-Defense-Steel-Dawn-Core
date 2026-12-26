// priority: 0
// “Inuyasha的女仆大军”：对原版蛋糕使用，随机增减使用者的女仆上限。

const UDSD_INUYASHA_ENDLESS_CALL = 'kubejs:inuyasha_endless_call';
const UDSD_INUYASHA_ENDLESS_CALL_DEPLETED = 'kubejs:inuyasha_endless_call_depleted';
const UDSD_INUYASHA_ENDLESS_CALL_TARGET = 'minecraft:cake';
const UDSD_INUYASHA_ENDLESS_CALL_REFILL_HINT =
    '你需要用别的食物满足她……';
const UDSD_INUYASHA_MAID_CONFIG = Java.loadClass(
    'com.github.tartaricacid.touhoulittlemaid.config.subconfig.MaidConfig'
);
const UDSD_INUYASHA_MAID_NUM_CAP = Java.loadClass(
    'com.github.tartaricacid.touhoulittlemaid.capability.MaidNumCapabilityProvider'
);

function udsdInuyashaBaseMaidLimit() {
    try {
        return Math.max(0, Number(UDSD_INUYASHA_MAID_CONFIG.OWNER_MAX_MAID_NUM.get()));
    } catch (error) {
        console.error('[Inuyasha的女仆大军] 无法读取基础女仆上限: ' + error);
        return 3;
    }
}

function udsdInuyashaMaidLimitOffset(player) {
    const offset = Number(player.persistentData.udsdInuyashaMaidLimitOffset || 0);
    return isFinite(offset) ? Math.floor(offset) : 0;
}

function udsdInuyashaEffectiveMaidLimit(player) {
    return Math.max(0, udsdInuyashaBaseMaidLimit() + udsdInuyashaMaidLimitOffset(player));
}

function udsdInuyashaMaidCounter(player) {
    return player.getCapability(UDSD_INUYASHA_MAID_NUM_CAP.MAID_NUM_CAP)
        .resolve().orElse(null);
}

function udsdInuyashaMigrateOldLimitOffset(player) {
    let data = player.persistentData;
    if (data.udsdInuyashaMaidLimitMigrated) return;

    try {
        let maidCounter = udsdInuyashaMaidCounter(player);
        if (maidCounter == null) return;

        let loadedOwnedMaids = 0;
        let playerUuid = String(player.uuid);
        player.server.getAllLevels().forEach(serverLevel => {
            serverLevel.getAllEntities().forEach(entity => {
                if (String(entity.type) !== 'touhou_little_maid:maid') return;
                let ownerUuid = entity.getOwnerUUID();
                if (ownerUuid != null && String(ownerUuid) === playerUuid) loadedOwnedMaids++;
            });
        });

        let internalCount = Number(maidCounter.get());
        if (loadedOwnedMaids > internalCount) {
            data.udsdInuyashaMaidLimitOffset = loadedOwnedMaids - internalCount;
            player.tell('§a[女仆大军] 已从已加载女仆中恢复旧版上限加成：+' +
                (loadedOwnedMaids - internalCount));
        }
        // 首次核对成功后不再为每次查询扫描所有维度。
        data.udsdInuyashaMaidLimitMigrated = true;
    } catch (error) {
        console.error('[Inuyasha的女仆大军] 旧版上限迁移失败: ' + error);
    }
}

function udsdInuyashaShouldSuppressRefillHint(player) {
    const now = Number(player && player.server ? player.server.tickCount : 0);
    const until = Number(player.persistentData.udsdInuyashaSuppressRefillHintUntil || 0);
    return now <= until;
}

BlockEvents.rightClicked(event => {
    const level = event.level;
    const player = event.player;
    const item = event.item;
    const block = event.block;
    if (!level || !player || !item || !block || level.isClientSide()) return;
    const itemId = String(item.id);
    if (itemId === UDSD_INUYASHA_ENDLESS_CALL_DEPLETED) {
        player.statusMessage = Text.yellow(UDSD_INUYASHA_ENDLESS_CALL_REFILL_HINT);
        return;
    }
    if (itemId !== UDSD_INUYASHA_ENDLESS_CALL) return;

    if (String(block.id) !== UDSD_INUYASHA_ENDLESS_CALL_TARGET) {
        player.statusMessage = Text.yellow('请对原版蛋糕使用');
        return;
    }

    const maidCounter = udsdInuyashaMaidCounter(player);
    if (maidCounter == null) {
        player.statusMessage = Text.red('无法读取女仆数量数据，本次未生效');
        event.cancel();
        return;
    }

    udsdInuyashaMigrateOldLimitOffset(player);

    const counterBefore = Number(maidCounter.get());
    const increase = Math.random() < 0.5;
    const beforeLimit = udsdInuyashaEffectiveMaidLimit(player);
    if (increase && counterBefore <= 0) {
        player.statusMessage = Text.yellow('当前没有可释放的内部名额，本次未生效');
        event.cancel();
        return;
    }
    // maid_num 修改的是内部占用计数：减少计数才会多释放一个可驯服名额。
    const operation = increase ? 'min' : 'add';
    const result = level.server.runCommandSilent(
        'tlm maid_num ' + operation + ' ' + String(player.username) + ' 1'
    );

    if (result <= 0) {
        player.statusMessage = Text.red('女仆上限修改失败，请联系管理员检查命令权限');
        event.cancel();
        return;
    }

    const counterAfter = Number(maidCounter.get());
    const limitDelta = counterBefore - counterAfter;
    if (limitDelta === 0) {
        player.statusMessage = Text.red('女仆计数没有发生变化，本次未消耗道具');
        event.cancel();
        return;
    }

    const offset = udsdInuyashaMaidLimitOffset(player) + limitDelta;
    player.persistentData.udsdInuyashaMaidLimitOffset = Math.max(
        -udsdInuyashaBaseMaidLimit(),
        offset
    );
    player.persistentData.udsdInuyashaMaidLimitMigrated = true;
    const afterLimit = udsdInuyashaEffectiveMaidLimit(player);
    const resultText = limitDelta > 0
        ? '女仆上限 +1（' + beforeLimit + ' → ' + afterLimit + '）'
        : '女仆上限 -1（' + beforeLimit + ' → ' + afterLimit + '）';
    player.statusMessage = Text.lightPurple(resultText);
    player.tell('§d[女仆大军] ' + resultText + ' §7使用 /maid_limit 可随时查询。');

    // 她吃掉了整个蛋糕：不产生掉落，原位置直接变为空气。
    block.set('minecraft:air');
    player.playSound('minecraft:entity.generic.eat', 1.0, 1.0);

    // 一次成功使用后，原位替换为“已耗尽”版本，不再使用耐久系统。
    player.persistentData.udsdInuyashaSuppressRefillHintUntil =
        Number(level.server.tickCount) + 2;
    player.setItemInHand(event.hand, Item.of(UDSD_INUYASHA_ENDLESS_CALL_DEPLETED));
    player.swing();
    event.cancel();
});

// 对空气或实体使用时给出目标提示。
ItemEvents.rightClicked(UDSD_INUYASHA_ENDLESS_CALL, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对原版蛋糕使用');
});

ItemEvents.entityInteracted(UDSD_INUYASHA_ENDLESS_CALL, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对原版蛋糕使用');
});

ItemEvents.rightClicked(UDSD_INUYASHA_ENDLESS_CALL_DEPLETED, event => {
    if (event.level && event.level.isClientSide()) return;
    if (udsdInuyashaShouldSuppressRefillHint(event.player)) return;
    event.player.statusMessage = Text.yellow(UDSD_INUYASHA_ENDLESS_CALL_REFILL_HINT);
});

ItemEvents.entityInteracted(UDSD_INUYASHA_ENDLESS_CALL_DEPLETED, event => {
    if (event.level && event.level.isClientSide()) return;
    if (udsdInuyashaShouldSuppressRefillHint(event.player)) return;
    event.player.statusMessage = Text.yellow(UDSD_INUYASHA_ENDLESS_CALL_REFILL_HINT);
});

ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(
        Commands.literal('maid_limit').executes(ctx => {
            const player = ctx.source.getPlayer();
            if (!player) {
                ctx.source.sendFailure(Text.red('该命令需要由游戏内玩家执行。'));
                return 0;
            }
            udsdInuyashaMigrateOldLimitOffset(player);
            const base = udsdInuyashaBaseMaidLimit();
            const offset = udsdInuyashaMaidLimitOffset(player);
            const effective = udsdInuyashaEffectiveMaidLimit(player);
            ctx.source.sendSuccess(
                Text.lightPurple('当前个人女仆上限：' + effective +
                    '（基础 ' + base + (offset >= 0 ? '，道具 +' : '，道具 ') + offset + '）'),
                false
            );
            ctx.source.sendSuccess(
                Text.gray('/tlm maid_num get 显示的是内部占用计数，不是个人上限。'),
                false
            );
            return 1;
        })
    );
});

ServerEvents.recipes(event => {
    // 食物五选一；此外固定消耗三份巧克力蛋糕、三份蜂蜜蛋糕和一枚反物质靶丸。
    const refillFoods = [
        { item: 'minecraft:enchanted_golden_apple', key: 'enchanted_golden_apple' },
        { item: 'create:honeyed_apple', key: 'honeyed_apple' },
        { item: 'create:bar_of_chocolate', key: 'bar_of_chocolate' },
        { item: 'alexscaves:sundae', key: 'sundae' },
        { item: 'alexscaves:alex_meal', key: 'alex_meal' }
    ];

    refillFoods.forEach(definition => {
        event.shapeless(
            Item.of(UDSD_INUYASHA_ENDLESS_CALL),
            [
                UDSD_INUYASHA_ENDLESS_CALL_DEPLETED,
                definition.item,
                'createaddition:chocolate_cake',
                'createaddition:chocolate_cake',
                'createaddition:chocolate_cake',
                'createaddition:honey_cake',
                'createaddition:honey_cake',
                'createaddition:honey_cake',
                'mekanism:pellet_antimatter'
            ]
        ).id('kubejs:inuyasha_endless_call_refill_' + definition.key);
    });
});
