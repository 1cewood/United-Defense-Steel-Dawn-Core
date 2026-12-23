// =====================================================================================
// UDSD 运行时守卫（v1.0，2026-10-06）
// 作用：① 让 ServerEvents.tick 回调里的异常带上“脚本名 + JS 栈”，便于定位；
//       ② 提供“对来自 Java 的坐标/数值做安全取值”的工具函数，消除
//          Cannot invoke "Object.getClass()" because "obj" is null
//
// 这个 NPE 的成因（已在本地用同版本 Rhino 复现确认）：
//   Rhino 把“字段与同名方法并存”的 Java 成员包成 FieldAndMethods；
//   当该成员被读取、且其载体是一个“实例为 null 的带类型 Java 对象”时，
//   FieldAndMethods.getDefaultValue 会执行 field.get(null) → NPE。
//   1.20.1 里最典型的就是 Vec3：既有 double x/y/z 字段，又有 double x()/y()/z() 方法。
//
// 关键注意：这种“空壳对象”在 JS 里是 truthy，`if (!v)`、`v == null` 都挡不住它，
//   必须先用 try/catch 取值，再校验是否有限（Number.isFinite）。
//   普通 JS 字面量 {x,y,z}、KubeJS 包装对象（entity.x / player.x）不受影响，无需改动。
// =====================================================================================

// 把异常整理成一行可读文本（尽量带上 JS 脚本栈）
global.udsdErrDetail = function (err) {
    var out = String(err);
    try {
        if (err && typeof err.getScriptStackTrace === 'function') {
            out += ' | JS栈: ' + err.getScriptStackTrace();
        }
    } catch (ignored) {}
    try {
        if (err && err.rhinoException && typeof err.rhinoException.getScriptStackTrace === 'function') {
            out += ' | rhino: ' + err.rhinoException.getScriptStackTrace();
        }
    } catch (ignored) {}
    try {
        if (err && err.stack) out += ' | stack: ' + err.stack;
    } catch (ignored) {}
    return out;
};

// ServerEvents.tick 回调异常诊断：只记录，不改行为（记录后原样抛出，KubeJS 仍会照旧记录）
global.udsdLogTickError = function (scriptName, err) {
    console.error('[UDSD][TickDiag] ServerEvents.tick 回调异常 script=' + scriptName + ' :: ' + global.udsdErrDetail(err));
};

// 安全数值取值；异常或非有限值时返回 fallback
global.udsdSafeNumber = function (value, fallback) {
    try {
        var n = Number(value);
        return isFinite(n) ? n : fallback;
    } catch (err) {
        if (!global.udsdSafeNumberWarned) {
            global.udsdSafeNumberWarned = true;
            console.error('[UDSD][Guard] 数值取值失败（已兜底）: ' + global.udsdErrDetail(err));
        }
        return fallback;
    }
};

// 安全坐标取值：适用于 Java Vec3 / KubeJS 包装对象 / JS 对象
// 返回 { x, y, z }（均为有限数）或 null；绝不抛异常
global.udsdSafeVec3 = function (v) {
    try {
        if (v === null || v === undefined) return null;
        var x = Number(v.x), y = Number(v.y), z = Number(v.z);
        if (!(isFinite(x) && isFinite(y) && isFinite(z))) return null;
        return { x: x, y: y, z: z };
    } catch (err) {
        if (!global.udsdSafeVec3Warned) {
            global.udsdSafeVec3Warned = true;
            console.error('[UDSD][Guard] 坐标取值失败（已兜底）: ' + global.udsdErrDetail(err));
        }
        return null;
    }
};

// 安全单位方向向量：入参是 Java Vec3 时同样受保护；横向长度为 0 时返回 null
global.udsdSafeLookXZ = function (v) {
    var p = global.udsdSafeVec3(v);
    if (!p) return null;
    var len = Math.sqrt(p.x * p.x + p.z * p.z);
    if (!isFinite(len) || len <= 0.001) return null;
    return { x: p.x / len, z: p.z / len };
};
