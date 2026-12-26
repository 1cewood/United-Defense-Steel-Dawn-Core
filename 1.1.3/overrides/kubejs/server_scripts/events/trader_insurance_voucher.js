// 交易员投保凭证：在 LivingHurtEvent 中记录村民，并用原生实体 NBT 恢复交易。
// 只有村民可以投保：流浪商人属于过路交易实体，不受理、也不会被恢复。
// 保留 Offers 与 VillagerXp，故已交易村民仍锁定交易；只移除工作站记忆。
const TIV_ID = 'kubejs:trader_insurance_voucher';
const TIV_KEY = 'TraderInsurance';
const TivTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
const TivEntityType = Java.loadClass('net.minecraft.world.entity.EntityType');
const TivEffects = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
const TivResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
const TivMobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance');

function tivRaw(entity) {
    return entity && entity.minecraftEntity ? entity.minecraftEntity : entity;
}

function tivType(entity) {
    let raw = tivRaw(entity);
    return String(entity.type || raw.getType());
}

// 只有村民可以投保；流浪商人及其它实体一律不受理。
function tivIsVillager(entity) {
    return tivType(entity) === 'minecraft:villager';
}

// 同一玩家短时间内连续攻击流浪商人时只提示一次，避免聊天栏刷屏。
const TIV_WANDER_WARN_TICK = {};
function tivWarnWanderingTrader(player) {
    let key = String(player.uuid);
    let now = Number(player.server ? player.server.tickCount : 0);
    let last = TIV_WANDER_WARN_TICK[key];
    if (last != null && now - last >= 0 && now - last < 40) return;
    TIV_WANDER_WARN_TICK[key] = now;
    player.tell('§c[交易员投保] 流浪商人不能投保：该凭证只对村民生效。');
}

function tivRemoveWorkstationMemory(snapshot) {
    if (!snapshot.contains('Brain', 10)) return;
    let brain = snapshot.getCompound('Brain').copy();
    if (!brain.contains('memories', 10)) return;
    let memories = brain.getCompound('memories').copy();
    memories.remove('minecraft:job_site');
    memories.remove('minecraft:potential_job_site');
    brain.put('memories', memories);
    snapshot.put('Brain', brain);
}

function tivSnapshot(target) {
    let raw = tivRaw(target);
    let snapshot = raw.saveWithoutId(new TivTag());
    // 新实体必须获得新身份和新位置；骑乘、拴绳关系也不能跨实体复用。
    ['UUID', 'Pos', 'Motion', 'Rotation', 'Passengers', 'Leash', 'PortalCooldown'].forEach(key => snapshot.remove(key));
    if (tivIsVillager(raw)) tivRemoveWorkstationMemory(snapshot);
    return snapshot;
}

// 原样读出凭证上的记录，不做合法性判断；用于区分“空凭证”和“旧版流浪商人记录”。
function tivStoredRecord(item) {
    let root = item.nbt;
    if (root == null || !root.contains(TIV_KEY, 10)) return null;
    let record = root.getCompound(TIV_KEY);
    if (record.getInt('Version') !== 1 || !record.contains('Entity', 10)) return null;
    return record;
}

// 只认村民记录：旧版本对流浪商人留下的记录作废，避免继续召唤流浪商人。
function tivRecord(item) {
    let record = tivStoredRecord(item);
    if (record == null || record.getString('Type') !== 'minecraft:villager') return null;
    return record;
}

function tivBind(player, target, item) {
    try {
        // 任务人员的身份会写入快照，复制的回收专员会在生成后被任务清理逻辑移除。
        if (tivRaw(target).persistentData.getBoolean('isMissionEntity')) {
            player.tell('§e[交易员投保] 任务人员不能投保，凭证未变更。');
            return;
        }
        let record = new TivTag();
        record.putInt('Version', 1);
        record.putString('Type', tivType(target));
        record.putString('Name', String(target.getDisplayName().getString()).slice(0, 128));
        record.put('Entity', tivSnapshot(target));
        if (String(record).length > 524288) throw new Error('交易员数据超过安全长度上限');

        let root = item.nbt == null ? new TivTag() : item.nbt.copy();
        root.put(TIV_KEY, record);
        item.nbt = root;
        if (tivRecord(item) == null) throw new Error('绑定数据未写入凭证');

        player.tell('§a[交易员投保] 已记录：§f' + record.getString('Name') + '§a。');
        player.playSound('minecraft:entity.villager.yes');
    } catch (error) {
        console.error('[TraderInsurance] bind failed: ' + error);
        player.tell('§c[交易员投保] 记录失败，请查看日志。');
    }
}

// DamageSource.player 是本整合包现有脚本验证过的玩家来源入口。
EntityEvents.hurt(event => {
    let target = event.entity;
    if (!target || event.level.isClientSide()) return;

    let player = event.source.player;
    if (!player) return;
    let item = player.mainHandItem;
    if (!item || item.id != TIV_ID) return;

    // 非村民不投保；流浪商人给一次明确反馈，其它实体保持静默以免刷屏。
    if (!tivIsVillager(target)) {
        if (tivType(target) === 'minecraft:wandering_trader') tivWarnWanderingTrader(player);
        return;
    }

    tivBind(player, target, item);
});

function tivHardDifficulty(level) {
    try {
        return level.getDifficulty().getId() >= 3;
    } catch (ignored) {
        return String(level.getDifficulty()).toLowerCase() === 'hard';
    }
}

function tivMutationPool(level) {
    let pool = ['spore:slasher', 'spore:inf_villager'];
    if (tivHardDifficulty(level)) pool.push('spore:reaper');
    return pool;
}

function tivSpawnMutation(level, player) {
    let pool = tivMutationPool(level);
    let id = pool[Math.floor(Math.random() * pool.length)];
    let monster = level.createEntity(id);
    if (!monster) throw new Error('无法创建异变实体 ' + id);
    monster.setPosition(player.getX(), player.getY() + 1, player.getZ());
    monster.spawn();
    return id;
}

function tivAddInfectionTwo(entity) {
    let id = TivResourceLocation.tryParse('spore:mycelium_ef');
    let effect = id == null ? null : TivEffects.MOB_EFFECT.get(id);
    if (effect == null) throw new Error('找不到 spore:mycelium_ef 效果');
    // amplifier=1 即真菌感染 II；6000 tick 为 5 分钟。
    entity.addEffect(new TivMobEffectInstance(effect, 6000, 1, false, true, true));
}

function tivSummon(event) {
    let player = event.player;
    let record = tivRecord(event.item);
    if (record == null) {
        if (tivStoredRecord(event.item) != null) {
            // 旧版凭证里可能是流浪商人记录，本版本不再受理。
            player.tell('§e[交易员投保] 该凭证记录的不是村民（流浪商人不受理），请重新记录村民。');
        } else {
            player.tell('§e[交易员投保] 凭证尚未记录村民。');
        }
        return;
    }

    let stage = '读取交易员数据';
    try {
        if (record.getCompound('Entity').getCompound('KubeJSPersistentData').getBoolean('isMissionEntity')) {
            player.tell('§e[交易员投保] 任务人员无法索赔，凭证未消耗，请重新记录村民。');
            return;
        }
        let level = event.level;
        let mutation = Math.random() < 0.05;
        let resultName;

        if (mutation) {
            stage = '生成异变实体';
            resultName = tivSpawnMutation(level, player);
            player.tell('§4[交易员投保] 召唤发生异变：§c' + resultName + '§4！');
        } else {
            let data = record.getCompound('Entity').copy();
            data.putString('id', record.getString('Type'));
            stage = '创建交易员实体';
            let entity = TivEntityType.loadEntityRecursive(data, level, e => e);
            if (entity == null || !tivIsVillager(entity)) throw new Error('村民实体无法加载');
            entity.setPosition(player.getX(), player.getY() + 1, player.getZ());
            let infected = Math.random() < 0.50;
            if (infected) {
                stage = '添加真菌感染 II';
                tivAddInfectionTwo(entity);
            }
            stage = '加入世界';
            if (!level.addFreshEntity(entity)) throw new Error('世界拒绝生成交易员');
            resultName = record.getString('Name');
            player.tell('§a[交易员投保] 已召唤：§f' + resultName + '§a。');
        }

        stage = '消耗凭证';
        if (!player.isCreative()) event.item.count--;
        player.addItemCooldown(TIV_ID, 20);
        player.playSound(mutation ? 'minecraft:entity.zombie_villager.converted' : 'minecraft:entity.villager.celebrate');
    } catch (error) {
        console.error('[TraderInsurance] summon failed at ' + stage + ': ' + error);
        player.tell('§c[交易员投保] 召唤失败，凭证未消耗；请查看日志。');
    }
}

ItemEvents.rightClicked(TIV_ID, event => {
    if (!event.player || event.level.isClientSide() || !event.player.isShiftKeyDown()) return;
    tivSummon(event);
    event.cancel();
});
