// priority: 10
// 文件名: server_scripts/tactical_items_logic.js
// 功能: 统合所有空袭支援、建筑空投、难度调整及亡灵军团控制的物品右键逻辑

ItemEvents.rightClicked(event => {
    const { item, player, server, level } = event;
    const itemId = item.id;

    // ==========================================
    // 1. 建筑生成与空投 (Building Generators)
    // ==========================================
    const BUILDINGS = {
        'kubejs:starter_hut_rs_token': { cmd: 'testruin 1beginrs', msg: '§a[基地指挥部] 正在为您空投 RS 战术初始小屋，请注意避让！' },
        'kubejs:early_create_workshop_token': { cmd: 'testruin 1early_create_workshop', msg: '§a[基地指挥部] 正在为您空投 机械动力工坊，请注意避让！' },
        'kubejs:starter_hut_ae2_token': { cmd: 'testruin 1beginae2', msg: '§d[基地指挥部] 正在为您空投 AE2 战术初始小屋，请注意避让！' },
        'kubejs:advanced_fortress_token': { cmd: 'testruin 1advanced_fortress', msg: '§8[基地指挥部] 正在为您展开进阶要塞框架，工程浩大，请注意避让！' },
        'kubejs:laser_defense_tower_token': { cmd: 'testruin 1heavy_laser_defense_tower', msg: '§c[基地指挥部] 正在为您部署激光防御模块，展开后请重新部署波能塔下的电源模块与无线电路接口。' },
        'kubejs:emp_tower_token': { cmd: 'testruin 1emp_tower_token', msg: '§5[基地指挥部] 正在为您部署电磁脉冲防御塔，请注意避让！' },
        'kubejs:floating_industrial_platform_token': { cmd: 'testruin 1floating_industrial_platform_token', msg: '§b[基地指挥部] 正在为您上方展开悬浮工业平台，请注意避让！' },
        'kubejs:radar_station_token': { cmd: 'testruin 1radar_station_token', msg: '§b[基地指挥部] 正在为您部署早期预警雷达站，请注意避让！' },
        'kubejs:rapid_heavy_cannon_token': { cmd: 'testruin 1rapid_heavy_cannon_token', msg: '§4[基地指挥部] 正在为您展开重火力火炮阵地，请注意避让！' },
        'kubejs:rapid_autocannon_token': { cmd: 'testruin 1rapid_autocannon_token', msg: '§6[基地指挥部] 正在为您展开快速机炮阵地，请注意避让！' },
        'kubejs:artillery_battery_token': { cmd: 'testruin 1artillery_battery_token', msg: '§6[基地指挥部] 正在为您部署远程迫击炮阵地，请注意避让！' }
    };

    if (BUILDINGS[itemId]) {
        player.runCommandSilent(BUILDINGS[itemId].cmd);
        item.count--;
        player.tell(BUILDINGS[itemId].msg);
        return; // 处理完毕，结束当前逻辑
    }

    // ==========================================
    // 2. 难度选择与军团控制 (Difficulty & Undead Logic)
    // ==========================================
    const DIFFICULTY = {
        'kubejs:normal_token': { level: 'normal', msg: '§f[系统] 权限确认：您的个人难度与区域奖励评级已设定为【普通 (Normal)】。联合基地额外支援部队已部署，区域威胁已降至最低水平。' },
        'kubejs:expert_token': { level: 'expert', msg: '§c[系统] 权限确认：您的个人难度与区域奖励评级已设定为【专家 (Expert)】。您的位置已被设定为一般防线，更凶猛的怪物潮与更丰厚的补给已就绪。' },
        'kubejs:master_token': { level: 'master', msg: '§5[系统] 权限确认：您的个人难度与区域奖励评级已设定为【大师 (Master)】。您的位置已被部署为防线突出部，请准备面对强大怪物攻击，联合基地也将向你倾斜最高级资源。' }
    };

    if (DIFFICULTY[itemId]) {
        server.runCommandSilent(`gamestage ${DIFFICULTY[itemId].level} ${player.username}`);
        player.persistentData.difficultyLevel = DIFFICULTY[itemId].level;
        player.tell(DIFFICULTY[itemId].msg);
        player.playSound('minecraft:entity.player.levelup');
        item.count--;
        return;
    }

    const UNDEAD_CMDS = {
        'kubejs:undead_killall_token': { action: 'killall', msg: '§4[系统] 战术打击已授权：当前波次的亡灵军团已被肃清。', sound: 'minecraft:entity.generic.explode', restrictMaster: true },
        'kubejs:undead_highlight_token': { action: 'highlight', msg: '§e[系统] 侦测卫星已扫描：当前波次的亡灵军团位置已高亮。', sound: 'minecraft:block.beacon.activate', restrictMaster: false },
        'kubejs:undead_stop_token': { action: 'stop', msg: '§8[系统] 额外增援协议已生效：亡灵军团入侵已被制止。', sound: 'minecraft:block.anvil.land', restrictMaster: true }
    };

    if (UNDEAD_CMDS[itemId]) {
        let cmdData = UNDEAD_CMDS[itemId];
        if (cmdData.restrictMaster && player.persistentData.difficultyLevel === 'master') {
            player.tell('§c[警告] 权限拒绝：大师难度下无法使用该指令！');
            player.playSound('minecraft:entity.villager.no');
            event.cancel();
            return;
        }
        server.runCommandSilent(`execute as ${player.username} at ${player.username} run undeadarmy ${cmdData.action} ${player.username}`);
        player.tell(cmdData.msg);
        player.playSound(cmdData.sound);
        item.count--;
        return;
    }
});
ItemEvents.rightClicked(event => {
    const { player, item, server, level } = event;
    const itemId = item.id;
    
    if (!itemId.startsWith('kubejs:call_')) return;

    if (level.dimension.toString() !== 'minecraft:overworld') {
        player.tell("§c[系统] 坐标定位失败：此通讯设备只能在主世界 (Overworld) 链接联合基地！");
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
        player.tell("§b[指挥部] 强击机已进入攻击航线，注意规避！");
        
        let flareX = px + stepX * 16; 
        let flareZ = pz + stepZ * 16;
        server.runCommandSilent(`/execute in minecraft:overworld run summon superbwarfare:flare_decoy ${flareX} ${py + 20} ${flareZ} {Motion:[0.0, -0.2, 0.0]}`);
        
        for (let i = 0; i < 16; i++) {
            let delay = 20 + i * 3; 
            let baseForward = 16 + i * 2; 
            
            let actualForward = baseForward + getSpread(3);
            let actualSpread = getSpread(5);
            
            let targetX = px + stepX * actualForward + spreadX * actualSpread;
            let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
            
            scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:small_cannon_shell ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
            scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:small_rocket ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
        }
    }

    // --- 2. 重型轰炸机洗地 ---
    else if (itemId === 'kubejs:call_bomber_strike') {
        player.tell("§c[指挥部] 水平轰炸机抵近，火力覆盖预备！");
        
        let flareX = px + stepX * 32; 
        let flareZ = pz + stepZ * 32;
        server.runCommandSilent(`/execute in minecraft:overworld run summon superbwarfare:flare_decoy ${flareX} ${py + 20} ${flareZ} {Motion:[0.0, -0.2, 0.0]}`);
        
        for (let i = 0; i < 5; i++) {
            let delay = 30 + i * 15; 
            let baseForward = 32 + i * 16; 
            
            let actualForward = baseForward + getSpread(4);
            let actualSpread = getSpread(8);
            
            let targetX = px + stepX * actualForward + spreadX * actualSpread;
            let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
            
            scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:rpg_rocket_tbg ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -3.0, 0.0]}`);
            scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:medium_rocket ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -3.0, 0.0]}`);
        }
    }

    // --- 3. 常规迫击炮阵地打击 ---
    else if (itemId === 'kubejs:call_mortar_battery') {
        player.tell("§a[炮兵连] 收到坐标，迫击炮徐进覆盖准备！");
        
        for (let wave = 0; wave < 6; wave++) {
            let delay = 40 + wave * 66;
            let baseForward = 32 + wave * 6; 
            
            for(let n = 0; n < 9; n++) {
                let actualForward = baseForward + getSpread(3);
                let actualSpread = getSpread(10);
                
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:mortar_shell ${targetX} ${py + 45} ${targetZ} {Motion:[0.0, -2.5, 0.0]}`);
            }
        }
    }

    // --- 4. 大口径重型迫击炮轰炸 ---
    else if (itemId === 'kubejs:call_heavy_mortar') {
        player.tell("§e[炮兵连] 重型迫击炮准备，请注意躲避冲击波！");
        
        for (let wave = 0; wave < 5; wave++) {
            let delay = 60 + wave * 93; 
            let baseForward = 32 + wave * 8; 
            
            for(let n = 0; n < 12; n++) {
                let actualForward = baseForward + getSpread(3);
                let actualSpread = getSpread(16);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon createbigcannons:mortar_stone ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -3.0, 0.0]}`);
            }

            for(let n = 0; n < 16; n++) {
                let actualForward = baseForward + getSpread(4);
                let actualSpread = getSpread(14);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:ptkm_projectile ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -3.2, 0.0]}`);
            }
        }
    }

    // --- 5. 联合基地重炮徐进弹幕 ---
    else if (itemId === 'kubejs:call_joint_artillery') {
        player.tell("§5[联合基地] 授权确认，重炮阵地全线开火！");
        
        for (let wave = 0; wave < 6; wave++) {
            let delay = 60 + wave * 80; 
            let baseForward = 32 + wave * 12; 
            
            for (let n = 0; n < 10; n++) {
                let actualForward = baseForward + getSpread(3); 
                let actualSpread = getSpread(14);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:cannon_shell ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
                if (Math.random() < 0.3) {
                    scheduleStrike(delay, `/execute in minecraft:overworld run summon supplementaries:cannonball ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
                }
            }
            
            for (let m = 0; m < 8; m++) {
                let actualForward = baseForward + getSpread(3); 
                let actualSpread = getSpread(16);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:mortar_shell ${targetX} ${py + 48} ${targetZ} {Motion:[0.0, -2.5, 0.0]}`);
            }

            for (let b = 0; b < 2; b++) {
                let actualForward = baseForward + getSpread(3);
                let actualSpread = getSpread(10);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:rpg_rocket_tbg ${targetX} ${py + 48} ${targetZ} {Motion:[0.0, -3.5, 0.0]}`);
            }
        }
    }

    // --- 6. 空投反步兵雷区 (修改为 5 轮) ---
    else if (itemId === 'kubejs:call_minefield_ap') {
        player.tell("§2[指挥部] 运输机抵达，反步兵雷区投放中！");
        
        for (let wave = 0; wave < 5; wave++) {
            let delay = 40 + wave * 40; 
            let baseForward = 32 + wave * 15; // 调整步长：32, 47, 62, 77, 92
            
            for (let n = 0; n < 6; n++) {
                let actualForward = baseForward + getSpread(4);
                let actualSpread = getSpread(12);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:blu_43 ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.5, 0.0]}`);
            }
            
            for (let s = 0; s < 3; s++) {
                let actualForward = baseForward + getSpread(4);
                let actualSpread = getSpread(12);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:flare_decoy ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.5, 0.0]}`);
            }
        }
    }

    // --- 7. 空投反坦克雷区 (修改为 3 轮) ---
    else if (itemId === 'kubejs:call_minefield_at') {
        player.tell("§8[指挥部] 重型运输机抵近，反装甲雷场散布中！");
        
        for (let wave = 0; wave < 3; wave++) {
            let delay = 40 + wave * 50; 
            let baseForward = 32 + wave * 32; // 调整步长：32, 64, 96
            
            for (let n = 0; n < 2; n++) {
                let actualForward = baseForward + getSpread(5);
                let actualSpread = getSpread(15);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:tm_62 ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.8, 0.0]}`);
            }
            
            for (let p = 0; p < 2; p++) {
                let actualForward = baseForward + getSpread(5);
                let actualSpread = getSpread(15);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:ptkm_1r ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.8, 0.0]}`);
            }
            
            for (let s = 0; s < 4; s++) {
                let actualForward = baseForward + getSpread(5);
                let actualSpread = getSpread(15);
                let targetX = px + stepX * actualForward + spreadX * actualSpread;
                let targetZ = pz + stepZ * actualForward + spreadZ * actualSpread;
                scheduleStrike(delay, `/execute in minecraft:overworld run summon superbwarfare:flare_decoy ${targetX} ${py + 40} ${targetZ} {Motion:[0.0, -1.8, 0.0]}`);
            }
        }
    }

    // --- 8. 俯冲轰炸 ---
    else if (itemId === 'kubejs:call_dive_bombing') {
        player.tell("§6[指挥部] 重点坐标已锁定，攻击机俯冲开始！");
        
        let targetX = px + stepX * 64; 
        let targetZ = pz + stepZ * 64;
        
        server.runCommandSilent(`/execute in minecraft:overworld run summon superbwarfare:flare_decoy ${targetX} ${py + 20} ${targetZ} {Motion:[0.0, -0.2, 0.0]}`);
        
        scheduleStrike(100, `/execute in minecraft:overworld run summon superbwarfare:mk_82 ${targetX} ${py + 50} ${targetZ} {Motion:[0.0, -4.0, 0.0]}`);
    }
});

ServerEvents.recipes(event => {
    // 定义基础和中间产物
    const trans = 'create:transmitter';

    // 辅助函数：快速生成指定次数的机械手部署步骤
    let deploy = (item, count) => {
        let steps = [];
        for (let i = 0; i < count; i++) {
            steps.push(event.recipes.createDeploying(trans, [trans, item]));
        }
        return steps;
    };

    // 1. 战斗机快速空袭 (安装 6 次，重复 16 次，总计 96 发重机枪弹)
    event.recipes.create.sequenced_assembly(
        'kubejs:call_fighter_strike', 
        trans, 
        deploy('superbwarfare:heavy_ammo', 6)
    ).transitionalItem(trans).loops(16);

    // 2. 重型轰炸机洗地 (安装 5 次，由于没有指定重复次数，设定为默认的 1 次循环)
    event.recipes.create.sequenced_assembly(
        'kubejs:call_bomber_strike', 
        trans, 
        deploy('superbwarfare:medium_anti_ground_missile', 5)
    ).transitionalItem(trans).loops(1);

    // 3. 常规迫击炮阵地打击 (安装 3 次，重复 10 次，总计 30 发迫击炮弹)
    event.recipes.create.sequenced_assembly(
        'kubejs:call_mortar_battery', 
        trans, 
        deploy('superbwarfare:mortar_shell', 3)
    ).transitionalItem(trans).loops(10);
    // 4. 大口径重型迫击炮轰炸 (2发石弹, 2发发射药, 重复4次)
    event.recipes.create.sequenced_assembly('kubejs:call_heavy_mortar', trans, [
        event.recipes.createDeploying(trans, [trans, 'createbigcannons:drop_mortar_shell']),
        event.recipes.createDeploying(trans, [trans, 'createbigcannons:drop_mortar_shell']),
        event.recipes.createDeploying(trans, [trans, 'createbigcannons:powder_charge']),
        event.recipes.createDeploying(trans, [trans, 'createbigcannons:powder_charge'])
    ]).transitionalItem(trans).loops(4);

    // 5. 联合基地重炮徐进弹幕 (2次迫击炮, 1次TBG, 1次石弹, 1次大型对地导弹, 重复5次)
    event.recipes.create.sequenced_assembly('kubejs:call_joint_artillery', trans, [
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:mortar_shell']),
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:mortar_shell']),
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:rpg_rocket_tbg']),
        event.recipes.createDeploying(trans, [trans, 'createbigcannons:drop_mortar_shell']),
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:large_anti_ground_missile'])
    ]).transitionalItem(trans).loops(5);

    // 6. 空投反步兵雷区 (3次蝴蝶雷, 重复5次)
    event.recipes.create.sequenced_assembly('kubejs:call_minefield_ap', trans, [
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:blu_43_mine']),
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:blu_43_mine']),
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:blu_43_mine'])
    ]).transitionalItem(trans).loops(5);

    // 7. 空投反坦克雷区 (1次智能雷, 1次反坦克雷, 重复6次)
    event.recipes.create.sequenced_assembly('kubejs:call_minefield_at', trans, [
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:ptkm_1r']),
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:tm_62'])
    ]).transitionalItem(trans).loops(6);

    // 8. 俯冲轰炸 (1次中型航弹)
    event.recipes.create.sequenced_assembly('kubejs:call_dive_bombing', trans, [
        event.recipes.createDeploying(trans, [trans, 'superbwarfare:medium_aerial_bomb'])
    ]).transitionalItem(trans).loops(1);
});
