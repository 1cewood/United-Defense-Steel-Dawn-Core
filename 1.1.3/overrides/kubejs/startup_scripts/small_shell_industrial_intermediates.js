// priority: 0
// 小口径炮弹工业产线中间产物（未实装旧版，registry id 直接按最终设计整理）
StartupEvents.registry('item', event => {
    event.create('primed_small_shell_propellant')
        .displayName('§6带有底火的小口径发射药')
        .texture('kubejs:item/primed_small_shell_propellant')
        .tooltip('§8由铜质药筒、发射药与底火组成的小口径炮弹通用装药组件');

    // Mekanism Combining 只有两路固体输入，因此先把“2铜锭 + 底火”做成一个铜壳，
    // 再与火药合并为最终的通用发射药。总材料仍严格等于 2铜锭 + 火药 + 底火。
    event.create('primed_small_shell_copper_casing')
        .displayName('§6已装底火的小口径铜壳')
        .texture('kubejs:item/primed_small_shell_copper_casing')
        .tooltip('§8Mekanism 小口径发射药流水线过程件');

    const incomplete = {
        'incomplete_small_shell_ap': '装配中的小口径穿甲弹',
        'incomplete_small_shell_he': '装配中的小口径高爆弹',
        'incomplete_small_shell_gs': '装配中的小口径霰弹',
        'incomplete_small_shell_aa': '装配中的小口径防空弹'
    };

    Object.entries(incomplete).forEach(([id, name]) => {
        event.create(id)
            .displayName('§6' + name)
            .texture(`kubejs:item/${id}`)
            .tooltip('§8机械动力小口径炮弹序列装配过程件');
    });
});
