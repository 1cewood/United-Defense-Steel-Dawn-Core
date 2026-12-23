// ======================================================
// 文件名: runbody.js
// 功能: 跑尸保护 (Death/Respawn) & 时空旅行安全协议 (Tick检测版)
// ======================================================

const CONFIG_RUNBODY = {
    // 跑尸判定时间：5分钟 (300,000 ms)
    DEATH_WINDOW: 5 * 60 * 1000,
    // 通常的抗性保护时长 (tick, 20 tick = 1 秒) -> 30 秒
    BUFF_DURATION: 600,
    // 无定居点或每日任务未完成时，跑尸复活抗性保护 -> 5 秒
    CORPSE_SHORT_BUFF_DURATION: 100,
    // 跑尸隐身时长 (tick) -> 60 秒
    CORPSE_INVIS_DURATION: 1200
};

// ==========================================
// 核心功能：发放保护 (公共函数)
// ==========================================
function grantProtection(player, reason) {
    // 1. 抗性提升 5 (等级4) -> 100% 免伤
    player.potionEffects.add('minecraft:resistance', CONFIG_RUNBODY.BUFF_DURATION, 4, false, false);
    // 2. 隐身 -> 避免被怪物立刻锁定
    player.potionEffects.add('minecraft:invisibility', CONFIG_RUNBODY.BUFF_DURATION, 0, false, false);

    // 发送提示
    let msg = Text.of(`🛡️ ${reason}保护生效 (${CONFIG_RUNBODY.BUFF_DURATION / 20}秒)`).green();
    // 设置状态栏消息 (物品栏上方小字)
    player.statusMessage = msg; 
}

// ==========================================
// 逻辑一：跑尸模式 (连续死亡保护)
// ==========================================

EntityEvents.death(event => {
    if (!event.entity.isPlayer()) return;

    const player = event.entity;
    const data = player.persistentData;
    const currentTime = Date.now();

    if (data.lastDeathTime && (currentTime - data.lastDeathTime < CONFIG_RUNBODY.DEATH_WINDOW)) {
        data.corpseRunMode = true; 
    } else {
        data.corpseRunMode = false;
    }
    data.lastDeathTime = currentTime;
});

PlayerEvents.respawned(event => {
    const player = event.player;
    const data = player.persistentData;

    if (data.corpseRunMode) {
        const reducedProtection = !data.getBoolean('hasSettlement') || !data.getBoolean('lastMissionSuccess');
        const resistanceDuration = reducedProtection
            ? CONFIG_RUNBODY.CORPSE_SHORT_BUFF_DURATION
            : CONFIG_RUNBODY.BUFF_DURATION;
        player.potionEffects.add('minecraft:resistance', resistanceDuration, 4, false, false);
        player.potionEffects.add('minecraft:invisibility', CONFIG_RUNBODY.CORPSE_INVIS_DURATION, 0, false, false);
        
        const corpseRunMessage = reducedProtection
            ? '⚠ 跑尸模式已开启：由于您未能完成每日任务，本次护盾仅持续 5 秒'
            : `⚠ 跑尸模式已开启：复活无敌 ${resistanceDuration / 20} 秒`;
        player.tell(Text.of(corpseRunMessage).red().bold());
        data.corpseRunMode = false; 
    }
});

// ==========================================
// 逻辑二：时空旅行保护 (万能 Tick 检测版)
// ==========================================

/**
 * 原理：每秒检查一次玩家当前维度，如果和上次记录的不一样，就判定为穿越。
 * 优点：不依赖 unstable 的 EntityEvents.changedDimension，所有版本通用。
 */
PlayerEvents.tick(event => {
    const player = event.player;
    
    // 每 10 ticks 检查一次 (每0.5秒)，节省性能
    if (player.age % 10 !== 0) return;

    let currentDim = player.level.dimension.toString();
    let data = player.persistentData;

    // 如果没有记录（刚进服/刚重载），先记录当前维度，不触发
    if (!data.lastDim) {
        data.lastDim = currentDim;
        return;
    }

    // 如果当前维度 != 上次记录的维度
    if (data.lastDim !== currentDim) {
        // 更新记录
        data.lastDim = currentDim;

        // 延迟执行保护（给客户端一点加载时间）
        event.server.scheduleInTicks(20, callback => {
            if (player.isAlive()) {
                grantProtection(player, "维度穿越");
            }
        });
    }
});
