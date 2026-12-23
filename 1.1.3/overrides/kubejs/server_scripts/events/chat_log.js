// priority: 0
// 文件名: server_scripts/events/chat_log.js
// ==========================================
//      UDSD 玩家聊天独立日志 - 状态检查
// ==========================================
// v1.1.0 起，真正的聊天监听与文件写入由
// UDSD_Player_Chat_Logger JAR 直接监听 Forge ServerChatEvent 完成。
// 这样不会再依赖 KubeJS 对 java.io/java.nio 的 Class Filter 权限，
// 也不会因为 KJS 脚本回档/重载而漏记聊天。
//
// 输出文件：<服务器根目录>/logs/udsd-player-chat.log
// KJS 在这里仅负责启动时检查桥接是否存在、是否成功打开日志文件。

let UDSDChatLogBridge = null;

try {
    UDSDChatLogBridge = Java.loadClass('dev.udsd.chatbridge.ChatLogBridge');
    UDSDChatLogBridge.init();

    let ver = 'unknown';
    let path = 'logs/udsd-player-chat.log';
    let ready = false;
    try { ver = String(UDSDChatLogBridge.version()); } catch (e) {}
    try { path = String(UDSDChatLogBridge.logPath()); } catch (e) {}
    try { ready = Boolean(UDSDChatLogBridge.isReady()); } catch (e) {}

    if (ready) {
        console.info(`[UDSDChatLog] Forge 直连聊天日志已就绪，bridge=${ver} -> ${path}`);
    } else {
        console.error(`[UDSDChatLog] Chat Logger ${ver} 已加载，但日志文件未成功打开 -> ${path}`);
    }
} catch (e) {
    // 不影响服务器其它功能；真正的修复是安装 v1.1.0 JAR。
    console.error(`[UDSDChatLog] 未检测到 UDSD Player Chat Logger v1.1.0。聊天独立日志不可用。原因: ${e}`);
}
