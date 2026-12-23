// priority: 0
// 服务端直接修正车万女仆的 MaidNumCapability，避免命令返回值无法区分 0 计数的问题。

ItemEvents.rightClicked('kubejs:maid_roster_correction_voucher', event => {
    let player = event.player;
    let level = event.level;
    let item = event.item;

    if (level.isClientSide()) return;
    event.cancel();

    try {
        let MaidNumCapabilityProvider = Java.loadClass(
            'com.github.tartaricacid.touhoulittlemaid.capability.MaidNumCapabilityProvider'
        );
        let maidNum = player.getCapability(MaidNumCapabilityProvider.MAID_NUM_CAP).resolve().orElse(null);

        if (maidNum == null) {
            player.tell('§c[名册修正] 无法读取你的女仆数量数据，凭证未消耗。');
            player.playSound('minecraft:entity.villager.no', 0.8, 0.8);
            return;
        }

        let before = maidNum.get();
        if (before <= 0) {
            player.tell('§e[名册修正] 当前没有被占用的女仆名额，凭证未消耗。');
            player.playSound('minecraft:entity.villager.no', 0.8, 1.0);
            return;
        }

        maidNum.min(1);
        let after = maidNum.get();

        if (!player.isCreative()) {
            item.count--;
        }

        player.addItemCooldown('kubejs:maid_roster_correction_voucher', 20);
        player.tell(`§a[名册修正] 已释放 1 个女仆名额：§f${before} §7→ §f${after}§a。`);
        player.tell('§7请确认原女仆确已永久丢失，不要对仍可找回的女仆重复使用。');
        player.playSound('minecraft:ui.toast.challenge_complete', 0.8, 1.2);

        console.info(`[MaidRosterCorrection] ${player.username}: ${before} -> ${after}`);
    } catch (error) {
        player.tell('§c[名册修正] 修正失败，凭证未消耗，请联系管理员查看日志。');
        player.playSound('minecraft:entity.villager.no', 0.8, 0.7);
        console.error(`[MaidRosterCorrection] Failed for ${player.username}: ${error}`);
    }
});
