// 在 SBW 完成弹体初始化后读取箭种和瞄准状态，将效果随弹体发射。
const BocekArrowProjectile = Java.loadClass('com.atsuishio.superbwarfare.entity.projectile.ProjectileEntity');
const BocekArrowGunData = Java.loadClass('com.atsuishio.superbwarfare.data.gun.GunData');
const BocekArrowGunProp = Java.loadClass('com.atsuishio.superbwarfare.data.gun.GunProp');
const BocekArrowPlayer = Java.loadClass('net.minecraft.server.level.ServerPlayer');
const BocekArrowRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
const BocekArrowResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
const BocekArrowEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance');
const BocekArrowCollections = Java.loadClass('java.util.Collections');
const BocekArrowAabb = Java.loadClass('net.minecraft.world.phys.AABB');
const BocekArrowComponent = Java.loadClass('net.minecraft.network.chat.Component');
const BocekArrowDeepOneReaction = Java.loadClass('com.github.alexmodguy.alexscaves.server.entity.util.DeepOneReaction');

const UDSD_BOCEK_SMOKE_TAG = 'udsdBocekSmokeArrow';
const UDSD_BOCEK_SMOKE_TYPE = new BocekArrowResourceLocation('superbwarfare:smoke_decoy');
const UDSD_BOCEK_MINE_TAG = 'udsdBocekMineArrow';
const UDSD_BOCEK_TM62_TYPE = new BocekArrowResourceLocation('superbwarfare:tm_62');
const UDSD_BOCEK_BLU43_TYPE = new BocekArrowResourceLocation('superbwarfare:blu_43');
const UDSD_BOCEK_BEACON_TAG = 'udsdBocekBeaconArrow';
const UDSD_BOCEK_BEACON_OFFSETS = [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]];
const UDSD_BOCEK_SCATTER_SPAWN_CHANCE = 0.25;
const UDSD_BOCEK_SCATTER_NEARBY_LIMIT = 4;
const UDSD_BOCEK_GUN_DESCRIPTION = 'item.superbwarfare.bocek';

const UDSD_BOCEK_SPECIAL_AMMO = {
    'kubejs:high_explosive_arrow': {},
    'kubejs:deep_freeze_arrow': {
        effect: 'spore:frostbite',
        aimedTicks: 100,
        aimedAmplifier: 5,
        hipTicks: 20,
        hipAmplifier: 0
    },
    'kubejs:corrosive_arrow': {
        effect: 'spore:corrosion',
        aimedTicks: 1200,
        aimedAmplifier: 5,
        hipTicks: 300,
        hipAmplifier: 1
    },
    'kubejs:shock_arrow': {
        effect: 'superbwarfare:shock',
        aimedTicks: 1200,
        aimedAmplifier: 5,
        hipTicks: 300,
        hipAmplifier: 1
    },
    'kubejs:trauma_arrow': {
        effect: 'superbwarfare:trauma',
        aimedTicks: 2400,
        aimedAmplifier: 1,
        hipTicks: 240,
        hipAmplifier: 0
    },
    'kubejs:smoke_arrow': {
        effect: 'minecraft:darkness',
        aimedTicks: 1200,
        aimedAmplifier: 0,
        hipTicks: 120,
        hipAmplifier: 0,
        smoke: true
    },
    'kubejs:mine_arrow': {
        mine: true
    },
    'kubejs:jungle_beast_beacon_arrow': {
        beacon: 'jungle'
    },
    'kubejs:deep_sea_guard_beacon_arrow': {
        beacon: 'deep_sea'
    }
};

global.udsdThrowBocekBeaconArrow = (stack, level, player, chargeTicks) => {
    if (level.isClientSide() || !(player instanceof BocekArrowPlayer) || chargeTicks < 10 || stack.isEmpty()) return;

    const ammoId = String(BocekArrowRegistries.ITEMS.getKey(stack.getItem()));
    const ammo = UDSD_BOCEK_SPECIAL_AMMO[ammoId];
    if (!ammo || !ammo.beacon) return;

    const power = Math.min(chargeTicks / 20, 1);
    const velocity = 24 * power;
    const projectile = new BocekArrowProjectile(level);
    projectile.shooter(player);
    projectile.setGunItemId(UDSD_BOCEK_GUN_DESCRIPTION);
    projectile.zoom(true);
    projectile.damage(10 * power);
    projectile.headShot(1);
    projectile.velocity(velocity);
    projectile.getPersistentData().putString(UDSD_BOCEK_BEACON_TAG, ammo.beacon);

    const eye = player.getEyePosition();
    const aim = player.getLookAngle();
    projectile.setPos(eye.x() - aim.x() * 0.1, eye.y() - 0.1 - aim.y() * 0.1, eye.z() - aim.z() * 0.1);
    projectile.shoot(aim.x(), aim.y(), aim.z(), velocity, 0.01);

    if (level.addFreshEntity(projectile) && !player.isCreative()) stack.shrink(1);
};

ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityJoinLevelEvent', event => {
    const projectile = event.getEntity();
    if (!(projectile instanceof BocekArrowProjectile) ||
        String(projectile.getGunItemId()) !== UDSD_BOCEK_GUN_DESCRIPTION ||
        event.getLevel().isClientSide() || event.loadedFromDisk()) return;

    // 手投弹体的箭种在生成前已确定，即使另一只手拿着 BOCEK 也保留该标记。
    const data = projectile.getPersistentData();
    if (String(data.getString(UDSD_BOCEK_BEACON_TAG)) !== '') return;

    const shooter = projectile.getShooter();
    if (!(shooter instanceof BocekArrowPlayer)) return;

    const bow = shooter.getMainHandItem();
    if (String(BocekArrowRegistries.ITEMS.getKey(bow.getItem())) !== 'superbwarfare:bocek') return;

    const gunData = BocekArrowGunData.from(bow);
    const ammoId = String(gunData.selectedAmmoConsumer().getAmmo());
    const ammo = UDSD_BOCEK_SPECIAL_AMMO[ammoId];
    if (!ammo) return;

    const aimed = projectile.isZoom();
    if (!aimed) {
        // BOCEK 原生已把腰射单枚直击伤害除以 10。爆炸沿用同一倍率，半径仍由 Paxi 和词条决定。
        var explosionDamage = Number(gunData.get(BocekArrowGunProp.EXPLOSION_DAMAGE));
        if (explosionDamage > 0) projectile.setExplosionDamage(explosionDamage / 10);
    }

    if (ammo.smoke) data.putBoolean(UDSD_BOCEK_SMOKE_TAG, true);
    if (ammo.mine) data.putBoolean(UDSD_BOCEK_MINE_TAG, true);
    if (ammo.beacon) data.putString(UDSD_BOCEK_BEACON_TAG, ammo.beacon);
    if (!ammo.effect) return;

    const effect = BocekArrowRegistries.MOB_EFFECTS.getValue(new BocekArrowResourceLocation(ammo.effect));
    if (effect == null) return;

    const duration = aimed ? ammo.aimedTicks : ammo.hipTicks;
    const amplifier = aimed ? ammo.aimedAmplifier : ammo.hipAmplifier;
    // 原生弹体命中活体时施加效果，并把射手作为效果来源。
    projectile.effect(BocekArrowCollections.singletonList(new BocekArrowEffectInstance(effect, duration, amplifier)));
});

function spawnBocekBeaconMob(level, hit, shooter, entityId, nearbyLimit, tameToShooter, firstOffset) {
    const type = BocekArrowRegistries.ENTITY_TYPES.getValue(new BocekArrowResourceLocation(entityId));
    if (type == null) return;

    const x = hit.x();
    const y = hit.y();
    const z = hit.z();
    if (nearbyLimit > 0) {
        var area = new BocekArrowAabb(x, y, z, x, y, z).inflate(24);
        if (level.getEntities(type, area, mob => mob.isAlive()).size() >= nearbyLimit) return;
    }

    const mob = type.create(level);
    if (mob == null) return;

    // 保留生物原始的本地化名称，并在前面加上射击者名称。
    var summonedName = BocekArrowComponent.literal(String(shooter.username) + '的').append(mob.getDisplayName());
    mob.setCustomName(summonedName);

    // 信标召唤不检查方块或实体碰撞，允许单位直接生成在命中点附近。
    const spawnOffset = UDSD_BOCEK_BEACON_OFFSETS[firstOffset % UDSD_BOCEK_BEACON_OFFSETS.length];
    mob.setPos(x + spawnOffset[0], y + 0.05, z + spawnOffset[1]);

    if (tameToShooter) {
        mob.tame(shooter);
        level.addFreshEntity(mob);
    } else {
        var reputation = mob.getReputationOf(shooter.uuid);
        var hostile = BocekArrowDeepOneReaction.fromReputation(reputation).equals(BocekArrowDeepOneReaction.AGGRESSIVE);
        // 敌对卫队使用自己的 UUID 保留原生召唤计时，并且不会把射手视为友军。
        mob.setSummonedBy(hostile ? mob : shooter, 1200);
        if (level.addFreshEntity(mob) && hostile && shooter.isAlive() && !shooter.isCreative() && !shooter.isSpectator()) {
            mob.setTarget(shooter);
        }
    }
}

ForgeEvents.onEvent('com.atsuishio.superbwarfare.api.event.ProjectileHitEvent', event => {
    const projectile = event.getProjectile();
    if (!(projectile instanceof BocekArrowProjectile) || projectile.level.isClientSide()) return;

    const data = projectile.getPersistentData();
    const beacon = String(data.getString(UDSD_BOCEK_BEACON_TAG));
    if (beacon !== 'jungle' && beacon !== 'deep_sea') return;

    // 每枚弹体只触发一次，深海腰射未抽中时也消耗本次触发。
    data.remove(UDSD_BOCEK_BEACON_TAG);
    const shooter = event.getOwner();
    if (!(shooter instanceof BocekArrowPlayer)) return;

    const level = projectile.level;
    const hit = event.getHitVec();
    if (beacon === 'jungle') {
        if (projectile.isZoom()) {
            spawnBocekBeaconMob(level, hit, shooter, 'alexscaves:tremorsaurus', 2, true, 0);
        } else if (Math.random() < UDSD_BOCEK_SCATTER_SPAWN_CHANCE) {
            spawnBocekBeaconMob(level, hit, shooter, 'alexscaves:vallumraptor', UDSD_BOCEK_SCATTER_NEARBY_LIMIT, true, 0);
        }
    } else if (projectile.isZoom()) {
        spawnBocekBeaconMob(level, hit, shooter, 'alexscaves:deep_one_mage', 0, false, 0);
        spawnBocekBeaconMob(level, hit, shooter, 'alexscaves:deep_one_knight', 0, false, 1);
        spawnBocekBeaconMob(level, hit, shooter, 'alexscaves:deep_one_knight', 0, false, 2);
    } else if (Math.random() < UDSD_BOCEK_SCATTER_SPAWN_CHANCE) {
        spawnBocekBeaconMob(level, hit, shooter, 'alexscaves:deep_one', UDSD_BOCEK_SCATTER_NEARBY_LIMIT, false, 0);
    }
});

// SBW 的实体和方块命中事件共用此监听器，每枚箭只在第一个落点释放一团烟。
ForgeEvents.onEvent('com.atsuishio.superbwarfare.api.event.ProjectileHitEvent', event => {
    const projectile = event.getProjectile();
    if (!(projectile instanceof BocekArrowProjectile)) return;

    const level = projectile.level;
    if (level.isClientSide()) return;

    const data = projectile.getPersistentData();
    if (!data.getBoolean(UDSD_BOCEK_SMOKE_TAG)) return;

    const smokeType = BocekArrowRegistries.ENTITY_TYPES.getValue(UDSD_BOCEK_SMOKE_TYPE);
    if (smokeType == null) return;

    const smoke = smokeType.create(level);
    if (smoke == null) return;

    const hit = event.getHitVec();
    smoke.setPos(hit.x(), hit.y(), hit.z());
    if (level.addFreshEntity(smoke)) data.remove(UDSD_BOCEK_SMOKE_TAG);
});

// 命中方块时在撞击面的外侧布雷，落地和触发交给 SBW。
ForgeEvents.onEvent('com.atsuishio.superbwarfare.api.event.ProjectileHitEvent$HitBlock', event => {
    const projectile = event.getProjectile();
    if (!(projectile instanceof BocekArrowProjectile)) return;

    const level = projectile.level;
    const data = projectile.getPersistentData();
    if (level.isClientSide() || !data.getBoolean(UDSD_BOCEK_MINE_TAG)) return;

    const mineId = projectile.isZoom() ? UDSD_BOCEK_TM62_TYPE : UDSD_BOCEK_BLU43_TYPE;
    const mineType = BocekArrowRegistries.ENTITY_TYPES.getValue(mineId);
    if (mineType == null) return;

    const mine = mineType.create(level);
    if (mine == null) return;

    const hit = event.getHitVec();
    // KubeJS 会把 Direction 枚举包装成 "up" 等字符串，不能调用 Java 的 getStep* 方法。
    const face = String(event.getFace()).toLowerCase();
    const stepX = face === 'east' ? 1 : face === 'west' ? -1 : 0;
    const stepY = face === 'up' ? 1 : face === 'down' ? -1 : 0;
    const stepZ = face === 'south' ? 1 : face === 'north' ? -1 : 0;
    const horizontalOffset = mine.getBbWidth() / 2 + 0.01;
    const verticalOffset = stepY < 0 ? -mine.getBbHeight() - 0.01 : 0.01;
    mine.setPos(
        hit.x() + stepX * horizontalOffset,
        hit.y() + verticalOffset,
        hit.z() + stepZ * horizontalOffset
    );
    const shooter = event.getOwner();
    if (shooter != null) mine.setOwnerUUID(shooter.uuid);
    if (level.addFreshEntity(mine)) data.remove(UDSD_BOCEK_MINE_TAG);
});
