// 仅处理炮兵脚本显式标记的弹体，竞技场独立机制及玩家发射物不在此列。
function udsdSporeArtilleryFriendly(projectile, target) {
    // 本包的 Entity.getType() 已映射为 KJS 字符串，不再是注册表中的 EntityType。
    return target && String(target.type).startsWith('spore:') &&
        projectile && projectile.persistentData.getBoolean('udsdSporeArtilleryProjectile');
}

ForgeEvents.onEvent('net.minecraftforge.event.entity.ProjectileImpactEvent', event => {
    let hit = event.getRayTraceResult();
    if (typeof hit.getEntity !== 'function') return;
    if (udsdSporeArtilleryFriendly(event.getProjectile(), hit.getEntity())) event.setCanceled(true);
});

// 爆炸没有实体碰撞事件。先于受伤反击、肿瘤补员处理，按直接弹体而非发射者判断。
ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingAttackEvent', event => {
    if (udsdSporeArtilleryFriendly(event.getSource().immediate, event.getEntity())) event.setCanceled(true);
});
