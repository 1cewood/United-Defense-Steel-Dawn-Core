// priority: 0
// “IGanYu的犬牙钓竿”：把目标的护甲和双手物品钓到地上，也可能钓走自己的护甲。

const UDSD_IGANYU_CANINE_ROD = 'kubejs:iganyu_canine_fishing_rod';
const UDSD_IGANYU_CANINE_ROD_COOLDOWN = 20; // 1 秒
const UDSD_IGANYU_LIVING_ENTITY = Java.loadClass('net.minecraft.world.entity.LivingEntity');
const UDSD_IGANYU_EQUIPMENT_SLOT = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
const UDSD_IGANYU_ITEM_STACK = Java.loadClass('net.minecraft.world.item.ItemStack');
const UDSD_IGANYU_GUARD = Java.loadClass('tallestegg.guardvillagers.entities.Guard');

const UDSD_IGANYU_ARMOR_SLOTS = [
    UDSD_IGANYU_EQUIPMENT_SLOT.HEAD,
    UDSD_IGANYU_EQUIPMENT_SLOT.CHEST,
    UDSD_IGANYU_EQUIPMENT_SLOT.LEGS,
    UDSD_IGANYU_EQUIPMENT_SLOT.FEET
];

const UDSD_IGANYU_TARGET_SLOTS = [
    UDSD_IGANYU_EQUIPMENT_SLOT.HEAD,
    UDSD_IGANYU_EQUIPMENT_SLOT.CHEST,
    UDSD_IGANYU_EQUIPMENT_SLOT.LEGS,
    UDSD_IGANYU_EQUIPMENT_SLOT.FEET,
    UDSD_IGANYU_EQUIPMENT_SLOT.MAINHAND,
    UDSD_IGANYU_EQUIPMENT_SLOT.OFFHAND
];

function udsdIganyuDropStack(level, owner, stack) {
    const dropped = level.createEntity('minecraft:item');
    if (!dropped) throw new Error('无法创建 minecraft:item');

    dropped.item = stack.copy();
    dropped.setPosition(owner.x, owner.y + 0.35, owner.z);
    dropped.setMotion(
        (Math.random() - 0.5) * 0.16,
        0.18,
        (Math.random() - 0.5) * 0.16
    );
    dropped.spawn();
}

function udsdIganyuGuardInventoryIndex(slot) {
    if (slot === UDSD_IGANYU_EQUIPMENT_SLOT.HEAD) return 0;
    if (slot === UDSD_IGANYU_EQUIPMENT_SLOT.CHEST) return 1;
    if (slot === UDSD_IGANYU_EQUIPMENT_SLOT.LEGS) return 2;
    if (slot === UDSD_IGANYU_EQUIPMENT_SLOT.FEET) return 3;
    if (slot === UDSD_IGANYU_EQUIPMENT_SLOT.OFFHAND) return 4;
    if (slot === UDSD_IGANYU_EQUIPMENT_SLOT.MAINHAND) return 5;
    return -1;
}

function udsdIganyuClearEquipmentSlot(wearer, slot) {
    if (slot === UDSD_IGANYU_EQUIPMENT_SLOT.MAINHAND ||
        slot === UDSD_IGANYU_EQUIPMENT_SLOT.OFFHAND) {
        wearer.stopUsingItem();
    }

    // 警卫村民把六件装备存放在独立容器中；只调用 setItemSlot 会让护甲留在容器里。
    if (wearer instanceof UDSD_IGANYU_GUARD) {
        const guardIndex = udsdIganyuGuardInventoryIndex(slot);
        if (guardIndex >= 0) {
            wearer.guardInventory.setItem(guardIndex, UDSD_IGANYU_ITEM_STACK.EMPTY);
            wearer.guardInventory.setChanged();
        }
    }
    wearer.setItemSlot(slot, UDSD_IGANYU_ITEM_STACK.EMPTY);
}

function udsdIganyuStripSlots(level, wearer, slots) {
    let removed = 0;

    slots.forEach(slot => {
        const equipped = wearer.getItemBySlot(slot);
        if (!equipped || equipped.isEmpty()) return;

        // 先复制完整物品堆，保留名称、附魔、耐久及全部模组 NBT。
        const copy = equipped.copy();
        udsdIganyuClearEquipmentSlot(wearer, slot);
        udsdIganyuDropStack(level, wearer, copy);
        removed++;
    });

    return removed;
}

ItemEvents.entityInteracted(UDSD_IGANYU_CANINE_ROD, event => {
    const level = event.level;
    const player = event.player;
    const target = event.target;
    if (!level || !player || !target || level.isClientSide()) return;
    if (!(target instanceof UDSD_IGANYU_LIVING_ENTITY)) {
        player.statusMessage = Text.yellow('请对生物使用');
        return;
    }

    player.addItemCooldown(event.item, UDSD_IGANYU_CANINE_ROD_COOLDOWN);
    player.swing();

    try {
        if (Math.random() < 0.25) {
            // 25% 反噬：目标不受影响，改为脱下使用者的四件护甲。
            udsdIganyuStripSlots(level, player, UDSD_IGANYU_ARMOR_SLOTS);
            player.statusMessage = Text.red('坏了坏了');
        } else {
            // 成功时同时击落目标的四件护甲、主手和副手物品。
            udsdIganyuStripSlots(level, target, UDSD_IGANYU_TARGET_SLOTS);
        }
    } catch (error) {
        console.error('[IGanYu的犬牙钓竿] 脱卸装备失败: ' + error);
        player.tell('§c[犬牙钓竿] 钓线似乎缠住了，请让管理员检查服务器日志。');
    }

    // 阻止同一次右键继续触发目标的交易、骑乘、驯服等原生交互。
    event.cancel();
});

// 右键空气或普通方块时，引导玩家改为对生物使用。
ItemEvents.rightClicked(UDSD_IGANYU_CANINE_ROD, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对生物使用');
});

BlockEvents.rightClicked(event => {
    if (event.level && event.level.isClientSide()) return;
    if (!event.item || String(event.item.id) !== UDSD_IGANYU_CANINE_ROD) return;

    event.player.statusMessage = Text.yellow('请对生物使用');
});
