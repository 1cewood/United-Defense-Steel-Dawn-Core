// priority: 0
// 文件名: server_scripts/homecheck.js

// ==========================================
//           自定义配置区域
// ==========================================

const SUPPLY_LOOT_TABLE = [
    ['alexscaves:uranium', 24], ['alexscaves:sulfur_dust', 24], 
    ['alexscaves:toxic_paste', 24], ['alexscaves:marine_snow', 24], ['alexscaves:bioluminesscence', 24],
    ['alexscaves:pearl', 12], ['alexscaves:sea_glass_shards', 24], ['alexscaves:floater', 24],
    ['alexscaves:depth_charge', 24], ['alexscaves:guano', 24], ['alexscaves:moth_dust', 24],
    ['alexscaves:dark_tatters', 4], ['alexscaves:occult_gem', 4], ['alexscaves:pure_darkness', 4],
    ['alexscaves:peppermint_powder', 24], ['alexscaves:sweet_tooth', 4], ['fluxnetworks:flux_core', 2],
    ['minecraft:diamond', 12], ['alexscaves:tesla_bulb', 4], ['alexscaves:notor_gizmo', 8],
    ['alexscaves:holocoder', 1], ['alexscaves:telecore', 12], ['alexscaves:pewen_sap', 24],
    ['alexscaves:pine_nuts', 12], ['alexscaves:tree_star', 12], ['alexscaves:ancient_sapling', 12],
    ['alexscaves:pewen_sapling', 12], ['alexscaves:raw_scarlet_neodymium', 24], ['alexscaves:raw_azure_neodymium', 24],
    ['minecraft:blaze_rod', 24], ['minecraft:ender_pearl', 24], ['createbigcannons:powder_charge', 12],
    ['createbigcannons:he_shell', 4], ['createbigcannons:ap_shell', 4], ['createbigcannons:shrapnel_shell', 4], 
    ['createbigcannons:drop_mortar_shell', 4], ['createbigcannons:ap_shot', 4], ['createbigcannons:congealed_nitro', 24], 
    ['minecraft:netherite_scrap', 2], ['minecraft:golden_apple', 2], ['mekanism:alloy_infused', 24],
    ['mekanism:alloy_reinforced', 12], ['mekanism:alloy_atomic', 8], ['mekanism:ingot_refined_obsidian', 4],
    ['immersiveengineering:ingot_steel', 16], ['immersiveengineering:component_steel', 8], 
    ['superbwarfare:common_material_pack', 2], ['superbwarfare:rare_material_pack', 1], ['superbwarfare:epic_material_pack', 1],
    ['superbwarfare:medium_armament_module', 1], ['superbwarfare:light_armament_module', 1], ['create:brass_ingot', 16],
    ['create:polished_rose_quartz', 8], ['create:precision_mechanism', 4], 
    ['create:electron_tube', 8], ['alexscaves:azure_neodymium_ingot', 8], ['alexscaves:scarlet_neodymium_ingot', 8],
    ['alexscaves:polymer_plate', 8], ['alexscaves:green_soylent', 8], ['alexscaves:radon_bottle', 8],
    ['alexscaves:fissile_core', 1], ['alexscaves:slam', 8], ['create:andesite_alloy', 24],
    ['createadditionallogistics:lazy_shaft', 24], ['createadditionallogistics:lazy_cogwheel', 24], ['createadditionallogistics:lazy_large_cogwheel', 24],
    ['alexscaves:hazmat_block', 8], ['spore:container', 2], ['spore:scanner', 2], ['spore:gas_mask', 2], 
    ['spore:pci', 2], ['spore:cdu', 1],
    
    ['alexscaves:cinder_brick', 24],
    ['createbigcannons:machine_gun_round', 24],
    ['minecraft:gunpowder', 24],

    ['alexscaves:charred_remnant', 16], ['alexscaves:uranium_rod', 4], ['alexscaves:sundae', 4], 
    ['alexscaves:corrodent_teeth', 8], ['alexscaves:totem_of_possession', 1], ['alexscaves:darkened_apple', 4], 
    ['alexscaves:magic_conch', 1], ['alexscaves:sea_staff', 1], ['alexscaves:immortal_embryo', 1], 
    ['alexscaves:amber_curiosity', 1], ['alexscaves:ominous_catalyst', 1], ['alexscaves:tectonic_shard', 8], 
    ['alexscaves:extinction_spear', 1], ['create_connected:empty_fan_catalyst', 1],

    ['minecraft:coal_block', 8], ['minecraft:copper_block', 8], ['minecraft:redstone_block', 8],
    ['mekanism:block_salt', 8], ['mekanism:block_charcoal', 8],
    ['create:andesite_alloy_block', 8], 
    
    ['immersiveengineering:duroplast', 24], ['immersiveengineering:insulating_glass', 24],

    ['minecraft:iron_block', 8], ['minecraft:gold_block', 8], ['minecraft:lapis_block', 8],
    ['mekanism:block_bronze', 8], ['mekanism:block_osmium', 8], ['mekanism:block_tin', 8], 
    ['mekanism:block_lead', 8], ['mekanism:block_fluorite', 8],
    
    ['create:andesite_casing', 24], ['create:copper_casing', 24], ['create:railway_casing', 24],
    
    ['immersiveengineering:storage_aluminum', 8], ['immersiveengineering:storage_lead', 8], 
    ['immersiveengineering:storage_silver', 8], ['immersiveengineering:storage_nickel', 8],
    
    ['immersiveengineering:coil_lv', 24], ['immersiveengineering:light_engineering', 24], ['immersiveengineering:radiator', 24],
    ['superbwarfare:lead_block', 8], ['superbwarfare:silver_block', 8],

    ['minecraft:emerald_block', 8],
    ['mekanism:block_steel', 8], ['mekanism:block_uranium', 8],
    
    ['create:brass_casing', 16], ['create:brass_block', 8],
    
    ['immersiveengineering:storage_steel', 8], ['immersiveengineering:storage_uranium', 8], 
    ['immersiveengineering:storage_electrum', 8], ['immersiveengineering:storage_constantan', 8],
    
    ['immersiveengineering:coil_mv', 16], ['immersiveengineering:rs_engineering', 16], ['immersiveengineering:generator', 16],

    ['minecraft:diamond_block', 8], ['minecraft:netherite_block', 8],
    ['mekanism:block_refined_obsidian', 8], ['mekanism:block_refined_glowstone', 8], ['mekanism:steel_casing', 8],
    ['immersiveengineering:coil_hv', 8], ['immersiveengineering:heavy_engineering', 8],
    ['superbwarfare:tungsten_block', 8], ['superbwarfare:cemented_carbide_block', 8],

    ['create:blaze_cake', 8], ['create:honeyed_apple', 16], ['create:builders_tea', 16], 
    ['create:bar_of_chocolate', 16], ['alexscaves:dinosaur_chop', 16],
    
    ['minecraft:slime_block', 8], ['minecraft:honey_block', 8], 
    ['immersivepetroleum:paraffin_wax_block', 8], ['immersivepetroleum:petcoke_block', 8],
    ['refinedstorage:quartz_enriched_iron_block', 8], ['fluxnetworks:flux_block', 8], 
    ['expatternprovider:silicon_block', 8], ['create:rose_quartz_block', 8],
    ['alexscaves:block_of_azure_neodymium', 8], ['alexscaves:block_of_scarlet_neodymium', 8], 
    ['alexscaves:block_of_uranium', 8], ['alexscaves:block_of_pearl', 8], 
    ['createbigcannons:cast_iron_block', 8], ['createbigcannons:nethersteel_block', 8],
    
    ['immersiveengineering:component_iron', 16], ['immersiveengineering:component_electronic', 16], 
    ['immersiveengineering:component_electronic_adv', 8],
    ['mekanism:basic_control_circuit', 16], ['mekanism:advanced_control_circuit', 8], 
    ['mekanism:elite_control_circuit', 4], ['mekanism:ultimate_control_circuit', 2],
    ['mekanism:enriched_tin', 24], ['mekanism:enriched_carbon', 24], ['mekanism:enriched_redstone', 24], 
    ['mekanism:enriched_gold', 24], ['mekanism:enriched_diamond', 16], ['mekanism:enriched_refined_obsidian', 8],

    ['silence_s_defense_tower:driving_core_1', 4], ['silence_s_defense_tower:driving_core_2', 2], 
    ['silence_s_defense_tower:driving_core_3', 1], ['silence_s_defense_tower:driving_core_4', 1],
    ['silence_s_defense_tower:acid_core_1', 4], ['silence_s_defense_tower:acid_core_2', 2], 
    ['silence_s_defense_tower:acid_core_3', 1],
    ['silence_s_defense_tower:nether_core_1', 4], ['silence_s_defense_tower:nether_core_2', 2], 
    ['silence_s_defense_tower:nether_core_3', 1], ['silence_s_defense_tower:nether_core_4', 1]
];
// ==========================================
//             核心逻辑配置
// ==========================================

const SETTLEMENT_CONFIG = {
    scanInterval: 36000,     // 30分钟扫描一次 (30 * 60 * 20)
    eventInterval: 12000,    // 10分钟一次空投判定
    threshold: 20,       
    rewardThreshold: 40, 
    scanHeight: 8,           // [范围修改] Y轴正负8格
    scanRadius: 16,          // [范围修改] X/Z轴正负16格
    scanLayersPerTick: 4,    // [优化参数] 异步防卡顿：每个Tick最多处理的Y轴层数
    
    targetBlocks: [
        'minecraft:cartography_table', 'minecraft:fletching_table', 'minecraft:smithing_table',
        'minecraft:grindstone', 'minecraft:enchanting_table', 'minecraft:damaged_anvil',
        'minecraft:anvil', 'minecraft:chipped_anvil', 'minecraft:furnace', 'minecraft:smoker',
        'minecraft:blast_furnace', 'minecraft:brewing_stand', 'minecraft:beacon',
        'torchmaster:megatorch', 'torchmaster:dreadlamp'
    ]
};

// 科技模组关键词匹配 (已追加 ae2 及其常见附属前缀)
const APPROVED_TECH_MOD_KEYS = [
    'meka', 'immersive', 'create', 'thermal', 'ae2', 'appeng', 'extendedae', 'megacells', 'appbot', 'ae2wtlib',
    'refinedstorage', 'superbwarfare', 'fluxnetworks', 'storagedrawers', 'tank', 'cannon'
];

// 排除标签与关键词黑名单 (追加了 fiber, facade 以过滤 AE 的石英纤维与伪装板)
const IGNORED_SETTLEMENT_TAGS = ['forge:wires', 'forge:rods', 'forge:gears', 'forge:plates', 'forge:dusts', 'forge:nuggets', 'forge:ingots', 'forge:crops', 'forge:cobblestone', 'forge:stone', 'forge:sand', 'forge:gravel', 'forge:dirt', 'minecraft:logs', 'minecraft:leaves', 'minecraft:planks', 'forge:fences', 'forge:glass', 'forge:glass_panes', 'forge:ores'];
const IGNORED_SETTLEMENT_KEYWORDS = ['cable', 'pipe', 'tube', 'conduit', 'wire', 'fiber', 'facade', 'shaft', 'belt', 'frame', 'casing', 'transporter', 'connector', 'scaffolding', 'decoration', 'lamp', 'light', 'panel', 'slab', 'stairs', 'wall', 'ore', 'deepslate', 'granite', 'diorite', 'andesite', 'tuff', 'limestone', 'metal_girder'];

// ==========================================
//           核心：极速异步扫描算法 (带缓存)
// ==========================================
const BLOCK_EVAL_CACHE = new Map();

// 内部：处理扫描结束的结算逻辑
function finalizeSettlement(player, foundUniqueBlocks, pX, pY, pZ) {
    let score = foundUniqueBlocks.size;
    let oldScore = player.persistentData.lastSettlementScore || 0;
    let oldX = player.persistentData.settlementX || 0;
    
    let distSq = (pX - oldX) * (pX - oldX);
    let scoreChanged = Math.abs(score - oldScore) > 2;
    let posChanged = distSq > 256; 
    let shouldNotify = scoreChanged || posChanged;

    // 【核心修复】安全读取并清除 NBT 布尔值
    let isManual = player.persistentData.getBoolean('manualScan');
    player.persistentData.putBoolean('manualScan', false);

    if (score >= SETTLEMENT_CONFIG.threshold) {
        player.persistentData.settlementX = pX;
        player.persistentData.settlementY = pY;
        player.persistentData.settlementZ = pZ;
        player.persistentData.hasSettlement = true; 
        player.persistentData.lastSettlementScore = score;

        if (shouldNotify || isManual) { 
            player.tell(Text.green(`✔ 定居点坐标已更新: [${pX}, ${pY}, ${pZ}]`));
            
            let displayList = Text.of("");
            let blockArray = Array.from(foundUniqueBlocks);
            blockArray.slice(0, 8).forEach((id, i) => {
                // 【核心修复】使用 getName() 防止无物品方块导致崩溃
                displayList.append(Item.of(id).getName());
                if (i < 7 && i < blockArray.length - 1) displayList.append(Text.of(", "));
            });
            if (blockArray.length > 8) displayList.append(Text.of("..."));
            
            player.tell(Text.aqua(`   设施种类多样性: ${score} (判定线:${SETTLEMENT_CONFIG.threshold})`));
            player.tell(Text.gray(`   包含: `).append(displayList));

            if (score >= SETTLEMENT_CONFIG.rewardThreshold) {
                player.giveExperiencePoints(100); 
                player.tell(Text.gold(`   ★ 定居点繁荣昌盛！ (种类 > ${SETTLEMENT_CONFIG.rewardThreshold})，额外获得 100 经验值！`));
            }
        }
    } else {
        let isHomeless = !player.persistentData.hasSettlement;
        let req = SETTLEMENT_CONFIG.threshold;
        let missing = req - score; // 计算还差几种
        
        // 如果是手动扫描，或者处于没家的状态，输出极其详细的失败数据
        if (isManual || isHomeless) {
            let rX = SETTLEMENT_CONFIG.scanRadius;
            let rY = SETTLEMENT_CONFIG.scanHeight;
            
            player.tell(Text.red(`❌ 定居点扫描未通过！区域内有效设施种类不足 (${score}/${req})。`));
            player.tell(Text.yellow(`ℹ 要求：需要在你周围 水平距离 ±${rX}格，垂直距离 ±${rY}格 内，放置至少 ${req} 种不同科技方块。`));
            player.tell(Text.red(`   当前仅找到 ${score} 种，还差 ${missing} 种！`));
            
            if (score > 0) {
                let displayList = Text.of("");
                let blockArray = Array.from(foundUniqueBlocks);
                blockArray.slice(0, 15).forEach((id, i) => {
                    // 【核心修复】同样使用 getName() 保护输出
                    displayList.append(Item.of(id).getName());
                    if (i < 14 && i < blockArray.length - 1) displayList.append(Text.of(", "));
                });
                if (blockArray.length > 15) displayList.append(Text.of("..."));
                
                player.tell(Text.gray(`目前已识别到的合格设施有：`).append(displayList));
            } else {
                player.tell(Text.gray(`目前在规定范围内，没有识别到任何合格的科技设施。`));
            }
            
            if (isManual) {
                player.playSound('minecraft:block.note_block.bass');
            }
            
        } else if (player.persistentData.hasSettlement && shouldNotify) {
            // 老玩家的自动扫描失败：仅做轻微提示，防止每30分钟刷屏一次
            player.tell(Text.gray(`ℹ 区域设施种类不足 (${score}/${req})，维持旧坐标。`));
        }
    }
}

// 内部：异步切片扫描核心
function startAsyncSettlementScan(server, player, pX, pY, pZ, minX, maxX, minZ, maxZ, yLevels, currentLayerIndex, foundUniqueBlocks) {
    let level = player.getLevel();
    if (!level || !player.isAlive()) return; // 玩家离线或死亡直接终止

    let maxIndex = Math.min(currentLayerIndex + SETTLEMENT_CONFIG.scanLayersPerTick, yLevels.length);

    for (let i = currentLayerIndex; i < maxIndex; i++) {
        let y = yLevels[i];
        for (let x = minX; x <= maxX; x++) {
            for (let z = minZ; z <= maxZ; z++) {
                let block = level.getBlock(x, y, z);
                let blockId = String(block.getId());
                
                if (blockId === 'minecraft:air' || blockId === 'minecraft:cave_air' || 
                    blockId === 'minecraft:void_air' || blockId.endsWith(':air')) continue;

                let isTarget = false;
                
                if (BLOCK_EVAL_CACHE.has(blockId)) {
                    isTarget = BLOCK_EVAL_CACHE.get(blockId);
                } else {
                    if (SETTLEMENT_CONFIG.targetBlocks.includes(blockId)) isTarget = true;
                    if (!isTarget && block.hasTag('forge:storage_blocks')) isTarget = true;

                    if (!isTarget) {
                        let modId = blockId.split(':')[0];
                        let isTechMod = APPROVED_TECH_MOD_KEYS.some(key => modId.includes(key));

                        if (isTechMod) {
                            let isBlacklisted = IGNORED_SETTLEMENT_TAGS.some(tag => block.hasTag(tag));
                            if (!isBlacklisted) {
                                let idPath = blockId.split(':')[1] || '';
                                isBlacklisted = IGNORED_SETTLEMENT_KEYWORDS.some(kw => idPath.includes(kw));
                            }
                            if (!isBlacklisted) isTarget = true;
                        }
                    }
                    BLOCK_EVAL_CACHE.set(blockId, isTarget);
                }

                if (isTarget) {
                    foundUniqueBlocks.add(blockId);
                    if (foundUniqueBlocks.size >= SETTLEMENT_CONFIG.threshold) {
                        // 【秒结】提前达成目标，瞬间退出所有扫描任务
                        finalizeSettlement(player, foundUniqueBlocks, pX, pY, pZ);
                        return; 
                    }
                }
            }
        }
    }

if (maxIndex < yLevels.length) {
        // 当前Tick算力耗尽但未扫完，延后至下一个Tick继续处理
        server.scheduleInTicks(1, () => {
            // 【核心修复】直接使用外层的 server 变量，不要用 e.server
            startAsyncSettlementScan(server, player, pX, pY, pZ, minX, maxX, minZ, maxZ, yLevels, maxIndex, foundUniqueBlocks);
        });
    } else {
        // 全面扫描完毕，仍未达到阈值
        finalizeSettlement(player, foundUniqueBlocks, pX, pY, pZ);
    }
}

// 外部：启动定居点扫描入口
function updateSettlementLocation(server, player) {
    let level = player.getLevel();
    if (level.getDimension().toString() !== 'minecraft:overworld') return;

    let pX = Math.floor(player.getX());
    let pY = Math.floor(player.getY());
    let pZ = Math.floor(player.getZ());
    
    if (isNaN(pX) || isNaN(pY) || isNaN(pZ)) return;

    let minX = pX - SETTLEMENT_CONFIG.scanRadius;
    let maxX = pX + SETTLEMENT_CONFIG.scanRadius;
    let minZ = pZ - SETTLEMENT_CONFIG.scanRadius;
    let maxZ = pZ + SETTLEMENT_CONFIG.scanRadius;

    // 【核心优化】按照中心向外的顺序排列 Y 轴数组 (极大提高提前退出命中率)
    let yLevels = [];
    for (let dy = 0; dy <= SETTLEMENT_CONFIG.scanHeight; dy++) {
        let yPos = pY + dy;
        if (yPos <= level.getMaxBuildHeight()) yLevels.push(yPos);
        if (dy > 0) {
            let yNeg = pY - dy;
            if (yNeg >= level.getMinBuildHeight()) yLevels.push(yNeg);
        }
    }

    let foundUniqueBlocks = new Set();
    // 移交异步处理逻辑
    startAsyncSettlementScan(server, player, pX, pY, pZ, minX, maxX, minZ, maxZ, yLevels, 0, foundUniqueBlocks);
}

// ==========================================
//           辅助：补给箱与事件触发逻辑
// ==========================================
function findSurfacePosition(level, centerX, centerZ, minRadius, maxRadius) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    try {
        let cx = Math.floor(centerX);
        let cz = Math.floor(centerZ);
        if (isNaN(cx) || isNaN(cz)) return null;

        for (let i = 0; i < 20; i++) {
            let x, z;
            if (maxRadius <= 1) {
                // 正负1格的精准投放 (3x3范围)
                x = cx + Math.floor(Math.random() * 3) - 1;
                z = cz + Math.floor(Math.random() * 3) - 1;
            } else {
                let range = maxRadius - minRadius;
                let dirX = Math.random() < 0.5 ? -1 : 1;
                let dirZ = Math.random() < 0.5 ? -1 : 1;
                let dx = dirX * (minRadius + Math.random() * range);
                let dz = dirZ * (minRadius + Math.random() * range);
                x = Math.floor(cx + dx);
                z = Math.floor(cz + dz);
            }

            if (isNaN(x)) x = cx;
            if (isNaN(z)) z = cz;

            if (!level.isLoaded(new BlockPos(x, 64, z))) continue;

            let maxY = level.getMaxBuildHeight(); 
            let minY = level.getMinBuildHeight();
            
            for (let y = maxY; y > minY; y--) {
                let block = level.getBlock(x, y, z);
                let id = block.id;
                
                if (id != 'minecraft:air' && id != 'minecraft:void_air' && id != 'minecraft:cave_air') {
                    let targetY = y + 1;
                    if (level.getBlock(x, targetY, z).id == 'minecraft:air') {
                         return { x: x, y: targetY, z: z };
                    }
                    break; 
                }
            }
        }
    } catch (e) { console.error(`[Settlement] 寻找坐标时出错: ${e}`); }
    return null;
}

function spawnSupplyBox(level, pos, player) {
    // 【惩罚机制】拒绝访问的逻辑保持不变
    if (player.persistentData.lastMissionSuccess == false) {
        let block = level.getBlock(pos.x, pos.y, pos.z);
        block.set('minecraft:barrel');
        player.tell(Text.yellow("在你下一次完成任务前，联合基地将拒绝您的每日物资请求。"));
        let nbtItems = [{ id: 'alexscaves:guano', Count: 1, Slot: 13 }];
        try {
            block.mergeEntityData({ Items: nbtItems, CustomName: '{"text":"[联合基地] 拒绝访问","color":"red"}' });
        } catch (e) { console.error(e); }
        level.playSound(null, pos.x, pos.y, pos.z, 'minecraft:block.chest.locked', 'master', 1.0, 1.0);
        return; 
    }

    // 【难度读取】获取玩家当前难度
    let diff = player.persistentData.difficultyLevel || 'normal';
    let barrelConfigs = [];

    // 【难度分级生成逻辑】
    if (diff === 'master') {
        barrelConfigs.push(27); // 第一箱满载
        barrelConfigs.push(27); // 第二箱满载（叠在上面）
        player.tell(Text.gold("★ [大师级待遇] 指挥部为您投放了双倍满载的特级战备补给箱！"));
    } else if (diff === 'expert') {
        barrelConfigs.push(27); // 第一箱满载
        player.tell(Text.red("✔ [困难级待遇] 指挥部为您投放了满载的战备补给箱！"));
        player.tell(Text.red("您仍可以通过提高区域难度提高物资配额。"));
    } else {
        // 普通难度: 8 到 15 组
        let count = 8 + Math.floor(Math.random() * 8); 
        player.tell(Text.red("您可以通过提高区域难度提高每日物资配额！"));
        barrelConfigs.push(count);
    }

    // 遍历生成所有配置的木桶
    for (let b = 0; b < barrelConfigs.length; b++) {
        let targetY = pos.y + b; // 如果是第二个桶，Y轴+1叠在上面
        if (targetY >= level.getMaxBuildHeight()) break; // 防止顶破建筑高度上限

        let block = level.getBlock(pos.x, targetY, pos.z);
        block.set('minecraft:barrel');

        let nbtItems = [];
        let stackCount = barrelConfigs[b];
        let usedSlots = [];
        
        for (let i = 0; i < stackCount; i++) {
            let randomEntry = SUPPLY_LOOT_TABLE[Math.floor(Math.random() * SUPPLY_LOOT_TABLE.length)];
            let itemId = randomEntry[0];
            let maxCount = typeof randomEntry[1] === 'number' ? randomEntry[1] : 4; 
            let count = 1 + Math.floor(Math.random() * maxCount);

            let slot = -1;
            // 随机找一个空槽位 (最多尝试10次防死循环)
            for (let attempt = 0; attempt < 10; attempt++) {
                let s = Math.floor(Math.random() * 27);
                if (!usedSlots.includes(s)) { 
                    slot = s; 
                    usedSlots.push(s); 
                    break; 
                }
            }
            if (slot === -1) continue;
            nbtItems.push({ id: itemId, Count: count, Slot: slot });
        }

        try {
            // 给多箱的情况加上编号
            let boxName = barrelConfigs.length > 1 ? `{"text":"[联合基地] 战备物资 箱 ${b + 1}","color":"gold"}` : '{"text":"[联合基地] 战备物资","color":"gold"}';
            block.mergeEntityData({ Items: nbtItems, CustomName: boxName });
        } catch (e) { 
            console.error(`[Settlement] NBT 注入失败: ${e}`); 
        }
    }

    // 生成落地特效与音效 (只在最底层生成一次即可)
    level.spawnParticles('minecraft:flash', false, pos.x + 0.5, pos.y + 1, pos.z + 0.5, 0, 0, 0, 1, 10);
    level.playSound(null, pos.x, pos.y, pos.z, 'minecraft:block.anvil.land', 'neutral', 1.0, 1.0);
}

function executeEvent(level, x, z, player) {
    if (typeof x !== 'number' || typeof z !== 'number' || isNaN(x) || isNaN(z)) return;

    let roll = Math.random(); 
    let diff = player.persistentData.difficultyLevel || 'normal';

    if (roll < 0.35) { // 35% 概率无事发生
        player.tell(Text.green(`看起来最近联合基地并未注意到你……`));
        return; 
    }

    let pos = null;
    if (roll < 0.65) { // 30% 概率：带守卫的空投
        pos = findSurfacePosition(level, x, z, 64, 80);
        if (pos) {
            player.tell(Text.red(`⚠ [基地信号] 额外补给舱投放异常，可能的落地坐标为 (${pos.x}, ${pos.y}, ${pos.z})。`));
            spawnSupplyBox(level, pos, player); 
            spawnGuards(level, pos.x, pos.y, pos.z, diff); // 兼容高难度守卫
        } else notifyTerrainFail(player);
        
    } else if (roll < 0.95) { // 30% 概率：安全的空投
        pos = findSurfacePosition(level, x, z, 0, 1);
        if (pos) {
            player.tell(Text.aqua(`✔ [基地信号] 额外补给舱安全着陆于定居点 (${pos.x}, ${pos.y}, ${pos.z})`));
            spawnSupplyBox(level, pos, player); 
        } else notifyTerrainFail(player);
        
    } else { // 仅剩 5% 概率：高空肉囊袭击
        let isHiveTumor = false;
        if (diff === 'master' && Math.random() < 0.80) isHiveTumor = true;
        else if (diff === 'expert' && Math.random() < 0.20) isHiveTumor = true;

        let mobName = isHiveTumor ? "蜂巢肿瘤 (伴随精英护卫)" : "高空孢子";
        player.tell(Text.yellow(`⚠ [基地警报] 区域防线失守！侦测到真菌心智针对定居点 (${x}, ${z}) 的${mobName}投放！`));
        
        let mPos = findSurfacePosition(level, x, z, 90, 112);
        if (mPos) {
            let entityToSpawn = isHiveTumor ? 'spore:hivetumor' : 'spore:mound';
            let mound = level.createEntity(entityToSpawn);
            if (mound) { 
                mound.setPosition(mPos.x, mPos.y, mPos.z); 
                mound.spawn(); 
            }

            // 如果是肿瘤，额外生成护卫
            if (isHiveTumor) {
                let guards = ['spore:vanguard', 'spore:hvindicator', 'spore:hvindicator'];
                guards.forEach(g => {
                    let guardEnt = level.createEntity(g);
                    if (guardEnt) {
                        let dx = (Math.random() - 0.5) * 4;
                        let dz = (Math.random() - 0.5) * 4;
                        guardEnt.setPosition(mPos.x + dx, mPos.y, mPos.z + dz);
                        guardEnt.spawn();
                    }
                });
            }
        } else notifyTerrainFail(player);
    }
}

function spawnGuards(level, x, y, z) {
    SUPPLY_GUARDS.forEach(entry => {
        for (let i = 0; i < entry.count; i++) {
            let mob = level.createEntity(entry.mob);
            if (mob) {
                let dx = (Math.random() - 0.5) * 6;
                let dz = (Math.random() - 0.5) * 6;
                mob.setPosition(x + dx, y, z + dz);
                mob.spawn();
            }
        }
    });
}

function notifyTerrainFail(player) {
    player.tell(Text.gray(`ℹ 基地地形过于复杂，补给投放失败。`));
}

function checkDimensionSanity(player) {
    if (player.isCreative()) return;
    let level = player.getLevel();
    
    if (level.getDimension().toString() === 'minecraft:overworld') {
        if (player.persistentData.dimMark) player.persistentData.dimMark = false;
        return;
    }

    if (player.persistentData.dimMark) {
        player.tell(Text.darkPurple("你感觉你与现实的联系正在减弱...").italic());
        player.potionEffects.add('minecraft:hunger', 1200, 4);        
        player.potionEffects.add('minecraft:weakness', 300, 2);       
        player.potionEffects.add('minecraft:mining_fatigue', 300, 0); 
        player.potionEffects.add('spore:madness', 1200, 2);
    } else {
        player.persistentData.dimMark = true;
    }
}

// ==========================================
//    事件触发逻辑：定居点合规检测与惩罚
// ==========================================
function triggerBaseEvent(server, player) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    try {
        if (player.getLevel().getDimension().toString() !== 'minecraft:overworld') {
            player.tell(Text.darkPurple(" 联合基地信号丢失，请尽快返回现实维度。").italic());
            return; 
        }
        let pData = player.persistentData;
        
        // 1. 无定居点惩罚
        if (!pData.hasSettlement) {
            player.potionEffects.add('minecraft:hunger', 1200, 3);
            player.tell(Text.red("你饥寒交迫，居无定所。请尽快建立定居点。"));
            player.playSound('minecraft:entity.villager.no');
            return; // 终止后续空投
        }
        
        let targetX = Math.floor(pData.settlementX);
        let targetY = Math.floor(pData.settlementY);
        let targetZ = Math.floor(pData.settlementZ);

        // 2. 定居点高度违规惩罚 (拒绝发空投，强制上长时间Debuff)
        if (targetY > 180) {
            player.potionEffects.add('minecraft:mining_fatigue', 12000, 0);
            player.potionEffects.add('minecraft:hunger', 12000, 1);
            player.potionEffects.add('spore:madness', 12000, 3);
            player.tell(Text.red("⚠ 警告：当前定居点位于高空缺氧层！"));
            player.tell(Text.yellow("请尽快使用定居点扫描器更新定居点位置。"));
            return; 
        } else if (targetY < 0) {
            player.potionEffects.add('minecraft:weakness', 12000, 0);
            player.potionEffects.add('minecraft:hunger', 12000, 1);
            player.potionEffects.add('spore:madness', 12000, 3);
            player.tell(Text.darkGreen("⚠ 警告：当前定居点位于地底重度污染区！"));
            player.tell(Text.yellow("请尽快使用定居点扫描器更新定居点位置。"));
            return;
        }

        // 3. 定居点合规，执行随机事件(空投/袭击)
        let targetDim = pData.settlementDim || 'minecraft:overworld';
        let baseLevel = server.getLevel(targetDim);
        if (!baseLevel) return;

        let checkPos = new BlockPos(targetX, targetY, targetZ);
        if (baseLevel.isLoaded(checkPos)) {
            executeEvent(baseLevel, targetX, targetZ, player);
        }
    } catch (e) { console.error(`[Settlement] triggerBaseEvent 执行异常: ${e}`); }
}

// ==========================================
//           物品交互：手动触发扫描仪
// ==========================================
ItemEvents.rightClicked('kubejs:settlement_scanner', event => {
    let player = event.player;
    if (player.level.dimension.toString() !== 'minecraft:overworld') {
        player.tell(Text.red("扫描失败！定居点扫描仪只能在主世界使用，联合基地无法在当前维度建立连接。"));
        return;
    }
    player.addItemCooldown(event.item, 200);
    player.tell(Text.yellow("启动强制局部环境扫描..."));
    
    player.persistentData.lastSettlementScore = 0; 
    // 【核心修复】强制以标准 NBT Boolean 格式写入
    player.persistentData.putBoolean('manualScan', true); 
    updateSettlementLocation(event.server, player);

    if (!player.isCreative()) {
        event.item.count--;
    }
});

// ==========================================
//               核心定时器
// ==========================================
ServerEvents.tick(event => {
    let tick = event.server.tickCount;
    let scanCycle = tick % SETTLEMENT_CONFIG.scanInterval;

    // 1. 扫描倒计时：提前 60 秒 (1200 ticks)
    if (scanCycle === (SETTLEMENT_CONFIG.scanInterval - 1200)) {
        event.server.tell(Text.yellow("⚠ [联合基地] 卫星抵达预计位置，六十秒后开始定居点扫描。"));
    }

    // 2. 扫描倒计时：提前 5 秒 (100 ticks) + 全服发光防暴毙
    if (scanCycle === (SETTLEMENT_CONFIG.scanInterval - 100)) {
        event.server.tell(Text.red("⚠ [联合基地] 即将开始定居点扫描！"));
        
        event.server.players.forEach(player => {
            if (player.isAlive() && player.getLevel().getDimension().toString() === 'minecraft:overworld') {
                player.potionEffects.add('minecraft:resistance', 200, 5, false, false);
                player.potionEffects.add('minecraft:glowing', 200, 0, false, false);
            }
        });
    }

    // 3. 真正执行 30 分钟一次的扫描 (0)
    if (scanCycle === 0) {
        let delayTicks = 0;
        event.server.players.forEach(player => {
            if (player.isAlive()) {
                event.server.scheduleInTicks(delayTicks, () => {
                    updateSettlementLocation(event.server, player);
                    checkDimensionSanity(player); 
                });
                delayTicks += 20; 
            }
        });
    }

    // 10分钟的空投事件维持独立运转
    if (tick % SETTLEMENT_CONFIG.eventInterval === 0) {
        event.server.players.forEach(player => {
            if (player.isAlive()) triggerBaseEvent(event.server, player);
        });
    }
});

// ==========================================
//               管理员指令
// ==========================================
ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(
        Commands.literal("settlement_debug")
        .requires(src => src.hasPermission(2))
        .then(Commands.literal("scan").executes(ctx => {
            try {
                let player = ctx.source.player;
                if(player) {
                    player.persistentData.lastSettlementScore = 0;
                    // 【核心修复】强制以标准 NBT Boolean 格式写入
                    player.persistentData.putBoolean('manualScan', true);
                    updateSettlementLocation(ctx.source.server, player);
                }
                return 1;
            } catch (e) {
                console.error("Scan Command Error: " + e);
                return 0;
            }
        }))
        .then(Commands.literal("trigger").executes(ctx => {
            try {
                let player = ctx.source.player;
                if (player) triggerBaseEvent(player.server, player);
                return 1;
            } catch (e) {
                ctx.source.sendFailure(Text.of("指令执行失败: " + e));
                return 0;
            }
        }))
    );
});

// ==========================================
//        物品交互：强制绑定定居点信标
// ==========================================
ItemEvents.rightClicked('kubejs:forced_settlement_beacon', event => {
    let player = event.player;
    
    // 限制只能在主世界使用
    if (player.level.dimension.toString() !== 'minecraft:overworld') {
        player.tell(Text.red("设定失败！定居点信标只能在主世界建立连接。"));
        return;
    }
    
    // 获取当前精确坐标
    let pX = Math.floor(player.getX());
    let pY = Math.floor(player.getY());
    let pZ = Math.floor(player.getZ());

    // 强制覆写玩家的 NBT 数据
    player.persistentData.settlementX = pX;
    player.persistentData.settlementY = pY;
    player.persistentData.settlementZ = pZ;
    player.persistentData.hasSettlement = true;
    player.persistentData.lastSettlementScore = 999; // 赋予一个极高分，防止后续被意外判定为“降级”

    // 播放提示和音效
    player.tell(Text.gold(`★ 坐标强制覆写成功！你的定居点已绝对绑定至: [X:${pX}, Y:${pY}, Z:${pZ}]`));
    player.playSound('minecraft:block.beacon.activate');

    // 消耗物品 (如果不在创造模式)
    if (!player.isCreative()) {
        event.item.count--;
    }
});