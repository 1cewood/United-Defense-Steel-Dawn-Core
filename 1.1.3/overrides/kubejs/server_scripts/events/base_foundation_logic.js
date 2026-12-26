// priority: 5
// 文件名: server_scripts/base_foundation_logic.js
// 功能: 战术地基生成器右键区块塑形逻辑
//
// 普通地基：从世界最低高度至 Y=64 使用单一材料填充。
// 钛系列：钛装甲与同级钢装甲按 Y 层交替。
// 棋盘格规则：
//   (chunkX + chunkZ) 为偶数：最低层先钛、下一层钢。
//   (chunkX + chunkZ) 为奇数：最低层先钢、下一层钛。
// 因此 (0,0)/(1,1) 同相，(1,0)/(0,1) 反相。

const UDSD_MAINLINE_DEPLOYER = 'kubejs:joint_base_mainline_foundation_deployer';
const UDSD_MAINLINE_FOUNDATION = 'kubejs:joint_base_reinforced_concrete_foundation';
const UDSD_FOUNDATION_FAKE_PLAYER = Java.loadClass('net.minecraftforge.common.util.FakePlayer');

const BASE_FOUNDATION_GENERATORS = {
    'kubejs:tactical_foundation_generator_cinder_block': {
        targetBlock: 'alexscaves:cinder_block',
        displayName: '水泥砖'
    },
    'kubejs:tactical_foundation_generator_daub_frame': {
        targetBlock: 'supplementaries:daub_frame',
        displayName: '粗灰泥框架'
    },
    'kubejs:tactical_foundation_generator_sandbag': {
        targetBlock: 'create_tank_defenses:sandbag',
        displayName: '沙袋'
    },
    'kubejs:tactical_foundation_generator_slag_brick': {
        targetBlock: 'immersiveengineering:slag_brick',
        displayName: '矿渣砖'
    },
    'kubejs:tactical_foundation_generator_steel_armor_block': {
        targetBlock: 'create_tank_defenses:steel_armor_block',
        displayName: '钢装甲块'
    },
    'kubejs:tactical_foundation_generator_washed_steel_armor_block': {
        targetBlock: 'create_tank_defenses:washed_steel_armor_block',
        displayName: '水洗钢装甲块'
    },
    'kubejs:tactical_foundation_generator_steel_reinforced_armor_block': {
        targetBlock: 'create_tank_defenses:steel_reinforced_armor_block',
        displayName: '钢强化装甲块'
    },
    'kubejs:tactical_foundation_generator_washed_steel_reinforced_armor_block': {
        targetBlock: 'create_tank_defenses:washed_steel_reinforced_armor_block',
        displayName: '水洗钢强化装甲'
    },
    'kubejs:tactical_foundation_generator_steel_fortified_armor_block': {
        targetBlock: 'create_tank_defenses:steel_fortified_armor_block',
        displayName: '钢要塞装甲'
    },
    'kubejs:tactical_foundation_generator_washed_steel_fortified_armor_block': {
        targetBlock: 'create_tank_defenses:washed_steel_fortified_armor_block',
        displayName: '水洗钢要塞装甲'
    },
    'kubejs:tactical_foundation_generator_concrete': {
        targetBlock: 'immersiveengineering:concrete',
        displayName: '混凝土'
    },
    'kubejs:tactical_foundation_generator_concrete_leaded': {
        targetBlock: 'immersiveengineering:concrete_leaded',
        displayName: '镀铅混凝土'
    },
    'kubejs:tactical_foundation_generator_lab_block': {
        targetBlock: 'spore:lab_block',
        displayName: '实验室瓷砖'
    },
    'kubejs:tactical_foundation_generator_lab_block1': {
        targetBlock: 'spore:lab_block1',
        displayName: '实验室地板'
    },
    'kubejs:tactical_foundation_generator_lab_block2': {
        targetBlock: 'spore:lab_block2',
        displayName: '实验室地砖'
    },
    'kubejs:tactical_foundation_generator_lab_block3': {
        targetBlock: 'spore:lab_block3',
        displayName: '实验室砖块'
    },
    'kubejs:tactical_foundation_generator_block_refined_obsidian': {
        targetBlock: 'mekanism:block_refined_obsidian',
        displayName: '强化黑曜石'
    },
    'kubejs:tactical_foundation_generator_obsidian': {
        targetBlock: 'minecraft:obsidian',
        displayName: '黑曜石'
    },
    'kubejs:tactical_foundation_generator_bricks': {
        targetBlock: 'minecraft:bricks',
        displayName: '红砖'
    },
    'kubejs:tactical_foundation_generator_scrap_metal': {
        targetBlock: 'alexscaves:scrap_metal',
        displayName: '废金属块'
    },
    'kubejs:tactical_foundation_generator_scrap_metal_plate': {
        targetBlock: 'alexscaves:scrap_metal_plate',
        displayName: '废金属镶板'
    },
    'kubejs:tactical_foundation_generator_end_stone': {
        targetBlock: 'minecraft:end_stone',
        displayName: '末地石'
    },
    'kubejs:tactical_foundation_generator_titanium_armor_block': {
        targetBlock: 'create_tank_defenses:titanium_armor_block',
        displayName: '钛装甲',
        alternateBlock: 'create_tank_defenses:steel_ocean_armor_block'
    },
    'kubejs:tactical_foundation_generator_washed_titanium_armor_block': {
        targetBlock: 'create_tank_defenses:washed_titanium_armor_block',
        displayName: '水洗钛装甲',
        alternateBlock: 'create_tank_defenses:washed_steel_armor_block'
    },
    'kubejs:tactical_foundation_generator_titanium_reinforced_armor_block': {
        targetBlock: 'create_tank_defenses:titanium_reinforced_armor_block',
        displayName: '钛强化装甲',
        alternateBlock: 'create_tank_defenses:steel_ocean_reinforced_armor_block'
    },
    'kubejs:tactical_foundation_generator_washed_titanium_reinforced_armor_block': {
        targetBlock: 'create_tank_defenses:washed_titanium_reinforced_armor_block',
        displayName: '水洗钛强化装甲',
        alternateBlock: 'create_tank_defenses:washed_steel_reinforced_armor_block'
    },
    'kubejs:tactical_foundation_generator_titanium_fortified_armor_block': {
        targetBlock: 'create_tank_defenses:titanium_fortified_armor_block',
        displayName: '钛要塞装甲',
        alternateBlock: 'create_tank_defenses:steel_ocean_fortified_armor_block'
    },
    'kubejs:tactical_foundation_generator_washed_titanium_fortified_armor_block': {
        targetBlock: 'create_tank_defenses:washed_titanium_fortified_armor_block',
        displayName: '水洗钛要塞装甲',
        alternateBlock: 'create_tank_defenses:washed_steel_fortified_armor_block'
    },
    'kubejs:tactical_foundation_generator_packed_galena': {
        targetBlock: 'alexscaves:packed_galena',
        displayName: '致密方铅矿'
    },
    'kubejs:tactical_foundation_generator_block_refined_glowstone': {
        targetBlock: 'mekanism:block_refined_glowstone',
        displayName: '强化荧石'
    },
    'kubejs:tactical_foundation_generator_cemented_carbide_block': {
        targetBlock: 'superbwarfare:cemented_carbide_block',
        displayName: '硬质合金块'
    },
    'kubejs:tactical_foundation_generator_industrial_iron_block': {
        targetBlock: 'create:industrial_iron_block',
        displayName: '工业铁块'
    },
    'kubejs:tactical_foundation_generator_netherite_block': {
        targetBlock: 'minecraft:netherite_block',
        displayName: '下界合金块'
    },
    'kubejs:tactical_foundation_generator_nethersteel_block': {
        targetBlock: 'createbigcannons:nethersteel_block',
        displayName: '下界钢块'
    },
    'kubejs:tactical_foundation_generator_stone_bricks': {
        targetBlock: 'minecraft:stone_bricks',
        displayName: '石砖'
    },
    'kubejs:tactical_foundation_generator_smooth_stone': {
        targetBlock: 'minecraft:smooth_stone',
        displayName: '平滑石'
    }
};

// 为每一种原版地基材质派生一个成本控制版本；材质和钛/钢交替规则保持一致。
Object.keys(BASE_FOUNDATION_GENERATORS).forEach(originalItemId => {
    let prefix = 'kubejs:tactical_foundation_generator_';
    if (originalItemId.indexOf(prefix) !== 0) return;

    let suffix = originalItemId.substring(prefix.length);
    let originalConfig = BASE_FOUNDATION_GENERATORS[originalItemId];
    let costControlConfig = {
        targetBlock: originalConfig.targetBlock,
        displayName: `成本控制型${originalConfig.displayName}`,
        foundationBottomY: 0
    };

    if (originalConfig.alternateBlock) {
        costControlConfig.alternateBlock = originalConfig.alternateBlock;
    }

    BASE_FOUNDATION_GENERATORS[`kubejs:tactical_foundation_generator_cost_control_${suffix}`] = costControlConfig;

    let heightPatchConfig = {
        targetBlock: originalConfig.targetBlock,
        displayName: `增高补丁型${originalConfig.displayName}`,
        foundationBottomY: 65,
        foundationTopY: 80,
        clearAboveFoundation: false
    };

    if (originalConfig.alternateBlock) {
        heightPatchConfig.alternateBlock = originalConfig.alternateBlock;
    }

    BASE_FOUNDATION_GENERATORS[`kubejs:tactical_foundation_generator_height_patch_${suffix}`] = heightPatchConfig;
});

BASE_FOUNDATION_GENERATORS[UDSD_MAINLINE_DEPLOYER] = {
    targetBlock: UDSD_MAINLINE_FOUNDATION,
    displayName: '联合基地钢混凝土地基单元',
    masterOnly: true
};

// Ruins 用区块最低层的屏障标记已检查区块。让 /fill 直接跳过保护方块，
// 避免先拆后放引发邻接更新，或丢失传送门框状态、方块实体数据。
const UDSD_FOUNDATION_REPLACEABLE = 'kubejs:foundation_replaceable';
const UDSD_FOUNDATION_PROTECTED = [
    UDSD_MAINLINE_FOUNDATION,
    'minecraft:bedrock', 'minecraft:barrier',
    'minecraft:end_portal', 'minecraft:end_portal_frame', 'minecraft:end_gateway',
    'minecraft:nether_portal', 'minecraft:moving_piston',
    'minecraft:command_block', 'minecraft:chain_command_block', 'minecraft:repeating_command_block',
    'minecraft:structure_block', 'minecraft:structure_void', 'minecraft:jigsaw', 'minecraft:light'
];

ServerEvents.tags('block', event => {
    event.add(UDSD_FOUNDATION_REPLACEABLE, /.+/);
    event.remove(UDSD_FOUNDATION_REPLACEABLE, UDSD_FOUNDATION_PROTECTED);
});

// 仅用于 /fill 零改动分片。整节通过原生调色板计数核验，局部混合层才逐格读取。
function udsdFoundationCheckSection(level, x, z, minY, maxY, target) {
    try {
        let section = level.getChunk(x / 16, z / 16).getSection(level.getSectionIndex(minY));
        if (section.hasOnlyAir()) return target === 'minecraft:air';
        if (maxY - minY !== 15) return null;

        let checked = 0;
        let valid = true;
        section.getStates().count((state, count) => {
            if (count <= 0) return;
            let id = state.getBlock().id;
            if (id == null) return;
            checked += Number(count);
            if (String(id) !== target && !UDSD_FOUNDATION_PROTECTED.includes(String(id))) valid = false;
        });
        if (checked === 4096) return valid;
    } catch (ignored) {}
    // 若当前映射不能读取区块节，不以失败或成功猜测实际结果。
    return null;
}

function udsdFoundationRunFillSlices(server, dimension, startX, endX, startZ, endZ, minY, maxY, blockId, verifyLevel, alternateBlock, chunkParity) {
    // 单一材料分片填充，钛钢按区块奇偶逐层交替。清空段使用同一保护规则。
    const sliceHeight = alternateBlock ? 1 : 64;
    for (let y = minY; y <= maxY; y += sliceHeight) {
        let sliceEndY = Math.min(maxY, y + sliceHeight - 1);
        let target = alternateBlock && (y - minY + chunkParity) % 2 !== 0 ? alternateBlock : blockId;
        let changed = server.runCommandSilent(
            `execute in ${dimension} run fill ` +
            `${startX} ${y} ${startZ} ${endX} ${sliceEndY} ${endZ} ` +
            `${target} replace #${UDSD_FOUNDATION_REPLACEABLE}`
        );

        // /fill 失败和重复铺设都会返回 0。核对零改动分片，避免地基未铺成却继续清空上方。
        if (Number(changed) <= 0) {
            let sectionEnd;
            for (let bottom = y; bottom <= sliceEndY; bottom = sectionEnd + 1) {
                sectionEnd = Math.min(sliceEndY, Math.floor(bottom / 16) * 16 + 15);
                let result = udsdFoundationCheckSection(verifyLevel, startX, startZ, bottom, sectionEnd, target);
                if (result === false) return false;
                if (result === true) continue;
                for (let checkY = bottom; checkY <= sectionEnd; checkY++) {
                    for (let x = startX; x <= endX; x++) {
                        for (let z = startZ; z <= endZ; z++) {
                            let id = String(verifyLevel.getBlock(x, checkY, z).id);
                            if (id !== target && !UDSD_FOUNDATION_PROTECTED.includes(id)) return false;
                        }
                    }
                }
            }
        }
    }
    return true;
}

ItemEvents.rightClicked(event => {
    const { item, player, level, server } = event;
    const itemId = String(item.id);

    let config = BASE_FOUNDATION_GENERATORS[itemId];
    if (!config) return;

    if (level.isClientSide()) {
        event.cancel();
        return;
    }

    if (config.masterOnly && (player instanceof UDSD_FOUNDATION_FAKE_PLAYER ||
        String(player.persistentData.difficultyLevel || 'normal').toLowerCase() !== 'master')) {
        player.tell(Text.red('联合基地主防线地基铺设器仅个人大师难度玩家可使用。'));
        event.cancel();
        return;
    }

    let currentTick = Number(server.tickCount);
    let debounceKey = `udsdFoundationUse_${itemId}`;
    let lastUseTick = Number(player.persistentData[debounceKey] || -100);

    if (currentTick < lastUseTick) lastUseTick = -100;

    if (currentTick - lastUseTick < 5) {
        event.cancel();
        return;
    }

    player.persistentData[debounceKey] = currentTick;
    player.addItemCooldown(itemId, 40);

    let dimension = String(level.dimension);
    let playerX = Number(player.getX());
    let playerY = Number(player.getY());
    let playerZ = Number(player.getZ());

    if (!isFinite(playerX) || !isFinite(playerY) || !isFinite(playerZ)) {
        player.tell(Text.red('§c[战术工程] 坐标异常，地基生成程序已中止。'));
        player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8);
        event.cancel();
        return;
    }

    let chunkX = Math.floor(playerX / 16);
    let chunkZ = Math.floor(playerZ / 16);

    let startX = chunkX * 16;
    let endX = startX + 15;
    let startZ = chunkZ * 16;
    let endZ = startZ + 15;

    // 对负区块坐标同样稳定：
    // -1 -> 1，-2 -> 0。
    let chunkParity = Math.abs((chunkX + chunkZ) % 2);

    let minBuildY = Number(level.getMinBuildHeight());
    let maxBuildY = Number(level.getMaxBuildHeight()) - 1;

    if (!isFinite(minBuildY) || !isFinite(maxBuildY)) {
        player.tell(Text.red('§c[战术工程] 无法读取当前维度建筑高度，程序已中止。'));
        player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8);
        event.cancel();
        return;
    }

    minBuildY = Math.floor(minBuildY);
    maxBuildY = Math.floor(maxBuildY);

    let foundationBottomY = config.foundationBottomY === undefined
        ? minBuildY
        : Math.max(minBuildY, Math.floor(Number(config.foundationBottomY)));
    let requestedFoundationTopY = config.foundationTopY === undefined
        ? 64
        : Math.floor(Number(config.foundationTopY));
    let foundationTopY = Math.min(requestedFoundationTopY, maxBuildY);

    if (foundationTopY < foundationBottomY) {
        player.tell(Text.red(`§c[战术工程] 当前维度没有可塑形的 Y=${foundationBottomY} 至 Y=${requestedFoundationTopY} 区域，程序已中止。`));
        player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8);
        event.cancel();
        return;
    }

    let originalPlayerBlockY = Math.floor(playerY);
    let clearTopY = Math.min(originalPlayerBlockY, maxBuildY);

    let deploymentOk = udsdFoundationRunFillSlices(
        server, dimension, startX, endX, startZ, endZ, foundationBottomY, foundationTopY,
        config.targetBlock, level, config.alternateBlock, chunkParity
    );

    if (deploymentOk && config.clearAboveFoundation !== false && clearTopY > foundationTopY) {
        deploymentOk = udsdFoundationRunFillSlices(
            server, dimension, startX, endX, startZ, endZ, foundationTopY + 1, clearTopY,
            'minecraft:air', level
        );
    }

    if (!deploymentOk) {
        player.tell(Text.red('地基铺设未完成，道具未消耗。'));
        event.cancel();
        return;
    }

    if (playerY < foundationTopY + 1) {
        let safeY = Math.min(foundationTopY + 2, maxBuildY);
        player.teleportTo(playerX, safeY, playerZ);
    }

    if (!player.isCreative()) item.count--;

    player.swing();
    player.playSound('minecraft:block.anvil.land', 1.0, 0.7);

    let patternText = config.alternateBlock
        ? (chunkParity === 0 ? '钛→钢→钛→钢' : '钢→钛→钢→钛')
        : '单一材料';

    player.tell(
        Text.of(
            `§a[战术工程] 当前区块地基塑形完成：` +
            `§f${config.displayName} §7覆盖 Y=${foundationBottomY} 至 Y=${foundationTopY}，` +
            '基岩、屏障、传送门等受保护方块已保留。' +
            (config.alternateBlock ? ` §e本区块层序：${patternText}。` : '')
        )
    );

    event.cancel();
});
