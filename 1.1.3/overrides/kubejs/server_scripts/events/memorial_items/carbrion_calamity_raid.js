// priority: 0
// “carbrion的灾厄奇袭”：召唤四只获得强化的随机灾厄，明确排除噬袭魔。

const UDSD_CARBRION_CALAMITY_RAID = 'kubejs:carbrion_calamity_raid';
const UDSD_CARBRION_CALAMITY_RAID_COOLDOWN = 2400; // 120 秒
const UDSD_CARBRION_EXTRA_HEALTH = 4000.0;
const UDSD_CARBRION_BUFF_DURATION = 72000; // 1 小时

const UDSD_CARBRION_CALAMITY_POOL = [
    'spore:sieger',
    'spore:howitzer',
    'spore:stahl',
    'spore:gazenbreacher',
    'spore:kraken',
    'spore:leviathan',
    'spore:hindenburg',
    'spore:verfall'
];

const UDSD_CARBRION_SPAWN_OFFSETS = [
    [-8, 0, -8],
    [8, 0, -8],
    [-8, 0, 8],
    [8, 0, 8]
];

function udsdCarbrionRandomCalamity() {
    return UDSD_CARBRION_CALAMITY_POOL[
        Math.floor(Math.random() * UDSD_CARBRION_CALAMITY_POOL.length)
    ];
}

function udsdCarbrionSpawnHarbinger(level, player, index) {
    const calamityId = udsdCarbrionRandomCalamity();
    const offset = UDSD_CARBRION_SPAWN_OFFSETS[index];
    const calamity = level.createEntity(calamityId);
    if (!calamity) throw new Error('无法创建 ' + calamityId);

    // 空中灾厄稍微抬高，避免大型模型生成在地面内部。
    const airborne = calamityId === 'spore:hindenburg' || calamityId === 'spore:verfall';
    calamity.setPosition(
        player.x + offset[0],
        player.y + offset[1] + (airborne ? 6 : 0),
        player.z + offset[2]
    );
    calamity.setCustomName(Text.darkRed('畸变先驱'));
    calamity.setCustomNameVisible(true);
    calamity.mergeNbt({ PersistenceRequired: 1 });
    calamity.spawn();

    // 在所有生成事件完成后，以最终基础属性为准额外增加 4000 点生命。
    const maxHealth = calamity.getAttribute('minecraft:generic.max_health');
    if (maxHealth) {
        maxHealth.setBaseValue(Number(maxHealth.getBaseValue()) + UDSD_CARBRION_EXTRA_HEALTH);
        calamity.setHealth(calamity.getMaxHealth());
    }

    calamity.potionEffects.add('minecraft:regeneration', UDSD_CARBRION_BUFF_DURATION, 1, false, false); // 生命恢复 II
    calamity.potionEffects.add('minecraft:resistance', UDSD_CARBRION_BUFF_DURATION, 1, false, false);   // 抗性提升 II
    return calamityId;
}

ItemEvents.rightClicked(UDSD_CARBRION_CALAMITY_RAID, event => {
    const level = event.level;
    const player = event.player;
    if (!level || !player || level.isClientSide()) return;

    player.addItemCooldown(event.item, UDSD_CARBRION_CALAMITY_RAID_COOLDOWN);
    player.swing();

    let spawned = 0;
    for (let i = 0; i < 4; i++) {
        try {
            udsdCarbrionSpawnHarbinger(level, player, i);
            spawned++;
        } catch (error) {
            console.error('[carbrion的灾厄奇袭] 第 ' + (i + 1) + ' 只灾厄生成失败: ' + error);
        }
    }

    if (spawned < 4) {
        player.tell('§c[灾厄奇袭] 仅有 ' + spawned + '/4 名畸变先驱成功抵达。');
    }
});
