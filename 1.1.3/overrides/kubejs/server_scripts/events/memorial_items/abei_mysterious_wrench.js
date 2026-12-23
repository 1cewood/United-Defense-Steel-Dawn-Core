// priority: 0
// “阿北的神秘扳手”：对玩家周围的科技方块进行一次全局幸运/厄运判定。

const UDSD_ABEI_MYSTERIOUS_WRENCH = 'kubejs:abei_mysterious_wrench';
const UDSD_ABEI_MYSTERIOUS_WRENCH_COOLDOWN = 40; // 2 秒
const UDSD_ABEI_MYSTERIOUS_WRENCH_RADIUS = 3;
const UDSD_ABEI_MYSTERIOUS_WRENCH_WASTE = 'alexscaves:unrefined_waste';

// 每个合法方块在幸运结果中产出 1 个所属科技体系的资源。
// 使用显式数组匹配，避免 Rhino 对普通对象缺失属性的兼容行为造成误判。
const UDSD_ABEI_MEK_IE_MODS = [
    'mekanism', 'mekanismgenerators', 'mekanismtools', 'mekanism_turrets',
    'immersiveengineering', 'immersivetechnology', 'immersiveconvergence',
    'immersivepetroleum', 'icewoods_ie_enhancement'
];
const UDSD_ABEI_CREATE_MODS = [
    'create', 'create_connected', 'create_enchantment_industry', 'createbigcannons',
    'trading_floor', 'create_radar', 'create_tank_defenses', 'copycats',
    'createadditionallogistics', 'createaddition', 'cbc_ballistics', 'cbc_nukes',
    'create_oppenheimered', 'oworld2create', 'nuclearboiler'
];
const UDSD_ABEI_RS_MODS = [
    'refinedstorage', 'refinedstorageaddons', 'rsinfinitybooster'
];
const UDSD_ABEI_AE_MODS = [
    'ae2', 'appmek', 'appflux', 'expatternprovider', 'merequester',
    'ae2insertexportcard', 'ae2wtlib'
];

function udsdAbeiRewardForBlock(block) {
    var blockId = String(block.id);
    var separator = blockId.indexOf(':');
    if (separator <= 0) return null;
    var modId = blockId.substring(0, separator);

    if (UDSD_ABEI_MEK_IE_MODS.indexOf(modId) >= 0) return 'immersiveengineering:ingot_steel';
    if (UDSD_ABEI_CREATE_MODS.indexOf(modId) >= 0) return 'create:brass_ingot';
    if (UDSD_ABEI_RS_MODS.indexOf(modId) >= 0) return 'refinedstorage:quartz_enriched_iron';
    if (UDSD_ABEI_AE_MODS.indexOf(modId) >= 0) return 'ae2:certus_quartz_crystal';
    return null;
}

function udsdAbeiCollectNearbyTechBlocks(level, player) {
    var targets = [];
    var centerX = Math.floor(Number(player.x));
    var centerY = Math.floor(Number(player.y));
    var centerZ = Math.floor(Number(player.z));
    var radius = UDSD_ABEI_MYSTERIOUS_WRENCH_RADIUS;
    var radiusSquared = radius * radius;

    for (var dx = -radius; dx <= radius; dx++) {
        for (var dy = -radius; dy <= radius; dy++) {
            for (var dz = -radius; dz <= radius; dz++) {
                if (dx * dx + dy * dy + dz * dz > radiusSquared) continue;

                var block = level.getBlock(centerX + dx, centerY + dy, centerZ + dz);
                var reward = udsdAbeiRewardForBlock(block);
                if (!reward) continue;

                targets.push({
                    block: block,
                    reward: reward
                });
            }
        }
    }

    return targets;
}

function udsdAbeiGiveReward(player, itemId, count) {
    var remaining = count;
    while (remaining > 0) {
        var amount = Math.min(remaining, 64);
        player.give(Item.of(itemId, amount));
        remaining -= amount;
    }
}

function udsdAbeiSpawnGammaroachAtPlayer(level, player) {
    var dimension = String(level.dimension);
    var x = Number(player.x);
    var y = Number(player.y) + 0.1;
    var z = Number(player.z);
    var command = "execute in " + dimension + " positioned " + x + " " + y + " " + z +
        " run summon alexscaves:gammaroach ~ ~ ~ {CustomName:'{\"text\":\"机之怨灵\"}',CustomNameVisible:1b,PersistenceRequired:1b}";
    var result = level.server.runCommandSilent(command);
    if (Number(result) <= 0) throw new Error('summon 命令未生成实体，返回值=' + result);
}

function udsdAbeiUseWrench(event) {
    var level = event.level;
    var player = event.player;
    var heldItem = event.item || (player ? player.mainHandItem : null);

    if (!level || !player || !heldItem || level.isClientSide()) return;
    if (String(heldItem.id) !== UDSD_ABEI_MYSTERIOUS_WRENCH) return;

    if (player.getCooldowns().isOnCooldown(heldItem.item)) {
        player.statusMessage = Text.yellow('神秘扳手正在冷却');
        event.cancel();
        return;
    }

    var targets = udsdAbeiCollectNearbyTechBlocks(level, player);
    if (targets.length <= 0) {
        player.statusMessage = Text.yellow('半径 3 格内没有可作用的科技方块');
        event.cancel();
        return;
    }

    // 每次使用只进行这一次全局随机判定；所有方块共享同一个结果。
    var lucky = Math.random() < 0.50;
    if (lucky) {
        var steelCount = 0;
        var brassCount = 0;
        var enrichedIronCount = 0;
        var certusCount = 0;
        targets.forEach(target => {
            if (target.reward === 'immersiveengineering:ingot_steel') steelCount++;
            else if (target.reward === 'create:brass_ingot') brassCount++;
            else if (target.reward === 'refinedstorage:quartz_enriched_iron') enrichedIronCount++;
            else if (target.reward === 'ae2:certus_quartz_crystal') certusCount++;
        });
        if (steelCount > 0) udsdAbeiGiveReward(player, 'immersiveengineering:ingot_steel', steelCount);
        if (brassCount > 0) udsdAbeiGiveReward(player, 'create:brass_ingot', brassCount);
        if (enrichedIronCount > 0) udsdAbeiGiveReward(player, 'refinedstorage:quartz_enriched_iron', enrichedIronCount);
        if (certusCount > 0) udsdAbeiGiveReward(player, 'ae2:certus_quartz_crystal', certusCount);
        player.statusMessage = Text.green('看起来一切正常，不是吗？');
        level.playSound(null, player.x, player.y, player.z, 'minecraft:entity.experience_orb.pickup', 'players', 0.8, 1.0);
    } else {
        targets.forEach(target => {
            target.block.set(UDSD_ABEI_MYSTERIOUS_WRENCH_WASTE);
        });
        try {
            udsdAbeiSpawnGammaroachAtPlayer(level, player);
        } catch (error) {
            console.error('[阿北的神秘扳手] 机之怨灵生成失败: ' + error);
        }
        player.statusMessage = Text.red('我只是碰了一下它就坏了！');
        level.playSound(null, player.x, player.y, player.z, 'minecraft:block.anvil.break', 'blocks', 0.8, 1.2);
    }

    player.getCooldowns().addCooldown(
        heldItem.item,
        UDSD_ABEI_MYSTERIOUS_WRENCH_COOLDOWN
    );
    player.swing();
    event.cancel();
}

BlockEvents.rightClicked(event => {
    udsdAbeiUseWrench(event);
});

ItemEvents.rightClicked(UDSD_ABEI_MYSTERIOUS_WRENCH, event => {
    udsdAbeiUseWrench(event);
});

ItemEvents.entityInteracted(UDSD_ABEI_MYSTERIOUS_WRENCH, event => {
    udsdAbeiUseWrench(event);
});
