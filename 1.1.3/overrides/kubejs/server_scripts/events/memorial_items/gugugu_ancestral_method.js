// priority: 0
// “咕咕咕的祖宗之法”：清空整个所在区块（保留基岩），随后把基岩层至 Y=63 填满沙子。

const UDSD_GUGUGU_ANCESTRAL_METHOD = 'kubejs:gugugu_ancestral_method';
const UDSD_GUGUGU_SLICE_HEIGHT = 64;
const UDSD_GUGUGU_INFECTION_DURATION = 72000; // 1 小时

function udsdGuguguJobState() {
    if (!global.udsdGuguguChunkClearJobs) global.udsdGuguguChunkClearJobs = {};
    return global.udsdGuguguChunkClearJobs;
}

function udsdGuguguSpawnWorms(level, player, infected) {
    const offsets = [
        [-8, -8],
        [8, -8],
        [-8, 8],
        [8, 8]
    ];

    offsets.forEach(offset => {
        const worm = level.createEntity('alexscaves:gum_worm');
        if (!worm) {
            console.error('[咕咕咕的祖宗之法] 无法创建 alexscaves:gum_worm');
            return;
        }

        worm.setPosition(
            player.x + offset[0],
            player.y + 8,
            player.z + offset[1]
        );
        worm.spawn();
        if (infected) {
            worm.potionEffects.add(
                'spore:mycelium_ef',
                UDSD_GUGUGU_INFECTION_DURATION,
                3,
                false,
                true
            ); // 失败分支：1 小时真菌感染 IV
        }
    });
}

function udsdGuguguFillSandSlice(server, dimension, bounds, sandTop, sliceBottom, jobKey) {
    const sliceTop = Math.min(sandTop, sliceBottom + UDSD_GUGUGU_SLICE_HEIGHT - 1);

    // 清空阶段已经把所有非基岩方块变为空气；这里只替换空气，因此原有基岩保持不变。
    server.runCommandSilent(
        'execute in ' + dimension + ' run fill ' +
        bounds.minX + ' ' + sliceBottom + ' ' + bounds.minZ + ' ' +
        bounds.maxX + ' ' + sliceTop + ' ' + bounds.maxZ +
        ' minecraft:sand replace minecraft:air'
    );

    const nextBottom = sliceTop + 1;
    if (nextBottom <= sandTop) {
        server.scheduleInTicks(1, () => {
            try {
                udsdGuguguFillSandSlice(
                    server,
                    dimension,
                    bounds,
                    sandTop,
                    nextBottom,
                    jobKey
                );
            } catch (error) {
                delete udsdGuguguJobState()[jobKey];
                console.error('[咕咕咕的祖宗之法] 分片填沙失败: ' + error);
            }
        });
    } else {
        delete udsdGuguguJobState()[jobKey];
    }
}

function udsdGuguguClearSlice(server, level, dimension, bounds, sliceTop, jobKey) {
    const sliceBottom = Math.max(bounds.minY, sliceTop - UDSD_GUGUGU_SLICE_HEIGHT + 1);
    const bedrockPositions = [];

    // /fill 不能直接表达“除了基岩”；先记录这一分片中的全部基岩位置。
    for (let y = sliceBottom; y <= sliceTop; y++) {
        for (let x = bounds.minX; x <= bounds.maxX; x++) {
            for (let z = bounds.minZ; z <= bounds.maxZ; z++) {
                if (String(level.getBlock(x, y, z).id) === 'minecraft:bedrock') {
                    bedrockPositions.push([x, y, z]);
                }
            }
        }
    }

    // 单次最多修改 16×16×64=16384 个方块，低于原版 fill 指令限制。
    server.runCommandSilent(
        'execute in ' + dimension + ' run fill ' +
        bounds.minX + ' ' + sliceBottom + ' ' + bounds.minZ + ' ' +
        bounds.maxX + ' ' + sliceTop + ' ' + bounds.maxZ +
        ' minecraft:air replace'
    );

    // 同一 tick 内恢复本分片原有基岩，不让基岩短暂缺失到下一分片。
    bedrockPositions.forEach(pos => {
        level.getBlock(pos[0], pos[1], pos[2]).set('minecraft:bedrock');
    });

    const nextTop = sliceBottom - 1;
    if (nextTop >= bounds.minY) {
        server.scheduleInTicks(1, () => {
            try {
                udsdGuguguClearSlice(server, level, dimension, bounds, nextTop, jobKey);
            } catch (error) {
                delete udsdGuguguJobState()[jobKey];
                console.error('[咕咕咕的祖宗之法] 分片清空失败: ' + error);
            }
        });
    } else {
        // 整个区块确认清空后，才从世界基岩层开始向上填沙，最高填到 Y=63。
        const sandTop = Math.min(63, bounds.maxY);
        if (sandTop >= bounds.minY) {
            server.scheduleInTicks(1, () => {
                try {
                    // 从世界最低层向上施工，避免上层沙子在下层尚为空气时提前坠落。
                    udsdGuguguFillSandSlice(
                        server,
                        dimension,
                        bounds,
                        sandTop,
                        bounds.minY,
                        jobKey
                    );
                } catch (error) {
                    delete udsdGuguguJobState()[jobKey];
                    console.error('[咕咕咕的祖宗之法] 填沙启动失败: ' + error);
                }
            });
        } else {
            delete udsdGuguguJobState()[jobKey];
        }
    }
}

function udsdGuguguStartChunkClear(server, level, player) {
    const chunkX = Math.floor(Number(player.x) / 16);
    const chunkZ = Math.floor(Number(player.z) / 16);
    const dimension = String(level.dimension);
    const jobKey = dimension + ':' + chunkX + ':' + chunkZ;
    const jobs = udsdGuguguJobState();

    if (jobs[jobKey]) {
        player.statusMessage = Text.yellow('该区块的“工人”仍在施工中');
        return false;
    }

    const bounds = {
        minX: chunkX * 16,
        maxX: chunkX * 16 + 15,
        minZ: chunkZ * 16,
        maxZ: chunkZ * 16 + 15,
        minY: Math.floor(Number(level.getMinBuildHeight())),
        maxY: Math.floor(Number(level.getMaxBuildHeight())) - 1
    };

    jobs[jobKey] = true;
    const runClear = () => {
        try {
            udsdGuguguClearSlice(server, level, dimension, bounds, bounds.maxY, jobKey);
        } catch (error) {
            delete udsdGuguguJobState()[jobKey];
            console.error('[咕咕咕的祖宗之法] 区块清空失败: ' + error);
        }
    };

    // 接入整合包的重型任务门，避免和同 tick 的其它全区扫描/塑形任务同时起步。
    if (global.udsdEnqueueHeavyTask) {
        if (!global.udsdEnqueueHeavyTask(server, 'gugugu_clear:' + jobKey, runClear)) {
            delete jobs[jobKey];
            player.statusMessage = Text.yellow('该区块的“工人”仍在施工中');
            return false;
        }
    } else {
        runClear();
    }

    return true;
}

ItemEvents.rightClicked(UDSD_GUGUGU_ANCESTRAL_METHOD, event => {
    const level = event.level;
    const player = event.player;
    const server = event.server;
    if (!level || !player || !server || level.isClientSide()) return;

    player.swing();

    // 50% 失败，并且在任何方块变更或任务入队前结束。
    if (Math.random() < 0.5) {
        // 只有失败分支的四条蠕虫带有真菌感染 IV。
        udsdGuguguSpawnWorms(level, player, true);
        player.statusMessage = Text.red('看起来今天的“工人”们不太听话');
        return;
    }

    // 成功分支仍生成四条普通口香糖蠕虫，但不施加真菌感染。
    udsdGuguguSpawnWorms(level, player, false);
    udsdGuguguStartChunkClear(server, level, player);
});
