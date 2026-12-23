// priority: 0
// 文件名: startup_scripts/20_building_deployment_tokens.js
// 内容: 基础设施、现役防御设施与未来大型设施部署凭证
// [DSH-Agent] 2026-09-24 改1次 —— 把 29 个凭证描述里"…右键无效！"那一行按内容换成用法提示
//   「§7左键选定空投位置，潜行+左键解除绑定。」；其余文案由作者手工维护，未改动。

StartupEvents.registry('item', event => {
    // ==========================================
    // 基础与现役设施
    // ==========================================
    event.create('starter_hut_rs_token')
        .displayName('§b新手小屋（RS版）')
        .maxStackSize(64)
        .texture('kubejs:item/starter_hut_rs_token')
        .tooltip('§7右键使用以在当前位置召唤一座配备 Refined Storage 系统的初始小屋')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用，以免覆盖重要方块！');

    event.create('starter_hut_ae2_token')
        .displayName('§5新手小屋（AE2版）')
        .maxStackSize(64)
        .texture('kubejs:item/starter_hut_ae2_token')
        .tooltip('§7右键使用以在当前位置召唤一座配备 Applied Energistics 2 系统的初始小屋')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用，以免覆盖重要方块！');

    event.create('rapid_autocannon_token')
        .displayName('§6快速机炮阵地')
        .maxStackSize(64)
        .texture('kubejs:item/rapid_autocannon_token')
        .tooltip('§7右键使用以在当前位置展开一座快速机炮阵地')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('xhg_towner_token')
        .displayName('全向装甲防御塔基座')
        .maxStackSize(64)
        .texture('kubejs:item/xhg_towner_token')
        .tooltip('§7右键使用以在当前位置召唤全向装甲防御塔基座')
        .tooltip('§7四个钛强化装甲平台各配备一个 NPDS114 载具集装箱')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c请在足够开阔的区域使用，以免覆盖重要方块！');

    event.create('xhg_center_token')
        .displayName('终局之战核心平台')
        .maxStackSize(64)
        .texture('kubejs:item/xhg_center_token')
        .tooltip('§7右键使用以在当前位置召唤终局之战核心平台')
        .tooltip('§c难度锁：仅限专家难度及以上使用')
        .tooltip('§e仅限玩家脚部所在方块坐标 Y=63 或 Y=80 时使用')
        .tooltip('§7展开一座 161×161 的终局之战核心平台（含五层装甲地基，下埋四层）')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c请在足够开阔的区域使用，以免覆盖重要方块！');

    event.create('advanced_fortress_token')
        .displayName('§8进阶要塞框架')
        .maxStackSize(64)
        .texture('kubejs:item/advanced_fortress_token')
        .tooltip('§7右键使用以在当前位置展开一座进阶要塞的结构框架')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：占地面积较大，请务必在空旷区域使用！');

    event.create('laser_defense_tower_token')
        .displayName('§c激光防御塔')
        .maxStackSize(64)
        .texture('kubejs:item/laser_defense_tower_token')
        .tooltip('§7右键使用以在当前位置部署一座高能激光防御塔')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('rapid_heavy_cannon_token')
        .displayName('§4快速重炮阵地')
        .maxStackSize(64)
        .texture('kubejs:item/rapid_heavy_cannon_token')
        .tooltip('§7右键使用以在当前位置展开一座重火力火炮阵地')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('early_create_workshop_token')
        .displayName('§4早期机械动力工坊')
        .maxStackSize(64)
        .texture('kubejs:item/early_create_workshop_token')
        .tooltip('§7右键使用以在当前位置展开机械动力早期工坊')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：动力水车组埋在地下！');

    event.create('floating_industrial_platform_token')
        .displayName('§b悬浮工业平台')
        .maxStackSize(64)
        .texture('kubejs:item/floating_industrial_platform_token')
        .tooltip('§7右键使用以在当前位置上方展开一座大型的悬浮工业作业平台')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('radar_station_token')
        .displayName('§b早期预警雷达站')
        .maxStackSize(64)
        .texture('kubejs:item/radar_station_token')
        .tooltip('§7右键使用以在当前位置部署一座用于引导火炮并进行制导的雷达要塞')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('artillery_battery_token')
        .displayName('§6远程迫击炮阵地')
        .maxStackSize(64)
        .texture('kubejs:item/artillery_battery_token')
        .tooltip('§7右键使用以在当前位置部署一座用于远程火力覆盖的迫击炮群阵地')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('emp_tower_token')
        .displayName('§6特斯拉地堡部署凭证')
        .maxStackSize(64)
        .texture('kubejs:item/emp_tower_token')
        .tooltip('§7半埋式装甲地堡，7×7，地表以下占用 4 格。')
        .tooltip('§7橙标舱盖下有能量立方，木桶内有通量网络接入点。')
        .tooltip('§6需外接电源，默认关闭。线圈效果不区分阵营。')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // ==========================================
    // 工业及后勤设施
    // ==========================================
    event.create('fission_reactor_token')
        .displayName('§a裂变反应堆厂房')
        .maxStackSize(64)
        .texture('kubejs:item/fission_reactor_token')
        .tooltip('§bP 水泵供电，E 涡轮输出。')
        .tooltip('§7右键使用以在当前位置部署一座标准化的裂变反应堆与配套涡轮机')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 55×43，总高 26 格，地面下 3 格。')
        .tooltip('§7困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§c部署许可：专家及以上')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('bio_reactor_plant_token')
        .displayName('§3生物反应堆厂房')
        .maxStackSize(64)
        .texture('kubejs:item/bio_reactor_plant_token')
        .tooltip('§bP 持续供应园艺与加工，E 独立输出。')
        .tooltip('§7右键在绑定点部署一座基于园艺玻璃罩的生物反应堆')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 45×45，总高 23 格，地面下 3 格。')
        .tooltip('§7困难每日任务或普通、困难正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e部分设备在木桶中，请按任务说明手动安装。')
        .tooltip('§c中心有设备，须先绑定空地并退出施工范围。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('fusion_reactor_token')
        .displayName('§d聚变反应堆核心')
        .maxStackSize(64)
        .texture('kubejs:item/fusion_reactor_token')
        .tooltip('§bP 制燃料，I 点火，E 输出。')
        .tooltip('§7右键在绑定点部署一座终极能源——聚变反应堆')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 51×45，总高 24 格，地面下 3 格。')
        .tooltip('§7大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e部分设备在木桶中，请按任务说明手动安装。')
        .tooltip('§c部署许可：大师')
        .tooltip('§c中心有设备，须先绑定空地并退出施工范围。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('diesel_generator_plant_token')
        .displayName('§8柴油发电机厂房')
        .maxStackSize(64)
        .texture('kubejs:item/diesel_generator_plant_token')
        .tooltip('§bA 输入柴油，E 输出电力。')
        .tooltip('§7右键使用以在当前位置部署一座沉浸工程的重型发电机组厂房')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 45×43，总高 23 格，地面下 3 格。')
        .tooltip('§7困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e取桶内工程师锤，预置机组须手动成型。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('thermoelectric_plant_token')
        .displayName('§6热电发生器阵列')
        .maxStackSize(64)
        .texture('kubejs:item/thermoelectric_plant_token')
        .tooltip('§b温差发电，E 输出电力。')
        .tooltip('§7右键使用以在当前位置部署一座温差发电阵列')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 45×45，总高 22 格，地面下 3 格。')
        .tooltip('§7困难每日任务或普通、困难正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('solar_array_token')
        .displayName('§e高级太阳能阵列')
        .maxStackSize(64)
        .texture('kubejs:item/solar_array_token')
        .tooltip('§bS 取发电机，E 输出电力。')
        .tooltip('§7右键使用以在当前位置部署一座大面积的高效光伏太阳能发电阵列')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 35×33，总高 9 格，地面下 1 格。')
        .tooltip('§7困难每日任务或普通、困难正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e部分设备在木桶中，请按任务说明手动安装。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('ore_processing_plant_token')
        .displayName('§7MEK矿物处理中心')
        .maxStackSize(64)
        .texture('kubejs:item/ore_processing_plant_token')
        .tooltip('§7右键在绑定点部署一座五倍产能自动化矿产处理中心')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 53×41，总高 22 格，地面下 3 格。')
        .tooltip('§7困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§c中心有设备，须先绑定空地并退出施工范围。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('oil_refinery_plant_token')
        .displayName('§0原油精炼中心')
        .maxStackSize(64)
        .texture('kubejs:item/oil_refinery_plant_token')
        .tooltip('§7右键使用以在当前位置部署一座包含多级分馏塔的原油精炼化工中心')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 53×47，总高 42 格，地面下 3 格。')
        .tooltip('§7困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e取桶内工程师锤，预置机组须手动成型。')
        .tooltip('§c部署许可：专家及以上')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('create_mineral_workshop_token')
        .displayName('§2机械合成车间')
        .maxStackSize(64)
        .texture('kubejs:item/create_mineral_workshop_token')
        .tooltip('§7右键使用以在当前位置部署一座基于机械动力的矿物生产中心')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 45×45，总高 23 格，地面下 3 格。')
        .tooltip('§7普通或困难正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('munitions_factory_token')
        .displayName('§4全自动军工材料厂')
        .maxStackSize(64)
        .texture('kubejs:item/munitions_factory_token')
        .tooltip('§7五区独立投料，后排自动采收硫粉。P 接电。')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 47×43，总高 22 格，地面下 3 格。')
        .tooltip('§7困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('ammo_assembly_line_token')
        .displayName('§9弹药组装流水线')
        .maxStackSize(64)
        .texture('kubejs:item/ammo_assembly_line_token')
        .tooltip('§7五条独立动力合成线，按木桶标牌投料。P 接电。')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 47×43，总高 22 格，地面下 3 格。')
        .tooltip('§7各难度正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    /*
    // 当前仍保持禁用，仅保留原始预留代码
    event.create('missile_launch_pad_token')
        .displayName('§8洲际导弹发射阵地')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x444444)
        .tooltip('§7右键使用以在当前位置部署一座重型洲际战略导弹地表发射阵地')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('anti_air_battery_token')
        .displayName('§1重型防空导弹阵地')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x0000AA)
        .tooltip('§7右键使用以在当前位置部署一座配备广域雷达与地对空导弹的区域防空阵地')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');
    */

    event.create('surface_bunker_token')
        .displayName('§8全封闭地面避难所')
        .maxStackSize(64)
        .texture('kubejs:item/surface_bunker_token')
        .tooltip('§7右键使用以在当前位置展开一座多功能的三防地表避难生存堡垒框架')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 45×43，总高 19 格，地面下 3 格。')
        .tooltip('§7普通正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e部分设备在木桶中，请按任务说明手动安装。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('field_hospital_token')
        .displayName('§f战地野战医院')
        .maxStackSize(64)
        .texture('kubejs:item/field_hospital_token')
        .tooltip('§7右键使用以在当前位置部署战地医院，内设五种药水喷淋和瞬间治疗酿造线')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 45×43，总高 21 格，地面下 3 格。')
        .tooltip('§7普通正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e部分设备在木桶中，请按任务说明手动安装。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('vehicle_maintenance_center_token')
        .displayName('§7前线载具维护中心')
        .maxStackSize(64)
        .texture('kubejs:item/vehicle_maintenance_center_token')
        .tooltip('§7右键使用以在当前位置部署一座带有加油与弹药补给设施的载具平台')
        .tooltip('§7左键选定空投位置，潜行+左键解除绑定。')
        .tooltip('§e无法在 FTB Chunks 已认领区块或其周边安全范围内展开。')
        .tooltip('§7占地 49×45，总高 23 格，地面下 3 格。')
        .tooltip('§7困难正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e部分设备在木桶中，请按任务说明手动安装。')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('gas_turbine_plant_token')
        .displayName('§6IT燃气轮机发电厂')
        .maxStackSize(64)
        .texture('kubejs:item/gas_turbine_plant_token')
        .tooltip('§bP 启动，I 点火，E 输出电力。')
        .tooltip('§7左键选定空投位置，潜行左键解绑，右键部署。')
        .tooltip('§e仅限主世界，避开认领区及其周边。')
        .tooltip('§7占地 45×43，总高 26 格，地面下 3 格。')
        .tooltip('§7困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e取桶内工程师锤，预置机组须手动成型。');

    event.create('solar_tower_token')
        .displayName('§6IT太阳能集热塔')
        .maxStackSize(64)
        .texture('kubejs:item/solar_tower_token')
        .tooltip('§7左键选定空投位置，潜行左键解绑，右键部署。')
        .tooltip('§e仅限主世界，避开认领区及其周边。')
        .tooltip('§7占地 57×57，总高 22 格，地面下 0 格。')
        .tooltip('§7困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。任务书「地基快速建造」有操作说明。')
        .tooltip('§e取桶内工程师锤，预置机组须手动成型。')
        .tooltip('§c中心有设备，须先绑定空地并退出施工范围。');

    event.create('armored_hall_32_token')
        .displayName('§6装甲厂房模块 · 32×32')
        .maxStackSize(64)
        .texture('kubejs:item/armored_hall_32_token')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。可从沦陷区大型工厂的指定木桶抽得。')
        .tooltip('§79×9动力合成，72托盘钢块、4托盘绝缘玻璃、4个精英能量立方、1个蓝图加农炮。')
        .tooltip('§79张小厂房（3×3）与4张大厂房（2×2）可用动力合成双向兑换。')
        .tooltip('§b占地 38×38，总高 35 格，地板以下 0 格。')
        .tooltip('§a净空 32×32×32，按区块对齐。黄框预留电梯井。')
        .tooltip('§e同规格加层请先解绑，站上屋顶中央凸起釉陶右键。');

    event.create('armored_hall_48_token')
        .displayName('§6装甲厂房模块 · 48×48')
        .maxStackSize(64)
        .texture('kubejs:item/armored_hall_48_token')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。可从沦陷区重工舰的指定木桶抽得。')
        .tooltip('§79张小厂房（3×3）与4张大厂房（2×2）可用动力合成双向兑换。')
        .tooltip('§b占地 54×54，总高 35 格，地板以下 0 格。')
        .tooltip('§a净空 48×48×32，按区块对齐。黄框预留电梯井。')
        .tooltip('§e同规格加层请先解绑，站上屋顶中央凸起釉陶右键。');

    event.create('mek_triple_ore_plant_token')
        .displayName('§6MEK三倍矿物处理车间')
        .maxStackSize(64)
        .texture('kubejs:item/mek_triple_ore_plant_token')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。困难每日任务或普通、困难正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。')
        .tooltip('§b占地 35×23，总高 18 格，地板以下 1 格。');

    event.create('villager_iron_factory_token')
        .displayName('§6村民刷铁工厂')
        .maxStackSize(64)
        .texture('kubejs:item/villager_iron_factory_token')
        .tooltip('§bS 桶内有 5 枚村民刷怪蛋和熔岩桶。')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。普通、困难的每日任务及正式袭击胜利奖励均有机会获得。')
        .tooltip('§b占地 47×37，总高 28 格，地板以下 1 格。')
        .tooltip('§e在围栏内安置五名成年村民，避免点到已有村民。');

    event.create('create_ore_starter_token')
        .displayName('§6机械动力初级倍矿小厂')
        .maxStackSize(64)
        .texture('kubejs:item/create_ore_starter_token')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。普通、困难的每日任务及正式袭击胜利奖励均有机会获得。沦陷区指定木桶也可抽得。')
        .tooltip('§b占地 29×23，总高 23 格，地板以下 2 格。');

    event.create('create_gel_refinery_token')
        .displayName('§6机械动力四倍矿凝胶精炼厂')
        .maxStackSize(64)
        .texture('kubejs:item/create_gel_refinery_token')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。')
        .tooltip('§b占地 45×25，总高 28 格，地板以下 2 格。');

    event.create('create_gravel_iron_token')
        .displayName('§6机械动力三联砂砾水洗刷铁厂')
        .maxStackSize(64)
        .texture('kubejs:item/create_gravel_iron_token')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。普通、困难的每日任务及正式袭击胜利奖励均有机会获得。')
        .tooltip('§b占地 35×23，总高 22 格，地板以下 2 格。');

    event.create('ie_ore_plant_small_token')
        .displayName('§6沉浸工程四倍矿加工厂')
        .maxStackSize(64)
        .texture('kubejs:item/ie_ore_plant_small_token')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。困难正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。')
        .tooltip('§b占地 51×35，总高 24 格，地板以下 1 格。')
        .tooltip('§e断电后使用桶内工程师锤逐台成型。');

    event.create('ie_ore_plant_full_token')
        .displayName('§6沉浸工业六倍矿联合工厂')
        .maxStackSize(64)
        .texture('kubejs:item/ie_ore_plant_full_token')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。困难（专家）或大师正式袭击胜利后有机会获得。沦陷区指定木桶也可抽得。')
        .tooltip('§b占地 91×35，总高 31 格，地板以下 1 格。')
        .tooltip('§e断电后使用桶内工程师锤逐台成型。');

    event.create('mek_melon_power_plant_token')
        .displayName('§6MEK瓜聚变中心')
        .maxStackSize(64)
        .texture('kubejs:item/mek_melon_power_plant_token')
        .tooltip('§bP 持续供应瓜处理线，E 独立输出。')
        .tooltip('§7左键选点，潜行左键解绑。主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7可从困难每日任务、困难正式袭击胜利奖励及困难或大师长期防守中获得。')
        .tooltip('§b占地 59×43，总高 23 格，地板以下 3 格。')
        .tooltip('§e装好园艺玻璃罩后持续供电，蓄好乙烯再带载。');

    event.create('small_medium_ammo_factory_token')
        .displayName('§3中小口径弹药工厂')
        .maxStackSize(64)
        .texture('kubejs:item/small_medium_ammo_factory_token')
        .tooltip('§7四排八组独立动力合成，分桶投料。P 接电。')
        .tooltip('§7占地 47×43，总高 22 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7各难度正式袭击胜利奖励，机库、车库、战术研究中心补给。');

    event.create('large_ammo_factory_token')
        .displayName('§6大口径弹药工厂')
        .maxStackSize(64)
        .texture('kubejs:item/large_ammo_factory_token')
        .tooltip('§7双层独立动力合成，二楼含成品和中间件。P 统一接电。')
        .tooltip('§7占地 47×43，总高 29 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难或大师袭击奖励，机库、车库、战术研究中心补给。');

    event.create('infantry_demolition_factory_token')
        .displayName('§e单兵爆破装备工厂')
        .maxStackSize(64)
        .texture('kubejs:item/infantry_demolition_factory_token')
        .tooltip('§7单层 10 组独立工位，另有两处预留位。P 统一接电。')
        .tooltip('§7占地 47×43，总高 22 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7各难度正式袭击胜利奖励，机库、车库、战术研究中心补给。');

    event.create('landmine_factory_token')
        .displayName('§2地雷工厂')
        .maxStackSize(64)
        .texture('kubejs:item/landmine_factory_token')
        .tooltip('§7单层 12 组独立工位。P 统一接电。')
        .tooltip('§7占地 47×43，总高 22 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7各难度正式袭击胜利奖励，机库、车库、战术研究中心补给。');

    event.create('turbine_power_center_token')
        .displayName('§b涡轮发电中心')
        .maxStackSize(64)
        .texture('kubejs:item/turbine_power_center_token')
        .tooltip('§bA 输入蒸汽，B 回水，E 输出电力。')
        .tooltip('§7工业涡轮、热力锅炉与可扩建的基础感应矩阵。')
        .tooltip('§7占地 55×43，总高 29 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难或大师袭击奖励，标准锅炉厂补给。');

    event.create('fissile_fuel_factory_token')
        .displayName('§a裂变燃料工厂')
        .maxStackSize(64)
        .texture('kubejs:item/fissile_fuel_factory_token')
        .tooltip('§7从矿物加工到裂变燃料，离心机需手放。')
        .tooltip('§7占地 43×39，总高 26 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难或大师袭击奖励，浮空裂变厂补给。');

    event.create('mek_brine_center_token')
        .displayName('§3MEK卤水处理中心')
        .maxStackSize(64)
        .texture('kubejs:item/mek_brine_center_token')
        .tooltip('§b按需安装各塔控制器，P 为九塔电源。')
        .tooltip('§7六座制卤塔、三座专用塔。控制器收在原位桶中。')
        .tooltip('§7占地 51×47，总高 33 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难或大师袭击奖励，环境研究中心补给。');

    event.create('create_brine_workshop_token')
        .displayName('§6机械动力卤水工坊')
        .maxStackSize(64)
        .texture('kubejs:item/create_brine_workshop_token')
        .tooltip('§7坚固板自动回投，机械手自动投喂烈焰蛋糕。')
        .tooltip('§7占地 39×35，总高 25 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难正式袭击胜利奖励，大型工厂补给。');

    event.create('blaze_cake_factory_token')
        .displayName('§c烈焰蛋糕工厂')
        .maxStackSize(64)
        .texture('kubejs:item/blaze_cake_factory_token')
        .tooltip('§7鸡蛋、糖、余烬面粉压制成胚，自动注入岩浆。')
        .tooltip('§7占地 35×31，总高 23 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难正式袭击胜利奖励，大型工厂补给。');

    event.create('arc_steel_plant_token')
        .displayName('§6电弧炼钢厂')
        .maxStackSize(64)
        .texture('kubejs:item/arc_steel_plant_token')
        .tooltip('§7铁锭和煤炭入厂，电弧炉炼钢，分收矿渣和杂酚油。')
        .tooltip('§7占地 43×35，总高 22 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难或大师袭击奖励，重工舰、大型工厂、标准锅炉厂及深层研究中心补给。');

    event.create('mek_steel_workshop_token')
        .displayName('§3MEK炼钢厂')
        .maxStackSize(64)
        .texture('kubejs:item/mek_steel_workshop_token')
        .tooltip('§7铁锭配煤炭或木炭，三段灌注后熔炼成钢。')
        .tooltip('§7占地 23×19，总高 20 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7普通、困难的每日任务及正式袭击有机会获得，也可从沦陷区大型工厂获得。');

    event.create('fungal_material_recovery_token')
        .displayName('§a真菌材料回收中心')
        .maxStackSize(64)
        .texture('kubejs:item/fungal_material_recovery_token')
        .tooltip('§7粉碎回收、晶簇加工、生物燃料与发电各自运行。')
        .tooltip('§7占地 43×37，总高 24 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难或大师袭击奖励，生物研究中心补给。');

    event.create('bauxite_synthesis_plant_token')
        .displayName('§b铝土矿合成工厂')
        .maxStackSize(64)
        .texture('kubejs:item/bauxite_synthesis_plant_token')
        .tooltip('§7从小麦、泥土、矿料和硫粉起步，制成粗铝。')
        .tooltip('§7占地 39×35，总高 25 格，地面下 3 格。')
        .tooltip('§7左键选点，潜行左键解绑，主手右键或任务单次部署。')
        .tooltip('§7仅主世界，避开领地及相邻区块。')
        .tooltip('§7困难或大师袭击奖励，环境研究中心补给。');
});
