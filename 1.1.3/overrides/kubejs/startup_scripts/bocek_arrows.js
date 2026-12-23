// priority: 0
// BOCEK 专用箭矢：复用原版箭贴图并通过 KubeJS 着色区分。

const UDSD_BOCEK_ARROW_ITEMS = [
    {
        id: 'modern_arrow',
        name: '现代箭',
        color: 0x8FA9B8,
        tooltip: '§7BOCEK 专用通用箭矢。'
    },
    {
        id: 'carbon_reinforced_arrow',
        name: '碳素强化箭',
        color: 0x39434A,
        tooltip: '§7高强度碳素箭体，拥有更高伤害与弹速。'
    },
    {
        id: 'tungsten_boosted_arrow',
        name: '钨合金助推箭',
        color: 0xB07A32,
        tooltip: '§7重型高穿甲箭矢，弹速较低且射击扰动巨大。'
    },
    {
        id: 'depleted_uranium_arrow',
        name: '贫铀箭',
        color: 0x6F8F3D,
        tooltip: '§7高伤害重型箭矢，具有极高爆头倍率。'
    },
    {
        id: 'lead_heavy_boosted_arrow',
        name: '铅重头助推箭',
        color: 0x59616A,
        tooltip: '§7极慢速重型箭矢，以高基础伤害换取弹道性能。'
    },
    {
        id: 'lightweight_titanium_reinforced_arrow',
        name: '轻质钛钢强化箭',
        color: 0xB7D9E8,
        tooltip: '§7由轻质钛钢强化的高速碳素箭。'
    },
    {
        id: 'charged_crystal_arrow',
        name: '充能水晶箭',
        color: 0x8FE7F2,
        tooltip: '§7以充能赛特斯石英作为箭头的能量箭矢。'
    },
    {
        id: 'charged_redstone_crystal_arrow',
        name: '充能红石水晶箭',
        color: 0xEF4058,
        tooltip: '§7以充能红石水晶作为箭头的高伤害能量箭矢。'
    },
    {
        id: 'annihilation_arrow',
        name: '湮灭箭',
        color: 0xC96BFF,
        tooltip: '§5以反物质弹丸为箭头的终局湮灭箭矢。'
    },
    {
        id: 'high_explosive_arrow',
        name: '高爆箭',
        color: 0xE47A37,
        tooltip: '§7命中实体或方块时爆炸，腰射降低单枚爆炸伤害。'
    },
    {
        id: 'deep_freeze_arrow',
        name: '强冷箭',
        color: 0x85CBFF,
        tooltip: '§7瞄准命中：冻伤 VI（10 秒）。腰射命中：冻伤 I（2 秒）。'
    },
    {
        id: 'corrosive_arrow',
        name: '酸蚀箭',
        color: 0x95BB43,
        tooltip: '§7瞄准命中：盔甲腐蚀 VI（60 秒）。腰射命中：盔甲腐蚀 II（15 秒）。'
    },
    {
        id: 'shock_arrow',
        name: '电击箭',
        color: 0xF5DD58,
        tooltip: '§7瞄准命中：电击 VI（60 秒）。腰射命中：电击 II（15 秒）。'
    },
    {
        id: 'trauma_arrow',
        name: '创伤箭',
        color: 0xC65B58,
        tooltip: '§7瞄准命中：创伤 II（120 秒）。腰射命中：创伤 I（12 秒）。'
    },
    {
        id: 'smoke_arrow',
        name: '烟雾箭',
        color: 0x909996,
        tooltip: '§7每枚弹体在落点释放烟雾。直击施加黑暗：瞄准 60 秒，腰射 6 秒。'
    },
    {
        id: 'mine_arrow',
        name: '布雷箭',
        color: 0x788347,
        tooltip: '§7命中任意方块面布雷。瞄准部署 TM-62，腰射部署 BLU-43。'
    },
    {
        id: 'jungle_beast_beacon_arrow',
        name: '丛林猛兽信标箭',
        color: 0x658C44,
        throwable: true,
        tooltip: '§7瞄准召唤撼地龙，腰射召唤阔鼻迅猛龙。恐龙归射手所有，受附近同类数量限制。'
    },
    {
        id: 'deep_sea_guard_beacon_arrow',
        name: '深海卫队信标箭',
        color: 0x39899E,
        throwable: true,
        tooltip: '§7瞄准召唤一名深潜者法师和两名骑士。腰射每枚命中有 50% 概率召唤一名深潜者。敌对声望下召出的卫队会攻击你。'
    }
];

StartupEvents.registry('item', event => {
    UDSD_BOCEK_ARROW_ITEMS.forEach(arrow => {
        const item = event.create(arrow.id)
            .displayName(arrow.name)
            .texture('minecraft:item/arrow')
            .color(0, arrow.color)
            .maxStackSize(64)
            .tooltip(arrow.tooltip);

        if (arrow.throwable) {
            item.tooltip('§7按住右键蓄力，松开手投。命中时按瞄准射击结算召唤。')
                .useAnimation('spear')
                .useDuration(() => 72000)
                .use(() => true)
                .releaseUsing((stack, level, player, remaining) => {
                    global.udsdThrowBocekBeaconArrow(stack, level, player, stack.getUseDuration() - remaining);
                });
        }

        event.create(`incomplete_${arrow.id}`)
            .displayName(`加工中的${arrow.name}`)
            .texture('minecraft:item/arrow')
            .color(0, arrow.color)
            .maxStackSize(64)
            .tooltip('§8BOCEK 箭矢序列装配中间产物。');
    });
});
