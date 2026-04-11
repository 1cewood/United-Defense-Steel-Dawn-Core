// priority: 1
// 文件名: server_scripts/endgame.js

// ==========================================
//           1. 终局之战 配置与战利品表
// ==========================================

const ENDGAME_REWARD_LIST = [
    ['mekanism:pellet_antimatter', 1, 2],
    ['mekanism:pellet_plutonium', 2, 4],
    ['mekanism:pellet_polonium', 2, 4],
    ['minecraft:nether_star', 1, 4],
    ['kubejs:call_dive_bombing', 1, 4],
    ['kubejs:call_joint_artillery', 1, 3],
    ['kubejs:call_bomber_strike', 2, 4],
    ['kubejs:call_mortar_battery', 2, 4],
    ['kubejs:call_minefield_at', 2, 4],
    ['spore:cdu', 1, 1],
    ['kubejs:creative_fluid_core', 1, 1]
];

const ENDGAME_SUPPLY_LIST = [
    ['superbwarfare:handgun_ammo_box', 16, 64],
    ['superbwarfare:rifle_ammo_box', 16, 64],
    ['superbwarfare:sniper_ammo_box', 16, 64],
    ['superbwarfare:shotgun_ammo_box', 16, 64],
    ['mekanism:upgrade_stone_generator', 32, 128],
    ['mekanism:basic_control_circuit', 32, 128],
    ['mekanism:advanced_control_circuit', 32, 128],
    ['mekanism:elite_control_circuit', 32, 128],
    ['mekanism:ultimate_control_circuit', 32, 128],
    ['superbwarfare:grenade_40mm', 32, 128],
    ['superbwarfare:heavy_ammo', 32, 128],
    ['superbwarfare:small_shell', 32, 128],
    ['superbwarfare:small_rocket', 32, 128],
    ['superbwarfare:mortar_shell', 32, 128],
    ['superbwarfare:cannon_core', 32, 128],
    ['superbwarfare:medium_rocket_ap', 32, 128],
    ['superbwarfare:medium_rocket_he', 32, 128],
    ['superbwarfare:medium_rocket_cm', 32, 128],
    ['superbwarfare:he_5_inches', 32, 128],
    ['superbwarfare:ap_5_inches', 32, 128],
    ['superbwarfare:cm_5_inches', 32, 128],
    ['superbwarfare:gs_5_inches', 32, 128],
    ['refinedstorage:64k_storage_part', 8, 32],
    ['refinedstorage:4096k_fluid_storage_part', 8, 32],
    ['ae2:cell_component_256k', 8, 32],
    ['appflux:core_256k', 8, 32],
    ['superbwarfare:light_armament_module', 8, 32],
    ['superbwarfare:medium_armament_module', 8, 32],
    ['superbwarfare:heavy_armament_module', 8, 32],
    ['superbwarfare:rare_material_pack', 8, 32],
    ['superbwarfare:epic_material_pack', 8, 32],
    ['superbwarfare:legendary_material_pack', 8, 32],
    ['superbwarfare:common_material_pack', 8, 32],
    ['mekanism:pellet_plutonium', 8, 32],
    ['mekanism:pellet_polonium', 8, 32],
    ['superbwarfare:high_energy_explosives', 256, 1024],
    ['alexscaves:polymer_plate', 256, 1024],
    ['create:brass_sheet', 256, 1024],
    ['immersiveengineering:plate_constantan', 256, 1024],
    ['immersiveengineering:plate_electrum', 256, 1024],
    ['immersiveengineering:plate_steel', 256, 1024],
    ['immersiveengineering:insulating_glass', 256, 1024],
    ['refinedstorage:pattern', 256, 1024],
    ['ae2:blank_pattern', 256, 1024],
    ['createbigcannons:nitropowder', 256, 1024],
    ['mekanism:dust_lithium', 256, 1024]
];

const ENDGAME_BOUNTY_LIST = [
    ['spore:hivetumor', 2, 2],
    ['spore:leviathan', 2, 4],
    ['spore:stahl', 2, 4],
    ['spore:kraken', 2, 4],
    ['spore:hohlfresser', 2, 4],
    ['spore:gazenbreacher', 2, 4],
    ['spore:sieger', 2, 4],
    ['spore:hindenburg', 4, 8],
    ['spore:howitzer', 4, 8],
    ['spore:brot', 6, 12],
    ['spore:ogre', 6, 12],
    ['spore:hevoker', 6, 12],
];

const ENDGAME_DESTRUCT_BLOCKS = [
    'spore:hive_spawn',
    'spore:outpost_watcher',
    'minecraft:respawn_anchor',
    'spore:organite',
    'spore:overgrown_spawner'
];

const ENDGAME_ENEMIES_LIST = [
    // ==========================================
    // 顶级威胁 (单体出现，极低权重)
    // ==========================================
    ['spore:hivetumor', 1, 1],
    ['spore:stahl', 1, 1],
    ['spore:kraken', 1, 1],
    ['spore:hohlfresser', 1, 1],

    // ==========================================
    // 近战首领 (新增：最高2体的组合，以及sieger的罕见4体集群)
    // ==========================================
    ['spore:leviathan', 1, 2], ['spore:leviathan', 2, 1],
    ['spore:gazenbreacher', 1, 2], ['spore:gazenbreacher', 2, 1],
    ['spore:sieger', 1, 3], ['spore:sieger', 2, 2], ['spore:sieger', 4, 1],

    // ==========================================
    // 远程首领 (增加单体落单情况)
    // ==========================================
    ['spore:hindenburg', 1, 2],
    ['spore:hindenburg', 2, 1],
    ['spore:howitzer', 1, 2],
    ['spore:howitzer', 2, 1],

    // ==========================================
    // 重型精英 (增加单体和双/三体巡逻队，降低集群概率)
    // ==========================================
    ['spore:brot', 1, 4], ['spore:brot', 3, 2],
    ['spore:ogre', 1, 4], ['spore:ogre', 3, 2],
    ['spore:hevoker', 1, 4], ['spore:hevoker', 3, 2],
    ['spore:vanguard', 1, 4], ['spore:vanguard', 3, 2], 

    // ==========================================
    // 常规精英 (细化编队：落单、双子、标准小队)
    // ==========================================
    ['spore:wendigo', 1, 5], ['spore:wendigo', 2, 3], ['spore:wendigo', 4, 1],
    ['spore:inquisitor', 1, 5], ['spore:inquisitor', 2, 3], ['spore:inquisitor', 4, 1],
    ['spore:hvindicator', 1, 5], ['spore:hvindicator', 2, 3], ['spore:hvindicator', 4, 1],
    ['spore:grober', 1, 5], ['spore:grober', 2, 3], ['spore:grober', 4, 1],
    ['spore:specter', 1, 5], ['spore:specter', 2, 3], ['spore:specter', 4, 1],
    ['spore:reaper', 1, 5], ['spore:reaper', 2, 3], ['spore:reaper', 4, 1],

    // ==========================================
    // 基础远程/特种/飞行单位 (增加极高权重的三两成群小队，以及偶尔的大群)
    // ==========================================
    ['spore:gargoyle', 3, 8], ['spore:gargoyle', 5, 5], ['spore:gargoyle', 8, 2],
    ['spore:protector', 3, 8], ['spore:protector', 5, 5], ['spore:protector', 8, 2],
    ['spore:bloater', 2, 8], ['spore:bloater', 4, 5], ['spore:bloater', 8, 2],
    ['spore:thorn', 3, 8], ['spore:thorn', 5, 5], ['spore:thorn', 8, 2],
    ['spore:griefer', 3, 8], ['spore:griefer', 5, 5], ['spore:griefer', 8, 2],
    ['spore:chemist', 2, 8], ['spore:chemist', 4, 5], ['spore:chemist', 8, 2],
    ['spore:lacerator', 3, 8], ['spore:lacerator', 5, 5], ['spore:lacerator', 8, 2],
    
    // 空军炮灰集群
    ['spore:busser', 3, 8], ['spore:busser', 5, 5], ['spore:busser', 8, 2], ['spore:busser', 16, 1],
    
    // 地面远程集群
    ['spore:spitter', 3, 8], ['spore:spitter', 5, 5], ['spore:spitter', 8, 2], ['spore:spitter', 12, 1],
    
    // 远程炮灰集群
    ['spore:inf_pillager', 4, 8], ['spore:inf_pillager', 8, 5], ['spore:inf_pillager', 16, 1],

    // ==========================================
    // 基础近战炮灰 (增加超高权重的2~4体小队，偶尔出现大群)
    // ==========================================
    ['spore:braiomil', 2, 8], ['spore:braiomil', 4, 5], ['spore:braiomil', 8, 2],
    ['spore:leaper', 2, 8], ['spore:leaper', 4, 5], ['spore:leaper', 8, 2],
    ['spore:howler', 2, 8], ['spore:howler', 4, 5], ['spore:howler', 8, 2],
    ['spore:brute', 2, 8], ['spore:brute', 4, 5], ['spore:brute', 8, 2],
    ['spore:volatile', 2, 8], ['spore:volatile', 4, 5], ['spore:volatile', 8, 2],
    ['spore:mephitic', 2, 8], ['spore:mephitic', 4, 5], ['spore:mephitic', 8, 2],
    ['spore:inebriater', 2, 8], ['spore:inebriater', 4, 5], ['spore:inebriater', 8, 2],
    ['spore:scavenger', 2, 8], ['spore:scavenger', 4, 5], ['spore:scavenger', 8, 2],

    // 近战炮灰集群
    ['spore:stalker', 4, 8], ['spore:stalker', 8, 5], ['spore:stalker', 16, 1],

    // ==========================================
    // 其他单位
    // ==========================================
    ['spore:conductor', 1, 5], ['spore:conductor', 3, 3], ['spore:conductor', 6, 1],
    ['spore:biobloob', 1, 5], ['spore:biobloob', 3, 3], ['spore:biobloob', 6, 1]
];

const PHASE_DURATION_TICKS = 18000; 
const MAX_FAILS = 3;

// ==========================================
//           2. 辅助函数
// ==========================================

function getSurfaceY(level, x, z) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    let maxY = level.getMaxBuildHeight();
    let minY = level.getMinBuildHeight();
    for (let y = maxY; y > minY; y--) {
        let block = level.getBlock(x, y, z);
        if (block.id !== 'minecraft:air' && block.id !== 'minecraft:void_air' && block.id !== 'minecraft:cave_air') {
            return y + 1;
        }
    }
    return 64; 
}

function playEndgameSound(server, sound, pitch) {
    server.runCommandSilent(`execute as @a run playsound ${sound} master @s ~ ~ ~ 1.0 ${pitch}`);
}

function getRandomHollowSquarePos(centerX, centerZ, minRad, maxRad) {
    let range = maxRad - minRad;
    let isHorizontal = Math.random() < 0.5;
    let sign1 = Math.random() < 0.5 ? 1 : -1;
    let sign2 = Math.random() < 0.5 ? 1 : -1;
    
    let x, z;
    if (isHorizontal) {
        x = centerX + sign1 * (minRad + Math.random() * range);
        z = centerZ + sign2 * (Math.random() * maxRad);
    } else {
        z = centerZ + sign1 * (minRad + Math.random() * range);
        x = centerX + sign2 * (Math.random() * maxRad);
    }
    return { x: Math.floor(x), z: Math.floor(z) };
}

// ==========================================
//           3. 核心机制与任务发布
// ==========================================

function startNextPhase(server) {
    let data = server.persistentData.endgame;
    let level = server.getLevel('minecraft:overworld');

    data.phase++;
    data.phaseTimer = 0;
    data.task = { active: false };

    // ==========================================
    // 三倍数波次触发特殊事件
    // ==========================================
    if (data.phase > 0 && data.phase % 3 === 0) {
        let eventType = Math.floor(Math.random() * 3);
        
        if (eventType === 0) {
            server.tell(Text.darkPurple("【心智侵扰】就连你脚下的土地也背叛了你……").bold());
            playEndgameSound(server, 'minecraft:entity.warden.emerge', 1.0);
            for (let i = 0; i < 3; i++) {
                let pos = getRandomHollowSquarePos(data.centerX, data.centerZ, 64, 80);
                let mob = level.createEntity('spore:hohlfresser');
                if (mob) {
                    mob.setPosition(pos.x + 0.5, -48, pos.z + 0.5); 
                    mob.potionEffects.add('minecraft:glowing', 999999, 0, false, false); 
                    mob.potionEffects.add('minecraft:resistance', 999999, 1, false, false); 
                    mob.spawn();
                }
            }
        } else if (eventType === 1) {
            server.tell(Text.darkPurple("【心智侵扰】现在天空从属于我……").bold());
            playEndgameSound(server, 'minecraft:entity.ender_dragon.flap', 0.5);
            for (let i = 0; i < 4; i++) {
                let pos = getRandomHollowSquarePos(data.centerX, data.centerZ, 48, 80);
                let mob = level.createEntity('spore:hindenburg');
                if (mob) {
                    let ry = 128 + Math.random() * 32; 
                    mob.setPosition(pos.x + 0.5, ry, pos.z + 0.5);
                    mob.potionEffects.add('minecraft:glowing', 999999, 0, false, false); 
                    mob.spawn();
                }
            }
        } else if (eventType === 2) {
            server.tell(Text.darkPurple("【心智侵扰】你的炮弹总有尽时，而我的菌群无穷无尽……").bold());
            playEndgameSound(server, 'minecraft:entity.phantom.swoop', 1.0);
            data.specialAirdropActive = true;
            data.specialAirdropCount = 64; 
        }
    }

    // ==========================================
    // 补充战损心智
    // ==========================================
    if (data.phase > 1) {
        let aliveMinds = [];
        if (data.mindsUUIDs) {
            data.mindsUUIDs.forEach(id => {
                let e = level.getEntity(id.toString());
                if (e && e.isAlive()) aliveMinds.push(id.toString());
            });
        }
        data.mindsUUIDs = aliveMinds;

        if (data.mindsUUIDs.length < 4) {
            server.tell(Text.darkPurple(`【真菌共鸣】 敌军察觉到防御薄弱，2 个新的联合心智降临到了前线！`).bold());
            for (let i = 0; i < 2; i++) {
                let spawnPos = getRandomHollowSquarePos(data.centerX, data.centerZ, 96, 128);
                let my = getSurfaceY(level, spawnPos.x, spawnPos.z);
                let mind = level.createEntity('spore:proto');
                if (mind) {
                    mind.setPosition(spawnPos.x + 0.5, my + 1, spawnPos.z + 0.5);
                    mind.setCustomName(Text.darkPurple("【联合心智】"));
                    mind.setCustomNameVisible(true);
                    mind.potionEffects.add('minecraft:resistance', 999999, 2, false, true); 
                    mind.spawn();
                    data.mindsUUIDs.push(mind.uuid.toString());
                    level.spawnParticles('minecraft:explosion', false, spawnPos.x, my + 1, spawnPos.z, 0, 0, 0, 15, 1);
                }
            }
        }
    }

    // 阶段开启统一播报
    server.tell(Text.darkRed(`【警告】 终局之战 - 阶段 ${data.phase} 开启！前线的防守压力急剧上升！`).bold());
    playEndgameSound(server, 'minecraft:entity.ender_dragon.growl', 1.0);

    let taskType = Math.floor(Math.random() * 3); 
    data.task.active = true;
    data.task.type = taskType;
    data.task.completed = false;

    if (taskType === 0) {
        let pickCount = Math.floor(Math.random() * 4) + 3; 
        let reqSubmit = Math.floor(Math.random() * 3) + 2; 
        reqSubmit = Math.min(reqSubmit, pickCount);

        let pool = ENDGAME_SUPPLY_LIST.slice(); 
        let reqs = [];
        let msg = Text.gold(`【终局之战 - 阶段 ${data.phase}任务】前线急需物资支援！已空投物资车。提供以下清单上的任意 ${reqSubmit} 种物资即可完成本阶段：\n`);

        for (let i = 0; i < pickCount; i++) {
            if (pool.length === 0) break;
            let idx = Math.floor(Math.random() * pool.length);
            let entry = pool.splice(idx, 1)[0];
            let count = Math.floor(Math.random() * (entry[2] - entry[1] + 1)) + entry[1];
            reqs.push({ id: entry[0], target: count, current: 0 });

            let itemName = Item.of(entry[0]).getName();
            msg.append(Text.gold(" - ")).append(itemName).append(Text.gold(` : ${count} 个\n`));
        }

        data.task.requirements = reqs;
        data.task.requiredCompletions = reqSubmit;

        let ty = getSurfaceY(level, data.centerX + 5, data.centerZ + 5);
        let truck = level.createEntity('superbwarfare:truck');
        truck.setPosition(data.centerX + 5, ty, data.centerZ + 5);
        truck.setCustomName(Text.gold("【终局】战时物资收集车"));
        truck.setCustomNameVisible(true);
        truck.spawn();
        data.task.truckUUID = truck.uuid.toString();

        server.tell(msg);
    
    } else if (taskType === 1) {
        let pickCount = Math.floor(Math.random() * 3) + 1; 
        let pool = ENDGAME_BOUNTY_LIST.slice(); 
        let targets = {};
        let msg = Text.red(`【终局之战 - 阶段 ${data.phase}任务】肃清高危目标！在15分钟内击杀以下敌人：\n`);

        for (let i = 0; i < pickCount; i++) {
            if (pool.length === 0) break;
            let idx = Math.floor(Math.random() * pool.length);
            let entry = pool.splice(idx, 1)[0];
            let count = Math.floor(Math.random() * (entry[2] - entry[1] + 1)) + entry[1];
            targets[entry[0]] = { target: count, current: 0 };
            
            // 转化为本地化文本键值
            let transKey = "entity." + entry[0].replace(":", ".");
            msg.append(Text.red(" - ")).append(Text.translate(transKey)).append(Text.red(` : 0/${count}\n`));
        }

        data.task.targets = targets;
        server.tell(msg);

    } else if (taskType === 2) {
        let locations = [];
        data.task.targetDestruct = 6;
        data.task.currentDestruct = 0;
        
        let blockId = ENDGAME_DESTRUCT_BLOCKS[Math.floor(Math.random() * ENDGAME_DESTRUCT_BLOCKS.length)];

        for (let i = 0; i < 12; i++) {
            let angle = (i / 12) * Math.PI * 2;
            let dist = 60 + Math.random() * 20; 
            let bx = Math.floor(data.centerX + Math.cos(angle) * dist);
            let bz = Math.floor(data.centerZ + Math.sin(angle) * dist);
            let by = getSurfaceY(level, bx, bz);

            let block = level.getBlock(bx, by, bz);
            block.set(blockId);

            locations.push({ x: bx, y: by, z: bz });
            level.spawnParticles('minecraft:flame', false, bx + 0.5, by + 1, bz + 0.5, 0, 0.5, 0, 50, 0.1);
        }

        data.task.destructLocations = locations;
        let blockName = Item.of(blockId).getName();
        server.tell(Text.aqua(`【终局之战 - 阶段 ${data.phase}任务】战术破袭！指挥部侦测到外围生成了 12 个作为坐标节点的 `)
            .append(blockName)
            .append(Text.aqua(`。请在 15 分钟内前往摧毁至少 6 个！`)));
    }
}

function completeTask(server) {
    let data = server.persistentData.endgame;
    data.task.completed = true;
    server.tell(Text.green(`【阶段胜利】 出色完成阶段 ${data.phase} 的任务！已发放战利品。`).bold());
    playEndgameSound(server, 'minecraft:ui.toast.challenge_complete', 1.0);

    let level = server.getLevel('minecraft:overworld');
    let a1 = level.getEntity(data.a1UUID);
    let x = data.centerX, y = data.centerY, z = data.centerZ;
    if (a1) { x = a1.x; y = a1.y; z = a1.z; }

    let token = level.createEntity('minecraft:item');
    token.item = Item.of('kubejs:endgame_token', 1);
    token.setPosition(x, y + 1, z); token.spawn();

    let lootEntry = ENDGAME_REWARD_LIST[Math.floor(Math.random() * ENDGAME_REWARD_LIST.length)];
    let count = Math.floor(Math.random() * (lootEntry[2] - lootEntry[1] + 1)) + lootEntry[1];
    let reward = level.createEntity('minecraft:item');
    reward.item = Item.of(lootEntry[0], count);
    reward.setPosition(x, y + 1, z); reward.spawn();

    if (data.task.type === 0 && data.task.truckUUID) {
        let truck = level.getEntity(data.task.truckUUID);
        if (truck && truck.isAlive()) truck.discard();
    }

    let players = server.players.filter(p => p.level.dimension === 'minecraft:overworld');
    let wipeSporeCount = 0;
    let wipeItemCount = 0;
    
    let tokenUuidStr = token.uuid.toString();
    let rewardUuidStr = reward.uuid.toString();

    level.getEntities().forEach(e => {
        let typeStr = e.type.toString(); 
        if (typeStr === 'minecraft:item' || typeStr.startsWith('spore:')) {
            let eUuidStr = e.uuid.toString();
            if (eUuidStr === tokenUuidStr || eUuidStr === rewardUuidStr) return;

            for (let i = 0; i < players.length; i++) {
                let p = players[i];
                let dx = e.x - p.x;
                let dy = e.y - p.y;
                let dz = e.z - p.z;
                
                if ((dx * dx + dy * dy + dz * dz) <= 1024) {
                    level.spawnParticles('minecraft:cloud', false, e.x, e.y + 0.5, e.z, 0, 0.1, 0, 10, 0.1);
                    if (typeStr === 'minecraft:item') {
                        wipeItemCount++;
                        e.discard();
                    } else {
                        wipeSporeCount++;
                        if (typeStr === 'spore:proto') e.kill(); // 正常击杀心智
                        else e.discard();
                    }
                    break; 
                }
            }
        }
    });

    server.tell(Text.aqua(`【战术净空】 联合心智暂时受挫！已清理玩家周边防线（32格）内的 ${wipeSporeCount} 个孢子生物与 ${wipeItemCount} 个掉落物。`));
    server.tell(Text.gold(`【战场休整】 敌军攻势已被延缓！你们有 2 分钟的休整时间，请抓紧打扫战场和补充状态！`).bold());
    playEndgameSound(server, 'minecraft:block.beacon.activate', 1.0);

    data.intermission = true;
    data.intermissionTimer = 2400; 
}

function failEndgame(server, reason) {
    let data = server.persistentData.endgame;
    server.tell(Text.darkRed(`【终局之战 结束】 防线状态已变更。结束原因：${reason}`).bold());
    playEndgameSound(server, 'minecraft:entity.wither.death', 0.5);
    
    let level = server.getLevel('minecraft:overworld');

    // 核心修复：提前关闭 active，防止接下来的 kill 触发计分和事件
    server.persistentData.endgame.active = false;

    // 1. 精确清理：强制正常击杀所有记录在案的联合心智 (触发注销常加载)
    if (data.mindsUUIDs) {
        data.mindsUUIDs.forEach(uuidStr => {
            let mind = level.getEntity(uuidStr);
            if (mind) {
                level.spawnParticles('minecraft:large_smoke', false, mind.x, mind.y + 0.5, mind.z, 0, 0.1, 0, 20, 0.1);
                mind.kill();
            }
        });
    }

    // 2. 清理指挥中枢 (A1) 和物资车
    let a1 = level.getEntity(data.a1UUID);
    if (a1 && a1.isAlive()) a1.discard();
    if (data.task && data.task.truckUUID) {
        let truck = level.getEntity(data.task.truckUUID);
        if (truck) truck.discard();
    }

    // 3. 范围清理：扩大半径至 160 格，并加入掉落物抹除防止 kill() 爆装备
    let wipeSporeCount = 0;
    let wipeItemCount = 0;
    level.getEntities().forEach(e => {
        let typeStr = e.type.toString(); 
        if (typeStr.startsWith('spore:') || typeStr === 'minecraft:item') {
            let dx = Math.abs(e.x - data.centerX);
            let dz = Math.abs(e.z - data.centerZ);
            
            if (dx <= 160 && dz <= 160) {
                if (typeStr === 'minecraft:item') {
                    e.discard(); // 直接清理掉落物
                    wipeItemCount++;
                } else {
                    level.spawnParticles('minecraft:smoke', false, e.x, e.y + 0.5, e.z, 0, 0.1, 0, 5, 0.1);
                    if (typeStr === 'spore:proto') e.kill(); // 必须用 kill() 才能注销常加载
                    else e.discard();
                    wipeSporeCount++;
                }
            }
        }
    });
    
    server.tell(Text.darkGray(`【协议执行】 终极清理完成，移除 ${wipeSporeCount} 个残余寄生体与 ${wipeItemCount} 个掉落物。`));

    // 重置状态
    server.persistentData.globalDailyJobPaused = false; 
    server.persistentData.globalRaidCooldown = server.tickCount + 72000; 
}

// ==========================================
//           4. 事件触发与主循环
// ==========================================

ItemEvents.rightClicked('kubejs:endgame_activator', event => {
    let server = event.server;
    let player = event.player;
    let level = event.level;
    
    if (server.persistentData.endgame && server.persistentData.endgame.active) {
        player.tell(Text.red("终局之战已经启动，无法重复激活！"));
        return;
    }
    if (level.dimension !== 'minecraft:overworld') {
        player.tell(Text.red("此信标只能在主世界使用。"));
        return;
    }

    event.item.count--;
    let x = Math.floor(player.x); let y = Math.floor(player.y); let z = Math.floor(player.z);

    let a1 = level.createEntity('minecraft:villager');
    a1.setPosition(x + 0.5, y + 1, z + 0.5);
    a1.setCustomName(Text.gold("【指挥中枢】")); a1.setCustomNameVisible(true);
    a1.potionEffects.add('minecraft:slowness', 999999, 255, false, false);
    a1.potionEffects.add('minecraft:glowing', 999999, 0, false, false);
    a1.potionEffects.add('minecraft:resistance', 3000, 5, false, false);
    a1.spawn();

    let mindsUUIDs = [];
    for (let i = 0; i < 4; i++) {
        let pos = getRandomHollowSquarePos(x, z, 96, 128);
        let mx = pos.x; let mz = pos.z;
        let my = getSurfaceY(level, mx, mz);
        let mind = level.createEntity('spore:proto');
        if (mind) {
            mind.setPosition(mx + 0.5, my + 1, mz + 0.5);
            mind.setCustomName(Text.darkPurple("【联合心智】")); mind.setCustomNameVisible(true);
            mind.potionEffects.add('minecraft:resistance', 999999, 2, false, true);
            mind.spawn();
            mindsUUIDs.push(mind.uuid.toString());
        }
    }

    server.persistentData.endgame = {
        active: true, phase: 0, phaseTimer: 0, fails: 0,
        intermission: true, intermissionTimer: 2400, // 开局直接进入 2 分钟备战
        centerX: x, centerY: y, centerZ: z,
        a1UUID: a1.uuid.toString(),
        mindsUUIDs: mindsUUIDs,
        task: { active: false },
        specialAirdropActive: false, 
        specialAirdropCount: 0       
    };
    server.persistentData.globalDailyJobPaused = true; 
    server.persistentData.globalRaidCooldown = server.tickCount + 9999999; 

    server.tell(Text.darkRed("【系统警告】 “终局之战” 已启动！信标已锁定你的定居点。").bold());
    server.tell(Text.gold("【战前预警】 敌军正在集结，联合心智已在外围降临！你有 2 分钟的时间构筑防线！指挥中枢已获得 2分30秒 护航装甲！").bold());
    playEndgameSound(server, 'minecraft:entity.wither.spawn', 0.5);
});

ServerEvents.tick(event => {
    let server = event.server;
    let data = server.persistentData.endgame;
    
    if (!data || !data.active) return;
    
    let level = server.getLevel('minecraft:overworld');
    if (!level) return;

    if (data.specialAirdropActive && server.tickCount % 20 === 0) {
        let spawnCount = Math.min(Math.floor(Math.random() * 5) + 4, data.specialAirdropCount); 
        for (let i = 0; i < spawnCount; i++) {
            let rx = data.centerX + (Math.random() * 96 - 48);
            let rz = data.centerZ + (Math.random() * 96 - 48);
            let ry = 130 + Math.random() * 30;
            let mobId = Math.random() < 0.5 ? 'spore:griefer' : 'spore:bloater';
            let mob = level.createEntity(mobId);
            if (mob) {
                mob.setPosition(rx, ry, rz);
                mob.potionEffects.add('minecraft:slow_falling', 999999, 0, false, false);
                mob.spawn();
            }
        }
        data.specialAirdropCount -= spawnCount;
        if (data.specialAirdropCount <= 0) {
            data.specialAirdropActive = false; 
        }
    }

    if (data.intermission) {
        data.intermissionTimer--;
        
        if (data.intermissionTimer === 60 * 20) {
            server.tell(Text.yellow("【战场播报】 休整/备战时间剩余 1 分钟。"));
        } else if (data.intermissionTimer === 30 * 20) {
            server.tell(Text.yellow("【战场播报】 休整/备战时间剩余 30 秒，请准备迎接冲击！"));
        } else if (data.intermissionTimer === 10 * 20) {
            server.tell(Text.red("【警告】 敌军即将发动进攻，10秒后进入下一阶段！").bold());
            playEndgameSound(server, 'minecraft:block.note_block.bass', 0.5);
        }

        if (server.tickCount % 40 === 0) {
            let a1 = level.getEntity(data.a1UUID);
            if (!a1 || !a1.isAlive()) {
                failEndgame(server, "指挥中枢 (A1) 在休整期间被意外摧毁！");
                return;
            }
        }

        if (data.intermissionTimer <= 0) {
            data.intermission = false;
            startNextPhase(server);
        }
        return; 
    }

    data.phaseTimer++;

    if (server.tickCount % 40 === 0) {
        let a1 = level.getEntity(data.a1UUID);
        if (!a1 || !a1.isAlive()) {
            failEndgame(server, "指挥中枢 (A1) 被摧毁！");
            return;
        }
    }

    let targetPhaseDuration = PHASE_DURATION_TICKS;

    if (server.tickCount % 200 === 0) {
        server.runCommandSilent('spore:evolve');

        let spawnWave = (centerX, centerZ, isOuter) => {
            let totalWeight = 0;
            for (let i = 0; i < ENDGAME_ENEMIES_LIST.length; i++) {
                totalWeight += ENDGAME_ENEMIES_LIST[i][2];
            }

            let randomNum = Math.floor(Math.random() * totalWeight);
            let currentWeight = 0;
            let entry = ENDGAME_ENEMIES_LIST[0]; 

            for (let i = 0; i < ENDGAME_ENEMIES_LIST.length; i++) {
                currentWeight += ENDGAME_ENEMIES_LIST[i][2];
                if (randomNum < currentWeight) {
                    entry = ENDGAME_ENEMIES_LIST[i];
                    break;
                }
            }

            let count = entry[1]; 
            
            for (let i = 0; i < count; i++) {
                let spawnPos = {};
                if (isOuter) {
                    spawnPos = getRandomHollowSquarePos(centerX, centerZ, 80, 96);
                } else {
                    spawnPos.x = centerX + (Math.random() * 20 - 10);
                    spawnPos.z = centerZ + (Math.random() * 20 - 10);
                }
                
                let spawnY = getSurfaceY(level, spawnPos.x, spawnPos.z);
                let mob = level.createEntity(entry[0]);
                if (mob) {
                    mob.setPosition(spawnPos.x, spawnY, spawnPos.z);
                    mob.spawn();
                }
            }
        };

        for (let w = 0; w < 2; w++) {
            spawnWave(data.centerX, data.centerZ, true);
        }

        if (data.mindsUUIDs) {
            data.mindsUUIDs.forEach(mindUUID => {
                let mind = level.getEntity(mindUUID.toString());
                if (mind && mind.isAlive()) {
                    for (let m = 0; m < 2; m++) {
                        spawnWave(mind.x, mind.z, false);
                    }
                }
            });
        }
    }

    if (server.tickCount % 20 === 0 && data.task.active && data.task.type === 0 && !data.task.completed) {
        let truck = level.getEntity(data.task.truckUUID);
        if (truck && truck.isAlive() && truck.nbt) {
            let nbt = truck.nbt;
            let invList = null;
            if (nbt.contains("Items")) invList = nbt.get("Items");
            else if (nbt.contains("Inventory")) invList = nbt.get("Inventory");
            
            if (invList) {
                let satisfied = 0;
                data.task.requirements.forEach(req => {
                    let currentFound = 0;
                    invList.forEach(tag => { if (tag.getString("id") === req.id) currentFound += tag.getInt("Count"); });
                    req.current = currentFound;
                    if (currentFound >= req.target) satisfied++;
                });
                if (satisfied >= data.task.requiredCompletions) completeTask(server);
            }
        } else if (!truck || !truck.isAlive()) {
            server.tell(Text.darkRed("【警告】 物资车被摧毁，防线补给链断裂！"));
            data.phaseTimer = targetPhaseDuration; 
        }
    }

    if (data.phaseTimer >= targetPhaseDuration) {
        if (data.task.active && !data.task.completed && data.phase > 0) {
            data.fails++;
            server.tell(Text.red(`【任务失败】 未能在规定时间内完成阶段 ${data.phase} 任务。累计失败次数：${data.fails}/${MAX_FAILS}`));
            
            let aliveMinds = [];
            if (data.mindsUUIDs) {
                data.mindsUUIDs.forEach(id => {
                    let e = level.getEntity(id.toString());
                    if (e && e.isAlive()) aliveMinds.push(id.toString());
                });
            }
            data.mindsUUIDs = aliveMinds;

            let currentMindsCount = data.mindsUUIDs.length;
            if (currentMindsCount < 8) {
                let spawnCount = Math.min(4, 8 - currentMindsCount);
                server.tell(Text.darkPurple(`【真菌共鸣】 惩罚降临... ${spawnCount} 个额外的联合心智被召唤到了前线！`).bold());

                let tempMinds = [];
                data.mindsUUIDs.forEach(id => tempMinds.push(id.toString()));

                for (let i = 0; i < spawnCount; i++) {
                    let spawnPos = getRandomHollowSquarePos(data.centerX, data.centerZ, 96, 128);
                    let my = getSurfaceY(level, spawnPos.x, spawnPos.z);
                    let mind = level.createEntity('spore:proto');
                    if (mind) {
                        mind.setPosition(spawnPos.x + 0.5, my + 1, spawnPos.z + 0.5);
                        mind.setCustomName(Text.darkPurple("【联合心智】"));
                        mind.setCustomNameVisible(true);
                        mind.potionEffects.add('minecraft:resistance', 999999, 2, false, true); 
                        mind.spawn();
                        tempMinds.push(mind.uuid.toString());
                        level.spawnParticles('minecraft:explosion', false, spawnPos.x, my + 1, spawnPos.z, 0, 0, 0, 15, 1);
                    }
                }
                data.mindsUUIDs = tempMinds;
            }
        }

        if (data.fails >= MAX_FAILS) failEndgame(server, "任务累计失败 3 次。");
        else startNextPhase(server);
    }
});

EntityEvents.death(event => {
    let server = event.server;
    if (!server || !server.persistentData.endgame || !server.persistentData.endgame.active) return;
    
    let data = server.persistentData.endgame;
    
    if (data.task.active && data.task.type === 1 && !data.task.completed) {
        let killedId = event.entity.type.toString(); 
        if (event.source && event.source.player && data.task.targets[killedId]) {
            let tInfo = data.task.targets[killedId];
            if (tInfo.current < tInfo.target) {
                tInfo.current++;
                
                // 本地化击杀广播
                let transKey = "entity." + killedId.replace(":", ".");
                event.source.player.statusMessage = Text.yellow(`终局击杀进度: `).append(Text.translate(transKey)).append(Text.yellow(` (${tInfo.current}/${tInfo.target})`));
                
                let allDone = true;
                for (let key in data.task.targets) {
                    if (data.task.targets[key].current < data.task.targets[key].target) { allDone = false; break; }
                }
                if (allDone) completeTask(server);
            }
        }
    }

    if (data.mindsUUIDs) {
        let killedMind = false;
        let newMinds = [];
        data.mindsUUIDs.forEach(id => {
            if (id.toString() === event.entity.uuid.toString()) {
                killedMind = true;
            } else {
                newMinds.push(id.toString());
            }
        });
        
        if (killedMind) {
            data.mindsUUIDs = newMinds;
            server.tell(Text.darkPurple("【捷报】 一个联合心智被成功击毁！高价值物资箱已掉落！"));
            
            let level = server.getLevel('minecraft:overworld');
            let dropItem;
            if (Math.random() < 0.5) {
                dropItem = Item.of('superbwarfare:lucky_container', '{BlockEntityTag:{Icon:"superbwarfare:textures/gui/vehicle/type/defense.png",Location:"superbwarfare:controllable_turrets",id:"superbwarfare:lucky_container"}}');
            } else {
                dropItem = Item.of('superbwarfare:lucky_container', '{BlockEntityTag:{Icon:"superbwarfare:textures/gui/vehicle/type/civilian.png",Location:"superbwarfare:mobile_vehicles",id:"superbwarfare:lucky_container"}}');
            }
            
            let rewardEntity = level.createEntity('minecraft:item');
            if (rewardEntity) {
                rewardEntity.item = dropItem;
                rewardEntity.setPosition(event.entity.x, event.entity.y + 0.5, event.entity.z);
                rewardEntity.spawn();
            }
        }
    }
});

BlockEvents.broken(event => {
    let server = event.server;
    if (!server || !server.persistentData.endgame || !server.persistentData.endgame.active) return;
    
    let data = server.persistentData.endgame;
    
    if (data.task.active && data.task.type === 2 && !data.task.completed && data.task.destructLocations) {
        let bx = event.block.x;
        let by = event.block.y;
        let bz = event.block.z;
        
        let targetLocs = [];
        let hit = false;
        
        data.task.destructLocations.forEach(loc => {
            if (!hit && loc.x === bx && loc.y === by && loc.z === bz) {
                hit = true; 
            } else {
                targetLocs.push(loc);
            }
        });

        if (hit) {
            data.task.destructLocations = targetLocs;
            data.task.currentDestruct++;
            
            event.player.statusMessage = Text.green(`成功摧毁目标节点！(${data.task.currentDestruct}/${data.task.targetDestruct})`);
            
            if (data.task.currentDestruct >= data.task.targetDestruct) {
                completeTask(server);
            }
        }
    }
});

// ==========================================
//  5. 终局之战专属：全局环境与生成压制
// ==========================================
EntityEvents.spawned(event => {
    let server = event.server;
    if (!server || !server.persistentData.endgame || !server.persistentData.endgame.active) return;
    
    let entity = event.entity;
    if (!entity || !entity.isLiving() || entity.isPlayer()) return;
    
    let type = entity.type.toString();
    
    if (type.startsWith('spore:')) return;
    if (type.startsWith('superbwarfare:')) return;
    if (entity.hasCustomName()) return;
    
    event.cancel();
});