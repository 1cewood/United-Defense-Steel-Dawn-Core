// priority: 0
// 文件名: spore_entity_logic_enhancement.js
// 功能: 统合所有生物AI强化、阵营对抗逻辑、环境污染控制以及增益反噬机制

// ======================================================
// [全局配置中心]
// ======================================================
const CONF_TITAN = {
    INTERVAL: 100, RADIUS: 8, DAMAGE: 30, 
    TARGET_MODS: ['superbwarfare', 'dragonrise_reforge'],
    MOBS: ['spore:sieger', 'spore:gazenbreacher', 'spore:hindenburg', 'spore:howitzer', 'spore:hohlfresser', 'spore:kraken', 'spore:stahl', 'spore:leviathan']
};

const CONF_ARTILLERY = {
    SCAN_INTERVAL: 100, RANGE_XZ: 32, RANGE_Y: 32, MAX_ACTIVE: 5, NEW_RECRUITS: 3,
    ATTACKER_MOD: 'spore', TARGET_MODS: ['superbwarfare', 'dragonrise_reforge'],
    BLACKLIST_KEYWORDS: ['inf', 'thrown', 'projectile', 'ball', 'shot', 'cloud', 'area', 'effect', 'tumor', 'gargoyle', 'leviathan', 'conductor'],
    PROJECTILE_ENTITY: 'minecraft:item', VISUAL_ITEM: 'minecraft:slime_ball',
    SOUND_SHOOT: 'minecraft:entity.slime.jump', SOUND_IMPACT: 'minecraft:entity.slime.squish',
    BREAK_BLOCKS: false, EXPLOSION_STRENGTH: 3.0, DAMAGE_HEAVY: 10, DAMAGE_LIGHT: 4, DAMAGE_FRIENDLY: 0, DAMAGE_RADIUS: 6,
    FIRE_MIN_DELAY: 200, FIRE_MAX_DELAY: 600, SPEED: 1.1, SPREAD: 0.4, SEARCH_RANGE: 48, FUSE_BASE: 6, FUSE_PER_BLOCK: 0.75
};

const CONF_SAPPER = {
    SCAN_INTERVAL: 40, RECRUIT_CHANCE: 0.3, ATTACK_RADIUS: 3.5, DAMAGE: 15, PARTICLE: 'minecraft:angry_villager', 
    ATTACKER_MODS: ['spore', 'minecraft'], TARGET_MODS: ['superbwarfare', 'dragonrise_reforge'],
    TITAN_MOBS: ['spore:sieger', 'spore:gazenbreacher', 'spore:hindenburg', 'spore:howitzer', 'spore:hohlfresser', 'spore:kraken', 'minecraft:wither', 'minecraft:ender_dragon']
};

const CONF_SYMBIOSIS = {
    TRIGGER_CHANCE: 0.2, COOLDOWN_MS: 10000, EFFECT_ID: 'spore:symbiosis', HUNGER_DURATION: 400, HUNGER_AMPLIFIER: 5
};

// ======================================================
// [核心逻辑实现函数群] (不直接监听事件，供事件调用)
// ======================================================
function runTitanSmash(level) {
    let players = level.getPlayers();
    if (players.isEmpty()) return;
    let processed = new Set();
    players.forEach(p => {
        level.getEntitiesWithin(p.getBoundingBox().inflate(64)).forEach(mob => {
            if (!mob.isAlive() || !mob.type.startsWith('spore:')) return;
            if (processed.has(mob.uuid.toString())) return;
            processed.add(mob.uuid.toString());
            if (CONF_TITAN.MOBS.includes(mob.type.toString())) {
                let x = mob.x, y = mob.y, z = mob.z;
                level.spawnParticles('minecraft:explosion_emitter', true, x, y + 0.5, z, 1, 0, 0, 0, 0);
                level.spawnParticles('minecraft:cloud', true, x, y + 0.2, z, 4, 2.0, 0.2, 2.0, 0.1);
                let targets = level.getEntitiesWithin(mob.getBoundingBox().inflate(CONF_TITAN.RADIUS)).filter(e => {
                    return e.isAlive() && CONF_TITAN.TARGET_MODS.some(mod => e.type.toString().startsWith(mod + ':'));
                });
                targets.forEach(t => t.attack(level.damageSources().mobAttack(mob), CONF_TITAN.DAMAGE));
            }
        });
    });
}

function scanAndRecruitArtillery(level, server) {
    let players = level.getPlayers();
    if (players.isEmpty()) return;
    let processedUUIDs = new Set();
    let potentialRecruits = [];

    players.forEach(player => {
        let nearbySpore = level.getEntitiesWithin(player.getBoundingBox().inflate(CONF_ARTILLERY.RANGE_XZ, CONF_ARTILLERY.RANGE_Y, CONF_ARTILLERY.RANGE_XZ)).filter(e => {
            if (!e.isAlive() || !e.isLiving() || !e.type.startsWith(CONF_ARTILLERY.ATTACKER_MOD + ':')) return false;
            return !CONF_ARTILLERY.BLACKLIST_KEYWORDS.some(k => e.type.toString().toLowerCase().includes(k));
        });

        if (nearbySpore.filter(e => e.persistentData.isArtillery === true).length < CONF_ARTILLERY.MAX_ACTIVE) {
            nearbySpore.forEach(mob => {
                if (!processedUUIDs.has(mob.uuid.toString())) {
                    processedUUIDs.add(mob.uuid.toString());
                    if (!mob.persistentData.isArtillery) potentialRecruits.push(mob);
                }
            });
        }
    });

    if (potentialRecruits.length > 0) {
        potentialRecruits.sort(() => Math.random() - 0.5);
        let recruitCount = 0;
        for (let mob of potentialRecruits) {
            if (recruitCount >= CONF_ARTILLERY.NEW_RECRUITS) break;
            mob.persistentData.isArtillery = true;
            recruitCount++;
            scheduleNextFire(mob, level, server);
        }
    }
}

function scheduleNextFire(mob, level, server) {
    if (!mob.isAlive()) return;
    if (CONF_ARTILLERY.BLACKLIST_KEYWORDS.some(k => mob.type.toString().toLowerCase().includes(k))) {
        mob.persistentData.isArtillery = false; return;
    }
    let delay = CONF_ARTILLERY.FIRE_MIN_DELAY + Math.floor(Math.random() * (CONF_ARTILLERY.FIRE_MAX_DELAY - CONF_ARTILLERY.FIRE_MIN_DELAY));
    level.server.scheduleInTicks(delay, ctx => {
        if (!mob.isAlive() || !mob.persistentData.isArtillery) return;
        let targets = level.getEntitiesWithin(mob.getBoundingBox().inflate(CONF_ARTILLERY.SEARCH_RANGE)).filter(e => {
            return e.isAlive() && CONF_ARTILLERY.TARGET_MODS.some(mod => e.type.toString().startsWith(mod + ':'));
        });
        if (!targets.isEmpty()) {
            let target = targets[Math.floor(Math.random() * targets.length)];
            fireProjectile(mob, target, level, server);
        }
        scheduleNextFire(mob, level, server);
    });
}

function fireProjectile(attacker, target, level, server) {
    try {
        let projectile = level.createEntity(CONF_ARTILLERY.PROJECTILE_ENTITY);
        if (!projectile) return;
        projectile.mergeNbt({ Item: { id: CONF_ARTILLERY.VISUAL_ITEM, Count: 1 }, PickupDelay: 32767, Age: 0 });
        projectile.persistentData.ownerUUID = attacker.uuid.toString();

        let startX = attacker.x, startY = attacker.y + attacker.getEyeHeight(), startZ = attacker.z;
        projectile.setPosition(startX, startY, startZ);

        let dx = target.x - startX, dy = (target.y + target.getBoundingBox().getYsize() / 2) - startY, dz = target.z - startZ;
        let dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        dx += (Math.random() - 0.5) * CONF_ARTILLERY.SPREAD * 2;
        dy += (Math.random() - 0.5) * CONF_ARTILLERY.SPREAD * 2;
        dz += (Math.random() - 0.5) * CONF_ARTILLERY.SPREAD * 2;
        
        projectile.setMotion((dx / dist) * CONF_ARTILLERY.SPEED, (dy / dist) * CONF_ARTILLERY.SPEED + (dist * 0.02), (dz / dist) * CONF_ARTILLERY.SPEED);
        projectile.spawn();
        level.playSound(null, startX, startY, startZ, CONF_ARTILLERY.SOUND_SHOOT, 'hostile', 1.0, 1.0);
        attacker.swing(); 

        level.server.scheduleInTicks(Math.floor(CONF_ARTILLERY.FUSE_BASE + (dist * CONF_ARTILLERY.FUSE_PER_BLOCK)), ctx => {
            if (projectile && projectile.isAlive()) {
                let px = projectile.x, py = projectile.y, pz = projectile.z;
                if (CONF_ARTILLERY.BREAK_BLOCKS) {
                    let exp = level.createExplosion(px, py, pz); exp.strength(CONF_ARTILLERY.EXPLOSION_STRENGTH); try { exp.damagesEntities(false); } catch(e){} exp.explode();
                } else {
                    level.playSound(null, px, py, pz, CONF_ARTILLERY.SOUND_IMPACT, 'hostile', 2.0, 1.0);
                    level.playSound(null, px, py, pz, 'minecraft:block.honey_block.break', 'hostile', 2.0, 0.8);
                    level.spawnParticles('minecraft:explosion', true, px, py, pz, 1, 0, 0, 0, 0);
                }
                level.getEntitiesWithin(projectile.getBoundingBox().inflate(CONF_ARTILLERY.DAMAGE_RADIUS)).forEach(victim => {
                    if (!victim.isAlive() || victim === projectile) return;
                    let dmg = CONF_ARTILLERY.DAMAGE_HEAVY;
                    if (victim.type.startsWith('spore:') || victim.uuid.toString() === projectile.persistentData.ownerUUID) dmg = CONF_ARTILLERY.DAMAGE_FRIENDLY;
                    else if (victim.isPlayer() || victim.type.startsWith('minecraft:') || victim.type.startsWith('touhou_little_maid:')) dmg = CONF_ARTILLERY.DAMAGE_LIGHT;
                    if (dmg > 0) victim.attack(level.damageSources().magic(), dmg);
                });
                projectile.discard();
            }
        });
    } catch (e) { console.error(`[SporeArtillery] Error: ${e}`); }
}

function runSapperAttackLogic(level) {
    let players = level.getPlayers();
    if (players.isEmpty()) return;
    let processedUUIDs = new Set();

    players.forEach(player => {
        level.getEntitiesWithin(player.getBoundingBox().inflate(24)).filter(e => e.isAlive() && e.persistentData.isSapper === true).forEach(sapper => {
            if (processedUUIDs.has(sapper.uuid.toString())) return;
            processedUUIDs.add(sapper.uuid.toString());

            let targets = level.getEntitiesWithin(sapper.getBoundingBox().inflate(CONF_SAPPER.ATTACK_RADIUS)).filter(e => {
                return e.isAlive() && CONF_SAPPER.TARGET_MODS.some(mod => e.type.toString().startsWith(mod + ':'));
            });
            if (!targets.isEmpty()) {
                level.spawnParticles(CONF_SAPPER.PARTICLE, true, sapper.x, sapper.y + sapper.getEyeHeight() + 0.5, sapper.z, 3, 0.3, 0.3, 0.3, 0.0);
                sapper.potionEffects.add('minecraft:glowing', 100, 0, false, false);
                targets.forEach(t => t.attack(level.damageSources().magic(), CONF_SAPPER.DAMAGE));
            }
        });
    });
}


// ======================================================
// [全局事件监听器集合] (高度整合以优化性能)
// ======================================================

// 1. Tick 事件 (环境监控与定时 AI)
LevelEvents.tick(event => {
    const { level, server } = event;
    if (level.isClientSide()) return;
    let time = level.time;
    let isOverworld = level.dimension === 'minecraft:overworld';
    let isNether = level.dimension === 'minecraft:the_nether';

    // --- 主世界定时逻辑 ---
    if (isOverworld) {
        if (time % CONF_TITAN.INTERVAL === 0) runTitanSmash(level);
        if (time % CONF_ARTILLERY.SCAN_INTERVAL === 0) scanAndRecruitArtillery(level, server);
        if (time % CONF_SAPPER.SCAN_INTERVAL === 0) runSapperAttackLogic(level);
    }

    // --- 地狱定时逻辑 ---
    if (isNether && time % 100 === 0) {
        level.getEntities().forEach(entity => {
            if (entity.type.startsWith('spore:mound') && entity.y >= 127) entity.discard();
        });
    }

    // --- 净化器逻辑 (全维度通用) ---
    if (time % 20 === 0) {
        server.runCommandSilent(`execute in ${level.dimension} as @e[type=minecraft:marker,tag=purifier_core] at @s unless block ~ ~ ~ kubejs:spore_purifier run kill @s`);
    }
    if (time % 1200 === 0) {
        server.runCommandSilent(`execute in ${level.dimension} as @e[type=minecraft:marker,tag=purifier_core] at @s run effect clear @e[type=minecraft:villager,distance=..16] spore:mycelium_ef`);
        server.runCommandSilent(`execute in ${level.dimension} as @e[type=minecraft:marker,tag=purifier_core] at @s run effect give @e[type=minecraft:villager,distance=..16] minecraft:regeneration 30 1 true`);
        server.runCommandSilent(`execute in ${level.dimension} as @e[type=minecraft:marker,tag=purifier_core] at @s run effect clear @e[type=minecraft:wandering_trader,distance=..16] spore:mycelium_ef`);
        server.runCommandSilent(`execute in ${level.dimension} as @e[type=minecraft:marker,tag=purifier_core] at @s run effect give @e[type=minecraft:wandering_trader,distance=..16] minecraft:regeneration 30 1 true`);
        server.runCommandSilent(`execute in ${level.dimension} as @e[type=minecraft:marker,tag=purifier_core] at @s run playsound minecraft:block.beacon.activate ambient @a ~ ~ ~ 1 2`);
        server.runCommandSilent(`execute in ${level.dimension} as @e[type=minecraft:marker,tag=purifier_core] at @s run particle minecraft:end_rod ~ ~ ~ 0.5 0.5 0.5 0.1 50`);
    }
});

// 2. 实体生成事件 (身份分配与拦截)
EntityEvents.spawned(event => {
    let entity = event.getEntity();
    let level = event.getLevel();
    if (level.isClientSide()) return;
    let type = entity.getType().toString();
    let isOverworld = level.dimension === 'minecraft:overworld';

    // --- Spore 菌囊逻辑 ---
    if (type.startsWith('spore:mound')) {
        if (level.dimension === 'minecraft:the_nether' && entity.getBlockY() >= 127) {
            entity.discard(); return;
        }
        if (entity.persistentData.hasProcessed) return;
        entity.persistentData.hasProcessed = true;

        let x = entity.getBlockX(), z = entity.getBlockZ(), targetY = entity.getBlockY();
        if (isOverworld) {
            let maxY = level.getMaxBuildHeight ? level.getMaxBuildHeight() : 320;
            let minY = level.getMinBuildHeight ? level.getMinBuildHeight() : -64;
            let surfaceY = maxY;
            for (let y = maxY; y >= minY; y--) {
                if (!['minecraft:air', 'minecraft:void_air', 'minecraft:cave_air'].includes(level.getBlock(x, y, z).getId())) {
                    surfaceY = y; break;
                }
            }
            targetY = surfaceY + 1;
            entity.setPosition(x, targetY, z);
            try { entity.fallDistance = 0; } catch (e) {}
        }
        
        event.server.scheduleInTicks(20, () => {
            let fuzzyX = x + Math.floor(Math.random() * 33) - 16;
            let fuzzyZ = z + Math.floor(Math.random() * 33) - 16;
            event.server.getPlayers().forEach(player => {
                if (player.level.dimension === level.dimension) {
                    if ((player.getBlockX() - x)**2 + (player.getBlockZ() - z)**2 <= 10000) {
                        player.tell(Text.darkRed(`⚠ [信号侦测] 检测到菌囊反应！`));
                        player.tell(Text.gold(`大概位置: X: ${fuzzyX}, Y: ${targetY}, Z: ${fuzzyZ}`));
                    }
                }
            });
        });
    }

    // --- 工兵判定逻辑 ---
    if (isOverworld && entity.isAlive() && entity.isMonster() && !entity.persistentData.isSapperChecked) {
        entity.persistentData.isSapperChecked = true;
        if (!entity.persistentData.isArtillery && !CONF_SAPPER.TITAN_MOBS.includes(type) && CONF_SAPPER.ATTACKER_MODS.some(mod => type.startsWith(mod + ':'))) {
            if (Math.random() < CONF_SAPPER.RECRUIT_CHANCE) entity.persistentData.isSapper = true;
        }
    }
});

// 3. 实体受伤事件 (共生反噬逻辑)
EntityEvents.hurt(event => {
    const { entity, level } = event;
    if (level.isClientSide()) return;
    if (!entity.isPlayer() && entity.type !== 'touhou_little_maid:maid') return;

    if (entity.isAlive() && entity.potionEffects.isActive(CONF_SYMBIOSIS.EFFECT_ID)) {
        let now = Date.now();
        let lastTrigger = entity.persistentData.lastSymbiosisTrigger || 0;
        if (now - lastTrigger >= CONF_SYMBIOSIS.COOLDOWN_MS && Math.random() < CONF_SYMBIOSIS.TRIGGER_CHANCE) {
            entity.persistentData.lastSymbiosisTrigger = now;
            entity.potionEffects.add('minecraft:hunger', CONF_SYMBIOSIS.HUNGER_DURATION, CONF_SYMBIOSIS.HUNGER_AMPLIFIER, false, true);
            entity.playSound('minecraft:entity.generic.eat', 1.0, 1.0);
            if (entity.isPlayer()) entity.setStatusMessage(Text.of("你感觉你的盔甲正在进食你的身体...").darkRed().italic());
        }
    }
});

// 4. 实体死亡事件 (核心组织破坏报复 & 巨兽裂解生成)
EntityEvents.death(event => {
    const { entity, level, source } = event;
    if (level.isClientSide()) return;
    let type = entity.getType().toString();
    let cx = entity.x, cy = entity.y, cz = entity.z;
    
    // --- 辅助函数：核心组织报复生成 (高空广域) ---
    let spawnRevengeMob = (mobId, heightOffset) => {
        let mob = level.createEntity(mobId);
        if (mob) {
            mob.setPosition(cx + (Math.random() * 60) - 30, cy + heightOffset, cz + (Math.random() * 60) - 30);
            mob.spawn();
        }
    };

    // --- 辅助函数：巨兽死亡裂解生成 (原地随机微调防堆叠) ---
    let spawnAtDeath = (mobId, count) => {
        for(let i = 0; i < count; i++) {
            let mob = level.createEntity(mobId);
            if(mob) {
                mob.setPosition(cx + (Math.random() * 2 - 1), cy, cz + (Math.random() * 2 - 1));
                mob.spawn();
            }
        }
    };

    // --- 逻辑 A：心智与肿瘤死亡报复 ---
    if (type === 'spore:proto' || type === 'spore:hivetumor') {
        let warningText = Text.darkRed("⚠ 核心组织崩塌的尖啸彻底激怒了区域内的真菌暴君！");
        let killer = source ? source.player : null;
        
        if (killer) {
            killer.tell(warningText);
        } else {
            let AABB = Java.loadClass('net.minecraft.world.phys.AABB');
            level.getPlayersWithin(new AABB(cx - 64, cy - 64, cz - 64, cx + 64, cy + 64, cz + 64)).forEach(p => p.tell(warningText));
        }
        level.playSound(null, cx, cy, cz, 'minecraft:entity.wither.spawn', 'hostile', 1.0, 0.5);

        if (type === 'spore:proto') {
            spawnRevengeMob('spore:stahl', 32); spawnRevengeMob('spore:gazenbreacher', 32); spawnRevengeMob('spore:gazenbreacher', 32);
            spawnRevengeMob('spore:hindenburg', 48); spawnRevengeMob('spore:hindenburg', 48); spawnRevengeMob('spore:hindenburg', 48); spawnRevengeMob('spore:hindenburg', 48);

        } else if (type === 'spore:hivetumor') {
            spawnRevengeMob('spore:sieger', 32); spawnRevengeMob('spore:gazenbreacher', 32);
            spawnRevengeMob('spore:hindenburg', 48); spawnRevengeMob('spore:hindenburg', 48);
        }
    }

    // --- 逻辑 B：巨兽死亡裂解生成 ---
    if (type === 'spore:sieger' || type === 'spore:stahl' || type === 'spore:howitzer') {
        spawnAtDeath('spore:inquisitor', 4);
        spawnAtDeath('spore:griefer', 8);
        spawnAtDeath('spore:ogre', 1);
        spawnAtDeath('spore:grober', 3);
    } 
    else if (type === 'spore:hindenburg') {
        spawnAtDeath('spore:busser', 12);
        spawnAtDeath('spore:gargoyle', 4);
    } 
    else if (type === 'spore:gazenbreacher' || type === 'spore:kraken' || type === 'spore:leviathan') {
        spawnAtDeath('spore:bloater', 6);
        spawnAtDeath('spore:naiad', 4);
        spawnAtDeath('spore:inquisitor', 2);
    } 
    else if (type === 'spore:hohlfresser') {
        spawnAtDeath('spore:jagd', 4);
        spawnAtDeath('spore:ogre', 1);
        spawnAtDeath('spore:griefer', 8);
    }
});

// 5. 方块放置事件 (孢子净化器激活)
BlockEvents.placed('kubejs:spore_purifier', event => {
    const { block, level, server } = event;
    let marker = level.createEntity('minecraft:marker');
    marker.setPosition(block.x + 0.5, block.y + 0.5, block.z + 0.5);
    marker.tags.add('purifier_core');
    marker.spawn();

    let dim = level.dimension, x = block.x + 0.5, y = block.y + 0.5, z = block.z + 0.5;
    server.runCommandSilent(`execute in ${dim} positioned ${x} ${y} ${z} run effect clear @e[type=minecraft:villager,distance=..16] spore:mycelium_ef`);
    server.runCommandSilent(`execute in ${dim} positioned ${x} ${y} ${z} run effect give @e[type=minecraft:villager,distance=..16] minecraft:regeneration 30 1 true`);
    server.runCommandSilent(`execute in ${dim} positioned ${x} ${y} ${z} run effect clear @e[type=minecraft:wandering_trader,distance=..16] spore:mycelium_ef`);
    server.runCommandSilent(`execute in ${dim} positioned ${x} ${y} ${z} run effect give @e[type=minecraft:wandering_trader,distance=..16] minecraft:regeneration 30 1 true`);
    server.runCommandSilent(`execute in ${dim} positioned ${x} ${y} ${z} run playsound minecraft:block.beacon.activate ambient @a ~ ~ ~ 1 2`);
    server.runCommandSilent(`execute in ${dim} positioned ${x} ${y} ${z} run particle minecraft:end_rod ~ ~ ~ 0.5 0.5 0.5 0.1 50`);
});