// 诱饵胆汁合剂：60% 延迟诱饵、20% 爆裂失效、20% 感染转化。
const UDSD_BAIT_BILE_CONCOCTION = 'kubejs:bait_bile_concoction';

// 记录生效分支中的玩家是否在倒计时内死亡；一旦死亡，本次诱饵永久失效，复活后也不触发。
if (!global.udsdBaitBilePendingPlayerBaits) global.udsdBaitBilePendingPlayerBaits = {};

// 原版目标严格沿用 Spore 配置中的感染对应关系。
// IE 三种灾厄村民按战斗定位映射：火枪手/突击队 -> 掠夺者，堡垒卫士 -> 卫道士。
const UDSD_BAIT_BILE_TARGETS = {
    'minecraft:player': 'spore:inf_player',
    'minecraft:villager': 'spore:inf_villager',
    'minecraft:wandering_trader': 'spore:inf_wanderer',
    'minecraft:pillager': 'spore:inf_pillager',
    'minecraft:vindicator': 'spore:inf_vindicator',
    'minecraft:evoker': 'spore:inf_evoker',
    'immersiveengineering:fusilier': 'spore:inf_pillager',
    'immersiveengineering:commando': 'spore:inf_pillager',
    'immersiveengineering:bulwark': 'spore:inf_vindicator'
};

function udsdBaitBileReturnSyringe(player, item) {
    if (player.isCreative()) return;
    item.count--;
    player.give(Item.of('spore:syringe'));
}

function udsdBaitBileSpawnScent(level, x, y, z) {
    let scent = level.createEntity('spore:scent');
    if (!scent) return;
    scent.setPosition(x, y, z);
    scent.spawn();
}

function udsdBaitBileApplyAreaInfection(level, x, y, z) {
    let AABBClass = Java.loadClass('net.minecraft.world.phys.AABB');
    let box = new AABBClass(x - 8, y - 8, z - 8, x + 8, y + 8, z + 8);

    level.getEntitiesWithin(box).forEach(entity => {
        if (!entity || !entity.isAlive() || !entity.isLiving()) return;
        let dx = entity.x - x;
        let dy = entity.y - y;
        let dz = entity.z - z;
        if (dx * dx + dy * dy + dz * dz > 64) return;
        entity.potionEffects.add('spore:biled', 1200, 4, false, true); // 60秒胆汁 V
        entity.potionEffects.add('spore:mycelium_ef', 1200, 9, false, true); // 60秒菌丝感染 X
    });
}

function udsdBaitBileExplodeWithoutTerrain(level, x, y, z) {
    let ExplosionInteraction = Java.loadClass('net.minecraft.world.level.Level$ExplosionInteraction');
    level.explode(null, x, y, z, 3.0, false, ExplosionInteraction.NONE);
}

function udsdBaitBileSpawnInfected(level, infectedId, x, y, z) {
    let infected = level.createEntity(infectedId);
    if (!infected) return false;
    infected.setPosition(x, y, z);
    infected.spawn();
    infected.potionEffects.add('minecraft:resistance', 3600, 3, false, true); // 3分钟抗性 IV
    infected.potionEffects.add('minecraft:regeneration', 3600, 3, false, true); // 3分钟生命恢复 IV
    infected.potionEffects.add('minecraft:strength', 3600, 3, false, true); // 3分钟力量 IV
    return true;
}

// 被标记玩家只要在 30 秒内死亡，本次诱饵便取消；复活不会恢复。
EntityEvents.death(event => {
    let entity = event.entity;
    if (!entity || String(entity.type) !== 'minecraft:player') return;

    let playerName = String(entity.username);
    let pendingBaits = global.udsdBaitBilePendingPlayerBaits;
    for (let pendingId in pendingBaits) {
        let pending = pendingBaits[pendingId];
        if (!pending || pending.playerName !== playerName) continue;
        pending.died = true;
    }
});

function udsdUseBaitBileConcoction(player, target, item, level, server) {
    if (!player || !target || !item || !level || !server) return false;
    if (!target.isAlive()) return false;

    let targetType = String(target.type);
    let infectedId = UDSD_BAIT_BILE_TARGETS[targetType];
    if (!infectedId) {
        player.tell('§c[诱饵胆汁合剂] 该生物不适合注射。');
        return false;
    }

    let roll = Math.random();
    let x = Number(target.x);
    let y = Number(target.y);
    let z = Number(target.z);
    let targetUuid = String(target.uuid);
    let targetPlayerName = targetType === 'minecraft:player' ? String(target.username) : '';
    let dimension = String(level.dimension);
    let ownerName = String(player.username);

    udsdBaitBileReturnSyringe(player, item);
    player.swing();

    if (roll < 0.60) {
        target.potionEffects.add('minecraft:glowing', 600, 0, false, true);
        target.potionEffects.add('spore:biled', 600, 4, false, true); // 30秒胆汁 V
        player.tell('§a[诱饵胆汁合剂] 合剂生效：目标将在 30 秒后释放诱饵信号。');

        let pendingId = '';
        if (targetPlayerName) {
            pendingId = `${targetPlayerName}:${server.tickCount}:${Math.floor(Math.random() * 1000000000)}`;
            global.udsdBaitBilePendingPlayerBaits[pendingId] = {
                playerName: targetPlayerName,
                died: false
            };
        }

        server.scheduleInTicks(600, () => {
            let liveTarget = null;
            let liveLevel = null;
            let bx = Math.floor(x);
            let by = Math.floor(y);
            let bz = Math.floor(z);

            // 玩家在倒计时内死亡过则直接取消；只有从未死亡且当前仍存活时才触发。
            if (targetPlayerName) {
                let pending = global.udsdBaitBilePendingPlayerBaits[pendingId];
                if (pending && pending.died) {
                    delete global.udsdBaitBilePendingPlayerBaits[pendingId];
                    return;
                }

                liveTarget = server.getPlayer(targetPlayerName);
                if (!liveTarget || !liveTarget.isAlive()) {
                    delete global.udsdBaitBilePendingPlayerBaits[pendingId];
                    return;
                }
                liveLevel = liveTarget.level;
                bx = Math.floor(liveTarget.x);
                by = Math.floor(liveTarget.y);
                bz = Math.floor(liveTarget.z);
                delete global.udsdBaitBilePendingPlayerBaits[pendingId];
            } else {
                liveLevel = server.getLevel(dimension);
                if (liveLevel) {
                    try { liveTarget = liveLevel.getEntity(targetUuid); } catch (ignored) { liveTarget = null; }
                }
                if (!liveTarget || !liveTarget.isAlive()) return;
                bx = Math.floor(liveTarget.x);
                by = Math.floor(liveTarget.y);
                bz = Math.floor(liveTarget.z);
            }

            if (!liveLevel) return;
            if (typeof global.udsdTriggerBiologicalSporeBait !== 'function') return;

            let sourcePlayer = server.getPlayer(ownerName);
            let movedCount = global.udsdTriggerBiologicalSporeBait(liveLevel, sourcePlayer, bx, by, bz);
            if (sourcePlayer && sourcePlayer.isAlive()) {
                sourcePlayer.tell(`§d[诱饵胆汁合剂] 目标释放诱饵信号，已牵引 ${movedCount} 个真菌单位。`);
            }
            if (liveTarget && liveTarget.isAlive()) {
                liveTarget.playSound('minecraft:entity.ender_eye.death', 1.0, 1.0);
            }
        });
        return true;
    }

    if (roll < 0.80) {
        // 先完成死亡结算，下一 tick 再执行爆炸与孢气，避免死亡事件链吞掉后续效果。
        player.tell('§c[诱饵胆汁合剂] 合剂失效：目标发生爆裂并释放支援孢气！');
        target.kill();
        server.scheduleInTicks(1, () => {
            let effectLevel = server.getLevel(dimension);
            if (!effectLevel) return;
            // 三项效果彼此隔离：其中一项异常时，其余效果仍会继续执行。
            try { udsdBaitBileExplodeWithoutTerrain(effectLevel, x, y, z); }
            catch (error) { console.error(`[诱饵胆汁合剂] 无损爆炸执行失败: ${error}`); }
            try { udsdBaitBileSpawnScent(effectLevel, x, y, z); }
            catch (error) { console.error(`[诱饵胆汁合剂] 支援孢气生成失败: ${error}`); }
            try { udsdBaitBileApplyAreaInfection(effectLevel, x, y, z); }
            catch (error) { console.error(`[诱饵胆汁合剂] 范围感染效果执行失败: ${error}`); }
        });
        return true;
    }

    // 同样等待一 tick，确保原目标的死亡/感染钩子已经结束后再生成强化感染体。
    target.kill();
    server.scheduleInTicks(1, () => {
        let effectLevel = server.getLevel(dimension);
        if (!effectLevel) return;
        let spawned = udsdBaitBileSpawnInfected(effectLevel, infectedId, x, y, z);
        let owner = server.getPlayer(ownerName);
        if (owner) {
            owner.tell(spawned
                ? '§5[诱饵胆汁合剂] 感染完成：目标已转化为强化真菌感染体。'
                : '§c[诱饵胆汁合剂] 感染转化失败，但目标已经死亡。');
        }
    });
    return true;
}

// 对白名单实体右键注射。
ItemEvents.entityInteracted(UDSD_BAIT_BILE_CONCOCTION, event => {
    if (event.level && event.level.isClientSide()) return;
    let handled = udsdUseBaitBileConcoction(event.player, event.target, event.item, event.level, event.server);
    if (handled || (event.target && UDSD_BAIT_BILE_TARGETS[String(event.target.type)])) event.cancel();
});

// 潜行右键空气或方块，对自己注射。
ItemEvents.rightClicked(UDSD_BAIT_BILE_CONCOCTION, event => {
    if (event.level && event.level.isClientSide()) return;
    let player = event.player;
    if (!player || !player.isShiftKeyDown()) return;
    if (udsdUseBaitBileConcoction(player, player, event.item, event.level, event.server)) event.cancel();
});
