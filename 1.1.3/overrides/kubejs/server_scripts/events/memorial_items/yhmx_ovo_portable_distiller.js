// priority: 0
// “yhmx_OvO的便携蒸馏器”：为 Mekanism 流体储罐补满水，或将其中的水蒸馏为 1/10 体积的盐水。

const UDSD_YHMX_PORTABLE_DISTILLER = 'kubejs:yhmx_ovo_portable_distiller';
const UDSD_YHMX_PORTABLE_DISTILLER_COOLDOWN = 600; // 30 秒
const UDSD_YHMX_FLUID_TANK_CAPACITIES = {
    'mekanism:basic_fluid_tank': 32000,
    'mekanism:advanced_fluid_tank': 64000,
    'mekanism:elite_fluid_tank': 128000,
    'mekanism:ultimate_fluid_tank': 256000
};

function udsdYhmxFluidTankCapacity(block) {
    return UDSD_YHMX_FLUID_TANK_CAPACITIES[String(block.id)] || 0;
}

function udsdYhmxStoredFluid(block) {
    try {
        var entityData = block.entityData;
        var tanks = entityData && entityData.FluidTanks;
        var stored = tanks && tanks.length > 0 && tanks[0].stored;
        if (!stored) return { name: '', amount: 0 };

        return {
            name: stored.FluidName ? String(stored.FluidName).replace(/["']/g, '') : '',
            amount: stored.Amount ? Math.max(0, Number(stored.Amount)) : 0
        };
    } catch (error) {
        console.error('[yhmx_OvO的便携蒸馏器] 读取储罐内容失败: ' + error);
        return { name: '', amount: 0 };
    }
}

function udsdYhmxSetStoredFluid(block, fluidName, amount) {
    if (amount > 0) {
        // mergeEntityData 只覆盖储液列表，保留储罐朝向、自动输出、安全模式等其余数据。
        block.mergeEntityData({
            FluidTanks: [{
                Tank: 0,
                stored: {
                    Amount: Math.floor(amount),
                    FluidName: fluidName
                }
            }]
        });
    } else {
        block.mergeEntityData({ FluidTanks: [{ Tank: 0 }] });
    }
}

BlockEvents.rightClicked(event => {
    var level = event.level;
    var player = event.player;
    var block = event.block;
    var heldItem = event.item;

    if (!level || !player || !block || !heldItem || level.isClientSide()) return;
    if (String(heldItem.id) !== UDSD_YHMX_PORTABLE_DISTILLER) return;

    if (player.getCooldowns().isOnCooldown(heldItem.item)) {
        player.statusMessage = Text.yellow('便携蒸馏器正在冷却');
        event.cancel();
        return;
    }

    if (String(block.id) === 'mekanism:creative_fluid_tank') {
        player.statusMessage = Text.yellow('创造流体储罐无法被便携蒸馏器处理');
        return;
    }

    var capacity = udsdYhmxFluidTankCapacity(block);
    if (capacity <= 0) {
        player.statusMessage = Text.yellow('请对MEK流体储罐使用');
        return;
    }

    var stored = udsdYhmxStoredFluid(block);
    if (stored.name === 'minecraft:water' && stored.amount > 0) {
        // 蒸馏水时有一半概率彻底结晶：储罐本体与其中的水一并变成 Mekanism 盐块。
        if (Math.random() < 0.50) {
            block.set('mekanism:block_salt');
            player.statusMessage = Text.red('蒸馏失败，储罐结晶成了盐块');
            level.playSound(null, block.x, block.y, block.z, 'minecraft:block.glass.break', 'blocks', 0.9, 0.7);
            player.getCooldowns().addCooldown(heldItem.item, UDSD_YHMX_PORTABLE_DISTILLER_COOLDOWN);
            player.swing();
            event.cancel();
            return;
        }

        var brineAmount = Math.floor(stored.amount / 10);
        udsdYhmxSetStoredFluid(block, 'mekanism:brine', brineAmount);
        player.statusMessage = Text.aqua('已蒸馏出 ' + brineAmount + ' mB 盐水');
    } else {
        udsdYhmxSetStoredFluid(block, 'minecraft:water', capacity);
        player.statusMessage = Text.aqua('储罐已清空并装满水');
    }

    level.playSound(null, block.x, block.y, block.z, 'minecraft:item.bucket.fill', 'blocks', 0.8, 0.9);
    player.getCooldowns().addCooldown(heldItem.item, UDSD_YHMX_PORTABLE_DISTILLER_COOLDOWN);
    player.swing();
    // 防止同一次右键继续触发储罐自身的交互逻辑。
    event.cancel();
});

// 右键空气或实体时提示正确目标。
ItemEvents.rightClicked(UDSD_YHMX_PORTABLE_DISTILLER, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对MEK流体储罐使用');
});

ItemEvents.entityInteracted(UDSD_YHMX_PORTABLE_DISTILLER, event => {
    if (event.level && event.level.isClientSide()) return;
    event.player.statusMessage = Text.yellow('请对MEK流体储罐使用');
});
