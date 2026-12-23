// 交易员静滞令牌：用原版 NoAI 冻结村民，消除交易所的 brain tick 与寻路开销。
//
// 原理与取舍（已用反汇编核对本整合包客户端 jar 的村民类）：
//   · 村民的交互入口 interact(Player, InteractionHand) 里没有任何 NoAI 判定，
//     所以 NoAI=1 的村民右键照样打开交易界面，Offers / VillagerXp / 交易锁定全部保留。
//   · NoAI 会让 Mob.serverAiStep 跳过 brain tick，同时重置导航，这正是寻路与移动开销的来源。
//   · 唯一代价：静止村民不会认领/使用工作站，因此不会补货。必须用同一物品解冻才能恢复。
//
// 左键选实体的入口：KubeJS 2001.6.5 的 ItemEvents 只有 firstLeftClicked（对空/对方块）、
// entityInteracted（右键）与 rightClicked，没有"左键实体"事件，所以这里沿用投保凭证的
// EntityEvents.hurt 做法——这是本版本唯一可靠的对实体左键入口。
//
// 与投保凭证的区别：本物品**不**取消这次伤害，左键就是一次普通攻击，村民会照常掉血。
// 令牌自己的伤害固定为 1 点（物品 getDamage 默认值，与手持什么武器无关，因为必须手持令牌才触发）。
// 正因如此，判定必须严格限定在 minecraft:villager：流浪商人等其它实体一律不响应，
// 保持它们正常的受击与被击杀行为。
//
// 物品不消耗：KubeJS 的 ItemEvents 本身不会扣减物品数量，脚本里也不做任何 count 操作。
//
// 生效方式：/kubejs reload server_scripts 然后 /reload

const VFT_ID = 'kubejs:villager_freeze_token';
const VFT_VILLAGER = 'minecraft:villager';
const VFT_RADIUS = 8;
const VFT_BATCH_COOLDOWN_TICKS = 10;
const VFT_SINGLE_COOLDOWN_TICKS = 5;

const VftTag = Java.loadClass('net.minecraft.nbt.CompoundTag');

// 取底层原生实体。与投保凭证同款：优先 minecraftEntity，其次 getMinecraftEntity，最后原样返回。
function vftRaw(entity) {
    if (entity == null) return null;
    try {
        if (entity.minecraftEntity != null) return entity.minecraftEntity;
    } catch (ignored) { }
    try {
        if (typeof entity.getMinecraftEntity === 'function') {
            let raw = entity.getMinecraftEntity();
            if (raw != null) return raw;
        }
    } catch (ignored) { }
    return entity;
}

function vftType(entity) {
    try {
        return String(entity.type);
    } catch (ignored) {
        return '';
    }
}

function vftName(entity) {
    try {
        return String(entity.getDisplayName().getString());
    } catch (ignored) {
        return '村民';
    }
}

// 通过 Java 反射调用原生 Mob#isNoAi / Mob#setNoAi。
// 这两个方法在原生类里是 public，但 KubeJS 的 LivingEntityJS 没有注入它们（已核对 jar 常量池），
// 因此这里绕开 Rhino 的成员解析，直接拿 Method 句柄调用，避免"属性未定义"式的静默失败。
// 注意：按方法名 + 参数类型名匹配，避免直接构造 boolean 原始类型 Class（Rhino 对 Class.TYPE 支持不稳）。
function vftNoAiMethod(raw, name, paramCount) {
    let klass = raw.getClass();
    // 先在本类上找，找不到再沿父类链找（避免依赖 getMethod 的可见性细节）。
    for (let c = klass; c != null; c = c.getSuperclass()) {
        let methods = c.getDeclaredMethods();
        for (let i = 0; i < methods.length; i++) {
            let method = methods[i];
            if (method.getName() !== name) continue;
            let types = method.getParameterTypes();
            if (types.length !== paramCount) continue;
            if (paramCount === 1 && types[0].getName() !== 'boolean') continue;
            try {
                method.setAccessible(true);
            } catch (ignored) { }
            return method;
        }
    }
    return null;
}

function vftIsFrozen(entity) {
    let raw = vftRaw(entity);
    if (raw == null) return false;
    try {
        let method = vftNoAiMethod(raw, 'isNoAi', 0);
        if (method != null) return !!method.invoke(raw, []);
    } catch (error) {
        console.warn('[VillagerFreeze] isNoAi 反射调用失败，改用 NBT 判定: ' + error);
    }
    // 兜底：读实体 NBT 的 NoAI 键。
    try {
        let nbt = raw.saveWithoutId(new VftTag());
        return nbt.contains('NoAI') && nbt.getBoolean('NoAI');
    } catch (error) {
        return false;
    }
}

// 设置静滞状态。返回 true 表示状态已生效。
function vftApplyFrozen(entity, frozen) {
    let raw = vftRaw(entity);
    if (raw == null) return false;

    let applied = false;
    try {
        let method = vftNoAiMethod(raw, 'setNoAi', 1);
        if (method != null) {
            method.invoke(raw, [frozen]);
            applied = vftIsFrozen(raw) === frozen;
        }
    } catch (error) {
        console.warn('[VillagerFreeze] setNoAi 反射调用失败，改用 NBT 兜底: ' + error);
        applied = false;
    }

    if (!applied) {
        // 保底：直接写实体 NBT。与原版 Mob#readAdditionalSaveData 读取的键一致。
        try {
            raw.mergeNbt({ NoAI: frozen ? 1 : 0 });
            applied = vftIsFrozen(raw) === frozen;
        } catch (error) {
            console.error('[VillagerFreeze] 无法设置 NoAI: ' + error);
            return false;
        }
    }

    // 冻结瞬间把位移速度归零并停掉导航，避免它在原地抖或被推到方块里。
    // 这两步失败了也不影响静滞本身生效，所以单独 try。
    if (frozen) {
        try {
            raw.setDeltaMovement(0, 0, 0);
        } catch (ignored) { }
        try {
            raw.getNavigation().stop();
        } catch (ignored) { }
    }
    return applied;
}

// 左键村民：切换静滞状态。
// 注意：这里**不**取消伤害——左键就是普通攻击，村民会照常挨这一下。
// 因此本物品绝不能对流浪商人等其它实体生效（那些实体必须保持正常受击）。
// 同时物品本身完全不消耗：KubeJS 的 ItemEvents 不会自动扣数量，这里也不做任何 count 操作。
EntityEvents.hurt(event => {
    if (event.level.isClientSide()) return;

    let target = event.entity;
    if (target == null || !target.isAlive() || vftType(target) !== VFT_VILLAGER) return;

    let player = event.source.player;
    if (player == null) return;
    let item = player.mainHandItem;
    if (item == null || item.id != VFT_ID) return;

    // 先读旧状态再切换。即使切换失败，本次攻击也照常结算，不吞伤害。
    let wasFrozen = vftIsFrozen(target);
    if (!vftApplyFrozen(target, !wasFrozen)) {
        player.tell('§c[静滞] 无法修改该村民的 AI 状态，请查看日志。');
        return;
    }

    player.tell(wasFrozen
        ? '§a[静滞] 已解冻：§f' + vftName(target) + '§a，它会重新认领工作站并补货。'
        : '§b[静滞] 已冻结：§f' + vftName(target) + '§b，不再寻路移动；交易不受影响，但不会补货。');
    player.playSound(wasFrozen ? 'minecraft:block.beacon.activate' : 'minecraft:block.beacon.deactivate');
    player.addItemCooldown(VFT_ID, VFT_SINGLE_COOLDOWN_TICKS);
});

// 蹲下右键只做解冻：收集周围仍处于静滞状态的村民。
// 不做方向切换——想解冻时反而把整片村民冻上是更糟的误操作，冻结一律走左键（精确、可控）。
function vftNearbyFrozenVillagers(player, level) {
    let box = player.getBoundingBox().inflate(VFT_RADIUS, VFT_RADIUS, VFT_RADIUS);
    let frozen = [];
    level.getEntitiesWithin(box).forEach(entity => {
        if (entity == null || !entity.isAlive() || vftType(entity) !== VFT_VILLAGER) return;
        if (vftIsFrozen(entity)) frozen.push(entity);
    });
    return frozen;
}

ItemEvents.rightClicked(VFT_ID, event => {
    let player = event.player;
    if (player == null || event.level.isClientSide()) return;
    if (!player.isShiftKeyDown()) return;
    // 防止和左键/hurt 叠加造成连发。
    if (player.getCooldowns().isOnCooldown(event.item.item)) return;

    let targets;
    try {
        targets = vftNearbyFrozenVillagers(player, event.level);
    } catch (error) {
        console.error('[VillagerFreeze] 批量扫描失败: ' + error);
        player.tell('§c[静滞] 批量扫描失败，请查看日志。');
        return;
    }

    if (targets.length === 0) {
        player.tell('§e[静滞] ' + VFT_RADIUS + ' 格内没有处于静滞状态的村民。');
        return;
    }

    let changed = 0;
    targets.forEach(villager => {
        if (vftApplyFrozen(villager, false)) changed++;
    });

    player.tell('§a[静滞] 已解冻 §f' + changed + '§a 名村民（范围内静滞村民共 ' + targets.length + ' 名）。');
    player.playSound('minecraft:block.beacon.activate');
    player.addItemCooldown(VFT_ID, VFT_BATCH_COOLDOWN_TICKS);
    event.cancel();
});
