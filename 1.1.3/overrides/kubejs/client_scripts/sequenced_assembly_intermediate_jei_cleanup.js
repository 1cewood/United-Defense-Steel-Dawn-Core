// 从 JEI 原料列表隐藏 Create 序列装配的 KJS 中间产物。
// 配方本身仍然保留，中间产物也仍会正常显示在序列装配的工序槽位中。
JEIEvents.hideItems(event => {
    event.hide(/^kubejs:incomplete_.*/);
    event.hide('kubejs:reusable_terraformer_sil_assembly');
});
