// priority: 0
// 文件名: startup_scripts/endgame_items.js

StartupEvents.registry('item', event => {
    
    // 1. 终局之战启动信标 (绿色的下界之星)
    event.create('endgame_activator')
        .displayName('终局之战启动信标')
        .maxStackSize(64)
        .texture('minecraft:item/nether_star')
        .color(0, 0x55FF55) 
        .glow(true) // 附魔发光效果
        .rarity('rare') // 稀有品质
        .tooltip('§c▶ 右键定居点地面以启动【终局之战】')
        .tooltip('§7警告：一旦激活，防线将面临前所未有的恐怖袭击！');

    // 2. 终局阶段完成凭证 (银色的蜜脾)
    event.create('endgame_token')
        .displayName('终局阶段完成凭证')
        .maxStackSize(64)
        .texture('minecraft:item/honeycomb')
        .color(0, 0xC0C0C0)
        .glow(true)
        .rarity('uncommon') // 优秀品质
        .tooltip('§6▶ 完成终局之战阶段任务的奖励凭证')
        .tooltip('§7这是你在腥风血雨中守住防线的最好证明。');

    // 3. 最高统御之证 (金色的蜜脾)
    event.create('supreme_domination_certificate')
        .displayName('最高统御之证')
        .maxStackSize(64)
        .texture('minecraft:item/honeycomb')
        .color(0, 0xFFAA00)
        .glow(true) 
        .rarity('epic') // 史诗品质
        .tooltip('§d▶ 证明你的据点无懈可击的终极凭证')
        .tooltip('§8唯有在无尽战火中屹立不倒的防御者，方有资格持有此物。');
        
});