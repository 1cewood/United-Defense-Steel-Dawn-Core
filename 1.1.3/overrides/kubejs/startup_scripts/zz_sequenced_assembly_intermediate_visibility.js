// Create 序列装配中间产物只用于流水线内部流转，不应作为可直接取用的物品展示。
// 使用命名规则统一覆盖所有 kubejs:incomplete_*，其中包括三类战术地基生成器的中间产物。
// reusable_terraformer_sil_assembly 是现有唯一未使用 incomplete_ 前缀的 KJS 过渡物。
StartupEvents.modifyCreativeTab('kubejs:tab', event => {
    event.remove(/^kubejs:incomplete_.*/);
    event.remove('kubejs:reusable_terraformer_sil_assembly');
});
