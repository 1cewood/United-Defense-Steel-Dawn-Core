// SBW 军械师精简交易池：保留防御工事、基础零件、轻武器弹药、消耗品、
// 前三档武器蓝图，并补充只能通过交易获得的 SBW 武器模组工程师蓝图。
// 本脚本完整接管 superbwarfare:armory 的 L1-L5 原生交易列表；修改后需完整重启游戏。

const $UDSDArmoryForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries')
const $UDSDArmoryResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
const $UDSDArmoryItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
const $UDSDArmoryBasicItemListing = Java.loadClass('net.minecraftforge.common.BasicItemListing')

const UDSD_ARMORY_CURATED_TRADES = []

function udsdArmorySale(level, emeralds, item, count, maxTrades, xp) {
    UDSD_ARMORY_CURATED_TRADES.push({
        l: level, a: 'minecraft:emerald', ac: emeralds,
        b: item, bc: count, m: maxTrades, x: xp
    })
}

function udsdArmoryBuyback(level, item, count, emeralds, maxTrades, xp) {
    UDSD_ARMORY_CURATED_TRADES.push({
        l: level, a: item, ac: count,
        b: 'minecraft:emerald', bc: emeralds, m: maxTrades, x: xp
    })
}

function udsdArmoryBlueprintSale(level, category) {
    UDSD_ARMORY_CURATED_TRADES.push({
        l: level,
        a: 'minecraft:emerald', ac: 48,
        a2: 'spore:documents', ac2: 1,
        b: 'immersiveengineering:blueprint', bc: 1, blueprint: category,
        m: 1, x: 30
    })
}

// L1：SBW 日常零件、原生钢制枪械零件、沙袋和基础装甲方块。
[
    [4, 'superbwarfare:sandbag', 8],
    [6, 'superbwarfare:armor_plate', 2],
    [2, 'superbwarfare:cell', 2],
    [4, 'superbwarfare:battery', 1],
    [5, 'superbwarfare:motor', 2],
    [4, 'superbwarfare:wheel', 2],
    [4, 'superbwarfare:propeller', 2],
    [3, 'superbwarfare:primer', 4],
    [4, 'superbwarfare:firing_parameters', 1],
    [6, 'superbwarfare:monitor', 1],
    [10, 'superbwarfare:steel_action', 1],
    [8, 'superbwarfare:steel_barrel', 1],
    [6, 'superbwarfare:steel_trigger', 1],
    [8, 'superbwarfare:steel_spring', 1],
    [10, 'superbwarfare:common_material_pack', 1]
].forEach(def => udsdArmorySale(1, def[0], def[1], def[2], 8, 2));

[
    [6, 'create_tank_defenses:washed_chain_armor_block', 4],
    [8, 'create_tank_defenses:steel_armor_block', 4],
    [8, 'create_tank_defenses:washed_steel_armor_block', 4],
    [12, 'create_tank_defenses:titanium_armor_block', 4],
    [12, 'create_tank_defenses:washed_titanium_armor_block', 4],
    [10, 'create_tank_defenses:steel_cage_armor', 4],
    [10, 'create_tank_defenses:washed_steel_cage_armor', 4],
    [14, 'create_tank_defenses:titanium_cage_armor', 4],
    [14, 'create_tank_defenses:washed_titanium_cage_armor', 4],
    [12, 'create_tank_defenses:steel_reinforced_armor_block', 4],
    [12, 'create_tank_defenses:washed_steel_reinforced_armor_block', 4],
    [16, 'create_tank_defenses:titanium_reinforced_armor_block', 4],
    [16, 'create_tank_defenses:washed_titanium_reinforced_armor_block', 4],
    [14, 'create_tank_defenses:steel_reinforced_cage_armor', 4],
    [14, 'create_tank_defenses:washed_steel_reinforced_cage_armor', 4],
    [18, 'create_tank_defenses:titanium_reinforced_cage_armor', 4],
    [18, 'create_tank_defenses:washed_titanium_reinforced_cage_armor', 4]
].forEach(def => udsdArmorySale(1, def[0], def[1], def[2], 6, 2));

// L1 回购：基础工事和四类轻武器散装弹药。
[
    ['superbwarfare:sandbag', 16],
    ['create_tank_defenses:steel_armor_block', 8],
    ['create_tank_defenses:washed_steel_armor_block', 8],
    ['create_tank_defenses:titanium_armor_block', 6],
    ['create_tank_defenses:washed_titanium_armor_block', 6]
].forEach(def => udsdArmoryBuyback(1, def[0], def[1], 1, 8, 2));

[
    ['superbwarfare:handgun_ammo', 30],
    ['superbwarfare:rifle_ammo', 30],
    ['superbwarfare:shotgun_ammo', 12],
    ['superbwarfare:sniper_ammo', 12]
].forEach(def => udsdArmoryBuyback(1, def[0], def[1], 1, 8, 2));

// L2：稍复杂的 SBW 维护零件、原生硬质合金枪械零件和高级装甲方块；仍不出售弹药。
[
    [20, 'superbwarfare:rare_material_pack', 1],
    [12, 'superbwarfare:small_battery_pack', 1],
    [12, 'superbwarfare:track', 1],
    [10, 'superbwarfare:large_propeller', 1],
    [20, 'superbwarfare:repair_tool', 1],
    [8, 'superbwarfare:data_chip_substrate', 4],
    [20, 'superbwarfare:cemented_carbide_action', 1],
    [16, 'superbwarfare:cemented_carbide_barrel', 1],
    [12, 'superbwarfare:cemented_carbide_trigger', 1],
    [16, 'superbwarfare:cemented_carbide_spring', 1],
    [6, 'create_tank_defenses:washed_barbed_wire', 8]
].forEach(def => udsdArmorySale(2, def[0], def[1], def[2], 6, 10));

[
    [18, 'create_tank_defenses:steel_fortified_armor_block', 2],
    [18, 'create_tank_defenses:washed_steel_fortified_armor_block', 2],
    [24, 'create_tank_defenses:titanium_fortified_armor_block', 2],
    [24, 'create_tank_defenses:washed_titanium_fortified_armor_block', 2],
    [20, 'create_tank_defenses:steel_explosive_reactive_armor_block', 2],
    [20, 'create_tank_defenses:washed_steel_explosive_reactive_armor_block', 2],
    [28, 'create_tank_defenses:titanium_explosive_reactive_armor_block', 2],
    [28, 'create_tank_defenses:washed_titanium_explosive_reactive_armor_block', 2],
    [22, 'create_tank_defenses:steel_pressurized_reactive_armor_block', 2],
    [22, 'create_tank_defenses:washed_steel_pressurized_reactive_armor_block', 2],
    [30, 'create_tank_defenses:titanium_pressurized_reactive_armor_block', 2],
    [30, 'create_tank_defenses:washed_titanium_pressurized_reactive_armor_block', 2],
    [24, 'create_tank_defenses:steel_electromagnetic_reactive_armor_block', 2],
    [24, 'create_tank_defenses:washed_steel_electromagnetic_reactive_armor_block', 2],
    [32, 'create_tank_defenses:titanium_eletromagnetic_reactive_armor_block', 2],
    [32, 'create_tank_defenses:washed_titanium_eletromagnetic_reactive_armor_block', 2],
    [26, 'create_tank_defenses:steel_composite_reactive_armor_block', 2],
    [26, 'create_tank_defenses:washed_steel_composite_reactive_armor_block', 2],
    [36, 'create_tank_defenses:titanium_composite_reactive_armor_block', 2],
    [36, 'create_tank_defenses:washed_titanium_composite_reactive_armor_block', 2]
].forEach(def => udsdArmorySale(2, def[0], def[1], def[2], 4, 10));

// L2 回购：部分高级装甲和地雷。
[
    ['create_tank_defenses:steel_fortified_armor_block', 4],
    ['create_tank_defenses:titanium_fortified_armor_block', 3],
    ['create_tank_defenses:steel_explosive_reactive_armor_block', 4],
    ['create_tank_defenses:titanium_explosive_reactive_armor_block', 3]
].forEach(def => udsdArmoryBuyback(2, def[0], def[1], 1, 6, 10));

[
    ['superbwarfare:lunge_mine', 2],
    ['superbwarfare:blu_43_mine', 2],
    ['superbwarfare:tm_62', 2],
    ['superbwarfare:ptkm_1r', 2],
    ['superbwarfare:claymore_mine', 2]
].forEach(def => udsdArmoryBuyback(2, def[0], def[1], 1, 6, 10));

// L3：四类散装轻武器弹药，以及单件手榴弹、迫击炮弹和地雷。
[
    [2, 'superbwarfare:handgun_ammo', 30],
    [3, 'superbwarfare:rifle_ammo', 30],
    [3, 'superbwarfare:shotgun_ammo', 12],
    [4, 'superbwarfare:sniper_ammo', 12],
    [6, 'superbwarfare:hand_grenade', 1],
    [8, 'superbwarfare:rgo_grenade', 1],
    [5, 'superbwarfare:m18_smoke_grenade', 1],
    [8, 'superbwarfare:mortar_shell', 1],
    [8, 'superbwarfare:lunge_mine', 1],
    [10, 'superbwarfare:blu_43_mine', 1],
    [14, 'superbwarfare:tm_62', 1],
    [18, 'superbwarfare:ptkm_1r', 1],
    [12, 'superbwarfare:claymore_mine', 1]
].forEach(def => udsdArmorySale(3, def[0], def[1], def[2], 6, 15));

// L4：相同轻武器弹药与消耗品的成组交易；迫击炮弹属于消耗品，不扩展到其他重型弹药。
[
    [4, 'superbwarfare:handgun_ammo', 64],
    [5, 'superbwarfare:rifle_ammo', 64],
    [5, 'superbwarfare:shotgun_ammo', 24],
    [7, 'superbwarfare:sniper_ammo', 24],
    [10, 'superbwarfare:hand_grenade', 2],
    [14, 'superbwarfare:rgo_grenade', 2],
    [8, 'superbwarfare:m18_smoke_grenade', 2],
    [14, 'superbwarfare:mortar_shell', 2],
    [14, 'superbwarfare:lunge_mine', 2],
    [18, 'superbwarfare:blu_43_mine', 2],
    [24, 'superbwarfare:tm_62', 2],
    [32, 'superbwarfare:ptkm_1r', 2],
    [20, 'superbwarfare:claymore_mine', 2]
].forEach(def => udsdArmorySale(4, def[0], def[1], def[2], 4, 20));

// L5：四类盒装轻武器弹药。
[
    [10, 'superbwarfare:handgun_ammo_box'],
    [12, 'superbwarfare:rifle_ammo_box'],
    [12, 'superbwarfare:shotgun_ammo_box'],
    [16, 'superbwarfare:sniper_ammo_box']
].forEach(def => udsdArmorySale(5, def[0], def[1], 1, 2, 30));

// L5：白色、蓝色、紫色武器蓝图；不含金色及更高品质。
const UDSD_ARMORY_WHITE_BLUEPRINTS = [
    'superbwarfare:glock_17_blueprint', 'superbwarfare:mp_443_blueprint',
    'superbwarfare:marlin_blueprint', 'superbwarfare:taser_blueprint',
    'superbwarfare:m_1911_blueprint'
]
const UDSD_ARMORY_BLUE_BLUEPRINTS = [
    'superbwarfare:glock_18_blueprint', 'superbwarfare:m_79_blueprint',
    'superbwarfare:m_4_blueprint', 'superbwarfare:sks_blueprint',
    'superbwarfare:m_870_blueprint', 'superbwarfare:ak_47_blueprint',
    'superbwarfare:k_98_blueprint', 'superbwarfare:mosin_nagant_blueprint',
    'superbwarfare:m_2_hb_blueprint', 'superbwarfare:hk_416_blueprint',
    'superbwarfare:ak_12_blueprint', 'superbwarfare:qbz_95_blueprint',
    'superbwarfare:rpg_blueprint', 'superbwarfare:hunting_rifle_blueprint'
]
const UDSD_ARMORY_PURPLE_BLUEPRINTS = [
    'superbwarfare:bocek_blueprint', 'superbwarfare:rpk_blueprint',
    'superbwarfare:vector_blueprint', 'superbwarfare:mk_14_blueprint',
    'superbwarfare:m_60_blueprint', 'superbwarfare:svd_blueprint',
    'superbwarfare:m_98b_blueprint', 'superbwarfare:devotion_blueprint',
    'superbwarfare:insidious_blueprint', 'superbwarfare:qbz_191_blueprint',
    'superbwarfare:awm_blueprint', 'superbwarfare:igla_9k38_blueprint',
    'superbwarfare:sentinel_blueprint'
]

UDSD_ARMORY_WHITE_BLUEPRINTS.forEach(id => udsdArmorySale(5, 32, id, 1, 1, 30));
UDSD_ARMORY_BLUE_BLUEPRINTS.forEach(id => udsdArmorySale(5, 48, id, 1, 1, 30));
UDSD_ARMORY_PURPLE_BLUEPRINTS.forEach(id => udsdArmorySale(5, 64, id, 1, 1, 30));

// L5：SBW 武器模组工程师蓝图。它们不再进入未鉴定蓝图袋，改由军械商人出售。
[
    'udsd_weapon_module_ap_bullet',
    'udsd_weapon_module_jhp_bullet',
    'udsd_weapon_module_poisonous_bullet',
    'udsd_weapon_module_silver_bullet',
    'udsd_weapon_module_cupid_arrow',
    'udsd_weapon_module_incendiary_bullet',
    'udsd_weapon_module_micro_missile',
    'udsd_weapon_module_riot_bullet',
    'udsd_weapon_module_blade_bullet',
    'udsd_weapon_module_firefly',
    'udsd_weapon_module_phase_penetrating_bullet',
    'udsd_weapon_module_powerful_attraction',
    'udsd_weapon_module_regeneration',
    'udsd_weapon_module_turbo_charger',
    'udsd_weapon_module_backpack_linked_magazine',
    'udsd_weapon_module_intelligent_chip',
    'udsd_weapon_module_powerful_cooler'
].forEach(category => udsdArmoryBlueprintSale(5, category));

// L5：仅前三档数据芯片。
udsdArmorySale(5, 32, 'superbwarfare:common_blueprint_data_chip', 1, 1, 30)
udsdArmorySale(5, 48, 'superbwarfare:rare_blueprint_data_chip', 1, 1, 30)
udsdArmorySale(5, 64, 'superbwarfare:epic_blueprint_data_chip', 1, 1, 30)

function udsdArmoryStack(id, count, blueprint) {
    let key = new $UDSDArmoryResourceLocation(id)
    let item = $UDSDArmoryForgeRegistries.ITEMS.getValue(key)
    if (item == null || String($UDSDArmoryForgeRegistries.ITEMS.getKey(item)) === 'minecraft:air') {
        console.error('[UDSD Armory] Missing curated trade item: ' + id)
        return null
    }
    let stack = new $UDSDArmoryItemStack(item, count)
    if (blueprint != null) {
        // KubeJS/Rhino 包装后的 ItemStack 不暴露 setTag()，但会暴露
        // getOrCreateTag()；直接修改返回的 CompoundTag 可兼容当前环境。
        // 此处故意不捕获异常：交易定义失效时应直接阻止世界启动。
        stack.getOrCreateTag().putString('blueprint', blueprint)
    }
    return stack
}

function udsdArmoryListing(def) {
    let cost = udsdArmoryStack(def.a, def.ac)
    let cost2 = def.a2 == null ? $UDSDArmoryItemStack.EMPTY : udsdArmoryStack(def.a2, def.ac2)
    let result = udsdArmoryStack(def.b, def.bc, def.blueprint)
    if (cost == null || result == null) return null
    if (def.a2 != null && cost2 == null) return null
    if (def.a2 != null) {
        return new $UDSDArmoryBasicItemListing(cost, cost2, result, def.m, def.x, 0.05)
    }
    return new $UDSDArmoryBasicItemListing(cost, result, def.m, def.x, 0.05)
}

ForgeEvents.onEvent('net.minecraftforge.event.village.VillagerTradesEvent', event => {
    let profession = $UDSDArmoryForgeRegistries.VILLAGER_PROFESSIONS.getKey(event.getType())
    if (profession == null || String(profession) !== 'superbwarfare:armory') return

    let tradeMap = event.getTrades()
    let levelLists = [null, tradeMap[1], tradeMap[2], tradeMap[3], tradeMap[4], tradeMap[5]]
    let prepared = [null, [], [], [], [], []]
    let invalid = 0
    let listing = null

    // 先完整验证；任意物品缺失时保留原生交易，不做半套覆盖。
    UDSD_ARMORY_CURATED_TRADES.forEach(def => {
        listing = udsdArmoryListing(def)
        if (listing == null || levelLists[def.l] == null) {
            invalid++
            return
        }
        prepared[def.l].push(listing)
    })

    if (invalid > 0) {
        console.error('[UDSD Armory] Curated pool rejected: invalid=' + invalid +
            '; native SBW trades remain unchanged.')
        return
    }

    // 完整接管五级列表，彻底移除旧材料、武器模组、高级蓝图和重型弹药报价。
    levelLists[1].clear()
    levelLists[2].clear()
    levelLists[3].clear()
    levelLists[4].clear()
    levelLists[5].clear()

    prepared[1].forEach(value => levelLists[1].add(value));
    prepared[2].forEach(value => levelLists[2].add(value));
    prepared[3].forEach(value => levelLists[3].add(value));
    prepared[4].forEach(value => levelLists[4].add(value));
    prepared[5].forEach(value => levelLists[5].add(value));

    console.info('[UDSD Armory] Curated pool applied: total=' + UDSD_ARMORY_CURATED_TRADES.length +
        ' [L1=' + prepared[1].length + ', L2=' + prepared[2].length +
        ', L3=' + prepared[3].length + ', L4=' + prepared[4].length +
        ', L5=' + prepared[5].length + '].')
})
