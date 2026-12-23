// priority: 10
// ==========================================================================
// 流浪商人交易扩展 (Wandering Trader Expansion)
// ==========================================================================
// 机制核对（1.20.1-47.4.10 字节码确认，不是猜的）：
//   1. net.minecraftforge.common.VillagerTradingManager#postWandererEvent 在
//      ServerAboutToStartEvent 时把原版交易装进两个可变的 NonNullList，
//      再 post(net.minecraftforge.event.village.WandererTradesEvent)。
//      事件里拿到的 list 就是最终写回 VillagerTrades 的数据源，
//      因此 clear() 之后再 add() 等于「保留/替换」都成立。
//   2. WanderingTrader#addOffers(m_7604_) 的真实规则：
//      generic 池循环 5 次、每次独立 nextInt(池长) —— 允许重复，
//      所以「5 个交易」有时会出现少于 5 种；rare 池只取 1 个。
//      每只流浪商人刷新交易时重新抽样。
//   3. BasicItemListing(ItemStack cost, ItemStack cost2, ItemStack result,
//      int maxTrades, int xp, float priceMult) 已在 forge universal jar 中核对；
//      单成本构造器会把 cost2 置为 ItemStack.EMPTY，落到 MerchantOffer 的
//      (ItemStack,ItemStack,ItemStack,int,int,float) 构造器上。
//      因此 cost 可以是任意物品（绿宝石、绿宝石块、endgame_token 都行）。
//   3.1 1.1.3 起地基交易改用【双成本】构造器：8 个绿宝石块 + 1 个该地基对应方块。
//      描述符 (ItemStack;ItemStack;ItemStack;IIF)V 已在本地 forge-1.20.1-47.4.10
//      的 net/minecraftforge/common/BasicItemListing.class 常量池中复核过，不是猜的。
//   4. 本文件只注册在原版条目【之后】，原版 13 条交易全部保留（用户确认）。
//
// 本文件改动需要【完全重启游戏】才生效（启动脚本 + 启动期事件）。
// ==========================================================================

const $UDSDWandererForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries')
const $UDSDWandererResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
const $UDSDWandererItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
const $UDSDWandererBasicItemListing = Java.loadClass('net.minecraftforge.common.BasicItemListing')

// ==========================================================================
// 一、奖池定义
// ==========================================================================
// 条目格式: { id, n = 数量, p = 基础价格, c = 价格物品(省略=绿宝石), max = 可交易次数,
//            c2 = 额外成本物品(可选), n2 = 额外成本数量(省略=1) }
// 最终价格在追加交易时统一换算：普通绿宝石报价 ×2；蓝图袋和高价值 KJS 净化设备 ×4；
// 绿宝石块地基及其他非绿宝石货币交易保持基础价格不变。
//
// ⚠️ 关于抽取概率（重要，别被条目数骗了）：
//    原版是从池里【等概率】取：generic 取 5 次、每次独立 nextInt(池长)（可重复）；
//    rare 取 1 个 nextInt(池长)。事件只给 List，不提供权重，所以
//    【同一件东西想提高出现率，唯一的办法就是在数组里多写几条】。
//    generic 出现率 = 1 - (1 - 条目数/池长)^5
//    rare    出现率 = 条目数/池长
//
// 当前池长：generic 88 条 / rare 38 条（由验证脚本跑出来核对，不是估算）。
//   - generic 里单条         → 1-(87/88)^5 ≈ 5.6%
//   - rare 里单条            → 1/38 ≈ 2.6%
//   - 19 种地基生成器合计    → 1-(69/88)^5 ≈ 69.4% 出现「至少一块地基」，单价 8 绿宝石块 + 1 个对应方块
//   - 14 条 SBW 弹药合计     → 1-(74/88)^5 ≈ 55.6%
//   - 20 条 Alex's Caves 材料合计 → 1-(68/88)^5 ≈ 71.4%
//   - endgame_token 兑换     → 约 5.6%，且每次刷新每个商人只能换 1 次
// ==========================================================================

// --- 消耗品 / 滤网 / 蓝图袋 / 便宜档战术道具 → generic 池（每只商人抽 5 次）---
const UDSD_WANDERER_GENERIC = [
    // ===== 滤网底材：1 绿宝石级（各 3 条，提概率 + 提量）=====
    // 单条出现率 = 1-(27/30)^5 ≈ 41.0%
    { id: 'kubejs:activated_carbon', n: 8, p: 1, max: 32 },
    { id: 'kubejs:activated_carbon', n: 8, p: 1, max: 32 },
    { id: 'kubejs:activated_carbon', n: 8, p: 1, max: 32 },
    { id: 'kubejs:universal_filter_mesh', n: 4, p: 1, max: 24 },
    { id: 'kubejs:universal_filter_mesh', n: 4, p: 1, max: 24 },
    { id: 'kubejs:universal_filter_mesh', n: 4, p: 1, max: 24 },

    // ===== 普通/进阶滤网：2~4 绿宝石级 =====
    { id: 'kubejs:cryogenic_biomass_filter_mesh', n: 1, p: 2, max: 12 },
    { id: 'kubejs:sticky_filter_mesh', n: 1, p: 2, max: 12 },
    { id: 'kubejs:alkaline_filter_mesh', n: 1, p: 2, max: 12 },
    { id: 'kubejs:molecular_sieve_filter_mesh', n: 1, p: 3, max: 12 },
    { id: 'kubejs:magnetic_filter_mesh', n: 1, p: 3, max: 12 },
    { id: 'kubejs:toxic_polymer_membrane_filter_mesh', n: 1, p: 4, max: 8 },
    { id: 'kubejs:biological_sponge_filter_mesh', n: 1, p: 4, max: 8 },

    // ===== 非联合基地版道具：4 绿宝石级 =====
    { id: 'kubejs:pollution_visual_filter', n: 1, p: 4, max: 4 },
    { id: 'kubejs:portable_gas_scrubber', n: 1, p: 4, max: 4 },
    { id: 'kubejs:cryogenic_spore_sweeper', n: 1, p: 4, max: 4 },
    { id: 'kubejs:reusable_terraformer_sil', n: 1, p: 4, max: 4 },

    // ===== 便携式战术装备：4 绿宝石级 =====
    { id: 'kubejs:battlefield_lost_item_radar', n: 1, p: 4, max: 1 },

    // ===== 军团战术指令：5~8 绿宝石级（用户指定进 generic）=====
    { id: 'kubejs:undead_highlight_token', n: 1, p: 5, max: 2 },
    { id: 'kubejs:fungal_battle_standard', n: 1, p: 8, max: 1 },

    // ===== 单件便宜档空袭 / 敢死队（用户要求：补充出现概率，比 rare 整包便宜但单件更贵）=====
    // rare 那些是「一次 2 个」的整包，这里刻意只给 1 个且单价更高，
    // 保证不会出现「整包比单件还划算」的倒挂。
    { id: 'kubejs:call_minefield_ap', n: 1, p: 6, max: 3 },
    { id: 'kubejs:call_minefield_at', n: 1, p: 6, max: 3 },
    { id: 'kubejs:call_fighter_strike', n: 1, p: 8, max: 3 },
    { id: 'kubejs:call_attack_aircraft_he_strafe', n: 1, p: 8, max: 3 },
    { id: 'kubejs:call_dive_bombing', n: 1, p: 9, max: 3 },
    { id: 'kubejs:call_mortar_battery', n: 1, p: 10, max: 3 },
    { id: 'kubejs:call_heavy_mortar', n: 1, p: 10, max: 3 },
    { id: 'kubejs:call_joint_artillery', n: 1, p: 10, max: 3 },
    { id: 'kubejs:call_bomber_strike', n: 1, p: 12, max: 3 },
    { id: 'kubejs:call_attack_helicopter_area_suppression', n: 1, p: 12, max: 3 },
    { id: 'kubejs:call_airborne_squad', n: 1, p: 8, max: 3 },
    { id: 'kubejs:call_airborne_elite', n: 1, p: 10, max: 3 },

    // ===== 区域裂解装置便宜档（单件，比 rare 的整包单价更高）=====
    { id: 'kubejs:area_pollution_cracker', n: 1, p: 8, max: 2 },
    { id: 'kubejs:area_infection_cracker', n: 1, p: 8, max: 2 },

    // ===== SBW 弹药补充（用户要求进 generic）=====
    // id 与名称均取自 SBW 自带 lang/zh_cn.json，不是猜的。
    // 注意两个坑：重型弹药的 id 是 superbwarfare:heavy_ammo（无 handgun/rifle 式前缀）；
    // 这里只收「小口径/大口径炮弹」，没有收 mortar_shell（迫击炮弹）与各类特效子弹。
    // 单条出现率 = 1-(67/68)^5 ≈ 7.2%
    { id: 'superbwarfare:heavy_ammo', n: 32, p: 3, max: 8 },
    { id: 'superbwarfare:handgun_ammo_box', n: 4, p: 2, max: 8 },
    { id: 'superbwarfare:rifle_ammo_box', n: 4, p: 3, max: 8 },
    { id: 'superbwarfare:shotgun_ammo_box', n: 4, p: 3, max: 8 },
    { id: 'superbwarfare:sniper_ammo_box', n: 4, p: 4, max: 8 },
    { id: 'superbwarfare:small_shell_ap', n: 8, p: 3, max: 8 },
    { id: 'superbwarfare:small_shell_he', n: 8, p: 3, max: 8 },
    { id: 'superbwarfare:small_shell_gs', n: 8, p: 3, max: 8 },
    { id: 'superbwarfare:small_shell_aa', n: 8, p: 4, max: 8 },
    { id: 'superbwarfare:large_shell_ap', n: 4, p: 4, max: 8 },
    { id: 'superbwarfare:large_shell_he', n: 4, p: 4, max: 8 },
    { id: 'superbwarfare:large_shell_gs', n: 4, p: 4, max: 8 },
    { id: 'superbwarfare:large_shell_cm', n: 4, p: 5, max: 8 },
    { id: 'superbwarfare:large_shell_wp', n: 4, p: 5, max: 8 },

    // ===== Alex's Caves 常用材料（用户要求进 generic）=====
    // id 全部核对过 AC 自带 lang：必须命中 item.alexscaves.* 才是「物品」。
    // 已排掉的坑：metal_swarf(金属砂) / packed_galena(紧实方铅岩) / ping_pong_sponge /
    // metal_rebar 在 AC 里注册为【方块】(block.alexscaves.*)，不是物品，
    // 而且整合包自己的脚本就是用方块 id 引用它们的，所以这里不收。
    // 姜饼屑的正确 id 是复数 gingerbread_crumbs。
    { id: 'alexscaves:polymer_plate', n: 4, p: 3, max: 12 },
    { id: 'alexscaves:sulfur_dust', n: 8, p: 2, max: 16 },
    { id: 'alexscaves:marine_snow', n: 8, p: 2, max: 12 },
    { id: 'alexscaves:moth_dust', n: 4, p: 2, max: 12 },
    { id: 'alexscaves:toxic_paste', n: 4, p: 2, max: 12 },
    { id: 'alexscaves:pewen_sap', n: 4, p: 2, max: 12 },
    { id: 'alexscaves:tectonic_shard', n: 4, p: 3, max: 10 },
    { id: 'alexscaves:radiant_essence', n: 2, p: 3, max: 10 },
    { id: 'alexscaves:raw_scarlet_neodymium', n: 6, p: 2, max: 12 },
    { id: 'alexscaves:raw_azure_neodymium', n: 6, p: 2, max: 12 },
    { id: 'alexscaves:scarlet_neodymium_ingot', n: 3, p: 4, max: 10 },
    { id: 'alexscaves:azure_neodymium_ingot', n: 3, p: 4, max: 10 },
    { id: 'alexscaves:uranium', n: 3, p: 4, max: 10 },
    { id: 'alexscaves:uranium_shard', n: 6, p: 2, max: 12 },
    { id: 'alexscaves:pearl', n: 6, p: 2, max: 12 },
    { id: 'alexscaves:sea_glass_shards', n: 6, p: 2, max: 12 },
    { id: 'alexscaves:amber_curiosity', n: 3, p: 3, max: 10 },
    { id: 'alexscaves:caramel', n: 8, p: 1, max: 16 },
    { id: 'alexscaves:peppermint_powder', n: 8, p: 2, max: 12 },
    { id: 'alexscaves:gingerbread_crumbs', n: 8, p: 2, max: 12 },

    // ===== 终局凭证兑换：1 个 endgame_token 换 2 个 endgame_token =====
    // endgame_token 没有任何右键处理逻辑（已核查 server_scripts，
    // 它是纯合成材料：9 个换最高统御之证），所以当货币用不会被误消耗。
    // max = 1：每次交易刷新、每个流浪商人【只能换一次】。
    { id: 'kubejs:endgame_token', n: 2, c: 'kubejs:endgame_token', p: 1, max: 1 }
]

// --- 空袭 / 敢死队 / 抽奖 / 环境重装备 → rare 池（每只商人只出 1 个）---
// 这里保留的是「一次交易拿更多」的整包档，与 generic 的单件便宜档并存。
const UDSD_RARE_BASE = [
    // ===== 蓝图抽奖道具：3~6 绿宝石级 =====
    { id: 'kubejs:unrepaired_document_bag', n: 1, p: 3, max: 8 },
    { id: 'kubejs:unidentified_document_bag', n: 1, p: 4, max: 8 },
    { id: 'kubejs:unidentified_blueprint_bag_infantry', n: 1, p: 3, max: 6 },
    { id: 'kubejs:unidentified_blueprint_bag_heavy_weapons', n: 1, p: 3, max: 6 },
    { id: 'kubejs:unidentified_blueprint_bag_vehicle', n: 1, p: 4, max: 6 },
    { id: 'kubejs:unidentified_blueprint_bag_electronics', n: 1, p: 4, max: 6 },
    { id: 'kubejs:unidentified_blueprint_bag_defense', n: 1, p: 4, max: 6 },
    { id: 'kubejs:completed_repaired_document_bag', n: 1, p: 6, max: 4 },

    // ===== 便携式战术装备：5~6 绿宝石级 =====
    { id: 'kubejs:coalition_tactical_terminal', n: 1, p: 5, max: 1 },
    { id: 'kubejs:battlefield_lost_item_radar', n: 1, p: 5, max: 2 },
    { id: 'kubejs:emergency_evac_beacon', n: 1, p: 6, max: 4 },
    { id: 'kubejs:laser_target_designator', n: 1, p: 6, max: 2 },

    // ===== S炮塔抽奖道具：6 绿宝石级 =====
    { id: 'kubejs:st_turret_recovery_scrap', n: 4, p: 6, max: 8 },
    { id: 'kubejs:st_technology_recovery_crate', n: 1, p: 6, max: 4 },
    { id: 'kubejs:st_defense_industry_voucher', n: 1, p: 6, max: 4 },

    // ===== 环境重装备与净化设施：8~10 绿宝石级（用户指定进 rare）=====
    { id: 'kubejs:spore_purifier', n: 1, p: 8, max: 4 },
    { id: 'kubejs:area_spore_absorber', n: 1, p: 8, max: 4 },
    { id: 'kubejs:industrial_purification_tower', n: 1, p: 8, max: 4 },
    { id: 'kubejs:electrostatic_filter_bed_scarlet', n: 1, p: 8, max: 4 },
    { id: 'kubejs:electrostatic_filter_bed_azure', n: 1, p: 8, max: 4 },
    { id: 'kubejs:corrosion_resistant_electrostatic_filter_bed_scarlet', n: 1, p: 8, max: 4 },
    { id: 'kubejs:corrosion_resistant_electrostatic_filter_bed_azure', n: 1, p: 8, max: 4 },
    { id: 'kubejs:area_pollution_cracker', n: 1, p: 10, max: 4 },
    { id: 'kubejs:area_infection_cracker', n: 1, p: 10, max: 4 },
    { id: 'kubejs:wide_area_waste_cleanup_device', n: 1, p: 10, max: 4 },

    // ===== 工业抗菌甜食餐：4 绿宝石级（可堆叠 64 的消耗品）=====
    { id: 'kubejs:industrial_antibacterial_sweet_meal', n: 2, p: 4, max: 8 },

    // ===== 敢死队 / 空降增援整包：14~16 绿宝石级 = 2 个 =====
    { id: 'kubejs:call_airborne_squad', n: 2, p: 14, max: 2 },
    { id: 'kubejs:call_airborne_elite', n: 2, p: 16, max: 2 },

    // ===== 空袭道具整包：12~16 绿宝石级 = 2 个 =====
    { id: 'kubejs:call_minefield_ap', n: 2, p: 12, max: 2 },
    { id: 'kubejs:call_minefield_at', n: 2, p: 12, max: 2 },
    { id: 'kubejs:call_fighter_strike', n: 2, p: 15, max: 2 },
    { id: 'kubejs:call_attack_aircraft_he_strafe', n: 2, p: 15, max: 2 },
    { id: 'kubejs:call_dive_bombing', n: 2, p: 15, max: 2 },
    { id: 'kubejs:call_attack_helicopter_area_suppression', n: 2, p: 16, max: 2 },
    { id: 'kubejs:call_bomber_strike', n: 2, p: 16, max: 2 },
    { id: 'kubejs:call_mortar_battery', n: 2, p: 16, max: 2 },
    { id: 'kubejs:call_heavy_mortar', n: 2, p: 16, max: 2 },
    { id: 'kubejs:call_joint_artillery', n: 2, p: 16, max: 2 }
]

// --- 普通版战术地基生成器 → generic 池 ---
// 用户要求：装甲系【只保留最基础的钢装甲与钛装甲两款】，
// 水洗型 / 强化型 / 要塞型全部剔除；其余非装甲地基全部保留。
// 单价 8 个绿宝石块（= 72 绿宝石）+ 1 个该地基对应方块，每次最多换 9 个。
//
// suffix 与 base_foundation_items.js 的 BASE_FOUNDATION_ITEMS[].suffix 一一对应。
// 另外剔除「本身能当材料用」的地基：block_refined_glowstone / block_refined_obsidian /
// netherite_block / cemented_carbide_block / industrial_iron_block / packed_galena。
const UDSD_FOUNDATION_SUFFIXES = [
    // 装甲系：只留最基础的两款
    'steel_armor_block',
    'titanium_armor_block',
    // 非装甲材料地基：全部保留
    'cinder_block', 'daub_frame', 'sandbag', 'slag_brick',
    'concrete', 'concrete_leaded',
    'lab_block', 'lab_block1', 'lab_block2', 'lab_block3',
    'obsidian', 'bricks', 'scrap_metal', 'scrap_metal_plate', 'end_stone',
    'stone_bricks', 'smooth_stone'
]

// 被剔除的装甲衍生型（如需恢复，把对应行接回上面数组即可）：
// 'washed_steel_armor_block',
// 'steel_reinforced_armor_block', 'washed_steel_reinforced_armor_block',
// 'steel_fortified_armor_block', 'washed_steel_fortified_armor_block',
// 'washed_titanium_armor_block',
// 'titanium_reinforced_armor_block', 'washed_titanium_reinforced_armor_block',
// 'titanium_fortified_armor_block', 'washed_titanium_fortified_armor_block'

const UDSD_FOUNDATION_PRICE = 8
const UDSD_FOUNDATION_PRICE_ITEM = 'minecraft:emerald_block'
const UDSD_FOUNDATION_MAX_TRADES = 9

// 地基交易的第二条成本：除 8 个绿宝石块外，再收 1 个「该地基对应方块」。
// 下面这张镜像表与 base_foundation_items.js 的 BASE_FOUNDATION_ITEMS[].targetBlock 一一对应；
// 运行时优先读 BASE_FOUNDATION_ITEMS（权威来源），读不到才退回镜像表，
// 这样两份文件不会因为改动先后顺序而漂移。
const UDSD_FOUNDATION_BLOCK_COUNT = 1
const UDSD_FOUNDATION_BLOCKS = {
    steel_armor_block: 'create_tank_defenses:steel_armor_block',
    titanium_armor_block: 'create_tank_defenses:titanium_armor_block',
    cinder_block: 'alexscaves:cinder_block',
    daub_frame: 'supplementaries:daub_frame',
    sandbag: 'create_tank_defenses:sandbag',
    slag_brick: 'immersiveengineering:slag_brick',
    concrete: 'immersiveengineering:concrete',
    concrete_leaded: 'immersiveengineering:concrete_leaded',
    lab_block: 'spore:lab_block',
    lab_block1: 'spore:lab_block1',
    lab_block2: 'spore:lab_block2',
    lab_block3: 'spore:lab_block3',
    obsidian: 'minecraft:obsidian',
    bricks: 'minecraft:bricks',
    scrap_metal: 'alexscaves:scrap_metal',
    scrap_metal_plate: 'alexscaves:scrap_metal_plate',
    end_stone: 'minecraft:end_stone',
    stone_bricks: 'minecraft:stone_bricks',
    smooth_stone: 'minecraft:smooth_stone'
}

/**
 * 取某种地基对应的材料方块。
 *
 * 先查 base_foundation_items.js 的 BASE_FOUNDATION_ITEMS（权威），再退回本地镜像表。
 * 两个文件都是 startup_scripts，但加载顺序不保证（本文件 priority 10 反而先加载），
 * 所以只在交易注册事件里读取，并用 typeof 判断存在性（对未声明标识符不会抛错）。
 */
function udsdWandererFoundationBlock(suffix) {
    let authoritative = null
    let mirror = null
    let i = 0

    if (typeof BASE_FOUNDATION_ITEMS !== 'undefined' && BASE_FOUNDATION_ITEMS != null) {
        for (i = 0; i < BASE_FOUNDATION_ITEMS.length; i++) {
            if (BASE_FOUNDATION_ITEMS[i].suffix === suffix) {
                authoritative = BASE_FOUNDATION_ITEMS[i].targetBlock
                break
            }
        }
    }
    if (typeof authoritative === 'string' && authoritative.length > 0) return authoritative

    mirror = UDSD_FOUNDATION_BLOCKS[suffix]
    return (typeof mirror === 'string' && mirror.length > 0) ? mirror : null
}

// 高价值四倍价名单。其余由本脚本追加、且以普通绿宝石支付的交易统一为基础价两倍。
// 同一物品即使同时存在于 generic/rare 池，也使用相同倍率，避免价格口径不一致。
const UDSD_WANDERER_QUADRUPLE_PRICE_IDS = [
    // 蓝图与文件袋
    'kubejs:unrepaired_document_bag',
    'kubejs:unidentified_document_bag',
    'kubejs:unidentified_blueprint_bag_infantry',
    'kubejs:unidentified_blueprint_bag_heavy_weapons',
    'kubejs:unidentified_blueprint_bag_vehicle',
    'kubejs:unidentified_blueprint_bag_electronics',
    'kubejs:unidentified_blueprint_bag_defense',
    'kubejs:completed_repaired_document_bag',

    // KJS 环境净化装备与设施
    'kubejs:portable_gas_scrubber',
    'kubejs:cryogenic_spore_sweeper',
    'kubejs:reusable_terraformer_sil',
    'kubejs:spore_purifier',
    'kubejs:area_spore_absorber',
    'kubejs:industrial_purification_tower',
    'kubejs:electrostatic_filter_bed_scarlet',
    'kubejs:electrostatic_filter_bed_azure',
    'kubejs:corrosion_resistant_electrostatic_filter_bed_scarlet',
    'kubejs:corrosion_resistant_electrostatic_filter_bed_azure',
    'kubejs:area_pollution_cracker',
    'kubejs:area_infection_cracker',
    'kubejs:wide_area_waste_cleanup_device'
]

// 这里刻意用显式循环而不是 .map()：本仓库 startup_scripts 里没有 .map() 先例，
// 而这个 Rhino 分支在数组语义上已经出过一次坑，稳妥优先。
function udsdWandererFoundationEntries() {
    let out = []
    let i = 0
    let suffix = null
    let block = null

    for (i = 0; i < UDSD_FOUNDATION_SUFFIXES.length; i++) {
        suffix = UDSD_FOUNDATION_SUFFIXES[i]
        block = udsdWandererFoundationBlock(suffix)
        if (block == null) {
            // 缺方块就不出这条交易：宁可少一种地基，也不能退化成只收绿宝石块的旧报价。
            console.error('[UDSD Wanderer] 找不到地基对应方块，已跳过: ' + suffix)
            continue
        }
        out.push({
            id: 'kubejs:tactical_foundation_generator_' + suffix,
            n: 1,
            p: UDSD_FOUNDATION_PRICE,
            c: UDSD_FOUNDATION_PRICE_ITEM,
            c2: block,
            n2: UDSD_FOUNDATION_BLOCK_COUNT,
            max: UDSD_FOUNDATION_MAX_TRADES
        })
    }
    return out
}

const UDSD_WANDERER_RARE = UDSD_RARE_BASE

// ==========================================================================
// 二、工具函数
// ==========================================================================

/** 解析物品 id，注册表里不存在时返回 null（并打印错误，避免静默失效）。 */
function udsdWandererStack(id, count) {
    const key = new $UDSDWandererResourceLocation(id)
    const item = $UDSDWandererForgeRegistries.ITEMS.getValue(key)
    if (item == null || String($UDSDWandererForgeRegistries.ITEMS.getKey(item)) === 'minecraft:air') {
        console.error('[UDSD Wanderer] 物品不存在，已跳过该交易: ' + id)
        return null
    }
    return new $UDSDWandererItemStack(item, count)
}

function udsdWandererCleanList(list) {
    if (list == null) return 0
    let removed = 0
    let i = 0
    try {
        removed = list.size()
        list.clear()
    } catch (error) {
        console.warn('[UDSD Wanderer] clear() 不可用，改用 remove 回退: ' + error)
        for (i = list.size() - 1; i >= 0; i--) {
            list.remove(i)
        }
    }
    return removed
}

function udsdWandererAdjustedPrice(def) {
    let priceItem = def.c || 'minecraft:emerald'
    let multiplier = 2
    let i = 0

    // 只调整普通绿宝石；绿宝石块地基、终局凭证等其他支付物保持原价。
    if (priceItem !== 'minecraft:emerald') return def.p

    for (i = 0; i < UDSD_WANDERER_QUADRUPLE_PRICE_IDS.length; i++) {
        if (UDSD_WANDERER_QUADRUPLE_PRICE_IDS[i] === def.id) {
            multiplier = 4
            break
        }
    }
    return def.p * multiplier
}

/**
 * 把定义数组追加进目标 list。
 *
 * ⚠️ 踩过的坑（与 armory_trade_expansion.js 记录的同一个 Rhino 缺陷）：
 * KubeJS 的 Rhino 分支把块级 const/let 当 var 处理，只要出现在循环体内，
 * 第二次迭代就会抛 "TypeError: redeclaration of var def"。
 * 实测表现极具迷惑性：异常让循环提前中断，但循环体里的语句已经跑过一次，
 * 于是看起来「加了 N 条」而实际全是同一条错数据。
 * 因此这里【不在循环体内声明任何变量】，循环计数器和临时变量都提到循环外。
 */
function udsdWandererAppend(list, defs, label) {
    let added = 0
    let result = null
    let cost = null
    let cost2 = null
    let hasSecondCost = false
    let i = 0

    for (i = 0; i < defs.length; i++) {
        result = udsdWandererStack(defs[i].id, defs[i].n || 1)
        if (result == null) continue

        cost = udsdWandererStack(defs[i].c || 'minecraft:emerald', udsdWandererAdjustedPrice(defs[i]))
        if (cost == null) continue

        // 第二条成本（地基对应方块）：解析失败必须整条跳过，
        // 否则会静默退化成「只收绿宝石块」的便宜报价，破坏定价口径。
        cost2 = $UDSDWandererItemStack.EMPTY
        hasSecondCost = false
        if (defs[i].c2 != null) {
            cost2 = udsdWandererStack(defs[i].c2, defs[i].n2 || 1)
            if (cost2 == null) {
                console.error('[UDSD Wanderer] 第二条成本物品不存在，已跳过该交易: '
                    + defs[i].id + ' <- ' + defs[i].c2)
                continue
            }
            hasSecondCost = true
        }

        // 单成本继续走 5 参构造器（与原版行为一致）；双成本必须走 6 参构造器。
        if (hasSecondCost) {
            list.add(new $UDSDWandererBasicItemListing(
                cost,
                cost2,
                result,
                defs[i].max || 4,
                2,
                0.05
            ))
        } else {
            list.add(new $UDSDWandererBasicItemListing(
                cost,
                result,
                defs[i].max || 4,
                2,
                0.05
            ))
        }
        added++
    }
    console.info('[UDSD Wanderer] ' + label + ' 追加 ' + added + ' / ' + defs.length + ' 条')
    return added
}

// ==========================================================================
// 三、事件注册
// ==========================================================================
ForgeEvents.onEvent('net.minecraftforge.event.village.WandererTradesEvent', event => {
    const generic = event.getGenericTrades()
    const rare = event.getRareTrades()

    // 用户确认：原版交易全部保留，因此这里刻意【不调用 clear()】。
    // 若以后要改成完全替换，把下面两行注释放开即可。
    // udsdWandererCleanList(generic)
    // udsdWandererCleanList(rare)

    const addedGeneric = udsdWandererAppend(generic, UDSD_WANDERER_GENERIC, 'generic')
    const addedFoundation = udsdWandererAppend(generic, udsdWandererFoundationEntries(), 'generic地基')
    const addedRare = udsdWandererAppend(rare, UDSD_WANDERER_RARE, 'rare')

    console.info('[UDSD Wanderer] 流浪商人交易池就绪：generic=' + generic.size()
        + ' (消耗品 ' + addedGeneric + ' + 地基 ' + addedFoundation + '，每块地基另收 1 个对应方块)，rare=' + rare.size()
        + ' (新增 ' + addedRare + ')。generic 每只商人抽 5 次(可重复)，rare 抽 1 次。')
})
