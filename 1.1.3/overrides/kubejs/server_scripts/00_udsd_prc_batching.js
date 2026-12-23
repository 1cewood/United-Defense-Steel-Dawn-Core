// PRC 批量化规则（2026-10-22）。仅由显式替换的工业配方调用。
// 最大 8 倍，按 1/2/4/8 分档；慢培养、蒸汽互转等未调用本函数。
// 按用户要求，energyRequired 与 duration 均保留放大前原值。
global.udsdBatchPrcRecipe = function (recipe) {
    const cyclicGas = recipe.gasOutput &&
        recipe.gasInput.gas === recipe.gasOutput.gas &&
        recipe.gasInput.amount === recipe.gasOutput.amount;
    let limit = Math.min(8,
        Math.floor(32 / (recipe.itemInput.amount || 1)),
        Math.floor(5000 / recipe.fluidInput.amount));
    if (!cyclicGas) {
        limit = Math.min(limit, Math.floor(5000 / recipe.gasInput.amount));
        if (recipe.gasOutput) {
            limit = Math.min(limit, Math.floor(5000 / recipe.gasOutput.amount));
        }
    }
    if (recipe.itemOutput) {
        limit = Math.min(limit, Math.floor(64 / (recipe.itemOutput.count || 1)));
    }
    if (limit < 2) {
        throw new Error('PRC batch recipe exceeds input/output limits or cannot be doubled');
    }
    let batch = 1;
    while (batch * 2 <= limit) batch *= 2;

    recipe.itemInput.amount = (recipe.itemInput.amount || 1) * batch;
    recipe.fluidInput.amount *= batch;
    if (recipe.itemOutput) recipe.itemOutput.count = (recipe.itemOutput.count || 1) * batch;
    if (!cyclicGas) {
        recipe.gasInput.amount *= batch;
        if (recipe.gasOutput) recipe.gasOutput.amount *= batch;
    }

    return recipe;
};
