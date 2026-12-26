// 文件名: spore_entity_logic_enhancement.js
// 功能: Spore 通用实体逻辑增强（已完全剥离 Brain Remnants / Arena Tendril 事件）
// 保留: 战术炮兵、灾厄反装甲/炮击、Mound 地表修正、共生反噬、灾厄死亡裂解、
//       Proto/HiveTumor 报复、IE 岩芯钻探真菌暴动、Mekanism 数字采矿机刷怪笼释放、孢子净化器。
//
// 与 spore_arena_boss_logic.js 的唯一接口：
// - 第一波【强袭先锋】写入 persistentData.udsdArenaOpeningCommander=true
// - 个人 Boss 写入 persistentData.udsdArenaPersonalBoss=true
// 本文件只用这两个标记跳过“灾厄死亡裂解”；其它 Arena 衍生怪/血线增援完全保留普通裂解。

// ======================================================
// 全局配置中心
// ======================================================
const CONF_TITAN = {
    INTERVAL: 200,
    DEFAULT_RADIUS: 8,
    PUSH_SPEED: 3.9,
    PUSH_LIFT: 0.8,
    LAUNCH_SPEED: 2.0,
    // 每次十秒反装甲脉冲结算时，有五分之一概率追加一轮灾厄炮击。
    BARRAGE_CHANCE: 0.20,
    BARRAGE_RADIUS: 80,
    TARGET_MODS: ['superbwarfare', 'dragonrise_reforge'],
    PROFILES: {
        'spore:sieger':        { role: 'line_tank',           vehicleDamage: 80,  radius: 8,  barrage: 'sieger' },
        'spore:howitzer':      { role: 'ranged_artillery',    vehicleDamage: 60,  radius: 4,  barrage: 'howitzer' },
        'spore:stahl':         { role: 'tank_hunter',         vehicleDamage: 160, radius: 4, barrage: 'stahl' },
        'spore:gazenbreacher': { role: 'heavy_line_tank',     vehicleDamage: 90,  radius: 6,  barrage: 'gazenbreacher' },
        'spore:kraken':        {
            role: 'control_hp_tank', vehicleDamage: 90, radius: 6,
            pulseMotion: 'none', barrage: 'kraken',
            outerPulse: { radius: 12, vehicleDamage: 40, livingDamage: 2 }
        },
        'spore:leviathan':     { role: 'amphibious_damage',   vehicleDamage: 100, radius: 6,  barrage: 'leviathan' },
        'spore:hindenburg':    { role: 'high_alt_bomber',     vehicleDamage: 60,  radius: 4,  barrage: 'hindenburg' },
        'spore:verfall':       { role: 'glass_tank_hunter',   vehicleDamage: 120, radius: 6,  barrage: 'verfall' },
        'spore:hohlfresser':   { role: 'underground_assault', vehicleDamage: 120, radius: 10, pulseMotion: 'outward_launch' }
    },
    MOBS: [
        'spore:sieger', 'spore:howitzer', 'spore:stahl', 'spore:gazenbreacher',
        'spore:kraken', 'spore:leviathan', 'spore:hindenburg', 'spore:verfall',
        'spore:hohlfresser'
    ]
};

// 灾厄炮击与各自的十秒脉冲共用触发时机。
const UDSD_TITAN_COMBAT_PRIORITY = ['maid', 'player', 'vehicle'];
const UDSD_TITAN_ARTILLERY_PRIORITY = ['vehicle', 'maid', 'player'];
const UDSD_TITAN_COMBAT_AP = {
    priority: UDSD_TITAN_COMBAT_PRIORITY,
    kind: 'small_ap', min: 3, max: 5, spread: 6
};
const UDSD_TITAN_MORTAR_VOLLEY = {
    priority: UDSD_TITAN_ARTILLERY_PRIORITY,
    kind: 'medium_cm', trajectory: 'mortar', spread: 36,
    count: 3, rounds: 3, interval: 80
};
const CONF_TITAN_BARRAGE = {
    SPEED_COMBAT: 6.0,
    SPEED_LARGE: 2.0,
    DIRECT_DROP_GRAVITY: 0.015,
    MORTAR_GRAVITY: 0.10,
    CM_DIRECT: 15,
    CM_EXPLOSION: 20,
    CM_RADIUS: 2,
    CM_CLUSTER_COUNT: 12,
    CM_CLUSTER_SPREAD: 15,
    COAX_INTERVAL: 8,
    COAX_COUNT: 8,
    COAX_PRE_AIM_TICKS: 60,
    COAX_MIN_ANGLE: 2,
    COAX_MAX_ANGLE: 4,
    SIEGE_COAX_MAX_ANGLE: 0.5,
    PROFILES: {
        sieger: UDSD_TITAN_COMBAT_AP,
        stahl: UDSD_TITAN_COMBAT_AP,
        verfall: {
            priority: UDSD_TITAN_COMBAT_PRIORITY,
            kind: 'taser_bullet', min: 5, max: 9, angularMin: 5, angularMax: 12,
            firstShot: { trajectory: 'flat', angularMax: 0 }
        },
        howitzer: UDSD_TITAN_MORTAR_VOLLEY,
        kraken: UDSD_TITAN_MORTAR_VOLLEY,
        hindenburg: {
            priority: UDSD_TITAN_ARTILLERY_PRIORITY,
            kind: 'small_air_bomb', trajectory: 'mortar',
            lateralAngles: [0, -11, 11], calibration: true, ticksAfterLastCalibration: 40
        },
        gazenbreacher: {
            priority: UDSD_TITAN_ARTILLERY_PRIORITY,
            kind: 'cannon_ap', trajectory: 'direct_drop', rounds: 3, calibration: true
        },
        leviathan: {
            priority: UDSD_TITAN_ARTILLERY_PRIORITY,
            kind: 'cannon_ap', trajectory: 'direct_drop',
            lateralAngles: [0, -6, 6], calibration: true
        }
    }
};

// 普通生物炮兵：生成时一次性决定是否获得升级；每个实体独立保存冷却。
// priority 中的 hard = SBW/龙之崛起载具及炮塔。
const CONF_ARTILLERY = {
    SCAN_INTERVAL: 20,
    ANCHOR_RADIUS: 96,
    TARGET_MODS: ['superbwarfare', 'dragonrise_reforge'],
    TURRET_MOD: 'silence_s_defense_tower',
    FIREBALL_EXPLOSION_POWER: 1,
    SPEEDS: {
        arrow: 2.4,
        biological: 1.65,
        shell: 3.2,
        rocket: 2.6,
        fireball: 1.0,
        grenade: 1.7
    },
    PROFILES: {
        'spore:spitter': {
            chance: 1.00, cooldown: 320, range: 64, priority: ['hard', 'maid', 'player'], spread: 9.0,
            angryParticles: true, volley: 'spitter'
        },
        // 'spore:protector': {
        //     chance: 0.05, cooldown: 320, range: 64,
        //     priority: ['hard', 'maid', 'player'], spread: 7.0,
        //     customName: 'Fortress', volley: 'fortress',
        //     effects: [
        //         { id: 'minecraft:resistance', duration: 2147483647, amplifier: 1 }
        //     ]
        // },
        'spore:braiomil': {
            chance: 0.125, cooldown: 320, range: 64, priority: ['hard'], spread: 9.0,
            customName: 'Babe', volley: 'easter_rocket'
        },
        'spore:nuclea': {
            chance: 1.00, cooldown: 480, range: 48, priority: ['hard', 'maid', 'player'], spread: 12.0,
            angryParticles: true, volley: 'nuclea'
        },
        'spore:scavenger': {
            chance: 1.00, cooldown: 240, range: 64, priority: ['hard', 'maid', 'player'], spread: 8.0,
            angryParticles: true, volley: 'scavenger'
        },
        'spore:gorgon': {
            chance: 0.125, cooldown: 240, range: 64, priority: ['hard', 'maid', 'player'], spread: 7.0,
            customName: 'Spooky', volley: 'gorgon'
        },
        'spore:grober': {
            chance: 0.125, cooldown: 240, range: 64, priority: ['hard', 'maid', 'player'], spread: 7.0,
            customNames: ['Omni-Man', 'Nolan'], volley: 'grober'
        },
        'spore:brot': {
            chance: 1.00, cooldown: 360, range: 80, priority: ['hard', 'maid', 'player'], spread: 8.0,
            angryParticles: true, volley: 'brot'
        },
        'spore:biobloob': {
            chance: 1.00, cooldown: 240, range: 80, priority: ['maid', 'player', 'hard'], spread: 8.0,
            angryParticles: true, volley: 'biobloob'
        },
        'spore:conductor': {
            chance: 1.00, cooldown: 160, range: 48, priority: ['maid', 'player', 'hard'], spread: 4.0,
            volley: 'conductor'
        },
        'spore:hvindicator': {
            chance: 0.25, cooldown: 200, range: 64, priority: ['hard', ['player', 'maid']], spread: 7.0,
            twoSkulls: true, volley: 'hvindicator'
        },
        'spore:hevoker': {
            chance: 1.00, cooldown: 160, range: 80, priority: ['hard', ['player', 'maid']], spread: 8.0,
            volley: 'hevoker'
        },
        'spore:vanguard': {
            chance: 1.00, cooldown: 320, range: 80, priority: ['hard', 'maid', 'player'], spread: 11.0,
            volley: 'vanguard'
        },
        'spore:inf_contruct': {
            chance: 0.50, cooldown: 160, range: 64, priority: ['hard', 'maid', 'player'], spread: 8.0,
            dispenser: true, volley: 'construct'
        },
        'spore:wendigo': {
            chance: 1.00, cooldown: 600, range: 48, priority: ['maid', 'player'], spread: 9.0,
            volley: 'wendigo', firingSound: 'spore:wendigo_screech'
        }
    }
};

const CONF_SYMBIOSIS = {
    TRIGGER_CHANCE: 0.2,
    COOLDOWN_MS: 10000,
    EFFECT_ID: 'spore:symbiosis',
    HUNGER_DURATION: 400,
    HUNGER_AMPLIFIER: 5
};

const CONF_CORE_DRILL_RIOT = {
    TRIGGER_CHANCE: 0.20,
    INITIAL_MIN: 4,
    INITIAL_MAX: 12,
    REINFORCE_MIN: 6,
    REINFORCE_MAX: 9,
    REINFORCE_INTERVAL_TICKS: 200,
    REINFORCE_WAVES: 5,
    MOB_ID: 'spore:verva',
    HYPER_EVOLVED_CHANCE: 0.20,
    EVOLVED_MOBS: [
        'spore:knight', 'spore:slasher', 'spore:spitter', 'spore:gorgon',
        'spore:protector', 'spore:brute', 'spore:howler', 'spore:stalker',
        'spore:conductor', 'spore:gargoyle'
    ],
    HYPER_EVOLVED_MOBS: [
        'spore:wendigo', 'spore:inquisitor', 'spore:brot',
        'spore:hevoker', 'spore:hvindicator', 'spore:vanguard', 'spore:reaper'
    ],
    STATE_KEY: 'udsdCoreDrillRiotCyclesV10'
};

const CONF_MEK_MINER_SPAWNER_RELEASE = {
    ENABLED: true,
    DIGITAL_MINER_BLOCK: 'mekanism:digital_miner',
    FAKE_PLAYER_CLASS: 'mekanism.common.base.MekFakePlayer',
    CONFIRM_DELAY_TICKS: 1,
    NORMAL_SPORE_TRIGGER_CHANCE: 1.00,
    TITAN_TRIGGER_CHANCE: 0.75,
    TITAN_PLAYER_PROTECT_XZ_SQ: 64
};

// key = dimension|x|y|z
// value = { mobId, digitalMinerFixed, source }
// 普通挖掘/数字采矿机/爆炸共用同一个 pending Map，确保同一个刷怪笼只做一次延迟确认与一次通用判定。
const UDSD_MEK_MINER_SPAWNER_PENDING = new Map();

// ======================================================
// [2026-09-02] 战术 AI 热路径缓存
// 只优化查表 / Java 类加载 / 重复遍历，不改变任何战斗参数与行为。
// ======================================================
const UDSD_TITAN_MOB_SET = new Set(CONF_TITAN.MOBS);
const UDSD_ARTILLERY_MOB_SET = new Set(Object.keys(CONF_ARTILLERY.PROFILES));
const UDSD_VEHICLE_TARGET_PREFIXES = CONF_ARTILLERY.TARGET_MODS.map(mod => String(mod) + ':');
// Silence's Turrets 没有统一的炮塔 Java 基类；它的炮塔、机器人、召唤物与炮弹
// 又共用同一个命名空间。因此这里使用明确炮塔白名单，不能按模组前缀整包接纳。
const UDSD_S_TURRET_ENTITY_SET = new Set([
    'silence_s_defense_tower:acid_crossbow_turret_level1',
    'silence_s_defense_tower:acid_crossbow_turret_level2',
    'silence_s_defense_tower:acid_eater_level1',
    'silence_s_defense_tower:acid_eater_level2',
    'silence_s_defense_tower:acid_eater_level3',
    'silence_s_defense_tower:acid_mortar_level1',
    'silence_s_defense_tower:acid_mortar_level2',
    'silence_s_defense_tower:amethyst_cannon',
    'silence_s_defense_tower:crossbow_turret_leavl1',
    'silence_s_defense_tower:crossbow_turret_leavl2',
    'silence_s_defense_tower:crossbow_turret_leavl3',
    'silence_s_defense_tower:crossbow_turret_leavl4',
    'silence_s_defense_tower:ball_lightning_gennerator',
    'silence_s_defense_tower:biological_jamming_device',
    'silence_s_defense_tower:black_hole_generator',
    'silence_s_defense_tower:candy_turret_level1',
    'silence_s_defense_tower:candy_turret_level2',
    'silence_s_defense_tower:cannon_level1',
    'silence_s_defense_tower:cannon_level2',
    'silence_s_defense_tower:cannon_level3',
    'silence_s_defense_tower:cannon_level4',
    'silence_s_defense_tower:cloud_cannon',
    'silence_s_defense_tower:dart_launcher_level1',
    'silence_s_defense_tower:dart_launcher_level2',
    'silence_s_defense_tower:plasma_turret',
    'silence_s_defense_tower:plasma_rail_turret',
    'silence_s_defense_tower:firework_launcher',
    'silence_s_defense_tower:giant_dart_launcher_level1',
    'silence_s_defense_tower:giant_dart_launcher_level2',
    'silence_s_defense_tower:healing_pylon_level1',
    'silence_s_defense_tower:healing_pylon_level2',
    'silence_s_defense_tower:healing_pylon_level3',
    'silence_s_defense_tower:healing_pylon_level4',
    'silence_s_defense_tower:heavy_crossbow_turret',
    'silence_s_defense_tower:hellraiser_level1',
    'silence_s_defense_tower:hellraiser_level2',
    'silence_s_defense_tower:hellraiser_level3',
    'silence_s_defense_tower:hellraiser_level4',
    'silence_s_defense_tower:hurricane_crossbow_turret_level1',
    'silence_s_defense_tower:hurricane_crossbow_turret_level2',
    'silence_s_defense_tower:ice_cannon_level1',
    'silence_s_defense_tower:ice_cannon_level2',
    'silence_s_defense_tower:ice_cannon_level3',
    'silence_s_defense_tower:jammer',
    'silence_s_defense_tower:rapid_electro_turret_level1',
    'silence_s_defense_tower:rapid_electro_turret_level2',
    'silence_s_defense_tower:modified_amethyst_cannon',
    'silence_s_defense_tower:modified_firework_launcher_2',
    'silence_s_defense_tower:modified_sentry_gun',
    'silence_s_defense_tower:sentry_gun_level1',
    'silence_s_defense_tower:sentry_gun_level2',
    'silence_s_defense_tower:soul_crossbow_turret_level1',
    'silence_s_defense_tower:soul_crossbow_turret_level2',
    'silence_s_defense_tower:sticky_bomb_battery',
    'silence_s_defense_tower:tyrant_cannon_level1',
    'silence_s_defense_tower:tyrant_cannon_level2'
]);

let UDSD_SPORE_AABB_CLASS = null;
const UDSD_SPORE_PROJECTILE_CLASS = Java.loadClass('net.minecraft.world.entity.projectile.Projectile');
const UDSD_SPORE_PULSE_EXCLUDED_PROJECTILES = new Set([
    'superbwarfare:prismatic_bolt',
    'superbwarfare:flare_decoy',
    'superbwarfare:smoke_decoy'
]);
let UDSD_SPORE_SBW_VEHICLE_CLASS = null;
let UDSD_SPORE_MEDIUM_ROCKET_TYPE = null;
let UDSD_SPORE_CANNON_SHELL_TYPE = null;
let UDSD_SPORE_COMBAT_SCAN_LOGGED = false;
let UDSD_SPORE_COMBAT_CLASSIFICATION_LOGGED = false;
const UDSD_SPORE_ARTILLERY_FIRE_LOGGED = new Set();
const UDSD_SPORE_TITAN_PULSE_LOGGED = new Set();

try {
    UDSD_SPORE_SBW_VEHICLE_CLASS = Java.loadClass(
        'com.atsuishio.superbwarfare.entity.vehicle.base.VehicleEntity'
    );
} catch (e) {
    console.warn('[UDSD][SporeTitan] SBW VehicleEntity 加载失败，灾厄炮击将无法锁定载具: ' + e);
}

try {
    UDSD_SPORE_MEDIUM_ROCKET_TYPE = Java.loadClass(
        'com.atsuishio.superbwarfare.entity.projectile.MediumRocketEntity$Type'
    );
} catch (e) {
    console.warn('[UDSD][SporeTitan] MediumRocketEntity.Type 加载失败: ' + e);
}

try {
    UDSD_SPORE_CANNON_SHELL_TYPE = Java.loadClass(
        'com.atsuishio.superbwarfare.entity.projectile.CannonShellEntity$Type'
    );
} catch (e) {
    console.warn('[UDSD][SporeTitan] CannonShellEntity.Type 加载失败: ' + e);
}

function sporeLogicGetAABBClass() {
    if (!UDSD_SPORE_AABB_CLASS) {
        UDSD_SPORE_AABB_CLASS = Java.loadClass('net.minecraft.world.phys.AABB');
    }
    return UDSD_SPORE_AABB_CLASS;
}

function sporeLogicIsVehicleType(typeStr) {
    typeStr = String(typeStr || '');
    for (let i = 0; i < UDSD_VEHICLE_TARGET_PREFIXES.length; i++) {
        if (typeStr.startsWith(UDSD_VEHICLE_TARGET_PREFIXES[i])) return true;
    }
    return false;
}

function sporeLogicIsSTurretType(typeStr) {
    return UDSD_S_TURRET_ENTITY_SET.has(String(typeStr || ''));
}

// ======================================================
// 净化器缓存
// ======================================================
function getPurifiers(server) {
    let data = server.persistentData.getString('sporePurifiersData');
    if (!data) return [];
    try { return JSON.parse(data); } catch (e) { return []; }
}

function savePurifiers(server, arr) {
    server.persistentData.putString('sporePurifiersData', JSON.stringify(arr || []));
}

// ======================================================
// 通用安全工具
// ======================================================
function sporeLogicFinite(n, fallback) {
    let v = Number(n);
    return isFinite(v) ? v : fallback;
}

function sporeLogicRandomInt(min, max) {
    let lo = Math.floor(Number(min));
    let hi = Math.floor(Number(max));
    if (!isFinite(lo)) lo = 0;
    if (!isFinite(hi)) hi = lo;
    if (hi < lo) { let t = lo; lo = hi; hi = t; }
    return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

function sporeLogicWorldTime(level, server) {
    let time = NaN;
    try { time = Number(level.gameTime); } catch (e) {}
    if (isFinite(time)) return time;
    try { time = Number(server.tickCount); } catch (e) {}
    return isFinite(time) ? time : 0;
}

function sporeLogicGetPersistentBoolean(entity, key) {
    if (!entity || !key) return false;
    try { return Boolean(entity.persistentData.getBoolean(String(key))); }
    catch (e) {
        return entity.persistentData[String(key)] === true ||
            Number(entity.persistentData[String(key)] || 0) === 1;
    }
}

function sporeLogicPutPersistentBoolean(entity, key, value) {
    if (!entity || !key) return;
    try { entity.persistentData.putBoolean(String(key), Boolean(value)); }
    catch (e) { entity.persistentData[String(key)] = Boolean(value); }
}

function sporeLogicArmArtilleryProjectile(projectile, ticks, kind) {
    sporeLogicPutPersistentBoolean(projectile, 'udsdSporeArtilleryProjectile', true);
    global.udsdArmMobShot(projectile, ticks, kind === 'medium_cm' ? CONF_TITAN_BARRAGE.CM_CLUSTER_COUNT : 0, kind === 'small_aa');
}

function sporeLogicOrdinaryLife(kind, aim, settings) {
    if (kind === 'small_ap' || kind === 'small_aa' || kind === 'small_grape') return 30;
    if (kind === 'small_rocket') return 36;
    return Math.min(80, Math.max(40, Math.ceil(aim.distance / settings.speed * 1.25) + 8));
}

function sporeLogicApplyOrdinaryArtilleryUpgrade(entity, profile) {
    if (!entity || !profile) return;

    let artilleryName = profile.customName;
    if (!artilleryName && profile.customNames && profile.customNames.length > 0) {
        artilleryName = profile.customNames[sporeLogicRandomInt(0, profile.customNames.length - 1)];
    }
    if (artilleryName) {
        try {
            entity.setCustomName(Text.of(String(artilleryName)));
            entity.setCustomNameVisible(true);
        } catch (e) {}
        entity.persistentData.udsdOrdinaryArtilleryVariant = String(artilleryName);
    }

    if (profile.effects) {
        profile.effects.forEach(effect => {
            if (!effect || !effect.id) return;
            try {
                entity.potionEffects.add(
                    String(effect.id),
                    Number(effect.duration || 2147483647),
                    Number(effect.amplifier || 0),
                    false,
                    true
                );
            } catch (e) {
                console.warn('[UDSD][SporeArtillery] 变种效果添加失败: entity=' +
                    String(entity.type) + ', effect=' + String(effect.id) + ': ' + e);
            }
        });
    }

    if (profile.dispenser) {
        try { entity.setDispenser(true); } catch (e) {
            console.warn('[UDSD][SporeArtillery] inf_contruct 发射器变种设置失败: ' + e);
        }
    }

    if (profile.twoSkulls) {
        try {
            entity.mergeNbt({ left_skull: true, right_skull: true });
        } catch (e) {
            console.warn('[UDSD][SporeArtillery] hvindicator 双骷髅头状态设置失败: ' + e);
        }
    }

}

function sporeLogicRemoveEffectSafe(entity, effectId) {
    if (!entity || !effectId) return false;
    try {
        let BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
        let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
        let effect = BuiltInRegistries.MOB_EFFECT.get(new ResourceLocation(String(effectId)));
        if (effect) {
            entity.removeEffect(effect);
            return true;
        }
    } catch (e) {}

    try {
        if (entity.potionEffects && typeof entity.potionEffects.remove === 'function') {
            entity.potionEffects.remove(String(effectId));
            return true;
        }
    } catch (e) {}
    return false;
}

function sporeLogicScheduleShortGlow(server, mob, chargingKey, glowFlagKey, totalChargeTicks) {
    if (!server || !mob) return;
    let chargeTicks = Number(totalChargeTicks || 200);
    if (!isFinite(chargeTicks) || chargeTicks < 40) chargeTicks = 200;
    let glowDelay = Math.max(0, Math.floor(chargeTicks - 40));

    server.scheduleInTicks(glowDelay, () => {
        if (!mob || !mob.isAlive() || !mob.persistentData[chargingKey]) return;
        let alreadyGlowing = false;
        try {
            alreadyGlowing = mob.potionEffects && mob.potionEffects.isActive('minecraft:glowing');
        } catch (e) {}

        if (!alreadyGlowing && mob.isLiving() && mob.potionEffects) {
            mob.potionEffects.add('minecraft:glowing', 45, 0, false, false);
            mob.persistentData[glowFlagKey] = true;
        }
    });
}

function sporeLogicClearOwnGlow(mob, glowFlagKey) {
    if (!mob) return;
    if (sporeLogicGetPersistentBoolean(mob, glowFlagKey)) {
        sporeLogicRemoveEffectSafe(mob, 'minecraft:glowing');
    }
    mob.persistentData[glowFlagKey] = false;
}

// ======================================================
// 战术目标识别
// ======================================================
function isVehicleTarget(entity) {
    if (!entity) return false;
    try {
        // 龙之崛起载具同样继承 SBW VehicleEntity；优先用类判断，避免把 SBW 炮弹误认为载具。
        if (UDSD_SPORE_SBW_VEHICLE_CLASS) {
            let raw = entity.minecraftEntity ? entity.minecraftEntity : entity;
            return raw instanceof UDSD_SPORE_SBW_VEHICLE_CLASS;
        }
    } catch (e) {}
    return sporeLogicIsVehicleType(String(entity.type));
}

function isSTurretTarget(entity) {
    if (!entity) return false;
    return sporeLogicIsSTurretType(String(entity.type));
}

function isHardAssetTarget(entity) {
    return isVehicleTarget(entity) || isSTurretTarget(entity);
}

function isCivilianArtilleryTarget(entity) {
    if (!entity || !entity.isAlive()) return false;
    let type = String(entity.type);
    return type === 'minecraft:villager' || type === 'minecraft:wandering_trader';
}

// 脉冲伤害中，S炮塔按玩家/女仆档结算，而不是按载具档结算。
function isTitanPulseLivingDamageTarget(entity) {
    if (!entity) return false;
    let type = String(entity.type);
    return type === 'minecraft:player' ||
           type === 'touhou_little_maid:maid' ||
           isSTurretTarget(entity);
}

function isTitanPulseMotionTarget(entity) {
    let type = String(entity.type);
    if (type === 'minecraft:player' || type === 'touhou_little_maid:maid') return true;
    if (!sporeLogicIsVehicleType(type) || UDSD_SPORE_PULSE_EXCLUDED_PROJECTILES.has(type)) return false;
    let raw = entity.minecraftEntity || entity;
    return !(raw instanceof UDSD_SPORE_PROJECTILE_CLASS);
}

function sporeLogicApplyTitanPulseMotion(titan, target, mode) {
    try {
        let dx = Number(target.x) - Number(titan.x);
        let dz = Number(target.z) - Number(titan.z);
        let horizontal = Math.sqrt(dx * dx + dz * dz);
        if (horizontal < 0.001) {
            // 水平坐标重叠时取灾厄朝向，避免目标停在原地。
            let facing = global.udsdSafeLookXZ(titan.getLookAngle());
            dx = facing ? facing.x : 0;
            dz = facing ? facing.z : 1;
            horizontal = 1;
        }
        let scale = CONF_TITAN.PUSH_SPEED / horizontal;
        let lift = mode === 'outward_launch' ? CONF_TITAN.LAUNCH_SPEED : CONF_TITAN.PUSH_LIFT;
        target.m_20334_(dx * scale, lift, dz * scale);
        target.f_19864_ = true; // hurtMarked，通知客户端同步新的速度。
    } catch (e) {}
}

function getTitanProfile(entityOrType) {
    if (!entityOrType) return null;
    let typeStr;
    try {
        typeStr = typeof entityOrType === 'string' ? entityOrType : String(entityOrType.type);
    } catch (e) {
        return null;
    }
    return CONF_TITAN.PROFILES[String(typeStr)] || null;
}

function isSupportAssetTarget(entity) {
    return isHardAssetTarget(entity);
}

function isTacticalTarget(entity) {
    if (!entity || !entity.isAlive()) return false;
    let typeStr = String(entity.type);
    return typeStr === 'minecraft:player' ||
           typeStr === 'touhou_little_maid:maid' ||
           isCivilianArtilleryTarget(entity) ||
           isHardAssetTarget(entity);
}

function getTacticalTargetsFromNearby(player, nearbyEntities) {
    let result = [];
    let seen = new Set();

    if (player && player.isAlive()) {
        result.push(player);
        seen.add(String(player.uuid));
    }

    nearbyEntities.forEach(entity => {
        if (!isTacticalTarget(entity)) return;
        let id = String(entity.uuid);
        if (seen.has(id)) return;
        seen.add(id);
        result.push(entity);
    });

    return result;
}

// [2026-09-02] 对同一份 nearbyEntities 只做一次分类。
// tacticalTargets / vehicleTargets 的顺序继续沿用 getEntitiesWithin() 原顺序；
// 炮兵、Titan 也保持原实体遍历顺序，因此不改变目标候选的实际顺序。
function sporeLogicClassifyNearbyCombatEntities(player, nearbyEntities, needArtillery, needTitans) {
    let tacticalTargets = [];
    let vehicleTargets = [];
    let artillery = [];
    let titans = [];
    let seenTargets = new Set();

    if (player && player.isAlive()) {
        tacticalTargets.push(player);
        seenTargets.add(String(player.uuid));
    }

    nearbyEntities.forEach(entity => {
        if (!entity || !entity.isAlive()) return;

        // Java String 必须显式转成 JS 原生字符串，Set.has()/=== 不会替我们强制转换。
        let typeStr = String(entity.type);

        // 只为本 tick 真正需要运行的系统做成员查表。
        if (needArtillery && UDSD_ARTILLERY_MOB_SET.has(typeStr)) {
            artillery.push(entity);
        }
        if (needTitans && UDSD_TITAN_MOB_SET.has(typeStr)) {
            titans.push(entity);
        }

        let vehicle = isVehicleTarget(entity);
        let turret = sporeLogicIsSTurretType(typeStr);
        let tactical =
            typeStr === 'minecraft:player' ||
            typeStr === 'touhou_little_maid:maid' ||
            isCivilianArtilleryTarget(entity) ||
            vehicle ||
            turret;

        if (!tactical) return;

        let id = String(entity.uuid);
        if (seenTargets.has(id)) return;

        seenTargets.add(id);
        tacticalTargets.push(entity);
        if (vehicle) vehicleTargets.push(entity);
    });

    return {
        tacticalTargets: tacticalTargets,
        vehicleTargets: vehicleTargets,
        artillery: artillery,
        titans: titans
    };
}

function sporeLogicDistSq(a, b) {
    if (!a || !b) return NaN;
    let dx = Number(a.x) - Number(b.x);
    let dy = Number(a.y) - Number(b.y);
    let dz = Number(a.z) - Number(b.z);
    let dSq = dx * dx + dy * dy + dz * dz;
    return isFinite(dSq) ? dSq : NaN;
}

function sporeLogicArtilleryTargetGroup(entity) {
    if (!entity || !entity.isAlive()) return null;
    let type = String(entity.type);
    // hard 同时包含 SBW/龙之崛起 VehicleEntity 与 Silence 激光/防御塔。
    if (isHardAssetTarget(entity)) return 'hard';
    if (type === 'touhou_little_maid:maid') return 'maid';
    if (type === 'minecraft:player') return 'player';
    if (isCivilianArtilleryTarget(entity)) return 'civilian';
    return null;
}

function sporeLogicSelectNearest(attacker, candidates) {
    let selected = null;
    let selectedDist = Infinity;
    (candidates || []).forEach(target => {
        let dSq = sporeLogicDistSq(attacker, target);
        if (!isNaN(dSq) && dSq < selectedDist) {
            selected = target;
            selectedDist = dSq;
        }
    });
    return selected;
}

function selectPreferredArtilleryTarget(attacker, profile, nearbyEntities) {
    if (!attacker || !profile || !nearbyEntities) return null;
    let maxRange = Math.max(0, Number(profile.range || 0));
    let maxSq = maxRange * maxRange;
    let eligible = nearbyEntities.filter(target => {
        if (!target || target === attacker || !target.isAlive()) return false;
        if (!sporeLogicArtilleryTargetGroup(target)) return false;
        let dSq = sporeLogicDistSq(attacker, target);
        return !isNaN(dSq) && dSq <= maxSq;
    });

    for (let i = 0; i < profile.priority.length; i++) {
        let entry = profile.priority[i];
        let groups = Array.isArray(entry) ? entry.map(String) : [String(entry)];
        let sameGroup = eligible.filter(target => groups.includes(sporeLogicArtilleryTargetGroup(target)));
        let selected = sporeLogicSelectNearest(attacker, sameGroup);
        if (selected) return selected;
    }
    // 村民与流浪商人始终是所有普通炮兵的最终兜底目标。
    return sporeLogicSelectNearest(
        attacker,
        eligible.filter(target => sporeLogicArtilleryTargetGroup(target) === 'civilian')
    );
}

function isValidDelayedTacticalTarget(attacker, target, level, minRange, maxRange) {
    if (!attacker || !target || !level) return false;
    if (!sporeLogicIsActiveProjectileSource(attacker, level) || !target.isAlive()) return false;

    let dSq = sporeLogicDistSq(attacker, target);
    if (isNaN(dSq)) return false;

    let min = Math.max(0, Number(minRange || 0));
    let max = Math.max(min, Number(maxRange || 0));
    return dSq >= min * min && dSq <= max * max;
}

// 延时回调会保留 Java 实体引用。实体死亡、被移除或随区块卸载后，旧引用仍可能存在，
// 甚至短时间继续返回 isAlive=true；因此发射前必须同时检查 removed 和当前世界实体表。
function sporeLogicIsActiveProjectileSource(entity, level) {
    if (!entity || !level) return false;
    try { if (!entity.isAlive()) return false; } catch (e) { return false; }
    try { if (entity.isRemoved()) return false; } catch (e) {}

    try {
        let uuid = entity.getUUID();
        if (!uuid) return false;
        let loadedEntity = level.getEntity(uuid);
        if (!loadedEntity) return false;
        if (!loadedEntity.isAlive()) return false;
        try { if (loadedEntity.isRemoved()) return false; } catch (e) {}
        return String(loadedEntity.getUUID()) === String(uuid);
    } catch (e) {
        // 某些 KubeJS Level 包装没有暴露 getEntity(UUID)；这种情况下仍保留前两项可靠检查。
        return true;
    }
}

// ======================================================
// 灾厄十秒脉冲附加炮击
// ======================================================
function sporeLogicTitanBarrageTargetKind(entity) {
    if (!entity || !entity.isAlive()) return null;
    let type = String(entity.type || '');
    if (type === 'touhou_little_maid:maid') return 'maid';
    if (type === 'minecraft:player') return 'player';
    // 与普通炮兵共用同一套硬目标分类：SBW/龙之崛起载具及炮塔、S炮塔白名单。
    if (isHardAssetTarget(entity)) return 'vehicle';
    return null;
}

function sporeLogicFindTitanBarrageTargets(titan, level) {
    if (!titan || !level || !titan.isAlive()) return [];
    let radius = Number(CONF_TITAN.BARRAGE_RADIUS);
    let radiusSq = radius * radius;
    let result = [];
    try {
        let box = titan.getBoundingBox().inflate(radius, radius, radius);
        level.getEntitiesWithin(box).forEach(entity => {
            if (!entity || !entity.isAlive() || String(entity.uuid) === String(titan.uuid)) return;
            if (!sporeLogicTitanBarrageTargetKind(entity)) return;
            let dSq = sporeLogicDistSq(titan, entity);
            if (!isNaN(dSq) && dSq <= radiusSq) result.push(entity);
        });
    } catch (e) {
        console.warn('[UDSD][SporeTitan] 炮击目标搜索失败: ' + e);
    }
    return result;
}

function sporeLogicSelectTitanBarrageTarget(candidates, priority) {
    if (!candidates || candidates.length <= 0 || !priority) return null;
    for (let i = 0; i < priority.length; i++) {
        let kind = priority[i];
        let pool = candidates.filter(entity => sporeLogicTitanBarrageTargetKind(entity) === kind);
        if (pool.length > 0) return pool[Math.floor(Math.random() * pool.length)];
    }
    return null;
}

function sporeLogicAdjustTitanSpread(spread, targetKind) {
    spread = Math.max(0, Number(spread || 0));
    // 玩家/女仆是体型较小的软目标，提高射击精度；炮塔/载具等硬目标则允许更大散布。
    if (targetKind === 'player' || targetKind === 'maid') spread *= 0.5;
    else if (targetKind === 'vehicle') spread = Math.max(6, spread + 4);
    return spread;
}

function sporeLogicBuildTitanBarrageSchedule(barrage, target) {
    let scheduled = [];
    let count = barrage.min === undefined
        ? (barrage.count || 1)
        : sporeLogicRandomInt(barrage.min, barrage.max);
    let interval = CONF_TITAN_BARRAGE.COAX_INTERVAL;
    let calibrationCount = CONF_TITAN_BARRAGE.COAX_COUNT;
    let calibrationDelay = barrage.ticksAfterLastCalibration === undefined
        ? CONF_TITAN_BARRAGE.COAX_PRE_AIM_TICKS
        : (calibrationCount - 1) * interval + barrage.ticksAfterLastCalibration;
    let roundInterval = barrage.calibration ? calibrationDelay + interval : (barrage.interval || 0);
    let main = {
        kind: barrage.kind,
        trajectory: barrage.trajectory,
        spread: barrage.kind === 'small_ap'
            ? sporeLogicAdjustTitanSpread(barrage.spread, sporeLogicTitanBarrageTargetKind(target))
            : (barrage.spread || 0),
        angularMin: barrage.angularMin,
        angularMax: barrage.angularMax,
        firstShot: barrage.firstShot,
        lateralAngles: barrage.lateralAngles || [0],
        count: count
    };

    for (let round = 0; round < (barrage.rounds || 1); round++) {
        let start = round * roundInterval;
        if (barrage.calibration) {
            let siege = barrage.kind === 'cannon_ap';
            for (let i = 0; i < calibrationCount; i++) {
                scheduled.push({
                    kind: 'coax_bullet', delay: start + i * interval, count: 1,
                    lateralAngles: [0],
                    trajectory: siege ? 'flat' : '',
                    angularMin: siege ? 0 : CONF_TITAN_BARRAGE.COAX_MIN_ANGLE,
                    angularMax: siege ? CONF_TITAN_BARRAGE.SIEGE_COAX_MAX_ANGLE : CONF_TITAN_BARRAGE.COAX_MAX_ANGLE
                });
            }
        }
        scheduled.push(Object.assign({}, main, {
            delay: start + (barrage.calibration ? calibrationDelay : 0)
        }));
    }
    return scheduled;
}

function sporeLogicEntityEyeY(entity) {
    if (!entity) return 0;
    try {
        let y = Number(entity.getEyeY());
        if (isFinite(y)) return y;
    } catch (e) {}
    try {
        let y = Number(entity.y) + Number(entity.getEyeHeight());
        if (isFinite(y)) return y;
    } catch (e) {}
    let position = sporeLogicEntityPosition(entity);
    return position ? position.y + 1.4 : 1.4;
}

// 延迟回调中不要直接读取 entity.x/y/z。Rhino 有时会把这些成员保留成
// receiver 已失效的 FieldAndMethods，Number(entity.x) 会在 Java 反射层抛 NPE。
function sporeLogicEntityPosition(entity) {
    if (!entity) return null;
    try {
        let x = Number(entity.getX());
        let y = Number(entity.getY());
        let z = Number(entity.getZ());
        if (isFinite(x) && isFinite(y) && isFinite(z)) return { x: x, y: y, z: z };
    } catch (e) {}
    try {
        let x = Number(entity.x);
        let y = Number(entity.y);
        let z = Number(entity.z);
        if (isFinite(x) && isFinite(y) && isFinite(z)) return { x: x, y: y, z: z };
    } catch (e) {}
    return null;
}

function sporeLogicFiniteNumber(value, fallback) {
    if (value === null || value === undefined) return fallback;
    try {
        let number = Number(value);
        return isFinite(number) ? number : fallback;
    } catch (e) {
        return fallback;
    }
}

function sporeLogicFiniteVec3(value) {
    if (!value) return null;
    try {
        let x = sporeLogicFiniteNumber(value.x, NaN);
        let y = sporeLogicFiniteNumber(value.y, NaN);
        let z = sporeLogicFiniteNumber(value.z, NaN);
        return isFinite(x) && isFinite(y) && isFinite(z) ? { x: x, y: y, z: z } : null;
    } catch (e) {
        return null;
    }
}

let UDSD_SPORE_TITAN_MOTION_WARNINGS = {};

// 同一种 titan/profile/shot/trajectory/stage 最多每 1200 tick 记录一次，既保留定位信息也避免齐射刷屏。
function sporeLogicWarnTitanMotion(server, context, stage, value) {
    context = context || {};
    let titan = String(context.titan || 'unknown');
    let profile = String(context.profile || 'unknown');
    let shot = String(context.shot || 'unknown');
    let trajectory = String(context.trajectory || 'default');
    let key = titan + '|' + profile + '|' + shot + '|' + trajectory + '|' + stage;
    let tick = sporeLogicFiniteNumber(server && server.tickCount, 0);
    let lastTick = UDSD_SPORE_TITAN_MOTION_WARNINGS[key];
    if (lastTick !== undefined && tick >= lastTick && tick - lastTick < 1200) return;
    UDSD_SPORE_TITAN_MOTION_WARNINGS[key] = tick;
    let vec = sporeLogicFiniteVec3(value);
    let raw = 'vector=unreadable';
    if (vec) {
        raw = 'x=' + vec.x + ',y=' + vec.y + ',z=' + vec.z;
    } else {
        try {
            raw = 'x=' + sporeLogicFiniteNumber(value && value.x, NaN) +
                ',y=' + sporeLogicFiniteNumber(value && value.y, NaN) +
                ',z=' + sporeLogicFiniteNumber(value && value.z, NaN);
        } catch (e) {}
    }
    console.warn('[UDSD][SporeTitan] PROJECTILE_MOTION_INVALID' +
        ' titan=' + titan + ', profile=' + profile + ', shot=' + shot +
        ', trajectory=' + trajectory + ', stage=' + stage + ', ' + raw);
}

function sporeLogicAimPointWithSpread(target, spreadBlocks) {
    target = sporeLogicFiniteVec3(target);
    if (!target) return null;
    let spread = Math.max(0, sporeLogicFiniteNumber(spreadBlocks, 0));
    return {
        x: Number(target.x) + (Math.random() - 0.5) * spread,
        y: Number(target.y),
        z: Number(target.z) + (Math.random() - 0.5) * spread
    };
}

function sporeLogicDirectionToPoint(source, target) {
    source = sporeLogicFiniteVec3(source);
    target = sporeLogicFiniteVec3(target);
    if (!source || !target) return null;
    let dx = target.x - source.x;
    let dy = target.y - source.y;
    let dz = target.z - source.z;
    let length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (!isFinite(length) || length < 0.001) return null;
    return { x: dx / length, y: dy / length, z: dz / length };
}

// 在较短飞行时间一侧解出抬角，保持规定初速并补偿逐 tick 下坠。
function sporeLogicDirectDropVelocity(source, target, launchSpeed, gravity) {
    source = sporeLogicFiniteVec3(source);
    target = sporeLogicFiniteVec3(target);
    if (!source || !target) return null;
    let dx = target.x - source.x;
    let dy = target.y - source.y;
    let dz = target.z - source.z;
    let horizontal = Math.sqrt(dx * dx + dz * dz);
    let speed = Math.max(0.1, sporeLogicFiniteNumber(launchSpeed, 0.1));
    let g = Math.max(0.001, sporeLogicFiniteNumber(gravity, 0.001));
    if (!isFinite(horizontal) || horizontal < 0.001) {
        return { x: 0, y: dy >= 0 ? speed : -speed, z: 0, gravity: g };
    }
    let low = 0;
    let high = speed / g;
    for (let i = 0; i < 20; i++) {
        let time = (low + high) / 2;
        let vxz = horizontal / time;
        let vy = dy / time + 0.5 * g * (time - 1);
        if (vxz * vxz + vy * vy > speed * speed) low = time;
        else high = time;
    }
    let compensatedY = dy + 0.5 * g * high * (high - 1);
    let scale = speed / Math.sqrt(horizontal * horizontal + compensatedY * compensatedY);
    return sporeLogicFiniteVec3({
        x: dx * scale,
        y: compensatedY * scale,
        z: dz * scale,
        gravity: g
    }) ? { x: dx * scale, y: compensatedY * scale, z: dz * scale, gravity: g } : null;
}

// 高抛迫击炮弹道：最高点按射程增长，且始终高于目标至少8格。
function sporeLogicMortarVelocity(source, target) {
    source = sporeLogicFiniteVec3(source);
    target = sporeLogicFiniteVec3(target);
    if (!source || !target) return null;
    let dx = target.x - source.x;
    let dy = target.y - source.y;
    let dz = target.z - source.z;
    let horizontal = Math.sqrt(dx * dx + dz * dz);
    let g = sporeLogicFiniteNumber(CONF_TITAN_BARRAGE.MORTAR_GRAVITY, NaN);
    if (!isFinite(horizontal) || horizontal < 0.001 || !isFinite(g) || g <= 0) return null;

    let normalApex = Math.min(56, Math.max(18, horizontal * 0.5));
    let apexAboveSource = Math.max(normalApex, dy + 8);
    let initialY = Math.sqrt(Math.max(0.001, 2 * g * apexAboveSource));
    let discriminant = Math.max(0.001, initialY * initialY - 2 * g * dy);
    let flightTicks = (initialY + Math.sqrt(discriminant)) / g;
    flightTicks = Math.max(30, Math.min(120, flightTicks));

    let result = {
        x: dx / flightTicks,
        y: (dy + 0.5 * g * flightTicks * (flightTicks - 1)) / flightTicks,
        z: dz / flightTicks,
        gravity: g,
        flightTicks: flightTicks
    };
    return sporeLogicFiniteVec3(result) ? result : null;
}

// 在给定方向周围生成圆锥形偏转；偏转角严格位于 minDegrees~maxDegrees。
function sporeLogicDirectionWithAngularOffset(direction, minDegrees, maxDegrees) {
    direction = sporeLogicFiniteVec3(direction);
    if (!direction) return null;
    let dx = direction.x, dy = direction.y, dz = direction.z;
    let length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (!isFinite(length) || length < 0.001) return null;
    dx /= length; dy /= length; dz /= length;

    let minAngle = Math.max(0, sporeLogicFiniteNumber(minDegrees, 0));
    let maxAngle = Math.max(minAngle, sporeLogicFiniteNumber(maxDegrees, minAngle));
    let theta = (minAngle + Math.random() * (maxAngle - minAngle)) * 3.141592653589793 / 180;
    let phi = Math.random() * 6.283185307179586;

    // 选取必定不与 direction 平行的参考平面，构造单位垂线。
    let ux, uy, uz;
    if (Math.abs(dx) > Math.abs(dz)) {
        ux = -dy; uy = dx; uz = 0;
    } else {
        ux = 0; uy = -dz; uz = dy;
    }
    let uLength = Math.sqrt(ux * ux + uy * uy + uz * uz);
    if (!isFinite(uLength) || uLength < 0.001) return { x: dx, y: dy, z: dz };
    ux /= uLength; uy /= uLength; uz /= uLength;

    // v = direction × u
    let vx = dy * uz - dz * uy;
    let vy = dz * ux - dx * uz;
    let vz = dx * uy - dy * ux;
    let radialX = ux * Math.cos(phi) + vx * Math.sin(phi);
    let radialY = uy * Math.cos(phi) + vy * Math.sin(phi);
    let radialZ = uz * Math.cos(phi) + vz * Math.sin(phi);
    let cosTheta = Math.cos(theta), sinTheta = Math.sin(theta);

    let result = {
        x: dx * cosTheta + radialX * sinTheta,
        y: dy * cosTheta + radialY * sinTheta,
        z: dz * cosTheta + radialZ * sinTheta
    };
    let resultLength = Math.sqrt(
        result.x * result.x + result.y * result.y + result.z * result.z
    );
    // Rhino 在某些实体朝向上曾让随机圆锥基向量退化为 NaN。
    // 此处退回“沿有效单位垂线偏转 theta”，仍严格保留 2~4°偏角。
    if (!isFinite(resultLength) || resultLength < 0.001) {
        let fallback = {
            x: dx * cosTheta + ux * sinTheta,
            y: dy * cosTheta + uy * sinTheta,
            z: dz * cosTheta + uz * sinTheta
        };
        let fallbackLength = Math.sqrt(
            fallback.x * fallback.x + fallback.y * fallback.y + fallback.z * fallback.z
        );
        if (!isFinite(fallbackLength) || fallbackLength < 0.001) {
            return { x: dx, y: dy, z: dz };
        }
        return {
            x: fallback.x / fallbackLength,
            y: fallback.y / fallbackLength,
            z: fallback.z / fallbackLength
        };
    }
    return {
        x: result.x / resultLength,
        y: result.y / resultLength,
        z: result.z / resultLength
    };
}

function sporeLogicShootProjectile(projectile, vx, vy, vz, server, context) {
    if (!projectile) return false;
    vx = sporeLogicFiniteNumber(vx, NaN);
    vy = sporeLogicFiniteNumber(vy, NaN);
    vz = sporeLogicFiniteNumber(vz, NaN);
    if (!isFinite(vx) || !isFinite(vy) || !isFinite(vz)) {
        sporeLogicWarnTitanMotion(server, context, 'set_motion', { x: vx, y: vy, z: vz });
        return false;
    }
    let length = Math.sqrt(vx * vx + vy * vy + vz * vz);
    if (!isFinite(length) || length < 0.001) {
        sporeLogicWarnTitanMotion(server, context, 'set_motion_zero', { x: vx, y: vy, z: vz });
        return false;
    }
    try {
        // 与本包中已长期使用的正常 small_cannon_shell 生成路径保持一致。
        // 不主动写弹体旋转：SBW 客户端会依据运动向量渲染，避免手写旋转产生 NaN。
        projectile.setMotion(vx, vy, vz);
    } catch (e) {
        console.warn('[UDSD][SporeTitan] PROJECTILE_SET_MOTION_FAILED: ' + e);
        return false;
    }
    return true;
}

function sporeLogicTitanProjectileForwardOffset(titan) {
    let forward = 3.0;
    try {
        let box = titan.getBoundingBox();
        let size = Math.max(Number(box.getXsize()), Number(box.getZsize()));
        if (isFinite(size)) forward = Math.max(3.0, size * 0.6 + 1.0);
    } catch (e) {}
    return forward;
}

// 在完整弹道解算之后向两侧偏转，避免下一次抬角补偿把散射弹拉回中心。
function sporeLogicOffsetTitanLaunchVelocity(velocity, degrees) {
    let original = sporeLogicFiniteVec3(velocity);
    if (!original) return null;
    degrees = sporeLogicFiniteNumber(degrees, 0);
    let angle = degrees * 3.141592653589793 / 180;
    let cos = Math.cos(angle);
    let sin = Math.sin(angle);
    let rotated = sporeLogicFiniteVec3({
        x: original.x * cos - original.z * sin,
        y: original.y,
        z: original.x * sin + original.z * cos
    });
    return rotated || original;
}

function sporeLogicSpawnTitanProjectile(level, titan, aim, shot, server, lateralAngle, context) {
    if (!level || !titan || !aim || !shot || !titan.isAlive()) return false;
    context = context || {
        titan: String(titan.type || 'unknown'),
        profile: 'unknown',
        shot: String(shot.kind || 'unknown'),
        trajectory: String(shot.trajectory || 'default')
    };
    let titanPos = sporeLogicEntityPosition(titan);
    if (!titanPos) return false;

    let source = sporeLogicFiniteVec3({ x: titanPos.x, y: sporeLogicEntityEyeY(titan), z: titanPos.z });
    let spreadInput = sporeLogicFiniteNumber(shot.spread, NaN);
    if (shot.spread !== undefined && !isFinite(spreadInput)) {
        sporeLogicWarnTitanMotion(server, context, 'spread_input', { x: spreadInput, y: 0, z: 0 });
    }
    let aimPoint = sporeLogicAimPointWithSpread(aim, shot.spread);
    if (!source) {
        sporeLogicWarnTitanMotion(server, context, 'source', source);
        return false;
    }
    if (!aimPoint) {
        sporeLogicWarnTitanMotion(server, context, 'aim', aim);
        return false;
    }
    let angularMinInput = sporeLogicFiniteNumber(shot.angularMin, NaN);
    let angularMaxInput = sporeLogicFiniteNumber(shot.angularMax, NaN);
    if ((shot.angularMin !== undefined && !isFinite(angularMinInput)) ||
        (shot.angularMax !== undefined && !isFinite(angularMaxInput))) {
        sporeLogicWarnTitanMotion(server, context, 'angular_input', {
            x: angularMinInput, y: angularMaxInput, z: 0
        });
    }
    let dir = sporeLogicDirectionToPoint(source, aimPoint);
    if (!dir) {
        try {
            let look = global.udsdSafeVec3(titan.getLookAngle());
            dir = sporeLogicDirectionWithAngularOffset(look, 0, 0);
        } catch (e) {}
    }
    if (!dir) dir = { x: 0, y: 0, z: 1 };

    try {
        let kind = shot.kind;
        let flat = shot.trajectory === 'flat';
        let projectile;
        let speed = sporeLogicFiniteNumber(CONF_TITAN_BARRAGE.SPEED_COMBAT, 6.0);

        if (kind === 'small_ap' || kind === 'coax_bullet') {
            projectile = level.createEntity('superbwarfare:small_cannon_shell');
            if (!projectile) return false;
            let coax = kind === 'coax_bullet';
            speed = coax ? 5 : speed;
            projectile.setDamageValue(coax ? 4 : 8);
            projectile.setExplosionDamageValue(coax ? 2 : 0);
            projectile.setExplosionRadiusValue(coax ? 1 : 0);
        } else if (kind === 'medium_cm') {
            if (!UDSD_SPORE_MEDIUM_ROCKET_TYPE) return false;
            projectile = level.createEntity('superbwarfare:medium_rocket');
            if (!projectile) return false;
            projectile.setType(UDSD_SPORE_MEDIUM_ROCKET_TYPE.CM);
            projectile.setDamageValue(CONF_TITAN_BARRAGE.CM_DIRECT);
            projectile.setExplosionDamageValue(CONF_TITAN_BARRAGE.CM_EXPLOSION);
            projectile.setExplosionRadiusValue(CONF_TITAN_BARRAGE.CM_RADIUS);
            projectile.setSpreadAmount(CONF_TITAN_BARRAGE.CM_CLUSTER_COUNT);
            projectile.setSpreadAngle(CONF_TITAN_BARRAGE.CM_CLUSTER_SPREAD);
        } else if (kind === 'cannon_ap') {
            if (!UDSD_SPORE_CANNON_SHELL_TYPE) return false;
            projectile = level.createEntity('superbwarfare:cannon_shell');
            if (!projectile) return false;
            speed = sporeLogicFiniteNumber(CONF_TITAN_BARRAGE.SPEED_LARGE, 2.0);
            projectile.setType(UDSD_SPORE_CANNON_SHELL_TYPE.AP);
            projectile.setDamageValue(60);
            projectile.setExplosionDamageValue(10);
            projectile.setExplosionRadiusValue(1);
        } else if (kind === 'small_air_bomb') {
            projectile = level.createEntity('superbwarfare:sc_50');
            if (!projectile) return false;
            projectile.setExplosionDamageValue(100);
            projectile.setExplosionRadiusValue(4);
        } else if (kind === 'taser_bullet') {
            projectile = level.createEntity('superbwarfare:taser_bullet');
            if (!projectile) return false;
            projectile.setWireLength(32);
            if (flat) {
                try {
                    projectile.setNoGravity(true);
                } catch (e) {
                    projectile.mergeNbt({ NoGravity: true });
                }
            }
        } else {
            return false;
        }

        if (!flat && shot.angularMax) {
            dir = sporeLogicDirectionWithAngularOffset(dir, shot.angularMin, shot.angularMax) || dir;
        }

        let forward = sporeLogicTitanProjectileForwardOffset(titan);
        let rawSpawnPoint = {
            x: source.x + dir.x * forward,
            y: source.y + dir.y,
            z: source.z + dir.z * forward
        };
        let spawnPoint = sporeLogicFiniteVec3(rawSpawnPoint);
        if (!spawnPoint) {
            sporeLogicWarnTitanMotion(server, context, 'spawn_point', rawSpawnPoint);
            return false;
        }
        if (flat) {
            // 从实际出膛点沿视线瞄准，校射不经过 AP 的抬角补偿。
            dir = sporeLogicDirectionToPoint(spawnPoint, aimPoint) || dir;
            if (shot.angularMax) {
                dir = sporeLogicDirectionWithAngularOffset(dir, shot.angularMin, shot.angularMax) || dir;
            }
        }
        let launchVelocity = null;
        if (shot.trajectory === 'mortar') {
            launchVelocity = sporeLogicMortarVelocity(spawnPoint, aimPoint);
        } else if (shot.trajectory === 'direct_drop') {
            launchVelocity = sporeLogicDirectDropVelocity(
                spawnPoint, aimPoint, speed, CONF_TITAN_BARRAGE.DIRECT_DROP_GRAVITY
            );
        }
        if (kind !== 'taser_bullet') {
            let gravity = shot.trajectory === 'mortar'
                ? sporeLogicFiniteNumber(CONF_TITAN_BARRAGE.MORTAR_GRAVITY, 0.10)
                : 0;
            projectile.setGravity(launchVelocity
                ? sporeLogicFiniteNumber(launchVelocity.gravity, gravity)
                : gravity);
        }
        if (!launchVelocity) {
            // 正上方或正下方重叠时，仍从碰撞箱外沿高抛方向发射。
            launchVelocity = shot.trajectory === 'mortar'
                ? { x: dir.x, y: Math.max(2, dir.y), z: dir.z }
                : { x: dir.x * speed, y: dir.y * speed, z: dir.z * speed };
        }
        // 在旋转向量前读取曲射求出的飞行时间；高抛不能套用直射寿命。
        let ticks = kind === 'coax_bullet' ? 20 : 16;
        if (shot.trajectory === 'mortar') {
            ticks = Math.min(128, Math.ceil(launchVelocity.flightTicks || 48) + 8);
        } else if (kind === 'cannon_ap') {
            let dx = aimPoint.x - spawnPoint.x, dz = aimPoint.z - spawnPoint.z;
            let vxz = Math.sqrt(launchVelocity.x * launchVelocity.x + launchVelocity.z * launchVelocity.z);
            let flight = vxz > 0.001 ? Math.sqrt(dx * dx + dz * dz) / vxz : Math.abs(aimPoint.y - spawnPoint.y) / speed;
            ticks = Math.min(60, Math.max(48, Math.ceil(flight) + 8));
        }
        let rawLateralAngle = sporeLogicFiniteNumber(lateralAngle, NaN);
        if (lateralAngle !== undefined && !isFinite(rawLateralAngle)) {
            sporeLogicWarnTitanMotion(server, context, 'lateral_angle', { x: rawLateralAngle, y: 0, z: 0 });
        }
        let safeLateralAngle = isFinite(rawLateralAngle) ? rawLateralAngle : 0;
        if (safeLateralAngle) {
            launchVelocity = sporeLogicOffsetTitanLaunchVelocity(launchVelocity, safeLateralAngle);
        }
        let rawLaunchVelocity = launchVelocity;
        launchVelocity = sporeLogicFiniteVec3(rawLaunchVelocity);
        if (!launchVelocity) {
            sporeLogicWarnTitanMotion(server, context, 'launch_velocity', rawLaunchVelocity);
            return false;
        }

        try { projectile.setOwner(titan); } catch (e) {}
        projectile.setPosition(spawnPoint.x, spawnPoint.y, spawnPoint.z);
        if (!sporeLogicShootProjectile(
            projectile, launchVelocity.x, launchVelocity.y, launchVelocity.z, server, context
        )) {
            return false;
        }

        sporeLogicArmArtilleryProjectile(projectile, ticks, kind);
        projectile.spawn();
        return true;
    } catch (e) {
        console.warn('[UDSD][SporeTitan] 灾厄炮弹生成失败 kind=' + shot.kind + ': ' + e);
        return false;
    }
}

function sporeLogicTryStartTitanBarrage(titan, level, server, titanProfile) {
    if (!titan || !level || !server || !titanProfile || !titanProfile.barrage) return false;
    let barrage = CONF_TITAN_BARRAGE.PROFILES[String(titanProfile.barrage)];
    if (!barrage) return false;

    let candidates = sporeLogicFindTitanBarrageTargets(titan, level);
    if (candidates.length <= 0) return false;
    // 每次十秒脉冲仍按统一概率决定是否发动炮击；难度不再替换弹种。
    if (Math.random() >= CONF_TITAN.BARRAGE_CHANCE) return false;

    let target = sporeLogicSelectTitanBarrageTarget(candidates, barrage.priority);
    if (!target) return false;

    let titanType = String(titan.type);
    let targetType = String(target.type);
    let scheduledShots = sporeLogicBuildTitanBarrageSchedule(barrage, target);
    let barrageState = { cancelled: false };
    scheduledShots.forEach((scheduledShot, index) => {
        server.scheduleInTicks(Number(scheduledShot.delay || 0), () => {
            if (barrageState.cancelled) return;
            if (!sporeLogicIsActiveProjectileSource(titan, level)) {
                barrageState.cancelled = true;
                console.info('[UDSD][SporeTitan] BARRAGE_CANCEL source_missing titan=' + titanType);
                return;
            }
            // 整轮只保留首次锁定的实体引用；延迟发射时直接读取其当前坐标，
            // 不检查目标存活、距离，也不重新索敌。
            if (!target) return;
            let targetPos = sporeLogicEntityPosition(target);
            if (!targetPos) return;
            let aim = {
                x: targetPos.x,
                y: sporeLogicEntityEyeY(target),
                z: targetPos.z
            };
            if (!isFinite(aim.x) || !isFinite(aim.y) || !isFinite(aim.z)) return;
            let spawned = false;
            for (let i = 0; i < scheduledShot.count; i++) {
                let shot = i === 0 && scheduledShot.firstShot
                    ? Object.assign({}, scheduledShot, scheduledShot.firstShot)
                    : scheduledShot;
                scheduledShot.lateralAngles.forEach(angle => {
                    let motionContext = {
                        titan: titanType,
                        profile: String(titanProfile.barrage),
                        shot: String(shot.kind) + ':lateral=' + String(angle),
                        trajectory: String(shot.trajectory || 'default')
                    };
                    if (sporeLogicSpawnTitanProjectile(level, titan, aim, shot, server, angle, motionContext)) {
                        spawned = true;
                    }
                });
            }
            if (spawned && index === 0 && scheduledShot.kind === 'coax_bullet') {
                console.info('[UDSD][SporeTitan] COAX_OK titan=' + titanType + ', target=' + targetType);
            }
            if (!spawned && index === 0) {
                console.warn('[UDSD][SporeTitan] 炮击轮次已触发，但首发弹体生成失败: titan=' +
                    titanType + ', kind=' + String(scheduledShot.kind));
            }
        });
    });

    console.info(
        `[UDSD][SporeTitan] BARRAGE titan=${titanType} profile=${titanProfile.barrage}` +
        ` target=${targetType} shots=${scheduledShots.reduce((total, shot) => total + shot.count * shot.lateralAngles.length, 0)}` +
        ` duration=${scheduledShots.length > 0 ? scheduledShots[scheduledShots.length - 1].delay : 0}` +
        ` ammoMode=profile`
    );
    return true;
}

// ======================================================
// 炮兵投射物
// ======================================================
function configureGhastFireball(projectile, nx, ny, nz) {
    if (!projectile) return;
    let powerX = Number(nx) * 0.1;
    let powerY = Number(ny) * 0.1;
    let powerZ = Number(nz) * 0.1;
    // 1.20.1 AbstractHurtingProjectile 的三个公开 SRG 字段。
    // 出生数据包直接读取它们；只改 NBT 会出现客户端先按默认南向飞、再被服务端拉回的现象。
    try {
        projectile.f_36813_ = powerX;
        projectile.f_36814_ = powerY;
        projectile.f_36815_ = powerZ;
    } catch (e) {}
    try {
        projectile.mergeNbt({
            ExplosionPower: CONF_ARTILLERY.FIREBALL_EXPLOSION_POWER,
            power: [powerX, powerY, powerZ]
        });
    } catch (e) {}
}

function sporeLogicPrepareProjectile(projectile, attacker, eyeY, nx, ny, nz, moveOutsideShooter) {
    if (!projectile || !attacker) return;
    try { projectile.setOwner(attacker); } catch (e) {}

    if (moveOutsideShooter) {
        let forward = 1.5;
        try {
            let bb = attacker.getBoundingBox();
            let horizontalSize = Math.max(Number(bb.getXsize()), Number(bb.getZsize()));
            if (isFinite(horizontalSize)) forward = Math.max(1.5, horizontalSize * 0.6 + 0.9);
        } catch (e) {}

        projectile.setPosition(
            attacker.x + nx * forward,
            eyeY + ny * Math.min(0.75, forward * 0.35),
            attacker.z + nz * forward
        );
    }
}

function sporeLogicAim(attacker, target, spread, arcFactor) {
    let ax = Number(attacker.x);
    let ay = Number(attacker.y) + 1.4;
    try { ay = Number(attacker.getEyeY()); } catch (e) {}

    let tz = Number(target.z) + (Math.random() - 0.5) * spread;
    let tx = Number(target.x) + (Math.random() - 0.5) * spread;
    let horizontal = Math.sqrt(
        (tx - ax) * (tx - ax) +
        (tz - Number(attacker.z)) * (tz - Number(attacker.z))
    );
    let lift = typeof arcFactor === 'function' ? arcFactor(horizontal) : horizontal * Number(arcFactor || 0);
    let ty = Number(target.y) + 0.8 + lift +
        (Math.random() - 0.5) * spread * 0.25;

    let dx = tx - ax;
    let dy = ty - ay;
    let dz = tz - Number(attacker.z);
    let len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (!isFinite(len) || len < 0.001) return null;

    return {
        eyeY: ay,
        nx: dx / len,
        ny: dy / len,
        nz: dz / len,
        distance: len
    };
}

function sporeLogicProjectileSettings(kind) {
    // 酸球沿用原生重力，降低初速让下坠更明显，并按距离补偿抛物线。
    if (kind === 'heavy_acid_ball') return { arc: distance => 0.0075 * distance * distance, speed: 2.1 };
    if (kind === 'stinger') return { arc: distance => 0.0055 * distance * distance, speed: CONF_ARTILLERY.SPEEDS.arrow };
    if (kind === 'arrow' || kind === 'plain_stinger' || kind === 'acid_ball' || kind === 'assassin_bullet' || kind === 'tar' || kind === 'tar_ignited' || kind === 'taser_bullet') {
        return { arc: 0.10, speed: CONF_ARTILLERY.SPEEDS.arrow };
    }
    if (kind === 'small_ap' || kind === 'small_aa' || kind === 'small_grape') {
        return { arc: 0.0, speed: CONF_ARTILLERY.SPEEDS.shell };
    }
    if (kind === 'small_rocket') return { arc: 0.0, speed: CONF_ARTILLERY.SPEEDS.rocket };
    if (kind === 'fireball' || kind === 'wither_skull') return { arc: 0.0, speed: CONF_ARTILLERY.SPEEDS.fireball };
    if (kind === 'gun_grenade') return { arc: 0.10, speed: CONF_ARTILLERY.SPEEDS.grenade };
    if (kind === 'bile') return { arc: 0.05, speed: 2.0 };
    return { arc: 0.02, speed: CONF_ARTILLERY.SPEEDS.biological };
}

function sporeLogicSpawnOrdinaryArtilleryProjectile(attacker, target, level, kind, spread, server) {
    let settings = sporeLogicProjectileSettings(kind);
    let aim = sporeLogicAim(attacker, target, spread, settings.arc);
    if (!aim) return false;

    let entityId = null;
    if (kind === 'arrow') entityId = 'minecraft:arrow';
    else if (kind === 'stinger' || kind === 'plain_stinger') entityId = 'spore:stinger';
    else if (kind === 'fireball') entityId = 'minecraft:fireball';
    else if (kind === 'acid_ball' || kind === 'heavy_acid_ball') entityId = 'spore:acid_ball';
    else if (kind === 'spit_0' || kind === 'spit_1' || kind === 'spit_2') entityId = 'spore:spit';
    else if (kind === 'assassin_bullet') entityId = 'spore:assassin_bullet';
    else if (kind === 'tar' || kind === 'tar_ignited') entityId = 'spore:tar_ball';
    else if (kind === 'small_ap' || kind === 'small_aa' || kind === 'small_grape') entityId = 'superbwarfare:small_cannon_shell';
    else if (kind === 'small_rocket') entityId = 'superbwarfare:small_rocket';
    else if (kind === 'gun_grenade') entityId = 'superbwarfare:gun_grenade';
    else if (kind === 'taser_bullet') entityId = 'superbwarfare:taser_bullet';
    else if (kind === 'wither_skull') entityId = 'minecraft:wither_skull';
    else if (kind === 'bile') entityId = 'spore:bile';
    if (!entityId) return false;

    let projectile = null;
    try { projectile = level.createEntity(entityId); } catch (e) {}
    if (!projectile) return false;

    sporeLogicPrepareProjectile(projectile, attacker, aim.eyeY, aim.nx, aim.ny, aim.nz, true);

    try {
        if (kind === 'fireball' || kind === 'wither_skull') {
            configureGhastFireball(projectile, aim.nx, aim.ny, aim.nz);
        } else if (kind === 'stinger') {
            projectile.setDamage(6.0);
        } else if (kind === 'plain_stinger') {
            projectile.setPoison(false);
        } else if (kind === 'tar_ignited') {
            projectile.setIgnited(true);
        } else if (kind === 'spit_0') {
            projectile.setType(0);
        } else if (kind === 'spit_1') {
            projectile.setType(1);
        } else if (kind === 'spit_2') {
            projectile.setType(2);
        } else if (kind === 'assassin_bullet') {
            // 该弹原生最低伤害为目标最大生命的 20%；4 点仅作为无百分比目标的基础值。
            projectile.setDamage(4.0);
        } else if (kind === 'small_ap') {
            // 普通真菌小口径 AP：压低原生大范围爆炸，突出直击。
            projectile.setDamageValue(6.0);
            projectile.setExplosionDamageValue(0.0);
            projectile.setExplosionRadiusValue(1.0);
        } else if (kind === 'small_aa') {
            // 普通真菌小口径 AA：保留防空拦截能力，伤害略低于 AP。
            projectile.antiAir(true);
            projectile.setDamageValue(6.0);
            projectile.setExplosionDamageValue(0.0);
            projectile.setExplosionRadiusValue(1.0);
        } else if (kind === 'small_grape') {
            projectile.setDamageValue(25.0);
            projectile.setExplosionDamageValue(0.0);
            projectile.setExplosionRadiusValue(1.0);
        } else if (kind === 'small_rocket') {
            projectile.setDamageValue(60.0);
            projectile.setExplosionDamageValue(22.0);
            projectile.setExplosionRadiusValue(4.0);
        } else if (kind === 'taser_bullet') {
            // 原生公式为 10 + 4×线长；10 级线长覆盖 48 格索敌范围。
            projectile.setWireLength(10);
        } else if (kind === 'bile') {
            // 裸生成的 BileProjectile 基础伤害为0；补入轻型直击伤害并保留原生胆汁效果。
            projectile.setDamage(4.0);
        } else if (kind === 'gun_grenade') {
            // 裸 createEntity 的 SBW 枪榴弹三项伤害均为 0，必须补齐才能正常爆炸伤害。
            projectile.setDamageValue(20.0);
            projectile.setExplosionDamageValue(40.0);
            projectile.setExplosionRadiusValue(3.0);
            projectile.setGravityValue(0.03);
        }
    } catch (e) {
        console.warn(`[UDSD][SporeArtillery] 配置弹体失败 kind=${kind}, entity=${entityId}: ${e}`);
        if (entityId === 'spore:stinger') return false;
    }

    sporeLogicArmArtilleryProjectile(projectile, sporeLogicOrdinaryLife(kind, aim, settings), kind);
    projectile.setMotion(aim.nx * settings.speed, aim.ny * settings.speed, aim.nz * settings.speed);
    projectile.spawn();
    if (kind === 'fireball' || kind === 'wither_skull') {
        // 与灾厄火球保持一致，生成后再次写入加速度与速度，避免默认朝向覆盖瞄准向量。
        configureGhastFireball(projectile, aim.nx, aim.ny, aim.nz);
        projectile.setMotion(aim.nx * settings.speed, aim.ny * settings.speed, aim.nz * settings.speed);
    }
    return true;
}

function sporeLogicAddShots(shots, kind, min, max) {
    let count = sporeLogicRandomInt(min, max);
    for (let i = 0; i < count; i++) shots.push(kind);
}

function sporeLogicShuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let value = array[i];
        array[i] = array[j];
        array[j] = value;
    }
    return array;
}

function sporeLogicBuildArtilleryVolley(mob, profile) {
    let shots = [];
    let volley = profile.volley;

    if (volley === 'spitter') {
        shots.push('heavy_acid_ball', 'heavy_acid_ball', 'heavy_acid_ball', 'spit_1', 'spit_1');
    // } else if (volley === 'fortress') {
    //     sporeLogicAddShots(shots, 'small_aa', 1, 1);
    } else if (volley === 'nuclea') {
        sporeLogicAddShots(shots, 'plain_stinger', 4, 12);
        sporeLogicAddShots(shots, 'assassin_bullet', 0, 4);
    } else if (volley === 'scavenger') {
        sporeLogicAddShots(shots, 'spit_0', 2, 4);
        sporeLogicAddShots(shots, 'spit_2', 1, 3);
    } else if (volley === 'gorgon') {
        sporeLogicAddShots(shots, 'small_ap', 1, 1);
    } else if (volley === 'easter_rocket') {
        sporeLogicAddShots(shots, 'small_rocket', 1, 1);
    } else if (volley === 'grober') {
        let variant = String(mob.persistentData.udsdOrdinaryArtilleryVariant || '');
        if (!variant) {
            try {
                let customName = mob.getCustomName();
                if (customName) variant = String(customName.getString());
            } catch (e) {}
        }
        if (variant === 'Omni-Man') sporeLogicAddShots(shots, 'small_aa', 3, 3);
        else sporeLogicAddShots(shots, 'small_ap', 1, 1);
    } else if (volley === 'brot') {
        sporeLogicAddShots(shots, 'spit_1', 2, 3);
    } else if (volley === 'biobloob') {
        shots.push('spit_1', 'spit_1', 'spit_1', 'acid_ball', 'bile', 'tar');
    } else if (volley === 'conductor') {
        shots.push('taser_bullet');
    } else if (volley === 'hvindicator') {
        sporeLogicAddShots(shots, 'wither_skull', 5, 5);
    } else if (volley === 'hevoker') {
        sporeLogicAddShots(shots, 'bile', 2, 6);
    } else if (volley === 'vanguard') {
        sporeLogicAddShots(shots, 'plain_stinger', 8, 12);
        sporeLogicAddShots(shots, 'tar_ignited', 2, 6);
    } else if (volley === 'construct') {
        sporeLogicAddShots(shots, 'arrow', 2, 5);
        sporeLogicAddShots(shots, 'fireball', 3, 5);
    } else if (volley === 'wendigo') {
        sporeLogicAddShots(shots, 'stinger', 3, 5);
    }
    return sporeLogicShuffle(shots);
}

function fireProjectile(mob, target, level, server, profile) {
    if (!mob || !target || !level || !server || !profile) return false;
    if (!isValidDelayedTacticalTarget(mob, target, level, 0, profile.range)) return false;
    let shots = sporeLogicBuildArtilleryVolley(mob, profile);
    if (shots.length <= 0) return false;
    let sound = profile.firingSound || 'minecraft:entity.slime.jump';
    level.playSound(null, mob.x, mob.y, mob.z, sound, 'hostile', 1.0, profile.firingSound ? 1.0 : 0.75);
    let spawnedCount = 0;
    shots.forEach(kind => {
        if (sporeLogicSpawnOrdinaryArtilleryProjectile(mob, target, level, kind, profile.spread, server)) {
            spawnedCount++;
        }
    });
    if (spawnedCount < shots.length) {
        console.warn('[UDSD][SporeArtillery] 炮弹生成不全: attacker=' + String(mob.type) +
            ', spawned=' + spawnedCount + '/' + shots.length);
    }
    return spawnedCount > 0;
}

// ======================================================
// 全维度普通炮兵/灾厄战斗扫描 + 净化器维护
// ======================================================
LevelEvents.tick(event => {
    const level = event.level;
    const server = event.server;
    if (!level || !server || level.isClientSide()) return;

    // 扫描节拍使用稳定的服务器 tick；实体冷却使用会随世界持久化的 gameTime。
    // level.time 在部分 KubeJS LevelEvent 包装器中并不是稳定的数值属性，
    // 转成 NaN 后会让两套扫描永久静默跳过。
    let scanTick = Number(server.tickCount || 0);
    let time = sporeLogicWorldTime(level, server);
    if (!isFinite(scanTick)) return;
    let dim = String(level.dimension);
    let isArtilleryTick = scanTick % CONF_ARTILLERY.SCAN_INTERVAL === 0;
    // 每秒只做一次廉价发现扫描；实际十秒 CD 保存在每个灾厄实体自己的 NBT 中。
    let isTitanTick = scanTick % CONF_ARTILLERY.SCAN_INTERVAL === 0;


    if (isArtilleryTick || isTitanTick) {
        let processedArtillery = new Set();
        let processedTitans = new Set();
        let AABB = sporeLogicGetAABBClass();

        if (!UDSD_SPORE_COMBAT_SCAN_LOGGED) {
            UDSD_SPORE_COMBAT_SCAN_LOGGED = true;
            console.info('[UDSD][SporeCombat] 普通炮兵/灾厄脉冲扫描已运行，serverTick=' +
                scanTick + ', gameTime=' + time + ', dim=' + dim);
        }

        // LevelEvents.tick 已经按实际世界分别触发；直接使用本 level 的玩家，
        // 不再检查或限制任何维度名称。
        level.players.forEach(player => {
            if (!player || !player.isAlive()) return;

            // 玩家只作为已加载战场的扫描锚点；每个炮兵随后按自身 profile.range 独立索敌。
            let anchorRadius = CONF_ARTILLERY.ANCHOR_RADIUS;
            let box = new AABB(
                player.x - anchorRadius, player.y - anchorRadius, player.z - anchorRadius,
                player.x + anchorRadius, player.y + anchorRadius, player.z + anchorRadius
            );

            // Java 世界实体查询仍然只做原来的一次。
            let nearbyEntities = level.getEntitiesWithin(box);

            // 原版代码随后会：
            // 1) 遍历一次构造 tacticalTargets；
            // 2) filter 一次构造 vehicleTargets；
            // 3) 炮兵再遍历 nearbyEntities；
            // 4) Titan 再遍历 nearbyEntities。
            //
            // 现在在一遍 Rhino 循环里同时完成这些分类。
            let buckets = sporeLogicClassifyNearbyCombatEntities(
                player,
                nearbyEntities,
                isArtilleryTick,
                isTitanTick
            );

            let tacticalTargets = buckets.tacticalTargets;
            let vehicleTargets = buckets.vehicleTargets;

            if (!UDSD_SPORE_COMBAT_CLASSIFICATION_LOGGED &&
                (buckets.artillery.length > 0 || buckets.titans.length > 0 || vehicleTargets.length > 0)) {
                UDSD_SPORE_COMBAT_CLASSIFICATION_LOGGED = true;
                console.info('[UDSD][SporeCombat] 分类命中: artillery=' + buckets.artillery.length +
                    ', titans=' + buckets.titans.length + ', vehicles=' + vehicleTargets.length +
                    ', tactical=' + tacticalTargets.length);
            }

            if (isArtilleryTick) {
                buckets.artillery.forEach(mob => {
                    if (!mob || !mob.isAlive()) return;
                    let id = String(mob.uuid);
                    if (processedArtillery.has(id)) return;
                    processedArtillery.add(id);
                    let mobType = String(mob.type);
                    let profile = CONF_ARTILLERY.PROFILES[mobType];
                    if (!profile) return;
                    if (!sporeLogicGetPersistentBoolean(mob, 'udsdOrdinaryArtilleryEnabled')) return;
                    if (mobType === 'spore:inf_contruct') {
                        try { if (!mob.isActive()) return; } catch (e) {}
                    }

                    if (profile.angryParticles) {
                        level.spawnParticles(
                            'minecraft:angry_villager', true,
                            mob.x, mob.y + 1.8, mob.z,
                            2, 0.35, 0.35, 0.35, 0.01
                        );
                    }

                    let nextFire = Number(mob.persistentData.udsdOrdinaryArtilleryNextTick || 0);
                    if (!isFinite(nextFire)) nextFire = 0;
                    if (time < nextFire) return;

                    let range = Number(profile.range || 0);
                    let targetBox = new AABB(
                        mob.x - range, mob.y - range, mob.z - range,
                        mob.x + range, mob.y + range, mob.z + range
                    );
                    let target = selectPreferredArtilleryTarget(mob, profile, level.getEntitiesWithin(targetBox));
                    if (!target) return;

                    // 冷却在整轮开始时写入实体自身；不同种类、不同个体互不共享计数。
                    mob.persistentData.udsdOrdinaryArtilleryNextTick = time + Number(profile.cooldown || 20);
                    let fireLogKey = mobType;
                    if (!UDSD_SPORE_ARTILLERY_FIRE_LOGGED.has(fireLogKey)) {
                        UDSD_SPORE_ARTILLERY_FIRE_LOGGED.add(fireLogKey);
                        console.info('[UDSD][SporeArtillery] 首轮开火: attacker=' + fireLogKey +
                            ', target=' + String(target.type) + ', range=' + profile.range);
                    }
                    fireProjectile(mob, target, level, server, profile);
                });
            }

            if (isTitanTick) {
                buckets.titans.forEach(titan => {
                    if (!titan || !titan.isAlive()) return;

                    let type = String(titan.type);
                    let id = String(titan.uuid);

                    if (processedTitans.has(id)) return;
                    processedTitans.add(id);

                    let profile = getTitanProfile(type);
                    if (!profile) return;

                    // 每个 Boss 独立计时。第一次被扫描到时开始自己的十秒 CD，
                    // 不与同类、其它灾厄或世界全局 tick 相位共享。
                    let nextPulse = Number(titan.persistentData.udsdTitanPulseNextTick || 0);
                    if (!isFinite(nextPulse) || nextPulse <= 0) {
                        titan.persistentData.udsdTitanPulseNextTick = time + CONF_TITAN.INTERVAL;
                        return;
                    }
                    if (time < nextPulse) return;
                    titan.persistentData.udsdTitanPulseNextTick = time + CONF_TITAN.INTERVAL;

                    let radius = Number(profile.radius || CONF_TITAN.DEFAULT_RADIUS);
                    let damage = Number(profile.vehicleDamage || 0);
                    let pulseMotion = profile.pulseMotion || 'outward';

                    if (
                        !isFinite(radius) ||
                        radius <= 0 ||
                        !isFinite(damage) ||
                        damage <= 0
                    ) return;

                    let rSq = radius * radius;
                    let targets = [];
                    let pulseBox = titan.getBoundingBox().inflate(radius, radius, radius);
                    level.getEntitiesWithin(pulseBox).forEach(target => {
                        if (!target || !target.isAlive() || String(target.uuid) === id) return;
                        let dSq = sporeLogicDistSq(titan, target);
                        if (!isFinite(dSq) || dSq > rSq) return;
                        let takeDamage = isTitanPulseLivingDamageTarget(target) || isVehicleTarget(target);
                        let applyMotion = pulseMotion !== 'none' && isTitanPulseMotionTarget(target);
                        if (takeDamage || applyMotion) targets.push({ target: target, takeDamage: takeDamage, applyMotion: applyMotion });
                    });

                    let heavy = damage >= 250;

                    // 脉冲是 Boss 自身的周期事件，不以“是否找到目标”为触发前提。
                    // 粒子始终播放；伤害仅结算给本次范围查询命中的指定目标类型。
                    level.spawnParticles(
                        'minecraft:explosion_emitter',
                        true,
                        titan.x,
                        titan.y + 0.5,
                        titan.z,
                        heavy ? 2 : 1,
                        0,
                        0,
                        0,
                        0
                    );

                    level.spawnParticles(
                        'minecraft:cloud',
                        true,
                        titan.x,
                        titan.y + 0.2,
                        titan.z,
                        heavy ? 10 : 4,
                        2.0,
                        0.2,
                        2.0,
                        0.1
                    );

                    if (!UDSD_SPORE_TITAN_PULSE_LOGGED.has(type)) {
                        UDSD_SPORE_TITAN_PULSE_LOGGED.add(type);
                        console.info('[UDSD][SporeTitan] 首次周期脉冲: titan=' + type +
                            ', targets=' + targets.length + ', damage=' + damage + ', radius=' + radius);
                    }

                    targets.forEach(entry => {
                        let target = entry.target;
                        let takeDamage = entry.takeDamage;
                        let applyMotion = entry.applyMotion;
                        if (!target.isAlive()) return;
                        if (takeDamage) {
                            // generic 无攻击者，保留原伤害结算且不产生原版受击击退。
                            target.attack(level.damageSources().generic(), damage);
                        }
                        if (applyMotion && target.isAlive()) {
                            sporeLogicApplyTitanPulseMotion(titan, target, pulseMotion);
                        }
                    });

                    // Kraken 双层脉冲：必须先完整结算内圈，再查询并结算外圈。
                    // 外圈仍覆盖内圈，因此原本位于内圈且存活的目标会正常承受第二次伤害；
                    // 两圈均只结算伤害。
                    if (type === 'spore:kraken' && profile.outerPulse) {
                        let outerRadius = Number(profile.outerPulse.radius || 12);
                        let outerRadiusSq = outerRadius * outerRadius;
                        let outerTargets = [];
                        let outerBox = titan.getBoundingBox().inflate(
                            outerRadius,
                            outerRadius,
                            outerRadius
                        );

                        level.getEntitiesWithin(outerBox).forEach(target => {
                            if (!target || !target.isAlive() || String(target.uuid) === id) return;
                            let validTarget =
                                isTitanPulseLivingDamageTarget(target) ||
                                isVehicleTarget(target);
                            if (!validTarget) return;
                            let dSq = sporeLogicDistSq(titan, target);
                            if (!isNaN(dSq) && dSq <= outerRadiusSq) outerTargets.push(target);
                        });

                        level.spawnParticles(
                            'minecraft:cloud',
                            true,
                            titan.x,
                            titan.y + 0.2,
                            titan.z,
                            8,
                            4.0,
                            0.3,
                            4.0,
                            0.12
                        );

                        outerTargets.forEach(target => {
                            if (!target || !target.isAlive()) return;
                            let outerDamage =
                                isTitanPulseLivingDamageTarget(target)
                                    ? Number(profile.outerPulse.livingDamage || 2)
                                    : Number(profile.outerPulse.vehicleDamage || 40);
                            target.attack(level.damageSources().generic(), outerDamage);
                        });
                    }

                    sporeLogicTryStartTitanBarrage(titan, level, server, profile);
                });
            }
        });
    }

    if (time % 1200 === 0) {
        let purifiers = getPurifiers(server);
        let kept = [];
        let changed = false;
        let AABB = sporeLogicGetAABBClass();

        purifiers.forEach(p => {
            if (!p || p.dim !== dim) {
                if (p) kept.push(p);
                return;
            }

            let block = level.getBlock(p.x, p.y, p.z);
            if (!block || block.id !== 'kubejs:spore_purifier') {
                changed = true;
                return;
            }

            kept.push(p);
            let box = new AABB(p.x-16, p.y-16, p.z-16, p.x+17, p.y+17, p.z+17);
            level.getEntitiesWithin(box).forEach(entity => {
                let type = String(entity.type);
                if (type !== 'minecraft:villager' && type !== 'minecraft:wandering_trader') return;
                sporeLogicRemoveEffectSafe(entity, 'spore:mycelium_ef');
                entity.potionEffects.add('minecraft:regeneration', 600, 1, false, true);
            });
        });

        if (changed) savePurifiers(server, kept);
    }
});

// ======================================================
// 普通生物炮兵生成升级
// ======================================================
EntityEvents.spawned(event => {
    const entity = event.entity;
    const level = event.level;
    if (!entity || !level || level.isClientSide()) return;

    let type = String(entity.type);
    if (UDSD_TITAN_MOB_SET.has(type)) {
        let nextPulse = Number(entity.persistentData.udsdTitanPulseNextTick || 0);
        if (!isFinite(nextPulse) || nextPulse <= 0) {
            entity.persistentData.udsdTitanPulseNextTick =
                sporeLogicWorldTime(level, event.server) + CONF_TITAN.INTERVAL;
        }
    }

    let profile = CONF_ARTILLERY.PROFILES[type];
    if (!profile) return;

    // 该标记会持久化，实体卸载/重载时不会重复掷升级概率。
    let alreadyRolled = sporeLogicGetPersistentBoolean(entity, 'udsdOrdinaryArtilleryRolled');
    if (alreadyRolled) return;
    sporeLogicPutPersistentBoolean(entity, 'udsdOrdinaryArtilleryRolled', true);

    let enabled = Math.random() < Number(profile.chance || 0);
    sporeLogicPutPersistentBoolean(entity, 'udsdOrdinaryArtilleryEnabled', enabled);
    if (!enabled) return;

    sporeLogicApplyOrdinaryArtilleryUpgrade(entity, profile);
    entity.persistentData.udsdOrdinaryArtilleryNextTick =
        sporeLogicWorldTime(level, event.server) + Number(profile.cooldown || 20);
});

// ======================================================
// Mound 生成修正（Arena 已移至独立文件）
// ======================================================
EntityEvents.spawned(event => {
    const entity = event.entity;
    const level = event.level;
    const server = event.server;
    if (!entity || !level || !server || level.isClientSide()) return;
    if (entity.type.toString() !== 'spore:mound') return;

    if (String(level.dimension) === 'minecraft:the_nether' && entity.y >= 127) {
        event.cancel();
        entity.discard();
        return;
    }

    if (entity.persistentData.hasProcessed) return;
    entity.persistentData.hasProcessed = true;

    if (String(level.dimension) !== 'minecraft:overworld') return;

    let x = Math.floor(entity.x);
    let z = Math.floor(entity.z);
    let minY = Number(level.getMinBuildHeight());
    let maxY = Number(level.getMaxBuildHeight()) - 1;
    let surfaceY = null;

    // 只在实体生成瞬间做一次竖向地表查找。
    for (let y = maxY; y >= minY; y--) {
        let block = level.getBlock(x, y, z);
        let above = level.getBlock(x, y + 1, z);
        if (!block || !above) continue;
        let id = String(block.id);
        let aboveId = String(above.id);
        let solidEnough = id !== 'minecraft:air' && id !== 'minecraft:cave_air' && id !== 'minecraft:void_air' && id !== 'minecraft:water' && id !== 'minecraft:lava';
        let airAbove = aboveId === 'minecraft:air' || aboveId === 'minecraft:cave_air' || aboveId === 'minecraft:void_air';
        if (solidEnough && airAbove) {
            surfaceY = y + 1;
            break;
        }
    }

    if (surfaceY === null) return;

    entity.setPosition(x + 0.5, surfaceY, z + 0.5);

    server.scheduleInTicks(20, () => {
        if (!entity || !entity.isAlive()) return;
        server.getPlayers().forEach(player => {
            if (!player || !player.isAlive()) return;
            if (String(player.level.dimension) !== String(level.dimension)) return;
            let dx = Number(player.x) - Number(entity.x);
            let dz = Number(player.z) - Number(entity.z);
            let dSq = dx*dx + dz*dz;
            if (!isFinite(dSq) || dSq > 100*100) return;

            let fuzzyX = Math.floor(entity.x) + sporeLogicRandomInt(-16, 16);
            let fuzzyZ = Math.floor(entity.z) + sporeLogicRandomInt(-16, 16);
            player.tell(Text.darkRed(`§4[信号侦测] 检测到菌囊反应！大概位置 X:${fuzzyX} Z:${fuzzyZ}`));
        });
    });
});

// ======================================================
// 共生反噬
// ======================================================
// 炮兵箭矢/火球命中 Spore 生物时直接取消伤害，避免友军仇恨与内部混战。
// 只识别由本脚本生成并打过标记的炮兵投射物，不影响其它来源的箭和火球。
EntityEvents.hurt(event => {
    let entity = event.entity;
    if (!entity || !entity.type.toString().startsWith('spore:')) return;

    // Rhino 将 DamageSource.getDirectEntity 映射为 immediate。
    if (sporeLogicGetPersistentBoolean(event.source.immediate, 'udsdSporeArtilleryProjectile')) event.cancel();
});

EntityEvents.hurt(event => {
    let entity = event.entity;
    if (!entity || !entity.isAlive()) return;

    let type = entity.type.toString();
    if (type !== 'minecraft:player' && type !== 'touhou_little_maid:maid') return;

    let hasSymbiosis = false;
    try { hasSymbiosis = entity.potionEffects.isActive(CONF_SYMBIOSIS.EFFECT_ID); } catch (e) {}
    if (!hasSymbiosis) return;

    let now = Date.now();
    let last = Number(entity.persistentData.udsdSymbiosisFeedLastMs || 0);
    if (isFinite(last) && now - last < CONF_SYMBIOSIS.COOLDOWN_MS) return;
    if (Math.random() >= CONF_SYMBIOSIS.TRIGGER_CHANCE) return;

    entity.persistentData.udsdSymbiosisFeedLastMs = now;
    entity.potionEffects.add('minecraft:hunger', CONF_SYMBIOSIS.HUNGER_DURATION, CONF_SYMBIOSIS.HUNGER_AMPLIFIER, false, true);
    try { entity.playSound('minecraft:entity.generic.eat', 1.0, 0.7); } catch (e) {}

    if (type === 'minecraft:player') {
        entity.statusMessage = Text.darkRed('你感觉你的盔甲正在进食你的身体...').italic();
    }
});

// ======================================================
// 灾厄死亡裂解与 Proto/HiveTumor 报复
// ======================================================
EntityEvents.death(event => {
    const entity = event.entity;
    const level = event.level;
    if (!entity || !level || level.isClientSide()) return;

    let type = entity.type.toString();
    let frostbiteBlocked = global.udsdSporeReactiveBlockedByFrostbite(entity);
    // 活化的菌染构造体被摧毁后，只在原坐标留下一个原生满状态的休眠外壳。
    // createEntity 会按 Spore 配置初始化本体/机械装甲生命；这里不复制死者的其它状态。
    if (type === 'spore:inf_contruct') {
        let active = false;
        try { active = entity.isActive(); } catch (ignored) {}

        if (active && !frostbiteBlocked) {
            let deathX = Number(entity.x);
            let deathY = Number(entity.y);
            let deathZ = Number(entity.z);

            event.server.scheduleInTicks(1, () => {
                try {
                    let dormant = level.createEntity('spore:inf_contruct');
                    if (!dormant) return;
                    dormant.setPosition(deathX, deathY, deathZ);
                    dormant.setActive(false);
                    dormant.spawn();
                } catch (e) {
                    console.error(`[UDSD][Spore] 菌染构造体休眠外壳生成失败 @ ${deathX},${deathY},${deathZ}: ${e}`);
                }
            });
        }
    }

    function safeCount(value, fallback) {
        let n = Math.floor(Number(value));
        if (!isFinite(n) || n < 0) n = Math.max(0, Math.floor(Number(fallback || 0)));
        return n;
    }

    function spawnAtDeath(mobId, count) {
        let amount = safeCount(count, 0);
        for (let i = 0; i < amount; i++) {
            try {
                let mob = level.createEntity(String(mobId));
                if (!mob) continue;
                mob.setPosition(
                    Number(entity.x) + (Math.random() * 4 - 2),
                    Number(entity.y) + 0.25,
                    Number(entity.z) + (Math.random() * 4 - 2)
                );
                mob.spawn();
            } catch (e) {}
        }
    }

    function spawnRandomAtDeath(pool, count) {
        let amount = safeCount(count, 0);
        for (let i = 0; i < amount; i++) {
            if (!pool || pool.length <= 0) return;
            spawnAtDeath(pool[Math.floor(Math.random() * pool.length)], 1);
        }
    }

    function spawnRevengeMob(mobId, verticalOffset) {
        try {
            let mob = level.createEntity(String(mobId));
            if (!mob) return;
            mob.setPosition(entity.x, entity.y + Number(verticalOffset || 0), entity.z);
            mob.spawn();
        } catch (e) {}
    }

    // Proto / HiveTumor 的死亡报复是固定核心机制，不受冻伤抑制。
    if (type === 'spore:proto') {
        spawnRevengeMob('spore:stahl', 32);
        spawnRevengeMob('spore:gazenbreacher', 32);
        spawnRevengeMob('spore:gazenbreacher', 32);
        spawnRevengeMob('spore:hindenburg', 48);
        spawnRevengeMob('spore:hindenburg', 48);
        spawnRevengeMob('spore:verfall', 48);
        spawnRevengeMob('spore:verfall', 48);
        spawnRevengeMob('spore:hohlfresser', -32);
        return;
    }

    if (type === 'spore:hivetumor') {
        spawnRevengeMob('spore:sieger', 32);
        spawnRevengeMob('spore:gazenbreacher', 32);
        spawnRevengeMob('spore:hindenburg', 48);
        spawnRevengeMob('spore:verfall', 48);
        return;
    }

    // 其余 KJS 死亡裂解与休眠外壳会被任意等级冻伤抑制。
    if (frostbiteBlocked) return;

    // 只排除：第一波【强袭先锋】以及所有 Arena 个人特殊 Boss。
    // 血线召出的普通 Howitzer / Sieger / Vanguard / Verfall / Busser 等没有这些标记，继续正常裂解。
    let skipSpecialSplit = false;
    try {
        skipSpecialSplit = Boolean(
            entity.persistentData.udsdArenaOpeningCommander ||
            entity.persistentData.udsdArenaPersonalBoss
        );
    } catch (e) {}

    if (skipSpecialSplit) return;

    if (type === 'spore:sieger' || type === 'spore:stahl' || type === 'spore:howitzer') {
        spawnAtDeath('spore:inquisitor', 4);
        spawnAtDeath('spore:griefer', 8);
        spawnAtDeath('spore:ogre', 1);
        spawnAtDeath('spore:grober', 3);
    } else if (type === 'spore:hindenburg') {
        spawnAtDeath('spore:busser', 12);
        spawnAtDeath('spore:gargoyle', 4);
    } else if (type === 'spore:verfall') {
        spawnAtDeath('spore:gargoyle', 6);
        spawnAtDeath('spore:busser', 6);
        spawnAtDeath('spore:scavenger', 2);
    } else if (type === 'spore:gazenbreacher' || type === 'spore:kraken' || type === 'spore:leviathan') {
        spawnAtDeath('spore:bloater', 6);
        spawnAtDeath('spore:naiad', 4);
        spawnAtDeath('spore:inquisitor', 2);
    } else if (type === 'spore:hohlfresser') {
        spawnAtDeath('spore:jagd', 4);
        spawnAtDeath('spore:ogre', 1);
        spawnAtDeath('spore:griefer', 8);
    } else if (type === 'spore:inquisitor') {
        spawnAtDeath('spore:knight', sporeLogicRandomInt(0, 1));
    } else if (type === 'spore:wendigo') {
        spawnAtDeath('spore:stalker', sporeLogicRandomInt(0, 2));
    } else if (type === 'spore:reaper') {
        spawnRandomAtDeath(['spore:slasher', 'spore:spitter'], sporeLogicRandomInt(1, 5));
    } else if (type === 'spore:howler') {
        spawnRandomAtDeath(['spore:slasher', 'spore:spitter'], sporeLogicRandomInt(1, 2));
    } else if (type === 'spore:ogre') {
        spawnAtDeath('spore:brute', 1);
        spawnAtDeath('spore:knight', 2);
    } else if (type === 'spore:brot' || type === 'spore:grober') {
        spawnAtDeath('spore:saugling', sporeLogicRandomInt(1, 3));
    }
});

// ======================================================
// IE 岩芯钻探真菌暴动
// ======================================================
function sporeCoreDrillReadInt(nbt, key) {
    if (!nbt) return 0;
    try {
        if (typeof nbt.getInt === 'function') return Number(nbt.getInt(key) || 0);
    } catch (e) {}
    try {
        let value = nbt[key];
        if (value !== undefined && value !== null) return Number(value) || 0;
    } catch (e) {}
    return 0;
}

function sporeCoreDrillGetCycleState(server) {
    try {
        let raw = server.persistentData.getString(CONF_CORE_DRILL_RIOT.STATE_KEY);
        if (!raw) return {};
        return JSON.parse(raw);
    } catch (e) {
        return {};
    }
}

function sporeCoreDrillSaveCycleState(server, state) {
    try {
        server.persistentData.putString(CONF_CORE_DRILL_RIOT.STATE_KEY, JSON.stringify(state || {}));
    } catch (e) {}
}

function sporeCoreDrillFindMasterBlock(level, clickedBlock) {
    if (!level || !clickedBlock) return null;
    let bx = Math.floor(clickedBlock.x);
    let by = Math.floor(clickedBlock.y);
    let bz = Math.floor(clickedBlock.z);

    try {
        let clicked = level.getBlock(bx, by, bz);
        if (!clicked || clicked.id !== 'immersiveengineering:sample_drill') return null;

        let masterY = by;
        for (let i = 0; i < 2; i++) {
            let below = level.getBlock(bx, masterY - 1, bz);
            if (!below || below.id !== 'immersiveengineering:sample_drill') break;
            masterY--;
        }
        return level.getBlock(bx, masterY, bz);
    } catch (e) {
        console.error(`[UDSD][CoreDrillRiot] Failed to normalize sample drill master: ${e}`);
        return null;
    }
}

function sporeCoreDrillMakeKey(level, block) {
    return `${level.dimension.toString()}|${Math.floor(block.x)}|${Math.floor(block.y)}|${Math.floor(block.z)}`;
}

function sporeCoreDrillRiotVisualBurst(server, dimension, x, y, z) {
    let dim = String(dimension || 'minecraft:overworld');
    let px = Number(x), py = Number(y), pz = Number(z);
    if (![px,py,pz].every(isFinite)) return;

    try {
        server.runCommandSilent(`execute in ${dim} positioned ${px} ${py + 3} ${pz} run particle minecraft:large_smoke ~ ~ ~ 2 1 2 0.08 40 force`);
        server.runCommandSilent(`execute in ${dim} positioned ${px} ${py + 3} ${pz} run particle minecraft:soul_fire_flame ~ ~ ~ 2 1 2 0.05 30 force`);
        server.runCommandSilent(`execute in ${dim} positioned ${px} ${py + 3} ${pz} run particle minecraft:reverse_portal ~ ~ ~ 2 1 2 0.15 30 force`);
        server.runCommandSilent(`execute in ${dim} positioned ${px} ${py + 3} ${pz} run playsound minecraft:entity.warden.emerge hostile @a[distance=..64] ~ ~ ~ 0.8 0.7`);
    } catch (e) {}
}

function sporeCoreDrillSpawnVerva(server, dimension, x, y, z, count) {
    let requested = Math.max(0, Math.floor(Number(count) || 0));
    let spawned = 0;
    let tag = `udsd_core_drill_${server.tickCount}_${Math.floor(Math.random()*1000000)}`;

    for (let i = 0; i < requested; i++) {
        let ox = (Math.random() - 0.5) * 6;
        let oz = (Math.random() - 0.5) * 6;
        let useHyperEvolved = Math.random() < CONF_CORE_DRILL_RIOT.HYPER_EVOLVED_CHANCE;
        let storedMobPool = useHyperEvolved
            ? CONF_CORE_DRILL_RIOT.HYPER_EVOLVED_MOBS
            : CONF_CORE_DRILL_RIOT.EVOLVED_MOBS;
        let storedMob = storedMobPool[Math.floor(Math.random() * storedMobPool.length)];
        let result = 0;
        try {
            result = Number(server.runCommandSilent(
                `execute in ${dimension} run summon ${CONF_CORE_DRILL_RIOT.MOB_ID} ` +
                `${Number(x + 0.5 + ox).toFixed(2)} ${Number(y + 3).toFixed(2)} ${Number(z + 0.5 + oz).toFixed(2)} ` +
                `{stored_mob:\"${storedMob}\",Tags:[\"${tag}\"]}`
            )) || 0;
        } catch (e) { result = 0; }
        if (result > 0) spawned++;
    }

    try {
        server.runCommandSilent(`execute in ${dimension} run effect give @e[tag=${tag}] minecraft:resistance 120 1 true`);
        server.runCommandSilent(`execute in ${dimension} run attribute @e[tag=${tag}] minecraft:generic.knockback_resistance base set 1`);
        server.runCommandSilent(`execute in ${dimension} run tag @e[tag=${tag}] remove ${tag}`);
    } catch (e) {}

    console.info(
        `[UDSD][CoreDrillRiot] Stored-mob Verva summon success: requested=${requested}, spawned=${spawned}, ` +
        `postBuff=resistance_II+knockback_resistance_1.0, pos=${x + 0.5},${y + 3},${z + 0.5}, dim=${dimension}`
    );
}

function sporeCoreDrillStartRiot(server, player, dimension, x, y, z) {
    if (!server) return;
    sporeCoreDrillRiotVisualBurst(server, dimension, x, y, z);

    let initial = sporeLogicRandomInt(CONF_CORE_DRILL_RIOT.INITIAL_MIN, CONF_CORE_DRILL_RIOT.INITIAL_MAX);
    sporeCoreDrillSpawnVerva(server, dimension, x, y, z, initial);

    if (player) {
        player.tell(Text.darkRed('§4[地质警报] 岩芯钻探惊动了地下菌群！'));
    }

    for (let wave = 1; wave <= CONF_CORE_DRILL_RIOT.REINFORCE_WAVES; wave++) {
        server.scheduleInTicks(wave * CONF_CORE_DRILL_RIOT.REINFORCE_INTERVAL_TICKS, () => {
            let level = server.getLevel(String(dimension));
            if (!level) return;
            let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
            let pos = new BlockPos(Math.floor(x), Math.floor(y), Math.floor(z));
            if (!level.isLoaded(pos)) return;
            if (level.getBlock(Math.floor(x), Math.floor(y), Math.floor(z)).id !== 'immersiveengineering:sample_drill') return;

            sporeCoreDrillRiotVisualBurst(server, dimension, x, y, z);
            let count = sporeLogicRandomInt(CONF_CORE_DRILL_RIOT.REINFORCE_MIN, CONF_CORE_DRILL_RIOT.REINFORCE_MAX);
            sporeCoreDrillSpawnVerva(server, dimension, x, y, z, count);
        });
    }
}

BlockEvents.rightClicked('immersiveengineering:sample_drill', event => {
    const { player, block, level, server } = event;
    if (!player || !block || !level || !server || level.isClientSide()) return;

    let master = sporeCoreDrillFindMasterBlock(level, block);
    if (!master) return;
    let key = sporeCoreDrillMakeKey(level, master);

    server.scheduleInTicks(1, () => {
        try {
            let currentMaster = level.getBlock(master.x, master.y, master.z);
            if (!currentMaster || currentMaster.id !== 'immersiveengineering:sample_drill') return;

            let process = 0;
            try { process = sporeCoreDrillReadInt(currentMaster.entityData, 'process'); } catch (e) {}

            let state = sporeCoreDrillGetCycleState(server);
            if (process <= 0) {
                if (state[key]) {
                    delete state[key];
                    sporeCoreDrillSaveCycleState(server, state);
                }
                return;
            }

            if (state[key]) return;
            state[key] = true;
            sporeCoreDrillSaveCycleState(server, state);

            if (Math.random() < CONF_CORE_DRILL_RIOT.TRIGGER_CHANCE) {
                sporeCoreDrillStartRiot(
                    server, player, level.dimension.toString(),
                    Math.floor(master.x), Math.floor(master.y), Math.floor(master.z)
                );
            }
        } catch (e) {
            console.error(`[UDSD][CoreDrillRiot] Drill trigger detection exception: ${e}`);
        }
    });
});

// ======================================================
// 孢子净化器
// ======================================================
BlockEvents.placed('kubejs:spore_purifier', event => {
    const { block, level, server } = event;
    let dim = level.dimension.toString();
    let purifiers = getPurifiers(server);

    purifiers.push({x: block.x, y: block.y, z: block.z, dim: dim});
    savePurifiers(server, purifiers);

    let cx = block.x + 0.5, cy = block.y + 0.5, cz = block.z + 0.5;
    let AABB = sporeLogicGetAABBClass();
    let bounds = new AABB(cx - 16, cy - 16, cz - 16, cx + 16, cy + 16, cz + 16);

    level.getEntitiesWithin(bounds).forEach(e => {
        let type = e.type.toString();
        if (type === 'minecraft:villager' || type === 'minecraft:wandering_trader') {
            sporeLogicRemoveEffectSafe(e, 'spore:mycelium_ef');
            e.potionEffects.add('minecraft:regeneration', 600, 1, false, true);
        }
    });

    level.playSound(null, cx, cy, cz, 'minecraft:block.beacon.activate', 'ambient', 1.0, 2.0);
    level.spawnParticles('minecraft:end_rod', true, cx, cy, cz, 50, 0.5, 0.5, 0.5, 0.1);
});

BlockEvents.broken('kubejs:spore_purifier', event => {
    const { block, level, server } = event;
    let dim = level.dimension.toString();
    let purifiers = getPurifiers(server);
    let newPurifiers = purifiers.filter(p => !(p.x === block.x && p.y === block.y && p.z === block.z && p.dim === dim));
    savePurifiers(server, newPurifiers);
});

// ======================================================
// 刷怪笼破坏释放：数字采矿机固定惩罚 + 全方式通用判定
// ======================================================
function sporeLogicIsDigitalMinerFakePlayer(player, level) {
    if (!player || !level) return false;

    try {
        // 仍主动加载 MekFakePlayer，确保类存在；实际类型判断使用 Java class name，
        // 避免 Rhino 对 Class.isInstance 的包装差异。
        Java.loadClass(CONF_MEK_MINER_SPAWNER_RELEASE.FAKE_PLAYER_CLASS);
        let className = String(player.getClass().getName());
        if (className !== CONF_MEK_MINER_SPAWNER_RELEASE.FAKE_PLAYER_CLASS) return false;
    } catch (e) {
        // Java class 加载失败时不冒险把普通玩家识别成数字采矿机。
        return false;
    }

    try {
        let px = Math.floor(player.x), py = Math.floor(player.y), pz = Math.floor(player.z);
        // MekFakePlayer 通常位于机器位置或极近邻；搜索 3x3x3 避免版本差异。
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                for (let dz = -1; dz <= 1; dz++) {
                    if (level.getBlock(px+dx, py+dy, pz+dz).id === CONF_MEK_MINER_SPAWNER_RELEASE.DIGITAL_MINER_BLOCK) {
                        return true;
                    }
                }
            }
        }
    } catch (e) {}

    return false;
}

// 统一复用这一套 SpawnData.entity.id 解析；读取失败就返回 null，绝不猜测笼内怪物。
function sporeLogicReadSpawnerMobId(block) {
    if (!block) return null;

    try {
        let nbt = block.entityData;
        if (!nbt) return null;

        // 原版刷怪笼 SpawnData.entity.id
        let spawnData = nbt.SpawnData || (nbt.getCompound ? nbt.getCompound('SpawnData') : null);
        if (spawnData) {
            let entityData = spawnData.entity || (spawnData.getCompound ? spawnData.getCompound('entity') : null);
            if (entityData) {
                let id = entityData.id || (entityData.getString ? entityData.getString('id') : '');
                if (id && String(id).includes(':')) return String(id);
            }
        }
    } catch (e) {}

    return null;
}

function sporeLogicReleaseSpawnerMob(level, x, y, z, mobId) {
    if (!level || !mobId) return false;
    try {
        let mob = level.createEntity(String(mobId));
        if (!mob) return false;
        mob.setPosition(Number(x) + 0.5, Number(y) + 0.2, Number(z) + 0.5);
        mob.spawn();
        return true;
    } catch (e) {
        console.warn(`[UDSD][SpawnerRelease] 生成原刷怪笼怪物失败: mob=${mobId}, pos=${x},${y},${z}, error=${e}`);
        return false;
    }
}

function sporeLogicSpawnerPendingKey(level, x, y, z) {
    return `${level.dimension.toString()}|${Math.floor(x)}|${Math.floor(y)}|${Math.floor(z)}`;
}

function sporeLogicHasTitanSpawnerProtectedPlayer(server, level, spawnerX, spawnerZ) {
    if (!server || !level) return false;
    let dim = level.dimension.toString();
    let found = false;

    server.getPlayers().forEach(player => {
        if (found || !player || !player.isAlive()) return;
        try {
            if (player.level.dimension.toString() !== dim) return;
            let px = Number(player.getX());
            let pz = Number(player.getZ());
            if (!isFinite(px) || !isFinite(pz)) return;

            // 只计算 XZ 平面；严格使用平方距离 < 64，不做 sqrt。
            let dx = px - Number(spawnerX);
            let dz = pz - Number(spawnerZ);
            let distSq = dx * dx + dz * dz;
            if (isFinite(distSq) && distSq < CONF_MEK_MINER_SPAWNER_RELEASE.TITAN_PLAYER_PROTECT_XZ_SQ) {
                found = true;
            }
        } catch (e) {}
    });

    return found;
}

function sporeLogicRunGenericSpawnerRelease(server, level, x, y, z, mobId) {
    if (!mobId || !String(mobId).startsWith('spore:')) return 0;

    let count = 0;
    let titan = UDSD_TITAN_MOB_SET.has(String(mobId));
    if (titan) {
        // 灾厄笼 8 格 XZ 保护只取消“通用额外释放”；数字采矿机固定 +1 在此函数之前独立执行。
        if (sporeLogicHasTitanSpawnerProtectedPlayer(server, level, x, z)) return 0;

        // 灾厄 Spore 笼：75% 进入释放，随后随机生成 1/2 只。
        if (Math.random() >= CONF_MEK_MINER_SPAWNER_RELEASE.TITAN_TRIGGER_CHANCE) return 0;
        count = sporeLogicRandomInt(1, 2);
    } else {
        // 普通 Spore 笼：必定进入释放，随后随机生成 1~4 只。
        if (Math.random() >= CONF_MEK_MINER_SPAWNER_RELEASE.NORMAL_SPORE_TRIGGER_CHANCE) return 0;
        count = sporeLogicRandomInt(1, 4);
    }

    let spawned = 0;
    for (let i = 0; i < count; i++) {
        if (sporeLogicReleaseSpawnerMob(level, x, y, z, mobId)) spawned++;
    }
    return spawned;
}

function sporeLogicQueueSpawnerDestroyedCheck(server, level, x, y, z, mobId, digitalMinerFixed, sourceName) {
    if (!server || !level || !mobId) return false;

    x = Math.floor(Number(x));
    y = Math.floor(Number(y));
    z = Math.floor(Number(z));
    if (!isFinite(x) || !isFinite(y) || !isFinite(z)) return false;

    let key = sporeLogicSpawnerPendingKey(level, x, y, z);
    let existing = UDSD_MEK_MINER_SPAWNER_PENDING.get(key);
    if (existing) {
        // 同一刷怪笼若同时被多个事件路径观察到，只保留一个通用判定；
        // 但数字采矿机标记可以补充进已有记录，确保固定 +1 不丢失。
        if (digitalMinerFixed) existing.digitalMinerFixed = true;
        return false;
    }

    let entry = {
        mobId: String(mobId),
        digitalMinerFixed: Boolean(digitalMinerFixed),
        sourceName: String(sourceName || 'unknown')
    };
    UDSD_MEK_MINER_SPAWNER_PENDING.set(key, entry);

    server.scheduleInTicks(CONF_MEK_MINER_SPAWNER_RELEASE.CONFIRM_DELAY_TICKS, () => {
        try {
            let current = level.getBlock(x, y, z);
            // 只有刷怪笼真正被移除/替换，才执行任何释放。
            if (!current || current.id !== 'minecraft:spawner') {
                let fixedSpawned = 0;
                if (entry.digitalMinerFixed) {
                    // 数字采矿机固定惩罚：100% 尝试生成 1 只原笼怪物。
                    fixedSpawned = sporeLogicReleaseSpawnerMob(level, x, y, z, entry.mobId) ? 1 : 0;
                }

                // 同一个刷怪笼继续执行通用判定；数字采矿机不豁免。
                let genericSpawned = sporeLogicRunGenericSpawnerRelease(server, level, x, y, z, entry.mobId);
                console.info(
                    `[UDSD][SpawnerRelease] 已确认刷怪笼消失: source=${entry.sourceName}, mob=${entry.mobId}, ` +
                    `digitalFixed=${fixedSpawned}, generic=${genericSpawned}, dim=${level.dimension.toString()}, pos=${x},${y},${z}`
                );
            }
        } catch (e) {
            console.warn(`[UDSD][SpawnerRelease] 延迟确认失败 ${key}: ${e}`);
        } finally {
            UDSD_MEK_MINER_SPAWNER_PENDING.delete(key);
        }
    });

    return true;
}

// 正常 Block Break：玩家、数字采矿机以及其它能走 BlockEvents.broken 的破坏方式统一进入这里。
BlockEvents.broken('minecraft:spawner', event => {
    const { block, level, server, player } = event;
    if (!CONF_MEK_MINER_SPAWNER_RELEASE.ENABLED) return;
    if (!block || !level || !server || level.isClientSide()) return;

    let mobId = sporeLogicReadSpawnerMobId(block);
    if (!mobId) {
        console.warn(`[UDSD][SpawnerRelease] Block Break 读取 SpawnData.entity.id 失败，跳过释放: dim=${level.dimension.toString()}, pos=${block.x},${block.y},${block.z}`);
        return;
    }

    let digitalMinerFixed = Boolean(player && sporeLogicIsDigitalMinerFakePlayer(player, level));
    sporeLogicQueueSpawnerDestroyedCheck(
        server, level,
        block.x, block.y, block.z,
        mobId,
        digitalMinerFixed,
        digitalMinerFixed ? 'digital_miner_block_break' : 'block_break'
    );
});

// 爆炸破坏：使用 KubeJS 1.20.1 原生 LevelEvents.afterExplosion。
// 这个事件可直接取得 Explosion#getToBlow() 对应的受影响方块列表，且可以放在 server_scripts 中。
// 此时爆炸已完成受影响方块计算，但方块破坏结算尚可被 KubeJS 修改，因此仍能读取刷怪笼 BlockEntity 的 SpawnData。
// 记录原笼信息后继续延迟 1 tick，只有该位置刷怪笼确实消失才执行释放。
LevelEvents.afterExplosion(event => {
    if (!CONF_MEK_MINER_SPAWNER_RELEASE.ENABLED) return;

    let level = null;
    let server = null;
    try { level = event.level; } catch (e) {}
    if (!level || level.isClientSide()) return;
    try { server = level.getServer(); } catch (e) {}
    if (!server) return;

    let affected = null;
    try { affected = event.getAffectedBlocks(); } catch (e) {}
    if (!affected) return;

    try {
        affected.forEach(block => {
            try {
                // KubeJS ExplosionEventJS.After#getAffectedBlocks() 返回 BlockContainerJS，
                // 直接复用其中的坐标与 entityData，不再把它误当成原生 BlockPos。
                if (!block || String(block.id) !== 'minecraft:spawner') return;

                let x = Math.floor(Number(block.x));
                let y = Math.floor(Number(block.y));
                let z = Math.floor(Number(block.z));
                if (!isFinite(x) || !isFinite(y) || !isFinite(z)) return;

                let mobId = sporeLogicReadSpawnerMobId(block);
                if (!mobId) {
                    console.warn(`[UDSD][SpawnerRelease] 爆炸受影响刷怪笼读取 SpawnData.entity.id 失败，跳过释放: dim=${level.dimension.toString()}, pos=${x},${y},${z}`);
                    return;
                }

                sporeLogicQueueSpawnerDestroyedCheck(server, level, x, y, z, mobId, false, 'explosion');
            } catch (innerError) {
                console.warn(`[UDSD][SpawnerRelease] 爆炸受影响刷怪笼处理失败: ${innerError}`);
            }
        });
    } catch (e) {
        console.warn(`[UDSD][SpawnerRelease] 遍历 LevelEvents.afterExplosion 受影响方块失败: ${e}`);
    }
});
