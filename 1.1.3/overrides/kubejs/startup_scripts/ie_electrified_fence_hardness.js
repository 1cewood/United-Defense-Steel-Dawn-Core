// IE 通电铁丝网防御强化
// 普通钢装甲(T2)标准：硬度 4.0 / 爆炸抗性 25.0
// IE 1.20.1 中 razor_wire 是可接入 LV 电力并对接触者造成电击的栅栏类方块。

BlockEvents.modification(event => {
    const electrifiedFences = [
        'immersiveengineering:razor_wire'
    ];

    electrifiedFences.forEach(blockID => {
        event.modify(blockID, block => {
            block.destroySpeed = 4.0;
            block.explosionResistance = 25.0;
        });
    });
});
