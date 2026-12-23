// priority: 0
// 文件名: startup_scripts/15_wormway_items.js
// 内容: 深槽虫道与机械虫道召唤器注册，以及对应铁砧维修逻辑
//
// 此文件补回 server_scripts/endgame_item.js 和 tactical_items_logic.js
// 已经引用、但此前整理启动脚本时遗漏的三个物品。

StartupEvents.registry('item', event => {
    // ==========================================
    // 未完成的深槽虫道召唤器
    // ==========================================
    event.create('incomplete_deep_trench_wormway_summoner')
        .displayName('§5未完成的深槽虫道召唤器')
        .texture('kubejs:item/incomplete_deep_trench_wormway_summoner')
        .maxStackSize(1)
        .tooltip('§7[未完成的生物战术装置]')
        .tooltip('§8尚未绑定合适的目标，请右键合适的灾厄生物建立连接。')
        .tooltip('§c当前无法绑定坐标或建立虫道。');

    // ==========================================
    // 深槽虫道召唤器
    // ==========================================
    event.create('deep_trench_wormway_summoner')
        .displayName('§d深槽虫道召唤器')
        .texture('kubejs:item/deep_trench_wormway_summoner')
        .maxDamage(4)
        .maxStackSize(1)
        .tooltip('§7[生物战术装置]')
        .tooltip('§7左键绑定坐标，右键传送至已绑定的坐标。')
        .tooltip('§c虫道展开区域可能存在生物污染风险。');

    // ==========================================
    // 机械虫道召唤器
    // ==========================================
    event.create('mechanical_wormway_summoner')
        .displayName('§7机械虫道召唤器')
        .texture('kubejs:item/mechanical_wormway_summoner')
        .maxDamage(16)
        .maxStackSize(1)
        .tooltip('§7[机械战术装置]')
        .tooltip('§7左键绑定坐标，右键传送至已绑定的坐标。')
        .tooltip('§e部署时请确保目标区域拥有足够空间。');
});

// ==========================================
// 虫道召唤器铁砧维修
//
// 深槽虫道 + spore:biomass
// 机械虫道 + #forge:ingots/steel
//
// 每次消耗一个材料和一级经验，完全修复。
// 左侧召唤器的坐标绑定 NBT 会被保留。
// ==========================================
ForgeEvents.onEvent(
    'net.minecraftforge.event.AnvilUpdateEvent',
    event => {
        let left = event.getLeft();
        let right = event.getRight();

        if (!left || !right) return;
        if (left.isEmpty() || right.isEmpty()) return;

        let leftId = String(left.id);
        let rightId = String(right.id);

        let isDeepWormway =
            leftId === 'kubejs:deep_trench_wormway_summoner';

        let isMechanicalWormway =
            leftId === 'kubejs:mechanical_wormway_summoner';

        if (!isDeepWormway && !isMechanicalWormway) return;

        // 完好的物品不显示维修结果
        if (left.getDamageValue() <= 0) return;

        let validMaterial = false;

        if (isDeepWormway) {
            validMaterial =
                rightId === 'spore:biomass';
        }

        if (isMechanicalWormway) {
            validMaterial =
                Ingredient.of('#forge:ingots/steel').test(right);
        }

        if (!validMaterial) return;

        // 复制左侧物品，保留坐标绑定和其他 NBT
        let repairedItem = left.copy();
        repairedItem.setDamageValue(0);

        event.setOutput(repairedItem);
        event.setCost(1);
        event.setMaterialCost(1);
    }
);
// ==========================================
// 深槽虫道培养：Hohlfresser 右键转化
//
// Hohlfresser 是 multipart 灾厄实体。
// 同时监听 EntityInteract / EntityInteractSpecific，
// 并把身体 PartEntity 解析回真正的 Hohlfresser。
// ==========================================

function udsdResolveHohlfresserInteractionTarget(rawTarget) {
    if (!rawTarget) return null;

    let current = rawTarget;

    // 最多向上找 4 层，防止异常 parent 链。
    for (let i = 0; i < 4 && current; i++) {
        try {
            if (String(current.type) === 'spore:hohlfresser') {
                // PartEntity 和父实体可能使用相同 EntityType，
                // 因此即使命中 type，也继续尝试确认它是不是 PartEntity。
                try {
                    if (typeof current.getParent === 'function') {
                        let parent = current.getParent();

                        if (
                            parent &&
                            parent !== current &&
                            String(parent.type) === 'spore:hohlfresser'
                        ) {
                            current = parent;
                            continue;
                        }
                    }
                } catch (ignored) {
                }

                return current;
            }

            // Forge Multipart PartEntity
            if (typeof current.getParent === 'function') {
                let parent = current.getParent();

                if (
                    parent &&
                    parent !== current
                ) {
                    current = parent;
                    continue;
                }
            }
        } catch (ignored) {
        }

        break;
    }

    return null;
}


function udsdHandleDeepTrenchHohlfresserInteraction(forgeEvent) {
    if (!forgeEvent) return;

    let player = null;
    let target = null;
    let stack = null;
    let hand = null;

    try {
        player = forgeEvent.getEntity();
        target = forgeEvent.getTarget();
        stack = forgeEvent.getItemStack();
        hand = forgeEvent.getHand();
    } catch (ignored) {
        return;
    }

    if (
        !player ||
        !target ||
        !stack ||
        stack.isEmpty()
    ) {
        return;
    }

    // 必须手持未完成召唤器
    if (
        String(stack.id) !==
        'kubejs:incomplete_deep_trench_wormway_summoner'
    ) {
        return;
    }

    // 客户端只取消交互，不执行真正转化
    let level = player.level;

    if (!level) return;

    let hohlfresser =
        udsdResolveHohlfresserInteractionTarget(
            target
        );

    if (!hohlfresser) {
        return;
    }

    // 已经确认命中了 Hohlfresser / 它的身体部件。
    forgeEvent.setCanceled(true);

    if (level.isClientSide()) {
        return;
    }

    let server = level.server;

    if (!server) return;

    // ======================================
    // 防两个 Forge 交互事件重复执行
    // ======================================
    let currentTick =
        Number(server.tickCount || 0);

    let debounceKey =
        'udsdDeepTrenchHohlfresserCultureTick';

    let lastTick =
        Number(
            player.persistentData[debounceKey] ||
            -1000
        );

    if (
        currentTick >= lastTick &&
        currentTick - lastTick < 2
    ) {
        return;
    }

    player.persistentData[debounceKey] =
        currentTick;

    // ======================================
    // 再次确认真正父实体仍然存在
    // ======================================
    if (
        !hohlfresser ||
        !hohlfresser.isAlive()
    ) {
        return;
    }

    let dimension =
        String(level.dimension);

    let x =
        Number(hohlfresser.getX());

    let y =
        Number(hohlfresser.getY());

    let z =
        Number(hohlfresser.getZ());

    if (
        !isFinite(x) ||
        !isFinite(y) ||
        !isFinite(z)
    ) {
        return;
    }

    // ======================================
    // 培养成功
    // ======================================

    player.addItemCooldown(
        'kubejs:incomplete_deep_trench_wormway_summoner',
        40
    );

    server.runCommandSilent(
        `execute in ${dimension} positioned ` +
        `${x} ${y} ${z} run particle ` +
        `minecraft:spore_blossom_air ` +
        `~ ~1 ~ 2 2 2 0.08 150 force`
    );

    server.runCommandSilent(
        `execute in ${dimension} positioned ` +
        `${x} ${y} ${z} run particle ` +
        `minecraft:reverse_portal ` +
        `~ ~1 ~ 1.5 1.5 1.5 0.12 100 force`
    );

    player.playSound(
        'minecraft:entity.warden.heartbeat',
        1.0,
        0.5
    );

    player.playSound(
        'minecraft:entity.warden.emerge',
        0.8,
        0.7
    );

    /*
     * 注意必须 discard 真正的父 Hohlfresser，
     * 不能只删除玩家点中的 segment。
     */
    hohlfresser.discard();

    if (!player.isCreative()) {
        stack.shrink(1);
    }

    player.give(
        Item.of(
            'kubejs:deep_trench_wormway_summoner',
            '{Damage:0}'
        )
    );

    player.tell(
        Text.darkPurple(
            '§5[生物培养] Hohlfresser 已被吸收，深槽虫道召唤器培养完成。'
        )
    );

    // 这里只记录真正成功，不记录普通右键。
    console.info(
        `[UDSD][WormwayCulture] SUCCESS ` +
        `player=${player.username} ` +
        `target=spore:hohlfresser ` +
        `pos=(${Math.floor(x)},${Math.floor(y)},${Math.floor(z)})`
    );
}


// 普通实体右键
ForgeEvents.onEvent(
    'net.minecraftforge.event.entity.player.PlayerInteractEvent$EntityInteract',
    event => {
        udsdHandleDeepTrenchHohlfresserInteraction(
            event
        );
    }
);


// 精确实体位置右键。
// Hohlfresser / multipart 实体重点补这一条。
ForgeEvents.onEvent(
    'net.minecraftforge.event.entity.player.PlayerInteractEvent$EntityInteractSpecific',
    event => {
        udsdHandleDeepTrenchHohlfresserInteraction(
            event
        );
    }
);
