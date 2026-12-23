// priority: 100
// 脑块开场适应态 Hohlfresser 的 multipart 首段保护。
//
// Spore 2.2.0j 的适应态需要 10 段身体。首段实体丢失时，原生 tick 会先得到一个
// 含 null 的重建数组，随后在调用 createSegments() 之前进入适应同步循环并空指针。
// 本保护只处理 UDSD 脑块脚本明确登记的 Hohlfresser，并在 LevelTick START（实体 tick 前）
// 使用 Hohlfresser/HohlMultipart 的公开 API 重建原版同构身体链。

if (!global.udsdArenaHohlfresserGuards) {
    global.udsdArenaHohlfresserGuards = {};
}

const UDSD_HOHL_GUARD_UUID = Java.loadClass('java.util.UUID');

function udsdHohlGuardCreateSegments(level, parent) {
    if (!level || !parent || !parent.isAlive()) return false;
    if (String(parent.type) !== 'spore:hohlfresser') return false;
    if (!parent.getAdaptation()) return false;
    if (parent.getChild()) return true;

    let segmentCount = 10;
    let previous = parent;
    let created = [];
    let mutationColor = Number(parent.getMutationColor());

    try {
        for (let i = 0; i < segmentCount; i++) {
            let part = level.createEntity('spore:hohlfresser_seg');
            if (!part) throw new Error('createEntity returned null at segment ' + i);

            part.setPosition(Number(parent.x), Number(parent.y), Number(parent.z));
            part.setParent(previous);
            part.setSize(1.0 - (i + 1) * 0.1);
            part.setColor(mutationColor);
            part.setVariant(Math.floor(Math.random() * 3));
            part.setIsTail(i === segmentCount - 1);

            if (previous === parent) parent.setChildId(part.uuid);
            else previous.setChildId(part.uuid);

            part.spawn();
            created.push(part);
            previous = part;
        }

        console.warn(
            `[UDSD][HohlfresserGuard] 已在实体 tick 前重建脑块强袭蠕虫身体链` +
            ` uuid=${parent.uuid} segments=${created.length}`
        );
        return created.length === segmentCount;
    } catch (e) {
        // 避免留下半条有效链；下一 tick 前可以再次完整重试。
        for (let i = 0; i < created.length; i++) {
            try { created[i].discard(); } catch (ignored) {}
        }
        try { parent.setChildId(null); } catch (ignored) {}
        console.error(
            `[UDSD][HohlfresserGuard] 脑块强袭蠕虫身体链重建失败 uuid=${parent.uuid}: ${e}`
        );
        return false;
    }
}

ForgeEvents.onEvent('net.minecraftforge.event.TickEvent$LevelTickEvent', function udsdHohlGuardLevelTick(event) {
    if (String(event.phase) !== 'START') return;

    let guards = global.udsdArenaHohlfresserGuards;
    if (!guards) return;
    let uuids = Object.keys(guards);
    if (uuids.length === 0) return;

    let level = event.level;
    if (!level || level.isClientSide()) return;
    let dimension = String(level.dimension);

    for (let i = 0; i < uuids.length; i++) {
        let uuidText = String(uuids[i]);
        let record = guards[uuidText];
        if (!record || String(record.dim || '') !== dimension) continue;

        let entity = null;
        try {
            entity = level.getEntity(UDSD_HOHL_GUARD_UUID.fromString(uuidText));
        } catch (ignored) {
            entity = null;
        }

        // null 也可能只是区块卸载，保留登记供下次加载继续保护。
        if (!entity) continue;
        if (!entity.isAlive() || String(entity.type) !== 'spore:hohlfresser') {
            delete guards[uuidText];
            continue;
        }

        try {
            if (entity.getAdaptation() && !entity.getChild()) {
                udsdHohlGuardCreateSegments(level, entity);
            }
        } catch (e) {
            console.error(
                `[UDSD][HohlfresserGuard] tick 前检查失败 uuid=${uuidText}: ${e}`
            );
        }
    }
});
