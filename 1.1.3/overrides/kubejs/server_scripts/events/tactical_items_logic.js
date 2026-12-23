// priority: 10
// 文件名: server_scripts/tactical_items_logic.js
// 功能: 统合所有空袭支援、建筑空投、难度调整、亡灵军团控制及防化设备的工作逻辑

// 建筑部署诊断开关（排查锚点问题时临时置 true：每次部署打印物品/锚点/最终指令）
const UDSD_BUILD_DEPLOY_DEBUG = false

// 联合基地战术支援可用维度。建筑空投、地层/油藏撕裂器等“主世界限定道具”
// 仍保留各自原有的硬限制；这里只供空袭、火力支援和空降增援使用。
const UDSD_TACTICAL_SUPPORT_DIMENSIONS = [
    'minecraft:overworld',
    'udsd_sporefield:udsd_sporefield'
];

function udsdTacticalSupportDimension(level) {
    if (!level) return null;
    let dimension = String(level.dimension);
    return UDSD_TACTICAL_SUPPORT_DIMENSIONS.includes(dimension)
        ? dimension
        : null;
}

// 建筑凭证右键部署冷却（tick）：结构生成较重，连续使用会造成卡顿
const UDSD_BUILD_DEPLOY_COOLDOWN_TICKS = 60   // 3 秒
// [DSH-Agent] 2026-09-24 改6次 —— 本文件改动位置：
//   ① 上方两个常量、BUILDINGS 分支的锚点读取/部署派发/冷却、以及"用掉一个凭证后剩余叠数一并解绑"；
//   ② BUILDINGS 分支最前面的【只能在主世界空投】守卫；
//   ③ 统一输出前缀：空投建筑（[基地指挥部]×18）、空袭与增援（[指挥部]×9、[炮兵连]×2）、
//      制导提示（[激光制导]×4）全部改为 [联合基地]；11.2 节旧绑定实现已整段注释停用。
//   ④ 军团控制凭证（undead_killall / undead_highlight / undead_stop）三条成功提示的前缀
//      [系统] → [联合基地]（保留各自原有的 §4/§e/§8 颜色）；其余前缀一律未动。
//   ⑤（已回退）曾加过"新空投建筑缺模板/预览几何"的服务端自检与离线工具提示；
//   ⑥ 2026-09-25：【回退预览相关功能】—— BUILDINGS 表移回右键处理器内（不再对外暴露）、
//      删除 global.UDSD_BTP_DEPLOY_TEMPLATES 与 udsdBtpCheck/udsdBtpWarn 调用；
//      预览与预览文件改由纯客户端模组 udsd_preview 负责，服务端只保留部署与绑定。

// 新增预制设施。普通右键与任务按钮都核验当前凭证，不把任意模板名或指令交给玩家。
const UDSD_PREFAB_SPECS = {
    "kubejs:mek_melon_power_plant_token": {"id": "mek_melon_power_plant", "rx": 29, "rz": 21, "low": -3, "high": 19, "centerBusy": false, "probes": [[-23, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [23, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-25, 0, -17, "minecraft:polished_deepslate"], [-25, 0, 17, "minecraft:polished_deepslate"], [25, 0, -17, "minecraft:polished_deepslate"], [25, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-25, 15, -11, "create_tank_defenses:steel_armor_block"], [-25, 15, 11, "create_tank_defenses:steel_armor_block"], [19, 15, -17, "create_tank_defenses:steel_armor_block"], [19, 15, 17, "create_tank_defenses:steel_armor_block"], [0, 16, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "MEK瓜聚变中心", "tier": 1, "notes": "P 接外电，持续供应园艺玻璃罩、水泵和瓜处理线。E 只输出八台燃气发电机的电。S 桶取 12 套物资，绿格放园艺玻璃罩，中层出料口对准物流管。每罩放一份泥土、西瓜种子和基片。基片自动回送。"},
    "kubejs:armored_hall_32_token": {"id": "armored_hall_32", "rx": 19, "rz": 19, "low": 0, "high": 34, "centerBusy": false, "span": 32, "probes": [[-16, 0, -16, "minecraft:polished_deepslate"], [15, 0, 15, "minecraft:polished_deepslate"], [-18, 0, -18, "create_tank_defenses:steel_armor_block"], [-18, 0, 17, "create_tank_defenses:steel_armor_block"], [17, 0, -18, "create_tank_defenses:steel_armor_block"], [17, 0, 17, "create_tank_defenses:steel_armor_block"], [0, 0, 0, "minecraft:cyan_concrete"], [-18, 33, -18, "create_tank_defenses:steel_armor_block"], [-18, 33, 17, "create_tank_defenses:steel_armor_block"], [17, 33, -18, "create_tank_defenses:steel_armor_block"], [17, 33, 17, "create_tank_defenses:steel_armor_block"], [0, 33, 0, "minecraft:cyan_concrete"]], "title": "装甲厂房模块 · 32×32", "tier": 1, "notes": "净空 32×32×32。首层吸附区块网格，续建时站在屋顶中央凸起的釉陶上，使用未绑定的同规格凭证，每次升高 34 格。黄框为 3×3 电梯井。拆开墙内色条盖板可接预埋线缆，勿封堵顶部通风口。"},
    "kubejs:armored_hall_48_token": {"id": "armored_hall_48", "rx": 27, "rz": 27, "low": 0, "high": 34, "centerBusy": false, "span": 48, "probes": [[-24, 0, -24, "minecraft:polished_deepslate"], [23, 0, 23, "minecraft:polished_deepslate"], [-26, 0, -26, "create_tank_defenses:steel_armor_block"], [-26, 0, 25, "create_tank_defenses:steel_armor_block"], [25, 0, -26, "create_tank_defenses:steel_armor_block"], [25, 0, 25, "create_tank_defenses:steel_armor_block"], [0, 0, 0, "minecraft:orange_concrete"], [-26, 33, -26, "create_tank_defenses:steel_armor_block"], [-26, 33, 25, "create_tank_defenses:steel_armor_block"], [25, 33, -26, "create_tank_defenses:steel_armor_block"], [25, 33, 25, "create_tank_defenses:steel_armor_block"], [0, 33, 0, "minecraft:orange_concrete"]], "title": "装甲厂房模块 · 48×48", "tier": 1, "notes": "净空 48×48×32。首层吸附区块网格，续建时站在屋顶中央凸起的釉陶上，使用未绑定的同规格凭证，每次升高 34 格。黄框为 3×3 电梯井。拆开墙内色条盖板可接预埋线缆，勿封堵顶部通风口。"},
    "kubejs:mek_triple_ore_plant_token": {"id": "mek_triple_ore_plant", "rx": 17, "rz": 11, "low": -1, "high": 16, "centerBusy": false, "span": 0, "probes": [[-11, 2, -4, "create_tank_defenses:washed_steel_armor_block"], [11, 2, 4, "create_tank_defenses:washed_steel_armor_block"], [-15, -1, -5, "minecraft:polished_deepslate"], [-15, -1, 5, "minecraft:polished_deepslate"], [11, -1, -8, "minecraft:polished_deepslate"], [12, -1, 8, "create_tank_defenses:steel_armor_block"], [0, -1, 0, "minecraft:polished_deepslate"], [-15, 10, -5, "create_tank_defenses:steel_snow_armor_block"], [-15, 10, 5, "create_tank_defenses:steel_snow_armor_block"], [11, 9, -5, "minecraft:smooth_quartz"], [11, 9, 5, "minecraft:smooth_quartz"], [-3, 10, 0, "create_tank_defenses:washed_steel_armor_block"]], "title": "MEK三倍矿物处理车间", "tier": 1, "notes": "P 接电，A 桶投原矿石方块，X 桶取锭。电泵自动供水，电解分离机供氧，另一槽排放过量。三倍按适用矿石方块计算，粗矿按实际配方结算。"},
    "kubejs:villager_iron_factory_token": {"id": "villager_iron_factory", "rx": 23, "rz": 18, "low": -1, "high": 26, "centerBusy": false, "span": 0, "probes": [[-17, 2, -11, "create_tank_defenses:washed_steel_armor_block"], [17, 2, 11, "create_tank_defenses:washed_steel_armor_block"], [-17, -1, -16, "minecraft:polished_deepslate"], [-17, 0, 15, "create_tank_defenses:steel_armor_block"], [17, -1, -15, "minecraft:polished_deepslate"], [18, -1, 15, "create_tank_defenses:steel_armor_block"], [0, 0, 0, "create_tank_defenses:washed_steel_armor_block"], [-16, 18, -11, "minecraft:smooth_quartz"], [-16, 18, 11, "minecraft:smooth_quartz"], [16, 18, -11, "create_tank_defenses:ashes_bulletproof_glass"], [16, 18, 11, "create_tank_defenses:ashes_bulletproof_glass"], [0, 19, 0, "create_tank_defenses:washed_steel_armor_block"]], "title": "村民刷铁工厂", "tier": 1, "notes": "远离村庄和其他床部署。S 桶取熔岩桶和 5 枚村民刷怪蛋。将熔岩桶装入对着水槽的发射器，按一次按钮。上层围栏内放 5 名成年村民，关门后让他们睡过一晚，X 桶收铁。开启科技锁时村民蛋需专家或大师权限，也可自行引入村民。"},
    "kubejs:create_ore_starter_token": {"id": "create_ore_starter", "rx": 14, "rz": 11, "low": -2, "high": 20, "centerBusy": false, "span": 0, "probes": [[-8, 2, -4, "create_tank_defenses:washed_steel_armor_block"], [8, 2, 4, "create_tank_defenses:washed_steel_armor_block"], [-12, -1, -5, "minecraft:polished_deepslate"], [-12, -1, 5, "minecraft:polished_deepslate"], [8, -1, -9, "minecraft:polished_deepslate"], [9, -1, 8, "create_tank_defenses:steel_armor_block"], [0, -2, 0, "minecraft:polished_deepslate"], [-12, 14, -5, "create_tank_defenses:steel_snow_armor_block"], [-12, 14, 5, "create_tank_defenses:steel_snow_armor_block"], [8, 12, -5, "create_tank_defenses:ashes_bulletproof_glass"], [9, 11, 8, "create_tank_defenses:steel_armor_block"], [0, 12, 0, "create_tank_defenses:washed_steel_armor_block"]], "title": "机械动力初级倍矿小厂", "tier": 1, "notes": "P 接电，S 桶取启动物资。A 高桶每批投 8 个同种粗矿，B 黄标罐加液态硫酸，C 桶放肥皂，给燃烧室补煤。X 绿标桶收矿粒和返还的肥皂，棕标罐存污水。"},
    "kubejs:create_gel_refinery_token": {"id": "create_gel_refinery", "rx": 22, "rz": 12, "low": -2, "high": 25, "centerBusy": false, "span": 0, "probes": [[-16, 2, -5, "create_tank_defenses:washed_steel_armor_block"], [16, 2, 5, "create_tank_defenses:washed_steel_armor_block"], [-16, 0, -9, "create_tank_defenses:steel_armor_block"], [-16, 0, 9, "create_tank_defenses:steel_armor_block"], [20, -1, -5, "minecraft:polished_deepslate"], [17, -1, 9, "create_tank_defenses:steel_armor_block"], [0, -2, 0, "minecraft:polished_deepslate"], [-12, 23, -1, "create_tank_defenses:steel_snow_armor_block"], [-12, 23, 1, "create_tank_defenses:steel_snow_armor_block"], [19, 20, -2, "minecraft:cyan_concrete"], [19, 20, 2, "minecraft:cyan_concrete"], [-6, 25, 0, "create_tank_defenses:steel_snow_armor_block"]], "title": "机械动力四倍矿凝胶精炼厂", "tier": 1, "notes": "P 接电。A 投同种粗矿，每批 8 个。B 加液态硫酸，C 杂酚油，D 盐水，E 木炭粉，F 红石酸，G 凝固汽油。两座燃烧室分别补燃料，棕标罐排污，X 桶收粉碎粗矿。换矿前清空积料。"},
    "kubejs:create_gravel_iron_token": {"id": "create_gravel_iron", "rx": 17, "rz": 11, "low": -2, "high": 19, "centerBusy": false, "span": 0, "probes": [[-11, 2, -4, "create_tank_defenses:washed_steel_armor_block"], [11, 2, 4, "create_tank_defenses:washed_steel_armor_block"], [-15, -1, -5, "minecraft:polished_deepslate"], [-15, -1, 5, "minecraft:polished_deepslate"], [11, -1, -8, "minecraft:polished_deepslate"], [12, -1, 8, "create_tank_defenses:steel_armor_block"], [0, -2, 0, "minecraft:polished_deepslate"], [-15, 13, -5, "create_tank_defenses:steel_snow_armor_block"], [-15, 13, 5, "create_tank_defenses:steel_snow_armor_block"], [11, 11, -5, "minecraft:smooth_quartz"], [11, 11, 5, "minecraft:smooth_quartz"], [-3, 12, 0, "create_tank_defenses:washed_steel_armor_block"]], "title": "机械动力三联砂砾水洗刷铁厂", "tier": 1, "notes": "P 接电。三条线由水槽刷圆石，动力钻头采集后经石磨和鼓风水洗。各线 X 绿标桶收铁粒和燧石。如需调风向，让风从水槽吹向置物台。"},
    "kubejs:ie_ore_plant_small_token": {"id": "ie_ore_plant_small", "rx": 25, "rz": 17, "low": -1, "high": 22, "centerBusy": false, "span": 0, "probes": [[-19, 2, -10, "create_tank_defenses:washed_steel_armor_block"], [19, 2, 10, "create_tank_defenses:washed_steel_armor_block"], [-19, 0, -14, "create_tank_defenses:steel_armor_block"], [-19, 0, 14, "create_tank_defenses:steel_armor_block"], [19, -1, -16, "create_tank_defenses:steel_armor_block"], [20, -1, 14, "create_tank_defenses:steel_armor_block"], [0, -1, 0, "minecraft:polished_deepslate"], [-17, 14, -9, "minecraft:smooth_quartz"], [-17, 14, 9, "minecraft:smooth_quartz"], [23, 16, -5, "create_tank_defenses:steel_snow_armor_block"], [23, 16, 5, "create_tank_defenses:steel_snow_armor_block"], [-9, 21, 0, "create_tank_defenses:steel_snow_armor_block"]], "title": "沉浸工程四倍矿加工厂", "tier": 1, "notes": "断电后从 S 桶取工程师锤，站在黄标面朝机器成型。灌装机敲中央传送带，电解池敲近身底层中央科技工程块。P 接电。A 投同种粗矿，B 硫酸，C 杂酚油，D 盐水，E 硫粉，F 焦炭粉，G 钢粒，H 补焦炭粉。先备辅料再投矿，建议每批 24 个。及时排废液和烟气。电弧炉敲炼药锅，成型后补出锭桶并装入三根石墨电极。"},
    "kubejs:ie_ore_plant_full_token": {"id": "ie_ore_plant_full", "rx": 45, "rz": 17, "low": -1, "high": 29, "centerBusy": false, "span": 0, "probes": [[-39, 2, -10, "create_tank_defenses:washed_steel_armor_block"], [39, 2, 10, "create_tank_defenses:washed_steel_armor_block"], [-39, 0, -14, "create_tank_defenses:steel_armor_block"], [-39, 0, 14, "create_tank_defenses:steel_armor_block"], [39, -1, -16, "create_tank_defenses:steel_armor_block"], [40, -1, 14, "create_tank_defenses:steel_armor_block"], [0, -1, 0, "minecraft:polished_deepslate"], [-42, 24, -2, "minecraft:yellow_concrete"], [-42, 24, 2, "minecraft:yellow_concrete"], [39, 21, -11, "create_tank_defenses:ashes_bulletproof_glass"], [39, 21, 11, "create_tank_defenses:ashes_bulletproof_glass"], [-7, 29, 0, "create_tank_defenses:steel_snow_armor_block"]], "title": "沉浸工业六倍矿联合工厂", "tier": 1, "notes": "断电后从 S 桶取工程师锤，站在黄标面朝机器成型。灌装机敲中央传送带，电解池敲近身底层中央科技工程块。P 接电。A 投同种粗矿，B 硫酸，C 杂酚油，D 盐水，E 硫粉，F 焦炭粉，G 钢粒，H 补焦炭粉。先备辅料再投矿，建议每批 24 个。及时排废液和烟气。J 加热水，K 加蒸馏水。精炼厂装银板，L 罐预置 100 mB 石脑油循环。冲压机装九合一压缩模具收锭。"},
    "kubejs:surface_bunker_token": {"id": "surface_bunker", "rx": 22, "rz": 21, "low": -3, "high": 15, "centerBusy": false, "probes": [[-16, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [16, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-18, 0, -17, "minecraft:polished_deepslate"], [-18, 0, 17, "minecraft:polished_deepslate"], [18, 0, -17, "minecraft:polished_deepslate"], [18, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-18, 11, -11, "create_tank_defenses:steel_armor_block"], [-18, 11, 11, "create_tank_defenses:steel_armor_block"], [12, 11, -17, "create_tank_defenses:steel_armor_block"], [12, 11, 17, "create_tank_defenses:steel_armor_block"], [0, 11, 0, "create_tank_defenses:steel_snow_armor_block"]], "title": "全封闭地面避难所", "tier": 1, "notes": "S 桶取脉冲净化仓、净化塔和孢子吸纳器。净化仓放大厅绿格，其余两台沿梯送上屋顶绿格，上方留空。"},
    "kubejs:field_hospital_token": {"id": "field_hospital", "rx": 22, "rz": 21, "low": -3, "high": 17, "centerBusy": false, "probes": [[-16, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [16, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-18, 0, -17, "minecraft:polished_deepslate"], [-18, 0, 17, "minecraft:polished_deepslate"], [18, 0, -17, "minecraft:polished_deepslate"], [18, 0, 17, "minecraft:polished_deepslate"], [0, -1, 0, "minecraft:polished_deepslate"], [-18, 13, -11, "create_tank_defenses:steel_armor_block"], [-18, 13, 11, "create_tank_defenses:steel_armor_block"], [12, 13, -17, "create_tank_defenses:steel_armor_block"], [12, 13, 17, "create_tank_defenses:steel_armor_block"], [0, 13, 0, "minecraft:red_concrete"]], "title": "战地野战医院", "tier": 1, "notes": "P 接电。Q 桶取净化设备，脉冲净化仓放大厅绿格，净化塔和吸纳器放屋顶绿格。S 桶取酿药物资，A 桶放地狱疣，B 桶放闪烁西瓜片，C 罐补熔岩。踩板喷淋 1 再生、2 瞬间治疗、3 夜视、4 水下呼吸、5 迅捷。各预装 1000 mB，2 自动补液，其余从同号储罐补液。"},
    "kubejs:vehicle_maintenance_center_token": {"id": "vehicle_maintenance_center", "rx": 24, "rz": 22, "low": -3, "high": 19, "centerBusy": false, "probes": [[-18, 2, -14, "create_tank_defenses:steel_snow_armor_block"], [18, 2, 14, "create_tank_defenses:steel_snow_armor_block"], [-20, 0, -18, "minecraft:polished_deepslate"], [-20, 0, 18, "minecraft:polished_deepslate"], [20, 0, -18, "minecraft:polished_deepslate"], [20, 0, 18, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:polished_deepslate"], [-20, 15, -12, "create_tank_defenses:steel_armor_block"], [-20, 15, 12, "create_tank_defenses:steel_armor_block"], [14, 15, -18, "create_tank_defenses:steel_armor_block"], [14, 15, 18, "create_tank_defenses:steel_armor_block"], [0, 16, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "前线载具维护中心", "tier": 1, "notes": "S 桶取修复泡沫发生器，替换四个绿格。各工位 P 立方接电，橙台储油。充电站和物品接口按车型放置，配件可存入邻桶。"},
    "kubejs:thermoelectric_plant_token": {"id": "thermoelectric_plant", "rx": 22, "rz": 22, "low": -3, "high": 18, "centerBusy": false, "probes": [[-16, 2, -14, "create_tank_defenses:steel_snow_armor_block"], [16, 2, 14, "create_tank_defenses:steel_snow_armor_block"], [-18, 0, -18, "minecraft:polished_deepslate"], [-18, 0, 18, "minecraft:polished_deepslate"], [18, 0, -18, "minecraft:polished_deepslate"], [18, 0, 18, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-18, 14, -12, "create_tank_defenses:steel_armor_block"], [-18, 14, 12, "create_tank_defenses:steel_armor_block"], [12, 14, -18, "create_tank_defenses:steel_armor_block"], [12, 14, 18, "create_tank_defenses:steel_armor_block"], [-3, 15, -3, "create_tank_defenses:steel_armor_block"]], "title": "热电发生器阵列", "tier": 1, "notes": "四组共 100 台热电发生器，蓝冰和岩浆块形成温差。沿中央通道找到 E 立方，从正面取电。首次启动等待热电重新计算。"},
    "kubejs:solar_array_token": {"id": "solar_array", "rx": 17, "rz": 16, "low": -1, "high": 7, "centerBusy": false, "probes": [[-15, 2, -12, "minecraft:light_blue_concrete"], [15, 2, 12, "minecraft:light_blue_concrete"], [-15, 0, -13, "create_tank_defenses:washed_steel_armor_block"], [-15, 0, 13, "create_tank_defenses:washed_steel_armor_block"], [14, 0, -14, "create_tank_defenses:washed_steel_armor_block"], [14, 0, 14, "create_tank_defenses:washed_steel_armor_block"], [0, 0, 0, "alexscaves:radon_lamp_white"], [-15, 6, -14, "create_tank_defenses:steel_armor_block"], [-15, 6, 14, "create_tank_defenses:steel_armor_block"], [15, 6, -14, "create_tank_defenses:steel_armor_block"], [15, 6, 14, "create_tank_defenses:steel_armor_block"]], "title": "高级太阳能阵列", "tier": 1, "notes": "S 桶取 30 台高级太阳能发电机。逐台放在黄条之间的电缆上，上方保留净空。两只 E 立方正面输出。"},
    "kubejs:bio_reactor_plant_token": {"id": "bio_reactor_plant", "rx": 22, "rz": 22, "low": -3, "high": 19, "centerBusy": true, "probes": [[-16, 2, -14, "create_tank_defenses:steel_snow_armor_block"], [16, 2, 14, "create_tank_defenses:steel_snow_armor_block"], [-18, 0, -18, "minecraft:polished_deepslate"], [-18, 0, 18, "minecraft:polished_deepslate"], [18, 0, -18, "minecraft:polished_deepslate"], [18, 0, 18, "minecraft:polished_deepslate"], [0, -1, 0, "minecraft:polished_deepslate"], [-18, 15, -12, "create_tank_defenses:steel_armor_block"], [-18, 15, 12, "create_tank_defenses:steel_armor_block"], [12, 15, -18, "create_tank_defenses:steel_armor_block"], [12, 15, 18, "create_tank_defenses:steel_armor_block"], [0, 15, 1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "生物反应堆厂房", "tier": 1, "notes": "P 接外电，持续供应园艺玻璃罩、粉碎机和水泵。E 只输出生物发电机的电。上平台从 S 桶取 4 套园艺玻璃罩、泥土和胡萝卜，在紧邻漏斗的绿格放罩，中层出料口对准漏斗。每罩放一份泥土和胡萝卜。"},
    "kubejs:diesel_generator_plant_token": {"id": "diesel_generator_plant", "rx": 22, "rz": 21, "low": -3, "high": 19, "centerBusy": false, "probes": [[-16, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [16, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-18, 0, -17, "minecraft:polished_deepslate"], [-18, 0, 17, "minecraft:polished_deepslate"], [18, 0, -17, "minecraft:polished_deepslate"], [18, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-18, 14, -11, "create_tank_defenses:steel_armor_block"], [-18, 14, 11, "create_tank_defenses:steel_armor_block"], [12, 14, -17, "create_tank_defenses:steel_armor_block"], [12, 14, 17, "create_tank_defenses:steel_armor_block"], [-5, 19, 4, "create_tank_defenses:steel_armor_block"]], "title": "柴油发电机厂房", "tier": 1, "notes": "S 桶取工程师锤，从发电机模块露出的一侧敲第二层中央模块。两只 A 罐各供一列兼容柴油，E 立方输出。"},
    "kubejs:create_mineral_workshop_token": {"id": "create_mineral_workshop", "rx": 22, "rz": 22, "low": -3, "high": 19, "centerBusy": false, "probes": [[-16, 2, -14, "create_tank_defenses:steel_snow_armor_block"], [16, 2, 14, "create_tank_defenses:steel_snow_armor_block"], [-18, 0, -18, "minecraft:polished_deepslate"], [-18, 0, 18, "minecraft:polished_deepslate"], [18, 0, -18, "minecraft:polished_deepslate"], [18, 0, 18, "minecraft:polished_deepslate"], [-3, -1, 2, "minecraft:polished_deepslate"], [-18, 15, -12, "create_tank_defenses:steel_armor_block"], [-18, 15, 12, "create_tank_defenses:steel_armor_block"], [12, 15, -18, "create_tank_defenses:steel_armor_block"], [12, 15, 18, "create_tank_defenses:steel_armor_block"], [0, 15, 1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "机械合成车间", "tier": 1, "notes": "双线独立投料，P 接电，S 桶取启动物资。A 高桶每批投 8 个同种粗矿，B 黄标罐加液态硫酸，C 桶放肥皂，给燃烧室补煤。X 绿标桶收矿粒和返还的肥皂，棕标罐存污水。"},
    "kubejs:munitions_factory_token": {"id": "munitions_factory", "rx": 23, "rz": 21, "low": -3, "high": 18, "centerBusy": false, "probes": [[-17, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [17, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-19, 0, -17, "minecraft:polished_deepslate"], [-19, 0, 17, "minecraft:polished_deepslate"], [19, 0, -17, "minecraft:polished_deepslate"], [19, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-19, 14, -11, "create_tank_defenses:steel_armor_block"], [-19, 14, 11, "create_tank_defenses:steel_armor_block"], [13, 14, -17, "create_tank_defenses:steel_armor_block"], [13, 14, 17, "create_tank_defenses:steel_armor_block"], [0, 15, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "全自动军工材料厂", "tier": 1, "notes": "P 接电。LA 至 LE 为独立产线，LE 依靠随机刻生长。IN 是原料桶，OUT 或绿标桶取成品。投料字母和产线对照见部署任务。"},
    "kubejs:ammo_assembly_line_token": {"id": "ammo_assembly_line", "rx": 23, "rz": 21, "low": -3, "high": 18, "centerBusy": false, "probes": [[-17, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [17, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-19, 0, -17, "minecraft:polished_deepslate"], [-19, 0, 17, "minecraft:polished_deepslate"], [19, 0, -17, "minecraft:polished_deepslate"], [19, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-19, 14, -11, "create_tank_defenses:steel_armor_block"], [-19, 14, 11, "create_tank_defenses:steel_armor_block"], [13, 14, -17, "create_tank_defenses:steel_armor_block"], [13, 14, 17, "create_tank_defenses:steel_armor_block"], [0, 15, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "弹药组装流水线", "tier": 1, "notes": "P 接电。L01 至 L05 各自投料，前四线出盒，重型散装。S 仅作备用存储。IN 是原料桶，OUT 或绿标桶取成品。字母对照见部署任务。"},
    "kubejs:large_ammo_factory_token": {"id": "large_ammo_factory", "rx": 23, "rz": 21, "low": -3, "high": 25, "centerBusy": false, "probes": [[-17, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [17, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-19, 0, -17, "minecraft:polished_deepslate"], [-19, 0, 17, "minecraft:polished_deepslate"], [19, 0, -17, "minecraft:polished_deepslate"], [19, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:polished_andesite"], [-19, 21, -11, "create_tank_defenses:steel_armor_block"], [-19, 21, 11, "create_tank_defenses:steel_armor_block"], [13, 21, -17, "create_tank_defenses:steel_armor_block"], [13, 21, 17, "create_tank_defenses:steel_armor_block"], [0, 22, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "大口径弹药工厂", "tier": 1, "notes": "两层共用 P 电源，沿 UP 梯上楼。L01 至 L11 在一层，L12 至 L29 在二层。IN 是原料桶，OUT 或绿标桶取成品。S 备用存储。中间件自行转运，字母对照见部署任务。"},
    "kubejs:infantry_demolition_factory_token": {"id": "infantry_demolition_factory", "rx": 23, "rz": 21, "low": -3, "high": 18, "centerBusy": false, "probes": [[-17, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [17, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-19, 0, -17, "minecraft:polished_deepslate"], [-19, 0, 17, "minecraft:polished_deepslate"], [19, 0, -17, "minecraft:polished_deepslate"], [19, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:polished_andesite"], [-19, 14, -11, "create_tank_defenses:steel_armor_block"], [-19, 14, 11, "create_tank_defenses:steel_armor_block"], [13, 14, -17, "create_tank_defenses:steel_armor_block"], [13, 14, 17, "create_tank_defenses:steel_armor_block"], [0, 15, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "单兵爆破装备工厂", "tier": 1, "notes": "P 接电。L01 至 L06 为成品，L07 至 L10 为中间件。IN 是原料桶，OUT 或绿标桶取成品。S 为预留位或备用桶，中间件自行转运。字母对照见部署任务。"},
    "kubejs:landmine_factory_token": {"id": "landmine_factory", "rx": 23, "rz": 21, "low": -3, "high": 18, "centerBusy": false, "probes": [[-17, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [17, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-19, 0, -17, "minecraft:polished_deepslate"], [-19, 0, 17, "minecraft:polished_deepslate"], [19, 0, -17, "minecraft:polished_deepslate"], [19, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:polished_andesite"], [-19, 14, -11, "create_tank_defenses:steel_armor_block"], [-19, 14, 11, "create_tank_defenses:steel_armor_block"], [13, 14, -17, "create_tank_defenses:steel_armor_block"], [13, 14, 17, "create_tank_defenses:steel_armor_block"], [0, 15, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "地雷工厂", "tier": 1, "notes": "P 接电。L01 至 L05 为成品，L06 至 L12 为中间件，钨锭需外供。IN 是原料桶，OUT 或绿标桶取成品。中间件自行转运，字母对照见部署任务。"},
    "kubejs:turbine_power_center_token": {"id": "turbine_power_center", "rx": 27, "rz": 21, "low": -3, "high": 25, "centerBusy": false, "probes": [[-22, 2, -19, "create_tank_defenses:steel_armor_block"], [22, 2, 19, "create_tank_defenses:steel_armor_block"], [-24, -2, -18, "minecraft:polished_deepslate"], [-24, -2, 18, "minecraft:polished_deepslate"], [24, -2, -18, "minecraft:polished_deepslate"], [24, -2, 18, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-27, 18, -18, "minecraft:light_blue_concrete"], [-27, 18, 18, "minecraft:light_blue_concrete"], [24, 18, -21, "minecraft:light_blue_concrete"], [24, 18, 21, "minecraft:light_blue_concrete"], [-5, 18, 0, "minecraft:light_blue_concrete"]], "title": "涡轮发电中心", "tier": 2, "notes": "A 接外部蒸汽，B 回水，E 从感应矩阵取电。R1 外送回水，R2 回锅炉，拉杆亮起即断开。启用内置锅炉时断开 R1 并接通 R2，C 补水，D 接热导线或用 F 输入过热冷却剂、G 回收冷却剂。矩阵内仅有基础感应元件和供应器各一个。"},
    "kubejs:fissile_fuel_factory_token": {"id": "fissile_fuel_factory", "rx": 21, "rz": 19, "low": -3, "high": 22, "centerBusy": false, "probes": [[-16, 2, -17, "create_tank_defenses:steel_armor_block"], [16, 2, 17, "create_tank_defenses:steel_armor_block"], [-18, -2, -16, "minecraft:polished_deepslate"], [-18, -2, 16, "minecraft:polished_deepslate"], [18, -2, -16, "minecraft:polished_deepslate"], [18, -2, 16, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-21, 15, -16, "minecraft:lime_concrete"], [-21, 15, 16, "minecraft:lime_concrete"], [18, 15, -19, "minecraft:lime_concrete"], [18, 15, 19, "minecraft:lime_concrete"], [-5, 15, 0, "minecraft:lime_concrete"]], "title": "裂变燃料工厂", "tier": 2, "notes": "P 接电。S 桶取同位素离心机，放在黄格两管之间，正面朝 X 罐。A 投硫粉或硫磺粉，B 投氟石矿石或氟石粉，也可改从 C 直投氟石。D 投铀矿石或每份 3 个粗铀，也可改从 E 直投铀锭。自动取水，X 罐输出裂变燃料。"},
    "kubejs:mek_brine_center_token": {"id": "mek_brine_center", "rx": 25, "rz": 23, "low": -3, "high": 29, "centerBusy": false, "probes": [[-20, 2, -21, "create_tank_defenses:steel_armor_block"], [20, 2, 21, "create_tank_defenses:steel_armor_block"], [-22, -2, -20, "minecraft:polished_deepslate"], [-22, -2, 20, "minecraft:polished_deepslate"], [22, -2, -20, "minecraft:polished_deepslate"], [22, -2, 20, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-25, 12, -20, "minecraft:cyan_concrete"], [-25, 12, 20, "minecraft:cyan_concrete"], [22, 12, -23, "minecraft:cyan_concrete"], [22, 12, 23, "minecraft:cyan_concrete"], [-2, 12, -1, "create_tank_defenses:steel_armor_block"]], "title": "MEK卤水处理中心", "tier": 1, "notes": "P 接电，沿 UP 梯上层。逐塔从 CTRL 旁取控制器，拆桶后原位安装。T01 至 T06 自动抽水制卤，B 罐取卤水，C 桶收盐，D 罐取钠，E 罐取氯。T07、T08、T09 的 IN 罐分别加盐水、砂砾浆液、粘稠岩浆，一层同号 OUT 罐分别取液态锂、加热砂砾浆液和岩浆。T07 可从 LINK 旁桶取管，补上青标缺口分取盐水。"},
    "kubejs:create_brine_workshop_token": {"id": "create_brine_workshop", "rx": 19, "rz": 17, "low": -3, "high": 21, "centerBusy": false, "probes": [[-14, 2, -15, "create_tank_defenses:steel_armor_block"], [14, 2, 15, "create_tank_defenses:steel_armor_block"], [-16, -2, -14, "minecraft:polished_deepslate"], [-16, -2, 14, "minecraft:polished_deepslate"], [16, -2, -14, "minecraft:polished_deepslate"], [16, -2, 14, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-19, 14, -14, "minecraft:orange_concrete"], [-19, 14, 14, "minecraft:orange_concrete"], [16, 14, -17, "minecraft:orange_concrete"], [16, 14, 17, "minecraft:orange_concrete"], [-5, 14, 0, "minecraft:orange_concrete"]], "title": "机械动力卤水工坊", "tier": 1, "notes": "P 接电，S 桶取启动物资。A 桶补坚固板，B 桶补烈焰蛋糕。W 自动供水，机械手自动续火，R 回投坚固板。打开 D 拉杆在 C 罐存卤水，关闭后经 G 气化结晶，X 桶取盐。"},
    "kubejs:blaze_cake_factory_token": {"id": "blaze_cake_factory", "rx": 17, "rz": 15, "low": -3, "high": 19, "centerBusy": false, "probes": [[-12, 2, -13, "create_tank_defenses:steel_armor_block"], [12, 2, 13, "create_tank_defenses:steel_armor_block"], [-14, -2, -12, "minecraft:polished_deepslate"], [-14, -2, 12, "minecraft:polished_deepslate"], [14, -2, -12, "minecraft:polished_deepslate"], [14, -2, 12, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-17, 12, -12, "minecraft:red_concrete"], [-17, 12, 12, "minecraft:red_concrete"], [14, 12, -15, "minecraft:red_concrete"], [14, 12, 15, "minecraft:red_concrete"], [-5, 12, 0, "minecraft:red_concrete"]], "title": "烈焰蛋糕工厂", "tier": 1, "notes": "P 接电，沿 UP 台阶登上投料台。A 桶投鸡蛋，B 桶投糖，C 桶投余烬面粉，D 罐注岩浆。每块耗 250 mB 岩浆，X 桶收烈焰蛋糕。"},
    "kubejs:arc_steel_plant_token": {"id": "arc_steel_plant", "rx": 21, "rz": 17, "low": -3, "high": 18, "centerBusy": false, "probes": [[-16, 2, -15, "create_tank_defenses:steel_armor_block"], [16, 2, 15, "create_tank_defenses:steel_armor_block"], [-16, 2, 15, "create_tank_defenses:steel_armor_block"], [16, 2, -15, "create_tank_defenses:steel_armor_block"], [0, 4, -15, "create_tank_defenses:steel_armor_block"], [0, 10, 14, "create_tank_defenses:steel_armor_block"], [-18, -2, -14, "minecraft:polished_deepslate"], [18, -2, 14, "minecraft:polished_deepslate"]], "title": "电弧炼钢厂", "tier": 2, "notes": "从 KIT 桶取工程师锤、三根石墨电极和一个木桶。站在各黄标处面向设备，依次右击 01 高级焦炉中层正中强化焦炉砖、02 粉碎机中层正中钢栅栏、03 电弧炉底部炼药锅。成型后将木桶放在炼药锅紧邻的绿标上接钢，给电弧炉装三根电极。向 P 接电，再向 COAL、IRON 桶分别投入煤炭、铁锭。焦煤自动粉碎，焦煤粉进入添加剂口。SLAG 桶回收矿渣，OIL 两罐回收杂酚油。及时清空产物、补换电极。"},
    "kubejs:mek_steel_workshop_token": {"id": "mek_steel_workshop", "rx": 11, "rz": 9, "low": -3, "high": 16, "centerBusy": false, "probes": [[-6, 2, -7, "create_tank_defenses:steel_armor_block"], [6, 2, 7, "create_tank_defenses:steel_armor_block"], [-6, 2, 7, "create_tank_defenses:steel_armor_block"], [6, 2, -7, "create_tank_defenses:steel_armor_block"], [0, 4, -7, "create_tank_defenses:steel_armor_block"], [0, 8, 6, "create_tank_defenses:steel_armor_block"], [-8, -2, -6, "minecraft:polished_deepslate"], [8, -2, 6, "minecraft:polished_deepslate"]], "title": "MEK炼钢厂", "tier": 1, "notes": "P 接电。A 桶投铁锭，B 桶投煤炭或木炭。富集碳经分拣机逐件轮送给三台冶金灌注机，炉后 X 桶取钢锭。首次投 1 铁锭配 6 份煤炭或木炭，或 4 铁锭配 15 份。余碳留在机内，后续按需补料。"},
    "kubejs:fungal_material_recovery_token": {"id": "fungal_material_recovery", "rx": 21, "rz": 18, "low": -3, "high": 20, "centerBusy": false, "probes": [[-16, 2, -16, "create_tank_defenses:steel_armor_block"], [16, 2, 16, "create_tank_defenses:steel_armor_block"], [-16, 2, 16, "create_tank_defenses:steel_armor_block"], [16, 2, -16, "create_tank_defenses:steel_armor_block"], [0, 4, -16, "create_tank_defenses:steel_armor_block"], [0, 12, 15, "create_tank_defenses:steel_armor_block"], [-18, -2, -15, "minecraft:polished_deepslate"], [18, -2, 15, "minecraft:polished_deepslate"]], "title": "真菌材料回收中心", "tier": 2, "notes": "FE IN 接电，FE OUT 单独输出。A 上桶投感染部位或聚合生物质，下桶收随机矿粉。B 每份感染部位制一个酸蚀孢子晶簇，HCL 罐加 100 mB 液态盐酸，也可在 BRINE 罐供 1000 mB 卤水自动制酸。保留反应室能量升级。B 缓存默认送富集仓制氟石，开启拉杆可留存晶簇，转投 A 可得随机矿物碎块。C 投腐生质，缓存可直接取生物燃料，关闭拉杆向发电机供料。两处拉杆均为通电锁料。"},
    "kubejs:bauxite_synthesis_plant_token": {"id": "bauxite_synthesis_plant", "rx": 19, "rz": 17, "low": -3, "high": 21, "centerBusy": false, "probes": [[-14, 2, -15, "create_tank_defenses:steel_armor_block"], [14, 2, 15, "create_tank_defenses:steel_armor_block"], [-14, 2, 15, "create_tank_defenses:steel_armor_block"], [14, 2, -15, "create_tank_defenses:steel_armor_block"], [0, 4, -15, "create_tank_defenses:steel_armor_block"], [0, 13, 14, "create_tank_defenses:steel_armor_block"], [-16, -2, -14, "minecraft:polished_deepslate"], [16, -2, 14, "minecraft:polished_deepslate"]], "title": "铝土矿合成工厂", "tier": 2, "notes": "00 基础能量立方接电。每份按编号投料，01 硫粉 5，02 泥土 48，03 小麦 48，04 秽岩 32 或红砂岩 64，05 另投小麦 4。工厂自动取水、制酸、制泥和灌注。06 绿标桶取 1 份粗铝。"},
    "kubejs:small_medium_ammo_factory_token": {"id": "small_medium_ammo_factory", "rx": 23, "rz": 21, "low": -3, "high": 18, "centerBusy": false, "probes": [[-17, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [17, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-19, 0, -17, "minecraft:polished_deepslate"], [-19, 0, 17, "minecraft:polished_deepslate"], [19, 0, -17, "minecraft:polished_deepslate"], [19, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "alexscaves:radon_lamp_white"], [-19, 14, -11, "create_tank_defenses:steel_armor_block"], [-19, 14, 11, "create_tank_defenses:steel_armor_block"], [13, 14, -17, "create_tank_defenses:steel_armor_block"], [13, 14, 17, "create_tank_defenses:steel_armor_block"], [0, 15, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "中小口径弹药工厂", "tier": 1, "notes": "P 接电。L01 至 L08 分四排独立运行。IN 是原料桶，OUT 或绿标桶取成品。投料字母和产线对照见部署任务。"},
    "kubejs:oil_refinery_plant_token": {"id": "oil_refinery_plant", "rx": 26, "rz": 23, "low": -3, "high": 38, "centerBusy": false, "probes": [[-20, 2, -15, "create_tank_defenses:steel_snow_armor_block"], [20, 2, 15, "create_tank_defenses:steel_snow_armor_block"], [-22, 0, -19, "minecraft:polished_deepslate"], [-22, 0, 19, "minecraft:polished_deepslate"], [22, 0, -19, "minecraft:polished_deepslate"], [22, 0, 19, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-22, 30, -13, "create_tank_defenses:steel_armor_block"], [-22, 30, 13, "create_tank_defenses:steel_armor_block"], [16, 30, -19, "create_tank_defenses:steel_armor_block"], [16, 30, 19, "create_tank_defenses:steel_armor_block"], [-5, 38, -4, "create_tank_defenses:steel_snow_armor_block"]], "title": "原油精炼中心", "tier": 2, "notes": "先断电。S 桶取工程师锤，面向黄标工位敲第二层。蒸馏塔敲红石工程块，焦炭塔敲中央混凝土，高压精炼装置敲中央重型工程块。P 接电，A 加普通原油，B 加重质原油，C 补水，X 取柴油。及时取出馏分、硫与焦。"},
    "kubejs:ore_processing_plant_token": {"id": "ore_processing_plant", "rx": 26, "rz": 20, "low": -3, "high": 18, "centerBusy": true, "probes": [[-20, 2, -12, "create_tank_defenses:steel_snow_armor_block"], [20, 2, 12, "create_tank_defenses:steel_snow_armor_block"], [-22, 0, -16, "minecraft:polished_deepslate"], [-22, 0, 16, "minecraft:polished_deepslate"], [22, 0, -16, "minecraft:polished_deepslate"], [22, 0, 16, "minecraft:polished_deepslate"], [0, 0, 0, "create_tank_defenses:steel_armor_block"], [-22, 14, -10, "create_tank_defenses:steel_armor_block"], [-22, 14, 10, "create_tank_defenses:steel_armor_block"], [16, 14, -16, "create_tank_defenses:steel_armor_block"], [16, 14, 16, "create_tank_defenses:steel_armor_block"], [0, 15, -1, "create_tank_defenses:ashes_bulletproof_glass"]], "title": "MEK矿物处理中心", "tier": 1, "notes": "P 接电，S 桶取辅料。A 投原矿石方块，B 投硫粉，C 投盐，D 投燧石。也可从架上三罐直接补充对应气体。X 桶取锭，换矿前排空浆液。"},
    "kubejs:gas_turbine_plant_token": {"id": "gas_turbine_plant", "rx": 22, "rz": 21, "low": -3, "high": 22, "centerBusy": false, "probes": [[-16, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [16, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-18, 0, -17, "minecraft:polished_deepslate"], [-18, 0, 17, "minecraft:polished_deepslate"], [18, 0, -17, "minecraft:polished_deepslate"], [18, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "minecraft:smooth_stone"], [-18, 14, -11, "create_tank_defenses:steel_armor_block"], [-9, 22, 8, "create_tank_defenses:steel_snow_armor_block"], [12, 14, -17, "create_tank_defenses:steel_armor_block"], [9, 22, 8, "create_tank_defenses:steel_snow_armor_block"], [-5, 22, 4, "create_tank_defenses:steel_snow_armor_block"]], "title": "IT燃气轮机发电厂", "tier": 1, "notes": "S 桶取工程师锤，先从交流发电机外端敲第二层中央轻型工程块，再从涡轮外端敲第二层中央钢块。每组 A 罐加燃料，B 罐排废气。P 接启动电，I 接点火电，点燃后可断开启动电。E 为两组共用的发电输出。"},
    "kubejs:solar_tower_token": {"id": "solar_tower", "rx": 28, "rz": 28, "low": 0, "high": 21, "centerBusy": true, "probes": [[-26, 2, -24, "minecraft:yellow_concrete"], [26, 2, 24, "minecraft:yellow_concrete"], [-26, 0, -25, "create_tank_defenses:washed_steel_armor_block"], [-26, 0, 25, "create_tank_defenses:washed_steel_armor_block"], [25, 0, -26, "create_tank_defenses:washed_steel_armor_block"], [25, 0, 26, "create_tank_defenses:washed_steel_armor_block"], [-4, 0, 0, "minecraft:polished_deepslate"], [-26, 6, -26, "create_tank_defenses:steel_armor_block"], [-26, 6, 26, "create_tank_defenses:steel_armor_block"], [26, 6, -26, "create_tank_defenses:steel_armor_block"], [26, 6, 26, "create_tank_defenses:steel_armor_block"]], "title": "IT太阳能集热塔", "tier": 1, "notes": "S 桶取工程师锤，从中间空隙敲塔基第三层中央轻型工程块。逐面敲 24 座镜架第二层中央银板金属块。A 接水或蒸馏水，X 输出沉浸科技蒸汽。保持露天，与其他集热塔相隔超过 44 格。"},
    "kubejs:fission_reactor_token": {"id": "fission_reactor", "rx": 27, "rz": 21, "low": -3, "high": 22, "centerBusy": false, "probes": [[-21, 2, -13, "create_tank_defenses:steel_snow_armor_block"], [21, 2, 13, "create_tank_defenses:steel_snow_armor_block"], [-23, 0, -17, "minecraft:polished_deepslate"], [-23, 0, 17, "minecraft:polished_deepslate"], [23, 0, -17, "minecraft:polished_deepslate"], [23, 0, 17, "minecraft:polished_deepslate"], [0, 0, 0, "alexscaves:radon_lamp_white"], [-23, 18, -11, "create_tank_defenses:steel_armor_block"], [-23, 18, 11, "create_tank_defenses:steel_armor_block"], [17, 18, -17, "create_tank_defenses:steel_armor_block"], [17, 18, 17, "create_tank_defenses:steel_armor_block"], [0, 22, 0, "create_tank_defenses:washed_steel_armor_block"]], "title": "裂变反应堆厂房", "tier": 2, "notes": "P 单独接电给水泵，E 接涡轮负载，A 罐接裂变燃料。先检查两座多方块、蒸汽管、回水、端口和废料桶。确认满水和持续负载后再低速启动。提高燃耗前自行扩容。"},
    "kubejs:fusion_reactor_token": {"id": "fusion_reactor", "rx": 25, "rz": 22, "low": -3, "high": 20, "centerBusy": true, "probes": [[-19, 2, -14, "create_tank_defenses:steel_snow_armor_block"], [19, 2, 14, "create_tank_defenses:steel_snow_armor_block"], [-21, 0, -18, "minecraft:polished_deepslate"], [-21, 0, 18, "minecraft:polished_deepslate"], [21, 0, -18, "minecraft:polished_deepslate"], [21, 0, 18, "minecraft:polished_deepslate"], [0, 0, 0, "create_tank_defenses:steel_armor_block"], [-21, 16, -12, "create_tank_defenses:steel_armor_block"], [-21, 16, 12, "create_tank_defenses:steel_armor_block"], [15, 16, -18, "create_tank_defenses:steel_armor_block"], [15, 16, 18, "create_tank_defenses:steel_armor_block"], [0, 18, 0, "create_tank_defenses:washed_steel_armor_block"]], "title": "聚变反应堆核心", "tier": 3, "notes": "P 为制氘、制氚和燃料处理供电，I 独立供点火激光，E 输出聚变电力。S 桶取太阳能中子活化器，放在紫色标记处，正面对着反应堆。A 桶投锂粉，B 桶取黑体辐射腔，在化学灌注机充满后从顶部装入。点火前检查滤泵、两路燃料和放大器。"}
};

// 右键和任务指令共用。只在尝试部署时读取状态，不拦截预览、解绑或地基生成器。
function udsdBuildingSupportDenied(player, itemId, clickEvent) {
    let server = player.server;
    let data = server.persistentData;
    let deny = message => {
        player.tell(Text.red(message));
        if (clickEvent) clickEvent.cancel();
        return true;
    };

    // 战时全服停建，包括两种空厂房。战后冷却不属于交战。
    if (data.endgame && data.endgame.active)
        return deny('终局之战进行中，暂时无法部署建筑。');

    // 与 hit.js 的正式袭击判定一致，集结交接最多保留 200 刻宽限。
    let until = Number(data.udsdRaidCountdownLockUntilGameTime || 0);
    let raid = until > 0 && global.udsdThreatNow(server) <= until + 200;
    if (!raid) {
        server.players.forEach(p => {
            if (p.persistentData.getBoolean('activeRaid')) raid = true;
        });
    }
    if (raid) return deny('袭击集结或交战期间，暂时无法部署建筑。');

    // 两种新手小屋和空厂房仅免除每日任务要求，仍受上方战时停建规则约束。
    if (itemId === 'kubejs:starter_hut_rs_token' || itemId === 'kubejs:starter_hut_ae2_token' ||
        itemId === 'kubejs:armored_hall_32_token' || itemId === 'kubejs:armored_hall_48_token')
        return false;
    if (!player.persistentData.getBoolean('lastMissionSuccess'))
        return deny('您最近并未完成联合基地每日任务，工程部拒绝了您的支援请求。');
    return false;
}

// 旧凭证沿用原有权限和高度规则。仅核对固定结构，避开流体、活塞和多方块的动态状态。
const UDSD_LEGACY_PROBES = {"kubejs:starter_hut_ae2_token":{"template":"1beginae2","low":0,"high":14,"rx":16,"rz":15,"evenX":true,"evenZ":true,"probes":[[-8,0,-7,"create_tank_defenses:washed_steel_armor_block"],[-10,0,7,"create_tank_defenses:washed_steel_armor_block"],[5,0,-15,"create_tank_defenses:washed_steel_armor_block"],[9,0,8,"create_tank_defenses:washed_steel_armor_block"],[0,0,0,"create_tank_defenses:steel_armor_block"],[-7,7,-3,"create_tank_defenses:steel_snow_armor_block"],[-7,7,5,"create_tank_defenses:steel_snow_armor_block"],[4,7,-6,"create_tank_defenses:steel_snow_armor_block"],[7,7,5,"create_tank_defenses:steel_snow_armor_block"],[0,9,0,"create_tank_defenses:ashes_bulletproof_glass"]]},
    "kubejs:starter_hut_rs_token":{"template":"1beginrs","low":0,"high":14,"rx":17,"rz":15,"evenX":true,"evenZ":true,"probes":[[-9,0,-6,"create_tank_defenses:washed_steel_armor_block"],[-10,0,7,"create_tank_defenses:washed_steel_armor_block"],[5,0,-15,"create_tank_defenses:washed_steel_armor_block"],[9,0,8,"create_tank_defenses:washed_steel_armor_block"],[0,0,0,"create_tank_defenses:steel_armor_block"],[-7,7,-3,"create_tank_defenses:steel_snow_armor_block"],[-7,7,5,"create_tank_defenses:steel_snow_armor_block"],[4,7,-6,"create_tank_defenses:steel_snow_armor_block"],[7,7,5,"create_tank_defenses:steel_snow_armor_block"],[0,9,0,"create_tank_defenses:ashes_bulletproof_glass"]]},
    "kubejs:early_create_workshop_token":{"template":"1early_create_workshop","low":-7,"high":5,"rx":7,"rz":7,"probes":[[-7,-7,-7,"minecraft:smooth_stone"],[-7,-7,7,"minecraft:smooth_stone"],[7,-7,-7,"minecraft:smooth_stone"],[7,-7,7,"minecraft:smooth_stone"],[0,-7,0,"minecraft:smooth_stone"],[-7,0,-7,"minecraft:smooth_stone"],[-7,0,7,"minecraft:smooth_stone"],[7,0,-7,"minecraft:smooth_stone"],[7,0,7,"minecraft:smooth_stone"],[0,0,0,"minecraft:smooth_stone"]]},
    "kubejs:advanced_fortress_token":{"template":"1advanced_fortress","low":0,"high":21,"rx":15,"rz":18,"probes":[[-15,0,-13,"create_tank_defenses:washed_steel_armor_block"],[-15,0,13,"create_tank_defenses:washed_steel_armor_block"],[15,0,-13,"create_tank_defenses:washed_steel_armor_block"],[15,0,13,"create_tank_defenses:washed_steel_armor_block"],[0,0,0,"create_tank_defenses:titanium_mesa_reinforced_armor_block"],[-7,17,-10,"minecraft:polished_deepslate"],[-7,17,10,"minecraft:polished_deepslate"],[7,17,-10,"minecraft:polished_deepslate"],[7,17,10,"minecraft:polished_deepslate"],[0,17,0,"create_tank_defenses:ashes_bulletproof_glass"]]},
    "kubejs:floating_industrial_platform_token":{"template":"1floating_industrial_platform_token","low":-31,"high":48,"rx":28,"rz":28,"evenX":true,"evenZ":true,"probes":[[-23,10,-3,"minecraft:polished_deepslate"],[-3,10,21,"minecraft:polished_deepslate"],[21,10,-3,"minecraft:polished_deepslate"],[1,10,21,"minecraft:polished_deepslate"],[0,10,0,"create_tank_defenses:ashes_bulletproof_glass"],[-26,45,-25,"create_tank_defenses:washed_steel_armor_block"],[-26,45,24,"create_tank_defenses:washed_steel_armor_block"],[24,45,-26,"create_tank_defenses:washed_steel_armor_block"],[23,45,24,"create_tank_defenses:washed_steel_armor_block"],[0,46,0,"create_tank_defenses:washed_steel_armor_block"]]},
    "kubejs:radar_station_token":{"template":"1radar_station_token","low":-7,"high":32,"rx":39,"rz":25,"evenX":true,"evenZ":true,"probes":[[-28,0,-10,"create_tank_defenses:washed_steel_armor_block"],[-31,0,15,"create_tank_defenses:washed_steel_armor_block"],[28,0,-10,"create_tank_defenses:washed_steel_armor_block"],[30,0,16,"create_tank_defenses:washed_steel_armor_block"],[0,-4,0,"minecraft:gray_concrete"],[-5,27,-9,"create_tank_defenses:steel_snow_armor_block"],[-15,16,9,"minecraft:smooth_quartz"],[5,27,-9,"create_tank_defenses:steel_snow_armor_block"],[15,16,9,"minecraft:smooth_quartz"],[-5,25,-1,"create_tank_defenses:steel_snow_armor_block"]]},
    "kubejs:emp_tower_token":{"template":"1emp_tower_token","low":-4,"high":2,"rx":3,"rz":3,"probes":[[-3,-4,-2,"minecraft:polished_deepslate"],[-3,-4,2,"minecraft:polished_deepslate"],[2,-4,-3,"minecraft:polished_deepslate"],[2,-4,3,"minecraft:polished_deepslate"],[0,-4,0,"minecraft:smooth_stone"],[-3,0,-2,"minecraft:orange_concrete"],[-2,1,2,"minecraft:orange_concrete"],[2,1,-2,"minecraft:orange_concrete"],[2,1,2,"minecraft:orange_concrete"],[-1,1,0,"create_tank_defenses:washed_steel_armor_block"]]},
    "kubejs:laser_defense_tower_token":{"template":"1heavy_laser_defense_tower","low":1,"high":11,"rx":8,"rz":8,"probes":[[-7,1,-7,"create_tank_defenses:steel_armor_block"],[-7,1,7,"create_tank_defenses:steel_armor_block"],[7,1,-7,"create_tank_defenses:steel_armor_block"],[7,1,7,"create_tank_defenses:steel_armor_block"],[-3,1,0,"create_tank_defenses:washed_steel_armor_block"],[-7,7,-3,"create_tank_defenses:steel_armor_block"],[-7,7,3,"create_tank_defenses:steel_armor_block"],[3,7,-7,"create_tank_defenses:steel_armor_block"],[3,7,7,"create_tank_defenses:steel_armor_block"],[-1,10,0,"create_tank_defenses:steel_armor_block"]]},
    "kubejs:xhg_towner_token":{"template":"1xhg_towner","low":1,"high":32,"rx":10,"rz":10,"probes":[[-9,1,-8,"create_tank_defenses:steel_snow_armor_block"],[-9,1,8,"create_tank_defenses:steel_snow_armor_block"],[8,1,-9,"create_tank_defenses:steel_snow_armor_block"],[8,1,9,"create_tank_defenses:steel_snow_armor_block"],[-1,1,0,"create_tank_defenses:steel_ocean_armor_block"],[-1,29,0,"create_tank_defenses:washed_steel_armor_block"],[0,29,-1,"create_tank_defenses:washed_steel_armor_block"],[0,29,1,"create_tank_defenses:washed_steel_armor_block"]]},
    "kubejs:xhg_center_token":{"template":"1xhg_center","low":-3,"high":62,"rx":80,"rz":80,"probes":[[-80,-3,-80,"create_tank_defenses:steel_fortified_armor_block"],[-57,-3,56,"create_tank_defenses:steel_fortified_armor_block"],[56,-3,-57,"create_tank_defenses:steel_fortified_armor_block"],[56,-3,57,"create_tank_defenses:steel_fortified_armor_block"],[0,-3,0,"create_tank_defenses:steel_fortified_armor_block"],[-10,45,-1,"create_tank_defenses:steel_fortified_armor_block"],[-10,45,1,"create_tank_defenses:steel_fortified_armor_block"],[1,45,-10,"create_tank_defenses:steel_fortified_armor_block"],[80,62,80,"minecraft:smooth_stone"],[-1,46,0,"create_tank_defenses:steel_ocean_composite_reactive_armor_block"]]},
    "kubejs:rapid_heavy_cannon_token":{"template":"1rapid_heavy_cannon_token","low":0,"high":5,"rx":14,"rz":13,"probes":[[-8,0,-7,"create_tank_defenses:washed_steel_armor_block"],[-8,0,7,"create_tank_defenses:washed_steel_armor_block"],[9,0,-8,"create_tank_defenses:washed_steel_armor_block"],[9,0,8,"create_tank_defenses:washed_steel_armor_block"],[0,0,0,"create_tank_defenses:steel_composite_reactive_armor_block"],[-2,3,0,"create_tank_defenses:steel_composite_reactive_armor_block"]]},
    "kubejs:rapid_autocannon_token":{"template":"1rapid_autocannon_token","low":0,"high":6,"rx":14,"rz":13,"probes":[[-8,0,-7,"create_tank_defenses:washed_steel_armor_block"],[-8,0,7,"create_tank_defenses:washed_steel_armor_block"],[9,0,-8,"create_tank_defenses:washed_steel_armor_block"],[9,0,8,"create_tank_defenses:washed_steel_armor_block"],[0,0,0,"create_tank_defenses:steel_composite_reactive_armor_block"],[0,4,0,"create_tank_defenses:steel_composite_reactive_armor_block"]]},
    "kubejs:artillery_battery_token":{"template":"1artillery_battery_token","low":0,"high":4,"rx":14,"rz":13,"probes":[[-8,0,-7,"create_tank_defenses:washed_steel_armor_block"],[-8,0,7,"create_tank_defenses:washed_steel_armor_block"],[9,0,-8,"create_tank_defenses:washed_steel_armor_block"],[9,0,8,"create_tank_defenses:washed_steel_armor_block"],[0,0,0,"create_tank_defenses:steel_composite_reactive_armor_block"],[-2,3,0,"create_tank_defenses:steel_composite_reactive_armor_block"]]}};
function udsdStructurePlaced(level, spec, x, y, z) {
    return spec.probes.length > 0 && spec.probes.every(p =>
        String(level.getBlock(x + p[0], y + p[1] - 1, z + p[2]).id) === p[3]);
}
function udsdRuinsReady(level) {
    let ruins = Java.loadClass('atomicstryker.ruins.common.RuinsMod').getInstance();
    if (!ruins.getLastLoadedLevel()) {
        // 只调用 Ruins 自身的世界初始化入口，不向其他模组广播，也不强制存档。
        let SaveEvent = Java.loadClass('net.minecraftforge.event.level.LevelEvent$Save');
        ruins.eventWorldSave(new SaveEvent(level));
    }
    return !!ruins.getLastLoadedLevel();
}

// 用最终放置坐标检查整个模板及相邻一圈区块。任何队伍的认领都阻止部署。
function udsdBuildingClaimError(player, spec, x, z) {
    try {
        let api = Java.loadClass('dev.ftb.mods.ftbchunks.api.FTBChunksAPI').api();
        if (!api.isManagerLoaded()) return '领地数据未就绪，请稍后再试。';
        let manager = api.getManager();
        let ChunkPosType = Java.loadClass('dev.ftb.mods.ftblibrary.math.ChunkDimPos');
        let dimension = new ChunkPosType(player).dimension();
        // Ruins 偶数边长的旧模板从 -r 到 r-1。新版设施沿用原有安全半径。
        let minX = Math.floor((x - spec.rx) / 16) - 1;
        let maxX = Math.floor((x + spec.rx - (spec.evenX ? 1 : 0)) / 16) + 1;
        let minZ = Math.floor((z - spec.rz) / 16) - 1;
        let maxZ = Math.floor((z + spec.rz - (spec.evenZ ? 1 : 0)) / 16) + 1;
        for (let i = minX; i <= maxX; i++) {
            for (let k = minZ; k <= maxZ; k++) {
                if (manager.getChunk(new ChunkPosType(dimension, i, k)) != null)
                    return '占地或相邻安全区涉及已认领区块。';
            }
        }
        return null;
    } catch (err) {
        console.error('[UDSD 建筑领地检查] ' + (spec.template || spec.id) + ' X=' + x + ' Z=' + z + ' ' + err);
        return '无法确认领地状态，请稍后再试。';
    }
}

function udsdDeployPrefab(player, item, spec, clickEvent) {
    let level = player.level;
    let server = player.server;
    let fail = msg => { player.tell(Text.red('[工兵部] ' + msg)); return 0; };
    if (String(level.dimension) !== 'minecraft:overworld') return fail('只能在主世界部署。');
    if (!item || String(item.id) !== 'kubejs:' + spec.id + '_token' || item.count < 1)
        return fail('请将对应的建筑凭证放在主手，再领取任务中的部署指令。');
    if (udsdBuildingSupportDenied(player, String(item.id), clickEvent)) return 0;
    let prev = item.nbt && item.nbt.RuinsPreview;
    if (prev && (String(prev.Dim) !== String(level.dimension) || String(prev.Template) !== '1' + spec.id))
        return fail('预览与当前凭证或维度不符，请重新绑定。');
    let now = Number(server.tickCount);
    let last = Number(player.persistentData.udsdBuildDeployTick || -10000);
    if (now >= last && now - last < UDSD_BUILD_DEPLOY_COOLDOWN_TICKS) return fail('请等待空投冷却结束。');
    let diff = String(player.persistentData.difficultyLevel || 'normal');
    let sd = server.persistentData;
    if (!player.isCreative() && (!sd.contains('difficultyLockEnabled') || sd.getBoolean('difficultyLockEnabled'))) {
        if (spec.tier === 3 && diff !== 'master') return fail('此设施需要大师许可。');
        if (spec.tier === 2 && diff !== 'expert' && diff !== 'master') return fail('此设施需要专家或大师许可。');
    }
    let x = Math.floor(prev ? Number(prev.X) : player.x);
    let y = Math.floor(prev ? Number(prev.Y) : player.y);
    let z = Math.floor(prev ? Number(prev.Z) : player.z);
    // 2×2 区块中心在区块边界，3×3 在中间区块的第 9 格，负坐标同样向下取整。
    if (spec.span) {
        let shift = spec.span === 48 ? 8 : 0;
        x = Math.floor((x - shift + 8) / 16) * 16 + shift;
        z = Math.floor((z - shift + 8) / 16) * 16 + shift;
    }
    if (!isFinite(x) || !isFinite(y) || !isFinite(z) || Math.abs(x) > 29999900 || Math.abs(z) > 29999900 ||
        y + spec.low - 1 < -64 || y + spec.high - 1 > 319) return fail('建筑超出主世界边界，请另选位置。');
    let dx = Math.floor(player.x) - x, dz = Math.floor(player.z) - z;
    if (Math.abs(dx) <= spec.rx && Math.abs(dz) <= spec.rz && y + spec.low - 2 <= player.y && player.y <= y + spec.high) {
        let insidePad = spec.span ? (Math.abs(dx) <= 8 && Math.abs(dz) <= 8) : (dx === 0 && dz === 0);
        if (spec.centerBusy || !insidePad || y !== Math.floor(player.y))
            return fail('当前站位在施工范围内，请左键绑定空地并退出预览范围。');
    }
    let claimError = udsdBuildingClaimError(player, spec, x, z);
    if (claimError) return fail(claimError + '凭证已保留。');
    try {
        if (!udsdRuinsReady(level)) return fail('部署服务尚未就绪，凭证已保留。请稍后重试。');
        if (spec.span) {
            let cap = spec.span === 32 ? 'minecraft:cyan_glazed_terracotta' : 'minecraft:orange_glazed_terracotta';
            let pad = String(level.getBlock(x, y - 1, z).id);
            let top = String(level.getBlock(x, y, z).id);
            if (top === cap || String(level.getBlock(x, y - 2, z).id) === cap)
                return fail('请站到屋顶中央凸起的釉陶上，解除绑定再右键。');
            let wrong = spec.span === 32 ? 'minecraft:orange_glazed_terracotta' : 'minecraft:cyan_glazed_terracotta';
            for (let ix of [-8, 8]) for (let iz of [-8, 8]) {
                for (let dy of [-2, -1, 0]) if (String(level.getBlock(x + ix, y + dy, z + iz).id) === wrong)
                    return fail('屋顶标记规格不符，请用同尺寸装甲厂房加层。');
            }
            // Both the original sea-lantern ring and the two radon markers identify a stacking pad.
            let marker = (dx, dz) => String(level.getBlock(x + dx, y - 2, z + dz).id);
            if (pad === cap && !(marker(-1, 0) === 'minecraft:sea_lantern' && marker(1, 0) === 'minecraft:sea_lantern') &&
                !(marker(-1, 0) === 'alexscaves:radon_lamp_white' && marker(0, -1) === 'alexscaves:radon_lamp_white'))
                return fail('屋顶定位灯不完整，请检查中心釉陶下方的灯环。');
        }
        // Ruins 某些取消路径仍返回 1，核对模板两端的实际落块，再扣除凭证。
        let placed = () => udsdStructurePlaced(level, spec, x, y, z);
        if (placed()) return fail('这里已有相同结构的标记，请另选空地。');
        let cmd = 'testruin 1' + spec.id + ' ' + x + ' ' + y + ' ' + z;
        let result = server.getCommands().performPrefixedCommand(player.createCommandSourceStack().withPermission(2), cmd);
        if (!(result > 0) || !placed()) return fail('未确认建筑完整落地，凭证保留。请检查现场及日志。');
    } catch (err) {
        console.error('[UDSD 预制设施] ' + spec.id + ' ' + err);
        return fail('空投检查失败，凭证保留。请查看服务端日志。');
    }
    player.persistentData.udsdBuildDeployTick = now;
    player.addItemCooldown(String(item.id), UDSD_BUILD_DEPLOY_COOLDOWN_TICKS);
    item.count--;
    if (item.count > 0 && item.nbt) {
        let nbt = item.nbt;
        nbt.remove('RuinsPreview');
        if (nbt.display) {
            nbt.display.remove('Lore');
            if (nbt.display.getAllKeys().isEmpty()) nbt.remove('display');
        }
        item.nbt = nbt;
    }
    player.tell(Text.green('[工兵部] ' + spec.title + '已部署。' + spec.notes));
    return 1;
}

// 仅接受下面登记的设施；FTB 的单次授权也必须持有对应物品。
ServerEvents.commandRegistry(event => {
    let Commands = event.commands;
    let cmd = Commands.literal('udsd_prefab').requires(src => src.hasPermission(2));
    Object.keys(UDSD_PREFAB_SPECS).forEach(key => {
        let spec = UDSD_PREFAB_SPECS[key];
        cmd.then(Commands.literal(spec.id).executes(ctx => {
            let player = ctx.source.getPlayer();
            return player ? udsdDeployPrefab(player, player.mainHandItem, spec) : 0;
        }));
    });
    event.register(cmd);
});


ItemEvents.rightClicked(event => {
    const { item, player, server, level } = event;
    const itemId = item.id;

    // ==========================================
    // 1. 建筑生成与空投 (Building Generators)
    // ==========================================
    const BUILDINGS = {
        'kubejs:mek_melon_power_plant_token': { cmd: 'testruin 1mek_melon_power_plant', msg: '§a[工兵部] MEK瓜聚变中心' },
        'kubejs:armored_hall_32_token': { cmd: 'testruin 1armored_hall_32', msg: '§a[工兵部] 装甲厂房模块 · 32×32' },
        'kubejs:armored_hall_48_token': { cmd: 'testruin 1armored_hall_48', msg: '§a[工兵部] 装甲厂房模块 · 48×48' },
        'kubejs:mek_triple_ore_plant_token': { cmd: 'testruin 1mek_triple_ore_plant', msg: '§a[工兵部] MEK三倍矿物处理车间' },
        'kubejs:villager_iron_factory_token': { cmd: 'testruin 1villager_iron_factory', msg: '§a[工兵部] 村民刷铁工厂' },
        'kubejs:create_ore_starter_token': { cmd: 'testruin 1create_ore_starter', msg: '§a[工兵部] 机械动力初级倍矿小厂' },
        'kubejs:create_gel_refinery_token': { cmd: 'testruin 1create_gel_refinery', msg: '§a[工兵部] 机械动力四倍矿凝胶精炼厂' },
        'kubejs:create_gravel_iron_token': { cmd: 'testruin 1create_gravel_iron', msg: '§a[工兵部] 机械动力三联砂砾水洗刷铁厂' },
        'kubejs:ie_ore_plant_small_token': { cmd: 'testruin 1ie_ore_plant_small', msg: '§a[工兵部] 沉浸工程四倍矿加工厂' },
        'kubejs:ie_ore_plant_full_token': { cmd: 'testruin 1ie_ore_plant_full', msg: '§a[工兵部] 沉浸工业六倍矿联合工厂' },
        'kubejs:surface_bunker_token': { cmd: 'testruin 1surface_bunker', msg: '§a[工兵部] 全封闭地面避难所' },
        'kubejs:field_hospital_token': { cmd: 'testruin 1field_hospital', msg: '§a[工兵部] 战地野战医院' },
        'kubejs:vehicle_maintenance_center_token': { cmd: 'testruin 1vehicle_maintenance_center', msg: '§a[工兵部] 前线载具维护中心' },
        'kubejs:thermoelectric_plant_token': { cmd: 'testruin 1thermoelectric_plant', msg: '§a[工兵部] 热电发生器阵列' },
        'kubejs:solar_array_token': { cmd: 'testruin 1solar_array', msg: '§a[工兵部] 高级太阳能阵列' },
        'kubejs:bio_reactor_plant_token': { cmd: 'testruin 1bio_reactor_plant', msg: '§a[工兵部] 生物反应堆厂房' },
        'kubejs:diesel_generator_plant_token': { cmd: 'testruin 1diesel_generator_plant', msg: '§a[工兵部] 柴油发电机厂房' },
        'kubejs:create_mineral_workshop_token': { cmd: 'testruin 1create_mineral_workshop', msg: '§a[工兵部] 机械合成车间' },
        'kubejs:munitions_factory_token': { cmd: 'testruin 1munitions_factory', msg: '§a[工兵部] 全自动军工材料厂' },
        'kubejs:ammo_assembly_line_token': { cmd: 'testruin 1ammo_assembly_line', msg: '§a[工兵部] 弹药组装流水线' },
        'kubejs:large_ammo_factory_token': { cmd: 'testruin 1large_ammo_factory', msg: '§a[工兵部] 大口径弹药工厂' },
        'kubejs:infantry_demolition_factory_token': { cmd: 'testruin 1infantry_demolition_factory', msg: '§a[工兵部] 单兵爆破装备工厂' },
        'kubejs:landmine_factory_token': { cmd: 'testruin 1landmine_factory', msg: '§a[工兵部] 地雷工厂' },
        'kubejs:turbine_power_center_token': { cmd: 'testruin 1turbine_power_center', msg: '§a[工兵部] 涡轮发电中心' },
        'kubejs:fissile_fuel_factory_token': { cmd: 'testruin 1fissile_fuel_factory', msg: '§a[工兵部] 裂变燃料工厂' },
        'kubejs:mek_brine_center_token': { cmd: 'testruin 1mek_brine_center', msg: '§a[工兵部] MEK卤水处理中心' },
        'kubejs:create_brine_workshop_token': { cmd: 'testruin 1create_brine_workshop', msg: '§a[工兵部] 机械动力卤水工坊' },
        'kubejs:blaze_cake_factory_token': { cmd: 'testruin 1blaze_cake_factory', msg: '§a[工兵部] 烈焰蛋糕工厂' },
        'kubejs:arc_steel_plant_token': { cmd: 'testruin 1arc_steel_plant', msg: '§a[工兵部] 电弧炼钢厂' },
        'kubejs:mek_steel_workshop_token': { cmd: 'testruin 1mek_steel_workshop', msg: '§a[工兵部] MEK炼钢厂' },
        'kubejs:fungal_material_recovery_token': { cmd: 'testruin 1fungal_material_recovery', msg: '§a[工兵部] 真菌材料回收中心' },
        'kubejs:bauxite_synthesis_plant_token': { cmd: 'testruin 1bauxite_synthesis_plant', msg: '§a[工兵部] 铝土矿合成工厂' },
        'kubejs:small_medium_ammo_factory_token': { cmd: 'testruin 1small_medium_ammo_factory', msg: '§a[工兵部] 中小口径弹药工厂' },
        'kubejs:oil_refinery_plant_token': { cmd: 'testruin 1oil_refinery_plant', msg: '§a[工兵部] 原油精炼中心' },
        'kubejs:ore_processing_plant_token': { cmd: 'testruin 1ore_processing_plant', msg: '§a[工兵部] MEK矿物处理中心' },
        'kubejs:gas_turbine_plant_token': { cmd: 'testruin 1gas_turbine_plant', msg: '§a[工兵部] IT燃气轮机发电厂' },
        'kubejs:solar_tower_token': { cmd: 'testruin 1solar_tower', msg: '§a[工兵部] IT太阳能集热塔' },
        'kubejs:fission_reactor_token': { cmd: 'testruin 1fission_reactor', msg: '§a[工兵部] 裂变反应堆厂房' },
        'kubejs:fusion_reactor_token': { cmd: 'testruin 1fusion_reactor', msg: '§a[工兵部] 聚变反应堆核心' },
        'kubejs:xhg_towner_token': { cmd: 'testruin 1xhg_towner', msg: '§b[联合基地] 正在部署全向装甲防御塔基座及四个 NPDS114 载具集装箱，请注意避让！' },
        'kubejs:xhg_center_token': { cmd: 'testruin 1xhg_center', msg: '§d[联合基地] 正在展开终局之战核心平台，请注意避让！' },
        'kubejs:starter_hut_rs_token': { cmd: 'testruin 1beginrs', msg: '§a[联合基地] 正在为您空投 RS 战术初始小屋，请注意避让！' },
        'kubejs:early_create_workshop_token': { cmd: 'testruin 1early_create_workshop', msg: '§a[联合基地] 正在为您空投 机械动力工坊，请注意避让！' },
        'kubejs:starter_hut_ae2_token': { cmd: 'testruin 1beginae2', msg: '§d[联合基地] 正在为您空投 AE2 战术初始小屋，请注意避让！' },
        'kubejs:advanced_fortress_token': { cmd: 'testruin 1advanced_fortress', msg: '§8[联合基地] 正在为您展开进阶要塞框架，工程浩大，请注意避让！' },
        'kubejs:laser_defense_tower_token': { cmd: 'testruin 1heavy_laser_defense_tower', msg: '§c[联合基地] 正在为您部署激光防御模块，展开后请重新部署波能塔下的电源模块与无线电路接口。' },
        'kubejs:emp_tower_token': { cmd: 'testruin 1emp_tower_token', msg: '§6[联合基地] 正在部署特斯拉地堡，橙标舱盖通往检修间。' },
        'kubejs:floating_industrial_platform_token': { cmd: 'testruin 1floating_industrial_platform_token', msg: '§b[联合基地] 正在为您上方展开悬浮工业平台，请注意避让！' },
        'kubejs:radar_station_token': { cmd: 'testruin 1radar_station_token', msg: '§b[联合基地] 正在为您部署早期预警雷达站，请注意避让！' },
        'kubejs:rapid_heavy_cannon_token': { cmd: 'testruin 1rapid_heavy_cannon_token', msg: '§4[联合基地] 正在为您展开重火力火炮阵地，请注意避让！' },
        'kubejs:rapid_autocannon_token': { cmd: 'testruin 1rapid_autocannon_token', msg: '§6[联合基地] 正在为您展开快速机炮阵地，请注意避让！' },
        'kubejs:artillery_battery_token': { cmd: 'testruin 1artillery_battery_token', msg: '§6[联合基地] 正在为您部署远程迫击炮阵地，请注意避让！' }
    };

    if (UDSD_PREFAB_SPECS[itemId]) {
        udsdDeployPrefab(player, item, UDSD_PREFAB_SPECS[itemId], event);
        return;
    }

    if (BUILDINGS[itemId]) {
        if (udsdBuildingSupportDenied(player, String(itemId), event)) return;
        // 设定：建筑空投只能在主世界进行（判定方式与 homecheck.js 的 isOverworldLevel 一致）。
        // 解绑与预览不受此限制。
        // [DSH-Agent] 2026-09-24 改1次
        if (String(level.dimension) !== 'minecraft:overworld') {
            player.tell('§c[联合基地] 建筑空投只能在主世界 (Overworld) 使用。');
            player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8);
            event.cancel();
            return;
        }

        // difficulty_locks.js 的监听优先级低于本部署处理器；核心平台在此先行镜像
        // 专家门槛，防止普通难度玩家在通用难度锁取消事件前已经生成建筑。
        if (itemId === 'kubejs:xhg_center_token' && !player.isCreative()) {
            let lockData = server.persistentData;
            if (!lockData.contains('difficultyLockEnabled')) {
                lockData.putBoolean('difficultyLockEnabled', true);
            }
            let difficulty = player.persistentData.difficultyLevel || 'normal';
            if (lockData.getBoolean('difficultyLockEnabled') && difficulty === 'normal') {
                return;
            }
        }

        // 若该凭证已左键绑定空投锚点（见 server_scripts/events/building_token_preview.js），
        // 则空投位置跟随锚点；未绑定、或绑定在其他维度时，沿用玩家所在位置。
        let spec = UDSD_LEGACY_PROBES[itemId];
        let anchor = item.nbt && item.nbt.RuinsPreview;
        if (!spec || item.count < 1 || (anchor && (String(anchor.Dim) !== String(level.dimension) ||
                String(anchor.Template) !== spec.template))) {
            player.tell('§c[联合基地] 凭证与预览不符，请重新绑定。凭证已保留。');
            return;
        }
        let x = Math.floor(anchor ? Number(anchor.X) : player.x);
        let deploymentY = Math.floor(anchor ? Number(anchor.Y) : player.y);
        let z = Math.floor(anchor ? Number(anchor.Z) : player.z);
        if (!isFinite(x) || !isFinite(deploymentY) || !isFinite(z) ||
            Math.abs(x) + spec.rx >= 30000000 || Math.abs(z) + spec.rz >= 30000000 ||
            deploymentY + spec.low - 1 < -64 || deploymentY + spec.high - 1 > 319) {
            player.tell('§c[联合基地] 建筑超出世界范围，凭证已保留。');
            return;
        }
        if (itemId === 'kubejs:xhg_center_token' && deploymentY !== 63 && deploymentY !== 80) {
            player.tell('§c[联合基地] 终局之战核心平台只能在 Y=63 或 Y=80 部署，请站到其中一个高度后再使用。');
            event.cancel();
            return;
        }
        // ==========================================
        // 建筑部署：必须用「玩家自身的指令源 + 单次提权」执行 Ruins 的 testruin
        //
        // Ruins 的 /testruin 有两个硬性前提：
        //   1. Brigadier 权限：注册时 requires(hasPermission(2))；
        //   2. 指令源内层 CommandSource 必须是 Player：CommandTestTemplate 会把
        //      CommandSourceStack.source 取出来做 instanceof Player 判断，不满足时
        //      只回一句 "Command is only available for ingame player entities"，
        //      且该提示会被 runCommandSilent 吞掉 —— 表现为右键毫无反应、日志也没有记录。
        // 所以下面这种写法对 Ruins 无效：
        //   server.runCommandSilent(`execute as ${player.username} at ${player.username} run testruin ...`)
        // 因为 execute as 只替换实体，CommandSourceStack.source 仍然是服务端控制台，
        // Ruins 的 instanceof Player 判断必然失败。
        //
        // 正确做法：取玩家自己的 CommandSourceStack（内层 CommandSource 就是该玩家），
        // 用 withPermission(4) 只对这一条指令提权后交给指令管理器派发。提权只作用于
        // 这个临时副本，不会写回玩家：玩家不会被 OP，聊天栏直接输入 /testruin
        // 依旧被原版权限检查拦住。这里也不调用 withSuppressedOutput()，
        // 让 Brigadier 的报错直接显示给玩家，避免再次出现静默失败。
        //
        // 生成坐标从哪来（反编译 CommandTestTemplate 得到的事实，别再走弯路）：
        //   · 命令树是 testruin <input:greedyString>，input 用 " " 切分成 args；
        //   · args 只有模板名（1~3 个）时，坐标取的是【Player 实体】的 getX/getY/getZ，
        //     不是指令源坐标 —— 因此 execute positioned X Y Z 对它完全无效，
        //     结构永远长在玩家脚下（这正是之前"仍以玩家为基准"的原因）；
        //   · args 达到 4 个时按 [模板, X, Y, Z] 使用显式坐标（Y 传 -1 才是自动搜地面）。
        // 所以绑定锚点的正确做法就是把锚点坐标直接追加到命令后面。
        // [DSH-Agent] 2026-09-24 改1次
        // ==========================================
        // ==========================================
        // 空投冷却（写法参考 kubejs:tactical_foundation_generator_*）：
        //   persistentData 时间戳做判定 + addItemCooldown 让热键栏显示冷却进度；
        //   结构生成较重，连续使用会造成卡顿，故 3 秒内不再派发（凭证不消耗）。
        // [DSH-Agent] 2026-09-24 改1次
        // ==========================================
        let deployNow = server.tickCount;
        let lastDeploy = player.persistentData.udsdBuildDeployTick || -10000;
        if (deployNow < lastDeploy) lastDeploy = -10000;
        if (deployNow - lastDeploy < UDSD_BUILD_DEPLOY_COOLDOWN_TICKS) return;

        let claimError = udsdBuildingClaimError(player, spec, x, z);
        if (claimError) {
            player.tell('§c[联合基地] ' + claimError + '凭证已保留。');
            event.cancel();
            return;
        }

        try {
            let deploySource = player.createCommandSourceStack().withPermission(4);

            // 绑定了锚点就把坐标作为参数传给 testruin（指令源依旧是玩家本人）
            if (!udsdRuinsReady(level)) {
                player.tell('§e[联合基地] 部署服务尚未就绪，凭证已保留。请稍后重试。');
                return;
            }
            let placed = () => udsdStructurePlaced(level, spec, x, deploymentY, z);
            if (placed()) {
                player.tell('§e[联合基地] 此处已有相同结构，凭证已保留。');
                return;
            }
            let deployCmd = BUILDINGS[itemId].cmd + ' ' + x + ' ' + deploymentY + ' ' + z;
            if (UDSD_BUILD_DEPLOY_DEBUG) console.info('[UDSD] ' + deployCmd);
            let deployResult = server.getCommands().performPrefixedCommand(deploySource, deployCmd);
            if (!(deployResult > 0) || !placed()) {
                console.error('[UDSD 建筑部署] 未确认落地 ' + deployCmd + ' / ' + deployResult);
                player.tell('§c[联合基地] 未确认建筑落地，凭证已保留。请检查现场。');
                return;
            }
            player.persistentData.udsdBuildDeployTick = deployNow;
            player.addItemCooldown(String(itemId), UDSD_BUILD_DEPLOY_COOLDOWN_TICKS);
        } catch (err) {
            console.error(`[UDSD 建筑部署] ${player.username} 执行 ${BUILDINGS[itemId].cmd} 时抛出异常: ${err}`);
            player.tell('§c[联合基地] 空投指令执行异常，凭证未被消耗。请把日志交给管理员排查。');
            return;
        }
        item.count--;
        // [DSH-Agent] 2026-09-24 改1次 —— 一叠凭证（count>1）用掉一个后，**剩下的必须一起解除绑定**：
        // 绑定点存在物品 NBT 的 RuinsPreview 里，客户端建筑预览读的就是它；只减 count 的话
        // 预览会继续生效（用户报告：叠数>1 时消耗一个凭证但绑定点没被移除）。
        // 这里沿用 building_token_preview.js 的安全删键写法：只 remove，绝不写 null。
        if (item.count > 0) {
            let restNbt = item.nbt;
            if (restNbt != null && restNbt.contains('RuinsPreview')) {
                let restDamage = Number(item.damageValue || 0);
                restNbt.remove('RuinsPreview');
                let restDisp = restNbt.display;
                if (restDisp != null) {
                    restDisp.remove('Lore');
                    if (restDisp.getAllKeys().isEmpty()) restNbt.remove('display');
                }
                item.nbt = restNbt;
                item.damageValue = restDamage;
                console.info(`[UDSD 建筑部署] ${player.username} 用掉一个凭证，剩余 ${item.count} 个已一并解除绑定`);
            }
        }
        player.tell(BUILDINGS[itemId].msg);
        return; // 处理完毕，结束当前逻辑
    }

    // ==========================================
    // 2. 难度选择与军团控制 (Difficulty & Undead Logic)
    // ==========================================
    const DIFFICULTY = {
        'kubejs:normal_token': { level: 'normal', value: 1, msg: '§f[系统] 权限确认：您的个人难度与区域奖励评级已设定为【普通 (Normal)】。联合基地额外支援部队已部署，区域威胁已降至最低水平。' },
        'kubejs:expert_token': { level: 'expert', value: 2, msg: '§c[系统] 权限确认：您的个人难度与区域奖励评级已设定为【专家 (Expert)】。您的位置已被设定为一般防线，更凶猛的怪物潮与更丰厚的补给已就绪。' },
        'kubejs:master_token': { level: 'master', value: 3, msg: '§5[系统] 权限确认：您的个人难度与区域奖励评级已设定为【大师 (Master)】。您的位置已被部署为防线突出部，请准备面对强大怪物攻击，联合基地也将向你倾斜最高级资源。' }
    };

    if (DIFFICULTY[itemId]) {
        let currentDiffStr = player.persistentData.difficultyLevel || 'normal';
        let currentVal = 1;
        if (currentDiffStr === 'expert') currentVal = 2;
        if (currentDiffStr === 'master') currentVal = 3;
        
        let targetVal = DIFFICULTY[itemId].value;
        let targetLevel = DIFFICULTY[itemId].level;

        // 正在进行晋升冲击时，禁止再次切换难度。
        if (player.persistentData.difficultyTrialActive) {
            player.tell(Text.red('⚠ 当前定居点正在承受真菌冲击，难度调整终端已锁定。'));
            player.playSound('minecraft:entity.villager.no');
            event.cancel();
            return;
        }

        // 使用与当前等级相同的 Token：不消耗，直接拒绝。
        if (targetVal === currentVal) {
            player.tell(Text.gray('当前区域已经处于该难度等级，无需重复授权。'));
            player.playSound('minecraft:entity.villager.no');
            event.cancel();
            return;
        }

        // --- 降级：保留原有“消极避战”惩罚，并立即生效 ---
        if (targetVal < currentVal) {
            global.udsdSetThreat(player, 99, true);
            player.persistentData.lastMissionSuccess = false;
            
            server.tell(Text.darkRed(`⚠ [紧急警报] 指挥官 ${player.username} 擅自削弱了防线部署！防御空缺引来了真菌围攻！`));
            player.tell(Text.yellow('⚠ 你的行为被指挥部视为消极避战。作为惩罚，联合基地冻结了你的每日奖励配额！'));
            player.playSound('minecraft:entity.ender_dragon.growl');

            server.runCommandSilent(`gamestage ${targetLevel} ${player.username}`);
            player.persistentData.difficultyLevel = targetLevel;
            player.tell(DIFFICULTY[itemId].msg);
            player.playSound('minecraft:entity.player.levelup');
            item.count--;
            return;
        }
        // --- 升级：允许 Normal 直接申请 Master；具体资格由 hit.js 的冲击战决定。---

        // 正式袭击期间禁止申请晋升，避免两套战斗系统叠加。
        if (player.persistentData.activeRaid) {
            player.tell(Text.red('⚠ 正式袭击尚未结束，联合基地拒绝在交战期间重新划定防区等级。'));
            player.playSound('minecraft:entity.villager.no');
            event.cancel();
            return;
        }

        if (typeof global.startDifficultyTrial !== 'function') {
            player.tell(Text.red('⚠ 难度晋升系统未加载，Token 未消耗。请检查 hit.js。'));
            player.playSound('minecraft:entity.villager.no');
            event.cancel();
            return;
        }

        // 晋升开始时不修改 difficultyLevel / gamestage。Normal 可以直接申请 Master。
        // 只有击溃真菌冲击后，hit.js 才会真正开放目标难度的科技许可与补给评级。
        let started = global.startDifficultyTrial(server, player, targetLevel);
        if (started) {
            item.count--;
        }
        return;
    }

    const UNDEAD_CMDS = {
        'kubejs:undead_killall_token': { action: 'killall', msg: '§4[联合基地] 战术打击已授权：当前波次的亡灵军团已被肃清。', sound: 'minecraft:entity.generic.explode', restrictMaster: false },
        'kubejs:undead_highlight_token': { action: 'highlight', msg: '§e[联合基地] 侦测卫星已扫描：当前波次的亡灵军团位置已高亮。', sound: 'minecraft:block.beacon.activate', restrictMaster: false },
        'kubejs:undead_stop_token': { action: 'stop', msg: '§8[联合基地] 额外增援协议已生效：亡灵军团入侵已被制止。', sound: 'minecraft:block.anvil.land', restrictMaster: true }
    };

    if (UNDEAD_CMDS[itemId]) {
        let cmdData = UNDEAD_CMDS[itemId];

        // 难度晋升冲击并不由 undeadarmy 管理；为避免误操作/逃课，冲击期间禁用肃清与停战凭证。
        if (player.persistentData.difficultyTrialActive && (itemId === 'kubejs:undead_killall_token' || itemId === 'kubejs:undead_stop_token')) {
            player.tell(Text.red('§c[警告] 真菌冲击期间联合基地部队正在撤离，无法调用肃清或停战协议！'));
            player.playSound('minecraft:entity.villager.no');
            event.cancel();
            return;
        }
        
        // 1. 难度校验：仅对仍标记 restrictMaster 的指令拦截大师难度
        if (cmdData.restrictMaster && player.persistentData.difficultyLevel === 'master') {
            player.tell('§c[警告] 权限拒绝：大师难度下无法使用该指令！');
            player.playSound('minecraft:entity.villager.no');
            event.cancel();
            return; // 立即终止，后续逻辑不会执行
        }

        // 2. 只有在校验通过后，如果是停战凭证，再写入相关判定变量
        if (itemId === 'kubejs:undead_stop_token') {
            player.persistentData.raidTokenUsed = true;
            player.persistentData.dailyJobPaused = false;
            player.tell(Text.yellow("⚠ 已发送停战信号！后续的所有生存奖励空投已被取消。"));
        }

        // 3. 执行最终指令与扣除物品
        server.runCommandSilent(`execute as ${player.username} at ${player.username} run undeadarmy ${cmdData.action} ${player.username}`);
        player.tell(cmdData.msg);
        player.playSound(cmdData.sound);
        item.count--;
        return;
    }
});

// ==========================================
// 3. 空袭与火力支援逻辑
// ==========================================
ItemEvents.rightClicked(event => {
    const { player, item, server, level } = event;
    const itemId = item.id;
    
    if (!itemId.startsWith('kubejs:call_')) return;

    // --- 统一硬核冷却锁 (已修复重启死锁) ---
    let currentTick = server.tickCount;
    let cdKey = `cd_${itemId}`;
    
    // 使用中括号访问属性更安全，避免 KubeJS NBT 转换报错
    let lastUseTick = player.persistentData[cdKey] || 0; 
    let cooldownTicks = 200; // 200 tick = 10 秒

    // 防服务器重启死锁：如果当前刻小于记录的刻，重置记录
    if (currentTick < lastUseTick) {
        lastUseTick = 0;
    }

    if (currentTick - lastUseTick < cooldownTicks) {
        return; // 拦截高频无效点击
    }
    
    player.persistentData[cdKey] = currentTick;
    player.addItemCooldown(item, cooldownTicks); // 依然保留UI反馈
    // --------------------

    let supportDimension = udsdTacticalSupportDimension(level);
    if (!supportDimension) {
        player.tell("§c[系统] 坐标定位失败：此通讯设备只能在主世界或沦陷区链接联合基地！");
        return;
    }

    if (!player.isCreative()) {
        item.count--;
    }

    player.swing();

    let yaw = player.getYaw();
    let normalizedYaw = (yaw % 360 + 360) % 360;
    
    let stepX = 0; let stepZ = 0;
    let spreadX = 0; let spreadZ = 0;

    if (normalizedYaw >= 45 && normalizedYaw < 135) {
        stepX = -1; spreadZ = 1; // 西
    } else if (normalizedYaw >= 135 && normalizedYaw < 225) {
        stepZ = -1; spreadX = 1; // 北
    } else if (normalizedYaw >= 225 && normalizedYaw < 315) {
        stepX = 1;  spreadZ = 1; // 东
    } else {
        stepZ = 1;  spreadX = 1; // 南
    }

    let px = Math.floor(player.x);
    let py = Math.floor(player.y);
    let pz = Math.floor(player.z);

    // ==========================================
    // 激光目标指示器：副手坐标替换空袭起始点
    //
    // 只作用于攻击与雷区类支援，不改变空降增援的“玩家头顶”逻辑。
    // 航线方向仍然使用玩家呼叫空袭瞬间的朝向。
    // ==========================================
    const UDSD_DESIGNATABLE_STRIKES = [
        'kubejs:call_fighter_strike',
        'kubejs:call_attack_aircraft_he_strafe',
        'kubejs:call_attack_helicopter_area_suppression',
        'kubejs:call_bomber_strike',
        'kubejs:call_mortar_battery',
        'kubejs:call_heavy_mortar',
        'kubejs:call_joint_artillery',
        'kubejs:call_minefield_ap',
        'kubejs:call_minefield_at',
        'kubejs:call_dive_bombing'
    ];

    let guidedDesignator = null;
    let guidedStrikeActive = false;

    if (UDSD_DESIGNATABLE_STRIKES.includes(itemId)) {
        let offhand = player.offHandItem;

        if (
            offhand &&
            String(offhand.id) === 'kubejs:laser_target_designator'
        ) {
            let designatorNbt = offhand.nbt;
            let binding =
                designatorNbt &&
                designatorNbt.AirstrikeTarget
                    ? designatorNbt.AirstrikeTarget
                    : null;

            if (binding) {
                let targetDimension = String(binding.Dimension || '');
                let targetX = Number(binding.X);
                let targetY = Number(binding.Y);
                let targetZ = Number(binding.Z);

                let validTarget =
                    targetDimension === supportDimension &&
                    isFinite(targetX) &&
                    isFinite(targetY) &&
                    isFinite(targetZ);

                if (validTarget) {
                    px = Math.floor(targetX);
                    py = Math.floor(targetY);
                    pz = Math.floor(targetZ);

                    guidedDesignator = offhand;
                    guidedStrikeActive = true;

                    player.tell(
                        Text.of(
                            `§c[联合基地] 已采用副手指示器坐标作为攻击起点：` +
                            `§f[X:${px}, Y:${py}, Z:${pz}]`
                        )
                    );
                } else {
                    player.tell(
                        Text.red(
                            '§c[联合基地] 副手指示器中的坐标无效，本次支援改用玩家当前位置。'
                        )
                    );
                }
            } else {
                player.tell(
                    Text.yellow(
                        '§e[联合基地] 副手指示器尚未记录坐标，本次支援改用玩家当前位置。'
                    )
                );
            }
        }
    }

    // 只有真正采用指示器坐标的支援才会消耗指示器耐久。
    if (guidedStrikeActive && guidedDesignator && !player.isCreative()) {
        let currentDesignatorDamage =
            Number(guidedDesignator.damageValue || 0);

        let newDesignatorDamage =
            currentDesignatorDamage + 1;

        if (newDesignatorDamage >= 32) {
            guidedDesignator.count--;

            player.tell(
                Text.red(
                    '§c[联合基地] 指示器光学组件已经烧毁。'
                )
            );

            player.playSound(
                'minecraft:entity.item.break',
                1.0,
                1.0
            );
        } else {
            guidedDesignator.damageValue =
                newDesignatorDamage;
        }
    }

    function getSpread(range) {
        return Math.floor(Math.random() * (range * 2 + 1)) - range;
    }

    function scheduleStrike(delayTicks, cmdString) {
        server.scheduleInTicks(delayTicks, () => {
            server.runCommandSilent(cmdString);
        });
    }

    // --- 1. 战斗机快速空袭 ---
    if (itemId === 'kubejs:call_fighter_strike') {
        player.tell("§b[联合基地] 强击机已进入攻击航线，注意规避！");
        let yawr=player.yaw*0.01745329
        
        let flareX = px + stepX * 16; 
        let flareZ = pz + stepZ * 16;
        server.runCommandSilent(`/execute in ${supportDimension} run summon superbwarfare:flare_decoy ${flareX} ${py + 20} ${flareZ} {Motion:[0.0, -0.2, 0.0]}`);
        
        for (let i = 0; i < 16; i++) {
            let delay = 20 + i * 3; 
            let baseForward = 16 + i * 2; 
            
            let actualForward = baseForward + getSpread(3);
            let actualSpread = getSpread(5);
            
            let forwardX = -Math.sin(yawr);
            let forwardZ = Math.cos(yawr);
            
            let targetX = px + forwardX * actualForward + spreadX * actualSpread;
            let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
            
            scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:small_cannon_shell ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
            scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:small_rocket ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
        }
    }

    // --- 1A. 强击机高爆弹扫射 ---
    else if (itemId === 'kubejs:call_attack_aircraft_he_strafe') {
        player.tell("§6[联合基地] 强击机高爆弹链已装填，开始沿攻击航线扫射！");
        let yawr = player.yaw * 0.01745329;

        let flareX = px + stepX * 16;
        let flareZ = pz + stepZ * 16;
        server.runCommandSilent(`/execute in ${supportDimension} run summon superbwarfare:flare_decoy ${flareX} ${py + 20} ${flareZ} {Motion:[0.0, -0.2, 0.0]}`);

        // 与脑块重炮追加炮击保持完全相同：裸 summon small_cannon_shell，
        // 不写入伤害或弹药子型 NBT。双发密度对应原快速空袭的炮弹+火箭两次投射。
        for (let i = 0; i < 16; i++) {
            let delay = 20 + i * 3;
            let baseForward = 16 + i * 2;
            let actualForward = baseForward + getSpread(3);
            let actualSpread = getSpread(5);
            let forwardX = -Math.sin(yawr);
            let forwardZ = Math.cos(yawr);
            let targetX = px + forwardX * actualForward + spreadX * actualSpread;
            let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
            let shellCommand = `/execute in ${supportDimension} run summon superbwarfare:small_cannon_shell ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`;
            scheduleStrike(delay, shellCommand);
            scheduleStrike(delay + 1, shellCommand);
        }
    }

    // --- 1B. 武装直升机区域压制 ---
    else if (itemId === 'kubejs:call_attack_helicopter_area_suppression') {
        player.tell("§e[联合基地] 武装直升机抵达，开始对目标区域持续轮射！");
        let yawr = player.yaw * 0.01745329;
        let forwardX = -Math.sin(yawr);
        let forwardZ = Math.cos(yawr);
        let centerX = px + forwardX * 64;
        let centerZ = pz + forwardZ * 64;

        server.runCommandSilent(`/execute in ${supportDimension} run summon superbwarfare:flare_decoy ${centerX} ${py + 20} ${centerZ} {Motion:[0.0, -0.2, 0.0]}`);

        // 半径 5 格方形范围；每轮 3 发依次落下，共 8 轮、24 发。
        // 同样使用脑块重炮的裸 small_cannon_shell 实体，便于直接验证该轰炸实体。
        for (let round = 0; round < 8; round++) {
            let roundDelay = 20 + round * 20;
            for (let shot = 0; shot < 3; shot++) {
                let targetX = centerX + getSpread(5);
                let targetZ = centerZ + getSpread(5);
                scheduleStrike(roundDelay + shot * 6, `/execute in ${supportDimension} run summon superbwarfare:small_cannon_shell ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
            }
        }
    }
    // --- 2. 重型轰炸机洗地 ---
    else if (itemId === 'kubejs:call_bomber_strike') {
        player.tell("§c[联合基地] 水平轰炸机抵近，火力覆盖预备！");
        let yawr=player.yaw*0.01745329
        
        let flareX = px + stepX * 32; 
        let flareZ = pz + stepZ * 32;
        server.runCommandSilent(`/execute in ${supportDimension} run summon superbwarfare:flare_decoy ${flareX} ${py + 20} ${flareZ} {Motion:[0.0, -0.2, 0.0]}`);
        
        for (let i = 0; i < 5; i++) {
            let delay = 30 + i * 15; 
            let baseForward = 32 + i * 16; 
            
            let actualForward = baseForward + getSpread(4);
            let actualSpread = getSpread(8);
            
            let forwardX = -Math.sin(yawr);
            let forwardZ = Math.cos(yawr);
            
            let targetX = px + forwardX * actualForward + spreadX * actualSpread;
            let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
            
            scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:rpg_rocket_tbg ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -3.0, 0.0]}`);
            scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:medium_rocket ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -3.0, 0.0]}`);
        }
    }

    // --- 3. 常规迫击炮阵地打击 ---
    else if (itemId === 'kubejs:call_mortar_battery') {
        player.tell("§a[联合基地] 收到坐标，迫击炮徐进覆盖准备！");
        let yawr=player.yaw*0.01745329
        
        for (let wave = 0; wave < 6; wave++) {
            let delay = 40 + wave * 66;
            let baseForward = 32 + wave * 6; 
            
            for(let n = 0; n < 9; n++) {
                let actualForward = baseForward + getSpread(3);
                let actualSpread = getSpread(10);
                
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:mortar_shell ${targetX} ${py + 45} ${targetZ} {Motion:[0.0, -2.5, 0.0]}`);
            }
        }
    }

    // --- 4. 大口径重型迫击炮轰炸 ---
    else if (itemId === 'kubejs:call_heavy_mortar') {
        player.tell("§e[联合基地] 重型迫击炮准备，请注意躲避冲击波！");
        let yawr=player.yaw*0.01745329
        
        for (let wave = 0; wave < 5; wave++) {
            let delay = 60 + wave * 93; 
            let baseForward = 32 + wave * 8; 
            
            for(let n = 0; n < 12; n++) {
                let actualForward = baseForward + getSpread(3);
                let actualSpread = getSpread(16);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon createbigcannons:mortar_stone ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -3.0, 0.0]}`);
            }

            for(let n = 0; n < 16; n++) {
                let actualForward = baseForward + getSpread(4);
                let actualSpread = getSpread(14);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:ptkm_projectile ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -3.2, 0.0]}`);
            }
        }
    }

    // --- 5. 联合基地重炮徐进弹幕 ---
    else if (itemId === 'kubejs:call_joint_artillery') {
        player.tell("§5[联合基地] 授权确认，重炮阵地全线开火！");
        let yawr=player.yaw*0.01745329
        
        for (let wave = 0; wave < 6; wave++) {
            let delay = 60 + wave * 80; 
            let baseForward = 32 + wave * 12; 
            
            for (let n = 0; n < 10; n++) {
                let actualForward = baseForward + getSpread(3); 
                let actualSpread = getSpread(14);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:cannon_shell ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
                if (Math.random() < 0.3) {
                    scheduleStrike(delay, `/execute in ${supportDimension} run summon supplementaries:cannonball ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
                }
            }
            
            for (let m = 0; m < 8; m++) {
                let actualForward = baseForward + getSpread(3); 
                let actualSpread = getSpread(16);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:mortar_shell ${targetX} ${py + 48} ${targetZ} {Motion:[0.0, -2.5, 0.0]}`);
            }

            for (let b = 0; b < 2; b++) {
                let actualForward = baseForward + getSpread(3);
                let actualSpread = getSpread(10);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:rpg_rocket_tbg ${targetX} ${py + 48} ${targetZ} {Motion:[0.0, -3.5, 0.0]}`);
            }
        }
    }

    // --- 6. 空投反步兵雷区 ---
    else if (itemId === 'kubejs:call_minefield_ap') {
        player.tell("§2[联合基地] 运输机抵达，反步兵雷区投放中！");
        let yawr=player.yaw*0.01745329
        
        for (let wave = 0; wave < 5; wave++) {
            let delay = 40 + wave * 40; 
            let baseForward = 32 + wave * 15; 
            
            for (let n = 0; n < 6; n++) {
                let actualForward = baseForward + getSpread(4);
                let actualSpread = getSpread(12);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:blu_43 ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.5, 0.0]}`);
            }
            
            for (let s = 0; s < 3; s++) {
                let actualForward = baseForward + getSpread(4);
                let actualSpread = getSpread(12);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:flare_decoy ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.5, 0.0]}`);
            }
        }
    }

    // --- 7. 空投反坦克雷区 ---
    else if (itemId === 'kubejs:call_minefield_at') {
        player.tell("§8[联合基地] 重型运输机抵近，反装甲雷场散布中！");
        let yawr=player.yaw*0.01745329
        
        for (let wave = 0; wave < 3; wave++) {
            let delay = 40 + wave * 50; 
            let baseForward = 32 + wave * 32; 
            
            for (let n = 0; n < 2; n++) {
                let actualForward = baseForward + getSpread(5);
                let actualSpread = getSpread(15);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:tm_62 ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.8, 0.0]}`);
            }
            
            for (let p = 0; p < 2; p++) {
                let actualForward = baseForward + getSpread(5);
                let actualSpread = getSpread(15);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:ptkm_1r ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.8, 0.0]}`);
            }
            
            for (let s = 0; s < 4; s++) {
                let actualForward = baseForward + getSpread(5);
                let actualSpread = getSpread(15);
                let forwardX = -Math.sin(yawr);
                let forwardZ = Math.cos(yawr);
                
                let targetX = px + forwardX * actualForward + spreadX * actualSpread;
                let targetZ = pz + forwardZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in ${supportDimension} run summon superbwarfare:flare_decoy ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.8, 0.0]}`);
            }
        }
    }

    // --- 8. 俯冲轰炸 ---
    else if (itemId === 'kubejs:call_dive_bombing') {
        player.tell("§6[联合基地] 重点坐标已锁定，攻击机俯冲开始！");
        let yawr=player.yaw*0.01745329
        let forwardX = -Math.sin(yawr);
        let forwardZ = Math.cos(yawr);
        let targetX = px + forwardX * 64; 
        let targetZ = pz + forwardZ * 64;
        
        server.runCommandSilent(`/execute in ${supportDimension} run summon superbwarfare:flare_decoy ${targetX} ${py + 20} ${targetZ} {Motion:[0.0, -0.2, 0.0]}`);
        
        scheduleStrike(100, `/execute in ${supportDimension} run summon superbwarfare:mk_82 ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
    }

    // --- 9. 空降敢死队增援 ---
    else if (itemId === 'kubejs:call_airborne_squad') {
        player.tell("§9[联合基地] 收到坐标，敢死队与装甲单位已空投至你上方，准备接敌！");
        
        let spawnY = py + 32;
        let maxY = level.getMaxBuildHeight();
        
        // 向上寻找合法的空气方块，防窒息
        while (spawnY <= maxY) {
            let blockId = level.getBlock(px, spawnY, pz).id;
            if (blockId === 'minecraft:air' || blockId === 'minecraft:cave_air' || blockId === 'minecraft:void_air') {
                break;
            }
            spawnY++;
        }
        if (spawnY > maxY) spawnY = maxY - 2;

        // 每次呼叫使用唯一临时 Tag，防止多人同 Tick 空投时互相抢 Buff/移除标签。
        let squadTag = `airborne_squad_${server.tickCount}_${String(player.username).replace(/[^A-Za-z0-9_]/g, '_')}`;

        // 封装 NBT：普通队员 (皮革胸甲 + 锋利 2 铁剑)
        let squadArmorNBT = `[{},{},{id:"minecraft:leather_chestplate",Count:1b},{}]`;
        let squadHandNBT = `[{id:"minecraft:iron_sword",Count:1b,tag:{Enchantments:[{id:"minecraft:sharpness",lvl:2s}]}},{}]`;
        let squadEntityNBT = `{CustomName:'{"text":"联合基地敢死队","color":"gold"}', Tags:["${squadTag}"], ArmorItems:${squadArmorNBT}, HandItems:${squadHandNBT}}`;

        // 封装 NBT：敢死队队长 (铁胸甲 + 多重射击弩 + 副手 64 支箭)
        let leaderArmorNBT = `[{},{},{id:"minecraft:iron_chestplate",Count:1b},{}]`;
        let leaderHandNBT = `[{id:"minecraft:crossbow",Count:1b,tag:{Enchantments:[{id:"minecraft:multishot",lvl:1s}]}},{id:"minecraft:arrow",Count:64b}]`;
        let leaderEntityNBT = `{CustomName:'{"text":"联合基地敢死队队长","color":"yellow"}', Tags:["${squadTag}"], ArmorItems:${leaderArmorNBT}, HandItems:${leaderHandNBT}}`;

        // 1. 生成 1 名队长
        let leaderOffsetX = ((Math.random() - 0.5) * 4).toFixed(2);
        let leaderOffsetZ = ((Math.random() - 0.5) * 4).toFixed(2);
        server.runCommandSilent(`execute in ${supportDimension} run summon guardvillagers:guard ${px + parseFloat(leaderOffsetX)} ${spawnY} ${pz + parseFloat(leaderOffsetZ)} ${leaderEntityNBT}`);

        // 2. 随机生成 3 到 5 个普通队员
        let guardCount = Math.floor(Math.random() * 3) + 3; 
        for (let i = 0; i < guardCount; i++) {
            let offsetX = ((Math.random() - 0.5) * 4).toFixed(2);
            let offsetZ = ((Math.random() - 0.5) * 4).toFixed(2);
            server.runCommandSilent(`execute in ${supportDimension} run summon guardvillagers:guard ${px + parseFloat(offsetX)} ${spawnY} ${pz + parseFloat(offsetZ)} ${squadEntityNBT}`);
        }
        
        // 3. 生成 1 个铁傀儡
        let golemOffsetX = ((Math.random() - 0.5) * 4).toFixed(2);
        let golemOffsetZ = ((Math.random() - 0.5) * 4).toFixed(2);
        server.runCommandSilent(`execute in ${supportDimension} run summon minecraft:iron_golem ${px + parseFloat(golemOffsetX)} ${spawnY} ${pz + parseFloat(golemOffsetZ)} {CustomName:'{"text":"重型突击机甲","color":"blue"}', Tags:["${squadTag}"]}`);

        // 发放增益状态：缓降 30 秒 (等级 1)，抗性提升 120 秒 (等级 1 放大器 0)
        server.runCommandSilent(`execute in ${supportDimension} run effect give @e[tag=${squadTag}] minecraft:slow_falling 30 0 true`);
        server.runCommandSilent(`execute in ${supportDimension} run effect give @e[tag=${squadTag}] minecraft:resistance 120 0 true`);
        
        // 移除 Tag 防止冲突
        server.runCommandSilent(`execute in ${supportDimension} run tag @e[tag=${squadTag}] remove ${squadTag}`);
    }

    // --- 10. 空降精英部队增援 ---
    else if (itemId === 'kubejs:call_airborne_elite') {
        player.tell("§6[联合基地] 目标确认！烟雾弹掩护，精英突击队将在 5 秒后进入战场！");
        
        let spawnY = py + 32;
        let maxY = level.getMaxBuildHeight();
        
        // 向上寻找合法的空气方块
        while (spawnY <= maxY) {
            let blockId = level.getBlock(px, spawnY, pz).id;
            if (blockId === 'minecraft:air' || blockId === 'minecraft:cave_air' || blockId === 'minecraft:void_air') {
                break;
            }
            spawnY++;
        }
        if (spawnY > maxY) spawnY = maxY - 2;

        // 第一阶段：立即空投诱饵弹和烟雾弹 (9x9 范围内)
        let flareCount = Math.floor(Math.random() * 6) + 3; // 3 到 8 颗
        let smokeCount = Math.floor(Math.random() * 5) + 4; // 4 到 8 颗

        for (let i = 0; i < flareCount; i++) {
            let offsetX = (Math.random() - 0.5) * 9;
            let offsetZ = (Math.random() - 0.5) * 9;
            server.runCommandSilent(`execute in ${supportDimension} positioned ${px + offsetX} ${spawnY} ${pz + offsetZ} run summon superbwarfare:flare_decoy ~ ~ ~ {Motion:[0.0, -1.0, 0.0]}`);
        }
        for (let i = 0; i < smokeCount; i++) {
            let offsetX = (Math.random() - 0.5) * 9;
            let offsetZ = (Math.random() - 0.5) * 9;
            server.runCommandSilent(`execute in ${supportDimension} positioned ${px + offsetX} ${spawnY} ${pz + offsetZ} run summon superbwarfare:m18_smoke_grenade ~ ~ ~ {Motion:[0.0, -1.0, 0.0]}`);
        }

        // 第二阶段：延迟 5 秒 (100 ticks) 后空投突击卫队
        // 唯一 Tag 防止多个玩家同时呼叫精英空降时互相影响。
        let eliteTag = `airborne_elite_${server.tickCount}_${String(player.username).replace(/[^A-Za-z0-9_]/g, '_')}`;
        server.scheduleInTicks(100, () => {
            // 【修改】近战精锐护甲 NBT：沉浸工程 钢甲全套 (保护4，荆棘3，Damage:0)
            let meleeArmorNBT = `[{id:"immersiveengineering:armor_steel_boots",Count:1b,tag:{Damage:0,Enchantments:[{id:"minecraft:protection",lvl:4s},{id:"minecraft:thorns",lvl:3s}]}},{id:"immersiveengineering:armor_steel_leggings",Count:1b,tag:{Damage:0,Enchantments:[{id:"minecraft:protection",lvl:4s},{id:"minecraft:thorns",lvl:3s}]}},{id:"immersiveengineering:armor_steel_chestplate",Count:1b,tag:{Damage:0,Enchantments:[{id:"minecraft:protection",lvl:4s},{id:"minecraft:thorns",lvl:3s}]}},{id:"immersiveengineering:armor_steel_helmet",Count:1b,tag:{Damage:0,Enchantments:[{id:"minecraft:protection",lvl:4s},{id:"minecraft:thorns",lvl:3s}]}}]`;
            
            // 远程精锐护甲 NBT：保留原有的 铁甲全套
            let rangedArmorNBT = `[{id:"minecraft:iron_boots",Count:1b,tag:{Enchantments:[{id:"minecraft:protection",lvl:4s},{id:"minecraft:thorns",lvl:3s}]}},{id:"minecraft:iron_leggings",Count:1b,tag:{Enchantments:[{id:"minecraft:protection",lvl:4s},{id:"minecraft:thorns",lvl:3s}]}},{id:"minecraft:iron_chestplate",Count:1b,tag:{Enchantments:[{id:"minecraft:protection",lvl:4s},{id:"minecraft:thorns",lvl:3s}]}},{id:"minecraft:iron_helmet",Count:1b,tag:{Enchantments:[{id:"minecraft:protection",lvl:4s},{id:"minecraft:thorns",lvl:3s}]}}]`;

            // 【修改】近战武器 NBT：通用机械 钢制帕克塞尔 (锋利5，Damage:0) + 耐久3盾牌
            let meleeHandNBT = `[{id:"mekanismtools:steel_paxel",Count:1b,tag:{Damage:0,Enchantments:[{id:"minecraft:sharpness",lvl:5s}]}},{id:"minecraft:shield",Count:1b,tag:{Enchantments:[{id:"minecraft:unbreaking",lvl:3s}]}}]`;
            
            // 远程武器 NBT：弩 (多重射击，快速装填3) + 64个烟花火箭
            let rangedHandNBT = `[{id:"minecraft:crossbow",Count:1b,tag:{Enchantments:[{id:"minecraft:multishot",lvl:1s},{id:"minecraft:quick_charge",lvl:3s}]}},{id:"minecraft:firework_rocket",Count:64b}]`;

            // 组合完整的 Summon NBT 字符串
            let meleeEntityNBT = `{CustomName:'{"text":"联合基地突击卫队","color":"gold"}', Tags:["${eliteTag}"], ArmorItems:${meleeArmorNBT}, HandItems:${meleeHandNBT}}`;
            let rangedEntityNBT = `{CustomName:'{"text":"联合基地突击卫队","color":"gold"}', Tags:["${eliteTag}"], ArmorItems:${rangedArmorNBT}, HandItems:${rangedHandNBT}}`;

            // 生成 6 名近战精锐
            for (let i = 0; i < 6; i++) {
                let offsetX = ((Math.random() - 0.5) * 6).toFixed(2);
                let offsetZ = ((Math.random() - 0.5) * 6).toFixed(2);
                server.runCommandSilent(`execute in ${supportDimension} run summon guardvillagers:guard ${px + parseFloat(offsetX)} ${spawnY} ${pz + parseFloat(offsetZ)} ${meleeEntityNBT}`);
            }

            // 生成 2 名远程精锐（烟花爆破手）
            for (let i = 0; i < 2; i++) {
                let offsetX = ((Math.random() - 0.5) * 6).toFixed(2);
                let offsetZ = ((Math.random() - 0.5) * 6).toFixed(2);
                server.runCommandSilent(`execute in ${supportDimension} run summon guardvillagers:guard ${px + parseFloat(offsetX)} ${spawnY} ${pz + parseFloat(offsetZ)} ${rangedEntityNBT}`);
            }

            // 给予临时标签实体 Buff 
            // 缓降 30 秒 (等级 1 放大器 0)
            server.runCommandSilent(`execute in ${supportDimension} run effect give @e[tag=${eliteTag}] minecraft:slow_falling 30 0 true`);
            // 抗性提升 3 持续 360 秒 (放大器 2 对应等级 3)
            server.runCommandSilent(`execute in ${supportDimension} run effect give @e[tag=${eliteTag}] minecraft:resistance 360 2 true`);

            // 发放完毕后立刻移除标签
            server.runCommandSilent(`execute in ${supportDimension} run tag @e[tag=${eliteTag}] remove ${eliteTag}`);
        });
    }

});


// ==========================================
// 4. 手持环境治理与防化设备逻辑
// ==========================================
ItemEvents.rightClicked(event => {
    const { item, player, level, server } = event;
    const id = item.id;
    
    // 判断是否为本次注册的四个手持设备
    const isGasScrubber = (id === 'kubejs:portable_gas_scrubber' || id === 'kubejs:base_portable_gas_scrubber');
    const isSporeSweeper = (id === 'kubejs:cryogenic_spore_sweeper' || id === 'kubejs:base_cryogenic_spore_sweeper');

    if (!isGasScrubber && !isSporeSweeper) return;

    // --- 统一硬核冷却锁 ---
    let currentTick = server.tickCount;
    let cdKey = `cd_${id}`;
    let lastUseTick = player.persistentData[cdKey] || 0; 
    let cooldownTicks = 100; // 100 tick = 5 秒

    // 防服务器重启死锁：如果当前刻小于记录的刻，重置记录
    if (currentTick < lastUseTick) {
        lastUseTick = 0;
    }

    if (currentTick - lastUseTick < cooldownTicks) {
        return;
    }
    
    player.persistentData[cdKey] = currentTick;
    // 【修改】移除了这里的 addItemCooldown
    
    let px = Math.floor(player.x);
    let py = Math.floor(player.y);
    let pz = Math.floor(player.z);
    let cleared = 0;

    // 【1】 气动洗刷器逻辑
    if (isGasScrubber) {
        let radius = 4;
        for (let x = px - radius; x <= px + radius; x++) {
            for (let y = py - radius; y <= py + radius; y++) {
                for (let z = pz - radius; z <= pz + radius; z++) {
                    let block = level.getBlock(x, y, z);
                    let bid = block.id;
                    if (bid === 'adpother:carbon' || bid === 'adpother:sulfur' || bid === 'adpother:dust') {
                        block.set('minecraft:air');
                        cleared++;
                    }
                }
            }
        }

        if (cleared > 0) {
            player.tell(`§a[气动洗刷器] 成功清理了 ${cleared} 个常规污染方块。`);
            player.playSound('minecraft:block.fire.extinguish');
            player.swing();
        } else {
            player.tell(`§7[气动洗刷器] 附近没有检测到可清理的常规污染。`);
        }

        if (id === 'kubejs:portable_gas_scrubber' || (id === 'kubejs:base_portable_gas_scrubber' && cleared > 0)) {
            item.damageValue++;
            if (item.damageValue >= item.maxDamage) {
                item.count--;
                player.playSound('minecraft:entity.item.break');
            }
        }
    } 
    
    // 【2】 液氮抑制器逻辑
    else if (isSporeSweeper) {
        let radius = 8;
        for (let x = px - radius; x <= px + radius; x++) {
            for (let y = py - radius; y <= py + radius; y++) {
                for (let z = pz - radius; z <= pz + radius; z++) {
                    let block = level.getBlock(x, y, z);
                    if (block.id === 'adpother:spore_cloud') {
                        block.set('minecraft:air');
                        cleared++;
                    }
                }
            }
        }

        if (cleared > 0) {
            player.tell(`§b[液氮抑制器] 极冻射流释放，粉碎了 ${cleared} 个变异孢子云！`);
            player.playSound('minecraft:item.bucket.empty_powder_snow');
            player.swing();
            server.runCommandSilent(`execute at ${player.username} run particle minecraft:snowflake ~ ~ ~ 8 8 8 0.1 200 normal`);
        } else {
            player.tell(`§7[液氮抑制器] 附近未检测到高危孢子云。`);
        }

        if (id === 'kubejs:cryogenic_spore_sweeper' || (id === 'kubejs:base_cryogenic_spore_sweeper' && cleared > 0)) {
            item.damageValue++;
            if (item.damageValue >= item.maxDamage) {
                item.count--;
                player.playSound('minecraft:entity.item.break');
            }
        }
    }
    
    // 【修改】将发包同步放置于耐久操作之后，修复UI冻结死锁
    player.addItemCooldown(item.id, cooldownTicks);
});


// ==========================================
// 5. 重型阵列净化塔 (全局伺服器独立运作 + 过载自毁 + 清理实体gas)
// ==========================================
const TOWER_KEY = 'industrial_towers_data';

// 【1】放置时记录坐标
BlockEvents.placed('kubejs:industrial_purification_tower', event => {
    const { block, server, level } = event;
    let locStr = `${level.dimension.toString()};${block.x};${block.y};${block.z}`;
    let dataStr = server.persistentData.getString(TOWER_KEY) || "";
    
    let towers = dataStr ? String(dataStr).split('|').filter(s => s.trim() !== '') : [];
    if (!towers.includes(locStr)) {
        towers.push(locStr);
        server.persistentData.putString(TOWER_KEY, towers.join('|'));
    }
});

// 【2】破坏时移除坐标
BlockEvents.broken('kubejs:industrial_purification_tower', event => {
    const { block, server, level } = event;
    let locStr = `${level.dimension.toString()};${block.x};${block.y};${block.z}`;
    let dataStr = server.persistentData.getString(TOWER_KEY) || "";
    
    let towers = dataStr ? String(dataStr).split('|').filter(s => s.trim() !== '') : [];
    let index = towers.indexOf(locStr);
    if (index !== -1) {
        towers.splice(index, 1);
        server.persistentData.putString(TOWER_KEY, towers.join('|'));
    }
});



// ==========================================
// 7. 区域污染裂解装置逻辑 (区块级清理)
// ==========================================
ItemEvents.rightClicked(event => {
    const { item, player, level, server } = event;
    if (item.id !== 'kubejs:area_pollution_cracker') return;

    // 防止玩家狂按导致瞬间极大的区块遍历运算力消耗
    player.addItemCooldown(item, 20);

    // 扣除物品 (除非处于创造模式)
    if (!player.isCreative()) {
        item.count--;
    }
    player.swing();

    // 计算玩家当前所在的区块边界
    let chunkX = Math.floor(player.x / 16);
    let chunkZ = Math.floor(player.z / 16);
    
    let startX = chunkX * 16;
    let endX = startX + 15;
    let startZ = chunkZ * 16;
    let endZ = startZ + 15;
    
    let minY = level.getMinBuildHeight();
    let maxY = level.getMaxBuildHeight();

    let clearedBlocks = 0;
    let clearedEntities = 0;

    // 【1】 清理区块内的实体污染 (排除孢子云)
    // 只查询当前区块 AABB；同时先转成字符串，避免 EntityType 与字符串做 !== 时出现错误判定。
    let AABBClass = Java.loadClass('net.minecraft.world.phys.AABB');
    let entityBox = new AABBClass(startX, minY, startZ, endX + 1, maxY, endZ + 1);
    level.getEntitiesWithin(entityBox).forEach(entity => {
        let typeStr = String(entity.type);
        if (typeStr.startsWith('adpother:') && typeStr !== 'adpother:spore_cloud') {
            entity.discard();
            clearedEntities++;
        }
    });

    // 【2】 清理区块内的三种污染方块
    for (let x = startX; x <= endX; x++) {
        for (let y = minY; y < maxY; y++) {
            for (let z = startZ; z <= endZ; z++) {
                let block = level.getBlock(x, y, z);
                let bid = block.id;
                // 仅匹配碳、硫、粉尘，忽略孢子云
                if (bid === 'adpother:carbon' || bid === 'adpother:sulfur' || bid === 'adpother:dust') {
                    block.set('minecraft:air');
                    clearedBlocks++;
                }
            }
        }
    }

    // 反馈特效与提示
    player.playSound('minecraft:entity.generic.explode'); 
    player.playSound('minecraft:block.beacon.activate');  
    
    server.runCommandSilent(`execute in ${level.dimension.toString()} positioned ${player.x} ${player.y} ${player.z} run particle minecraft:totem_of_undying ~ ~ ~ 8 8 8 0.1 200 normal`);
    
    // 【新增】生成辐射负面效果
    server.runCommandSilent(`execute at ${player.username} run mek radiation add 2`);
    
    // 修复提示 Bug：使用 Text.of 包装字符串，确保游戏能够正确解析并输出
    player.tell(Text.of(`§a[净化系统] 区域裂解完成！在当前区块内共清理 ${clearedEntities} 个污染实体，瓦解 ${clearedBlocks} 个污染方块。§c[警告] 装置解体伴随少量辐射泄漏！`));
});

// ==========================================
// 8. 區域感染裂解裝置邏輯 (區塊級孢子清理)
// ==========================================
ItemEvents.rightClicked(event => {
    const { item, player, level, server } = event;
    if (item.id !== 'kubejs:area_infection_cracker') return;

    // 防止玩家狂按導致瞬間極大的區塊遍歷運算力消耗
    player.addItemCooldown(item, 20);

    // 扣除物品 (除非處於創造模式)
    if (!player.isCreative()) {
        item.count--;
    }
    player.swing();

    // 計算玩家當前所在的區塊邊界
    let chunkX = Math.floor(player.x / 16);
    let chunkZ = Math.floor(player.z / 16);
    
    let startX = chunkX * 16;
    let endX = startX + 15;
    let startZ = chunkZ * 16;
    let endZ = startZ + 15;
    
    let minY = level.getMinBuildHeight();
    let maxY = level.getMaxBuildHeight();

    let clearedBlocks = 0;
    let clearedEntities = 0;

    // 【1】 清理區塊內的所有污染實體
    let AABBClass = Java.loadClass('net.minecraft.world.phys.AABB');
    let entityBox = new AABBClass(startX, minY, startZ, endX + 1, maxY, endZ + 1);
    level.getEntitiesWithin(entityBox).forEach(entity => {
        let typeStr = String(entity.type);
        if (typeStr.startsWith('adpother:')) {
            entity.discard();
            clearedEntities++;
        }
    });

    // 【2】 清理區塊內的孢子雲方塊
    for (let x = startX; x <= endX; x++) {
        for (let y = minY; y < maxY; y++) {
            for (let z = startZ; z <= endZ; z++) {
                let block = level.getBlock(x, y, z);
                // 僅匹配高危孢子雲方塊
                if (block.id === 'adpother:spore_cloud') {
                    block.set('minecraft:air');
                    clearedBlocks++;
                }
            }
        }
    }

    // 反饋特效與提示 (已修正音效 ID)
    player.playSound('minecraft:entity.generic.explode'); 
    player.playSound('minecraft:item.bucket.empty_powder_snow'); 
    
    server.runCommandSilent(`execute in ${level.dimension.toString()} positioned ${player.x} ${player.y} ${player.z} run particle minecraft:snowflake ~ ~ ~ 8 8 8 0.1 200 normal`);
    
    // 生成輻射負面效果
    server.runCommandSilent(`execute at ${player.username} run mek radiation add 2`);
    
    // 文本提示
    player.tell(Text.of(`§b[生化抑制系統] 区域孢子感染裂解完成！在当前区块內共清理 ${clearedEntities} 个污染实体，彻底裂解 ${clearedBlocks} 团孢子云。§c[警告] 装置解体伴随少量辐射泄露！`));
});

ServerEvents.recipes(event => {
    
    // ==========================================
    // 消耗型裂解装置合成配方 (原版工作台 3x3)
    // ==========================================

    // 定义可以互相替换的碳基材料阵列
    const carbonMaterials = [
        'immersivepetroleum:petcoke',
        'immersiveengineering:ingot_hop_graphite',
        'spore:compound_plate'
    ];

    // 1. 区域污染裂解装置 (使用钚)
    event.shaped('kubejs:area_pollution_cracker', [
        'CRC',
        'RPR',
        'CRC'
    ], {
        R: 'alexscaves:uranium_rod',
        C: carbonMaterials,
        P: 'mekanism:pellet_plutonium'
    });

    // 2. 区域感染裂解装置 (使用钋)
    event.shaped('kubejs:area_infection_cracker', [
        'CRC',
        'RPR',
        'CRC'
    ], {
        R: 'alexscaves:uranium_rod',
        C: carbonMaterials,
        P: 'mekanism:pellet_polonium'
    });

});

// ==========================================
// 9. 区域孢子吸纳器 (全局独立运作 + 过载反噬 + 露天检测 + 清理实体gas)
// ==========================================
const ABSORBER_KEY = 'spore_absorbers_data';

// 【1】放置时记录坐标
BlockEvents.placed('kubejs:area_spore_absorber', event => {
    const { block, server, level } = event;
    let locStr = `${level.dimension.toString()};${block.x};${block.y};${block.z}`;
    let dataStr = server.persistentData.getString(ABSORBER_KEY) || "";
    
    let absorbers = dataStr ? String(dataStr).split('|').filter(s => s.trim() !== '') : [];
    if (!absorbers.includes(locStr)) {
        absorbers.push(locStr);
        server.persistentData.putString(ABSORBER_KEY, absorbers.join('|'));
    }
});

// 【2】破坏时移除坐标
BlockEvents.broken('kubejs:area_spore_absorber', event => {
    const { block, server, level } = event;
    let locStr = `${level.dimension.toString()};${block.x};${block.y};${block.z}`;
    let dataStr = server.persistentData.getString(ABSORBER_KEY) || "";
    
    let absorbers = dataStr ? String(dataStr).split('|').filter(s => s.trim() !== '') : [];
    let index = absorbers.indexOf(locStr);
    if (index !== -1) {
        absorbers.splice(index, 1);
        server.persistentData.putString(ABSORBER_KEY, absorbers.join('|'));
    }
});


// priority: 99
// 文件名: unified_environmental_scanner.js
// 功能: 统合环境净化装置的全局预算时间切片扫描引擎
//
// 设计目标：
// 1. 全服务器共享固定扫描预算，设备越多只会排队更久，不会线性放大单 Tick 负载。
// 2. Round-Robin 轮询，避免某一台设备长期独占扫描预算。
// 3. 方块、露天检测、实体清理全部纳入限流；不在 ServerEvents.tick 中对整个任务数组 forEach。
// 4. 不主动加载区块，只处理已经加载的设备所在区块。
// 5. 自动清理已加载区块中的失效设备登记，避免每 10 秒重复生成幽灵任务。

// ==========================================
// 统一配置
// ==========================================
const UDSD_SCANNER_CONFIG = {
    // 每 Tick 全服务器最多读取多少个方块（包含设备校验与露天检测）。
    // 256 = 理论上限约 5120 次方块读取/秒，远低于旧版“每台设备每 Tick 2048 次”。
    blockReadsPerTick: 256,

    // 单台设备一次最多吃掉多少方块预算，然后必须让给下一台设备。
    taskQuantum: 64,

    // 每 Tick 最多做一次整区块实体查询；同区块 200 Tick 内共享结果。
    entityQueriesPerTick: 1,
    entityQueryCooldown: 200,

    // 每 200 Tick（10 秒）开始一轮设备发现。
    discoveryInterval: 200,

    // 设备发现本身也切片，防止登记表异常膨胀时一次性遍历卡顿。
    discoveryEntriesPerTick: 24,

    // 污染净化方块扫描上限固定到 Y=220，并在异维度自动夹紧到合法建筑高度。
    // 这样可以覆盖 Y=200 的 Carbon/Sulfur 富集层，同时避免扫描到世界高度上限。
    scanMinY: 63,
    scanMaxY: 220,

    // 任务运行时每 20 Tick 重新确认一次本体仍存在。
    validationInterval: 20
};

const UDSD_SCANNER_BLOCK_POS = Java.loadClass('net.minecraft.core.BlockPos');
const UDSD_SCANNER_AABB = Java.loadClass('net.minecraft.world.phys.AABB');

// 每次脚本加载都重建纯内存状态。
// 这样 /reload 不会继承旧版 ScannerQueue 的残留任务结构。
global.UDSD_ENV_SCANNER = {
    version: 3,
    tasks: {},
    order: [],
    cursor: 0,
    nextDiscoveryTick: 0,
    discovery: null,
    gasChunkLastQuery: {}
};

function udsdScannerState() {
    return global.UDSD_ENV_SCANNER;
}

function udsdScannerExpectedDeviceId(type) {
    if (type === 'denial') return 'kubejs:area_denial_device';
    if (type === 'tower') return 'kubejs:industrial_purification_tower';
    if (type === 'absorber') return 'kubejs:area_spore_absorber';
    return '';
}

function udsdScannerTaskKey(type, dim, x, y, z) {
    return `${type}_${dim}_${x}_${y}_${z}`;
}

function udsdScannerLocationString(dim, x, y, z) {
    return `${dim};${x};${y};${z}`;
}

function udsdScannerIsAirLike(id) {
    let s = String(id);
    return s === 'minecraft:air' || s === 'minecraft:cave_air' || s === 'minecraft:void_air';
}

function udsdScannerIsAbsorberSkyPassable(id) {
    let s = String(id);
    return udsdScannerIsAirLike(s) || s === 'adpother:spore_cloud' || s === 'adpother:dust';
}

function udsdScannerIsFiniteInt(value) {
    let n = Number(value);
    return isFinite(n) && Math.floor(n) === n;
}

function udsdScannerNormalizeCoords(x, y, z) {
    let nx = Number(x);
    let ny = Number(y);
    let nz = Number(z);
    if (!isFinite(nx) || !isFinite(ny) || !isFinite(nz)) return null;
    return {
        x: Math.floor(nx),
        y: Math.floor(ny),
        z: Math.floor(nz)
    };
}

// ==========================================
// 任务队列：只在入队/删除时修改 order，Tick 中不 Object.keys 全表
// ==========================================
function udsdScannerEnqueue(type, dim, x, y, z) {
    let state = udsdScannerState();
    let coords = udsdScannerNormalizeCoords(x, y, z);
    if (!coords) return false;

    let dimStr = String(dim);
    let key = udsdScannerTaskKey(type, dimStr, coords.x, coords.y, coords.z);
    if (state.tasks[key]) return false;

    state.tasks[key] = {
        key: key,
        type: type,
        dim: dimStr,
        x: coords.x,
        y: coords.y,
        z: coords.z,
        chunkX: coords.x >> 4,
        chunkZ: coords.z >> 4,

        phase: 'validate',
        scanMinY: UDSD_SCANNER_CONFIG.scanMinY,
        scanMaxY: UDSD_SCANNER_CONFIG.scanMaxY,
        scanIndex: 0,
        totalBlocks: 0,
        cleared: 0,

        skyY: coords.y + 1,
        skyMaxY: 0,

        nextValidationTick: 0,
        finished: false
    };

    state.order.push(key);
    return true;
}

function udsdScannerRemoveAt(index) {
    let state = udsdScannerState();
    if (index < 0 || index >= state.order.length) return;

    let key = state.order[index];
    delete state.tasks[key];
    state.order.splice(index, 1);

    if (state.order.length === 0) {
        state.cursor = 0;
        return;
    }

    if (index < state.cursor) state.cursor--;
    if (state.cursor >= state.order.length) state.cursor = 0;
}

function udsdScannerRemoveByKey(key) {
    let state = udsdScannerState();
    let index = state.order.indexOf(key);
    if (index >= 0) {
        udsdScannerRemoveAt(index);
    } else {
        delete state.tasks[key];
    }
}

// ==========================================
// 持久化登记自愈
// ==========================================
function udsdScannerPruneStringRegistry(server, registryKey, dim, x, y, z) {
    let data = server.persistentData;
    let raw = data.getString(registryKey) || '';
    if (!raw) return;

    let target = udsdScannerLocationString(String(dim), x, y, z);
    let parts = String(raw).split('|');
    let kept = [];
    let changed = false;

    for (let i = 0; i < parts.length; i++) {
        let loc = String(parts[i]).trim();
        if (!loc) continue;
        if (loc === target) {
            changed = true;
            continue;
        }
        kept.push(loc);
    }

    if (changed) {
        data.putString(registryKey, kept.join('|'));
    }
}

function udsdScannerPruneDenialRegistry(server, dim, x, y, z) {
    let data = server.persistentData;
    let list = data.denialDevices;
    if (!list || list.length <= 0) return;

    let newList = [];
    let changed = false;
    let dimStr = String(dim);

    for (let i = 0; i < list.length; i++) {
        let device = list[i];
        if (!device) continue;

        let same =
            String(device.dim) === dimStr &&
            Number(device.x) === x &&
            Number(device.y) === y &&
            Number(device.z) === z;

        if (same) {
            changed = true;
        } else {
            newList.push(device);
        }
    }

    if (changed) data.denialDevices = newList;
}

function udsdScannerPruneTaskRegistry(server, task) {
    if (!task) return;

    if (task.type === 'denial') {
        udsdScannerPruneDenialRegistry(server, task.dim, task.x, task.y, task.z);
    } else if (task.type === 'tower') {
        udsdScannerPruneStringRegistry(server, TOWER_KEY, task.dim, task.x, task.y, task.z);
    } else if (task.type === 'absorber') {
        udsdScannerPruneStringRegistry(server, ABSORBER_KEY, task.dim, task.x, task.y, task.z);
    }
}

// ==========================================
// 实体 gas 清理：不用 JS forEach，且同区块 10 秒内共享一次查询
// ==========================================
function udsdScannerClearChunkGas(level, startX, endX, startZ, endZ, clearSupportScent) {
    let box = new UDSD_SCANNER_AABB(
        startX, level.getMinBuildHeight(), startZ,
        endX + 1, level.getMaxBuildHeight(), endZ + 1
    );

    let entities = level.getEntitiesWithin(box);
    if (!entities) return 0;

    let count = 0;
    let size = 0;
    let javaList = false;

    try {
        size = Number(entities.size());
        javaList = true;
    } catch (ignored) {
        size = Number(entities.length || 0);
    }

    if (!isFinite(size) || size <= 0) return 0;

    for (let i = 0; i < size; i++) {
        let entity = null;
        try {
            entity = javaList ? entities.get(i) : entities[i];
        } catch (ignored) {
            entity = null;
        }

        if (!entity) continue;
        let entityType = String(entity.type);
        if (entityType === 'adpother:gas' || (clearSupportScent && entityType === 'spore:scent')) {
            entity.discard();
            count++;
        }
    }

    return count;
}

// ==========================================
// 设备发现：每 10 秒启动，但登记表遍历本身也按 Tick 限流
// ==========================================
function udsdScannerParseRegistry(raw) {
    let result = [];
    if (!raw) return result;

    let split = String(raw).split('|');
    let seen = {};

    for (let i = 0; i < split.length; i++) {
        let loc = String(split[i]).trim();
        if (!loc || seen[loc]) continue;
        seen[loc] = true;
        result.push(loc);
    }

    return result;
}

function udsdScannerBeginDiscovery(server, currentTick) {
    let state = udsdScannerState();
    let data = server.persistentData;

    state.discovery = {
        phase: 0,
        denialIndex: 0,
        towerIndex: 0,
        absorberIndex: 0,
        towerEntries: udsdScannerParseRegistry(data.getString(TOWER_KEY) || ''),
        absorberEntries: udsdScannerParseRegistry(data.getString(ABSORBER_KEY) || ''),
        denialStaleKeys: {},
        denialNeedsPrune: false
    };

    state.nextDiscoveryTick = currentTick + UDSD_SCANNER_CONFIG.discoveryInterval;
}

function udsdScannerTryDiscoverDevice(server, type, dim, x, y, z, deferDenialPrune) {
    let coords = udsdScannerNormalizeCoords(x, y, z);
    if (!coords) return 'invalid';

    let dimStr = String(dim);
    if (!dimStr || dimStr === 'undefined' || dimStr === 'null') return 'invalid';

    let level = server.getLevel(dimStr);
    if (!level) {
        // 未加载/不存在的维度不擅自删数据，避免兼容维度动态注册时误清。
        return 'keep';
    }

    let pos = new UDSD_SCANNER_BLOCK_POS(coords.x, coords.y, coords.z);
    if (!level.isLoaded(pos)) {
        // 绝不为了净化设备强制加载区块。
        return 'keep';
    }

    let expected = udsdScannerExpectedDeviceId(type);
    let actual = String(level.getBlock(coords.x, coords.y, coords.z).id);
    if (actual !== expected) {
        if (type === 'denial') {
            if (!deferDenialPrune) {
                udsdScannerPruneDenialRegistry(server, dimStr, coords.x, coords.y, coords.z);
            }
        } else if (type === 'tower') {
            udsdScannerPruneStringRegistry(server, TOWER_KEY, dimStr, coords.x, coords.y, coords.z);
        } else if (type === 'absorber') {
            udsdScannerPruneStringRegistry(server, ABSORBER_KEY, dimStr, coords.x, coords.y, coords.z);
        }
        return 'stale';
    }

    udsdScannerEnqueue(type, dimStr, coords.x, coords.y, coords.z);
    return 'active';
}

function udsdScannerProcessDiscovery(server) {
    let state = udsdScannerState();
    let discovery = state.discovery;
    if (!discovery) return;

    let data = server.persistentData;
    let budget = UDSD_SCANNER_CONFIG.discoveryEntriesPerTick;

    while (budget > 0 && discovery) {
        // 0 = denialDevices（NBT 列表）
        if (discovery.phase === 0) {
            let list = data.denialDevices;
            let length = list ? Number(list.length || 0) : 0;

            if (discovery.denialIndex >= length) {
                // 仅在确实发现失效登记时重建一次列表，避免边遍历边修改导致漏项。
                if (discovery.denialNeedsPrune) {
                    let currentList = data.denialDevices;
                    let rebuilt = [];
                    let currentLength = currentList ? Number(currentList.length || 0) : 0;

                    for (let i = 0; i < currentLength; i++) {
                        let currentDevice = currentList[i];
                        if (!currentDevice) continue;

                        let coords = udsdScannerNormalizeCoords(
                            currentDevice.x,
                            currentDevice.y,
                            currentDevice.z
                        );

                        if (!coords) {
                            rebuilt.push(currentDevice);
                            continue;
                        }

                        let staleKey = udsdScannerTaskKey(
                            'denial',
                            String(currentDevice.dim),
                            coords.x,
                            coords.y,
                            coords.z
                        );

                        if (!discovery.denialStaleKeys[staleKey]) {
                            rebuilt.push(currentDevice);
                        }
                    }

                    data.denialDevices = rebuilt;
                }

                discovery.phase = 1;
                continue;
            }

            let device = list[discovery.denialIndex++];
            budget--;
            if (!device) continue;

            let result = udsdScannerTryDiscoverDevice(
                server,
                'denial',
                device.dim,
                device.x,
                device.y,
                device.z,
                true
            );

            if (result === 'stale') {
                let coords = udsdScannerNormalizeCoords(device.x, device.y, device.z);
                if (coords) {
                    let staleKey = udsdScannerTaskKey(
                        'denial',
                        String(device.dim),
                        coords.x,
                        coords.y,
                        coords.z
                    );
                    discovery.denialStaleKeys[staleKey] = true;
                    discovery.denialNeedsPrune = true;
                }
            }
            continue;
        }

        // 1 = 重型阵列净化塔
        if (discovery.phase === 1) {
            if (discovery.towerIndex >= discovery.towerEntries.length) {
                discovery.phase = 2;
                continue;
            }

            let loc = discovery.towerEntries[discovery.towerIndex++];
            budget--;
            let p = String(loc).split(';');
            if (p.length < 4) continue;

            udsdScannerTryDiscoverDevice(
                server,
                'tower',
                p[0],
                Number(p[1]),
                Number(p[2]),
                Number(p[3])
            );
            continue;
        }

        // 2 = 区域孢子吸纳器
        if (discovery.phase === 2) {
            if (discovery.absorberIndex >= discovery.absorberEntries.length) {
                state.discovery = null;
                discovery = null;
                break;
            }

            let loc = discovery.absorberEntries[discovery.absorberIndex++];
            budget--;
            let p = String(loc).split(';');
            if (p.length < 4) continue;

            udsdScannerTryDiscoverDevice(
                server,
                'absorber',
                p[0],
                Number(p[1]),
                Number(p[2]),
                Number(p[3])
            );
        }
    }
}

// ==========================================
// 任务失效/完成结算
// ==========================================
function udsdScannerFailCoveredAbsorber(server, level, task) {
    server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y} ${task.z} run playsound minecraft:block.dispenser.fail block @a[distance=..64] ~ ~ ~ 1.0 0.5`);
    server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y} ${task.z} run playsound minecraft:block.fire.extinguish block @a[distance=..64] ~ ~ ~ 1.0 1.0`);
    server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y + 1} ${task.z} run particle minecraft:smoke ~ ~ ~ 0.5 0.5 0.5 0.1 10 normal`);

    let blockAbove = level.getBlock(task.x, task.y + 1, task.z);
    if (udsdScannerIsAirLike(blockAbove.id)) {
        blockAbove.set('adpother:dust');
    }
}

function udsdScannerFinishTask(server, level, task) {
    let deviceId = String(level.getBlock(task.x, task.y, task.z).id);
    let expected = udsdScannerExpectedDeviceId(task.type);

    if (deviceId !== expected) {
        udsdScannerPruneTaskRegistry(server, task);
        return;
    }

    if (task.type === 'denial') {
        if (task.cleared > 0) {
            server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y + 1} ${task.z} run particle minecraft:snowflake ~ ~ ~ 0.5 0.5 0.5 0.05 10 normal`);
        }
        return;
    }

    if (task.type === 'tower') {
        if (task.cleared > 128) {
            level.getBlock(task.x, task.y, task.z).set('minecraft:air');
            udsdScannerPruneStringRegistry(server, TOWER_KEY, task.dim, task.x, task.y, task.z);

            server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y} ${task.z} run particle minecraft:explosion_emitter ~ ~ ~`);
            server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y} ${task.z} run playsound minecraft:entity.generic.explode block @a[distance=..128] ~ ~ ~ 1.0 1.0`);
            server.tell(Text.of(`§c[警报] 坐标 (${task.x}, ${task.y}, ${task.z}) 处的重型阵列净化塔已耗尽自毁！`));
        } else if (task.cleared > 0) {
            server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y + 1} ${task.z} run particle minecraft:cloud ~ ~ ~ 0.5 0.5 0.5 0.05 10 normal`);
        }
        return;
    }

    if (task.type === 'absorber') {
        if (task.cleared > 32) {
            let mound = level.createEntity('spore:mound');
            if (mound) {
                mound.setPosition(task.x + 0.5, task.y + 1.0, task.z + 0.5);
                mound.spawn();
                server.runCommandSilent(`effect give ${mound.uuid} minecraft:resistance infinite 1 true`);
            }

            server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y + 1} ${task.z} run particle minecraft:explosion ~ ~ ~ 1 1 1 0.1 5 normal`);
            server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y} ${task.z} run playsound minecraft:entity.wither.spawn block @a[distance=..128] ~ ~ ~ 0.5 1.0`);
        } else if (task.cleared > 0) {
            server.runCommandSilent(`execute in ${task.dim} positioned ${task.x} ${task.y + 1} ${task.z} run particle minecraft:composter ~ ~ ~ 0.5 0.5 0.5 0.05 10 normal`);
        }
    }
}

// ==========================================
// 单任务执行：返回本次实际消耗的方块读取次数
// ==========================================
function udsdScannerProcessTask(server, task, blockBudget, entityBudget, currentTick) {
    if (!task || blockBudget <= 0) return { reads: 0, remove: false };

    let reads = 0;
    let level = server.getLevel(task.dim);
    if (!level) return { reads: reads, remove: true };

    let devicePos = new UDSD_SCANNER_BLOCK_POS(task.x, task.y, task.z);
    if (!level.isLoaded(devicePos)) {
        // 区块卸载：停止本轮任务，不删除持久化登记。
        return { reads: reads, remove: true };
    }

    // 周期性验证本体。首次 validate 一定检查，此后最长每秒检查一次。
    if (task.phase === 'validate' || currentTick >= task.nextValidationTick) {
        let actual = String(level.getBlock(task.x, task.y, task.z).id);
        reads++;
        task.nextValidationTick = currentTick + UDSD_SCANNER_CONFIG.validationInterval;

        if (actual !== udsdScannerExpectedDeviceId(task.type)) {
            udsdScannerPruneTaskRegistry(server, task);
            return { reads: reads, remove: true };
        }

        if (task.phase === 'validate') {
            task.scanMinY = Math.max(
                UDSD_SCANNER_CONFIG.scanMinY,
                Number(level.getMinBuildHeight())
            );
            task.scanMaxY = Math.min(
                UDSD_SCANNER_CONFIG.scanMaxY,
                Number(level.getMaxBuildHeight()) - 1
            );

            if (task.scanMaxY < task.scanMinY) {
                task.totalBlocks = 0;
            } else {
                task.totalBlocks = (task.scanMaxY - task.scanMinY + 1) * 256;
            }

            if (task.type === 'absorber') {
                task.skyY = task.y + 1;
                task.skyMaxY = Number(level.getMaxBuildHeight()) - 1;
                task.phase = 'sky';
            } else if (task.type === 'tower') {
                task.phase = 'entities';
            } else {
                task.phase = 'blocks';
            }
        }
    }

    if (reads >= blockBudget) return { reads: reads, remove: false };

    // 孢子吸纳器露天检测也切片，并计入全局 block budget。
    if (task.phase === 'sky') {
        while (task.skyY <= task.skyMaxY && reads < blockBudget) {
            let skyId = String(level.getBlock(task.x, task.skyY, task.z).id);
            reads++;

            if (!udsdScannerIsAbsorberSkyPassable(skyId)) {
                udsdScannerFailCoveredAbsorber(server, level, task);
                return { reads: reads, remove: true };
            }

            task.skyY++;
        }

        if (task.skyY <= task.skyMaxY) {
            return { reads: reads, remove: false };
        }

        task.phase = 'entities';
    }

    // gas 实体查询单独限流；同一维度同一区块 10 秒内只查一次。
    if (task.phase === 'entities') {
        if (task.type === 'tower' || task.type === 'absorber') {
            let chunkKey = `${task.dim}_${task.chunkX}_${task.chunkZ}`;
            let state = udsdScannerState();
            let lastQuery = Number(state.gasChunkLastQuery[chunkKey] || -1000000);

            if (currentTick - lastQuery >= UDSD_SCANNER_CONFIG.entityQueryCooldown) {
                if (entityBudget.remaining <= 0) {
                    return { reads: reads, remove: false };
                }

                let startX = task.chunkX * 16;
                let endX = startX + 15;
                let startZ = task.chunkZ * 16;
                let endZ = startZ + 15;

                // 重型净化塔额外消除 Spore 的支援孢气；孢子吸纳器仍保持原有职责。
                let clearedEntities = udsdScannerClearChunkGas(
                    level,
                    startX,
                    endX,
                    startZ,
                    endZ,
                    task.type === 'tower'
                );
                task.cleared += clearedEntities;
                state.gasChunkLastQuery[chunkKey] = currentTick;
                entityBudget.remaining--;
            }
        }

        task.phase = 'blocks';
    }

    if (task.phase !== 'blocks') {
        return { reads: reads, remove: false };
    }

    if (task.totalBlocks <= 0 || task.scanIndex >= task.totalBlocks) {
        udsdScannerFinishTask(server, level, task);
        return { reads: reads, remove: true };
    }

    let startX = task.chunkX * 16;
    let startZ = task.chunkZ * 16;

    while (task.scanIndex < task.totalBlocks && reads < blockBudget) {
        let index = task.scanIndex++;
        let layer = Math.floor(index / 256);
        let inLayer = index - layer * 256;
        let localX = inLayer >> 4;
        let localZ = inLayer & 15;

        let x = startX + localX;
        let y = task.scanMinY + layer;
        let z = startZ + localZ;

        let block = level.getBlock(x, y, z);
        let id = String(block.id);
        reads++;

        if (task.type === 'tower') {
            if (id === 'adpother:carbon' || id === 'adpother:sulfur' || id === 'adpother:dust') {
                block.set('minecraft:air');
                task.cleared++;
            }
        } else if (id === 'adpother:spore_cloud') {
            // denial 与 absorber 都只裂解孢子云。
            block.set('minecraft:air');
            task.cleared++;
        }
    }

    if (task.scanIndex >= task.totalBlocks) {
        udsdScannerFinishTask(server, level, task);
        return { reads: reads, remove: true };
    }

    return { reads: reads, remove: false };
}

// ==========================================
// 引擎主循环：全局固定预算 + Round-Robin
// ==========================================
ServerEvents.tick(event => {
    try {
    let server = event.server;
    let currentTick = server.tickCount;
    let state = udsdScannerState();

    // 发现周期：不会强制加载任何区块。
    if (!state.discovery && currentTick >= state.nextDiscoveryTick) {
        udsdScannerBeginDiscovery(server, currentTick);
    }
    udsdScannerProcessDiscovery(server);

    // 定期清理 gas 查询冷却表：移到 +1400 tick 相位，并通过统一重任务闸门执行。
    // 必须放在 order 空队列的提前返回之前，否则长期无扫描任务时清理永远不会到期执行。
    if (global.udsdIsPeriodicPhaseDue(currentTick, 12000, 1400)) {
        let cycle = Math.floor((currentTick - 1400) / 12000);
        let runCleanup = () => {
            let cleanupTick = Math.floor(Number(server.tickCount));
            let keys = Object.keys(state.gasChunkLastQuery);
            for (let i = 0; i < keys.length; i++) {
                let key = keys[i];
                let last = Number(state.gasChunkLastQuery[key] || 0);
                if (cleanupTick - last > 24000) {
                    delete state.gasChunkLastQuery[key];
                }
            }
        };
        let taskKey = `gas-query-table-cleanup:${cycle}`;
        if (global.udsdEnqueueHeavyTask) global.udsdEnqueueHeavyTask(server, taskKey, runCleanup);
        else runCleanup();
    }

    if (state.order.length === 0) return;

    let remainingReads = UDSD_SCANNER_CONFIG.blockReadsPerTick;
    let entityBudget = { remaining: UDSD_SCANNER_CONFIG.entityQueriesPerTick };

    // 即便若干任务恰好停在“等待实体查询”等零方块阶段，也限制每 Tick 的任务访问次数。
    let maxVisits = Math.max(8, Math.min(state.order.length * 2 + 4, 64));
    let visits = 0;

    while (remainingReads > 0 && state.order.length > 0 && visits < maxVisits) {
        if (state.cursor >= state.order.length) state.cursor = 0;

        let index = state.cursor;
        let key = state.order[index];
        let task = state.tasks[key];

        if (!task) {
            udsdScannerRemoveAt(index);
            visits++;
            continue;
        }

        let quantum = Math.min(UDSD_SCANNER_CONFIG.taskQuantum, remainingReads);
        let result = udsdScannerProcessTask(
            server,
            task,
            quantum,
            entityBudget,
            currentTick
        );

        let used = Math.max(0, Number(result.reads || 0));
        remainingReads -= used;
        visits++;

        if (result.remove) {
            udsdScannerRemoveAt(index);
            // 删除当前槽位后，下一个任务已经移动到同一 index，不递增 cursor。
        } else {
            state.cursor++;
            if (state.cursor >= state.order.length) state.cursor = 0;
        }

        // 防御性保护：若某个异常任务既不消耗预算也不删除，Round-Robin 仍由 maxVisits 截断。
    }


    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/tactical_items_logic.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});


// ==========================================
// 6. 生物孢子诱饵 (Biological Spore Bait) - 完整整合版
// ==========================================
global.udsdTriggerBiologicalSporeBait = function(level, sourcePlayer, px, py, pz) {
    // 合剂可以在任意深度触发；钳制平台高度，避免世界上下边界越界。
    py = Math.max(level.getMinBuildHeight() + 1, Math.min(level.getMaxBuildHeight() - 2, py));

    // --- 生成生物质平台 ---
    const biomassBlocks = ['spore:rooted_biomass', 'spore:biomass_block', 'spore:calcified_biomass_block', 'spore:sicken_biomass_block', 'spore:gastric_biomass_block'];
    for (let x = px - 5; x <= px + 5; x++) {
        for (let z = pz - 5; z <= pz + 5; z++) {
            let targetBlock = level.getBlock(x, py - 1, z);
            if (targetBlock.id === 'minecraft:air' || targetBlock.id === 'minecraft:cave_air') {
                targetBlock.set(biomassBlocks[Math.floor(Math.random() * biomassBlocks.length)]);
            }
        }
    }

    let movedCount = 0;
    let blacklist = ['spore:mound', 'spore:sieger', 'spore:gazenbreacher', 'spore:hindenburg', 'spore:howitzer', 'spore:hohlfresser', 'spore:kraken', 'spore:stahl', 'spore:leviathan', 'spore:arena_tendril', 'spore:scent', 'spore:reconstructor', 'spore:proto', 'spore:vigil', 'spore:umarmed', 'spore:usurper', 'spore:braurei', 'spore:delusioner', 'spore:verva', 'spore:hivetumor'];

    let isAir = id => id === 'minecraft:air' || id === 'minecraft:cave_air' || id === 'minecraft:void_air';
    let findBaitTeleportSpot = () => {
        for (let attempt = 0; attempt < 20; attempt++) {
            let tx = px + Math.floor(Math.random() * 11) - 5;
            let tz = pz + Math.floor(Math.random() * 11) - 5;

            for (let oy = 4; oy >= -4; oy--) {
                let ty = py + oy;
                let feetId = level.getBlock(tx, ty, tz).id;
                let headId = level.getBlock(tx, ty + 1, tz).id;
                let groundId = level.getBlock(tx, ty - 1, tz).id;
                let validGround = !isAir(groundId) && groundId !== 'minecraft:water' && groundId !== 'minecraft:lava';
                if (isAir(feetId) && isAir(headId) && validGround) {
                    return { x: tx + 0.5, y: ty, z: tz + 0.5 };
                }
            }
        }

        for (let attempt = 0; attempt < 12; attempt++) {
            let tx = px + Math.floor(Math.random() * 11) - 5;
            let tz = pz + Math.floor(Math.random() * 11) - 5;
            for (let oy = 0; oy <= 6; oy++) {
                let ty = py + oy;
                if (isAir(level.getBlock(tx, ty, tz).id)) {
                    return { x: tx + 0.5, y: ty, z: tz + 0.5 };
                }
            }
        }
        return null;
    };

    // 诱饵所在区块及相邻八个区块，纵向覆盖维度完整建筑高度。
    let baitChunkX = Math.floor(px / 16);
    let baitChunkZ = Math.floor(pz / 16);
    let AABBClass = Java.loadClass('net.minecraft.world.phys.AABB');
    let baitScanBox = new AABBClass(
        (baitChunkX - 1) * 16, level.getMinBuildHeight(), (baitChunkZ - 1) * 16,
        (baitChunkX + 2) * 16, level.getMaxBuildHeight(), (baitChunkZ + 2) * 16
    );

    level.getEntitiesWithin(baitScanBox).forEach(entity => {
        if (!entity || !entity.isAlive()) return;
        let typeStr = entity.type.toString();
        if (!typeStr.startsWith('spore:') || blacklist.includes(typeStr)) return;

        let destination = findBaitTeleportSpot();
        if (!destination) return;

        entity.teleportTo(destination.x, destination.y, destination.z);
        entity.potionEffects.add('minecraft:resistance', 100, 2, false, true); // 5秒抗性提升 III
        entity.potionEffects.add('minecraft:glowing', 200, 0, false, true); // 10秒发光
        movedCount++;
    });

    let spawnBaitEntity = mobId => {
        let destination = findBaitTeleportSpot();
        if (!destination) return false;
        let mob = level.createEntity(mobId);
        if (!mob) return false;
        mob.setPosition(destination.x, destination.y, destination.z);
        mob.spawn();
        return true;
    };

    let scamperCount = Math.min(Math.floor(movedCount / 3), 3);
    for (let i = 0; i < scamperCount; i++) spawnBaitEntity('spore:scamper');

    if (movedCount > 9) {
        spawnBaitEntity('spore:reconstructor');
        if (sourcePlayer && sourcePlayer.isAlive()) {
            sourcePlayer.tell("§4[警告] 诱饵吸引的生物超过预期，检测到生物质聚合体，准备战斗！");
        }
    }

    let diffStr = sourcePlayer && sourcePlayer.persistentData
        ? (sourcePlayer.persistentData.difficultyLevel || 'normal')
        : 'normal';
    let diffMultiplier = (diffStr === 'expert') ? 2 : (diffStr === 'master') ? 3 : 1;
    for (let i = 0; i < diffMultiplier * 6; i++) spawnBaitEntity('spore:verva');

    if (diffStr === 'master') {
        let reCount = Math.floor(Math.random() * 3);
        for (let i = 0; i < reCount; i++) spawnBaitEntity('spore:reconstructor');
    }

    return movedCount;
};

ItemEvents.rightClicked(event => {
    const { item, player, level, server, block } = event;
    if (item.id !== 'kubejs:biological_spore_bait') return;

    if (player.y < 55 || player.y > 96) {
    player.tell("§c[错误] 诱饵必须在 55-96 高度区域内使用。");
    return;
    }

    player.addItemCooldown(item, 600); 
    player.tell("§a[生物诱导] 诱饵信号已部署，你获得了临时机动性强化！");
    server.runCommandSilent(`effect give ${player.username} minecraft:speed 12 2 true`);
    server.runCommandSilent(`effect give ${player.username} minecraft:jump_boost 12 2 true`);
    player.swing();

    let px = Math.floor(player.x);
    let py = Math.floor(player.y);
    let pz = Math.floor(player.z);
    let playerName = String(player.username);
    let dim = level.dimension.toString();

    // 4. 延迟触发
    server.scheduleInTicks(240, () => {
        let currentPlayer = server.getPlayer(playerName);
        if (!currentPlayer || !currentPlayer.isAlive()) return;

        // [Bugfix] 原代码写成 currentPlayer.distanceToEntity(currentPlayer)，距离永远为 0，
        // 因而“玩家离诱饵超过 96 格则失效”的限制实际上从未生效。
        // 同时这里原先直接使用了未在本作用域定义的 BlockPos，也可能导致延迟回调直接报错。
        let BlockPosClass = Java.loadClass('net.minecraft.core.BlockPos');
        let baitPos = new BlockPosClass(px, py, pz);
        let currentDim = String(currentPlayer.level.dimension);
        let pdx = currentPlayer.x - (px + 0.5);
        let pdy = currentPlayer.y - py;
        let pdz = currentPlayer.z - (pz + 0.5);
        let playerDistanceSq = pdx * pdx + pdy * pdy + pdz * pdz;

        if (currentDim !== dim || playerDistanceSq > 96 * 96 || !level.isLoaded(baitPos)) {
            currentPlayer.tell("§c[警告] 诱饵失效：你已离开部署区域、跨维度或部署区块已经卸载。");
            return;
        }

        let movedCount = global.udsdTriggerBiologicalSporeBait(level, currentPlayer, px, py, pz);

        currentPlayer.tell(`§d[生物诱导] 信号触发！已从所在区块及相邻八个区块牵引 ${movedCount} 个真菌单位至目标位置。`);
        currentPlayer.playSound('minecraft:entity.ender_eye.death', 1.0, 1.0);
    });

    if (!player.isCreative()) item.count--;
});

// ==========================================
// 10. 虫道召唤器完整逻辑
//
// 左键：绑定当前位置，绑定坐标必须低于 Y=120
// 右键：传送到物品绑定的位置
//
// 深槽虫道：
// 1. 随机侵蚀附近方块
// 2. 随机生成 3-12 个孢子云
// 3. 20% 概率生成一只额外拥有 40 点生命上限的肉囊
//
// 机械虫道：
// 随机生成 0-16 个粉尘或硫污染方块
// ==========================================


// ==========================================
//                 基础配置
// ==========================================

const WORMWAY_ITEMS = [
    'kubejs:deep_trench_wormway_summoner',
    'kubejs:mechanical_wormway_summoner'
];

const WORMWAY_AIR_BLOCKS = [
    'minecraft:air',
    'minecraft:cave_air',
    'minecraft:void_air'
];

const WORMWAY_BIOMASS_BLOCKS = [
    'spore:rooted_biomass',
    'spore:biomass_block',
    'spore:calcified_biomass_block',
    'spore:sicken_biomass_block',
    'spore:gastric_biomass_block'
];

const WORMWAY_MECHANICAL_POLLUTION = [
    'adpother:dust',
    'adpother:sulfur'
];

// 虫道不能侵蚀的关键方块
const WORMWAY_PROTECTED_BLOCKS = [
    'minecraft:bedrock',
    'kubejs:joint_base_reinforced_concrete_foundation',
    'minecraft:barrier',
    'minecraft:end_portal',
    'minecraft:end_portal_frame',
    'minecraft:nether_portal',
    'minecraft:command_block',
    'minecraft:chain_command_block',
    'minecraft:repeating_command_block',
    'minecraft:structure_block',
    'minecraft:jigsaw'
];

const WORMWAY_CONFIG = {
    // 绑定位置必须低于该高度
    maxBindingY: 120,

    // 传送后的环境影响范围
    radiusXZ: 4,
    radiusY: 2,

    // 深槽虫道替换普通方块的概率
    biomassReplaceChance: 0.12,

    // 深槽虫道孢子云数量
    deepCloudMin: 3,
    deepCloudMax: 12,

    // 机械虫道污染数量
    mechanicalPollutionMin: 0,
    mechanicalPollutionMax: 16,

    // 深槽虫道生成肉囊的概率
    moundSpawnChance: 0.20,

    // 传送冷却：100 tick = 5 秒
    teleportCooldown: 100
};


// ==========================================
//                 辅助函数
// ==========================================

function isWormwayItem(item) {
    return item && WORMWAY_ITEMS.includes(String(item.id));
}

function isWormwayAir(blockId) {
    return WORMWAY_AIR_BLOCKS.includes(String(blockId));
}

function wormwayRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function wormwayRandomEntry(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// Fisher-Yates 洗牌
function wormwayShuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));

        let temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }

    return array;
}

// 判断方块是否允许被深槽虫道侵蚀
function canWormwayReplaceBlock(block) {
    if (!block) return false;

    let blockId = String(block.id);

    if (isWormwayAir(blockId)) return false;
    if (WORMWAY_PROTECTED_BLOCKS.includes(blockId)) return false;
    if (WORMWAY_BIOMASS_BLOCKS.includes(blockId)) return false;

    // 不替换流体
    if (
        blockId === 'minecraft:water' ||
        blockId === 'minecraft:lava' ||
        blockId.includes('water') ||
        blockId.includes('lava')
    ) {
        return false;
    }

    /*
     * 尝试保护具有方块实体数据的箱子、机器和存储设备。
     * 普通方块通常没有有效的 entityData。
     */
    try {
        let entityData = block.entityData;
        let entityDataString = String(entityData);

        if (
            entityData &&
            entityDataString !== '{}' &&
            entityDataString !== 'null' &&
            entityDataString !== 'undefined'
        ) {
            return false;
        }
    } catch (ignored) {
        // 某些普通方块不支持读取方块实体数据，忽略即可
    }

    return true;
}

// 收集中心附近的空气方块
function collectWormwayAirBlocks(level, centerX, centerY, centerZ) {
    let candidates = [];

    let radiusXZ = WORMWAY_CONFIG.radiusXZ;
    let radiusY = WORMWAY_CONFIG.radiusY;

    for (let x = centerX - radiusXZ; x <= centerX + radiusXZ; x++) {
        for (let y = centerY - radiusY; y <= centerY + radiusY; y++) {
            for (let z = centerZ - radiusXZ; z <= centerZ + radiusXZ; z++) {
                let block = level.getBlock(x, y, z);

                if (!isWormwayAir(block.id)) continue;

                /*
                 * 保留玩家身体所在的两格空气，
                 * 避免孢子云、粉尘或硫直接生成在玩家体内。
                 */
                if (
                    x === centerX &&
                    z === centerZ &&
                    (y === centerY || y === centerY + 1)
                ) {
                    continue;
                }

                candidates.push(block);
            }
        }
    }

    return wormwayShuffle(candidates);
}


// ==========================================
//              深槽虫道环境影响
// ==========================================

function applyDeepTrenchWormwayEffect(level, centerX, centerY, centerZ) {
    let replacedBiomass = 0;

    let radiusXZ = WORMWAY_CONFIG.radiusXZ;
    let radiusY = WORMWAY_CONFIG.radiusY;

    // 随机侵蚀附近的普通方块
    for (let x = centerX - radiusXZ; x <= centerX + radiusXZ; x++) {
        for (let y = centerY - radiusY; y <= centerY + radiusY; y++) {
            for (let z = centerZ - radiusXZ; z <= centerZ + radiusXZ; z++) {
                let block = level.getBlock(x, y, z);

                if (!canWormwayReplaceBlock(block)) continue;

                if (Math.random() < WORMWAY_CONFIG.biomassReplaceChance) {
                    block.set(wormwayRandomEntry(WORMWAY_BIOMASS_BLOCKS));
                    replacedBiomass++;
                }
            }
        }
    }

    // 收集可生成孢子云的空气位置
    let airCandidates = collectWormwayAirBlocks(
        level,
        centerX,
        centerY,
        centerZ
    );

    let requestedCloudCount = wormwayRandomInt(
        WORMWAY_CONFIG.deepCloudMin,
        WORMWAY_CONFIG.deepCloudMax
    );

    let cloudCount = Math.min(
        requestedCloudCount,
        airCandidates.length
    );

    // 生成 3-12 个孢子云
    for (let i = 0; i < cloudCount; i++) {
        airCandidates[i].set('adpother:spore_cloud');
    }

    return {
        biomassCount: replacedBiomass,
        pollutionCount: cloudCount
    };
}


// ==========================================
//              机械虫道环境影响
// ==========================================

function applyMechanicalWormwayEffect(level, centerX, centerY, centerZ) {
    let airCandidates = collectWormwayAirBlocks(
        level,
        centerX,
        centerY,
        centerZ
    );

    let requestedPollutionCount = wormwayRandomInt(
        WORMWAY_CONFIG.mechanicalPollutionMin,
        WORMWAY_CONFIG.mechanicalPollutionMax
    );

    let pollutionCount = Math.min(
        requestedPollutionCount,
        airCandidates.length
    );

    // 随机生成粉尘或硫污染
    for (let i = 0; i < pollutionCount; i++) {
        airCandidates[i].set(
            wormwayRandomEntry(WORMWAY_MECHANICAL_POLLUTION)
        );
    }

    return {
        biomassCount: 0,
        pollutionCount: pollutionCount
    };
}


// ==========================================
//       深槽虫道强化肉囊生成逻辑
// ==========================================

function trySpawnDeepTrenchMound(level, centerX, centerY, centerZ) {
    // 只有 20% 概率触发
    if (Math.random() >= WORMWAY_CONFIG.moundSpawnChance) {
        return false;
    }

    let spawnPos = null;

    /*
     * 在玩家附近寻找：
     * 1. 脚部为空气
     * 2. 头部为空气
     * 3. 脚下存在实体地面
     */
    for (let attempt = 0; attempt < 24; attempt++) {
        let randomX = centerX + wormwayRandomInt(-5, 5);
        let randomZ = centerZ + wormwayRandomInt(-5, 5);

        // 避免直接生成在玩家身上
        if (
            Math.abs(randomX - centerX) <= 1 &&
            Math.abs(randomZ - centerZ) <= 1
        ) {
            continue;
        }

        for (let offsetY = 3; offsetY >= -3; offsetY--) {
            let randomY = centerY + offsetY;

            let feetBlock = level.getBlock(
                randomX,
                randomY,
                randomZ
            );

            let headBlock = level.getBlock(
                randomX,
                randomY + 1,
                randomZ
            );

            let groundBlock = level.getBlock(
                randomX,
                randomY - 1,
                randomZ
            );

            let hasEnoughSpace =
                isWormwayAir(feetBlock.id) &&
                isWormwayAir(headBlock.id);

            let hasValidGround =
                !isWormwayAir(groundBlock.id) &&
                groundBlock.id !== 'minecraft:water' &&
                groundBlock.id !== 'minecraft:lava';

            if (hasEnoughSpace && hasValidGround) {
                spawnPos = {
                    x: randomX + 0.5,
                    y: randomY,
                    z: randomZ + 0.5
                };

                break;
            }
        }

        if (spawnPos) break;
    }

    /*
     * 极端情况下没有找到标准落点，
     * 在玩家侧面进行保底生成。
     */
    if (!spawnPos) {
        spawnPos = {
            x: centerX + 3.5,
            y: centerY,
            z: centerZ + 3.5
        };
    }

    let mound = level.createEntity('spore:mound');

    if (!mound) return false;

    mound.setPosition(
        spawnPos.x,
        spawnPos.y,
        spawnPos.z
    );

    mound.customName = Text.darkRed('深槽增生肉囊');
    mound.customNameVisible = true;

    /*
     * Health Boost 每一级增加 4 点最大生命。
     * amplifier 9 对应效果等级 10：
     * 10 × 4 = 额外 40 点最大生命。
     */
    mound.potionEffects.add(
        'minecraft:health_boost',
        999999,
        9,
        false,
        false
    );

    // 写入来源标记，方便以后继续扩展
    mound.persistentData.deepTrenchSpawned = true;
    mound.persistentData.extraHealth = 40;

    mound.spawn();

    // 将增加的生命值补满
    mound.heal(40);

    level.spawnParticles(
        'minecraft:spore_blossom_air',
        true,
        spawnPos.x,
        spawnPos.y + 1,
        spawnPos.z,
        50,
        1.0,
        1.0,
        1.0,
        0.05
    );

    level.playSound(
        null,
        spawnPos.x,
        spawnPos.y,
        spawnPos.z,
        'minecraft:entity.warden.emerge',
        'hostile',
        1.0,
        0.5
    );

    return true;
}


// ==========================================
//                  左键绑定
// ==========================================

function bindWormwayPosition(event) {
    let player = event.player;
    let item = event.item;
    let level = event.level;
    let server = event.server;

    if (!player || !isWormwayItem(item)) return false;
    if (level.isClientSide()) return true;

    /*
     * 防止 ItemEvents.firstLeftClicked 和
     * BlockEvents.leftClicked 在同一次点击中重复触发。
     */
    let currentTick = server.tickCount;
    let debounceKey = 'wormwayBindDebounceTick';

    let lastBindTick =
        player.persistentData[debounceKey] || -100;

    if (currentTick < lastBindTick) {
        lastBindTick = -100;
    }

    if (currentTick - lastBindTick < 2) {
        return true;
    }

    player.persistentData[debounceKey] = currentTick;

    let dimension = String(level.dimension);

    let x = player.getX();
    let y = player.getY();
    let z = player.getZ();

    let yaw = player.getYaw();
    let pitch = player.getPitch();

    // 虫道锚点必须低于 Y=120
    if (y >= WORMWAY_CONFIG.maxBindingY) {
        player.tell(
            Text.red(
                '§c[虫道系统] 坐标绑定失败：虫道锚点必须位于 Y 轴 120 以下。'
            )
        );

        player.playSound(
            'minecraft:entity.villager.no',
            1.0,
            0.8
        );

        return true;
    }

    /*
     * 坐标保存在当前物品的 NBT 中。
     * 两个召唤器可以分别绑定不同的位置。
     */
    // 先保存当前耐久，避免绑定坐标时重置 Damage
        let savedDamage = Number(item.damageValue || 0);

        // 保留物品原有的全部 NBT
        let preservedNbt = item.nbt || {};

        // 更新虫道绑定数据，并把目的地直接显示在物品 UI 中。
        preservedNbt.WormwayBinding = {
            Dimension: dimension,
            X: x,
            Y: y,
            Z: z,
            Yaw: yaw,
            Pitch: pitch
        };

        let bindingTitle = item.id === 'kubejs:deep_trench_wormway_summoner'
            ? '深槽虫道已绑定'
            : '机械虫道已绑定';
        preservedNbt.display = preservedNbt.display || {};
        preservedNbt.display.Lore = [
            JSON.stringify({ text: bindingTitle, color: 'green', italic: false }),
            JSON.stringify({ text: `维度：${dimension}`, color: 'gray', italic: false }),
            JSON.stringify({
                text: `坐标：${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)}`,
                color: 'aqua',
                italic: false
            })
        ];

        // 写回完整 NBT
        item.nbt = preservedNbt;

        // 恢复绑定前的耐久损伤
        item.damageValue = savedDamage;

    if (item.id === 'kubejs:deep_trench_wormway_summoner') {
        player.tell(
            Text.of(
                `§d[深槽虫道] 生物坐标已经锚定：` +
                `§f${dimension} §7[` +
                `${x.toFixed(1)}, ` +
                `${y.toFixed(1)}, ` +
                `${z.toFixed(1)}]`
            )
        );

        player.playSound(
            'minecraft:block.sculk_sensor.clicking',
            1.0,
            0.6
        );
    } else {
        player.tell(
            Text.of(
                `§7[机械虫道] 空间坐标已经写入：` +
                `§f${dimension} §7[` +
                `${x.toFixed(1)}, ` +
                `${y.toFixed(1)}, ` +
                `${z.toFixed(1)}]`
            )
        );

        player.playSound(
            'minecraft:block.piston.extend',
            1.0,
            1.2
        );
    }

    player.swing();

    return true;
}

// 左键空气时绑定。
// firstLeftClicked 不可取消，因此这里只执行绑定。
ItemEvents.firstLeftClicked(event => {
    bindWormwayPosition(event);
});

// 左键方块时绑定，并阻止误挖方块
BlockEvents.leftClicked(event => {
    if (bindWormwayPosition(event)) {
        event.cancel();
    }
});


// ==========================================
//                  右键传送
// ==========================================

function activateWormwayTeleport(event) {
    let player = event.player;
    let item = event.item;
    let level = event.level;
    let server = event.server;

    if (!player || !isWormwayItem(item)) return false;
    if (level.isClientSide()) return true;

    /*
     * 防止右键方块时 ItemEvents 和 BlockEvents
     * 在同一 Tick 内重复执行。
     */
    let currentTick = server.tickCount;
    let clickDebounceKey = 'wormwayRightClickDebounceTick';

    let lastClickTick =
        player.persistentData[clickDebounceKey] || -100;

    if (currentTick < lastClickTick) {
        lastClickTick = -100;
    }

    if (currentTick - lastClickTick < 2) {
        return true;
    }

    player.persistentData[clickDebounceKey] = currentTick;

    let itemNbt = item.nbt;

    // 尚未绑定
    if (!itemNbt || !itemNbt.WormwayBinding) {
        player.tell(
            Text.red(
                '§c[虫道系统] 尚未绑定目的地，请先左键使用召唤器。'
            )
        );

        player.playSound(
            'minecraft:entity.villager.no',
            1.0,
            1.0
        );

        return true;
    }

    let binding = itemNbt.WormwayBinding;

    let targetDimension = String(binding.Dimension);

    let targetX = Number(binding.X);
    let targetY = Number(binding.Y);
    let targetZ = Number(binding.Z);

    let targetYaw = Number(binding.Yaw || 0);
    let targetPitch = Number(binding.Pitch || 0);

    // 校验维度 ID
    let validDimension =
        /^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(
            targetDimension
        );

    // 校验坐标数据
    let validCoordinates =
        isFinite(targetX) &&
        isFinite(targetY) &&
        isFinite(targetZ) &&
        isFinite(targetYaw) &&
        isFinite(targetPitch);

    if (!validDimension || !validCoordinates) {
        player.tell(
            Text.red(
                '§c[虫道系统] 召唤器中的坐标数据已经损坏，请重新左键绑定。'
            )
        );

        player.playSound(
            'minecraft:block.dispenser.fail',
            1.0,
            0.8
        );

        return true;
    }

    /*
     * 再次检查高度。
     * 这样旧版本中已经绑定的高空坐标也无法继续使用。
     */
    if (targetY >= WORMWAY_CONFIG.maxBindingY) {
        player.tell(
            Text.red(
                '§c[虫道系统] 目标锚点位于 Y 轴 120 或更高，请重新绑定低处坐标。'
            )
        );

        player.playSound(
            'minecraft:block.dispenser.fail',
            1.0,
            0.8
        );

        return true;
    }

    let targetLevel = server.getLevel(targetDimension);

    if (!targetLevel) {
        player.tell(
            Text.red(
                `§c[虫道系统] 无法连接目标维度：${targetDimension}`
            )
        );

        player.playSound(
            'minecraft:block.dispenser.fail',
            1.0,
            0.8
        );

        return true;
    }

    // 传送冷却
    let cooldownKey =
        `wormwayTeleportCooldown_${item.id}`;

    let lastUseTick =
        player.persistentData[cooldownKey] || 0;

    // 服务器重启后重置错误 Tick
    if (currentTick < lastUseTick) {
        lastUseTick = 0;
    }

    if (
        lastUseTick > 0 &&
        currentTick - lastUseTick <
        WORMWAY_CONFIG.teleportCooldown
    ) {
        player.statusMessage =
            Text.red('虫道仍在重新稳定，请稍后再使用。');

        return true;
    }

    player.persistentData[cooldownKey] = currentTick;

    player.addItemCooldown(
        item.id,
        WORMWAY_CONFIG.teleportCooldown
    );

    let playerName = String(player.username);
    let itemId = String(item.id);

    // 控制指令中的小数长度
    let commandX = targetX.toFixed(3);
    let commandY = targetY.toFixed(3);
    let commandZ = targetZ.toFixed(3);

    let commandYaw = targetYaw.toFixed(2);
    let commandPitch = targetPitch.toFixed(2);

    if (itemId === 'kubejs:deep_trench_wormway_summoner') {
        player.tell(
            Text.darkPurple(
                '§5[深槽虫道] 生物腔道正在撕开空间……'
            )
        );

        player.playSound(
            'minecraft:entity.warden.emerge',
            1.0,
            0.7
        );
    } else {
        player.tell(
            Text.gray(
                '§7[机械虫道] 齿轮坐标阵列正在折叠空间……'
            )
        );

        player.playSound(
            'minecraft:block.piston.contract',
            1.0,
            0.8
        );
    }

    player.swing();

    // 执行跨维度传送
    server.runCommandSilent(
        `execute in ${targetDimension} run tp ` +
        `${playerName} ` +
        `${commandX} ${commandY} ${commandZ} ` +
        `${commandYaw} ${commandPitch}`
    );

    /*
     * 延迟 2 Tick 处理环境影响，
     * 确保玩家已经到达目标维度。
     */
    server.scheduleInTicks(2, () => {
        let currentPlayer =
            server.getPlayer(playerName);

        if (
            !currentPlayer ||
            !currentPlayer.isAlive()
        ) {
            return;
        }

        let arrivalDimension =
            String(currentPlayer.level.dimension);

        if (arrivalDimension !== targetDimension) {
            currentPlayer.tell(
                Text.red(
                    '§c[虫道系统] 空间连接异常，环境塑形程序已经中止。'
                )
            );

            return;
        }

        let arrivalLevel = currentPlayer.level;

        let centerX =
            Math.floor(currentPlayer.getX());

        let centerY =
            Math.floor(currentPlayer.getY());

        let centerZ =
            Math.floor(currentPlayer.getZ());

        // ======================================
// 深槽虫道抵达效果
// ======================================
if (
    itemId ===
    'kubejs:deep_trench_wormway_summoner'
) {
    let result =
        applyDeepTrenchWormwayEffect(
            arrivalLevel,
            centerX,
            centerY,
            centerZ
        );

    // 20% 概率生成强化肉囊
    let spawnedMound =
        trySpawnDeepTrenchMound(
            arrivalLevel,
            centerX,
            centerY,
            centerZ
        );

    // ======================================
    // 非共生玩家的虫道感染惩罚
    //
    // mycelium_ef：
    // 180 秒 = 3600 Tick
    // 显示等级 2 = amplifier 1
    //
    // biled：
    // 30 秒 = 600 Tick
    // 显示等级 5 = amplifier 4
    // ======================================
    let hasSymbiosis =
        currentPlayer.potionEffects.isActive(
            'spore:symbiosis'
        );

    if (!hasSymbiosis) {
        currentPlayer.potionEffects.add(
            'spore:mycelium_ef',
            3600,
            1,
            false,
            true
        );

        currentPlayer.potionEffects.add(
            'spore:biled',
            600,
            4,
            false,
            true
        );

        currentPlayer.tell(
            Text.darkRed(
                '§4[深槽虫道] 你尚未与真菌建立共生，虫道黏膜正在侵入你的身体！'
            )
        );

        currentPlayer.playSound(
            'minecraft:entity.guardian.hurt',
            1.0,
            0.6
        );
    } else {
        currentPlayer.tell(
            Text.darkPurple(
                '§5[深槽虫道] 共生组织识别完成，虫道未对你产生排异反应。'
            )
        );
    }

    currentPlayer.tell(
        Text.of(
            `§d[深槽虫道] 空间通道完成展开。`
        )
    );

    if (spawnedMound) {
        currentPlayer.tell(
            Text.darkRed(
                '§4[深槽虫道] 通道壁发生异常增生，一只强化肉囊已经形成！'
            )
        );
    }

    currentPlayer.playSound(
        'minecraft:block.spore_blossom.break',
        1.0,
        0.6
    );

    server.runCommandSilent(
        `execute in ${targetDimension} positioned ` +
        `${centerX} ${centerY} ${centerZ} run particle ` +
        `minecraft:spore_blossom_air ` +
        `~ ~1 ~ 4 2 4 0.05 100 force`
    );
}

// ======================================
// 机械虫道抵达效果
// ======================================
else {
            let result =
                applyMechanicalWormwayEffect(
                    arrivalLevel,
                    centerX,
                    centerY,
                    centerZ
                );

            currentPlayer.tell(
                Text.of(
                    `§7[机械虫道] 空间传输完成。`
                )
            );

            currentPlayer.playSound(
                'minecraft:block.anvil.land',
                0.7,
                1.5
            );

            server.runCommandSilent(
                `execute in ${targetDimension} positioned ` +
                `${centerX} ${centerY} ${centerZ} run particle ` +
                `minecraft:smoke ` +
                `~ ~1 ~ 3 2 3 0.03 80 force`
            );
        }
    });

    return true;
}

// 右键空气时使用
ItemEvents.rightClicked(event => {
    if (activateWormwayTeleport(event)) {
        event.cancel();
    }
});

// 右键方块时使用，并阻止方块自身交互
BlockEvents.rightClicked(event => {
    if (activateWormwayTeleport(event)) {
        event.cancel();
    }
});

// ==========================================
// 虫道召唤器：耐久消耗扩展
//
// 深槽虫道：最大耐久 4
// 机械虫道：最大耐久 16
//
// 只有玩家成功抵达绑定坐标后才扣除耐久。
// 耐久耗尽后保留物品，但禁止继续传送，
// 玩家必须在铁砧中使用对应材料维修。
// ==========================================

const UDSD_WORMWAY_DURABILITY_CONFIG = {
    'kubejs:deep_trench_wormway_summoner': {
        maxDamage: 4,
        brokenMessage:
            '§c[深槽虫道] 诱饵生物质已耗尽，请在铁砧中进行修复。'
    },

    'kubejs:mechanical_wormway_summoner': {
        maxDamage: 16,
        brokenMessage:
            '§c[机械虫道] 机械结构已经完全磨损，请在铁砧中使用任意钢锭进行维修。'
    }
};

// 保存原有的虫道传送函数
const UDSD_ORIGINAL_ACTIVATE_WORMWAY_TELEPORT =
    activateWormwayTeleport;

// 用耐久扩展版本覆盖函数名。
// 原本已经注册的左右键事件会自动调用这个新版本。
activateWormwayTeleport = function (event) {
    let player = event.player;
    let item = event.item;
    let level = event.level;
    let server = event.server;

    if (!player || !item) {
        return UDSD_ORIGINAL_ACTIVATE_WORMWAY_TELEPORT(event);
    }

    let itemId = String(item.id);
    let durabilityConfig =
        UDSD_WORMWAY_DURABILITY_CONFIG[itemId];

    // 不是虫道召唤器，交给原函数处理
    if (!durabilityConfig) {
        return UDSD_ORIGINAL_ACTIVATE_WORMWAY_TELEPORT(event);
    }

    if (level.isClientSide()) return true;

    let currentDamage = Number(item.damageValue || 0);
    let maxDamage = durabilityConfig.maxDamage;

    // ======================================
    // 耐久耗尽：直接禁止建立虫道
    // ======================================
    if (currentDamage >= maxDamage) {
        player.tell(
            Text.of(durabilityConfig.brokenMessage)
        );

        player.playSound(
            'minecraft:entity.item.break',
            1.0,
            0.7
        );

        player.addItemCooldown(itemId, 20);
        return true;
    }

    // ======================================
    // 预先确认本次点击具备传送条件
    // 防止未绑定、非法坐标、冷却中也扣耐久
    // ======================================
    let itemNbt = item.nbt;

    if (!itemNbt || !itemNbt.WormwayBinding) {
        return UDSD_ORIGINAL_ACTIVATE_WORMWAY_TELEPORT(event);
    }

    let binding = itemNbt.WormwayBinding;

    let targetDimension = String(binding.Dimension);
    let targetX = Number(binding.X);
    let targetY = Number(binding.Y);
    let targetZ = Number(binding.Z);

    let validDimension =
        /^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(
            targetDimension
        );

    let validCoordinates =
        isFinite(targetX) &&
        isFinite(targetY) &&
        isFinite(targetZ);

    if (
        !validDimension ||
        !validCoordinates ||
        targetY >= 120 ||
        !server.getLevel(targetDimension)
    ) {
        return UDSD_ORIGINAL_ACTIVATE_WORMWAY_TELEPORT(event);
    }

    // 检查原虫道函数使用的传送冷却
    let currentTick = server.tickCount;

    let cooldownKey =
        `wormwayTeleportCooldown_${itemId}`;

    let lastUseTick =
        player.persistentData[cooldownKey] || 0;

    if (currentTick < lastUseTick) {
        lastUseTick = 0;
    }

    if (
        lastUseTick > 0 &&
        currentTick - lastUseTick <
            WORMWAY_CONFIG.teleportCooldown
    ) {
        // 仍由原函数输出冷却提示
        return UDSD_ORIGINAL_ACTIVATE_WORMWAY_TELEPORT(event);
    }

    // ======================================
    // 防止右键方块时两个事件重复安排耐久扣除
    // ======================================
    let durabilityDebounceKey =
        `wormwayDurabilityUseTick_${itemId}`;

    let lastDurabilityUse =
        player.persistentData[durabilityDebounceKey] || -100;

    if (currentTick < lastDurabilityUse) {
        lastDurabilityUse = -100;
    }

    if (currentTick - lastDurabilityUse < 2) {
        return true;
    }

    player.persistentData[durabilityDebounceKey] =
        currentTick;

    let playerName = String(player.username);

    // 调用原有传送、污染、肉囊生成等全部逻辑
    let originalResult =
        UDSD_ORIGINAL_ACTIVATE_WORMWAY_TELEPORT(event);

    /*
     * 原虫道代码会在抵达后 2 Tick 处理环境效果。
     * 这里延迟 3 Tick 检查玩家是否真正到达，再扣耐久。
     */
    server.scheduleInTicks(3, () => {
        let currentPlayer =
            server.getPlayer(playerName);

        if (
            !currentPlayer ||
            !currentPlayer.isAlive()
        ) {
            return;
        }

        // 必须已经到达绑定维度
        if (
            String(currentPlayer.level.dimension) !==
            targetDimension
        ) {
            return;
        }

        let dx =
            currentPlayer.getX() - targetX;

        let dy =
            currentPlayer.getY() - targetY;

        let dz =
            currentPlayer.getZ() - targetZ;

        let distanceSquared =
            dx * dx + dy * dy + dz * dz;

        /*
         * 玩家必须位于目标坐标 5 格以内。
         * 避免指令失败、被其他系统拦截时错误扣除耐久。
         */
        if (distanceSquared > 25) return;

        // 确认原物品仍然存在
        if (
            !item ||
            String(item.id) !== itemId ||
            item.count <= 0
        ) {
            return;
        }

        let oldDamage =
            Number(item.damageValue || 0);

        let newDamage =
            Math.min(maxDamage, oldDamage + 1);

        /*
         * 直接设置损伤值，不调用 hurtAndBreak。
         * 这样耐久归零后物品不会消失，仍能放入铁砧维修。
         */
        item.damageValue = newDamage;

        let remainingDurability =
            Math.max(0, maxDamage - newDamage);

        // 耐久已经耗尽
        if (remainingDurability <= 0) {
            currentPlayer.tell(
                Text.of(durabilityConfig.brokenMessage)
            );

            currentPlayer.playSound(
                'minecraft:entity.item.break',
                1.0,
                0.8
            );
        }

        // 机械虫道显示剩余使用次数
        else if (
            itemId ===
            'kubejs:mechanical_wormway_summoner'
        ) {
            currentPlayer.statusMessage =
                Text.gray(
                    `机械虫道剩余耐久：${remainingDurability}/${maxDamage}`
                );
        }
    });

    return originalResult;
};

// ==========================================
// 11. 新增便携式战术装备
//     - 联合基地战术终端
//     - 激光目标指示器
//     - 战场遗失物雷达
//     - 紧急撤离信标
// ==========================================

const UDSD_TACTICAL_MISSION_NAMES = {
    'supply_truck': '紧急物资求援',
    'eliminate_fugitive': '武装逃犯清除',
    'crash_retrieve': '坠机货物回收',
    'coalition_trade': '联合基地战地回收',
    'eliminate_wendigo': '温迪戈清除',
    'eliminate_vigil': '观测体清除',
    'protect_hostage': '人质保护',
    'corpse_retrieve': '感染干员遗体回收',
    'eliminate_delusioner': '妄念魔清除'
};

function udsdTacticalReadBoolean(data, key) {
    try {
        if (data && data.contains && data.contains(key)) {
            return data.getBoolean(key);
        }
    } catch (ignored) {
    }

    try {
        return Boolean(data && data[key]);
    } catch (ignored) {
        return false;
    }
}

function udsdTacticalReadNumber(data, key, fallback) {
    try {
        let value = Number(data[key]);
        return isFinite(value) ? value : fallback;
    } catch (ignored) {
        return fallback;
    }
}

function udsdTacticalReadString(data, key, fallback) {
    try {
        let value = data[key];

        if (
            value === null ||
            value === undefined ||
            String(value).trim() === ''
        ) {
            return fallback;
        }

        return String(value);
    } catch (ignored) {
        return fallback;
    }
}

function udsdTacticalFormatSeconds(seconds) {
    let safeSeconds = Math.max(
        0,
        Math.ceil(Number(seconds) || 0)
    );

    let minutes = Math.floor(safeSeconds / 60);
    let remainSeconds = safeSeconds % 60;

    if (minutes > 0) {
        return `${minutes}分${remainSeconds}秒`;
    }

    return `${remainSeconds}秒`;
}

function udsdTacticalFormatTickDeadline(deadlineTick, currentTick) {
    let deadline = Number(deadlineTick || 0);
    let now = Number(currentTick || 0);

    if (!isFinite(deadline) || deadline <= now) {
        return '已结束';
    }

    return udsdTacticalFormatSeconds(
        (deadline - now) / 20
    );
}

function udsdTacticalDamageItem(player, item, maxDamage) {
    if (!player || !item || player.isCreative()) {
        return;
    }

    let oldDamage = Number(item.damageValue || 0);
    let newDamage = oldDamage + 1;

    if (newDamage >= maxDamage) {
        item.count--;

        player.playSound(
            'minecraft:entity.item.break',
            1.0,
            1.0
        );
    } else {
        item.damageValue = newDamage;
    }
}


// ==========================================
// 11.1 联合基地战术终端
// ==========================================
ItemEvents.rightClicked(
    'kubejs:coalition_tactical_terminal',
    event => {
        let player = event.player;
        let server = event.server;
        let data = player.persistentData;
        let serverData = server.persistentData;
        let currentTick = server.tickCount;

        player.addItemCooldown(
            'kubejs:coalition_tactical_terminal',
            20
        );

        let difficulty =
            udsdTacticalReadString(
                data,
                'difficultyLevel',
                'normal'
            );

        let difficultyName = '普通';
        let difficultyColor = '§f';

        if (difficulty === 'expert') {
            difficultyName = '专家';
            difficultyColor = '§c';
        } else if (difficulty === 'master') {
            difficultyName = '大师';
            difficultyColor = '§5';
        }

        let dailyJobEnabled =
            udsdTacticalReadNumber(
                data,
                'dailyJobEnabled',
                1
            ) !== 0;

        let personalPaused =
            udsdTacticalReadBoolean(
                data,
                'dailyJobPaused'
            );

        let globalPaused =
            udsdTacticalReadBoolean(
                serverData,
                'globalDailyJobPaused'
            );

        let lastMissionSuccess =
            udsdTacticalReadBoolean(
                data,
                'lastMissionSuccess'
            );

        let activeMissionId =
            udsdTacticalReadString(
                data,
                'activeMissionId',
                ''
            );

        let activeMissionName =
            activeMissionId
                ? (
                    UDSD_TACTICAL_MISSION_NAMES[
                        activeMissionId
                    ] || activeMissionId
                )
                : '无';

        let missionTimer =
            udsdTacticalReadNumber(
                data,
                'missionTimer',
                0
            );

        let tradeTimer =
            udsdTacticalReadNumber(
                data,
                'tradeTimer',
                0
            );

        let missionCheckTimer =
            udsdTacticalReadNumber(
                data,
                'missionCheckTimer',
                600
            );

        let missionRemainingText = '无进行中任务';

        if (activeMissionId) {
            let remainingTicks = 0;

            if (activeMissionId === 'coalition_trade') {
                remainingTicks = Math.max(
                    0,
                    tradeTimer
                );
            } else if (
                activeMissionId === 'protect_hostage'
            ) {
                remainingTicks = Math.max(
                    0,
                    6000 - missionTimer
                );
            } else {
                remainingTicks = Math.max(
                    0,
                    12000 - missionTimer
                );
            }

            missionRemainingText =
                udsdTacticalFormatSeconds(
                    remainingTicks / 20
                );
        }

        let threat =
            Math.max(
                0,
                Math.floor(
                    udsdTacticalReadNumber(
                        data,
                        'udsdThreat',
                        0
                    )
                )
            );

        let activeRaid =
            udsdTacticalReadBoolean(
                data,
                'activeRaid'
            );

        let personalRaidCooldown =
            udsdTacticalReadNumber(
                data,
                'raidCooldownUntil',
                0
            );

        let globalRaidCooldown =
            udsdTacticalReadNumber(
                serverData,
                'globalRaidCooldown',
                0
            );

        // hit.js 已改为 Majrusz 军团状态驱动，raidPhaseEnd 不再代表正式袭击阶段时间。
        // 终端直接读取 hit.js 持续维护的波次、剩余数量和本波进度。
        let raidWave = Math.max(0, Math.floor(udsdTacticalReadNumber(data, 'raidArmyObservedWave', 0)));
        let raidRemaining = Math.max(0, Math.floor(udsdTacticalReadNumber(data, 'raidArmyWaveLastRemaining', 0)));
        let raidWaveProgress = Math.max(0, Math.min(1, udsdTacticalReadNumber(data, 'raidArmyCurrentProgress', 0)));
        let raidInitialDifficulty = udsdTacticalReadString(data, 'raidInitialDifficulty', difficulty);
        let raidMaxWave = raidInitialDifficulty === 'master' ? 7 : (raidInitialDifficulty === 'expert' ? 4 : 1);

        let hasSettlement =
            udsdTacticalReadBoolean(
                data,
                'hasSettlement'
            );

        let settlementText = '未登记';
        let settlementScore =
            Math.floor(
                udsdTacticalReadNumber(
                    data,
                    'lastSettlementScore',
                    0
                )
            );
        let settlementDefenseTime = Math.max(0, Math.floor(
            udsdTacticalReadNumber(data, 'udsdSettlementDefenseTime', 0)
        ));
        let longDefenseSlots = Math.min(27, Math.floor(settlementDefenseTime / 3));
        let observerHealth = settlementDefenseTime >= 5 ? 300 : (settlementDefenseTime >= 3 ? 150 : 100);
        let observerAbsorption = settlementDefenseTime > 9
            ? Math.min(1000, (settlementDefenseTime - 9) * 40)
            : 0;

        if (hasSettlement) {
            let settlementX =
                Math.floor(
                    udsdTacticalReadNumber(
                        data,
                        'settlementX',
                        0
                    )
                );

            let settlementY =
                Math.floor(
                    udsdTacticalReadNumber(
                        data,
                        'settlementY',
                        0
                    )
                );

            let settlementZ =
                Math.floor(
                    udsdTacticalReadNumber(
                        data,
                        'settlementZ',
                        0
                    )
                );

            settlementText =
                `X:${settlementX}, ` +
                `Y:${settlementY}, ` +
                `Z:${settlementZ}`;
        }

        let hasAirdropCoordinate =
            udsdTacticalReadBoolean(
                data,
                'hasAirdropCoordinate'
            );

        let airdropText = '未绑定';

        if (hasAirdropCoordinate) {
            let airdropX =
                Math.floor(
                    udsdTacticalReadNumber(
                        data,
                        'airdropX',
                        0
                    )
                );

            let airdropY =
                Math.floor(
                    udsdTacticalReadNumber(
                        data,
                        'airdropY',
                        0
                    )
                );

            let airdropZ =
                Math.floor(
                    udsdTacticalReadNumber(
                        data,
                        'airdropZ',
                        0
                    )
                );

            airdropText =
                `X:${airdropX}, ` +
                `Y:${airdropY}, ` +
                `Z:${airdropZ}`;
        }

        let lastCompletedMissionId =
            udsdTacticalReadString(
                data,
                'lastCompletedMissionId',
                ''
            );

        let lastCompletedMissionName =
            lastCompletedMissionId
                ? (
                    UDSD_TACTICAL_MISSION_NAMES[
                        lastCompletedMissionId
                    ] || lastCompletedMissionId
                )
                : '无记录';

        let forceCallUsed =
            udsdTacticalReadBoolean(
                data,
                'forceCallUsed'
            );

        let raidTokenUsed =
            udsdTacticalReadBoolean(
                data,
                'raidTokenUsed'
            );

        let currentDimension =
            String(player.level.dimension);

        let currentX =
            Math.floor(player.getX());

        let currentY =
            Math.floor(player.getY());

        let currentZ =
            Math.floor(player.getZ());

        player.tell(
            Text.of(
                '§8━━━━━━━━ §b联合基地战术终端 §8━━━━━━━━'
            )
        );

        player.tell(
            Text.of(
                `§7个人难度：${difficultyColor}` +
                `${difficultyName} §8(${difficulty})`
            )
        );

        player.tell(
            Text.of(
                `§7每日任务调度：` +
                (
                    dailyJobEnabled
                        ? '§a已启用'
                        : '§c已关闭'
                ) +
                (
                    personalPaused || globalPaused
                        ? ' §e[当前暂停]'
                        : ''
                )
            )
        );

        player.tell(
            Text.of(
                `§7任务奖励权限：` +
                (
                    lastMissionSuccess
                        ? '§a已恢复'
                        : '§c未完成/拒绝访问'
                )
            )
        );

        player.tell(
            Text.of(
                `§7当前任务：§e${activeMissionName}` +
                ` §7| 剩余：§f${missionRemainingText}`
            )
        );

        if (!activeMissionId) {
            player.tell(
                Text.of(
                    `§7下次任务判定：§f` +
                    `${udsdTacticalFormatSeconds(
                        missionCheckTimer
                    )}`
                )
            );
        }

        player.tell(
            Text.of(
                `§7上次完成任务：§f` +
                `${lastCompletedMissionName}`
            )
        );

        player.tell(
            Text.of(
                `§7真菌威胁度：` +
                (
                    threat >= 100
                        ? '§4'
                        : threat >= 50
                            ? '§c'
                            : threat >= 20
                                ? '§e'
                                : '§a'
                ) +
                `${threat}§7/§c100`
            )
        );

        player.tell(Text.gray(`昨日以来镇压计数：${global.udsdThreatNumber(player.persistentData.udsdSuppressionKills)}（上线及每日新闻结算后清零）`));
        let raidStatusDetail = '';
        if (activeRaid) {
            if (raidWave > 0) {
                raidStatusDetail =
                    ` §7| 波次：§f${raidWave}/${raidMaxWave}` +
                    ` §7| 本波进度：§f${Math.floor(raidWaveProgress * 100)}%` +
                    ` §7| 剩余：§f${raidRemaining}`;
            } else {
                raidStatusDetail = ' §7| §e军团集结/波次准备中';
            }
        }

        player.tell(
            Text.of(
                `§7袭击状态：` +
                (activeRaid ? '§c交战中' : '§a未交战') +
                raidStatusDetail
            )
        );

        player.tell(
            Text.of(
                `§7个人袭击冷却：§f` +
                `${udsdTacticalFormatTickDeadline(
                    personalRaidCooldown,
                    currentTick
                )}` +
                ` §7| 全服集结/交战锁：§f` +
                `${udsdTacticalFormatTickDeadline(
                    globalRaidCooldown,
                    currentTick
                )}`
            )
        );

        player.tell(
            Text.of(
                `§7定居点坐标：§a${settlementText}` +
                ` §7| 设施分：§f${settlementScore}`
            )
        );

        player.tell(Text.of(
            `§7定居点累计防守时间：§b${settlementDefenseTime}次自然扫描` +
            ` §7| 长期防守奖励：§a${longDefenseSlots}/27格`
        ));
        player.tell(Text.of(
            `§7前线观察员：§c${observerHealth}生命` +
            (settlementDefenseTime >= 7 ? ' §7| §f4名卫队傀儡' : '') +
            (settlementDefenseTime >= 9 ? ' §7| §d永久生命恢复II' : '') +
            (observerAbsorption > 0 ? ` §7| §e${observerAbsorption}吸收生命/30分钟` : '')
        ));

        player.tell(
            Text.of(
                `§7空投坐标：§b${airdropText}`
            )
        );

        player.tell(
            Text.of(
                `§7当前位置：§f${currentDimension} ` +
                `[X:${currentX}, Y:${currentY}, Z:${currentZ}]`
            )
        );

        /*
        player.tell(
            Text.of(
                `§7连续呼叫标记：` +
                (
                    forceCallUsed
                        ? '§c已使用'
                        : '§a未使用'
                ) +
                ` §7| 军旗停战标记：` +
                (
                    raidTokenUsed
                        ? '§c已使用'
                        : '§a未使用'
                )
            )
        );
        */

        player.tell(
            Text.of(
                '§8━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
            )
        );

        player.playSound(
            'minecraft:block.note_block.pling',
            0.6,
            1.5
        );
    }
);


// ==========================================
// 11.2 激光目标指示器坐标绑定【已停用，保留备查】
//
// 绑定方式已改为"建筑凭证同款"，实现移到：
//   server_scripts/events/laser_target_designator_binding.js
//   · 主手左键方块 → 记录点击面的相邻格；主手左键空气 → 记录脚下位置
//   · 潜行 + 左键   → 解除绑定
//   · 只有主世界能记录坐标（与本段旧实现的限制一致）
//   · 物品描述里显示当前坐标，并带 NBT 修复 / 描述行同步
// 下面这段"主手右键记录玩家当前位置"的旧实现已不再被任何代码调用，
// 按约定整段注释保留；需要回滚时解开注释并停用新脚本即可。
// [DSH-Agent] 2026-09-24 改1次
// ==========================================
// ItemEvents.rightClicked(
//     'kubejs:laser_target_designator',
//     event => {
//         let player = event.player;
//         let item = event.item;
//         let level = event.level;
//
//         /*
//          * 指示器在副手时只作为空袭坐标源。
//          * 必须放在主手中才能重新记录坐标，
//          * 防止使用主手空袭道具时意外覆盖绑定。
//          */
//         if (
//             !player.mainHandItem ||
//             String(player.mainHandItem.id) !==
//                 'kubejs:laser_target_designator'
//         ) {
//             return;
//         }
//
//         if (
//             String(level.dimension) !==
//             'minecraft:overworld'
//         ) {
//             player.tell(
//                 Text.red(
//                     '§c[激光制导] 只能在主世界记录火力支援坐标。'
//                 )
//             );
//
//             player.playSound(
//                 'minecraft:block.dispenser.fail',
//                 1.0,
//                 0.8
//             );
//
//             return;
//         }
//
//         let targetX = player.getX();
//         let targetY = player.getY();
//         let targetZ = player.getZ();
//
//         let savedDamage =
//             Number(item.damageValue || 0);
//
//         let preservedNbt = item.nbt || {};
//
//         preservedNbt.AirstrikeTarget = {
//             Dimension: 'minecraft:overworld',
//             X: targetX,
//             Y: targetY,
//             Z: targetZ
//         };
//
//         item.nbt = preservedNbt;
//         item.damageValue = savedDamage;
//
//         player.addItemCooldown(
//             'kubejs:laser_target_designator',
//             20
//         );
//
//         player.tell(
//             Text.of(
//                 `§c[激光制导] 攻击起始坐标已记录：` +
//                 `§f[X:${Math.floor(targetX)}, ` +
//                 `Y:${Math.floor(targetY)}, ` +
//                 `Z:${Math.floor(targetZ)}]`
//             )
//         );
//
//         player.tell(
//             Text.gray(
//                 '将本物品置于副手，再使用攻击型空袭道具即可采用该坐标。'
//             )
//         );
//
//         player.playSound(
//             'minecraft:block.beacon.activate',
//             0.8,
//             1.8
//         );
//
//         player.swing();
//         event.cancel();
//     }
// );


// ==========================================
// 11.3 战场遗失物雷达
//
// Corpse 模组注册实体 ID：corpse:corpse。
// CorpseEntity 不是 LivingEntity，因此使用实体 Glowing NBT，
// 而不是药水效果。
// ==========================================
ItemEvents.rightClicked(
    'kubejs:battlefield_lost_item_radar',
    event => {
        let player = event.player;
        let item = event.item;
        let level = event.level;
        let server = event.server;

        if (level.isClientSide()) {
            return;
        }

        player.addItemCooldown(
            'kubejs:battlefield_lost_item_radar',
            100
        );

        let playerX = player.getX();
        let playerY = player.getY();
        let playerZ = player.getZ();

        let radiusSquared = 64 * 64;
        let corpseCount = 0;
        let nearestDistanceSquared = Number.MAX_VALUE;
        let nearestCorpse = null;

        let AABBClass = Java.loadClass('net.minecraft.world.phys.AABB');
        let radarBox = new AABBClass(
            playerX - 64, Math.max(level.getMinBuildHeight(), playerY - 64), playerZ - 64,
            playerX + 64, Math.min(level.getMaxBuildHeight(), playerY + 64), playerZ + 64
        );

        level.getEntitiesWithin(radarBox).forEach(entity => {
            if (
                !entity ||
                !entity.isAlive() ||
                String(entity.type) !== 'corpse:corpse'
            ) {
                return;
            }

            let dx = entity.getX() - playerX;
            let dy = entity.getY() - playerY;
            let dz = entity.getZ() - playerZ;

            let distanceSquared =
                dx * dx + dy * dy + dz * dz;

            if (distanceSquared > radiusSquared) {
                return;
            }

            corpseCount++;

            if (
                distanceSquared <
                nearestDistanceSquared
            ) {
                nearestDistanceSquared =
                    distanceSquared;

                nearestCorpse = entity;
            }

            try {
                entity.setGlowing(true);
            } catch (ignored) {
                entity.mergeNbt({
                    Glowing: true
                });
            }

            let corpseUuid =
                entity.uuid.toString();

            server.scheduleInTicks(
                1200,
                () => {
                    let currentCorpse =
                        level.getEntity(corpseUuid);

                    if (
                        !currentCorpse ||
                        !currentCorpse.isAlive()
                    ) {
                        return;
                    }

                    try {
                        currentCorpse.setGlowing(false);
                    } catch (ignored) {
                        currentCorpse.mergeNbt({
                            Glowing: false
                        });
                    }
                }
            );
        });

        if (corpseCount > 0) {
            let nearestDistance =
                Math.floor(
                    Math.sqrt(
                        nearestDistanceSquared
                    )
                );

            let nearestX =
                Math.floor(
                    nearestCorpse.getX()
                );

            let nearestY =
                Math.floor(
                    nearestCorpse.getY()
                );

            let nearestZ =
                Math.floor(
                    nearestCorpse.getZ()
                );

            player.tell(
                Text.of(
                    `§e[遗失物雷达] 已发现并高亮 ` +
                    `§f${corpseCount}§e 具遗体，` +
                    `持续 60 秒。`
                )
            );

            player.tell(
                Text.of(
                    `§7最近遗体：§f${nearestDistance}格 ` +
                    `[X:${nearestX}, ` +
                    `Y:${nearestY}, ` +
                    `Z:${nearestZ}]`
                )
            );

            player.playSound(
                'minecraft:block.amethyst_block.chime',
                1.0,
                1.4
            );
        } else {
            player.tell(
                Text.gray(
                    '§7[遗失物雷达] 周围 64 格内未发现玩家遗体。'
                )
            );

            player.playSound(
                'minecraft:block.dispenser.fail',
                0.8,
                1.2
            );
        }

        udsdTacticalDamageItem(
            player,
            item,
            16
        );

        player.swing();
        event.cancel();
    }
);


// ==========================================
// 11.4 紧急撤离信标
// ==========================================
const UDSD_PLAYER_REVIVE = Java.loadClass(
    'team.creative.playerrevive.PlayerRevive'
);
const UDSD_EVAC_HAND = Java.loadClass('net.minecraft.world.InteractionHand');
const UDSD_EVAC_BEACON = 'kubejs:emergency_evac_beacon';
const UDSD_COALITION_EVAC_BEACON = 'kubejs:coalition_emergency_evac_beacon';

function udsdIsEmergencyEvacBeacon(item) {
    if (!item || item.isEmpty()) return false;
    let id = String(item.id);
    return id === UDSD_EVAC_BEACON || id === UDSD_COALITION_EVAC_BEACON;
}

function udsdEmergencyEvacAtTarget(player, x, y, z) {
    return String(player.level.dimension) === 'minecraft:overworld' &&
        Math.abs(player.getX() - x) < 0.000001 &&
        Math.abs(player.getY() - y) < 0.000001 &&
        Math.abs(player.getZ() - z) < 0.000001;
}

let udsdEmergencyEvacCapabilityErrorLogged = false;

/**
 * 直接读取 PlayerRevive 的倒地能力。
 * 不再用生命值猜测，以免重伤但尚未倒地时误触发。
 */
function udsdEmergencyEvacIsDowned(player) {
    try {
        let bleeding = player
            .getCapability(UDSD_PLAYER_REVIVE.BLEEDING)
            .resolve()
            .orElse(null);

        return (
            bleeding != null &&
            bleeding.isBleeding() &&
            !bleeding.bledOut()
        );
    } catch (error) {
        if (!udsdEmergencyEvacCapabilityErrorLogged) {
            udsdEmergencyEvacCapabilityErrorLogged = true;
            console.error(
                '[紧急撤离信标] 无法读取 PlayerRevive 倒地状态：' +
                error
            );
        }

        return false;
    }
}

function udsdActivateEmergencyEvacuation(
    player,
    item,
    server,
    automatic,
    hand
) {
    if (
        !player ||
        !udsdIsEmergencyEvacBeacon(item) ||
        !server ||
        !player.isAlive()
    ) {
        return false;
    }

    let data = player.persistentData;

    let hasAirdropCoordinate =
        udsdTacticalReadBoolean(
            data,
            'hasAirdropCoordinate'
        );

    if (!hasAirdropCoordinate) {
        if (automatic) {
            player.statusMessage =
                Text.red(
                    '紧急撤离失败：尚未绑定专用空投坐标。'
                );
        } else {
            player.tell(
                Text.red(
                    '§c[紧急撤离] 尚未绑定专用空投坐标，无法建立撤离航线。'
                )
            );
        }

        player.playSound(
            'minecraft:block.dispenser.fail',
            1.0,
            0.8
        );

        return false;
    }

    let airdropDimension =
        udsdTacticalReadString(
            data,
            'airdropDim',
            'minecraft:overworld'
        );

    let airdropX =
        udsdTacticalReadNumber(
            data,
            'airdropX',
            NaN
        );

    let airdropY =
        udsdTacticalReadNumber(
            data,
            'airdropY',
            NaN
        );

    let airdropZ =
        udsdTacticalReadNumber(
            data,
            'airdropZ',
            NaN
        );

    let validTarget =
        airdropDimension ===
            'minecraft:overworld' &&
        isFinite(airdropX) &&
        isFinite(airdropY) &&
        isFinite(airdropZ);

    if (!validTarget) {
        if (automatic) {
            player.statusMessage =
                Text.red(
                    '紧急撤离失败：空投坐标数据异常。'
                );
        } else {
            player.tell(
                Text.red(
                    '§c[紧急撤离] 空投坐标数据异常，请重新绑定便携式空投信标。'
                )
            );
        }

        player.playSound(
            'minecraft:block.dispenser.fail',
            1.0,
            0.8
        );

        return false;
    }

    let targetX =
        Math.floor(airdropX) + 0.5;

    let targetY =
        Math.floor(airdropY) + 128;

    let targetZ =
        Math.floor(airdropZ) + 0.5;

    let playerName =
        String(player.username);
    let coalition = String(item.id) === UDSD_COALITION_EVAC_BEACON;
    let teleportCommand =
        `execute in minecraft:overworld run tp ` +
        `${playerName} ${targetX.toFixed(1)} ${targetY} ${targetZ.toFixed(1)}`;

    if (coalition) {
        if (item.getDamageValue() >= item.getMaxDamage()) return false;

        // Forge may cancel a target's teleport even when the command returns a target count.
        let alreadyAtTarget = udsdEmergencyEvacAtTarget(player, targetX, targetY, targetZ);
        if (alreadyAtTarget || server.runCommandSilent(teleportCommand) <= 0 ||
            !udsdEmergencyEvacAtTarget(player, targetX, targetY, targetZ)) {
            let message = Text.red(alreadyAtTarget
                ? '紧急撤离失败：已在撤离目标位置。'
                : '紧急撤离失败：未抵达目标位置。');
            if (automatic) player.statusMessage = message;
            else player.tell(message);
            player.playSound('minecraft:block.dispenser.fail', 1.0, 0.8);
            return false;
        }
    }

    player.tell(
        Text.of(
            automatic
                ? '§c[紧急撤离] 检测到倒地状态，撤离信标已自动启动！'
                : '§b[紧急撤离] 撤离航线已确认，正在执行高空投送！'
        )
    );

    player.playSound(
        'minecraft:block.beacon.power_select',
        1.0,
        1.4
    );

    if (!coalition) server.runCommandSilent(teleportCommand);

    server.scheduleInTicks(
        1,
        () => {
            let currentPlayer =
                server.getPlayer(playerName);

            if (
                !currentPlayer ||
                !currentPlayer.isAlive()
            ) {
                return;
            }

            currentPlayer.fallDistance = 0;

            currentPlayer.potionEffects.add(
                'minecraft:slow_falling',
                1200,
                1,
                false,
                true
            );

            currentPlayer.tell(
                Text.aqua(
                    '§b[紧急撤离] 已抵达空投区上空，缓降系统维持 60 秒。'
                )
            );

            currentPlayer.playSound(
                'minecraft:item.chorus_fruit.teleport',
                1.0,
                1.2
            );
        }
    );

    if (!player.isCreative()) {
        if (!coalition) {
            item.count--;
        } else {
            // 固定消耗 1 点，跳过 hurtAndBreak 的耐久附魔减免。
            let nextDamage = item.getDamageValue() + 1;
            if (nextDamage >= item.getMaxDamage()) {
                player.broadcastBreakEvent(hand);
                item.shrink(1);
            } else {
                item.setDamageValue(nextDamage);
            }
        }
    }

    return true;
}

// 主手右键主动触发。
// 信标放在副手时，右键本身不会直接启动。
function udsdEmergencyEvacRightClicked(event) {
    if (String(event.getHand()) !== 'MAIN_HAND') return;

    let player = event.player;
    let activated = udsdActivateEmergencyEvacuation(
        player, event.item, event.server, false, UDSD_EVAC_HAND.MAIN_HAND
    );
    if (activated) {
        if (udsdEmergencyEvacIsDowned(player)) {
            player.persistentData.putBoolean('udsdEmergencyEvacHandledWhileDowned', true);
        }
        player.swing();
    }
    event.cancel();
}
ItemEvents.rightClicked(UDSD_EVAC_BEACON, udsdEmergencyEvacRightClicked);
ItemEvents.rightClicked(UDSD_COALITION_EVAC_BEACON, udsdEmergencyEvacRightClicked);

// PlayerRevive 倒地自动撤离。
// 每 Tick 检查一次，以覆盖倒地后切换主手物品的情况。
ServerEvents.tick(event => {
    try {
    let server = event.server;
    let currentTick = server.tickCount;

    server.players.forEach(player => {
        if (
            !player ||
            !player.isAlive()
        ) {
            return;
        }

        let data = player.persistentData;
        let handledKey =
            'udsdEmergencyEvacHandledWhileDowned';
        let downed =
            udsdEmergencyEvacIsDowned(player);

        if (!downed) {
            if (data.getBoolean(handledKey)) {
                data.putBoolean(handledKey, false);
            }

            return;
        }

        // 同一次倒地最多成功自动撤离一次，避免双手各消耗一个。
        if (data.getBoolean(handledKey)) {
            return;
        }

        let mainhand = player.mainHandItem;
        let offhand = player.offHandItem;
        let useMainHand = udsdIsEmergencyEvacBeacon(mainhand);
        let beacon = useMainHand ? mainhand : offhand;
        if (!udsdIsEmergencyEvacBeacon(beacon)) return;
        let hand = useMainHand ? UDSD_EVAC_HAND.MAIN_HAND : UDSD_EVAC_HAND.OFF_HAND;

        let debounceKey =
            'udsdEmergencyEvacAttemptTick';

        let lastAttempt =
            udsdTacticalReadNumber(
                data,
                debounceKey,
                -1000
            );

        if (currentTick < lastAttempt) {
            lastAttempt = -1000;
        }

        /*
         * 失败时避免每 Tick 刷屏；
         * 失败不会消耗信标；间隔 5 秒后可再次尝试。
         */
        if (
            currentTick - lastAttempt < 100
        ) {
            return;
        }

        data[debounceKey] = currentTick;

        let activated = udsdActivateEmergencyEvacuation(
            player,
            beacon,
            server,
            true,
            hand
        );

        if (activated) {
            data.putBoolean(handledKey, true);
        }
    });

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/tactical_items_logic.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});


// ==========================================
// 11.5 新增战术装备合成表
// ==========================================
ServerEvents.recipes(event => {
    // 联合基地战术终端
    event.shaped(
        'kubejs:coalition_tactical_terminal',
        [
            'SRS',
            'ECE',
            'SRS'
        ],
        {
            S: '#forge:ingots/steel',
            R: 'minecraft:redstone',
            E: 'immersiveengineering:component_electronic',
            C: 'minecraft:compass'
        }
    ).id(
        'kubejs:coalition_tactical_terminal'
    );

    // 激光目标指示器
    event.shaped(
        'kubejs:laser_target_designator',
        [
            ' R ',
            'SGS',
            ' A '
        ],
        {
            R: 'minecraft:redstone_torch',
            S: '#forge:ingots/steel',
            G: 'minecraft:spyglass',
            A: 'immersiveengineering:component_electronic_adv'
        }
    ).id(
        'kubejs:laser_target_designator'
    );

    // 战场遗失物雷达
    event.shaped(
        'kubejs:battlefield_lost_item_radar',
        [
            ' E ',
            'SCS',
            ' A '
        ],
        {
            E: 'minecraft:echo_shard',
            S: '#forge:ingots/steel',
            C: 'minecraft:recovery_compass',
            A: 'immersiveengineering:component_electronic_adv'
        }
    ).id(
        'kubejs:battlefield_lost_item_radar'
    );

    // 紧急撤离信标：三条路线各使用同种四角材料。
    let evacRoutes = [
        [UDSD_EVAC_BEACON, 'mekanism:alloy_atomic'],
        ['kubejs:emergency_evac_beacon_ie', 'immersiveengineering:component_electronic_adv'],
        ['kubejs:emergency_evac_beacon_create', 'create:precision_mechanism']
    ];
    evacRoutes.forEach(route => {
        event.shaped(UDSD_EVAC_BEACON, ['AMA', 'MPM', 'AMA'], {
            A: route[1],
            M: 'minecraft:phantom_membrane',
            P: 'minecraft:ender_pearl'
        }).id(route[0]);
    });

    event.shapeless(UDSD_COALITION_EVAC_BEACON, [
        'kubejs:endgame_token',
        UDSD_EVAC_BEACON
    ]).id(UDSD_COALITION_EVAC_BEACON);
});

// ==========================================
// 12. 地层空间撕裂器
//
// 右键后，以玩家当前位置为中心执行：
// /ie mineral put "<随机合法矿脉>" 8 ~ ~
//
// 成功后消耗 1 点耐久；最大耐久为 2。
// 为兼容某些被条件配方禁用的 IE 原版矿脉，抽取后若命令返回失败，
// 会继续尝试本次随机顺序中的其他矿脉，直到成功或候选池耗尽。
// ==========================================

const UDSD_STRATUM_MINERAL_POOL = [
    // ------------------------------
    // Immersive Engineering 原版主世界矿脉
    // 地层空间撕裂器本身锁定主世界，因此不再把 IE 的下界专属矿脉放入候选池。
    // ------------------------------
    'immersiveengineering:mineral/amethyst_crevasse',
    'immersiveengineering:mineral/ancient_seabed',
    'immersiveengineering:mineral/auricupride',
    'immersiveengineering:mineral/beryl',
    'immersiveengineering:mineral/bituminous_coal',
    'immersiveengineering:mineral/cassiterite',
    'immersiveengineering:mineral/chalcopyrite',
    'immersiveengineering:mineral/cinnabar',
    'immersiveengineering:mineral/cooperite',
    'immersiveengineering:mineral/galena',
    'immersiveengineering:mineral/hardened_clay_pan',
    'immersiveengineering:mineral/igneous_rock',
    'immersiveengineering:mineral/laterite',
    'immersiveengineering:mineral/pentlandite',
    'immersiveengineering:mineral/silt',
    'immersiveengineering:mineral/uraninite',
    'immersiveengineering:mineral/wolframite',

    // ------------------------------
    // 当前整合包自定义 IE 矿脉
    // ------------------------------
    'kubejs:ie_mineral/alexscaves_abyssal_chasm_deposit',
    'kubejs:ie_mineral/alexscaves_cake_deposit',
    'kubejs:ie_mineral/alexscaves_cookie_deposit',
    'kubejs:ie_mineral/alexscaves_forlorn_hollows_deposit',
    'kubejs:ie_mineral/alexscaves_magnetic_caves_deposit',
    'kubejs:ie_mineral/alexscaves_magnetic_quarry_ruins_deposit',
    'kubejs:ie_mineral/alexscaves_primordial_caves_deposit',
    'kubejs:ie_mineral/alexscaves_ruined_relics_deposit',
    'kubejs:ie_mineral/alexscaves_toxic_caves_deposit',
    'kubejs:ie_mineral/amethyst_fluorite_cavern_deposit',
    'kubejs:ie_mineral/end_intrusion_deposit',
    'kubejs:ie_mineral/spore_infected_ruins_deposit',
    'kubejs:ie_mineral/transmutation_abyssmarine_deposit',
    'kubejs:ie_mineral/transmutation_coprolith_deposit',
    'kubejs:ie_mineral/transmutation_energized_galena_deposit',
    'kubejs:ie_mineral/transmutation_frosted_gingerbread_deposit',
    'kubejs:ie_mineral/transmutation_galena_deposit',
    'kubejs:ie_mineral/transmutation_gravel_deposit',
    'kubejs:ie_mineral/transmutation_guanostone_deposit',
    'kubejs:ie_mineral/transmutation_limestone_deposit',
    'kubejs:ie_mineral/transmutation_radrock_deposit',

    // 未嬗变矿床
    'kubejs:ie_mineral/untransmuted_guanostone_deposit',
    'kubejs:ie_mineral/untransmuted_galena_deposit',
    'kubejs:ie_mineral/untransmuted_radrock_deposit',
    'kubejs:ie_mineral/untransmuted_coprolith_deposit',
    'kubejs:ie_mineral/untransmuted_limestone_deposit',
    'kubejs:ie_mineral/untransmuted_abyssmarine_deposit',
    'kubejs:ie_mineral/untransmuted_energized_galena_deposit',
    'kubejs:ie_mineral/untransmuted_frosted_gingerbread_deposit',

    // Create 彩色岩层 / 富集岩层
    'kubejs:ie_mineral/create_crimsite_deposit',
    'kubejs:ie_mineral/create_veridium_deposit',
    'kubejs:ie_mineral/create_asurine_deposit',
    'kubejs:ie_mineral/create_ochrum_deposit',
    'kubejs:ie_mineral/enriched_crimsite_deposit',
    'kubejs:ie_mineral/enriched_veridium_deposit',
    'kubejs:ie_mineral/enriched_asurine_deposit',
    'kubejs:ie_mineral/enriched_ochrum_deposit',

    // 古城残骸
    'kubejs:ie_mineral/ancient_city_ruins_deposit'
];

function udsdGetStratumMineralTranslationKey(mineralId) {
    let rawId = String(mineralId || '');
    let slashIndex = rawId.lastIndexOf('/');
    let mineralPath = slashIndex >= 0 ? rawId.substring(slashIndex + 1) : rawId;

    if (mineralPath.indexOf(':') >= 0) {
        mineralPath = mineralPath.substring(mineralPath.indexOf(':') + 1);
    }

    // IE 本体与本整合包自定义矿脉都使用这一翻译键格式。
    return `desc.immersiveengineering.info.mineral.${mineralPath}`;
}

function udsdShuffleStratumMinerals(source) {
    let result = source.slice();

    for (let i = result.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let temp = result[i];
        result[i] = result[j];
        result[j] = temp;
    }

    return result;
}

ItemEvents.rightClicked(
    'kubejs:stratum_space_ripper',
    event => {
        let player = event.player;
        let item = event.item;
        let level = event.level;
        let server = event.server;

        if (!player || !item || !server || !level) return;
        if (level.isClientSide()) return;

        // [主世界硬限制]
        // 地层空间撕裂器只允许在主世界使用。
        // 非主世界直接拒绝：不写入矿脉、不进入随机抽取、不消耗耐久。
        if (String(level.dimension) !== 'minecraft:overworld') {
            player.tell(
                Text.red(
                    '§c[地层空间撕裂器] 地层锁定失败：该设备只能在主世界使用。'
                )
            );

            player.playSound(
                'minecraft:block.dispenser.fail',
                1.0,
                0.7
            );

            event.cancel();
            return;
        }

        // 防止连续右键在同一瞬间重复写入矿脉。
        let currentTick = server.tickCount;
        let debounceKey = 'udsdStratumSpaceRipperUseTick';
        let lastUseTick = Number(player.persistentData[debounceKey] || -1000);

        if (currentTick < lastUseTick) {
            lastUseTick = -1000;
        }

        if (currentTick - lastUseTick < 10) {
            event.cancel();
            return;
        }

        player.persistentData[debounceKey] = currentTick;
        player.addItemCooldown('kubejs:stratum_space_ripper', 20);

        // 前置检查通过后仍固定写死主世界，避免后续逻辑误用其他维度 ID。
        let dimension = 'minecraft:overworld';
        let px = Number(player.getX());
        let py = Number(player.getY());
        let pz = Number(player.getZ());

        // 每次使用都重新洗牌，因此每一种矿脉具有相同的首抽机会。
        let candidates = udsdShuffleStratumMinerals(
            UDSD_STRATUM_MINERAL_POOL
        );

        let selectedMineral = null;
        let commandResult = 0;

        for (let i = 0; i < candidates.length; i++) {
            let mineralId = candidates[i];

            try {
                // 用服务器权限执行，但把执行位置固定到玩家当前坐标。
                // 末尾的 8 ~ ~ 与玩家手动输入的 IE 指令保持一致。
                commandResult = Number(
                    server.runCommandSilent(
                        `execute in ${dimension} positioned ${px} ${py} ${pz} ` +
                        `run ie mineral put "${mineralId}" 8 ~ ~`
                    )
                ) || 0;
            } catch (ignored) {
                commandResult = 0;
            }

            if (commandResult > 0) {
                selectedMineral = mineralId;
                break;
            }
        }

        // 全部候选都失败：不扣耐久。
        if (!selectedMineral) {
            player.tell(
                Text.red(
                    '§c[地层空间撕裂器] 地层锁定失败：没有可写入当前位置的合法 IE 矿脉，耐久未消耗。'
                )
            );

            player.playSound(
                'minecraft:block.dispenser.fail',
                1.0,
                0.7
            );

            event.cancel();
            return;
        }

        // 成功反馈：不再直接显示 recipe ID，而是沿用 IE 本体矿脉翻译键输出本地化名称。
        let mineralNameKey = udsdGetStratumMineralTranslationKey(selectedMineral);
        let successMessage = Text.of(
            '§5[地层空间撕裂器] 空间裂解完成。§7已在当前位置植入半径 §f8§7 的矿脉：§d'
        );
        successMessage.append(Text.translate(mineralNameKey));
        player.tell(successMessage);

        player.playSound(
            'minecraft:entity.enderman.teleport',
            1.2,
            0.55
        );

        server.runCommandSilent(
            `execute in ${dimension} positioned ${px} ${py + 1} ${pz} ` +
            `run particle minecraft:reverse_portal ~ ~ ~ 2.5 1.5 2.5 0.15 120 force`
        );

        server.runCommandSilent(
            `execute in ${dimension} positioned ${px} ${py + 1} ${pz} ` +
            `run particle minecraft:portal ~ ~ ~ 3.0 2.0 3.0 0.25 80 force`
        );

        server.runCommandSilent(
            `execute in ${dimension} positioned ${px} ${py} ${pz} ` +
            `run playsound minecraft:block.amethyst_block.resonate master @a[distance=..48] ~ ~ ~ 1.2 0.5`
        );

        player.swing();

        // 成功后才消耗 1 点耐久；创造模式沿用现有战术装备逻辑，不损耗。
        udsdTacticalDamageItem(
            player,
            item,
            2
        );

        event.cancel();
    }
);


// ==========================================
// 12.1 油藏空间撕裂器
//
// 当前整合包通过 petroleum_reservoir_overhaul.js 定义了 15 种地下储层：
// 8 种含油层 + 5 种水系储层 + 岩浆层 + 孢子侵入营养糊层。
// 本逻辑直接从 ReservoirType.map 读取这些实际类型，并使用其当前 weight
// 做加权随机，因此储层容量与权重始终跟随当前已加载的数据包定义。
//
// 当前权重总和 2000：
// - 普通原油 225 / 污染原油 255 / 重质原油 225 / 重金属污染原油 60 / 硫化原油 195
// - 轻质原油 90 / 石蜡基原油 75 / 环烷基原油 75
// - 普通地下水 150 / 矿化卤水 150 / 酸化卤水 60 / 重水 120 / 地下污水 120
// - 岩浆 108 / 孢子侵入营养糊 92
//
// 重叠处理：
// - 扫描新 17×17 区域实际碰到的旧 IP ReservoirIsland；
// - 若存在重叠，不访问任何私有字段，也不尝试删除 ReservoirIsland；
// - 通过公开 setReservoirType() + setAmountAndCapacity() 将已有空间原位重构；
// - 标记 dirty 并清空 ReservoirHandler 缓存；
// - 该分支成功后，正常撕裂器会变成“损坏的油藏撕裂器”。
//
// 仅主世界可用；空白区域成功植入才按常规消耗 1 点耐久。
// ==========================================

const UDSD_IP_RESERVOIR_TYPES = [
    { id: 'immersivepetroleum:reservoirs/oil',       name: '普通原油储层',       fallbackWeight: 225 },
    { id: 'kubejs:reservoirs/polluted_crude_oil',    name: '污染原油储层',       fallbackWeight: 255 },
    { id: 'kubejs:reservoirs/heavy_crude_oil',       name: '重质原油储层',       fallbackWeight: 225 },
    { id: 'kubejs:reservoirs/heavy_metal_polluted_crude_oil', name: '重金属污染原油储层', fallbackWeight: 60 },
    { id: 'kubejs:reservoirs/sour_crude_oil',        name: '硫化原油储层',       fallbackWeight: 195 },
    { id: 'kubejs:reservoirs/light_crude_oil',       name: '轻质原油储层',       fallbackWeight: 90 },
    { id: 'kubejs:reservoirs/paraffinic_crude_oil',  name: '石蜡基原油储层',     fallbackWeight: 75 },
    { id: 'kubejs:reservoirs/naphthenic_crude_oil',  name: '环烷基原油储层',     fallbackWeight: 75 },
    { id: 'immersivepetroleum:reservoirs/aquifer',   name: '普通地下水层',       fallbackWeight: 150 },
    { id: 'kubejs:reservoirs/mineralized_brine',     name: '矿化卤水层',         fallbackWeight: 150 },
    { id: 'kubejs:reservoirs/acidified_brine',       name: '酸化卤水层',         fallbackWeight: 60 },
    { id: 'kubejs:reservoirs/heavy_water',           name: '地下重水层',         fallbackWeight: 120 },
    { id: 'kubejs:reservoirs/polluted_water',        name: '地下污水层',         fallbackWeight: 120 },
    { id: 'immersivepetroleum:reservoirs/lava',      name: '岩浆储层',           fallbackWeight: 108 },
    { id: 'kubejs:reservoirs/spore_nutritional_paste', name: '孢子侵入营养糊层', fallbackWeight: 92 }
];

function udsdGetIpReservoirCandidates() {
    try {
        let ReservoirType = Java.loadClass(
            'flaxbeard.immersivepetroleum.api.reservoir.ReservoirType'
        );
        let ResourceLocation = Java.loadClass(
            'net.minecraft.resources.ResourceLocation'
        );
        let typeMap = ReservoirType.map;
        if (!typeMap) return [];

        let candidates = [];
        for (let i = 0; i < UDSD_IP_RESERVOIR_TYPES.length; i++) {
            let def = UDSD_IP_RESERVOIR_TYPES[i];
            let split = def.id.indexOf(':');
            if (split <= 0) continue;

            let namespace = def.id.substring(0, split);
            let path = def.id.substring(split + 1);
            let reservoirType = typeMap.get(new ResourceLocation(namespace, path));
            if (!reservoirType) continue;

            // 以当前实际加载后的 ReservoirType.weight 为准。
            // fallback 只用于异常情况下避免某个合法储层因为脚本读取失败而永久丢失。
            let weight = Math.floor(Number(reservoirType.weight));
            if (!isFinite(weight) || weight <= 0) {
                weight = def.fallbackWeight;
            }

            candidates.push({
                id: def.id,
                name: def.name,
                type: reservoirType,
                weight: weight
            });
        }

        return candidates;
    } catch (e) {
        console.error(`[油藏空间撕裂器] 读取地下储层类型失败: ${e}`);
        return [];
    }
}

function udsdPickIpReservoirType() {
    let candidates = udsdGetIpReservoirCandidates();
    if (!candidates || candidates.length <= 0) return null;

    let totalWeight = 0;
    for (let i = 0; i < candidates.length; i++) {
        totalWeight += Math.max(0, Number(candidates[i].weight || 0));
    }

    if (!isFinite(totalWeight) || totalWeight <= 0) {
        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    let roll = Math.random() * totalWeight;
    for (let i = 0; i < candidates.length; i++) {
        roll -= Math.max(0, Number(candidates[i].weight || 0));
        if (roll < 0) return candidates[i];
    }

    return candidates[candidates.length - 1];
}

function udsdGetIpIslandAtColumn(ReservoirHandler, level, columnPos) {
    // 显式指定 ColumnPos 重载，避免 Rhino 再次把 BlockPos / ColumnPos 两个
    // Java 重载判定成 ambiguous。
    return ReservoirHandler[
        'getIslandNoCache(net.minecraft.world.level.Level,net.minecraft.server.level.ColumnPos)'
    ](level, columnPos);
}

function udsdRandomIpReservoirCapacity(reservoirType) {
    let minCapacity = Math.floor(Number(reservoirType.minSize));
    let maxCapacity = Math.floor(Number(reservoirType.maxSize));

    if (!isFinite(minCapacity) || minCapacity <= 0) minCapacity = 250000;
    if (!isFinite(maxCapacity) || maxCapacity < minCapacity) {
        maxCapacity = minCapacity;
    }

    return Math.floor(
        minCapacity + Math.random() * (maxCapacity - minCapacity + 1)
    );
}

function udsdCreateIpReservoir(level, centerX, centerZ) {
    let storage = null;
    let reworkedEntries = [];

    try {
        let ReservoirHandler = Java.loadClass(
            'flaxbeard.immersivepetroleum.api.reservoir.ReservoirHandler'
        );
        let ReservoirIsland = Java.loadClass(
            'flaxbeard.immersivepetroleum.api.reservoir.ReservoirIsland'
        );
        let ReservoirRegionDataStorage = Java.loadClass(
            'flaxbeard.immersivepetroleum.common.ReservoirRegionDataStorage'
        );
        let ColumnPos = Java.loadClass(
            'net.minecraft.server.level.ColumnPos'
        );
        let ArrayList = Java.loadClass('java.util.ArrayList');
        let HashSet = Java.loadClass('java.util.HashSet');
        let ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey');
        let ResourceLocation = Java.loadClass(
            'net.minecraft.resources.ResourceLocation'
        );
        let Registries = Java.loadClass(
            'net.minecraft.core.registries.Registries'
        );

        let selected = udsdPickIpReservoirType();
        if (!selected || !selected.type) {
            return {
                ok: false,
                reason: 'reservoir_types_missing'
            };
        }

        let reservoirType = selected.type;
        let cx = Math.floor(Number(centerX));
        let cz = Math.floor(Number(centerZ));
        if (!isFinite(cx) || !isFinite(cz)) {
            return {
                ok: false,
                reason: 'invalid_position'
            };
        }

        storage = ReservoirRegionDataStorage.get();
        if (!storage) {
            return {
                ok: false,
                reason: 'storage_missing'
            };
        }

        let overworldKey = ResourceKey.create(
            Registries.DIMENSION,
            new ResourceLocation('minecraft', 'overworld')
        );

        // 收集新 17×17 区域实际碰到的旧储层。HashSet 防止同一岛被重复加入。
        let overlapping = new HashSet();
        ReservoirHandler.clearCache();

        for (let dx = -8; dx <= 8; dx++) {
            for (let dz = -8; dz <= 8; dz++) {
                let oldIsland = udsdGetIpIslandAtColumn(
                    ReservoirHandler,
                    level,
                    new ColumnPos(cx + dx, cz + dz)
                );
                if (oldIsland) overlapping.add(oldIsland);
            }
        }

        let overlapArray = overlapping.toArray();

        // 已有储层与目标区域重叠时，不再尝试删除 IP 的私有 reservoirlist。
        // 直接使用 ReservoirIsland 的公开 API 原位重构已有空间：
        // 1) 替换为本次随机抽中的 ReservoirType；
        // 2) 按该类型当前 minSize/maxSize 重新生成满储量；
        // 3) 标记 dirty 并清缓存。
        // 这条路径成功后撕裂器会变成“损坏的油藏撕裂器”。
        if (overlapArray.length > 0) {
            let totalCapacity = 0;

            for (let i = 0; i < overlapArray.length; i++) {
                let oldIsland = overlapArray[i];
                let capacity = udsdRandomIpReservoirCapacity(reservoirType);

                // 只记录公开 getter 能取得的旧状态，用于异常时公开 API 回滚。
                reworkedEntries.push({
                    island: oldIsland,
                    oldType: oldIsland.getType(),
                    oldAmount: oldIsland.getAmount(),
                    oldCapacity: oldIsland.getCapacity()
                });

                oldIsland.setReservoirType(reservoirType);
                oldIsland.setAmountAndCapacity(capacity, capacity);
                oldIsland.setDirty();
                totalCapacity += capacity;
            }

            storage.markAllDirty();
            ReservoirHandler.clearCache();

            return {
                ok: true,
                capacity: totalCapacity,
                reservoirId: selected.id,
                reservoirName: selected.name,
                reworkedCount: overlapArray.length
            };
        }

        // 空白区域：仍按玩家脚下 X/Z 为中心创建新的 17×17 储层。
        let capacity = udsdRandomIpReservoirCapacity(reservoirType);
        let polygon = new ArrayList();
        polygon.add(new ColumnPos(cx - 8, cz - 8));
        polygon.add(new ColumnPos(cx + 8, cz - 8));
        polygon.add(new ColumnPos(cx + 8, cz + 8));
        polygon.add(new ColumnPos(cx - 8, cz + 8));

        let island = new ReservoirIsland(
            polygon,
            reservoirType,
            capacity
        );

        storage.addIsland(overworldKey, island);
        storage.markAllDirty();
        ReservoirHandler.clearCache();

        return {
            ok: true,
            capacity: capacity,
            reservoirId: selected.id,
            reservoirName: selected.name,
            reworkedCount: 0
        };
    } catch (e) {
        // 公开 API 重构若中途异常，尽最大可能恢复已经改动过的旧储层。
        try {
            if (reworkedEntries.length > 0) {
                for (let i = 0; i < reworkedEntries.length; i++) {
                    let entry = reworkedEntries[i];
                    entry.island.setReservoirType(entry.oldType);
                    entry.island.setAmountAndCapacity(
                        entry.oldAmount,
                        entry.oldCapacity
                    );
                    entry.island.setDirty();
                }

                if (storage) storage.markAllDirty();

                let ReservoirHandlerRollback = Java.loadClass(
                    'flaxbeard.immersivepetroleum.api.reservoir.ReservoirHandler'
                );
                ReservoirHandlerRollback.clearCache();
            }
        } catch (rollbackError) {
            console.error(`[油藏空间撕裂器] 回滚旧储层失败: ${rollbackError}`);
        }

        console.error(
            `[油藏空间撕裂器] 创建/重构随机地下储层失败: ${e}`
        );

        return {
            ok: false,
            reason: 'exception'
        };
    }
}

ItemEvents.rightClicked(
    'kubejs:oil_reservoir_ripper',
    event => {
        let player = event.player;
        let item = event.item;
        let level = event.level;
        let server = event.server;

        if (!player || !item || !server || !level) return;
        if (level.isClientSide()) return;

        if (String(level.dimension) !== 'minecraft:overworld') {
            player.tell(
                Text.red(
                    '§c[油藏空间撕裂器] 地层锁定失败：该设备只能在主世界使用。'
                )
            );
            player.playSound('minecraft:block.dispenser.fail', 1.0, 0.7);
            event.cancel();
            return;
        }

        let currentTick = server.tickCount;
        let debounceKey = 'udsdOilReservoirRipperUseTick';
        let lastUseTick = Number(player.persistentData[debounceKey] || -1000);

        if (currentTick < lastUseTick) lastUseTick = -1000;

        if (currentTick - lastUseTick < 10) {
            event.cancel();
            return;
        }

        player.persistentData[debounceKey] = currentTick;
        player.addItemCooldown('kubejs:oil_reservoir_ripper', 20);

        let px = Number(player.getX());
        let py = Number(player.getY());
        let pz = Number(player.getZ());
        let result = udsdCreateIpReservoir(level, px, pz);

        if (!result || !result.ok) {
            let reason = result ? String(result.reason || '') : '';
            let message =
                '§c[油藏空间撕裂器] 地下储层植入失败，耐久未消耗。';

            if (reason === 'reservoir_types_missing') {
                message =
                    '§c[油藏空间撕裂器] 未找到当前 KJS 定义的地下储层类型，耐久未消耗。';
            }

            player.tell(Text.red(message));
            player.playSound('minecraft:block.dispenser.fail', 1.0, 0.7);
            event.cancel();
            return;
        }

        let capacityMb = Math.floor(Number(result.capacity || 0));
        let capacityBuckets = Math.floor(capacityMb / 1000);
        let reworkedCount = Math.floor(Number(result.reworkedCount || 0));
        let reservoirName = String(result.reservoirName || '随机地下储层');

        if (reworkedCount > 0) {
            player.tell(
                Text.of('§5地层重构完成，新流体已填入已有空间。')
            );
        } else {
            player.tell(
                Text.of(
                    `§5[油藏空间撕裂器] 地层重构完成。§7` +
                    `已植入 §f${reservoirName}§7，初始储量约 §e${capacityBuckets} B§7。`
                )
            );
        }

        player.playSound(
            'minecraft:entity.enderman.teleport',
            1.2,
            0.45
        );

        server.runCommandSilent(
            `execute in minecraft:overworld positioned ${px} ${py + 1} ${pz} ` +
            `run particle minecraft:reverse_portal ~ ~ ~ 3.0 1.5 3.0 0.12 120 force`
        );
        server.runCommandSilent(
            `execute in minecraft:overworld positioned ${px} ${py + 0.5} ${pz} ` +
            `run particle minecraft:witch ~ ~ ~ 2.5 0.8 2.5 0.05 70 force`
        );

        if (reworkedCount > 0) {
            // 原位重构既有储层属于强制地层重构：无论当前剩余耐久多少，
            // 本次成功后直接变为损坏版本，而不是继续普通耐久流程。
            player.setItemInHand(
                event.hand,
                Item.of('kubejs:damaged_oil_reservoir_ripper')
            );
            player.playSound('minecraft:entity.item.break', 0.8, 0.75);
        } else if (!player.isCreative()) {
            item.damageValue = item.damageValue + 1;
            if (item.damageValue >= item.maxDamage) {
                item.count--;
                player.playSound('minecraft:entity.item.break', 0.8, 1.0);
            }
        }

        event.cancel();
    }
);

// ==========================================
// 13. 女仆抗菌甜食餐：女仆属性重置 + 玩家真菌净化/短时免疫
// ==========================================

const UDSD_ANTIBACTERIAL_FULL_MEAL =
    'kubejs:antibacterial_antidepressant_sweet_feast';

const UDSD_ANTIBACTERIAL_INDUSTRIAL_MEAL =
    'kubejs:industrial_antibacterial_sweet_meal';

// Spore 2.2.0j 当前注册的非增益/异常状态。
// 保留 spore:frostbite 与 spore:symbiosis，不把共生/正面状态一起洗掉。
const UDSD_SPORE_CLEANSABLE_EFFECTS = [
    'spore:mycelium_ef',
    'spore:madness',
    'spore:starvation',
    'spore:uneasy',
    'spore:ignitable',
    'spore:marker',
    'spore:corrosion',
    'spore:biled'
];

// 用户指定的短时免疫只覆盖“真菌感染 + 疯狂”。
const UDSD_SPORE_IMMUNITY_EFFECTS = [
    'spore:mycelium_ef',
    'spore:madness'
];

const UDSD_MAID_ATTRIBUTES =
    Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');

function udsdRemoveMobEffectSafe(entity, effectId, server) {
    if (!entity) return false;

    let active = false;

    try {
        active = entity.potionEffects.isActive(effectId);
    } catch (ignored) {
        active = false;
    }

    if (!active) return false;

    // 优先走 KubeJS LivingEntity 的 PotionEffects API；
    // 若特定版本没有暴露 remove，则用 vanilla effect clear 兜底。
    try {
        entity.potionEffects.remove(effectId);
        return true;
    } catch (ignored) {
    }

    if (server && entity.username) {
        try {
            server.runCommandSilent(
                `effect clear ${entity.username} ${effectId}`
            );
            return true;
        } catch (ignored) {
        }
    }

    return false;
}

function udsdCleanseSporeDebuffs(player, server) {
    if (!player) return 0;

    let removed = 0;

    for (let i = 0; i < UDSD_SPORE_CLEANSABLE_EFFECTS.length; i++) {
        if (
            udsdRemoveMobEffectSafe(
                player,
                UDSD_SPORE_CLEANSABLE_EFFECTS[i],
                server
            )
        ) {
            removed++;
        }
    }

    return removed;
}

function udsdGrantSporeImmunity(player, server, durationTicks) {
    if (!player || !server) return;

    let currentTick = Number(server.tickCount || 0);
    let duration = Math.max(1, Math.floor(Number(durationTicks) || 0));

    let oldUntil = Number(
        player.persistentData.udsdAntibacterialSporeImmunityUntil || 0
    );

    // 弱效版本不会缩短已经存在的更长保护时间。
    player.persistentData.udsdAntibacterialSporeImmunityStart = currentTick;
    player.persistentData.udsdAntibacterialSporeImmunityUntil =
        Math.max(oldUntil, currentTick + duration);
}

/*
 * 女仆属性重置：
 * 完整版：清空好感 -> MAX_HEALTH 基础值强制回到 20 -> 再用原生 manager.max()
 *          让女仆自己的好感成长逻辑重新计算最终最大生命/攻击属性 -> 回满血。
 * 劣化版：清空好感 -> 读取 FavorabilityManager 的 0 级标准生命并写回 -> 不再补好感。
 */
function udsdApplyAntibacterialMealToMaid(maid, fullVersion) {
    if (!maid || String(maid.type) !== 'touhou_little_maid:maid') {
        return false;
    }

    let manager = null;

    try {
        manager = maid.getFavorabilityManager();
    } catch (ignored) {
        manager = null;
    }

    if (!manager) return false;

    let healthAttribute = null;

    try {
        healthAttribute = maid.getAttribute(
            UDSD_MAID_ATTRIBUTES.MAX_HEALTH
        );
    } catch (ignored) {
        healthAttribute = null;
    }

    if (!healthAttribute) return false;

    // 384 是该版本女仆好感系统的满值；reduceWithoutLevel 会正确触发等级下降重算。
    manager.reduceWithoutLevel(384);

    if (fullVersion) {
        // 按设计先回到 20 点“出厂”生命，再让原生满好感流程重新计算最终值。
        healthAttribute.setBaseValue(20.0);

        let resetMax = Number(maid.getMaxHealth());
        if (isFinite(resetMax) && resetMax > 0) {
            maid.setHealth(Math.min(Number(maid.getHealth()), resetMax));
        }

        // 原生 FavorabilityManager 自己完成 0 -> 满好感的等级成长与属性重算。
        manager.max();

        let finalMax = Number(maid.getMaxHealth());
        if (isFinite(finalMax) && finalMax > 0) {
            maid.setHealth(finalMax);
        }
    } else {
        // 劣化版只恢复 0 好感等级的标准生命；玩家之后必须重新培养。
        let level0Health = 20.0;

        try {
            let managerHealth = Number(manager.getHealthByLevel(0));
            if (isFinite(managerHealth) && managerHealth > 0) {
                level0Health = managerHealth;
            }
        } catch (ignored) {
        }

        healthAttribute.setBaseValue(level0Health);

        let finalMax = Number(maid.getMaxHealth());
        let currentHealth = Number(maid.getHealth());

        if (
            isFinite(finalMax) &&
            finalMax > 0 &&
            isFinite(currentHealth) &&
            currentHealth > finalMax
        ) {
            maid.setHealth(finalMax);
        }
    }

    return true;
}

// --------------------------------------------------
// 13.1 右键女仆：两种甜食各执行自己的属性重置逻辑
// --------------------------------------------------
ItemEvents.entityInteracted(
    UDSD_ANTIBACTERIAL_FULL_MEAL,
    event => {
        let player = event.player;
        let maid = event.target;
        let item = event.item;

        if (!player || !maid || !item) return;
        if (event.level && event.level.isClientSide()) return;
        if (String(maid.type) !== 'touhou_little_maid:maid') return;

        if (!udsdApplyAntibacterialMealToMaid(maid, true)) {
            player.tell(
                Text.red(
                    '§c[甜食全餐] 女仆好感管理器或生命属性不可用，本次未消耗耐久。'
                )
            );
            event.cancel();
            return;
        }

        player.tell(
            Text.gold(
                '§6[甜食全餐] 女仆好感与生命成长已完成完整重置，并重新提升至最高好感。'
            )
        );

        maid.playSound(
            'minecraft:entity.player.levelup',
            0.8,
            1.4
        );

        // 完整版仍是 2 耐久工具；成功作用于女仆后消耗 1 点耐久。
        udsdTacticalDamageItem(
            player,
            item,
            2
        );

        event.cancel();
    }
);

ItemEvents.entityInteracted(
    UDSD_ANTIBACTERIAL_INDUSTRIAL_MEAL,
    event => {
        let player = event.player;
        let maid = event.target;
        let item = event.item;

        if (!player || !maid || !item) return;
        if (event.level && event.level.isClientSide()) return;
        if (String(maid.type) !== 'touhou_little_maid:maid') return;

        if (!udsdApplyAntibacterialMealToMaid(maid, false)) {
            player.tell(
                Text.red(
                    '§c[工业甜食餐] 女仆好感管理器或生命属性不可用，本次未消耗物品。'
                )
            );
            event.cancel();
            return;
        }

        player.tell(
            Text.aqua(
                '§b[工业甜食餐] 女仆已被重置到最低好感与对应生命基准，需要重新培养好感。'
            )
        );

        maid.playSound(
            'minecraft:entity.generic.eat',
            1.0,
            0.9
        );

        if (!player.isCreative()) {
            item.count--;
        }

        event.cancel();
    }
);

// --------------------------------------------------
// 13.2 完整版右键空气：玩家自用
// --------------------------------------------------
ItemEvents.rightClicked(
    UDSD_ANTIBACTERIAL_FULL_MEAL,
    event => {
        let player = event.player;
        let item = event.item;
        let server = event.server;
        let level = event.level;

        if (!player || !item || !server || !level) return;
        if (level.isClientSide()) return;

        udsdCleanseSporeDebuffs(player, server);
        udsdGrantSporeImmunity(player, server, 6000); // 5 分钟

        player.potionEffects.add(
            'minecraft:regeneration',
            6000,
            1,
            false,
            true
        );

        player.tell(
            Text.gold(
                '§6[甜食全餐] 真菌异常状态已净化；获得 5 分钟生命恢复 II，并暂时免疫真菌感染与疯狂。'
            )
        );

        player.playSound(
            'minecraft:entity.generic.eat',
            1.0,
            1.2
        );

        player.swing();

        udsdTacticalDamageItem(
            player,
            item,
            2
        );

        event.cancel();
    }
);

// --------------------------------------------------
// 13.3 劣化版玩家进食：净化 + 1 分钟免疫 + 凋零 I
// --------------------------------------------------
ItemEvents.foodEaten(
    UDSD_ANTIBACTERIAL_INDUSTRIAL_MEAL,
    event => {
        let player = event.player;
        let server = event.server || player.server;

        if (!player || !server) return;

        udsdCleanseSporeDebuffs(player, server);
        udsdGrantSporeImmunity(player, server, 1200); // 1 分钟

        player.potionEffects.add(
            'minecraft:wither',
            1200,
            0,
            false,
            true
        );

        player.tell(
            Text.aqua(
                '§b[工业甜食餐] 真菌异常状态已净化；1 分钟内免疫真菌感染与疯狂。§4副作用：凋零 I。'
            )
        );
    }
);

// --------------------------------------------------
// 13.4 短时免疫维持
// 只遍历在线玩家，并且只有仍处于保护窗口的玩家才检查两个目标效果。
// 不做实体范围扫描。
// --------------------------------------------------
ServerEvents.tick(event => {
    try {
    let server = event.server;
    let currentTick = Number(server.tickCount || 0);

    server.players.forEach(player => {
        if (!player || !player.isAlive()) return;

        let startTick = Number(
            player.persistentData.udsdAntibacterialSporeImmunityStart || 0
        );

        let untilTick = Number(
            player.persistentData.udsdAntibacterialSporeImmunityUntil || 0
        );

        // 防服务器重启后 tickCount 回绕导致旧保护异常延长。
        if (startTick > 0 && currentTick < startTick) {
            player.persistentData.udsdAntibacterialSporeImmunityStart = 0;
            player.persistentData.udsdAntibacterialSporeImmunityUntil = 0;
            return;
        }

        if (untilTick <= currentTick) return;

        for (let i = 0; i < UDSD_SPORE_IMMUNITY_EFFECTS.length; i++) {
            udsdRemoveMobEffectSafe(
                player,
                UDSD_SPORE_IMMUNITY_EFFECTS[i],
                server
            );
        }
    });

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/tactical_items_logic.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});
