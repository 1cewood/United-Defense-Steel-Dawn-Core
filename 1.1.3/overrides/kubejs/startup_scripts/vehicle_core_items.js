// 文件名: startup_scripts/vehicle_core_items.js
// 载具工业核心物品注册
//
// 暂时复用 Minecraft 原版 echo_shard 贴图，并对不同核心进行染色。
// 后续替换正式贴图时，只需要替换这里的 texture/model 定义，不影响物品 ID 和配方。

StartupEvents.registry('item', event => {
    const vehicleCores = [
        {
            id: 'fire_control_core',
            name: '火控核心',
            color: '#E36F3D',
            rarity: 'uncommon',
            tooltip: '用于现代载具的弹道计算、火控与武器联动'
        },
        {
            id: 'ai_targeting_core',
            name: 'AI索敌核心',
            color: '#48E0D1',
            rarity: 'rare',
            tooltip: '用于无人炮塔的自动识别、索敌与射击控制'
        },
        {
            id: 'stabilizer_core',
            name: '武器稳定核心',
            color: '#A7B5C5',
            rarity: 'uncommon',
            tooltip: '用于现代炮塔、火炮与机炮的姿态稳定系统'
        },
        {
            id: 'radar_core',
            name: '雷达核心',
            color: '#59D875',
            rarity: 'rare',
            tooltip: '用于防空、预警与远程目标搜索系统'
        },
        {
            id: 'avionics_core',
            name: '航电核心',
            color: '#5E8DFF',
            rarity: 'rare',
            tooltip: '用于现代飞机和直升机的航电与任务计算系统'
        },
        {
            id: 'power_management_core',
            name: '能源管理核心',
            color: '#FFD34E',
            rarity: 'rare',
            tooltip: '用于高功率能源武器与复杂载具的供能管理'
        }
    ];

    vehicleCores.forEach(core => {
        event.create(core.id)
            .displayName(core.name)
            .maxStackSize(64)
            .rarity(core.rarity)
            .textureJson({
                layer0: 'minecraft:item/echo_shard'
            })
            .color(0, core.color)
            .tooltip(`§7${core.tooltip}`)
            .tooltip('§8载具工业关键组件');
    });
});
