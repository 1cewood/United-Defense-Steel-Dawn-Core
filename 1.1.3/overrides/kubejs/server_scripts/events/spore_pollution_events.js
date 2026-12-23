// ==========================================
// [触发器] 感染体死亡爆发
// ==========================================
EntityEvents.death(event => {
    const entity = event.entity;
    const level = event.level;
    
    if (!entity.isLiving()) return;
    const type = global.udsdEntityTypeId(entity);
    if (!type.startsWith('spore:')) return;
    if (global.udsdSporeReactiveBlockedByFrostbite(entity)) return;

    const ignored = ['spore:nuke', 'spore:hallucination', 'spore:tendril'];
    if (ignored.includes(type)) return;

    const bosses = [
        'spore:proto', 'spore:hivetumor', 'spore:womb', 'spore:hindenburg', 
        'spore:gazenbreacher', 'spore:howitzer', 'spore:sieger', 'spore:leviathan', 
        'spore:stahlmorder', 'spore:hohlfresser', 'spore:groberfub', 'spore:nuckelave'
    ];
    
    const organoids = [
        'spore:mound', 'spore:scent', 'spore:vigil', 'spore:umarmer', 
        'spore:usurper', 'spore:braurei', 'spore:gastgeber', 'spore:verwahrung'
    ];
    
    const basics = ['spore:plagued', 'spore:saugling'];

    let initialSpawnCount = 0;

    if (bosses.includes(type)) {
        initialSpawnCount += Utils.random.nextInt(4) + 3; 
        if (Math.random() < 0.5) initialSpawnCount += Utils.random.nextInt(9) + 1; 
    } 
    else if (organoids.includes(type)) {
        initialSpawnCount += 1;
        if (Math.random() < 0.2) initialSpawnCount += Utils.random.nextInt(3) + 1;
    } 
    else if (basics.includes(type) || type.startsWith('spore:inf_')) {
        if (Math.random() < 0.01) initialSpawnCount += 1;
    } 
    else {
        if (Math.random() < 0.05) initialSpawnCount += Utils.random.nextInt(6) + 1;
    }

    let spawnCount = 0;
    for (let i = 0; i < initialSpawnCount; i++) {
        if (Math.random() < 0.5) spawnCount++;
    }

    if (spawnCount === 0) return;

    let px = Math.floor(entity.x);
    let py = Math.floor(entity.y);
    let pz = Math.floor(entity.z);
    
    let validAirBlocks = [];

    // [2026-09-02 性能优化]
    // 原逻辑搜索死亡点周围 7×7×7 = 343 格。
    // 现在只搜索 3×3×3 = 27 格；空间不足时，无法放置的污染云直接舍弃。
    for (let x = px - 1; x <= px + 1; x++) {
        for (let y = py - 1; y <= py + 1; y++) {
            for (let z = pz - 1; z <= pz + 1; z++) {
                let block = level.getBlock(x, y, z);
                if (block.id === 'minecraft:air' || block.id === 'minecraft:cave_air') {
                    validAirBlocks.push(block);
                }
            }
        }
    }

    if (validAirBlocks.length === 0) return;

    // Fisher-Yates 原地洗牌，避免 sort(() => Math.random() - 0.5) 的比较器开销。
    for (let i = validAirBlocks.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let temp = validAirBlocks[i];
        validAirBlocks[i] = validAirBlocks[j];
        validAirBlocks[j] = temp;
    }

    // 能放多少就放多少；计划数量超出有效空气格的部分直接舍弃。
    let placeCount = Math.min(spawnCount, validAirBlocks.length);
    for (let i = 0; i < placeCount; i++) {
        validAirBlocks[i].set('adpother:spore_cloud');
    }
});

// ------------------------------------------
// 原“触手 (Arena Tendril) 自律兵营机制”已删除。
// Arena Tendril 的全部额外战斗逻辑现统一由 spore_entity_logic_enhancement.js 管理，
// 避免两个 KJS 刷怪循环同时作用于同一个 Tendril。
// ------------------------------------------

// ------------------------------------------
// 模块二：污水接触判定
// ------------------------------------------
PlayerEvents.tick(event => {
    const player = event.player;
    if (player.level.isClientSide() || player.age % 20 !== 0) return;
    const currentBlock = player.block;
    if (!currentBlock) return;
    const feetId = currentBlock.id;
    const headId = currentBlock.up ? currentBlock.up.id : "minecraft:air";
    if (feetId.includes('polluted_water') || headId.includes('polluted_water')) {
        player.potionEffects.add('minecraft:wither', 60, 1);
        player.potionEffects.add('spore:corrosion', 60, 3);
        player.potionEffects.add('minecraft:mining_fatigue', 60, 3);
        player.potionEffects.add('minecraft:slowness', 60, 1);
        player.potionEffects.add('minecraft:hunger', 60, 3);
    }
});

EntityEvents.spawned(event => {
    const entity = event.entity;
    const level = event.level;
    const server = event.server;
    if (level.isClientSide() || !entity.isLiving()) return;
    const typeStr = global.udsdEntityTypeId(entity);
    const isMaid = typeStr.startsWith('touhou_little_maid:');
    if (!isMaid) return;
    function checkWater() {
        if (!entity.isAlive() || entity.isRemoved()) return;
        let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
        if (!level.isLoaded(new BlockPos(entity.x, entity.y, entity.z))) return;
        let currentBlock = entity.block;
        if (currentBlock) {
            let feetId = currentBlock.id;
            let headId = currentBlock.up ? currentBlock.up.id : "minecraft:air";
            if (feetId.includes('polluted_water') || headId.includes('polluted_water')) {
                entity.potionEffects.add('minecraft:wither', 60, 1);
                entity.potionEffects.add('spore:corrosion', 60, 3);
                entity.potionEffects.add('minecraft:mining_fatigue', 60, 3);
                entity.potionEffects.add('minecraft:slowness', 60, 1);
                entity.potionEffects.add('minecraft:hunger', 60, 3);
            }
        }
        server.scheduleInTicks(20, checkWater);
    }
    let randomOffset = Math.floor(Math.random() * 20) + 1;
    server.scheduleInTicks(randomOffset, checkWater);
});
