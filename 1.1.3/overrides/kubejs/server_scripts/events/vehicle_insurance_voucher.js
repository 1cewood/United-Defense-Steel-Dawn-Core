// Pro 保存载具快照和可用弹药，基础凭证只记录载具类型和显示名。
// KubeJS 2001 / SBW 0.8.9 / 龙之崛起 1.4.1。
const VIV_PRO_ID = 'kubejs:vehicle_insurance_voucher';
const VIV_BASIC_ID = 'kubejs:vehicle_insurance_voucher_basic';
const VIV_BASIC_MAX_HEALTH = 800;
const VIV_AMMO_PER_TYPE_LIMIT = 128;
const VIV_AMMO_TOTAL_LIMIT = 512;
const VIV_KEY = 'VehicleInsurance';
const VivVehicle = Java.loadClass('com.atsuishio.superbwarfare.entity.vehicle.base.VehicleEntity');
const VivTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
const VivList = Java.loadClass('net.minecraft.nbt.ListTag');
const VivEntityType = Java.loadClass('net.minecraft.world.entity.EntityType');
const VivItems = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
const VivAABB = Java.loadClass('net.minecraft.world.phys.AABB');

function vivRaw(entity) {
    return entity && entity.minecraftEntity ? entity.minecraftEntity : entity;
}

function vivIsVehicle(entity) {
    let raw = vivRaw(entity);
    if (!(raw instanceof VivVehicle)) return false;
    let id = String(entity.type || raw.getType());
    return id.startsWith('superbwarfare:') || id.startsWith('dragonrise_reforge:');
}

// 临时单位由任务或终局统一回收。复制它们的身份会导致索赔车辆生成后被清场。
function vivIsTemporaryVehicle(tags) {
    return !!(tags && (tags.getBoolean('isMissionEntity') || String(tags.getString('udsdEndgameBattle')).length > 0));
}

function vivAmmoForVehicle(vehicle, stack) {
    if (stack == null || stack.isEmpty()) return false;
    let id = String(VivItems.ITEM.getKey(stack.getItem()));
    if (!id.startsWith('superbwarfare:') && !id.startsWith('dragonrise_reforge:')) return false;
    // 使用 SBW 已解析的 AmmoType/AmmoConsumers，支持龙之崛起和数据包修改的武器配置。
    let guns = vehicle.getGunDataMap().values().iterator();
    while (guns.hasNext()) {
        let consumers = guns.next().compute().getProcessedAmmoConsumers().iterator();
        while (consumers.hasNext()) {
            if (consumers.next().isAmmoItem(stack)) return true;
        }
    }
    return false;
}

function vivSafeInventory(vehicle) {
    let handler = vehicle.getInventory();
    let result = new VivTag();
    let entries = new VivList();
    let savedById = new Map();
    let remaining = VIV_AMMO_TOTAL_LIMIT;
    let limit = Math.min(handler.getSlots(), vehicle.getContainerSize());
    for (let slot = 0; slot < limit && remaining > 0; slot++) {
        let stack = handler.getStackInSlot(slot);
        if (!vivAmmoForVehicle(vehicle, stack)) continue;
        let id = String(VivItems.ITEM.getKey(stack.getItem()));
        let saved = savedById.get(id) || 0;
        // 单个槽位的 ItemStack Count 字段使用有符号字节。
        let count = Math.min(stack.getCount(), 127, VIV_AMMO_PER_TYPE_LIMIT - saved, remaining);
        if (count <= 0) continue;
        // 禁止套娃及超长物品 NBT；只保存注册物品、数量和原槽位。
        let plain = new VivTag();
        plain.putString('id', id);
        plain.putByte('Count', count);
        plain.putInt('Slot', slot);
        entries.add(plain);
        savedById.set(id, saved + count);
        remaining -= count;
    }
    result.putInt('Size', handler.getSlots());
    result.put('Items', entries);
    return result;
}

function vivSnapshot(vehicle) {
    let snapshot = vehicle.saveWithoutId(new VivTag());
    // 新实体必须获得新身份，并由索赔逻辑指定新位置。Pos/Motion 若留在快照中，
    // EntityType.loadEntityRecursive 会先按旧区块构造 SBW 载具；之后再 setPosition
    // 仍可能留下错误的实体区块追踪，表现为 addFreshEntity 成功但客户端看不到载具。
    // ForgeCaps 可能再次序列化原货舱，也不能复用。
    ['UUID', 'Pos', 'Motion', 'Rotation', 'Passengers', 'PortalCooldown', 'ForgeCaps',
        'Items', 'HandItems', 'ArmorItems', 'Inventory'].forEach(key => snapshot.remove(key));
    snapshot.put('Inventory', vivSafeInventory(vehicle));
    return snapshot;
}

function vivRecord(item, voucherId) {
    let root = item.nbt;
    if (root == null || !root.contains(VIV_KEY, 10)) return null;
    let record = root.getCompound(VIV_KEY);
    if (record.getInt('Version') !== 1) return null;
    if (voucherId === VIV_PRO_ID && !record.contains('Entity', 10)) return null;
    let id = record.getString('Type');
    if (!id.startsWith('superbwarfare:') && !id.startsWith('dragonrise_reforge:')) return null;
    return record;
}

function vivBindVehicle(player, target, item, voucherId) {
    if (!player || !vivIsVehicle(target)) return false;
    try {
        let id = String(target.type || target.getType());
        let record = new VivTag();
        record.putInt('Version', 1);
        record.putString('Type', id);
        record.putString('Name', String(target.getDisplayName().getString()).slice(0, 128));
        let isPro = voucherId === VIV_PRO_ID;
        if (isPro) {
            record.put('Entity', vivSnapshot(target));
            if (String(record).length > 262144) throw new Error('载具数据超过安全长度上限');
        }
        let root = item.nbt == null ? new VivTag() : item.nbt.copy();
        root.put(VIV_KEY, record);
        item.nbt = root;
        // 必须回读；NBT 写入异常时不能提示绑定成功。
        if (vivRecord(item, voucherId) == null) throw new Error('绑定数据未写入凭证');
        let detail = isPro ? '仅保留可用弹药。' : '索赔成功时召唤同款空货舱、零电量载具。';
        player.tell('§a[载具投保] 已绑定：§f' + record.getString('Name') + '§a。' + detail);
        player.addItemCooldown(voucherId, 10);
        return true;
    } catch (error) {
        console.error('[VehicleInsurance] bind failed: ' + error);
        player.tell('§c[载具投保] 绑定失败，原凭证未消耗；请查看日志。');
        return true;
    }
}

// 不与实体交互：普通右键空气时，仅在玩家周围的小范围内查询最近载具。
function vivNearestVehicle(player, level, voucherId) {
    let range = 3;
    let box = new VivAABB(
        player.getX() - range, player.getY() - range, player.getZ() - range,
        player.getX() + range, player.getY() + range, player.getZ() + range
    );
    let nearest = null;
    let nearestDistance = range * range;
    let hasOverLimitVehicle = false;
    let hasTemporaryVehicle = false;
    level.getEntitiesWithin(box).forEach(entity => {
        let raw = vivRaw(entity);
        if (!vivIsVehicle(raw)) return;
        let dx = player.getX() - raw.getX();
        let dy = player.getY() - raw.getY();
        let dz = player.getZ() - raw.getZ();
        let distance = dx * dx + dy * dy + dz * dz;
        if (distance >= range * range) return;
        if (vivIsTemporaryVehicle(raw.persistentData)) {
            hasTemporaryVehicle = true;
            return;
        }
        if (voucherId === VIV_BASIC_ID && raw.getMaxHealth() > VIV_BASIC_MAX_HEALTH) {
            hasOverLimitVehicle = true;
            return;
        }
        if (distance >= nearestDistance) return;
        nearestDistance = distance;
        nearest = raw;
    });
    return { vehicle: nearest, hasOverLimitVehicle: hasOverLimitVehicle, hasTemporaryVehicle: hasTemporaryVehicle };
}

function vivSummon(event, voucherId) {
    let player = event.player;
    let isPro = voucherId === VIV_PRO_ID;
    let stage = '读取凭证';
    let consumed = false;
    try {
        let record = vivRecord(event.item, voucherId);
        if (record == null) {
            player.tell('§e[载具投保] 凭证尚未绑定载具。');
            return true;
        }
        if (!isPro && Math.random() < 0.5) {
            stage = '补发空白凭证';
            let replacement = Item.of(VIV_BASIC_ID);
            event.item.count--;
            consumed = true;
            player.give(replacement);
            player.addItemCooldown(voucherId, 20);
            player.tell('您的保险已失效，联合基地保险公司已给您提供资金补偿。');
            return true;
        }

        let level = event.level;
        let type = record.getString('Type');
        stage = '创建载具实体';
        let entity;
        if (isPro) {
            let data = record.getCompound('Entity').copy();
            if (vivIsTemporaryVehicle(data.getCompound('KubeJSPersistentData'))) {
                player.tell('§e[载具投保] 任务和终局载具无法索赔，凭证未消耗，请重新绑定。');
                return true;
            }
            // 兼容修复前已经绑定的凭证：旧记录可能仍保存 Pos/Motion/UUID。
            // 必须在 loadEntityRecursive 之前清理，不能依赖加载后的二次移动纠正区块追踪。
            ['UUID', 'Pos', 'Motion', 'Rotation', 'Passengers', 'PortalCooldown']
                .forEach(key => data.remove(key));
            data.putString('id', type);
            entity = VivEntityType.loadEntityRecursive(data, level, e => e);
        } else {
            entity = vivRaw(level.createEntity(type));
        }
        if (entity == null || !vivIsVehicle(entity)) throw new Error('实体类型无法加载');
        if (!isPro) {
            stage = '清空货舱和电量';
            entity.getInventory().clear();
            if (entity.hasEnergyStorage()) entity.setEnergy(0);
        }
        stage = '设置头顶生成位置';
        // 沿用已验证的旧版生成路径：不根据朝向横向偏移，统一在玩家正上方生成。
        entity.setPosition(player.getX(), player.getY() + 48, player.getZ());
        stage = '加入世界';
        if (!level.addFreshEntity(entity)) throw new Error('世界拒绝生成实体');
        stage = '消耗凭证';
        if (!isPro || !player.isCreative()) {
            event.item.count--;
            consumed = true;
        }
        player.addItemCooldown(voucherId, 20);
        player.tell('§a[载具投保] 已重新召唤：§f' + record.getString('Name') + '§a。');
    } catch (error) {
        console.error('[VehicleInsurance] summon failed at ' + stage + ': ' + error);
        player.tell(consumed
            ? '§c[载具投保] 索赔结算异常，凭证已消耗；请查看日志。'
            : '§c[载具投保] 召唤失败，凭证未消耗；请查看日志。');
    }
    return true;
}

function vivClear(event, voucherId) {
    let item = event.item;
    let root = item.nbt;
    if (root == null || !root.contains(VIV_KEY)) {
        event.player.tell('§e[载具投保] 凭证尚未绑定载具。');
        return true;
    }
    let clean = root.copy();
    clean.remove(VIV_KEY);
    item.nbt = clean;
    event.player.tell('§a[载具投保] 已清空绑定。');
    event.player.addItemCooldown(voucherId, 10);
    return true;
}

function vivRightClicked(event, voucherId) {
    if (!event.player || event.level.isClientSide()) return;
    let hit = event.player.pick(5, 0, false);
    if (hit == null || String(hit.getType()) !== 'MISS') return;
    let handled;
    if (event.player.isShiftKeyDown()) {
        handled = vivSummon(event, voucherId);
    } else {
        let nearby = vivNearestVehicle(event.player, event.level, voucherId);
        if (nearby.vehicle != null) {
            handled = vivBindVehicle(event.player, nearby.vehicle, event.item, voucherId);
        } else if (nearby.hasTemporaryVehicle) {
            event.player.tell('§e[载具投保] 任务和终局载具不能投保，附近没有可绑定的载具，凭证未变更。');
            event.player.addItemCooldown(voucherId, 10);
            handled = true;
        } else if (nearby.hasOverLimitVehicle) {
            event.player.tell('§e[载具投保] 附近载具的最大生命值均超过 ' + VIV_BASIC_MAX_HEALTH + '，无法绑定。');
            event.player.addItemCooldown(voucherId, 10);
            handled = true;
        } else {
            handled = vivClear(event, voucherId);
        }
    }
    if (handled) event.cancel();
}

ItemEvents.rightClicked(VIV_PRO_ID, event => vivRightClicked(event, VIV_PRO_ID));
ItemEvents.rightClicked(VIV_BASIC_ID, event => vivRightClicked(event, VIV_BASIC_ID));
