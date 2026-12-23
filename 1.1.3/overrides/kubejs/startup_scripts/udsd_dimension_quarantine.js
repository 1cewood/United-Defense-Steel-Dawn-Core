// priority: 100
// 联合基地异维度隔离协议。Forge 监听在启动时注册，修改后必须完整重启。
// 所有实体（含创造玩家）禁止进入下界/末地；仅非创造玩家接受位置检查及遣返。
// 遣返保留 X/Z，不做下界 8 倍换算；空投至主世界 Y=300，并发放 30 秒撤离护盾。

const UDSD_DQ_SERVER_PLAYER = Java.loadClass('net.minecraft.server.level.ServerPlayer');
const UDSD_DQ_COMPONENT = Java.loadClass('net.minecraft.network.chat.Component');
const UDSD_DQ_EFFECT = Java.loadClass('net.minecraft.world.effect.MobEffectInstance');
const UDSD_DQ_EFFECTS = Java.loadClass('net.minecraft.world.effect.MobEffects');
const UDSD_DQ_BLOCKS = Java.loadClass('net.minecraft.world.level.block.Blocks');

function udsdDqBlocked(dimension) {
    return dimension === 'minecraft:the_nether' || dimension === 'minecraft:the_end';
}

// KubeJS 的 level 是属性，不是方法。不同 Forge/Rhino 桥接路径可能把维度暴露为
// minecraft:the_nether 或 ResourceKey[minecraft:dimension / minecraft:the_nether]。
function udsdDqDimensionId(dimension) {
    let id = String(dimension);
    let separator = id.lastIndexOf(' / ');
    if (separator >= 0) id = id.substring(separator + 3);
    if (id.charAt(id.length - 1) === ']') id = id.substring(0, id.length - 1);
    return id;
}

function udsdDqDimensionName(dimension) {
    return dimension === 'minecraft:the_nether' ? '下界' : '末地';
}

function udsdDqTell(player, message) {
    player.sendSystemMessage(UDSD_DQ_COMPONENT.literal(message));
}

// Ruins 模板或旧地图可能直接放置已激活的下界传送门方块，绕过“搭框架后点火”这一路径。
// 玩家一接触活动门就先熄灭附近门体，避免在目标维度未加载/被禁用时进入原版传送流程。
// 整段保护独立捕获异常；即使模组桥接发生变化，也绝不能让防护逻辑反过来崩服。
function udsdDqSealActivePortal(player) {
    try {
        if (!(player instanceof UDSD_DQ_SERVER_PLAYER) || !player.isAlive()) return;
        if (udsdDqDimensionId(player.level.dimension) !== 'minecraft:overworld') return;
        let level = player.level;
        let origin = player.blockPosition();
        // 平时每 tick 只检查脚部和身体两格；确认玩家已经碰到门后才扫描并熄灭附近门体。
        if (!level.getBlockState(origin).is(UDSD_DQ_BLOCKS.NETHER_PORTAL) &&
            !level.getBlockState(origin.above()).is(UDSD_DQ_BLOCKS.NETHER_PORTAL)) return;
        let removed = 0;
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 2; dy++) {
                for (let dz = -1; dz <= 1; dz++) {
                    let pos = origin.offset(dx, dy, dz);
                    if (!level.getBlockState(pos).is(UDSD_DQ_BLOCKS.NETHER_PORTAL)) continue;
                    if (level.removeBlock(pos, false)) removed++;
                }
            }
        }
        if (removed > 0) {
            let now = Number(player.tickCount || 0);
            if (udsdDqDue(player, 'udsdDqLastPortalSealNotice', now, 100)) {
                udsdDqTell(player, '§6[联合基地·隔离协议] §c检测到通往已封锁下界的活动传送门，空间锚已将其熄灭。');
            }
        }
    } catch (error) {
        console.error('[UDSD][DimensionQuarantine] active portal seal failed: ' + error);
    }
}

// 用玩家存活 tick 节流；重登、重生或重启导致时间倒退时会自动解除旧冷却。
function udsdDqDue(player, key, now, interval) {
    let data = player.getPersistentData();
    if (data.contains(key)) {
        let previous = Number(data.getLong(key));
        if (now >= previous && now - previous < interval) return false;
    }
    data.putLong(key, now);
    return true;
}

function udsdDqRecover(player) {
    let now = 0;
    try {
        if (!(player instanceof UDSD_DQ_SERVER_PLAYER) || player.isCreative() || !player.isAlive()) return;
        now = Number(player.tickCount || 0);
        let dimension = udsdDqDimensionId(player.level.dimension);
        if (!udsdDqBlocked(dimension)) return;
        let overworld = player.getServer().overworld();
        // Forge 启动脚本拿到的是原生 ServerLevel；当前 Rhino 映射不公开
        // getGameTime()，直接调用会让传送事件抛错并崩服。玩家 tick 足以承担提示/重试节流。
        // 失败时最多每 5 秒重试；成功后自然离开检查范围。
        if (!udsdDqDue(player, 'udsdDqLastRecovery', now, 100)) return;
        let border = overworld.getWorldBorder();
        // 目标世界边界较小时，只将 X/Z 限制在其内部，不改变坐标换算规则。
        let minX = Number(border.getMinX()) + 0.5;
        let maxX = Number(border.getMaxX()) - 0.5;
        let minZ = Number(border.getMinZ()) + 0.5;
        let maxZ = Number(border.getMaxZ()) - 0.5;
        if (minX > maxX || minZ > maxZ) throw new Error('主世界边界没有可用的空投空间');
        let x = Math.max(minX, Math.min(maxX, Number(player.getX())));
        let z = Math.max(minZ, Math.min(maxZ, Number(player.getZ())));
        if (!Number.isFinite(x) || !Number.isFinite(z)) throw new Error('玩家坐标异常');
        player.stopRiding();
        player.teleportTo(overworld, x, 300, z, player.getYRot(), player.getXRot());
        if (udsdDqDimensionId(player.level.dimension) !== 'minecraft:overworld') {
            throw new Error('主世界转移未完成');
        }
        player.fallDistance = 0;
        // 抗性提升 V 与现有时空旅行保护一致，覆盖正常空投下降及落地伤害。
        player.addEffect(new UDSD_DQ_EFFECT(UDSD_DQ_EFFECTS.DAMAGE_RESISTANCE, 600, 4, false, false));
        udsdDqTell(player, '§6[联合基地·隔离协议] §e检测到你滞留于已封锁的' + udsdDqDimensionName(dimension) +
            '。空间锚已接管返航，执行空投撤离：已返回主世界对应坐标上空（Y=300），撤离护盾生效 30 秒。');
    } catch (error) {
        console.error('[UDSD][DimensionQuarantine] recovery failed: ' + error);
        // 错误提示自身也不得中断登录/重生事件；失败时仅追加日志。
        try {
            if (player instanceof UDSD_DQ_SERVER_PLAYER && udsdDqDue(player, 'udsdDqLastFailureNotice', now, 200)) {
                udsdDqTell(player, '§c[联合基地·隔离协议] 空间锚暂未建立安全返航通道，救援系统正在重新定位，请等待下一次接引。');
            }
        } catch (noticeError) {
            console.error('[UDSD][DimensionQuarantine] failure notice failed: ' + noticeError);
        }
    }
}

ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityTravelToDimensionEvent', event => {
    let dimension = String(event.getDimension().location());
    if (!udsdDqBlocked(dimension)) return;
    event.setCanceled(true);
    let entity = event.getEntity();
    if (!(entity instanceof UDSD_DQ_SERVER_PLAYER)) return;
    let now = Number(entity.tickCount || 0);
    if (udsdDqDue(entity, 'udsdDqLastEntryNotice', now, 100)) {
        udsdDqTell(entity, '§6[联合基地·隔离协议] §c' + udsdDqDimensionName(dimension) +
            '空间航道已封锁，传送请求已被截断。§7异维度样本请从地表遗迹与孢子区科研设施回收。');
    }
});

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$PlayerLoggedInEvent', event => {
    udsdDqRecover(event.getEntity());
});

ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$PlayerRespawnEvent', event => {
    udsdDqRecover(event.getEntity());
});

ForgeEvents.onEvent('net.minecraftforge.event.TickEvent$PlayerTickEvent', event => {
    let player = event.player;
    let phase = String(event.phase);
    if (phase === 'START') {
        udsdDqSealActivePortal(player);
        return;
    }
    if (phase === 'END' && player instanceof UDSD_DQ_SERVER_PLAYER && player.tickCount % 20 === 0) {
        udsdDqRecover(player);
    }
});
