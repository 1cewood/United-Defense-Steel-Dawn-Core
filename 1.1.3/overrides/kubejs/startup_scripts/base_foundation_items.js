// priority: 0
// 文件名: startup_scripts/base_foundation_items.js
// 功能: 注册战术地基部署许可、生成器及序列装配中间产物
//
// 普通生成器使用单一材料。
// 钛系列生成器额外声明 alternateBlock，表示与同级钢装甲逐层交错。

const BASE_FOUNDATION_ITEMS = [
    {
        suffix: 'cinder_block',
        displayName: '水泥砖',
        targetBlock: 'alexscaves:cinder_block'
    },
    {
        suffix: 'daub_frame',
        displayName: '粗灰泥框架',
        targetBlock: 'supplementaries:daub_frame'
    },
    {
        suffix: 'sandbag',
        displayName: '沙袋',
        targetBlock: 'create_tank_defenses:sandbag'
    },
    {
        suffix: 'slag_brick',
        displayName: '矿渣砖',
        targetBlock: 'immersiveengineering:slag_brick'
    },
    {
        suffix: 'steel_armor_block',
        displayName: '钢装甲块',
        targetBlock: 'create_tank_defenses:steel_armor_block'
    },
    {
        suffix: 'washed_steel_armor_block',
        displayName: '水洗钢装甲块',
        targetBlock: 'create_tank_defenses:washed_steel_armor_block'
    },
    {
        suffix: 'steel_reinforced_armor_block',
        displayName: '钢强化装甲块',
        targetBlock: 'create_tank_defenses:steel_reinforced_armor_block'
    },
    {
        suffix: 'washed_steel_reinforced_armor_block',
        displayName: '水洗钢强化装甲',
        targetBlock: 'create_tank_defenses:washed_steel_reinforced_armor_block'
    },
    {
        suffix: 'steel_fortified_armor_block',
        displayName: '钢要塞装甲',
        targetBlock: 'create_tank_defenses:steel_fortified_armor_block'
    },
    {
        suffix: 'washed_steel_fortified_armor_block',
        displayName: '水洗钢要塞装甲',
        targetBlock: 'create_tank_defenses:washed_steel_fortified_armor_block'
    },
    {
        suffix: 'concrete',
        displayName: '混凝土',
        targetBlock: 'immersiveengineering:concrete'
    },
    {
        suffix: 'concrete_leaded',
        displayName: '镀铅混凝土',
        targetBlock: 'immersiveengineering:concrete_leaded'
    },
    {
        suffix: 'lab_block',
        displayName: '实验室瓷砖',
        targetBlock: 'spore:lab_block'
    },
    {
        suffix: 'lab_block1',
        displayName: '实验室地板',
        targetBlock: 'spore:lab_block1'
    },
    {
        suffix: 'lab_block2',
        displayName: '实验室地砖',
        targetBlock: 'spore:lab_block2'
    },
    {
        suffix: 'lab_block3',
        displayName: '实验室砖块',
        targetBlock: 'spore:lab_block3'
    },
    {
        suffix: 'block_refined_obsidian',
        displayName: '强化黑曜石',
        targetBlock: 'mekanism:block_refined_obsidian'
    },
    {
        suffix: 'obsidian',
        displayName: '黑曜石',
        targetBlock: 'minecraft:obsidian'
    },
    {
        suffix: 'bricks',
        displayName: '红砖',
        targetBlock: 'minecraft:bricks'
    },
    {
        suffix: 'scrap_metal',
        displayName: '废金属块',
        targetBlock: 'alexscaves:scrap_metal'
    },
    {
        suffix: 'scrap_metal_plate',
        displayName: '废金属镶板',
        targetBlock: 'alexscaves:scrap_metal_plate'
    },
    {
        suffix: 'end_stone',
        displayName: '末地石',
        targetBlock: 'minecraft:end_stone'
    },
    {
        suffix: 'titanium_armor_block',
        displayName: '钛装甲',
        targetBlock: 'create_tank_defenses:titanium_armor_block',
        alternateBlock: 'create_tank_defenses:steel_ocean_armor_block'
    },
    {
        suffix: 'washed_titanium_armor_block',
        displayName: '水洗钛装甲',
        targetBlock: 'create_tank_defenses:washed_titanium_armor_block',
        alternateBlock: 'create_tank_defenses:washed_steel_armor_block'
    },
    {
        suffix: 'titanium_reinforced_armor_block',
        displayName: '钛强化装甲',
        targetBlock: 'create_tank_defenses:titanium_reinforced_armor_block',
        alternateBlock: 'create_tank_defenses:steel_ocean_reinforced_armor_block'
    },
    {
        suffix: 'washed_titanium_reinforced_armor_block',
        displayName: '水洗钛强化装甲',
        targetBlock: 'create_tank_defenses:washed_titanium_reinforced_armor_block',
        alternateBlock: 'create_tank_defenses:washed_steel_reinforced_armor_block'
    },
    {
        suffix: 'titanium_fortified_armor_block',
        displayName: '钛要塞装甲',
        targetBlock: 'create_tank_defenses:titanium_fortified_armor_block',
        alternateBlock: 'create_tank_defenses:steel_ocean_fortified_armor_block'
    },
    {
        suffix: 'washed_titanium_fortified_armor_block',
        displayName: '水洗钛要塞装甲',
        targetBlock: 'create_tank_defenses:washed_titanium_fortified_armor_block',
        alternateBlock: 'create_tank_defenses:washed_steel_fortified_armor_block'
    },
    {
        suffix: 'packed_galena',
        displayName: '致密方铅矿',
        targetBlock: 'alexscaves:packed_galena'
    },
    {
        suffix: 'block_refined_glowstone',
        displayName: '强化荧石',
        targetBlock: 'mekanism:block_refined_glowstone'
    },
    {
        suffix: 'cemented_carbide_block',
        displayName: '硬质合金块',
        targetBlock: 'superbwarfare:cemented_carbide_block'
    },
    {
        suffix: 'industrial_iron_block',
        displayName: '工业铁块',
        targetBlock: 'create:industrial_iron_block'
    },
    {
        suffix: 'netherite_block',
        displayName: '下界合金块',
        targetBlock: 'minecraft:netherite_block'
    },
    {
        suffix: 'nethersteel_block',
        displayName: '下界钢块',
        targetBlock: 'createbigcannons:nethersteel_block'
    },
    {
        suffix: 'stone_bricks',
        displayName: '石砖',
        targetBlock: 'minecraft:stone_bricks'
    },
    {
        suffix: 'smooth_stone',
        displayName: '平滑石',
        targetBlock: 'minecraft:smooth_stone'
    }
];

StartupEvents.registry('item', event => {
    event.create('standard_tactical_foundation_deployment_license')
        .displayName('§7标准战术地基部署许可')
        .texture('alexscaves:item/polymer_plate')
        .color(0, 0x777777)
        .glow(true)
        .tooltip('§7标准型战术地基生成器的序列装配基础材料。');

    event.create('height_patch_tactical_foundation_deployment_license')
        .displayName('§b增高补丁型战术地基部署许可')
        .texture('alexscaves:item/polymer_plate')
        .color(0, 0x5E8FA3)
        .glow(true)
        .tooltip('§7增高补丁型战术地基生成器的序列装配基础材料。');

    event.create('cost_control_tactical_foundation_deployment_license')
        .displayName('§a成本控制型战术地基部署许可')
        .texture('alexscaves:item/polymer_plate')
        .color(0, 0x6F8F62)
        .glow(true)
        .tooltip('§7成本控制型战术地基生成器的序列装配基础材料。');

    BASE_FOUNDATION_ITEMS.forEach(entry => {
        let itemId = `tactical_foundation_generator_${entry.suffix}`;
        let incompleteId = `incomplete_tactical_foundation_generator_${entry.suffix}`;

        let created = event.create(itemId)
            .displayName(`§7战术地基生成器-${entry.displayName}`)
            .texture(`kubejs:item/${itemId}`)
            .glow(true)
            .maxStackSize(1)
            .tooltip('§7右键：处理当前 16×16 标准区块。')
            .tooltip('§7原有基岩不会被覆盖。')
            .tooltip('§7Y=65 至使用者当前高度将被清空。')
            .tooltip('§c一次性战术工程设备。');

        if (entry.alternateBlock) {
            created
                .tooltip(`§7主装甲：${entry.targetBlock}`)
                .tooltip(`§7隔离层：${entry.alternateBlock}`)
                .tooltip('§e两种装甲逐层交替，相邻区块的层序自动反转。');
        } else {
            created.tooltip(`§7从世界最低高度到 Y=64 填充：${entry.targetBlock}`);
        }

        event.create(incompleteId)
            .displayName(`§8装配中的战术地基生成器-${entry.displayName}`)
            .texture(`kubejs:item/${incompleteId}`)
            .maxStackSize(1)
            .tooltip('§8战术地基生成器序列装配中间产物。');

        let costControlItemId = `tactical_foundation_generator_cost_control_${entry.suffix}`;
        let costControlIncompleteId = `incomplete_tactical_foundation_generator_cost_control_${entry.suffix}`;

        let costControlCreated = event.create(costControlItemId)
            .displayName(`§a成本控制型战术地基生成器-${entry.displayName}`)
            .texture(`kubejs:item/${costControlItemId}`)
            .glow(true)
            .maxStackSize(1)
            .tooltip('§7右键：处理当前 16×16 标准区块。')
            .tooltip('§a成本控制：仅将 Y=0 至 Y=64 替换为地基。')
            .tooltip('§7Y<0 的方块不会被处理。')
            .tooltip('§7Y=65 至使用者当前高度将被清空。')
            .tooltip('§c一次性战术工程设备。');

        if (entry.alternateBlock) {
            costControlCreated
                .tooltip(`§7主装甲：${entry.targetBlock}`)
                .tooltip(`§7隔离层：${entry.alternateBlock}`)
                .tooltip('§e两种装甲逐层交替，相邻区块的层序自动反转。');
        } else {
            costControlCreated.tooltip(`§7地基材料：${entry.targetBlock}`);
        }

        event.create(costControlIncompleteId)
            .displayName(`§8装配中的成本控制型战术地基生成器-${entry.displayName}`)
            .texture(`kubejs:item/${costControlIncompleteId}`)
            .maxStackSize(1)
            .tooltip('§8成本控制型战术地基生成器序列装配中间产物。');


        let heightPatchItemId = `tactical_foundation_generator_height_patch_${entry.suffix}`;
        let heightPatchIncompleteId = `incomplete_tactical_foundation_generator_height_patch_${entry.suffix}`;

        let heightPatchCreated = event.create(heightPatchItemId)
            .displayName(`§b增高补丁型战术地基生成器-${entry.displayName}`)
            .texture(`kubejs:item/${heightPatchItemId}`)
            .glow(true)
            .maxStackSize(1)
            .tooltip('§7右键：处理当前 16×16 标准区块。')
            .tooltip('§b增高补丁：仅将 Y=65 至 Y=80 替换为地基。')
            .tooltip('§7不会清空 Y>80 的方块。')
            .tooltip('§c一次性战术工程设备。');

        if (entry.alternateBlock) {
            heightPatchCreated
                .tooltip(`§7主装甲：${entry.targetBlock}`)
                .tooltip(`§7隔离层：${entry.alternateBlock}`)
                .tooltip('§e两种装甲逐层交替，相邻区块的层序自动反转。');
        } else {
            heightPatchCreated.tooltip(`§7地基材料：${entry.targetBlock}`);
        }

        event.create(heightPatchIncompleteId)
            .displayName(`§8装配中的增高补丁型战术地基生成器-${entry.displayName}`)
            .texture(`kubejs:item/${heightPatchIncompleteId}`)
            .maxStackSize(1)
            .tooltip('§8增高补丁型战术地基生成器序列装配中间产物。');
    });
});
