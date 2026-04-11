// ======================================================
// 文件名: register_mek_geode.js (Startup脚本)
// 作用: 注册可食用的酸蚀晶簇
// ======================================================
StartupEvents.registry('item', event => {
    event.create('acid_etched_geode')
        .displayName('§b酸蚀孢子晶簇') // 浅蓝色名字
        .tooltip('§7经过HCL酸洗后的硬化晶簇')
        .tooltip('§7咬碎了就像跳跳糖')
        .tooltip('§7等等，你在干什么？')
        .texture('minecraft:item/amethyst_shard') // 材质：紫水晶碎片
        .color(0, 0x00BFFF) // 染色：深天蓝 (Deep Sky Blue)
        
        // --- 食物属性 ---
        .food(food => {
            food.hunger(1)           // 1点 = 半个鸡腿
            food.saturation(0.1)     // 极低的饱和度
            food.fastToEat()         // 快速食用 (海带/干草速度)
            food.alwaysEdible()      // 随时可吃 (哪怕满血也能吃来回血/拿经验)
            
            // 吃完后的回调函数：给经验
            food.eaten(ctx => {
                // Minecraft 0级升1级需要7点经验
                ctx.player.giveExperiencePoints(7);
                // 播放一个经验球的声音助兴
                ctx.player.playSound('minecraft:entity.experience_orb.pickup');
            });
        });
});