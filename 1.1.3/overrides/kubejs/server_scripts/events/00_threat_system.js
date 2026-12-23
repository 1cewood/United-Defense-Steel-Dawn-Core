// priority: 100
// 个人威胁与每日镇压独立存储。死亡回调只遍历在线玩家，不扫描周围实体。
const UDSD_SUPPRESSION_PLAYER_RADIUS_SQ = 80 * 80;
const UDSD_SUPPRESSION_SETTLEMENT_RADIUS_SQ = 80 * 80;
const UDSD_MOUND_THREAT_RADIUS_SQ = 64 * 64;
const UDSD_SUPPRESSION_EXCLUDED = [
    'spore:scent', 'spore:tentacle', 'spore:claw', 'spore:hevoker_arm',
    'spore:howit_arm', 'spore:sieger_tail', 'spore:hohlfresser_seg',
    'spore:leviathan_seg', 'spore:verfall_head', 'spore:illusion',
    'spore:arena_tendril', 'spore:wave', 'spore:corpse_piece',
    'spore:spit', 'spore:acid', 'spore:acid_ball', 'spore:bile',
    'spore:bile_bullet', 'spore:fallen_acid_sack', 'spore:thrown_tool',
    'spore:thrown_tumor', 'spore:thrown_spear', 'spore:harpoon',
    'spore:tumoroid_nuke'
];

global.udsdThreatNumber = function(value) {
    let n = Number(value || 0);
    return isFinite(n) && n > 0 ? Math.floor(n) : 0;
};
global.udsdThreatNow = function(server) {
    // KubeJS 2001.6.5 / Rhino 2001.2.3 does not expose ServerLevel#getGameTime()
    // under its Java method name.  The LevelJS `time` property is the same
    // persisted world game-time value and is safe across server restarts.
    let fallback = Number(server ? server.tickCount : 0);
    if (!isFinite(fallback) || fallback < 0) fallback = 0;
    try {
        let level = server.getLevel('minecraft:overworld');
        let now = Number(level.time);
        if (isFinite(now) && now >= 0) return now;
    } catch (error) {
        // Threat changes must never break item use, entity death or news ticks.
    }
    return fallback;
};
global.udsdThreatEndgameBlocked = function(server) {
    let data = server.persistentData;
    return !!(data.endgame && data.endgame.active) ||
        Number(data.udsdEndgameThreatCooldownUntilGameTime || 0) > global.udsdThreatNow(server);
};
global.udsdThreatGrowthBlocked = function(player, offworld) {
    if (global.udsdThreatEndgameBlocked(player.server)) return true;
    return !offworld && Number(player.persistentData.raidCooldownUntilGameTime || 0) > global.udsdThreatNow(player.server);
};
global.udsdSetThreat = function(player, value, warn, tradeReceipt) {
    // 同一物资车的威胁减免与凭据一起写入，后续步骤报错也不能再次应用旧目标值。
    if (tradeReceipt && player.persistentData.getString('udsdTradeThreatReceipt') === String(tradeReceipt)) {
        return global.udsdThreatNumber(player.persistentData.udsdThreat);
    }
    let oldValue = global.udsdThreatNumber(player.persistentData.udsdThreat);
    let next = global.udsdThreatNumber(value);
    let endgameActive = player.server.persistentData.endgame && player.server.persistentData.endgame.active;
    if (endgameActive) next = 0;
    if (tradeReceipt) {
        player.persistentData.merge(NBT.toTagCompound({
            udsdThreat: next,
            udsdTradeThreatReceipt: String(tradeReceipt),
            udsdTradeThreatBefore: endgameActive ? next : oldValue,
            udsdTradeThreatReduction: endgameActive ? 0 : Math.max(0, oldValue - next)
        }));
    } else player.persistentData.udsdThreat = next;
    if (warn && oldValue < 50 && next >= 50) {
        player.server.tell(Text.darkRed(`⚠ ${player.username} 被真菌心智盯上了！`));
        player.tell(Text.yellow('【联合基地警告】区域威胁度达到50，你的定居点已被真菌标记，请做好防守准备！'));
        player.playSound('minecraft:entity.ender_dragon.growl');
    }
    return next;
};
global.udsdAddThreat = function(player, amount, cap, offworld) {
    let before = global.udsdThreatNumber(player.persistentData.udsdThreat);
    if (global.udsdThreatGrowthBlocked(player, offworld)) return 0;
    let next = before + global.udsdThreatNumber(amount);
    if (cap !== undefined && cap !== null) next = Math.max(before, Math.min(Number(cap), next));
    global.udsdSetThreat(player, next, true);
    if (global.udsdCheckThreatRaid) global.udsdCheckThreatRaid(player.server, player);
    return next - before;
};
global.udsdSettleDailyThreat = function(player, newsType) {
    let data = player.persistentData;
    let kills = global.udsdThreatNumber(data.udsdSuppressionKills);
    let diff = String(data.difficultyLevel || 'normal').toLowerCase();
    let thresholds = diff === 'master' ? [40, 80, 120] : diff === 'expert' ? [30, 60, 90] : [10, 30, 50];
    let reduction = kills >= thresholds[2] ? 15 : kills >= thresholds[1] ? 10 : kills >= thresholds[0] ? 5 : 0;
    let change = newsType === 2 ? (diff === 'normal' ? 10 : 20) : newsType === 0 && diff !== 'master' ? -5 : 0;
    let blocked = change > 0 && global.udsdThreatGrowthBlocked(player, false);
    if (blocked) change = 0;
    let before = global.udsdThreatNumber(data.udsdThreat);
    // 新闻与镇压合并结算；中途越过100不触发，最后统一应用0下限。
    let afterNewsOnly = Math.max(0, before + change);
    let afterNews = Math.max(0, before + change - reduction);
    data.udsdSuppressionKills = 0;
    global.udsdSetThreat(player, afterNews, true);
    let endgameActive = !!(player.server.persistentData.endgame && player.server.persistentData.endgame.active);
    if (reduction > 0) {
        let actualReduction = endgameActive ? 0 : afterNewsOnly - afterNews;
        player.tell(Text.green(`你昨日累计击杀了${kills}个真菌敌人，降低了${actualReduction}点区域威胁度。`));
    }
    if (endgameActive || blocked) {
        player.tell(Text.gray(endgameActive ? '终局作战期间，区域威胁度持续保持0。' : '联合基地战后压制仍在生效，本次新闻未增加区域威胁度。'));
    } else if (newsType === 2) {
        player.tell(Text.red(`由于区域防线漏洞，你附近的真菌密度提升了，增加${change}点威胁度。`));
    } else if (newsType === 1) {
        player.tell(Text.gray('今日风平浪静，但愿日日如此。威胁度没有变化。'));
    } else if (diff === 'master') {
        player.tell(Text.gray('联合基地部队未能有效清剿你附近的真菌敌人，区域威胁度不变。'));
    } else {
        player.tell(Text.green(`附近的联合基地部队成功清剿了真菌威胁，你附近的真菌密度下降了，减少${Math.min(before, 5)}点威胁度。`));
    }
    if (global.udsdCheckThreatRaid) global.udsdCheckThreatRaid(player.server, player);
};

EntityEvents.death(event => {
    let entity = event.entity;
    let type = String(entity.type);
    if (!type.startsWith('spore:') || !entity.isLiving() || UDSD_SUPPRESSION_EXCLUDED.indexOf(type) >= 0) return;
    let dim = String(entity.level.dimension);
    let mound = type === 'spore:mound';
    if (!mound && dim !== 'minecraft:overworld') return;
    let x = Number(entity.getX()), y = Number(entity.getY()), z = Number(entity.getZ());
    if (!isFinite(x) || !isFinite(y) || !isFinite(z)) return;
    event.server.players.forEach(player => {
        if (!player.isAlive() || String(player.level.dimension) !== dim) return;
        let dx = Number(player.getX()) - x, dy = Number(player.getY()) - y, dz = Number(player.getZ()) - z;
        let distanceSq = dx * dx + dy * dy + dz * dz;
        if (mound) {
            // 肉囊死亡加威胁沿用原有 64 格玩家半径，不纳入定居点镇压归属。
            if (!isFinite(distanceSq) || distanceSq > UDSD_MOUND_THREAT_RADIUS_SQ) return;
            let added = global.udsdAddThreat(player, 1);
            if (added > 0) player.setStatusMessage(Text.yellow('肉囊节点释放了支援孢气，区域威胁度增加1点。'));
        } else {
            // 热路径只遍历在线玩家：本人距死亡点 80 格内，或其登记的主世界定居点
            // 距死亡点 80 格内，均为该玩家记 1 次；两项同时满足也只记一次。
            let eligible = isFinite(distanceSq) && distanceSq <= UDSD_SUPPRESSION_PLAYER_RADIUS_SQ;
            if (!eligible && player.persistentData.hasSettlement) {
                let settlementDim = String(player.persistentData.settlementDim || 'minecraft:overworld');
                if (settlementDim === 'minecraft:overworld') {
                    let sx = Number(player.persistentData.settlementX);
                    let sy = Number(player.persistentData.settlementY);
                    let sz = Number(player.persistentData.settlementZ);
                    if (isFinite(sx) && isFinite(sy) && isFinite(sz)) {
                        let sdx = sx - x, sdy = sy - y, sdz = sz - z;
                        let settlementDistanceSq = sdx * sdx + sdy * sdy + sdz * sdz;
                        eligible = isFinite(settlementDistanceSq) &&
                            settlementDistanceSq <= UDSD_SUPPRESSION_SETTLEMENT_RADIUS_SQ;
                    }
                }
            }
            if (!eligible) return;
            player.persistentData.udsdSuppressionKills = global.udsdThreatNumber(player.persistentData.udsdSuppressionKills) + 1;
        }
    });
});

PlayerEvents.loggedIn(event => {
    event.player.persistentData.udsdSuppressionKills = 0;
});
