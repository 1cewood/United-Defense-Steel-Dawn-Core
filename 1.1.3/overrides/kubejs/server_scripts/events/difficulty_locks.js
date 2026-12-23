// priority: 0
// 文件名: server_scripts/difficulty_locks.js

// ==========================================
//          高阶科技/武器 限制名单配置
// ==========================================

// 难度2（专家/Expert）及以上才能使用的物品/方块ID
const EXPERT_RESTRICTED = [
    'spore:brain_remnants',
    'kubejs:xhg_center_token',
    'mekanismgenerators:fission_reactor_casing',
    'mekanismgenerators:fission_reactor_port',
    'mekanismgenerators:control_rod_assembly',
    'immersivepetroleum:hydrotreater_master',
    'immersivepetroleum:hydrotreater_dummy',
    'immersiveengineering:arc_furnace_dummy',
    'immersiveengineering:arc_furnace_master',
    'immersiveengineering:excavator_master',
    'immersiveengineering:excavator_dummy',
    'immersivepetroleum:pumpjack_dummy',
    'immersivepetroleum:pumpjack_master',
    'trading_floor:trading_depot',
    'minecraft:villager_spawn_egg',
    'minecraft:beacon',
    'mekanismgenerators:reactor_glass',
    'mekanism:modification_station',
    'createbigcannons:creative_autocannon_ammo_container',
    'mekanism:teleporter_frame',
    'mekanism:teleporter',
    'mekanism:quantum_entangloporter',
    'ae2:growth_accelerator',

    // Expert 专项科技：只锁关键设备，不再用整类前缀进行大面积封锁。
    'mekanism:digital_miner',
    'superbwarfare:blueprint_research_table',

    // S炮塔：维护 / 研究 / 实验设施属于高级防御工业。售货机仍保持开放。
    'silence_s_defense_tower:maintenance_station0',
    'silence_s_defense_tower:research_table',
    'silence_s_defense_tower:laborartory',

    // Spore：手术与培养属于 Expert 禁忌科技；CDU 明确保留在普通权限。
    'spore:surgery_table',
    'spore:incubator'
];

// 难度3（大师/Master）才能使用的物品/方块ID
const MASTER_RESTRICTED = [
    'mekanismgenerators:fusion_reactor_frame',
    'mekanismgenerators:fusion_reactor_port',
    'mekanismgenerators:fusion_reactor_controller',
    'kubejs:area_denial_device',
    'kubejs:non_combatant_barrier',
    'mekanism:antiprotonic_nucleosynthesizer',
    'mekanism:sps_port',
    'mekanism:sps_casing',
    'mekanism:supercharged_coil',

    // Master 专项许可：终局启动器与机械虫道。
    'kubejs:endgame_activator',
    'kubejs:mechanical_wormway_summoner'
];

// 创造储罐合法流体白名单
const VALID_CREATIVE_FLUIDS = [
    'alexscaves:acid',
    'minecraft:water',
    'minecraft:lava',
    'minecraft:milk',
    'create:honey',
    'immersiveengineering:concrete',
    'mekanism:heavy_water'
];

// ==========================================
//                 核心检测逻辑
// ==========================================

// 判断是否为 难度2 (专家) 级别的违禁品
function isExpertItem(id) {
    if (EXPERT_RESTRICTED.includes(id)) return true;
    return false;
}

// 判断是否为 难度3 (大师) 级别的违禁品
function isMasterItem(id) {
    return MASTER_RESTRICTED.includes(id);
}

function checkAccess(player, id) {
    if (!player) return true;

    let data = player.server.persistentData;

    // 第一次运行、存档里还没有这个字段时，默认开启科技锁
    if (!data.contains('difficultyLockEnabled')) {
        data.putBoolean('difficultyLockEnabled', true);
    }

    // 使用 NBT 原生布尔读取，避免 JS / Java 类型转换问题
    let isLockEnabled = data.getBoolean('difficultyLockEnabled');

    // 科技锁关闭，或者玩家是创造模式，则直接放行
    if (!isLockEnabled || player.isCreative()) {
        return true;
    }

    let diff = player.persistentData.difficultyLevel || 'normal';
    
    if (diff === 'normal') {
        if (isMasterItem(id)) {
            player.tell(Text.red(`⚠ 权限不足！该设备属于 [大师] 级战略科技，当前防区无权放置与使用。`));
            player.playSound('minecraft:block.note_block.bass');
            return false;
        }
        if (isExpertItem(id)) {
            player.tell(Text.red(`⚠ 权限不足！该设备需要区域难度达到 [专家] 或更高才能放置与使用。`));
            player.playSound('minecraft:block.note_block.bass');
            return false;
        }
    } else if (diff === 'expert') {
        if (isMasterItem(id)) {
            player.tell(Text.red(`⚠ 权限不足！该设备需要区域难度达到 [大师] 才能放置与使用。`));
            player.playSound('minecraft:block.note_block.bass');
            return false;
        }
    }
    return true;
}

const DIFFICULTY_LOCK_LAST_HELD_ITEM = {};

// Returns the required tier without sending chat messages or sounds.
function getDifficultyLockDeniedTier(player, id) {
    if (!player) return null;

    let data = player.server.persistentData;
    if (!data.contains('difficultyLockEnabled')) {
        data.putBoolean('difficultyLockEnabled', true);
    }

    if (!data.getBoolean('difficultyLockEnabled') || player.isCreative()) return null;

    let diff = player.persistentData.difficultyLevel || 'normal';
    if (diff === 'normal') {
        if (isMasterItem(id)) return 'master';
        if (isExpertItem(id)) return 'expert';
    } else if (diff === 'expert' && isMasterItem(id)) {
        return 'master';
    }

    return null;
}

// ==========================================
//              储罐检测核心逻辑
// ==========================================

// 【逻辑 A】检测与修复玩家手中的“物品储罐”
function checkAndFixTankItem(item, player) {
    if (!item || item.id !== 'mekanism:creative_fluid_tank') return false;

    let isInvalid = true;

    if (item.hasNBT() && item.nbt && item.nbt.mekData && item.nbt.mekData.FluidTanks) {
        let tanks = item.nbt.mekData.FluidTanks;
        if (tanks.length > 0 && tanks[0].stored && tanks[0].stored.FluidName) {
            let fluidName = String(tanks[0].stored.FluidName).replace(/["']/g, '');
            if (VALID_CREATIVE_FLUIDS.includes(fluidName)) {
                isInvalid = false; 
            }
        }
    }

    if (isInvalid) {
        item.nbt = {
            mekData: {
                FluidTanks: [{
                    Tank: 0,
                    stored: { Amount: 2147483647, FluidName: "minecraft:water" }
                }]
            }
        };
        if (player) {
            player.tell(Text.yellow("⚠ 警告：检测到非法创造流体储罐物品，已自动重置为无限水。"));
            player.playSound('entity.item.break', 1.0, 1.0);
        }
        return true;
    }
    return false;
}

// 【逻辑 B】检测与销毁摆放在世界中的“方块储罐” (取消了补偿机制)
function checkAndFixPlacedTank(block, player) {
    if (!block || block.id !== 'mekanism:creative_fluid_tank') return false;

    // 将整个方块的实体 NBT 转为文本串，全局扫描白名单流体关键字
    let nbtStr = String(block.entityData);
    let isValid = false;

    for (let fluid of VALID_CREATIVE_FLUIDS) {
        if (nbtStr.includes(fluid)) {
            isValid = true;
            break;
        }
    }

    // 如果方块内没有任何合法的流体关键字，直接拦截动作并销毁
    if (!isValid) {
        block.set('minecraft:air'); // 强行让该方块蒸发变为空气，清除所有 TileEntity 数据

        if (player) {
            player.tell(Text.red("⚠ 警告：试图交互非法的创造流体储罐！该方块已被强制销毁。"));
            player.playSound('entity.item.break', 1.0, 0.5);
        }
        return true;
    }
    return false;
}

// ==========================================
//                 事件拦截器
// ==========================================

// 切换主手物品时，仅提示一次当前难度不可使用；不增删玩家物品。
PlayerEvents.tick(event => {
    let player = event.player;
    if (!player) return;

    let playerKey = String(player.uuid);
    let heldItem = player.mainHandItem;
    let itemId = String(heldItem.id);
    let heldSignature = itemId + '|' + heldItem.getDisplayName().getString();
    if (DIFFICULTY_LOCK_LAST_HELD_ITEM[playerKey] === heldSignature) return;
    DIFFICULTY_LOCK_LAST_HELD_ITEM[playerKey] = heldSignature;

    if (player.isCreative() || player.isSpectator() || itemId === 'minecraft:air') return;

    let deniedTier = getDifficultyLockDeniedTier(player, itemId);
    if (!deniedTier) return;

    let tierName = deniedTier === 'master' ? '大师' : '专家';
    let warning = Text.red('⚠ 当前难度不可使用：');
    warning.append(heldItem.getDisplayName());
    warning.append(Text.red(`（需要 [${tierName}] 难度）`));
    player.setStatusMessage(warning);
});

PlayerEvents.loggedOut(event => {
    if (event.player) delete DIFFICULTY_LOCK_LAST_HELD_ITEM[String(event.player.uuid)];
});

// 1. 拦截方块放置
BlockEvents.placed(event => {
    let id = event.block.id;
    if (!checkAccess(event.player, id)) {
        event.cancel(); 
    }
});

// 2. 拦截方块交互 (右键点击方块)
BlockEvents.rightClicked(event => {
    let player = event.player;
    // 仅针对生存模式生效
    if (!player || player.isCreative() || player.isSpectator()) return;

    // 优先检查被右键点击的“世界方块”是不是非法储罐
    if (checkAndFixPlacedTank(event.block, player)) {
        event.cancel(); // 拦截交互动作
        return;
    }

    // 检查手持的“物品储罐”
    if (checkAndFixTankItem(event.item, player)) {
        event.cancel(); // 拦截交互动作
        return;
    }

    // 检查科技锁权限
    let id = event.block.id;
    if (!checkAccess(player, id)) {
        event.cancel();
    }
});

// 3. 拦截手持物品右键交互
ItemEvents.rightClicked(event => {
    let player = event.player;
    // 仅针对生存模式生效
    if (!player || player.isCreative() || player.isSpectator()) return;

    if (checkAndFixTankItem(event.item, player)) {
        event.cancel(); // 拦截交互动作
        return;
    }

    let id = event.item.id;
    if (!checkAccess(player, id)) {
        event.cancel();
    }
});

// 4.1 捡起物品时检测
ItemEvents.pickedUp(event => {
    let player = event.player;
    // 仅针对生存模式生效
    if (!player || player.isCreative() || player.isSpectator()) return;
    checkAndFixTankItem(event.item, player);
});

// 4.2 左键点击/敲击方块时检测
BlockEvents.leftClicked(event => {
    let player = event.player;
    // 仅针对生存模式生效
    if (!player || player.isCreative() || player.isSpectator()) return;

    // 优先检查被左键敲击的“世界方块”是不是非法储罐
    if (checkAndFixPlacedTank(event.block, player)) {
        event.cancel(); // 拦截破坏动作
        return;
    }

    // 检查手持物品
    checkAndFixTankItem(event.item, player);
});

// ==========================================
//               管理员指令注册
// ==========================================

ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;

    event.register(
        Commands.literal('UDSD')
            .then(Commands.literal('difficulty_lock')
                .requires(source => source.hasPermission(2))
                .then(Commands.literal('true')
                    .executes(ctx => {
                        let server = ctx.source.server;

                        server.persistentData.putBoolean('difficultyLockEnabled', true);

                        ctx.source.sendSuccess(
                            Text.green("✅ UDSD: 科技锁功能已 【开启】！"),
                            true
                        );

                        return 1;
                    })
                )
                .then(Commands.literal('false')
                    .executes(ctx => {
                        let server = ctx.source.server;

                        server.persistentData.putBoolean('difficultyLockEnabled', false);

                        ctx.source.sendSuccess(
                            Text.red("❌ UDSD: 科技锁功能已 【关闭】！"),
                            true
                        );

                        return 1;
                    })
                )
            )
    );
});
