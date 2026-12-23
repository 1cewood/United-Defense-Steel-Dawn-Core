// EntityKJS 通常返回注册名，部分 Forge 实体暴露的是 EntityType 对象。
// 对象的 toString() 可能是翻译键，必须按注册表反查，不能当作物品 ID。
const UDSD_SPORE_ENTITY_TYPES = Java.loadClass('net.minecraftforge.registries.ForgeRegistries').ENTITY_TYPES;
global.udsdEntityTypeId = entity => {
    if (!entity) return '';
    let type = entity.type;
    if (type == null) return '';
    let id = String(type);
    if (id.indexOf(':') > 0) return id;
    let key = UDSD_SPORE_ENTITY_TYPES.getKey(type);
    return key == null ? '' : String(key);
};

// 统一判定：检测真菌生物是否带有任意等级 spore:frostbite。
// 调用点仅限普通受伤反击、普通死亡裂解/死亡污染等可被低温压制的追加机制；
// 晋升核心、Proto/Hive Tumor 固定死亡报复、竞技场与炮兵系统不调用本判定。
global.udsdSporeReactiveBlockedByFrostbite = entity => {
    if (!entity) return false;

    let type = global.udsdEntityTypeId(entity);
    if (!type.startsWith('spore:')) return false;

    try {
        return Boolean(
            entity.potionEffects &&
            entity.potionEffects.isActive('spore:frostbite')
        );
    } catch (ignored) {
        return false;
    }
};
