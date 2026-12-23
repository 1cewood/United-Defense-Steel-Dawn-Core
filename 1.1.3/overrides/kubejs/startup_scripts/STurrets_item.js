// priority: 20
// 文件名: startup_scripts/STurrets_item.js
// 功能: Silence's Turrets 整合新增物品

StartupEvents.registry('item', event => {
    // ======================================================
    // 1. 防御工业券
    // 右键消耗后按权重抽取炮塔插件，同时触发附近真菌截击。
    // 个人难度越高，一次抽取数量越多，真菌截击规模与强度也越高。
    // ======================================================
    event.create('st_defense_industry_voucher')
        .displayName('§b防御工业券')
        .texture('minecraft:item/paper')
        .color(0, 0x39C5BB)
        .glow(true)
        .tooltip('§7联合基地自动防御工业采购凭证。')
        .tooltip('§b右键：按权重抽取 S炮塔插件。')
        .tooltip('§7Normal / Expert / Master：1 / 4 / 9 个不同插件。')
        .tooltip('§c使用凭证会暴露采购坐标，并在 XYZ ±24 格内引来真菌截击。');

    // ======================================================
    // 2. 炮塔科技回收件
    // 由不需要的、不可正常合成的 S炮塔插件拆解获得。
    // 售货机配置只接受该物品换取原模组交易币。
    // ======================================================
    event.create('st_turret_recovery_scrap')
        .displayName('§7炮塔科技回收件')
        .texture('silence_s_defense_tower:item/precision_components2')
        .color(0, 0x7FA7A7)
        .tooltip('§7从废弃炮塔插件中拆出的可复用模块。')
        .tooltip('§e投入 S炮塔售货机可兑换交易币。')
        .tooltip('§8稀有插件拆解后会得到更多回收件。');

    // ======================================================
    // 3. 科技回收箱
    // 独立于原版售货机奖池，用于补充关闭“炮塔击杀科技掉落”与
    // “野生敌对炮塔”后不易获得的科技物品，降低抽卡挫败感。
    // ======================================================
    event.create('st_technology_recovery_crate')
        .displayName('§dS炮塔科技回收箱')
        .texture('silence_s_defense_tower:item/dice42')
        .color(0, 0xB26BFF)
        .glow(true)
        .tooltip('§7由回收交易币重新封装的旧式炮塔科技。')
        .tooltip('§d右键：随机获得 1 件回收科技。')
        .tooltip('§8奖池与原版售货机分离。');
});
