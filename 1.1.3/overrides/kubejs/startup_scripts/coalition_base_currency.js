// priority: 0
// 联合基地货币、伪币、铸模与代币块。
// [DSH-Agent] 2026-09-24 改1次 —— 提醒：本文件用 KubeJS 注册的**方块**同样已加入 Create 扳手回收标签
//   （`create:wrench_pickup`）。以后新增方块时请重跑 `node kubejs/docs/generate_kubejs_block_tag.js`，
//   或在该标签 JSON 的 values 里手工补一行。
//   Reminder: after registering a new block here, re-run `node kubejs/docs/generate_kubejs_block_tag.js`.

StartupEvents.registry('item', event => {
    event.create('coalition_base_token')
        .displayName('§f联合基地代币')
        .maxStackSize(64)
        .texture('minecraft:item/emerald')
        .color(0, 0x8A8F98)
        .glow(true)
        .tooltip('§7使用某种特殊合金制作的战时货币')
        .tooltip('§7非常坚韧，比他的持有者更为耐久');

    event.create('coalition_base_counterfeit_token')
        .displayName('§8联合基地假币')
        .maxStackSize(64)
        .texture('minecraft:item/emerald')
        .color(0, 0x707070)
        .tooltip('§c持有该物品本身被视为反人类罪')
        .tooltip('§7就连真菌都看得出来这是假的');

    event.create('coalition_base_token_mold')
        .displayName('§8联合基地代币铸模')
        .maxStackSize(1)
        .texture('minecraft:item/emerald')
        .color(0, 0x101010)
        .tooltip('§6联合基地核心财产')
        .tooltip('§7据说只有一个');
});

StartupEvents.registry('block', event => {
    event.create('coalition_base_token_block')
        .displayName('§7联合基地代币块')
        .mapColor('metal')
        .soundType('metal')
        .hardness(5.0)
        .resistance(12.0)
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .textureAll('minecraft:block/emerald_block')
        .color(0, 0x8A8F98);
});
