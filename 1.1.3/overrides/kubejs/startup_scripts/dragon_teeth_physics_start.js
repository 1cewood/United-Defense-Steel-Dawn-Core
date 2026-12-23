// 文件路径: startup_scripts/dragon_teeth_physics_start.js
// 描述: 挂载 Forge 底层事件总线，严密拦截非规放置行为，并修正自毁逻辑

const DRAGON_TEETH = 'superbwarfare:dragon_teeth';

// ==========================================
// 1. 原生放置事件拦截（完美解决侧面右键悬空与放置时顶部堵塞问题）
// ==========================================
ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$EntityPlaceEvent', event => {
    const level = event.getLevel();
    // 过滤客户端，只在服务端进行确定性校验
    if (level.isClientSide()) return;

    const pos = event.getPos();
    const state = event.getState();
    const blockId = state.getBlock().getIdLocation().toString();
    const entity = event.getEntity();

    // 判定 A：防违章叠放（任何方块试图放置在龙牙正上方时，直接拒绝）
    let posBelow = pos.below();
    let stateBelow = level.getBlockState(posBelow);
    if (stateBelow.getBlock().getIdLocation().toString() === DRAGON_TEETH) {
        event.setCanceled(true);
        if (entity && entity.type === 'minecraft:player') {
        }
        return;
    }

    // 判定 B：龙牙自身的刚性部署校验
    if (blockId === DRAGON_TEETH) {
        // 校验一：防悬空（无论右键哪个面，只要正下方不是固体方块就立即回滚拒绝）
        if (stateBelow.isAir() || !stateBelow.isSolid()) {
            event.setCanceled(true);
            if (entity && entity.type === 'minecraft:player') {
            }
            return;
        }

        // 校验二：防顶部堵塞（【修复问题二】如果放置时上方有方块，直接拒绝放置，不破坏上方方块）
        let posAbove = pos.above();
        let stateAbove = level.getBlockState(posAbove);
        if (!stateAbove.isAir()) {
            event.setCanceled(true);
            if (entity && entity.type === 'minecraft:player') {
            }
            return;
        }
    }
});

// ==========================================
// 2. 深度环境更新监听（处理游戏运行中的动态物理破坏）
// ==========================================
ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$NeighborNotifyEvent', event => {
    const level = event.getLevel();
    if (level.isClientSide()) return; 

    const pos = event.getPos();
    const state = event.getState();
    
    // 场景 A: 底盘动态抽离（下方方块被玩家敲除、爆炸炸毁、活塞抽走时，龙牙坍塌掉落）
    let posAbove = pos.above();
    let stateAbove = level.getBlockState(posAbove);
    if (stateAbove.getBlock().getIdLocation().toString() === DRAGON_TEETH) {
        if (state.isAir()) {
            level.destroyBlock(posAbove, true); 
        }
    }

    // 场景 B: 运行时动态压砸（如活塞外推、重力方块下落砸中已有的龙牙）
    if (state.getBlock().getIdLocation().toString() === DRAGON_TEETH) {
        let posAbove2 = pos.above();
        let stateAbove2 = level.getBlockState(posAbove2);
        
        // 只要动态更新后，龙牙上方出现了非空气的异物
        if (!stateAbove2.isAir()) {
            // 【修复问题二】将原来的破坏目标 posAbove2 改为 pos 
            // 此时龙牙会自我解体掉落为物品，从而完好地保护顶部的异物/天花板
            level.destroyBlock(pos, true);
        }
    }
});