// deeponetrade.js

// ==========================================
// 1. 基础配置 (Configuration)
// ==========================================
// 消耗品定义
const COST_SUSHI = 'alexscaves:deep_sea_sushi_roll' 
const COST_STEW  = 'alexscaves:slam'         

// 触发器定义 (副手物品)
const OFF_HAND_CONCH = 'alexscaves:magic_conch'         // 副手 A：神奇海螺
const OFF_HAND_TOTEM = 'alexscaves:totem_of_possession' // 副手 B：控心图腾

const COOLDOWN_TICKS = 20 // 冷却时间
const TOTEM_TRADE_DURABILITY_COST = 100 // 控心图腾每次成功交易固定消耗 100 点耐久
const TRADE_STREAK_WINDOW_MS = 60 * 1000 // 真实时间 1 分钟；每次成功交易都会刷新
const TRADE_STREAK_SAFE_MARKS = 5 // 标记大于 5 后，每个额外标记增加 20% 垃圾率
const TRADE_STREAK_JUNK_CHANCE_PER_MARK = 0.20
const TRADE_STREAK_COUNT_KEY = 'udsdAlienTradeStreakCount'
const TRADE_STREAK_EXPIRES_KEY = 'udsdAlienTradeStreakExpiresAtMs'

// ==========================================
// 2. 奖池定义 (Loot Tables)
// ==========================================

// --- 🔵 科技池 (神奇海螺 + 寿司) ---
// 包含: Create, Torchmaster, RS, Mekanism, Flux Networks, Spore, Alex's Caves
const POOL_TECH = [
// === [SSR] 传说级 (权重 1-2) ===
    // 终极材料、深海神器与海量存储
    { item: 'mekanism:pellet_polonium', weight: 1 },               // 钋靶丸 (核废料终极产物)
    { item: 'mekanism:pellet_plutonium', weight: 1 },              // 钚靶丸 (核废料终极产物)
    { item: 'alexscaves:sea_staff', weight: 1 },                   // 海洋法杖 (深海神器)
    { item: 'alexscaves:ortholance', weight: 1 },                  // 螺纹长枪 (深海强力武器)
    { item: 'alexscaves:gazing_pearl', weight: 2 },                // 窥视珍珠 (特殊功能神器)
    { item: 'refinedstorage:1024k_fluid_storage_part', weight: 2 }, // 1024k 流体存储元件 (海量液体存储)
    { item: 'refinedstorage:16k_storage_part', weight: 2 }, // 1024k 流体存储元件 (海量液体存储)
    { item: '2x mekanism:ultimate_control_circuit', weight: 3 },      // 终极控制电路
    // === [SR] 史诗级 (权重 5-10) ===
    // 强力机器、复杂装置与顶级电路
    { item: 'mekanism:jetpack', weight: 5 },                       // 喷气背包
    { item: 'mekanism:electric_bow', weight: 5 },                  // 电动弓
    { item: '3x mekanism:elite_control_circuit', weight: 8 },         // 精英控制电路
    { item: 'create:mechanical_arm', weight: 8 },                  // 动力臂
    { item: 'create:rotation_speed_controller', weight: 8 },       // 转速控制器
    { item: 'create:precision_mechanism', weight: 10 },            // 精密构件
    { item: 'create:blaze_cake', weight: 10 },                     // 烈焰蛋糕
    { item: '8x refinedstorage:4k_storage_part', weight: 10 },     // 8个 4k存储元件

    // === SBW 军工科研与锻造模板 ===
    { item: '4x superbwarfare:data_chip_substrate', weight: 30 },
    { item: 'superbwarfare:common_blueprint_data_chip', weight: 18 },
    { item: 'superbwarfare:rare_blueprint_data_chip', weight: 12 },
    { item: 'superbwarfare:epic_blueprint_data_chip', weight: 7 },
    { item: 'superbwarfare:legendary_blueprint_data_chip', weight: 4 },
    { item: 'superbwarfare:ammo_perk_data_chip', weight: 3 },
    { item: 'superbwarfare:functional_perk_data_chip', weight: 3 },
    { item: 'superbwarfare:damage_perk_data_chip', weight: 3 },
    { item: 'superbwarfare:ancient_cpu', weight: 2 },
    { item: 'superbwarfare:cannon_core', weight: 8 },
    { item: 'superbwarfare:missile_engine', weight: 8 },
    { item: 'minecraft:netherite_upgrade_smithing_template', weight: 8 },
    { item: 'ae2:fluix_upgrade_smithing_template', weight: 6 },
    { item: 'majruszsdifficulty:enderium_upgrade_smithing_template', weight: 4 },

    // === [R] 稀有级 (权重 15-25) ===
    // 关键能源材料、生存装备与进阶部件
    { item: '4x fluxnetworks:flux_dust', weight: 15 },             // 4个 通量粉尘 (如要求4个)
    { item: 'spore:gas_mask', weight: 15 },                        // 防毒面具
    { item: 'alexscaves:charred_remnant', weight: 15 },            // 焦化残骸
    { item: 'mekanism:atomic_disassembler', weight: 15 },          // 原子分解机
    { item: 'mekanism:basic_induction_provider', weight: 15 },     // 基础输导供应器
    { item: '2x mekanism:advanced_control_circuit', weight: 20 },     // 高级控制电路
    { item: 'mekanism:free_runners', weight: 20 },                 // 自由助跑器
    { item: 'mekanism:scuba_mask', weight: 20 },                   // 潜水面罩
    { item: 'mekanism:scuba_tank', weight: 20 },                   // 潜水罐
    { item: 'spore:cdu', weight: 20 },                              // CDU 低温分配装置
    { item: 'spore:container', weight: 20 },                        // BCU 生物容器单元
    { item: '8x refinedstorage:advanced_processor', weight: 25 },  // 8个 高级处理器
    { item: '8x refinedstorage:improved_processor', weight: 25 },  // 8个 进阶处理器
    { item: 'torchmaster:megatorch', weight: 20 },                  // 巨型火把
    { item: 'torchmaster:dreadlamp', weight: 25 },                  // 恐惧之灯
    { item: '4x refinedstorage:64k_fluid_storage_part', weight: 20 }, // 4个 64k流体存储元件

    // === Mekanism / IE / Create 工业原材料 ===
    { item: '16x mekanism:raw_osmium', weight: 35 },
    { item: '16x mekanism:raw_tin', weight: 35 },
    { item: '12x mekanism:raw_lead', weight: 35 },
    { item: '12x immersiveengineering:raw_aluminum', weight: 35 },
    { item: '12x immersiveengineering:raw_lead', weight: 35 },
    { item: '12x immersiveengineering:raw_nickel', weight: 35 },
    { item: '6x immersiveengineering:raw_uranium', weight: 25 },
    { item: '16x create:raw_zinc', weight: 35 },
    { item: '24x create:andesite_alloy', weight: 35 },
    { item: '12x create:brass_ingot', weight: 30 },
    { item: '24x minecraft:copper_ingot', weight: 35 },

// === [N] 普通级 (权重 30-60) ===
    // 基础发电、电路、建材与磁场洞穴材料
    { item: 'alexscaves:holocoder', weight: 30 },                   // 全息编码器
    { item: 'alexscaves:tesla_bulb', weight: 30 },                  // 特斯拉球
    { item: '8x alexscaves:telecore', weight: 35 },                 // 8个 磁流核
    { item: '8x alexscaves:notor_gizmo', weight: 35 },              // 8个 扫描机兵零件
    { item: '16x alexscaves:ferrouslime_ball', weight: 40 },        // 16个 富铁粘液球
    { item: '32x minecraft:slime_ball', weight: 40 },               // 32个 粘液球
    { item: '32x refinedstorage:silicon', weight: 45 },             // 32个 硅 (RS)
    { item: 'mekanismgenerators:solar_panel', weight: 30 },        // 太阳能板
    { item: 'create_enchantment_industry:disenchanter', weight: 30 }, // 祛魔池
    { item: 'mekanism:electrolytic_core', weight: 30 },            // 电解核心
    { item: 'create:mechanical_press', weight: 30 },               // 动力冲压机
    { item: 'create:mechanical_mixer', weight: 30 },               // 动力搅拌器
    { item: 'create:encased_fan', weight: 30 },                    // 鼓风机
    { item: 'alexscaves:fissile_core', weight: 30 },                // 裂变核心 (核武/反应堆核心)
    { item: 'alexscaves:enigmatic_engine', weight: 30 },            // 奥秘引擎 (磁场科技核心)
    { item: '4x mekanism:induction_casing', weight: 30 },          // 4个 输导外壳
    { item: '4x mekanism:basic_induction_cell', weight: 30 },      // 4个 基础输导元件
    { item: 'mekanism:induction_port', weight: 30 },               // 输导端口
    { item: 'mekanism_turrets:advanced_laser_turret', weight: 30 }, // 高级激光炮塔
    { item: 'mekanism:basic_control_circuit', weight: 35 },        // 基础控制电路
    { item: 'mekanism_turrets:basic_laser_turret', weight: 40 },    // 基础激光炮塔
    { item: 'create:basin', weight: 40 },                          // 工作盆
    { item: 'create:millstone', weight: 40 },                      // 石磨
    { item: '32x create:belt_connector', weight: 50 },             // 32个 传送带
    { item: '8x refinedstorage:basic_processor', weight: 50 },     // 8个 基础处理器
    { item: '8x refinedstorage:machine_casing', weight: 60 }       // 8个 机器外壳
]
// --- 🔴 战地消耗品池 (控心图腾 + 午餐肉) ---
// 取以下两张正在使用的日常奖励表的去重并集：
// 1. news.js「MILITARY_LOOT」（每日新闻基础军需）
// 2. dailyjob.js「AMMO_AND_SUPPLIES_TABLE」（每日任务武器/弹药补给）
// 另保留现有「前线消耗品」表里的绷带、医疗包等基础生存品，并补回旧战争池中的稀有武器；
// 旧池的载具箱、护甲和毕业机器仍不恢复。
const POOL_WAR = [
    // 旧战争池稀有武器：沿用旧权重，不恢复载具箱与护甲。
    { item: 'immersiveengineering:railgun', weight: 2 },
    { item: 'mekanism:meka_tool', weight: 5 },
    { item: 'mekanism:flamethrower', weight: 8 },
    { item: 'alexscaves:dreadbow', weight: 8 },
    { item: 'alexscaves:desolate_dagger', weight: 8 },
    { item: 'alexscaves:extinction_spear', weight: 8 },
    { item: 'alexscaves:shot_gum', weight: 20 },
    { item: 'alexscaves:raygun', weight: 20 },

    // 前线医疗与生存消耗品；权重按原表放大 10 倍，保持相对概率。
    { item: '3x minecraft:apple', weight: 20 },
    { item: '16x minecraft:bread', weight: 20 },
    { item: '3x minecraft:cooked_cod', weight: 13.5 },
    { item: '3x minecraft:cooked_salmon', weight: 11.5 },
    { item: '2x minecraft:leather', weight: 10 },
    { item: '2x majruszsdifficulty:bandage', weight: 20 },
    { item: 'majruszsdifficulty:golden_bandage', weight: 4.5 },
    { item: '16x minecraft:torch', weight: 15 },
    { item: '2x supplementaries:soap', weight: 8 },
    { item: 'superbwarfare:medical_kit', weight: 2 },

    // 每日新闻基础军需中未被每日任务弹药表覆盖的条目。
    { item: '64x minecraft:arrow', weight: 10 },
    { item: '32x minecraft:spectral_arrow', weight: 10 },
    { item: '12x create_tank_defenses:gunpowderbag', weight: 10 },
    { item: '12x superbwarfare:high_energy_explosives', weight: 10 },
    { item: '16x immersiveengineering:ingot_steel', weight: 10 },
    { item: '2x superbwarfare:common_material_pack', weight: 10 },
    { item: 'superbwarfare:rare_material_pack', weight: 10 },
    { item: '12x minecraft:cooked_beef', weight: 10 },
    { item: '8x minecraft:golden_carrot', weight: 10 },
    { item: '6x create:builders_tea', weight: 10 },
    { item: '6x create:bar_of_chocolate', weight: 10 },
    { item: '3x silence_s_defense_tower:precision_components_1', weight: 10 },
    { item: '3x silence_s_defense_tower:reinforcement_materials_1', weight: 10 },
    { item: '2x silence_s_defense_tower:pile_of_materials_1', weight: 10 },
    { item: '3x silence_s_defense_tower:nether_wart_sauce', weight: 10 },
    { item: '2x silence_s_defense_tower:advanced_part', weight: 10 },
    { item: '2x silence_s_defense_tower:aluminum_part', weight: 10 },
    { item: 'silence_s_defense_tower:welding_torch', weight: 10 },

    // 每日任务武器/弹药补给；原表为等概率抽取，因此统一权重 10。
    { item: '64x minecraft:gunpowder', weight: 10 },
    { item: '64x createbigcannons:machine_gun_round', weight: 10 },
    { item: '16x createbigcannons:powder_charge', weight: 10 },
    { item: '8x createbigcannons:he_shell', weight: 10 },
    { item: '8x createbigcannons:ap_shot', weight: 10 },
    { item: '8x createbigcannons:shrapnel_shell', weight: 10 },
    { item: '24x createbigcannons:congealed_nitro', weight: 10 },
    { item: '4x superbwarfare:handgun_ammo_box', weight: 10 },
    { item: '4x superbwarfare:rifle_ammo_box', weight: 10 },
    { item: '4x superbwarfare:shotgun_ammo_box', weight: 10 },
    { item: '4x superbwarfare:sniper_ammo_box', weight: 10 },
    { item: '64x superbwarfare:heavy_ammo', weight: 10 },
    { item: '16x superbwarfare:grenade_40mm', weight: 10 },
    { item: '4x superbwarfare:hand_grenade', weight: 10 },
    { item: '4x superbwarfare:rgo_grenade', weight: 10 },
    { item: '6x superbwarfare:m18_smoke_grenade', weight: 10 },
    { item: '4x kubejs:smoke_arrow', weight: 8 },
    { item: '4x kubejs:deep_freeze_arrow', weight: 8 },
    { item: '4x kubejs:corrosive_arrow', weight: 8 },
    { item: '3x kubejs:trauma_arrow', weight: 8 },
    { item: '3x kubejs:shock_arrow', weight: 6 },
    { item: '3x kubejs:high_explosive_arrow', weight: 6 },
    { item: '2x kubejs:mine_arrow', weight: 5 },
    { item: '4x superbwarfare:claymore_mine', weight: 10 },
    { item: '3x superbwarfare:tm_62', weight: 10 },
    { item: '3x superbwarfare:ptkm_1r', weight: 10 },
    { item: '5x superbwarfare:blu_43_mine', weight: 10 },
    { item: '12x superbwarfare:mortar_shell', weight: 10 },
    { item: '8x superbwarfare:mortar_shell_wp', weight: 10 },
    { item: '4x superbwarfare:wp_head', weight: 10 },
    { item: '48x superbwarfare:small_shell_ap', weight: 10 },
    { item: '32x superbwarfare:small_shell_he', weight: 10 },
    { item: '24x superbwarfare:small_shell_gs', weight: 10 },
    { item: '24x superbwarfare:small_shell_aa', weight: 10 },
    { item: '6x superbwarfare:large_shell_ap', weight: 10 },
    { item: '6x superbwarfare:large_shell_he', weight: 10 },
    { item: '5x superbwarfare:large_shell_cm', weight: 10 },
    { item: '5x superbwarfare:large_shell_gs', weight: 10 },
    { item: '4x superbwarfare:large_shell_wp', weight: 10 },
    { item: '4x superbwarfare:rpg_rocket_standard', weight: 10 },
    { item: '4x superbwarfare:rpg_rocket_tbg', weight: 10 },
    { item: '20x superbwarfare:small_rocket', weight: 10 },
    { item: '4x superbwarfare:medium_rocket_ap', weight: 10 },
    { item: '4x superbwarfare:medium_rocket_he', weight: 10 },
    { item: '4x superbwarfare:medium_rocket_cm', weight: 10 },
    { item: '3x superbwarfare:javelin_missile', weight: 10 },
    { item: '3x superbwarfare:medium_anti_air_missile', weight: 10 },
    { item: '3x superbwarfare:medium_anti_ground_missile', weight: 10 },
    { item: '2x superbwarfare:large_anti_ground_missile', weight: 10 },
    { item: '3x superbwarfare:swarm_drone', weight: 10 },
    { item: '2x superbwarfare:medium_aerial_bomb', weight: 10 },
    { item: 'cbc_nukes:nuke_shell', weight: 10 }
]

// ==========================================
// 3. 核心逻辑 (Logic)
// ==========================================

ItemEvents.rightClicked(event => {
    const { player, item, hand } = event

    // 1. 基础检查：服务端运行 & 必须是主手操作
    if (event.level.isClientSide() || hand != 'MAIN_HAND') return

    // 2. 获取副手物品
    let offHandItem = player.offHandItem
    let selectedPool = null
    let requiredCost = ''
    let poolPrefix = ''
    let durabilityCost = 1
    let junkItem = 'minecraft:air'

    // 3. 分流逻辑：根据副手物品决定“消耗品”和“奖池”
    if (offHandItem.id == OFF_HAND_CONCH) {
        // 分支 A：神奇海螺 -> 吃寿司 -> 科技池
        if (item.id != COST_SUSHI) return // 主手不是寿司则不响应
        selectedPool = POOL_TECH
        requiredCost = COST_SUSHI
        poolPrefix = "§b[神奇海螺]"
        junkItem = 'alexscaves:lanternfish'
    } 
    else if (offHandItem.id == OFF_HAND_TOTEM) {
        // 分支 B：控心图腾 -> 吃蝙蝠煲 -> 战争池
        if (item.id != COST_STEW) return // 主手不是蝙蝠煲则不响应
        selectedPool = POOL_WAR
        requiredCost = COST_STEW
        poolPrefix = "§c[控心图腾]"
        durabilityCost = TOTEM_TRADE_DURABILITY_COST
        junkItem = 'alexscaves:guano'
    } 
    else {
        return // 副手不是指定道具，跳过
    }

    // 4. 冷却判定
    if (player.getCooldowns().isOnCooldown(item.item)) return

    // 控心图腾必须在交易前拥有完整的 100 点可用耐久；不足时不扣午餐肉，也不发奖励。
    if (offHandItem.id == OFF_HAND_TOTEM && getRemainingDurability(offHandItem) < TOTEM_TRADE_DURABILITY_COST) {
        player.statusMessage = Text.red(`控心图腾至少需要 ${TOTEM_TRADE_DURABILITY_COST} 点剩余耐久才能交易`)
        player.playSound('minecraft:block.chest.locked', 1.0, 1.0)
        player.getCooldowns().addCooldown(item.item, COOLDOWN_TICKS)
        event.cancel()
        return
    }

    // 5. 执行抽奖
    executeTrade(event, player, item, offHandItem, selectedPool, poolPrefix, durabilityCost, junkItem)
})

/**
 * 首次交易建立窗口但标记为 0；一分钟内的每次后续交易令标记 +1，并刷新一分钟窗口。
 * 因此标记 6/7/8/9/10 分别对应 20%/40%/60%/80%/100% 垃圾率。
 * 图腾和海螺共用同一条玩家级连续交易记录，切换交易类型不会重置规避惩罚。
 */
function updateAlienTradeStreak(player) {
    let data = player.persistentData
    let now = Date.now()
    let oldCount = Number(data[TRADE_STREAK_COUNT_KEY])
    let oldExpiresAt = Number(data[TRADE_STREAK_EXPIRES_KEY])
    let isActive = Number.isFinite(oldExpiresAt) && oldExpiresAt > now

    if (!Number.isFinite(oldCount) || oldCount < 0) oldCount = 0
    let nextCount = isActive ? Math.floor(oldCount) + 1 : 0

    data[TRADE_STREAK_COUNT_KEY] = nextCount
    data[TRADE_STREAK_EXPIRES_KEY] = now + TRADE_STREAK_WINDOW_MS
    return nextCount
}

function getAlienTradeJunkChance(streakCount) {
    if (streakCount <= TRADE_STREAK_SAFE_MARKS) return 0
    return Math.min(1, (streakCount - TRADE_STREAK_SAFE_MARKS) * TRADE_STREAK_JUNK_CHANCE_PER_MARK)
}

function getRemainingDurability(itemStack) {
    let maxDamage = Number(itemStack.maxDamage)
    let currentDamage = Number(itemStack.damageValue)
    if (!Number.isFinite(maxDamage) || !Number.isFinite(currentDamage) || maxDamage <= 0) return 0
    return Math.max(0, maxDamage - currentDamage)
}

function consumeTradeToolDurability(player, itemStack, amount) {
    let maxDamage = Number(itemStack.maxDamage)
    let currentDamage = Number(itemStack.damageValue)
    let damageAmount = Math.max(1, Math.floor(Number(amount) || 1))

    if (!Number.isFinite(maxDamage) || !Number.isFinite(currentDamage) || maxDamage <= 0) return

    let nextDamage = currentDamage + damageAmount
    if (nextDamage >= maxDamage) {
        itemStack.count--
        if (itemStack.count > 0) itemStack.damageValue = 0
        player.playSound('minecraft:entity.item.break')
        return
    }

    itemStack.damageValue = nextDamage
}

/**
 * 通用抽奖处理函数
 */
function executeTrade(event, player, mainHandItem, offHandItem, lootTable, prefix, durabilityCost, junkItem) {
    // A. 消耗主手物品 (数量-1)
    mainHandItem.count--

    // B. 消耗副手耐久：海螺仍为 1；控心图腾为 100。达到上限时本次交易后正常损坏。
    consumeTradeToolDurability(player, offHandItem, durabilityCost)

    // C. 连续交易惩罚。抽到垃圾仍视为一次完整交易，并已经正常消耗主副手物品。
    let streakCount = updateAlienTradeStreak(player)
    let junkChance = getAlienTradeJunkChance(streakCount)
    let givesJunk = junkChance >= 1 || (junkChance > 0 && Math.random() < junkChance)

    if (givesJunk) {
        player.give(junkItem)
        if (junkChance >= 1) {
            player.statusMessage = Text.gray('看起来异形们暂时没有新的东西给你。真的。')
        } else {
            player.statusMessage = Text.gray('看起来异形们暂时没有新的东西给你。真的吗？')
        }
        player.playSound('minecraft:entity.experience_orb.pickup', 1.0, 0.6)
        player.getCooldowns().addCooldown(mainHandItem.item, COOLDOWN_TICKS)
        event.cancel()
        return
    }

    // D. 权重随机算法
    let totalWeight = lootTable.reduce((sum, entry) => sum + entry.weight, 0)
    let randomNum = Math.random() * totalWeight
    let currentWeight = 0
    let rewardItem = 'minecraft:air'

    for (let entry of lootTable) {
        currentWeight += entry.weight
        if (randomNum < currentWeight) {
            rewardItem = entry.item
            break
        }
    }

    // E. 发放奖励与反馈
    if (rewardItem != 'minecraft:air') {
        player.give(rewardItem)
        
        let rewardName = Item.of(rewardItem).displayName
        player.statusMessage = Text.of(`${prefix} §r获得了: `).append(rewardName)
        
        // 获取稀有度 (用于判断音效和全服公告)
        // 注意：这里重新查找权重来判断稀有度
        let rarityWeight = lootTable.find(e => e.item == rewardItem).weight

        if (rarityWeight <= 1) {
            // [SSR] 传说级 (权重<=1)
            event.server.tell(Text.gold(`🔥 恭喜玩家 ${player.name} 使用 ${prefix} §6抽到了传说物品：`).append(rewardName))
            player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 1.0)
            player.playSound('minecraft:entity.wither.ambient', 0.5, 2.0)
        } 
        else if (rarityWeight <= 8) {
            // [SR] 史诗级 (权重<=8)
            player.playSound('minecraft:entity.player.levelup', 1.0, 1.5)
        } 
        else {
            // [R/N] 普通/稀有
            player.playSound('minecraft:entity.experience_orb.pickup', 1.0, 1.0)
        }
    }

    // F. 设置冷却并取消原版交互
    player.getCooldowns().addCooldown(mainHandItem.item, COOLDOWN_TICKS)
    event.cancel()
}
