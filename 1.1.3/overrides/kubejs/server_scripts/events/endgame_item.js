// priority: 5
// 文件名: server_scripts/udsd_devices.js

ServerEvents.loaded(event => {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    let data = event.server.persistentData;
    if (!data.denialDevices) data.denialDevices = [];
    if (!data.barrierBlocks) data.barrierBlocks = [];
});

// ==========================================
// 1. 方块放置与破坏：安全写入 NBT
// ==========================================
BlockEvents.placed(event => {
    let block = event.block;
    let data = event.server.persistentData;
    let dimStr = String(event.level.dimension);

    if (block.id === 'kubejs:area_denial_device') {
        // 【核心修复】使用右移 4 位进行纯整数的区块计算，杜绝小数
        let cx = block.x >> 4;
        let cz = block.z >> 4;
        let cKey = dimStr + "_" + cx + "_" + cz;

        // 安全的数组更新：深拷贝现有列表，确保 KubeJS 侦测到 NBT 变动
        let newList = [];
        if (data.denialDevices) {
            data.denialDevices.forEach(d => newList.push(d));
        }
        newList.push({
            dim: dimStr, 
            x: block.x, y: block.y, z: block.z,
            chunkKey: cKey,
            lastFireworkTick: 0 
        });
        data.denialDevices = newList;
        
        event.player.statusMessage = Text.green(`[系统] 区域拒止网络已上线 (保护区块: ${cx}, ${cz})。`);
    }

    if (block.id === 'kubejs:non_combatant_barrier') {
        let newList = [];
        if (data.barrierBlocks) {
            data.barrierBlocks.forEach(b => newList.push(b));
        }
        newList.push({ dim: dimStr, x: block.x, y: block.y, z: block.z });
        data.barrierBlocks = newList;
        event.player.statusMessage = Text.aqua(`[系统] 屏障发生器已启动。`);
    }
});

BlockEvents.broken(event => {
    let block = event.block;
    let data = event.server.persistentData;
    let dimStr = String(event.level.dimension);

    if (block.id === 'kubejs:area_denial_device') {
        let newList = [];
        let removed = false;
        if (data.denialDevices) {
            data.denialDevices.forEach(d => {
                if (d.x === block.x && d.y === block.y && d.z === block.z && String(d.dim) === dimStr) {
                    removed = true;
                } else {
                    newList.push(d);
                }
            });
        }
        data.denialDevices = newList;
        if (removed) event.player.statusMessage = Text.red(`[警告] 一台区域拒止装置已离线！`);
    }

    if (block.id === 'kubejs:non_combatant_barrier') {
        let newList = [];
        let removed = false;
        if (data.barrierBlocks) {
            data.barrierBlocks.forEach(b => {
                if (b.x === block.x && b.y === block.y && b.z === block.z && String(b.dim) === dimStr) {
                    removed = true;
                } else {
                    newList.push(b);
                }
            });
        }
        data.barrierBlocks = newList;
        if (removed) event.player.statusMessage = Text.red(`[警告] 屏障发生器已摧毁！`);
    }
});

// ==========================================
// 2. 区域拒止：拦截普通怪物 (包含首领白名单)
// ==========================================
EntityEvents.spawned(event => {
    let type = String(event.entity.type);
    
    // 首领白名单
    const BOSS_WHITELIST = [
        'spore:hivetumor', 'spore:stahl', 'spore:kraken', 'spore:hohlfresser',
        'spore:leviathan', 'spore:gazenbreacher', 'spore:sieger','spore:verfall',
        'spore:hindenburg', 'spore:howitzer', 'spore:proto'
    ];

    if (type.startsWith('spore:') && !BOSS_WHITELIST.includes(type)) {
        let entity = event.entity;
        let level = event.level;
        let server = event.server;
        let data = server.persistentData;
        
        // 【核心修复】读取实体整数坐标并右移，强制生成标准 JS 字符串
        let dimStr = String(level.dimension);
        let cx = entity.blockX >> 4;
        let cz = entity.blockZ >> 4;
        let currentChunkKey = dimStr + "_" + cx + "_" + cz;
        
        if (!data.denialDevices || data.denialDevices.length === 0) return;

        let hasActiveDevice = false;
        let targetDevice = null;
        let validDevices = [];

        data.denialDevices.forEach(device => {
            // 强制将 NBT 数据转换为 String 进行安全比对
            if (String(device.dim) === dimStr) {
                if (String(device.chunkKey) === currentChunkKey) {
                    if (level.getBlock(device.x, device.y, device.z).id === 'kubejs:area_denial_device') {
                        hasActiveDevice = true;
                        targetDevice = device;
                        validDevices.push(device);
                    }
                    // 装置不在了就不推入 validDevices，实现自愈
                } else { validDevices.push(device); }
            } else { validDevices.push(device); }
        });
        
        data.denialDevices = validDevices;

        // 判定拦截
        if (hasActiveDevice) {
            event.cancel(); 

            let currentTick = server.tickCount;
            if (currentTick - (targetDevice.lastFireworkTick || 0) >= 600) {
                targetDevice.lastFireworkTick = currentTick;
                
                let fx = targetDevice.x + 0.5;
                let fy = targetDevice.y + 1.2;
                let fz = targetDevice.z + 0.5;

                // 生成原生烟花实体，规避指令系统报错
                let rocket = level.createEntity('minecraft:firework_rocket');
                if (rocket) {
                    rocket.setPosition(fx, fy, fz);
                    rocket.mergeNbt({
                        LifeTime: 0,
                        FireworksItem: {
                            id: "minecraft:firework_rocket", Count: 1,
                            tag: { Fireworks: { Explosions: [{ Type: 2, Colors: [65280], FadeColors: [16777215] }] } }
                        }
                    });
                    rocket.spawn();
                }

                level.spawnParticles('minecraft:happy_villager', true, fx, fy, fz, 20, 0.5, 0.5, 0.5, 0.1);
                level.playSound(null, fx, fy, fz, 'minecraft:block.iron_trapdoor.open', 'ambient', 0.5, 1.5);
            }
        }
    }
});

// ==========================================
// 3. 屏障发生器逻辑
// ==========================================
ServerEvents.tick(event => {
    try {
    let server = event.server;
    let data = server.persistentData;
    if (server.tickCount % 600 === 0 && data.barrierBlocks && data.barrierBlocks.length > 0) {
        let validBarriers = [];
        data.barrierBlocks.forEach(pos => {
            let level = server.getLevel(String(pos.dim));
            if (!level || !level.isLoaded(new BlockPos(pos.x, pos.y, pos.z))) { validBarriers.push(pos); return; }
            if (level.getBlock(pos.x, pos.y, pos.z).id === 'kubejs:non_combatant_barrier') {
                validBarriers.push(pos);
                server.runCommandSilent(`execute in ${String(pos.dim)} positioned ${pos.x} ${pos.y} ${pos.z} run effect give @e[type=minecraft:villager,distance=..8] minecraft:resistance 45 5 true`);
                server.runCommandSilent(`execute in ${String(pos.dim)} positioned ${pos.x} ${pos.y} ${pos.z} run effect give @e[type=minecraft:wandering_trader,distance=..8] minecraft:resistance 45 5 true`);
                server.runCommandSilent(`execute in ${String(pos.dim)} positioned ${pos.x} ${pos.y} ${pos.z} run particle minecraft:enchant ~ ~1 ~ 4 1 4 0.1 20 force`);
            }
        });
        data.barrierBlocks = validBarriers;
    }

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/endgame_item.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});

// ==========================================
// 4. 复用性环境塑性器逻辑 (3D 扫描重塑 - 仅方块与植被)
// ==========================================
// Spore 原有方块标签漏掉的感染方块，两台手持设备共用。
const ENVIRONMENT_INFECTED_BLOCKS = {
    'spore:infested_stone_bricks': 'minecraft:stone_bricks',
    'spore:infested_bricks': 'minecraft:bricks',
    'spore:gastric_biomass_block': 'minecraft:air',
    'spore:crusted_bile': 'minecraft:air',
    'spore:fungal_shell': 'minecraft:air',
    'spore:mycelium_block': 'minecraft:air',
    'spore:mycelium_slab': 'minecraft:air',
    'spore:rotten_slab': 'minecraft:air',
    'spore:rotten_scraps': 'minecraft:air'
};

const ENVIRONMENT_INFECTED_FOLIAGE = new Set([
    'spore:rotten_branch',
    'spore:rotten_crops',
    'spore:wall_remains'
]);

ItemEvents.rightClicked('kubejs:reusable_terraformer', event => {
    let player = event.player;
    let level = event.level;
    let server = event.server;
    let item = event.item;

    // --- 统一硬核冷却锁 (借鉴战术道具防死锁逻辑) ---
    let currentTick = server.tickCount;
    let cdKey = `cd_${item.id}`;
    
    // 读取上一次使用的 Tick 时间，若无则默认为 0
    let lastUseTick = player.persistentData[cdKey] || 0; 
    let cooldownTicks = 100; // 冷却时间 100 tick = 5 秒

    // 防服务器重启死锁：如果当前刻小于记录的刻，重置记录
    if (currentTick < lastUseTick) {
        lastUseTick = 0;
    }

    // 冷却时间未到，拦截点击
    if (currentTick - lastUseTick < cooldownTicks) {
        player.statusMessage = Text.red("设备正在充能，请稍后再试！");
        return;
    }
    
    // 更新最后一次使用的时间戳
    player.persistentData[cdKey] = currentTick;
    // -----------------------------------------------

    player.playSound('minecraft:entity.warden.sonic_boom', 0.8, 1.5);
    level.spawnParticles('minecraft:sonic_boom', true, player.x, player.y + 1, player.z, 1, 0, 0, 0, 0);

    // 耐久损耗
    event.item.damageValue++;
    if (event.item.damageValue >= event.item.maxDamage) {
        event.item.count--;
        player.playSound('minecraft:entity.item.break');
    }

    let px = Math.floor(player.x);
    let py = Math.floor(player.y);
    let pz = Math.floor(player.z);

    const pMap = {
        'spore:infested_stone': 'minecraft:stone',
        'minecraft:mycelium': 'minecraft:dirt',
        'spore:infested_dirt': 'minecraft:dirt',
        'spore:infested_deepslate': 'minecraft:deepslate',
        'spore:infested_sand': 'minecraft:sand',
        'spore:infested_gravel': 'minecraft:gravel',
        'spore:infested_netherrack': 'minecraft:netherrack',
        'spore:infested_end_stone': 'minecraft:end_stone',
        'spore:infested_soul_sand': 'minecraft:soul_sand',
        'spore:infested_red_sand': 'minecraft:red_sand',
        'spore:infested_clay': 'minecraft:clay',
        'spore:infested_cobblestone': 'minecraft:cobblestone',
        'spore:infested_cobbled_deepslate': 'minecraft:cobbled_deepslate',
        'spore:infested_laboratory_block': 'spore:lab_block',
        'spore:infested_laboratory_block1': 'spore:lab_block1',
        'spore:infested_laboratory_block2': 'spore:lab_block2',
        'spore:infested_laboratory_block3': 'spore:lab_block3',
        'alexscaves:rusty_scrap_metal': 'alexscaves:scrap_metal',
        'alexscaves:rusty_rebar': 'alexscaves:metal_rebar',
        'alexscaves:rusty_scrap_metal_plate': 'alexscaves:scrap_metal_plate',
        'alexscaves:rusty_barrel': 'alexscaves:metal_barrel',
        'spore:outpost_watcher': 'minecraft:air',
        'spore:rooted_mycelium': 'minecraft:deepslate',
        'adpother:spore_cloud': 'minecraft:air'
    };

    let r = 8;
    let bCount = 0;

    for (let x = px - r; x <= px + r; x++) {
        for (let y = py - r; y <= py + r; y++) {
            for (let z = pz - r; z <= pz + r; z++) {
                let block = level.getBlock(x, y, z);
                let id = block.id;

                let replacement = pMap[id] || ENVIRONMENT_INFECTED_BLOCKS[id];
                if (replacement) {
                    block.set(replacement);
                    bCount++;
                } else if (ENVIRONMENT_INFECTED_FOLIAGE.has(id) ||
                           block.hasTag('spore:fungal_blocks') ||
                           block.hasTag('spore:ground_foliage') ||
                           block.hasTag('spore:removable_foliage')) {
                    block.set('minecraft:air');
                    bCount++;
                }
            }
        }
    }

    player.statusMessage = Text.green(`【重塑成功】 净化方块/植被: ${bCount}。`);
    
    // 给玩家物品栏增加转圈的 UI 冷却反馈
    player.addItemCooldown(item.id, cooldownTicks);
});

// ==========================================
// 4. 复用性环境灭杀器逻辑 (黑暗降临版)
// ==========================================
ItemEvents.rightClicked('kubejs:reusable_terraformer_sil', event => {
    let { player, level, server, item } = event;

    // --- 统一硬核冷却锁 ---
    let currentTick = server.tickCount;
    let cdKey = `cd_${item.id}`;
    let lastUseTick = player.persistentData[cdKey] || 0; 
    let cooldownTicks = 200; 

    if (currentTick < lastUseTick) lastUseTick = 0;
    if (currentTick - lastUseTick < cooldownTicks) {
        player.statusMessage = Text.red("设备正在充能，请稍后再试！");
        return;
    }
    player.persistentData[cdKey] = currentTick;
    // -----------------------------------------------

    player.playSound('minecraft:entity.warden.sonic_boom', 0.8, 1.0);
    level.spawnParticles('minecraft:sonic_boom', true, player.x, player.y + 1, player.z, 5, 0.5, 0.5, 0.5, 0.1);

    // 耐久损耗
    item.damageValue++;
    if (item.damageValue >= item.maxDamage) {
        item.count--;
        player.playSound('minecraft:entity.item.break');
    }

    let px = Math.floor(player.x);
    let py = Math.floor(player.y);
    let pz = Math.floor(player.z);
    let r = 16;
    let bCount = 0;

    // 普通放置的幽匿尖啸体默认 can_summon=false，只会尖啸而不会召唤监守者。
    // 灭杀器模拟的是远古城市自然生成的尖啸体，因此必须显式开启该方块状态。
    let setSummoningShrieker = block => {
        let id = String(block.id);
        if (id === 'minecraft:bedrock' || id === 'kubejs:joint_base_reinforced_concrete_foundation') return;
        block.set('minecraft:sculk_shrieker', { can_summon: 'true' });
    };

    for (let x = px - r; x <= px + r; x++) {
        for (let y = py - r; y <= py + r; y++) {
            for (let z = pz - r; z <= pz + r; z++) {
                let block = level.getBlock(x, y, z);
                let id = block.id;
                
                // 毒云直接清除。
                if (id === 'adpother:spore_cloud') {
                    block.set('minecraft:air');
                    bCount++;
                    continue;
                }
                // 1. 完整方块处理：菌丝/真菌 -> 转化为 Sculk 或 Shrieker
                // 现在将 Catalyst 替换为 Shrieker
                if (ENVIRONMENT_INFECTED_BLOCKS[id] || block.hasTag('spore:fungal_blocks') || id.includes('mycelium')) {
                    // 尖啸体生成量降为原来的 1/10：0.1% -> 0.01%
                    if (Math.random() < 0.9999) {
                        block.set('minecraft:sculk');
                    } else {
                        setSummoningShrieker(block);
                    }
                    bCount++;
                } 
                // 2. 植被类方块处理
                else if (ENVIRONMENT_INFECTED_FOLIAGE.has(id) ||
                         block.hasTag('spore:removable_foliage') || block.hasTag('spore:ground_foliage')) {
                    // 原本三种方块等概率，尖啸体约占 1/3；现在降为 1/30。
                    // 其余 29/30 在幽匿脉络与幽匿感测体之间均分。
                    let substitute = Math.random();
                    if (substitute < 1 / 30) {
                        setSummoningShrieker(block);
                    } else if (substitute < 31 / 60) {
                        block.set('minecraft:sculk_vein');
                    } else {
                        block.set('minecraft:sculk_sensor');
                    }
                    bCount++;
                }
            }
        }
    }

    // 转化总数达到 12 个时才触发保底：玩家脚下生成一个 Shrieker
    if (bCount >= 12) {
        setSummoningShrieker(level.getBlock(px, py - 1, pz));
    }

    // 给予玩家 30 秒 (600 tick) 的黑暗效果 (Darkness)
    player.potionEffects.add('minecraft:darkness', 600, 0, false, false);

    player.tell(Text.darkGray("【环境冲击】 幽匿的重塑引发了深暗之城的共鸣，你的四周陷入了黑暗..."));

    player.statusMessage = Text.green(`【灭杀完成】 感染转化方块: ${bCount}。`);
    player.addItemCooldown(item.id, cooldownTicks);
});

ServerEvents.recipes(event => {

    // ==============================================================================
    // [环境灭杀器] 组装工艺 (修复版)
    // ==============================================================================

    // 1. 机械动力：大型机械组装 (Mechanical Crafting)
    // 布局：5x5 网格
    event.recipes.create.mechanical_crafting('kubejs:reusable_terraformer_sil_assembly', [
        'RSSSR',
        'SDDDS',
        'SDCDS',
        'SDDDS',
        'RSSSR'
    ], {
        S: '#forge:ingots/steel',
        C: 'minecraft:sculk_catalyst',
        D: 'spore:cdu',
        R: 'spore:cryogenic_reagent'
    }).id('kubejs:mechanical_crafting/terraformer_assembly');

    // 2. 机械动力：序列装配线 (Sequenced Assembly)
    // 逻辑修正：transitionalItem 必须在 filling 的前后保持一致，且必须在序列中被引用
    event.recipes.create.sequenced_assembly(
        ['kubejs:reusable_terraformer_sil'], // 最终成品
        'kubejs:reusable_terraformer_sil_assembly', // 初始输入
        [
            // 修正：filling 的输出应为过渡物品，输入也应为过渡物品
            event.recipes.create.filling(
                'kubejs:reusable_terraformer_sil_assembly', 
                [
                    'kubejs:reusable_terraformer_sil_assembly', // 输入
                    Fluid.of('create_enchantment_industry:experience', 100) // 每次消耗
                ]
            )
        ]
    )
    .transitionalItem('kubejs:reusable_terraformer_sil_assembly') // 指定过渡物品
    .loops(50) // 总计 50 次循环，总消耗 5000mb
    .id('kubejs:sequenced_assembly/reusable_terraformer_sil');

});

// priority: 0
// 文件名: server_scripts/endgame_recipes.js

ServerEvents.recipes(event => {
    // ==========================================
    // 3. 复用性环境塑性器 (无序合成)
    // ==========================================
    event.shapeless('kubejs:reusable_terraformer', [
        'minecraft:iron_pickaxe',
        'kubejs:endgame_token'
    ]).id('kubejs:crafting_reusable_terraformer');

    // ==========================================
    // 4. 区域拒止装置 (有序合成)
    // ==========================================
    event.shaped('kubejs:area_denial_device', [
        'PMP',
        'PCP',
        'PNP'
    ], {
        P: 'mekanism:pellet_plutonium',
        M: 'torchmaster:megatorch',
        C: 'kubejs:supreme_domination_certificate',
        N: 'minecraft:netherite_block'
    }).id('kubejs:crafting_area_denial_device');

    // ==========================================
    // 5. 非战斗人员屏障 (有序合成)
    // ==========================================
    event.shaped('kubejs:non_combatant_barrier', [
        'BLB',
        'LCL',
        'BLB'
    ], {
        B: 'create:brass_block',
        L: 'minecraft:lapis_block',
        C: 'kubejs:supreme_domination_certificate'
    }).id('kubejs:crafting_non_combatant_barrier');

});

ServerEvents.recipes(event => {
    // 1. 合成便携式气体洗涤器 (支持 Mekanism 火焰喷射器)
    event.shapeless('kubejs:portable_gas_scrubber', [
        'mekanism:flamethrower',
        '3x #forge:leather' // 消耗3个带有皮革标签的物品
    ]);

    // 2. 合成便携式气体洗涤器 (支持 Immersive Engineering 化学喷射器)
    event.shapeless('kubejs:portable_gas_scrubber', [
        'immersiveengineering:chemthrower',
        '3x #forge:leather'
    ]);

    // 3. 升级为基础便携式气体洗涤器
    event.shapeless('kubejs:base_portable_gas_scrubber', [
        'kubejs:portable_gas_scrubber',
        'kubejs:endgame_token'
    ]);
});

ServerEvents.recipes(event => {
    // 1. 有序合成：低温孢子清扫器 (带有默认耐久 NBT)
    event.shaped(Item.of('kubejs:cryogenic_spore_sweeper', '{Damage:0}'), [
        ' S ',
        'RCR',
        'R R'
    ], {
        C: 'spore:cdu',
        S: 'spore:cryogenic_reagent',
        R: 'mekanism:hdpe_rod'
    });

    // 2. 无序合成：使用凭证升级为基础低温孢子清扫器
    event.shapeless(Item.of('kubejs:base_cryogenic_spore_sweeper', '{Damage:0}'), [
        'kubejs:cryogenic_spore_sweeper', 
        'kubejs:endgame_token'           
    ]);
});

// ==========================================
// 深槽虫道与机械虫道制作流程
// ==========================================


// ==========================================
// 1. 虫道培养用肉类标签
//
// 以整合包中已经使用的 alexscaves:raw_meats 为主体，
// 同时补充常见原版肉类，供 IE 电弧炉识别。
// ==========================================
ServerEvents.tags('item', event => {
    // 继承整合包现有的生肉标签
    event.add('kubejs:wormway_meats', '#alexscaves:raw_meats');

    // 原版生肉与鱼类保底
    event.add('kubejs:wormway_meats', [
        'minecraft:beef',
        'minecraft:porkchop',
        'minecraft:chicken',
        'minecraft:mutton',
        'minecraft:rabbit',
        'minecraft:cod',
        'minecraft:salmon',
        'minecraft:tropical_fish',
        'minecraft:pufferfish',
        'minecraft:rotten_flesh'
    ]);
});


// ==========================================
// 2. 虫道召唤器机器配方
// ==========================================
ServerEvents.recipes(event => {

    // ======================================
    // 2.1 Create 加热搅拌
    //
    // 输入：
    // - 1 个混合烤肉
    // - 1000 mB Mekanism 营养糊剂
    //
    // 输出：
    // - 5%：未完成的深槽虫道召唤器
    // - 100%：重铸生物质
    // - 100%：原版碗
    // ======================================
    event.recipes.create.mixing(
        [
            Item.of(
                'kubejs:incomplete_deep_trench_wormway_summoner'
            ).withChance(0.05),

            'spore:reforged_biomass_t',
            'minecraft:bowl'
        ],
        [
            'spore:amalgamated_roast',
            Fluid.of('mekanism:nutritional_paste', 1000)
        ]
    )
    .heated()
    .id('kubejs:create/mixing/incomplete_deep_trench_wormway');


    // ======================================
    // 2.2 Immersive Engineering 电弧炉
    //
    // 输入：
    // - 主输入：1 个 Amalgamated Roast
    // - 添加剂：总计 256 个肉类
    //
    // 输出：
    // - 1 个未完成的深槽虫道召唤器
    //
    // IE 电弧炉具有四个添加剂槽，
    // 因此将 256 个肉拆成四组 64 个。
    // 每一组都可以是标签中的任意一种肉。
    // ======================================
    event.custom({
        type: 'immersiveengineering:arc_furnace',

        results: [
            {
                item:
                    'kubejs:incomplete_deep_trench_wormway_summoner',
                count: 1
            }
        ],

        input: {
            item: 'spore:amalgamated_roast'
        },

        additives: [
            {
                base_ingredient: {
                    tag: 'kubejs:wormway_meats'
                },
                count: 64
            },
            {
                base_ingredient: {
                    tag: 'kubejs:wormway_meats'
                },
                count: 64
            },
            {
                base_ingredient: {
                    tag: 'kubejs:wormway_meats'
                },
                count: 64
            },
            {
                base_ingredient: {
                    tag: 'kubejs:wormway_meats'
                },
                count: 64
            }
        ],

        // 60 秒
        time: 1200,

        // 高能耗生物组织熔接
        energy: 512000
    })
    .id('kubejs:ie/arc_furnace/incomplete_deep_trench_wormway');


    // ======================================
    // 2.3 Mekanism 加压反应室替代路线
    //
    // Create 路线只有 5% 成功率：
    // 理论平均约消耗 20 个烤肉和 20000 mB 营养糊剂。
    //
    // Mekanism 路线为确定性加工，因此设计为：
    // - 16 个混合烤肉
    // - 10000 mB 营养糊剂（2026-10-22：适配 PRC 缓存上限）
    // - 2000 mB 氧气
    // - 60 秒加工时间
    // - 较高额外能耗
    //
    // 作为高阶科技路线，比理论平均消耗略低，
    // 但需要稳定的气体、流体和能源供应。
    // ======================================
    // 2026-10-22：原配方留档；营养糊改为 10000 mB。
    // 虫道单独修正额外耗电为 1000 J/t，总计 1005 J/t（402 FE/t），低于默认 2000 J 电池容量。
    // 工时保持 1200 tick；其他 PRC 配方的耗电不随此修改。
    // event.custom({
    //     type: 'mekanism:reaction',
    // 
    //     itemInput: {
    //         amount: 16,
    //         ingredient: {
    //             item: 'spore:amalgamated_roast'
    //         }
    //     },
    // 
    //     fluidInput: {
    //         amount: 16000,
    //         fluid: 'mekanism:nutritional_paste'
    //     },
    // 
    //     gasInput: {
    //         amount: 2000,
    //         gas: 'mekanism:oxygen'
    //     },
    // 
    //     itemOutput: {
    //         item:
    //             'kubejs:incomplete_deep_trench_wormway_summoner'
    //     },
    // 
    //     // 排出培养过程中产生的水蒸气
    //     gasOutput: {
    //         amount: 1000,
    //         gas: 'mekanism:water_vapor'
    //     },
    // 
    //     // 60 秒
    //     duration: 1200,
    // 
    //     // 额外加工能耗
    //     energyRequired: 500000
    // })
    // .id('kubejs:mekanism/reaction/incomplete_deep_trench_wormway');
    event.custom({
        type: 'mekanism:reaction',

        itemInput: {
            amount: 16,
            ingredient: {
                item: 'spore:amalgamated_roast'
            }
        },

        fluidInput: {
            amount: 10000,
            fluid: 'mekanism:nutritional_paste'
        },

        gasInput: {
            amount: 2000,
            gas: 'mekanism:oxygen'
        },

        itemOutput: {
            item:
                'kubejs:incomplete_deep_trench_wormway_summoner'
        },

        // 排出培养过程中产生的水蒸气
        gasOutput: {
            amount: 1000,
            gas: 'mekanism:water_vapor'
        },

        // 60 秒
        duration: 1200,

        // 额外耗电 1000 J/t；连同基础 5 J/t，60 秒合计 482400 FE。
        energyRequired: 1000
    })
    .id('kubejs:mekanism/reaction/incomplete_deep_trench_wormway');


    // ======================================
    // 2.4 锻造台升级：机械虫道召唤器
    //
    // 模板：终局凭证
    // 基础：完成版深槽虫道召唤器
    // 材料：任意钢锭
    //
    // 注意：
    // 锻造后生成一个新的机械虫道，
    // 不继承深槽虫道的绑定坐标。
    // ======================================
    event.smithing(
        Item.of(
            'kubejs:mechanical_wormway_summoner',
            '{Damage:0}'
        ),
        'kubejs:endgame_token',
        'kubejs:deep_trench_wormway_summoner',
        '#forge:ingots/steel'
    )
    .id('kubejs:smithing/mechanical_wormway_summoner');
});
