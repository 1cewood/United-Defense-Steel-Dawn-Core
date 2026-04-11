// priority: 0
// 文件名: startup_scripts/difficulty_items.js

StartupEvents.registry('item', event => {
    // ==================================
    // 每日任务系统调度控制
    // ==================================
    event.create('dailyjob_toggle_token')
        .displayName('§e每日任务调度信标')
        .maxStackSize(1)
        .texture('minecraft:block/torch') // 使用原版火把贴图
        .color(0, 0xFFFF55) // 染黄色
        .tooltip('§7右键使用以开启或关闭你的每日任务接收状态。')
        .tooltip('§c关闭时会自动清退当前任务，并将今日结算状态重置为《未完成》。');
    // ==================================
    // 难度设定凭证
    // ==================================
    
    event.create('normal_token')
        .displayName('§f普通难度设定凭证')
        .maxStackSize(64)
        .texture('minecraft:item/honeycomb')
        .color(0, 0xFFFFFF) 
        .tooltip('§7右键使用以将你的个人难度等级与奖励等级设定为§f普通');

    event.create('expert_token')
        .displayName('§c专家难度设定凭证')
        .maxStackSize(64)
        .texture('minecraft:item/honeycomb') 
        .color(0, 0xFF5555) 
        .tooltip('§7右键使用以将你的个人难度等级与奖励等级设定为§c专家');
        
    event.create('master_token')
        .displayName('§5大师难度设定凭证')
        .maxStackSize(64)
        .texture('minecraft:item/honeycomb') 
        .color(0, 0xAA00AA) 
        .tooltip('§7右键使用以将你的个人难度等级与奖励等级设定为§5大师');

    // ==================================
    // 亡灵军团/真菌入侵 控制指令
    // ==================================

    event.create('undead_killall_token')
        .displayName('§4军团肃清指令')
        .maxStackSize(64)
        .texture('minecraft:item/diamond') 
        .color(0, 0xAA0000) 
        .tooltip('§7右键使用以呼叫轨道火力支援，立刻消灭当前亡灵军团波次的所有生物')
        .tooltip('§7最高难度下不可用！祝您旗开得胜，武运昌隆！');

    event.create('undead_highlight_token')
        .displayName('§e军团高亮指令')
        .maxStackSize(64)
        .texture('minecraft:item/diamond') 
        .color(0, 0xFFFF55) 
        .tooltip('§7右键使用以呼叫轨道卫星支援，立刻扫描当前波次的所有军团生物');

    event.create('undead_stop_token')
        .displayName('§8军团停战指令')
        .maxStackSize(64)
        .texture('minecraft:item/diamond') 
        .color(0, 0x555555) 
        .tooltip('§7右键使用以呼叫联合基地支援，立刻强制停止当前的敌对入侵')
        .tooltip('§7最高难度下不可用！祝您旗开得胜，武运昌隆！');

    // ==================================
    // 基础与现役设施召唤凭证
    // ==================================

    event.create('starter_hut_rs_token')
        .displayName('§b新手小屋（RS版）')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x00AAFF)
        .tooltip('§7右键使用以在当前位置召唤一座配备 Refined Storage 系统的初始小屋')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：请在开阔且平坦的地形使用，以免覆盖重要方块！');

    event.create('starter_hut_ae2_token')
        .displayName('§5新手小屋（AE2版）')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xAA00AA)
        .tooltip('§7右键使用以在当前位置召唤一座配备 Applied Energistics 2 系统的初始小屋')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：请在开阔且平坦的地形使用，以免覆盖重要方块！');

    event.create('rapid_autocannon_token')
        .displayName('§6快速机炮阵地')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xFFAA00)
        .tooltip('§7右键使用以在当前位置展开一座快速机炮阵地')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('advanced_fortress_token')
        .displayName('§8进阶要塞框架')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x555555)
        .tooltip('§7右键使用以在当前位置展开一座进阶要塞的结构框架')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：占地面积较大，请务必在空旷区域使用！');

    event.create('laser_defense_tower_token')
        .displayName('§c激光防御塔')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xFF5555)
        .tooltip('§7右键使用以在当前位置部署一座高能激光防御塔')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    event.create('rapid_heavy_cannon_token')
        .displayName('§4快速重炮阵地')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xAA0000)
        .tooltip('§7右键使用以在当前位置展开一座重火力火炮阵地')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');
    
    event.create('early_create_workshop_token')
        .displayName('§4早期机械动力工坊')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xAAA000)
        .tooltip('§7右键使用以在当前位置展开机械动力早期工坊')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：动力水车组埋在地下！');

    // 4. 悬浮工业平台
    event.create('floating_industrial_platform_token')
        .displayName('§b悬浮工业平台')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x55FFFF)
        .tooltip('§7右键使用以在当前位置上方展开一座大型的悬浮工业作业平台')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 16. 早期预警雷达站
    event.create('radar_station_token')
        .displayName('§b早期预警雷达站')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x00FFFF)
        .tooltip('§7右键使用以在当前位置部署一座用于引导火炮并进行制导的雷达要塞')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 15. 远程榴弹炮阵地
    event.create('artillery_battery_token')
        .displayName('§6远程迫击炮阵地')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xAA5500)
        .tooltip('§7右键使用以在当前位置部署一座用于远程火力覆盖的迫击炮群阵地')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');
    // ==================================
    // 伪装物品：真菌军旗
    // ==================================
    event.create('fungal_battle_standard')
        .displayName('§2真菌军旗')
        .maxStackSize(1)
        .texture('majruszsdifficulty:item/undead_battle_standard') 
        .color(0, 0x44AA44) 
        .tooltip('§7散发着浓烈孢子气息的战旗...')
        .tooltip('§e右键地面以向真菌心智宣战！');

    // 17. 电磁脉冲防御塔
    event.create('emp_tower_token')
        .displayName('§5电磁脉冲防御塔')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xAA00AA)
        .tooltip('§7右键使用以在当前位置部署一座用于无差别攻击附近敌人的电磁塔')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // ==================================
    // 未来建筑预留凭证 (20种大型设施 - 逐个注册)
    // ==================================
    
    // 1. 裂变反应堆厂房
    event.create('fission_reactor_token')
        .displayName('§a裂变反应堆厂房')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x55FF55)
        .tooltip('§7右键使用以在当前位置部署一座标准化的裂变反应堆与配套涡轮机')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 2. 瓜裂变
    event.create('turbine_room_token')
        .displayName('§3生物反应堆厂房')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x00AAAA)
        .tooltip('§7右键使用以在当前位置部署一座基于园艺发财机的生物反应堆')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 3. 聚变反应堆核心
    event.create('fusion_reactor_token')
        .displayName('§d聚变反应堆核心')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xFF55FF)
        .tooltip('§7右键使用以在当前位置部署一座终极能源——聚变反应堆')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 5. 柴油发电机厂房
    event.create('diesel_generator_plant_token')
        .displayName('§8柴油发电机厂房')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x333333)
        .tooltip('§7右键使用以在当前位置部署一座沉浸工程的重型发电机组厂房')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 6. 热电发生器阵列
    event.create('thermoelectric_plant_token')
        .displayName('§6热电发生器阵列')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xFFAA00)
        .tooltip('§7右键使用以在当前位置部署一座自循环发电阵列')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 7. 高级太阳能阵列
    event.create('solar_array_token')
        .displayName('§e高级太阳能阵列')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xFFFF55)
        .tooltip('§7右键使用以在当前位置部署一座大面积的高效光伏太阳能发电阵列')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 8. MEK矿物处理中心
    event.create('ore_processing_plant_token')
        .displayName('§7MEK矿物处理中心')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xAAAAAA)
        .tooltip('§7右键使用以在当前位置部署一座五倍产能自动化矿产处理中心')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 9. 原油精炼中心
    event.create('oil_refinery_plant_token')
        .displayName('§0原油精炼中心')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x111111)
        .tooltip('§7右键使用以在当前位置部署一座包含多级分馏塔的原油精炼化工中心')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 10. 化工合成车间
    event.create('chemical_processing_plant_token')
        .displayName('§2机械合成车间')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x00AA00)
        .tooltip('§7右键使用以在当前位置部署一座基于机械动力的矿物生产中心')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 11. 全自动军工装配厂
    event.create('munitions_factory_token')
        .displayName('§4全自动军工材料厂')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xAA0000)
        .tooltip('§7右键使用以在当前位置部署一座用于批量生产火药等基础物资的兵工厂')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 12. 弹药组装流水线
    event.create('drone_assembly_line_token')
        .displayName('§9弹药组装流水线')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x5555FF)
        .tooltip('§7右键使用以在当前位置部署一座自动化弹药组装工厂')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');
/*
    // 13. 洲际导弹发射阵地 (地表结构)
    event.create('missile_launch_pad_token')
        .displayName('§8洲际导弹发射阵地')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x444444)
        .tooltip('§7右键使用以在当前位置部署一座重型洲际战略导弹地表发射阵地')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 14. 重型防空导弹阵地
    event.create('anti_air_battery_token')
        .displayName('§1重型防空导弹阵地')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x0000AA)
        .tooltip('§7右键使用以在当前位置部署一座配备广域雷达与地对空导弹的区域防空阵地')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');
*/

    // 18. 全封闭地面避难所
    event.create('surface_bunker_token')
        .displayName('§8全封闭地面避难所')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x222222)
        .tooltip('§7右键使用以在当前位置展开一座多功能的三防地表避难生存堡垒框架')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 19. 战地野战医院
    event.create('field_hospital_token')
        .displayName('§f战地野战医院')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0xFFFFFF)
        .tooltip('§7右键使用以在当前位置部署一座提供全套医疗与净化消杀设施的战地医院')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');

    // 20. 前线直升机停机坪
    event.create('helipad_token')
        .displayName('§7前线载具维护中心')
        .maxStackSize(64)
        .texture('minecraft:item/iron_ingot')
        .color(0, 0x888888)
        .tooltip('§7右键使用以在当前位置部署一座带有加油与弹药补给设施的载具平台')
        .tooltip('§c未开启作弊或服务器请使用FTB任务召唤建筑空投！右键无效！')
        .tooltip('§c尚未完成')
        .tooltip('§c注意：请在开阔且平坦的地形使用！');
    // ==================================
    // 禁用物品占位符
    // ==================================
    event.create('banned_item_placeholder')
        .displayName('§c被整合包禁用的物品')
        .maxStackSize(64)
        // 复用 Alex's Caves 蝙蝠粪便的材质
        .texture('alexscaves:item/guano') 
        .tooltip('§7由于破坏平衡或存在已知Bug，该物品已被统帅部列为违禁品。')
        .tooltip('§e你可以将其放在工作台中，分解为一坨蝙蝠粪便以发泄情绪。');
});