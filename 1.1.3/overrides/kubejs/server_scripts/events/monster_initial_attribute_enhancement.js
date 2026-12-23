// priority: 10
// 指定高威胁生物的初始属性增强。
//
// 约定：
// 1. health / armor / toughness 均为“在模组原始基础值上额外增加”，不是覆盖最终值。
// 2. 效果等级使用玩家看到的等级（例如 strength: 10 = 力量 X），应用时再换算为 amplifier 9。
// 3. Duration=-1 是 1.20.1 的真正无限时长；隐藏粒子，避免高等级常驻效果遮挡模型。
// 4. persistentData 版本标记防止区块重载或实体重新加入世界时重复叠加属性。

const UDSD_MONSTER_ATTRIBUTES = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
const UDSD_MONSTER_ENHANCEMENT_MARKER = 'udsdMonsterInitialEnhancementV1';

const UDSD_MONSTER_ENHANCEMENTS = {
    'minecraft:warden': {
        health: 1000,
        armor: 100,
        toughness: 20,
        effects: [
            ['minecraft:regeneration', 1],
            ['minecraft:resistance', 2],
            ['minecraft:strength', 10]
        ]
    },
    'alexscaves:magnetron': {
        health: 300,
        armor: 200,
        toughness: 80,
        effects: [
            ['minecraft:resistance', 4],
            ['minecraft:strength', 20]
        ]
    },
    'alexscaves:luxtructosaurus': {
        health: 2000,
        armor: 50,
        toughness: 20,
        effects: [
            ['minecraft:resistance', 2],
            ['minecraft:strength', 50]
        ]
    },
    'alexscaves:atlatitan': {
        health: 2000,
        armor: 50,
        toughness: 20,
        effects: [
            ['minecraft:strength', 50]
        ]
    },
    'alexscaves:tremorsaurus': {
        health: 150,
        effects: [
            ['minecraft:strength', 4]
        ]
    },
    'alexscaves:tremorzilla': {
        health: 6000,
        armor: 300,
        toughness: 120,
        effects: [
            ['minecraft:regeneration', 6],
            ['minecraft:strength', 60]
        ]
    },
    'alexscaves:hullbreaker': {
        health: 200,
        armor: 40,
        effects: [
            ['minecraft:regeneration', 1],
            ['minecraft:strength', 4]
        ]
    },
    'alexscaves:watcher': {
        health: 120,
        effects: []
    },
    'alexscaves:forsaken': {
        health: 1500,
        armor: 40,
        toughness: 20,
        effects: [
            ['minecraft:strength', 30],
            ['minecraft:speed', 2],
            ['minecraft:jump_boost', 2]
        ]
    },
    'alexscaves:gum_worm': {
        health: 200,
        effects: [
            ['minecraft:regeneration', 1]
        ]
    },
    'alexscaves:licowitch': {
        health: 100,
        armor: 10,
        effects: [
            ['minecraft:regeneration', 4]
        ]
    },
    'alexscaves:deep_one': {
        health: 60,
        effects: [
            ['minecraft:resistance', 2]
        ]
    },
    'alexscaves:deep_one_knight': {
        health: 200,
        armor: 40,
        toughness: 10,
        effects: [
            ['minecraft:resistance', 2]
        ]
    },
    'alexscaves:deep_one_mage': {
        health: 80,
        effects: []
    }
};

function udsdAddMonsterBaseAttribute(entity, attribute, bonus) {
    let amount = Number(bonus || 0);
    if (!isFinite(amount) || amount === 0) return true;

    let instance = entity.getAttribute(attribute);
    if (!instance) return false;

    let originalBase = Number(instance.getBaseValue());
    if (!isFinite(originalBase)) return false;

    instance.setBaseValue(originalBase + amount);
    return true;
}

function udsdApplyMonsterInitialEnhancement(entity, entityId, profile) {
    // 先记录旧生命值；增加上限后同步增加当前生命，从而让新生成怪物保持满血，
    // 同时让旧存档里已受伤的怪物保持原有“已损失生命值”，而不是被无条件回满。
    let oldHealth = Number(entity.getHealth());

    let healthApplied = udsdAddMonsterBaseAttribute(
        entity,
        UDSD_MONSTER_ATTRIBUTES.MAX_HEALTH,
        profile.health
    );

    if (healthApplied && Number(profile.health || 0) !== 0 && isFinite(oldHealth)) {
        entity.setHealth(Math.min(entity.getMaxHealth(), oldHealth + Number(profile.health)));
    }

    let armorApplied = udsdAddMonsterBaseAttribute(
        entity,
        UDSD_MONSTER_ATTRIBUTES.ARMOR,
        profile.armor
    );

    let toughnessApplied = udsdAddMonsterBaseAttribute(
        entity,
        UDSD_MONSTER_ATTRIBUTES.ARMOR_TOUGHNESS,
        profile.toughness
    );

    let effects = profile.effects || [];
    effects.forEach(effect => {
        let effectId = String(effect[0]);
        let displayedLevel = Number(effect[1]);
        if (!isFinite(displayedLevel) || displayedLevel < 1) return;

        entity.potionEffects.add(
            effectId,
            -1,
            Math.floor(displayedLevel) - 1,
            false,
            false
        );
    });

    if (!healthApplied || !armorApplied || !toughnessApplied) {
        console.warn(
            `[UDSD][MonsterEnhancement] ${entityId} 有属性实例不可用：` +
            `health=${healthApplied}, armor=${armorApplied}, toughness=${toughnessApplied}`
        );
    }
}

EntityEvents.spawned(event => {
    let entity = event.entity;
    if (!entity) return;

    let level = event.level || entity.level;
    if (!level || level.isClientSide()) return;

    let entityId = String(entity.type);
    let profile = UDSD_MONSTER_ENHANCEMENTS[entityId];
    if (!profile) return;

    if (entity.persistentData[UDSD_MONSTER_ENHANCEMENT_MARKER]) return;

    // 在修改前写入标记：若某个第三方实体的异常 API 抛错，也不会在下一次加入世界时
    // 把此前已经成功写入的生命/护甲再次叠加。
    entity.persistentData[UDSD_MONSTER_ENHANCEMENT_MARKER] = true;

    try {
        udsdApplyMonsterInitialEnhancement(entity, entityId, profile);
    } catch (e) {
        console.error(`[UDSD][MonsterEnhancement] 强化 ${entityId} 失败：${e}`);
    }
});
