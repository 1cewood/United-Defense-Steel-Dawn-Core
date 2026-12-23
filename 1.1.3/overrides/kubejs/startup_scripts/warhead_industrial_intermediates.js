// priority: 0
// SBW 弹头 / 40mm 榴弹工业产线专用中间产物
// 仅保留 Create 序列装配所必需的 transitional items。
// Mekanism 改用 Formulaic Assemblicator 直接自动化原有有序工作台配方，
// 因此不再注册任何 Mek 专用壳体 / 装填中间件。
StartupEvents.registry('item', event => {
    const items = {
        'incomplete_ap_head_industrial': '装配中的穿甲弹头',
        'incomplete_he_head_industrial': '装配中的高爆弹头',
        'incomplete_cm_head_industrial': '装配中的子母弹头',
        'incomplete_gs_head_industrial': '装配中的霰弹弹头',
        'incomplete_grenade_40mm_industrial': '装配中的40mm榴弹'
    };

    Object.entries(items).forEach(([id, name]) => {
        event.create(id)
            .displayName('§6' + name)
            .texture(`kubejs:item/${id}`)
            .tooltip('§8SBW 弹头 Create 序列装配过程件；不可作为通用弹头材料');
    });
});
