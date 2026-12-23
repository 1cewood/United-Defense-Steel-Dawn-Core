// priority: 0
// 广域垃圾清理装置：延迟清理服务器所有已加载维度中的掉落物和灾厄尸块。

let udsdWideAreaWasteCleanupPending = false;

ItemEvents.rightClicked('kubejs:wide_area_waste_cleanup_device', event => {
    let player = event.player;
    let server = event.server;
    let item = event.item;

    // 同一时间只允许一个全服清理任务，避免多人连续使用造成重复遍历和广播。
    if (udsdWideAreaWasteCleanupPending) {
        player.tell('§e[广域清理] 已有清理任务正在等待执行。');
        return;
    }

    udsdWideAreaWasteCleanupPending = true;

    if (!player.isCreative()) {
        item.count--;
    }

    player.swing();
    server.tell([
        Text.green('[广域清理]'),
        Text.white(` ${player.username} 已启动广域垃圾清理装置，15 秒后清理全服掉落物与灾厄残躯。`)
    ]);

    server.scheduleInTicks(300, () => {
        let droppedEntityCount = 0;
        let droppedItemCount = 0;
        let corpsePieceCount = 0;

        try {
            server.getEntities().forEach(entity => {
                let type = String(entity.type);

                if (type === 'minecraft:item') {
                    droppedEntityCount++;
                    try {
                        droppedItemCount += Math.max(1, Number(entity.item.count) || 1);
                    } catch (ignored) {
                        droppedItemCount++;
                    }
                    entity.discard();
                    return;
                }

                // Spore 的不同灾厄尸块外观均使用同一个实体类型。
                if (type === 'spore:corpse_piece') {
                    entity.discard();
                    corpsePieceCount++;
                }
            });

            server.tell([
                Text.green('[广域清理]'),
                Text.white(` 清理完成：移除 ${droppedEntityCount} 个掉落物实体（共 ${droppedItemCount} 件物品）与 ${corpsePieceCount} 个支离破碎的灾厄之躯。`)
            ]);
        } catch (error) {
            console.error(`[WideAreaWasteCleanup] 清理失败: ${error}`);
            server.tell([
                Text.red('[广域清理]'),
                Text.white(' 清理执行失败，请管理员检查服务器日志。')
            ]);
        } finally {
            udsdWideAreaWasteCleanupPending = false;
        }
    });
});
