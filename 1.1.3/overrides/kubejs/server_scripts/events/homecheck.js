// priority: 0
// 文件名: server_scripts/homecheck.js

// ==========================================
//           自定义配置区域
// ==========================================

const SUPPLY_LOOT_TABLE = [
    ['kubejs:smoke_arrow', 2], ['kubejs:deep_freeze_arrow', 2],
    // Normal日常空投：食物、弹药、基础资源；不再直接给科技模组深层中间产物
    ['minecraft:bread', 16],
    ['minecraft:baked_potato', 24],
    ['minecraft:cooked_beef', 16],
    ['minecraft:cooked_porkchop', 16],
    ['minecraft:cooked_chicken', 16],
    ['minecraft:cooked_mutton', 16],
    ['minecraft:cooked_cod', 16],
    ['minecraft:cooked_salmon', 16],
    ['minecraft:golden_carrot', 8],
    ['minecraft:pumpkin_pie', 8],
    ['minecraft:honey_bottle', 8],
    ['minecraft:golden_apple', 1],
    ['create:builders_tea', 8],
    ['create:bar_of_chocolate', 8],
    ['create:honeyed_apple', 4],
    ['alexscaves:dinosaur_chop', 8],
    ['minecraft:coal', 32],
    ['minecraft:charcoal', 32],
    ['minecraft:torch', 32],
    ['minecraft:string', 16],
    ['minecraft:leather', 8],
    ['minecraft:gunpowder', 16],
    ['minecraft:redstone', 24],
    ['minecraft:iron_ingot', 16],
    ['minecraft:copper_ingot', 16],
    ['minecraft:gold_ingot', 8],
    ['create:zinc_ingot', 12],
    ['create:andesite_alloy', 12],
    ['create:brass_ingot', 8],
    ['immersiveengineering:ingot_steel', 12],
    ['mekanism:ingot_osmium', 8],
    ['mekanism:ingot_tin', 8],
    ['mekanism:ingot_lead', 8],
    ['minecraft:arrow', 32],
    ['createbigcannons:machine_gun_round', 24],
    ['createbigcannons:powder_charge', 6],
    ['superbwarfare:handgun_ammo_box', 1],
    ['superbwarfare:rifle_ammo_box', 1],
    ['superbwarfare:shotgun_ammo_box', 1],
    ['superbwarfare:sniper_ammo_box', 1],
    ['superbwarfare:heavy_ammo', 16],
    ['superbwarfare:grenade_40mm', 4],
    ['superbwarfare:hand_grenade', 1],
    ['superbwarfare:m18_smoke_grenade', 2],
    ['minecraft:ender_pearl', 2],
    ['minecraft:blaze_rod', 2],
    ['minecraft:netherite_scrap', 1],
    ['spore:gas_mask', 1],
    // S炮塔定居点基础补给：仅低阶材料，避免被动空投替代主动塔防玩法。
    ['silence_s_defense_tower:precision_components_1', 2],
    ['silence_s_defense_tower:reinforcement_materials_1', 2],
    ['silence_s_defense_tower:pile_of_materials_1', 2],
    ['silence_s_defense_tower:nether_wart_sauce', 3],
    ['silence_s_defense_tower:welding_torch', 1],

    // --- Vinery 苗木与种子：定居点农业重建补给（每次 1~2 个）---
    // 用途：让玩家在定居点自建葡萄园/果园，从而自行产酒（酒是类别 9 回收物）。
    // 注册名已核对：树苗是 dark_cherry_sapling / apple_tree_sapling
    // （中文 lang 里的 "cherry_sapling" 是错误显示名，英文 lang 与 saplings 标签
    //   均证实真实 id 为 dark_cherry_sapling）。
    // 8 种葡萄种子均可由对应葡萄合成，因此不存在"空投独占、无法扩产"的问题。
    // 产地种子（taiga / jungle）在 HOME_MID_MATERIAL_TABLE 补齐。
    ['vinery:apple_tree_sapling', 2],
    ['vinery:dark_cherry_sapling', 2],
    ['vinery:red_grape_seeds', 2],
    ['vinery:white_grape_seeds', 2],
    ['vinery:savanna_grape_seeds_red', 1],
    ['vinery:savanna_grape_seeds_white', 1]

    // 托盘/包装流体不进入本表：由统一稀有度池按概率追加（见 00_udsd_pallet_reward_pool.js）。
];

const HOME_MID_MATERIAL_TABLE = [
    // Expert开始出现：繁琐工业中间件、低容量存储原件、载具结构件/履带/基础核心
    ['create:electron_tube', 6],
    ['create:precision_mechanism', 3],
    ['create:polished_rose_quartz', 6],
    ['immersiveengineering:component_iron', 6],
    ['immersiveengineering:component_electronic', 6],
    ['mekanism:basic_control_circuit', 4],
    ['mekanism:advanced_control_circuit', 2],
    ['mekanism:alloy_infused', 6],
    ['refinedstorage:4k_storage_part', 1],
    ['ae2:cell_component_4k', 1],
    ['appflux:core_4k', 1],
    ['immersiveengineering:plate_duroplast', 24],
    ['create:sturdy_sheet', 16],
    ['create_tank_defenses:ceramic_plate', 16],
    ['create_tank_defenses:thermal_conductive_plate', 12],
    ['superbwarfare:cemented_carbide_ingot', 12],
    ['superbwarfare:track', 2],
    ['superbwarfare:wheel', 6],
    ['superbwarfare:motor', 2],
    ['superbwarfare:large_motor', 1],
    ['superbwarfare:propeller', 2],
    ['superbwarfare:large_propeller', 1],
    ['superbwarfare:small_battery_pack', 1],
    ['superbwarfare:medium_battery_pack', 1],
    ['superbwarfare:cannon_core', 1],
    ['superbwarfare:light_armament_module', 1],
    ['superbwarfare:medium_armament_module', 1],
    ['kubejs:fire_control_core', 1],
    ['kubejs:stabilizer_core', 1],
    ['kubejs:ai_targeting_core', 1],
    // S炮塔 Expert 定居点工业补给。
    ['silence_s_defense_tower:precision_components_1', 4],
    ['silence_s_defense_tower:precision_components_2', 2],
    ['silence_s_defense_tower:reinforcement_materials_1', 4],
    ['silence_s_defense_tower:reinforcement_materials_2', 2],
    ['silence_s_defense_tower:advanced_part', 4],
    ['silence_s_defense_tower:aluminum_part', 4],
    ['silence_s_defense_tower:sturdy_part_1', 3],
    ['silence_s_defense_tower:welding_torch', 2],
    ['silence_s_defense_tower:soul', 2],

    // --- Vinery 针叶/丛林葡萄种子（Expert 池）---
    // 基础两款树苗+红/白种子已在 SUPPLY_LOOT_TABLE（Base）；这里补齐产地品种，
    // 使 Expert 以上也能拿到建立产地葡萄园所需的种子。每次 1~2 个。
    ['vinery:taiga_grape_seeds_red', 2],
    ['vinery:taiga_grape_seeds_white', 2],
    ['vinery:jungle_grape_seeds_red', 2],
    ['vinery:jungle_grape_seeds_white', 2]

];

const HOME_HIGH_MATERIAL_TABLE = [
    // Master附加：高级工业中间件、载具高级核心与重型部件
    // 高价值战略物资：仅进入 Master 高级池，单次均为 1 个
    ['superbwarfare:superb_material_pack', 1],
    ['superbwarfare:superb_blueprint_data_chip', 1],
    ['kubejs:antibacterial_antidepressant_sweet_feast', 1],
    ['kubejs:industrial_antibacterial_sweet_meal', 1],
    ['immersiveengineering:heavy_engineering', 2],
    ['immersiveengineering:rs_engineering', 2],
    ['mekanism:elite_control_circuit', 2],
    ['mekanism:alloy_reinforced', 4],
    ['refinedstorage:16k_storage_part', 1],
    ['ae2:cell_component_16k', 1],
    ['create_tank_defenses:quartz_plate', 12],
    ['create_tank_defenses:thermal_conductive_plate', 24],
    ['superbwarfare:cemented_carbide_ingot', 20],
    ['superbwarfare:track', 4],
    ['superbwarfare:large_motor', 2],
    ['superbwarfare:large_battery_pack', 1],
    ['superbwarfare:cannon_core', 2],
    ['superbwarfare:laser_unit', 2],
    ['superbwarfare:heavy_armament_module', 1],
    ['kubejs:fire_control_core', 2],
    ['kubejs:stabilizer_core', 2],
    ['kubejs:radar_core', 1],
    ['kubejs:avionics_core', 1],
    ['kubejs:ai_targeting_core', 1],
    ['kubejs:power_management_core', 1],
    // S炮塔 Master 定居点高级材料；仍不投放工业券/盲盒。
    ['silence_s_defense_tower:precision_components_2', 4],
    ['silence_s_defense_tower:reinforcement_materials_2', 3],
    ['silence_s_defense_tower:emergency_maintenance_2', 2],
    ['silence_s_defense_tower:welding_torch_2', 1],
    ['silence_s_defense_tower:electric_arc_1', 2],
    ['silence_s_defense_tower:welding_torch_2', 1],
    ['silence_s_defense_tower:soul', 4],

    // homecheck 属于挂机被动补给：高级流体不应由被动空投产出，
    // 因此包装流体只保留基础池中的 10 种，不额外进 Master 高级池。

];

// 空投守卫配置
const HOME_BUILDING_BONUS_TABLE = [
    // 建材 Bonus 不占用主奖励抽取次数；仅在木桶仍有空槽时追加。
    ['minecraft:cobblestone', 64], ['minecraft:stone_bricks', 64],
    ['minecraft:smooth_stone', 64], ['minecraft:bricks', 48],
    ['minecraft:glass', 32], ['minecraft:iron_bars', 32],
    ['minecraft:oak_planks', 64], ['minecraft:spruce_planks', 64],
    ['minecraft:oak_log', 32], ['minecraft:spruce_log', 32],
    ['minecraft:sand', 64], ['minecraft:gravel', 64],
    ['minecraft:terracotta', 48], ['minecraft:white_concrete', 48],
    ['minecraft:gray_concrete', 48], ['minecraft:light_gray_concrete', 48],
    ['minecraft:deepslate_bricks', 48]
];

const SUPPLY_GUARDS = [
    { mob: 'spore:inf_vindicator', count: 1 },  // 1个 感染卫道士
    { mob: 'spore:inf_pillager', count: 2 },    // 2个 感染掠夺者
    { mob: 'spore:inf_witch', count: 1 }        // 1个 感染女巫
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

function udsdSettlementDefenseTime(player) {
    let value = Number(player && player.persistentData ? player.persistentData.udsdSettlementDefenseTime : 0);
    if (!isFinite(value) || value < 0) value = 0;
    return Math.floor(value);
}

function udsdSetSettlementDefenseTime(player, value) {
    let next = Number(value);
    if (!isFinite(next) || next < 0) next = 0;
    next = Math.floor(next);
    player.persistentData.udsdSettlementDefenseTime = next;
    return next;
}

function udsdIncrementSettlementDefenseTime(player) {
    return udsdSetSettlementDefenseTime(player, udsdSettlementDefenseTime(player) + 1);
}

// 内部：处理扫描结束的结算逻辑
function finalizeSettlement(player, foundUniqueBlocks, pX, pY, pZ, scanSource) {
    let isNatural = scanSource === 'natural';
    let score = foundUniqueBlocks.size;
    let oldScore = player.persistentData.lastSettlementScore || 0;
    let oldX = player.persistentData.settlementX || 0;
    let oldZ = player.persistentData.settlementZ || 0;
    let hasOldSettlement = player.persistentData.getBoolean('hasSettlement');
    let deltaX = Math.abs(pX - oldX);
    let deltaZ = Math.abs(pZ - oldZ);
    // 三项必须同时满足才视为同一防线；其中和距离条件在双轴均小于32时自然成立，保留以表达原规则。
    let isSameSettlement = hasOldSettlement &&
        (deltaX + deltaZ < 96 && deltaX < 32 && deltaZ < 32);
    
    let distSq = (pX - oldX) * (pX - oldX) + (pZ - oldZ) * (pZ - oldZ);
    let scoreChanged = Math.abs(score - oldScore) > 2;
    let posChanged = distSq > 256; 
    let shouldNotify = scoreChanged || posChanged;

    // 【核心修复】安全读取并清除 NBT 布尔值
    let isManual = player.persistentData.getBoolean('manualScan');
    player.persistentData.putBoolean('manualScan', false);

    if (score >= SETTLEMENT_CONFIG.threshold) {
        if (isSameSettlement) {
            // 扫描点仍属于上次登记的定居点：更新设施分，但不改写原坐标。
            player.persistentData.hasSettlement = true;
            player.persistentData.lastSettlementScore = score;
            if (isNatural) {
                let defenseTime = udsdIncrementSettlementDefenseTime(player);
                player.giveExperiencePoints(100);
                player.tell(Text.green('定居点未变更，防线位置已二次确认，做的好'));
                player.tell(Text.gray(`定居点累计防守时间：${defenseTime} 次自然扫描；额外获得 100 经验值。`));
            } else {
                player.tell(Text.yellow('扫描到的设施靠近上次登记的定居点，本次扫描保留原定居点坐标。'));
            }
            return;
        }

        player.persistentData.settlementX = pX;
        player.persistentData.settlementY = pY;
        player.persistentData.settlementZ = pZ;
        player.persistentData.settlementDim = 'minecraft:overworld';
        player.persistentData.hasSettlement = true; 
        player.persistentData.lastSettlementScore = score;
        player.persistentData.lastMissionSuccess = false;
        udsdSetSettlementDefenseTime(player, 0);

        if (shouldNotify || isManual) { 
            player.tell(Text.green(`✔ 定居点坐标已更新: [${pX}, ${pY}, ${pZ}]`));
            
            let displayList = Text.of("");
            let blockArray = Array.from(foundUniqueBlocks);
            blockArray.slice(0, 8).forEach((id, i) => {
                // 【核心修复】使用 getName() 防止无物品方块导致崩溃
                // 【修復】安全獲取物品名稱，若無對應物品則直接顯示 ID
                let itemObj = Item.of(id);
                let displayName = itemObj.isEmpty() ? Text.of(id) : itemObj.getDisplayName();
                displayList.append(displayName);
                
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
        if (isNatural) udsdIncrementSettlementDefenseTime(player);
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
                    let itemObj = Item.of(id);
                    let displayName = itemObj.isEmpty() ? Text.of(id) : itemObj.getDisplayName();
                    displayList.append(displayName);
                    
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
function startAsyncSettlementScan(server, player, pX, pY, pZ, minX, maxX, minZ, maxZ, yLevels, currentLayerIndex, foundUniqueBlocks, scanSource) {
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
                        finalizeSettlement(player, foundUniqueBlocks, pX, pY, pZ, scanSource);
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
            startAsyncSettlementScan(server, player, pX, pY, pZ, minX, maxX, minZ, maxZ, yLevels, maxIndex, foundUniqueBlocks, scanSource);
        });
    } else {
        // 全面扫描完毕，仍未达到阈值
        finalizeSettlement(player, foundUniqueBlocks, pX, pY, pZ, scanSource);
    }
}

function isSettlementScanHeightLegal(player, notifyPlayer) {
    let y = Number(player.getY());
    let legal = isFinite(y) && y >= 0 && y <= 200;
    if (!legal && notifyPlayer) {
        player.tell(Text.red('您目前所处的高度不合法，联合基地卫星无法定位你的位置！'));
    }
    return legal;
}

// 外部：启动定居点扫描入口
function updateSettlementLocation(server, player, scanSource) {
    scanSource = scanSource || 'manual';
    let level = player.getLevel();
    if (level.getDimension().toString() !== 'minecraft:overworld') {
        if (scanSource === 'natural') udsdIncrementSettlementDefenseTime(player);
        return false;
    }

    if (!isSettlementScanHeightLegal(player, true)) {
        player.persistentData.putBoolean('manualScan', false);
        if (scanSource === 'natural') udsdIncrementSettlementDefenseTime(player);
        return false;
    }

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
    startAsyncSettlementScan(server, player, pX, pY, pZ, minX, maxX, minZ, maxZ, yLevels, 0, foundUniqueBlocks, scanSource);
    return true;
}

// ==========================================
//      便携式空投信标：配方、坐标与公共解析
// ==========================================

// 工作台配方：中央红石火把，周围八个钢粉。
// 使用 forge 标签兼容整合包内不同来源的钢粉。
ServerEvents.recipes(event => {
    event.shaped(
        Item.of('kubejs:portable_airdrop_beacon'),
        [
            'SSS',
            'SRS',
            'SSS'
        ],
        {
            S: '#forge:dusts/steel',
            R: 'minecraft:redstone_torch'
        }
    ).id('kubejs:portable_airdrop_beacon');
});

function isOverworldLevel(level) {
    try {
        return level && level.getDimension().toString() === 'minecraft:overworld';
    } catch (e) {
        return false;
    }
}

// 返回安全空投使用的中心坐标。
// 有专用空投坐标时优先使用；没有时回退到定居点中心。
// 若专用空投坐标所在区块未加载，则按要求直接取消本次空投。
function resolvePortableAirdropCenter(player, level, fallbackX, fallbackZ, notifyOnUnloaded) {
    if (!player || !player.persistentData || !isOverworldLevel(level)) return null;

    let pData = player.persistentData;
    let hasAirdropCoordinate = pData.getBoolean('hasAirdropCoordinate');

    if (!hasAirdropCoordinate) {
        return {
            x: Math.floor(Number(fallbackX)),
            z: Math.floor(Number(fallbackZ)),
            usesPortableBeacon: false
        };
    }

    let airdropX = Math.floor(Number(pData.airdropX));
    let airdropY = Math.floor(Number(pData.airdropY));
    let airdropZ = Math.floor(Number(pData.airdropZ));

    // 数据异常时安全回退，不破坏原有定居点空投逻辑。
    if (isNaN(airdropX) || isNaN(airdropY) || isNaN(airdropZ)) {
        console.error(`[Settlement] ${player.username} 的专用空投坐标数据异常，已回退至定居点中心。`);
        return {
            x: Math.floor(Number(fallbackX)),
            z: Math.floor(Number(fallbackZ)),
            usesPortableBeacon: false
        };
    }

    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    if (!level.isLoaded(new BlockPos(airdropX, airdropY, airdropZ))) {
        if (notifyOnUnloaded) {
            player.tell(Text.red('空投区域未加载，空投取消'));
        }
        return null;
    }

    return {
        x: airdropX,
        z: airdropZ,
        usesPortableBeacon: true
    };
}

// 提供给 news.js 调用，避免复制两套坐标判断逻辑。
global.resolvePortableAirdropCenter = resolvePortableAirdropCenter;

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
    // 所有空投只允许在主世界实际生成。
    if (!isOverworldLevel(level)) return;

    // 【惩罚机制】拒绝访问的逻辑保持不变
    if (!player.persistentData.getBoolean('lastMissionSuccess')) {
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
        // 大师：单个27格主物资箱，不再叠第二箱，也不追加建材Bonus。
        barrelConfigs.push(27);
        player.tell(Text.gold("★ [大师级待遇] 指挥部为您投放了满载的特级战备补给箱。"));
    } else if (diff === 'expert') {
        // 专家：3~12格主物资，另追加4~12格建材。
        let count = 3 + Math.floor(Math.random() * 10);
        barrelConfigs.push(count);
        player.tell(Text.red(`✔ [专家级待遇] 本次战备补给包含 ${count} 格主物资，并附带 4~12 格基地建材。`));
        player.tell(Text.red("您仍可以通过提高区域难度提高物资配额。"));
    } else {
        // 普通：1~8格主物资，另追加2~6格建材。
        let count = 1 + Math.floor(Math.random() * 8);
        player.tell(Text.red(`本次普通补给包含 ${count} 格主物资，并附带 2~6 格基地建材；您可以通过提高区域难度提高配额！`));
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
        
        for (let i = 0; i < stackCount && nbtItems.length < 27; i++) {
            let selectedHomePool = SUPPLY_LOOT_TABLE;
            let poolRoll = Math.random();

            if (diff === 'master') {
                // Master：35%基础补给 / 40%中期繁琐材料 / 25%高级载具与工业材料。
                if (poolRoll >= 0.75) selectedHomePool = HOME_HIGH_MATERIAL_TABLE;
                else if (poolRoll >= 0.35) selectedHomePool = HOME_MID_MATERIAL_TABLE;
            } else if (diff === 'expert') {
                // Expert：55%基础补给 / 45%中期材料。
                // 主奖励数量下降后，提高中期材料比例，保持升级难度带来的奖励价值。
                if (poolRoll >= 0.55) selectedHomePool = HOME_MID_MATERIAL_TABLE;
            }

            let randomEntry = selectedHomePool[Math.floor(Math.random() * selectedHomePool.length)];
            let itemId = randomEntry[0];
            let maxCount = typeof randomEntry[1] === 'number' ? randomEntry[1] : 4; 
            let count = 1 + Math.floor(Math.random() * maxCount);

            nbtItems.push({ id: itemId, Count: count, Slot: nbtItems.length });
        }

        // 安全和带守卫空投沿用同一配额。大师只发 27 格主奖励。
        if (diff !== 'master' && nbtItems.length < 27 && Math.random() < 0.015) {
            let palletReward = diff === 'expert'
                ? global.udsdRollRecyclableReward(['common'], 1, 1)
                : global.udsdRollNormalSingleReward();
            if (palletReward) {
                nbtItems.push({ id: palletReward.id, Count: palletReward.Count, Slot: nbtItems.length });
            }
        }

        // 【建材 Bonus】Normal追加2~6组；Expert追加4~12组；Master不追加：
        // 不占主奖励的 stackCount；只使用仍为空的槽位，因此不会产生“爆箱”或覆盖已有奖励。
        let buildingBonusCount = 0;
        if (diff === 'expert') {
            buildingBonusCount = 4 + Math.floor(Math.random() * 9);   // 4~12
        } else if (diff !== 'master') {
            buildingBonusCount = 2 + Math.floor(Math.random() * 5);   // 2~6
        }

        for (let bonus = 0; bonus < buildingBonusCount; bonus++) {
            if (nbtItems.length >= 27) break;
            let entry = HOME_BUILDING_BONUS_TABLE[Math.floor(Math.random() * HOME_BUILDING_BONUS_TABLE.length)];
            let maxCount = typeof entry[1] === 'number' ? entry[1] : 32;
            let count = 1 + Math.floor(Math.random() * maxCount);
            nbtItems.push({ id: entry[0], Count: count, Slot: nbtItems.length });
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
    let actionDesc = '10分钟定居点特殊事件扫描';
    let eventName = '定居点随机特殊事件';

    if (!isOverworldLevel(level)) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'NOT_TRIGGERED', '目标世界不是主世界');
        return;
    }
    if (typeof x !== 'number' || typeof z !== 'number' || isNaN(x) || isNaN(z)) {
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'NOT_TRIGGERED', `定居点坐标非法：x=${x}, z=${z}`);
        return;
    }

    let roll = Math.random(); 
    let diff = player.persistentData.difficultyLevel || 'normal';

    if (roll < 0.35) { // 35% 概率无事发生
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, eventName, 'NOT_TRIGGERED', `随机结果为无事发生：roll=${roll.toFixed(4)} < 0.35`);
        return; 
    }

    let pos = null;
    if (roll < 0.65) { // 30% 概率：带守卫的空投
        pos = findSurfacePosition(level, x, z, 64, 80);
        if (pos) {
            player.tell(Text.red(`⚠ [基地信号] 额外补给舱投放异常，可能的落地坐标为 (${pos.x}, ${pos.y}, ${pos.z})。`));
            spawnSupplyBox(level, pos, player); 
            spawnGuards(level, pos.x, pos.y, pos.z, diff);
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '带守卫空投', 'TRIGGERED', `随机命中：0.35<=roll=${roll.toFixed(4)}<0.65；补给与守卫已投放`, `spawn=(${pos.x},${pos.y},${pos.z}); difficulty=${diff}`);
        } else {
            notifyTerrainFail(player);
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '带守卫空投', 'NOT_TRIGGERED', `随机命中但64~80格未找到合法地表：roll=${roll.toFixed(4)}`);
        }
        
    } else if (roll < 0.95) { // 30% 概率：安全的空投
        let airdropCenter = resolvePortableAirdropCenter(player, level, x, z, true);
        if (!airdropCenter) {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '安全空投', 'NOT_TRIGGERED', `随机命中但空投中心解析失败/专用空投区块未加载：roll=${roll.toFixed(4)}`);
            return;
        }

        pos = findSurfacePosition(level, airdropCenter.x, airdropCenter.z, 0, 1);
        if (pos) {
            player.tell(Text.aqua(`✔ [基地信号] 额外补给舱安全着陆于空投区域 (${pos.x}, ${pos.y}, ${pos.z})`));
            spawnSupplyBox(level, pos, player); 
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '安全空投', 'TRIGGERED', `随机命中：0.65<=roll=${roll.toFixed(4)}<0.95；补给已投放`, `spawn=(${pos.x},${pos.y},${pos.z}); portableBeacon=${airdropCenter.usesPortableBeacon}`);
        } else {
            notifyTerrainFail(player);
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '安全空投', 'NOT_TRIGGERED', `随机命中但空投中心3x3附近未找到合法地表：roll=${roll.toFixed(4)}`);
        }
        
    } else { // 仅剩 5% 概率：高空肉囊袭击
        let normalizedDiff = String(diff || 'normal').toLowerCase();
        let highMoundCdKey = "cd_normal_high_altitude_mound_raid";
        let nowTick = level.server.tickCount;

        if (normalizedDiff === 'normal') {
            let moundNext = Number(player.persistentData[highMoundCdKey] || 0);
            if (nowTick < moundNext) {
                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '高空肉囊袭击', 'NOT_TRIGGERED', `5%分支已命中，但Normal独立冷却中，剩余 ${moundNext - nowTick} tick`, `roll=${roll.toFixed(4)}`);
                return;
            }
            let randomCooldown = Math.floor(Math.random() * 4801) + 9600;
            player.persistentData[highMoundCdKey] = nowTick + randomCooldown;

            let interceptRoll = Math.random();
            if (interceptRoll < 0.50) {
                player.tell(Text.aqua(`联合基地部队已帮助${player.username}的定居点拦截了一次【高空肉囊袭击】。注意，此为普通难度额外增援，提高难度后会失效，请留意基地防守。`));
                player.tell(Text.gold(`联合基地通讯：【高空肉囊袭击】事件是因为真菌心智在本轮定居点袭击中锁定了您的坐标并尝试从高空投放肉囊；请注意基地非战时的防御。`));
                console.info(`[Settlement][NormalIntercept] 高空肉囊袭击已拦截: 玩家=${player.username}, cooldown=${randomCooldown}t`);
                if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '高空肉囊袭击', 'INTERCEPTED', `5%事件分支命中；Normal 50%拦截命中，roll=${interceptRoll.toFixed(4)}<0.50；已进入 ${randomCooldown} tick 冷却`);
                return;
            }
        }

        let isHiveTumor = false;
        if (diff === 'master' && Math.random() < 0.80) isHiveTumor = true;
        else if (diff === 'expert' && Math.random() < 0.20) isHiveTumor = true;

        let mPos = findSurfacePosition(level, x, z, 90, 112);
        if (mPos) {
            let mobName = isHiveTumor ? "蜂巢肿瘤 (伴随精英护卫)" : "高空孢子";
            player.tell(Text.yellow(`⚠ [基地警报] 区域防线失守！侦测到真菌心智针对定居点 (${x}, ${z}) 的${mobName}投放！`));

            let entityToSpawn = isHiveTumor ? 'spore:hivetumor' : 'spore:mound';
            let mound = level.createEntity(entityToSpawn);
            let primarySpawned = false;
            if (mound) { 
                mound.setPosition(mPos.x, mPos.y, mPos.z); 
                mound.spawn();
                primarySpawned = true; 
            }

            // 肉囊落地时在附近追加 4~6 个零号病人（当前注册名为 plagued）。
            if (primarySpawned && !isHiveTumor) {
                let plaguedCount = 4 + Math.floor(Math.random() * 3);
                for (let i = 0; i < plaguedCount; i++) {
                    let plagued = level.createEntity('spore:plagued');
                    if (plagued) {
                        let dx = (Math.random() - 0.5) * 12;
                        let dz = (Math.random() - 0.5) * 12;
                        plagued.setPosition(mPos.x + dx, mPos.y, mPos.z + dz);
                        plagued.spawn();
                    }
                }
            }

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
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '高空肉囊袭击', primarySpawned ? 'TRIGGERED' : 'NOT_TRIGGERED', primarySpawned ? `5%事件分支命中并生成${isHiveTumor ? 'Hivetumor+护卫' : 'Mound'}` : `找到落点但主实体 ${entityToSpawn} 创建失败`, `spawn=(${mPos.x},${mPos.y},${mPos.z}); difficulty=${diff}`);
        } else {
            notifyTerrainFail(player);
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, actionDesc, '高空肉囊袭击', 'NOT_TRIGGERED', '5%事件分支命中，但90~112格未找到合法地表');
        }
    }
}

function spawnGuards(level, x, y, z, diff) {
    let mobsToSpawn = [];

    // 1. 基础难度守卫 (所有难度通用)
    SUPPLY_GUARDS.forEach(entry => {
        for (let i = 0; i < entry.count; i++) {
            mobsToSpawn.push(entry.mob);
        }
    });

    // 2. 专家 (Expert / 难度2) 及以上难度追加特战小队
    if (diff === 'expert' || diff === 'master') {
        mobsToSpawn.push('spore:grober'); // 掘地者 x1
        for (let i = 0; i < 4; i++) mobsToSpawn.push('spore:gargoyle'); // 石像鬼 x4
        for (let i = 0; i < 2; i++) mobsToSpawn.push('spore:nuclea'); // 核生者 x2
        for (let i = 0; i < 2; i++) mobsToSpawn.push('spore:inebriater'); // 醉汉 x2
    }

    // 3. 大师 (Master / 难度3) 专属首领盲盒
    if (diff === 'master') {
        // 在 stahl (装甲巨兽), gazenbreacher (毒气突破者), sieger (攻城者) 中随机抽取一个
        let bossList = ['spore:stahl', 'spore:gazenbreacher', 'spore:sieger'];
        let selectedBoss = bossList[Math.floor(Math.random() * bossList.length)];
        mobsToSpawn.push(selectedBoss);
    }

    // 统一生成与散布
    mobsToSpawn.forEach(mobType => {
        let mob = level.createEntity(mobType);
        if (mob) {
            // 将散布范围稍微扩大到 8 格，防止这么多大型怪物挤在一起互相卡住
            let dx = (Math.random() - 0.5) * 8;
            let dz = (Math.random() - 0.5) * 8;
            mob.setPosition(x + dx, y, z + dz);
            mob.spawn();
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
            player.tell(Text.darkPurple("联合基地信号丢失，相关通讯会在您返回防线区时自动恢复。").italic());
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟定居点特殊事件扫描", "定居点随机特殊事件", "NOT_TRIGGERED", '玩家不在主世界');
            return; 
        }
        let pData = player.persistentData;
        
        // 1. 无定居点惩罚
        if (!pData.hasSettlement) {
            player.potionEffects.add('minecraft:hunger', 1200, 3);
            player.tell(Text.red("你饥寒交迫，居无定所。请尽快建立定居点。"));
            player.playSound('minecraft:entity.villager.no');
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟定居点特殊事件扫描", "定居点随机特殊事件", "NOT_TRIGGERED", '玩家没有有效定居点，转为无定居点惩罚');
            return; // 终止后续空投
        }
        
        let targetX = Math.floor(pData.settlementX);
        let targetY = Math.floor(pData.settlementY);
        let targetZ = Math.floor(pData.settlementZ);
        
        let targetDim = pData.settlementDim || 'minecraft:overworld';
        let baseLevel = server.getLevel(targetDim);
        if (!baseLevel) {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟定居点特殊事件扫描", "定居点随机特殊事件", "NOT_TRIGGERED", `无法获取定居点维度 ${targetDim}`);
            return;
        }

        let checkPos = new BlockPos(targetX, targetY, targetZ);

        // 2. 定居点高度违规惩罚 (拒绝发空投，强制上长时间Debuff)
        if (targetY > 130) {
            player.potionEffects.add('minecraft:mining_fatigue', 12000, 3);
            player.potionEffects.add('minecraft:hunger', 12000, 3);
            player.potionEffects.add('spore:madness', 12000, 3);
            player.tell(Text.red("⚠ 警告：当前定居点位于高空缺氧层！"));
            player.tell(Text.yellow("请尽快使用定居点扫描器更新定居点位置。"));
            
            // 【新逻辑】仅在定居点所在区块被加载时，才在定居点上方生成惩罚怪物
            if (baseLevel.isLoaded(checkPos)) {
                let diff = player.persistentData.difficultyLevel || 'normal';
                let spawnCounts = { gargoyle: 2, busser: 0 }; // 难度1 (normal)
                if (diff === 'expert') { // 难度2
                    spawnCounts = { gargoyle: 3, busser: 3 };
                } else if (diff === 'master') { // 难度3
                    spawnCounts = { gargoyle: 6, busser: 4 };
                }

                let spawned = false;
                // 确保怪物生成在定居点上方 20 格，且不会超过当前世界的高度上限被吞没
                let spawnY = Math.min(baseLevel.getMaxBuildHeight() - 5, targetY + 20);

                // [修复] 展开循环结构，不使用局部函数声明，彻底避免引擎作用域提升导致的 redeclaration 报错
                let mobsToSpawn = [];
                for (let i = 0; i < spawnCounts.gargoyle; i++) mobsToSpawn.push('spore:gargoyle');
                for (let i = 0; i < spawnCounts.busser; i++) mobsToSpawn.push('spore:busser');

                mobsToSpawn.forEach(mobId => {
                    let mob = baseLevel.createEntity(mobId);
                    if (mob) {
                        // 在定居点上空 X/Z 轴 ±12 格范围内随机散布
                        let dx = (Math.random() - 0.5) * 24; 
                        let dz = (Math.random() - 0.5) * 24;
                        mob.setPosition(targetX + dx, spawnY, targetZ + dz);
                        mob.spawn();
                        // 赋予30秒(600 tick)的发光效果，方便玩家察觉并在空中找到它们
                        mob.potionEffects.add('minecraft:glowing', 600, 0); 
                        spawned = true;
                    }
                });

                if (spawned && global.udsdSpawnGroberProjectiles) {
                    global.udsdSpawnGroberProjectiles(
                        baseLevel, targetX, spawnY, targetZ, 12, 'high_settlement_penalty'
                    );
                }

                if (spawned) {
                    player.tell(Text.darkRed("☠ 警报：高空异常引发了变异生物的注意！它们正在你的【高空定居点】盘旋！"));
                    player.playSound('minecraft:entity.ender_dragon.growl', 1.0, 1.0); 
                } else {
                    console.error("[Settlement] 高空惩罚实体生成失败，可能是环境高度或实体参数异常。");
                }
            }
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟定居点特殊事件扫描", "高空定居点惩罚", "TRIGGERED", `登记定居点Y=${targetY}>130，随机空投事件被高空违规惩罚替代`, `chunkLoaded=${baseLevel.isLoaded(checkPos)}`);
            return; 

        } else if (targetY < 0) {
            // 药水效果：虚弱2(1), 饥饿4(3), 疯狂4(3)
            player.potionEffects.add('minecraft:weakness', 12000, 1);
            player.potionEffects.add('minecraft:hunger', 12000, 3);
            player.potionEffects.add('spore:madness', 12000, 3);
            player.tell(Text.darkGreen("⚠ 警告：当前定居点位于地底重度污染区！"));
            player.tell(Text.yellow("请尽快使用定居点扫描器更新定居点位置。"));
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟定居点特殊事件扫描", "地下定居点惩罚", "TRIGGERED", `登记定居点Y=${targetY}<0，随机空投事件被地下污染惩罚替代`);
            return;
        }

        // 3. 定居点合规，执行随机事件(空投/袭击)
        if (baseLevel.isLoaded(checkPos)) {
            executeEvent(baseLevel, targetX, targetZ, player);
        } else {
            if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟定居点特殊事件扫描", "定居点随机特殊事件", "NOT_TRIGGERED", '登记定居点所在区块未加载');
        }
    } catch (e) {
        console.error(`[Settlement] triggerBaseEvent 执行异常: ${e}`);
        if (global.udsdSpecialEventAudit) global.udsdSpecialEventAudit(player, "10分钟定居点特殊事件扫描", "定居点随机特殊事件", "NOT_TRIGGERED", `执行异常: ${e}`);
    }
}

// ==========================================
//       物品交互：便携式空投信标坐标绑定
// ==========================================
ItemEvents.rightClicked('kubejs:portable_airdrop_beacon', event => {
    let player = event.player;
    let level = player.getLevel();

    // 坐标绑定只允许在主世界进行。
    if (!isOverworldLevel(level)) {
        player.tell(Text.red('绑定失败：便携式空投信标只能在主世界使用。'));
        player.playSound('minecraft:entity.villager.no');
        return;
    }

    let pData = player.persistentData;

    // 必须先通过原有系统登记定居点，避免玩家绕过定居点机制。
    if (!pData.getBoolean('hasSettlement')) {
        player.tell(Text.red('绑定失败：你必须先登记一个有效定居点，才能设置空投坐标。'));
        player.playSound('minecraft:entity.villager.no');
        return;
    }

    let x = Math.floor(Number(player.getX()));
    let y = Math.floor(Number(player.getY()));
    let z = Math.floor(Number(player.getZ()));

    if (isNaN(x) || isNaN(y) || isNaN(z)) {
        player.tell(Text.red('绑定失败：无法读取当前坐标。'));
        return;
    }

    pData.airdropX = x;
    pData.airdropY = y;
    pData.airdropZ = z;
    pData.airdropDim = 'minecraft:overworld';
    pData.putBoolean('hasAirdropCoordinate', true);

    player.addItemCooldown(event.item, 20);
    player.tell(Text.gold(`★ 空投坐标已锁定为 [X:${x}, Y:${y}, Z:${z}]。`));
    player.tell(Text.gray('新闻空投与十分钟安全空投将优先投放至该坐标周围 3x3 范围。'));
    player.playSound('minecraft:block.beacon.activate');
});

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

    // 非法高度仍会触发物品代价与冷却，但不会启动扫描或改写定居点数据。
    if (!isSettlementScanHeightLegal(player, true)) {
        if (!player.isCreative()) {
            event.item.count--;
        }
        return;
    }

    player.tell(Text.yellow("启动强制局部环境扫描..."));
    
    player.persistentData.lastSettlementScore = 0; 
    // 【核心修复】强制以标准 NBT Boolean 格式写入
    player.persistentData.putBoolean('manualScan', true); 
    updateSettlementLocation(event.server, player, 'manual');

    if (!player.isCreative()) {
        event.item.count--;
    }
});

// ==========================================
//               核心定时器
// ==========================================
ServerEvents.tick(event => {
    try {
    let server = event.server;
    let tick = server.tickCount;
    // 30 分钟扫描相位平移到 +2400 tick；所有预警仍相对实际扫描点保持 60 秒/5 秒。
    let scanCycle = ((tick - 2400) % SETTLEMENT_CONFIG.scanInterval + SETTLEMENT_CONFIG.scanInterval) % SETTLEMENT_CONFIG.scanInterval;

    // 1. 扫描倒计时：提前 60 秒 (1200 ticks)
    if (scanCycle === (SETTLEMENT_CONFIG.scanInterval - 1200)) {
        server.tell(Text.yellow("⚠ [联合基地] 卫星抵达预计位置，六十秒后开始定居点扫描。"));
    }

    // 2. 扫描倒计时：提前 5 秒 (100 ticks) + 全服发光防暴毙
    if (scanCycle === (SETTLEMENT_CONFIG.scanInterval - 100)) {
        server.tell(Text.red("⚠ [联合基地] 即将开始定居点扫描！"));
        
        server.players.forEach(player => {
            if (player.isAlive() && player.getLevel().getDimension().toString() === 'minecraft:overworld') {
                player.potionEffects.add('minecraft:resistance', 200, 5, false, false);
                player.potionEffects.add('minecraft:glowing', 200, 0, false, false);
            }
        });
    }

    // 3. 真正执行 30 分钟一次的扫描 (0)
    if (scanCycle === 0) {
        let cycle = Math.floor((tick - 2400) / SETTLEMENT_CONFIG.scanInterval);
        server.players.forEach(player => {
            if (player.isAlive()) {
                let playerName = String(player.username);
                let taskKey = `settlement-scan:${cycle}:${playerName}`;
                let runScan = () => {
                    let livePlayer = server.getPlayer(playerName);
                    if (!livePlayer || !livePlayer.isAlive()) return;
                    updateSettlementLocation(server, livePlayer, 'natural');
                    checkDimensionSanity(livePlayer);
                };
                if (global.udsdEnqueueHeavyTask) global.udsdEnqueueHeavyTask(server, taskKey, runScan);
                else runScan();
            }
        });
    }

    // 10分钟空投判定平移到 +200 tick，并逐玩家进入统一重任务队列。
    if (global.udsdIsPeriodicPhaseDue(tick, SETTLEMENT_CONFIG.eventInterval, 200)) {
        let cycle = Math.floor((tick - 200) / SETTLEMENT_CONFIG.eventInterval);
        server.players.forEach(player => {
            if (!player.isAlive()) return;
            let playerName = String(player.username);
            let taskKey = `settlement-event:${cycle}:${playerName}`;
            let runEvent = () => {
                let livePlayer = server.getPlayer(playerName);
                if (livePlayer && livePlayer.isAlive()) triggerBaseEvent(server, livePlayer);
            };
            if (global.udsdEnqueueHeavyTask) global.udsdEnqueueHeavyTask(server, taskKey, runEvent);
            else runEvent();
        });
    }

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/homecheck.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

// ==========================================
//               管理员指令
// ==========================================
ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(
        Commands.literal('UDSD')
        .then(Commands.literal("settlement_debug")
        .requires(src => src.hasPermission(2))
        .then(Commands.literal("scan").executes(ctx => {
            try {
                let player = ctx.source.player;
                if (!player) {
                    ctx.source.sendFailure(Text.red('此指令需要由游戏内玩家执行。'));
                    return 0;
                }
                if (!isSettlementScanHeightLegal(player, true)) return 0;
                player.persistentData.lastSettlementScore = 0;
                player.persistentData.putBoolean('manualScan', true);
                updateSettlementLocation(ctx.source.server, player, 'manual');
                return 1;
            } catch (e) {
                console.error("Scan Command Error: " + e);
                return 0;
            }
        }))
        .then(Commands.literal("trigger").executes(ctx => {
            try {
                let player = ctx.source.player;
                if (!player) {
                    ctx.source.sendFailure(Text.red('此指令需要由游戏内玩家执行。'));
                    return 0;
                }
                triggerBaseEvent(player.server, player);
                return 1;
            } catch (e) {
                ctx.source.sendFailure(Text.of("指令执行失败: " + e));
                return 0;
            }
        }))
        )
    );
});

// 长期定居点防守数据独立管理；普通管理员修复流程不会触碰该字段。
ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    const EntityArgument = Java.loadClass('net.minecraft.commands.arguments.EntityArgument');
    const IntegerArgumentType = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType');

    function target(ctx) {
        return EntityArgument.getPlayer(ctx, 'player');
    }
    function report(source, player, prefix) {
        let value = udsdSettlementDefenseTime(player);
        let slots = Math.min(27, Math.floor(value / 3));
        source.sendSuccess(Text.aqua(`${prefix}${player.username}：定居点累计防守时间=${value}，长期防守奖励=${slots}/27格`), false);
        return 1;
    }

    event.register(
        Commands.literal('UDSD')
        .then(Commands.literal('settlement_defense')
            .requires(source => source.hasPermission(2))
            .then(Commands.literal('get')
                .then(Commands.argument('player', EntityArgument.player())
                    .executes(ctx => report(ctx.source, target(ctx), ''))))
            .then(Commands.literal('set')
                .then(Commands.argument('player', EntityArgument.player())
                    .then(Commands.argument('value', IntegerArgumentType.integer(0, 1000000))
                        .executes(ctx => {
                            let player = target(ctx);
                            udsdSetSettlementDefenseTime(player, IntegerArgumentType.getInteger(ctx, 'value'));
                            return report(ctx.source, player, '已设置 ');
                        }))))
            .then(Commands.literal('add')
                .then(Commands.argument('player', EntityArgument.player())
                    .then(Commands.argument('delta', IntegerArgumentType.integer(-1000000, 1000000))
                        .executes(ctx => {
                            let player = target(ctx);
                            let delta = IntegerArgumentType.getInteger(ctx, 'delta');
                            udsdSetSettlementDefenseTime(player, udsdSettlementDefenseTime(player) + delta);
                            return report(ctx.source, player, '已调整 ');
                        }))))
            .then(Commands.literal('reset')
                .then(Commands.argument('player', EntityArgument.player())
                    .executes(ctx => {
                        let player = target(ctx);
                        udsdSetSettlementDefenseTime(player, 0);
                        return report(ctx.source, player, '已重置 ');
                    })))
        )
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
    player.persistentData.settlementDim = 'minecraft:overworld';
    player.persistentData.hasSettlement = true;
    player.persistentData.lastSettlementScore = 999; // 赋予一个极高分，防止后续被意外判定为“降级”
    player.persistentData.lastMissionSuccess = false;
    udsdSetSettlementDefenseTime(player, 0);

    // 播放提示和音效
    player.tell(Text.gold(`★ 坐标强制覆写成功！你的定居点已绝对绑定至: [X:${pX}, Y:${pY}, Z:${pZ}]`));
    player.playSound('minecraft:block.beacon.activate');

    // 消耗物品 (如果不在创造模式)
    if (!player.isCreative()) {
        event.item.count--;
    }
});


ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(
        Commands.literal('UDSD')
        .then(Commands.literal("admin_data_repair")
        .requires(src => src.hasPermission(2))
        .executes(ctx => {
            let server = ctx.source.server;

            if (typeof global.udsdResetFormalRaidForAdmin !== 'function' || typeof global.udsdPrepareNewsDawn !== 'function' ||
                typeof global.udsdResetAmbientEventCooldowns !== 'function') {
                ctx.source.sendFailure(Text.red('袭击、新闻或环境事件维护接口未就绪。'));
                return 0;
            }
            let unresolvedRaids = [];
            server.players.forEach(player => {
                try {
                    if (!global.udsdResetFormalRaidForAdmin(player)) unresolvedRaids.push(player.username);
                } catch (error) {
                    console.error('[UDSD AdminRepair] 无法重置 ' + player.username + ' 的袭击：' + error);
                    unresolvedRaids.push(player.username);
                }
            });
            if (unresolvedRaids.length) {
                ctx.source.sendFailure(Text.red('以下玩家的正式袭击未能结束，全服冷却保留：' + unresolvedRaids.join('、')));
                return 0;
            }
            if (!global.udsdPrepareNewsDawn(server)) {
                ctx.source.sendFailure(Text.red('正式袭击已清理，时间未能推进至破晓，其余重置未执行。'));
                return 0;
            }

            // 2. 初始化全局变量（清除错误的长时间冷却）
            server.persistentData.globalRaidCooldown = 0;
            server.persistentData.globalRaidCooldownUntilGameTime = 0;
            server.persistentData.udsdEndgameThreatCooldownUntilGameTime = 0;
            server.persistentData.udsdRaidCountdownLockUntilGameTime = 0;
            server.persistentData.udsdRaidCountdownEpoch = Number(server.persistentData.udsdRaidCountdownEpoch || 0) + 1;
            server.persistentData.udsdGlobalRaidCooldownV2Migrated = true;
            server.persistentData.lastKnownRaidCooldown = 0;
            server.persistentData.emergencyAmbientSuppressUntil = 0;
            server.persistentData.emergencyAmbientSuppressUntilGameTime = 0;
            server.persistentData.testSuppressUntil = 0;
            server.persistentData.testSuppressUntilGameTime = 0;
            server.persistentData.globalDailyJobPaused = false;
            
            // 重置扫地机时间轴
            let cleanerInterval = server.persistentData.cleanerIntervalMin || 30;
            server.persistentData.cleanerNextRunTick = server.tickCount + cleanerInterval * 60 * 20;

            // 3. 修复所有在线玩家的数据并清理残留实体
            server.players.forEach(player => {
                let data = player.persistentData;
                
                // 回收车由原结算流程恢复，修复指令保留车辆和结算清单。
                if (data.activeMissionId !== 'coalition_trade' && !data.tradeSettlementJson) {
                    // 将每日任务状态强制修改为“否 (未完成)”
                    data.lastMissionSuccess = false;

                    // 重置所有任务计时器
                    data.missionCheckTimer = 600; // 等同于 MISSION_CONFIG.checkInterval
                    data.missionTimer = 0;
                    data.tradeTimer = 0;

                    // 清理所有卡在世界中的任务载具与NPC实体
                    if (data.activeTruckUUID) { let e = player.level.getEntity(data.activeTruckUUID); if(e && e.isAlive()) e.discard(); }
                    if (data.activeFugitiveUUID) { let e = player.level.getEntity(data.activeFugitiveUUID); if(e && e.isAlive()) e.discard(); }
                    if (data.activeHeliUUID) { let e = player.level.getEntity(data.activeHeliUUID); if(e && e.isAlive()) e.discard(); }
                    if (data.activeVillagerUUID) { let e = player.level.getEntity(data.activeVillagerUUID); if(e && e.isAlive()) e.discard(); }

                    // 清除任务指针绑定
                    data.remove('activeMissionId');
                    data.remove('activeTruckUUID');
                    data.remove('activeFugitiveUUID');
                    data.remove('activeHeliUUID');
                    data.remove('activeVillagerUUID');
                }

                // 清除个人孢子袭击状态
                data.udsdThreat = 0;
                data.udsdSuppressionKills = 0;
                data.raidCooldownUntilGameTime = 0;
                data.udsdRaidCountdownUntilGameTime = 0;
                data.udsdRaidFarmPenaltyDeliveriesJson = '[]';
                data.udsdRaidFarmPenaltyPendingEpoch = 0;
                data.udsdRaidFarmPenaltyPendingUntilGameTime = 0;
                data.udsdRaidFarmOffworldEpoch = 0;
                data.udsdRaidFarmOffworldThreatAdded = 0;
                data.udsdRaidFarmCooldownUntilGameTime = 0;
                data.raidCooldownUntil = 0;
                data.raidTokenUsed = false;
                
                // 注：故意保留了 difficultyLevel, hasSettlement 以及 marketMultipliers 经济数据
            });

            let ambientEventsReset = global.udsdResetAmbientEventCooldowns(server);
            ctx.source.sendSuccess(Text.green('✔ 在线玩家的正式袭击已清理，常规每日任务、袭击冷却和 ' + ambientEventsReset +
                ' 个环境事件的冷却已重置。回收车沿用原结算流程，时间已推进至破晓前。'), true);
            return 1;
        }))
    );
});
