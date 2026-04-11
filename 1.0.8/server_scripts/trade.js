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
// --- 🔴 战争池 (控心图腾 + 蝙蝠煲) ---
// 包含: Superb Warfare, Mekanism (Weapons/Armor), Immersive Engineering, Create Big Cannons
const POOL_WAR = [
    // === [SSR] 传说级 (权重 1-2) ===
    // 顶级载具、终极单兵装甲与重型武器
    { item: Item.of('superbwarfare:lucky_container', '{BlockEntityTag:{Icon:"superbwarfare:textures/gui/vehicle/type/land.png",Location:"superbwarfare:land_vehicles",id:"superbwarfare:lucky_container"}}'), weight: 1 }, // 陆地载具集装箱
    { item: Item.of('superbwarfare:lucky_container', '{BlockEntityTag:{Icon:"superbwarfare:textures/gui/vehicle/type/aircraft.png",Location:"superbwarfare:aircraft",id:"superbwarfare:lucky_container"}}'), weight: 1 }, // 空中载具集装箱
    { item: Item.of('superbwarfare:lucky_container', '{BlockEntityTag:{Icon:"superbwarfare:textures/gui/vehicle/type/defense.png",Location:"superbwarfare:controllable_turrets",id:"superbwarfare:lucky_container"}}'), weight: 1 }, // 防御塔集装箱
    { item: 'immersiveengineering:railgun', weight: 2 },           // 磁轨炮
    { item: 'createbigcannons:cannon_crafting_wand', weight: 2 },               
    { item: 'mekanism:mekasuit_helmet', weight: 2 },               // MekaSuit 头盔
    { item: 'mekanism:mekasuit_bodyarmor', weight: 2 },            // MekaSuit 护甲
    { item: 'mekanism:mekasuit_pants', weight: 2 },                // MekaSuit 裤子
    { item: 'mekanism:mekasuit_boots', weight: 2 },                // MekaSuit 靴子  
    // === [SR] 史诗级 (权重 5-10) ===
    // 强力单兵装备、战术核武与重型防御塔
    { item: 'minecraft:netherite_helmet', weight: 5 },             // 下界合金头盔
    { item: 'minecraft:netherite_chestplate', weight: 5 },         // 下界合金胸甲
    { item: 'minecraft:netherite_leggings', weight: 5 },           // 下界合金护腿
    { item: 'minecraft:netherite_boots', weight: 5 },              // 下界合金靴子
    { item: 'mekanism:meka_tool', weight: 5 },                     // Meka多功能工具 (顶级工具)
    { item: 'cbc_nukes:nuke_shell', weight: 5 },                   // 核炮弹 (CBC附属)
    { item: Item.of('superbwarfare:container', '{BlockEntityTag:{EntityType:"superbwarfare:laser_tower",id:"superbwarfare:container"}}'), weight: 6 },     // 激光塔集装箱
    { item: Item.of('superbwarfare:container', '{BlockEntityTag:{EntityType:"superbwarfare:waveforce_tower",id:"superbwarfare:container"}}'), weight: 6 }, // 波力塔集装箱
    { item: 'mekanism:flamethrower', weight: 8 },                  // 火焰喷射器
    { item: 'mekanism:jetpack_armored', weight: 8 },               // 装甲喷气背包
    { item: 'mekanism:free_runners_armored', weight: 8 },          // 装甲自由助跑器
    { item: 'alexscaves:dreadbow', weight: 8 },                    // 恐惧之弓
    { item: 'alexscaves:desolate_dagger', weight: 8 },             // 荒芜匕首
    { item: 'alexscaves:extinction_spear', weight: 8 },
    // === [R] 稀有级 (权重 15-20) ===
    // 高级防御与高能弹药
    { item: 'alexscaves:shot_gum', weight: 20 },    
    { item: 'alexscaves:raygun', weight: 20 },      
    { item: 'superbwarfare:legendary_material_pack', weight: 20 },      
    { item: 'superbwarfare:epic_material_pack', weight: 20 }, 
    { item: '32x minecraft:gunpowder', weight: 20 },    
    { item: '16x createbigcannons:powder_charge', weight: 20 },      
    { item: '4x createbigcannons:ap_shot', weight: 15 }, 
    { item: '4x createbigcannons:he_shell', weight: 15 },    
    { item: '4x createbigcannons:ap_shell', weight: 15 },    
    { item: '4x createbigcannons:shrapnel_shell', weight: 15 },   
    { item: '4x createbigcannons:drop_mortar_shell', weight: 15 }, 
    { item: '16x createbigcannons:impact_fuze', weight: 15 },    
    { item: Item.of('createbigcannons:timed_fuze', 16, '{FuzeTimer:20}'), weight: 15 },   
    { item: Item.of('createbigcannons:proximity_fuze', 16, '{DetonationDistance:1}'), weight: 15 },    
    { item: '64x createbigcannons:tracer_tip', weight: 15 },   
    { item: Item.of('createbigcannons:autocannon_cartridge', 64, '{Projectile:{Count:1b,id:"createbigcannons:flak_autocannon_round"}}'), weight: 15 },   
    { item: Item.of('createbigcannons:autocannon_cartridge', 64, '{Projectile:{Count:1b,id:"createbigcannons:ap_autocannon_round"}}'), weight: 15 },   


    // === [N] 普通级 (权重 30-50) ===
    // 基础防御与大量原材料
    { item: '64x createbigcannons:machine_gun_round', weight: 30 },   
    { item: Item.of('createbigcannons:cannon_welder', '{Damage:0}'), weight: 30 },       
    { item: 'superbwarfare:medical_kit', weight: 35 }, 
    { item: 'superbwarfare:vehicle_reset_kit', weight: 35 }, 
    { item: '2x superbwarfare:common_material_pack', weight: 35 }, 
    { item: '2x superbwarfare:rare_material_pack', weight: 35 }, 
    { item: 'superbwarfare:light_armament_module', weight: 35 }, 
    { item: '6x superbwarfare:raw_cemented_carbide_powder', weight: 35 }, 
    { item: '12x superbwarfare:mortar_shell', weight: 35 }, 
    { item: '4x superbwarfare:ptkm_1r', weight: 35 }, 
    { item: '6x superbwarfare:tm_62', weight: 35 }, 
    { item: '8x superbwarfare:tm_62', weight: 35 }, 
    { item: '8x superbwarfare:hand_grenade', weight: 35 }, 
    { item: '3x superbwarfare:claymore_mine', weight: 35 }, 
    { item: '12x minecraft:gunpowder', weight: 35 }, 
    { item: 'majruszsdifficulty:undead_battle_standard', weight: 35 }, 
    { item: '4x immersiveengineering:plate_constantan', weight: 40 },     // 康铜板
    { item: '6x createbigcannons:nitropowder', weight: 50 },              // 硝粉
    { item: '12x mekanism:dust_lithium', weight: 50 },                     // 锂粉
    { item: '16x immersiveengineering:coal_coke', weight: 50 },            // 焦煤
    { item: '16x immersiveengineering:dust_coke', weight: 50 }             // 焦煤粉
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

    // 3. 分流逻辑：根据副手物品决定“消耗品”和“奖池”
    if (offHandItem.id == OFF_HAND_CONCH) {
        // 分支 A：神奇海螺 -> 吃寿司 -> 科技池
        if (item.id != COST_SUSHI) return // 主手不是寿司则不响应
        selectedPool = POOL_TECH
        requiredCost = COST_SUSHI
        poolPrefix = "§b[神奇海螺]"
    } 
    else if (offHandItem.id == OFF_HAND_TOTEM) {
        // 分支 B：控心图腾 -> 吃蝙蝠煲 -> 战争池
        if (item.id != COST_STEW) return // 主手不是蝙蝠煲则不响应
        selectedPool = POOL_WAR
        requiredCost = COST_STEW
        poolPrefix = "§c[控心图腾]"
    } 
    else {
        return // 副手不是指定道具，跳过
    }

    // 4. 冷却判定
    if (player.getCooldowns().isOnCooldown(item.item)) return

    // 5. 执行抽奖
    executeTrade(event, player, item, offHandItem, selectedPool, poolPrefix)
})

/**
 * 通用抽奖处理函数
 */
function executeTrade(event, player, mainHandItem, offHandItem, lootTable, prefix) {
    // A. 消耗主手物品 (数量-1)
    mainHandItem.count--

    // B. 消耗副手耐久 (海螺/图腾)
    if (offHandItem.damageValue < offHandItem.maxDamage) {
        offHandItem.damageValue++
    } else {
        offHandItem.count--
        player.playSound('minecraft:entity.item.break')
    }

    // C. 权重随机算法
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

    // D. 发放奖励与反馈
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

    // E. 设置冷却并取消原版交互
    player.getCooldowns().addCooldown(mainHandItem.item, COOLDOWN_TICKS)
    event.cancel()
}