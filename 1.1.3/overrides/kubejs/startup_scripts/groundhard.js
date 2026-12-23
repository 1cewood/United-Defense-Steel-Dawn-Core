// priority: 0
// 文件名: tougher_ground.js
// ⚠️ 必须放在 kubejs/startup_scripts/ 文件夹内，重启游戏生效！

BlockEvents.modification(event => {
    // 目标抗性：9.0 (高于原版石头，低于黑曜石)
    // 如果你想要完全防炸，可以改成 1200 (等同于黑曜石)
    const TARGET_RESISTANCE = 9.0;

    // 要强化的地表方块列表
    // (已按你的要求排除了 minecraft:dirt 泥土)
    const groundBlocks = [
        'minecraft:grass_block', // 草方块
        'minecraft:podzol',      // 灰化土
        'minecraft:mycelium',    // 菌丝
        'minecraft:dirt_path',   // 土径
        'minecraft:coarse_dirt', // 砂土
        'minecraft:sand',        // 沙子
        'minecraft:red_sand',    // 红沙
        'minecraft:gravel',      // 沙砾
        'minecraft:clay'         // 粘土
    ];

    groundBlocks.forEach(id => {
        event.modify(id, block => {
            block.explosionResistance = TARGET_RESISTANCE;
        });
    });
});