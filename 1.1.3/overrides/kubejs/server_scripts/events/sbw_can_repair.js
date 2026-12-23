
ServerEvents.tags('entity_type', event => {
    //卓越前线维修工具额外修复列表
    //向标签中添加实体
    event.add('superbwarfare:can_repair', 'silence_s_defense_tower:healing_pylon_level1')
    event.add('superbwarfare:can_repair', 'silence_s_defense_tower:healing_pylon_level2')
    event.add('superbwarfare:can_repair', 'silence_s_defense_tower:healing_pylon_level3')
    event.add('superbwarfare:can_repair', 'silence_s_defense_tower:healing_pylon_level4')
    // 从标签中移除实体
    //event.remove('superbwarfare:can_repair', 'minecraft:iron_golem')
})
