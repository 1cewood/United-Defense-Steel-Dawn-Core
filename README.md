# 統合防禦・鋼鐵晨曦
**United Defense: Steel Dawn** · [English](#english)

**1.1.3 正式版 · 12 月 23 日**　|　Minecraft 1.20.1　|　Forge 47.4.10

在真菌侵蝕的世界裏，守住基地只是第一步。你可以跟着任務書架設力場、帶隊深入淪陷區，或把工廠的剩餘物資交給戰地回收車，換取補給、降低威脅。出發前記得分工，撤離倒數結束時，只有身處有效範圍內的隊員才可以撤走。

本倉庫收錄整合包的遊戲邏輯、任務、建築、設定及配套修補程式。**遊玩請使用正式發佈包**。如要核對版本或自行組裝，請參閱 [1.1.3 開發及組裝指南](1.1.3/README.md)。[1.0.8](1.0.8/) 保留當時的腳本，供查閱舊版設計。

## 從哪裏開始閱讀

| 想了解的玩法 | 相關檔案 |
| --- | --- |
| 定居點如何影響威脅與前線襲擊 | [定居點判定](1.1.3/overrides/kubejs/server_scripts/events/homecheck.js) · [威脅系統](1.1.3/overrides/kubejs/server_scripts/events/00_threat_system.js) · [襲擊](1.1.3/overrides/kubejs/server_scripts/events/hit.js) |
| 真菌炮兵如何選擇目標，載具如何承受炮火 | [真菌戰鬥邏輯](1.1.3/overrides/kubejs/server_scripts/events/spore_entity_logic_enhancement.js) · [彈體碰撞](1.1.3/overrides/kubejs/startup_scripts/spore_artillery_projectile_guard.js) · [Paxi 資料包](1.1.3/overrides/config/paxi/datapacks/) |
| 如何預覽建築、部署工廠與回收物資 | [建築及鳴謝](1.1.3/BUILDINGS.md) · [戰術道具](1.1.3/overrides/kubejs/server_scripts/events/tactical_items_logic.js) · [富爾頓回收裝置](1.1.3/overrides/kubejs/server_scripts/events/fulton_recovery_device.js) |
| 如何安排生產、補給及遠征 | [任務章節](1.1.3/overrides/config/ftbquests/quests/chapters/) · [合成配方](1.1.3/overrides/kubejs/server_scripts/recipes/) · [終局之戰](1.1.3/overrides/kubejs/server_scripts/events/endgame.js) |

## 建築鳴謝

部分建築來自 **B 站（bilibili）UP 主「咸到老时变成鱼」**。感謝這位創作者的作品，亦感謝各模組、資源包及建築模板的作者。原有署名及授權聲明隨相關檔案保留。

## English

**United Defense: Steel Dawn** is a Minecraft 1.20.1 survival and base defence modpack for Forge 47.4.10. Build a supply network, fend off fungal artillery and lead expeditions into the Sporefield. Your team must hold the extraction zone long enough to bring the supplies home.

The [23 December snapshot](1.1.3/) includes KubeJS scripts, quests, structures, balance data, pack-specific mods, patch sources and a dependency inventory for both sides. See the [assembly guide](1.1.3/README.md#english) for required release files and offline tests. The [1.0.8 scripts](1.0.8/) remain available for comparison.

**Building credits** · Some builds are by Bilibili creator **咸到老时变成鱼**.
