ServerEvents.recipes(event => {
    // 禁止合成 SBW 标靶，但保留物品本身及其他获取方式。
    event.remove({ id: 'superbwarfare:target_deployer' });
});
