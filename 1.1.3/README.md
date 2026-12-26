# 1.1.3 開發及組裝指南

**12 月 26 日正式版** · Minecraft 1.20.1 · Forge 47.4.10 · [English](#english)

## 12 月 26 日更新

今次更新涵蓋每日任務、定居點判定、襲擊及終局之戰，並修訂機械動力、通用機械和管理員指令的任務書內容。[指令速查](overrides/config/ftbquests/quests/chapters/udsd_command_reference.snbt)補充了 `/UDSD endgame_stop` 和 `/UDSD admin_data_repair` 的用法。

新增[守護者索敵相容性修正](overrides/kubejs/startup_scripts/spore_protector_sbw_seek_guard.js)，避免 Spore 守護者在客戶端觸發 SBW 的目標搜尋。更新後請完整重啟客戶端。

## 版本及目錄

- [overrides/kubejs](overrides/kubejs/) 包含 166 份伺服器腳本、85 份啟動腳本、6 份客戶端腳本，以及配套的資源和資料。
- [任務書](overrides/config/ftbquests/quests/chapters/) 有 31 章。[建築及鳴謝](BUILDINGS.md)列出藍圖、遺跡和預覽設定的位置。
- [Paxi](overrides/config/paxi/) 有 9 個 ZIP 資料包、1 個目錄資料包和 4 個資源包。檔名含 `1.1.2` 的 SBW 及龍之崛起資料包仍然有效。
- 本版採用**淪陷區 1.3.0**。真菌地表植被由 [udsd_spore_ground_foliage_1.1.3.zip](overrides/config/paxi/datapacks/udsd_spore_ground_foliage_1.1.3.zip) 控制。
- [patches](patches/) 保留相應的修補程式源碼、工具及測試。部分開發工具需要原有的 Windows 工作目錄、舊版輸入 JAR、Forge 程式庫或獨立測試世界。下方組裝步驟直接使用已編譯的正式版檔案。

## 依賴清單

[dependencies.json](dependencies.json) 記錄每個依賴的相對路徑、SHA-256、來源，以及伺服器是否需要。客戶端使用 195 個模組，伺服器使用其中 158 個。兩端共用的設定、腳本和藍圖只存放一份。

| 來源 | 客戶端 | 伺服器 | 取得方式 |
| --- | ---: | ---: | --- |
| `index` | 172 個模組及 2 個資源包 | 138 個模組 | 客戶端按 [Modrinth 索引](modrinth.index.json)下載，伺服器從正式版 ZIP 讀取 |
| `repository` | 16 個模組 | 14 個模組 | [整合包自製模組](overrides/mods/) |
| `release` | 7 個模組 | 6 個模組 | 從對應的正式版 ZIP 讀取，包括經修訂的 Ruins |

## 組裝

先用 Git 複製本倉庫，進入 `1.1.3` 目錄。使用 Python 3.11 或以上版本，把下列輸入檔名換成你持有的 12 月 26 日正式版 ZIP 路徑。每次只需準備相應一端的 ZIP。

```sh
python assemble.py client client-release.zip Steel-Dawn-1.1.3.mrpack
python assemble.py server server-release.zip Steel-Dawn-1.1.3-server.zip
```

[組裝工具](assemble.py)會讀取 Git 追蹤的覆蓋檔，並核對要封裝的模組雜湊值。輸出檔名必須尚未使用。工具不會連線或修改原有 ZIP。

- **客戶端**　把輸出的 `.mrpack` 匯入支援該格式及索引下載來源的啟動器。更新前請先備份存檔，並用獨立實例測試。
- **伺服器**　先在獨立目錄安裝指定版本的 Forge 伺服器，再解壓縮輸出的覆蓋包。原版啟動腳本使用 Java 21。請自行審閱 Minecraft EULA。倉庫不包含遊戲本體、程式庫或 EULA 接受記錄。
- **連線設定**　[server.properties.example](server/server.properties.example) 保留發佈版的 `online-mode=false` 和 `white-list=false`，只供對照。啟動前請按部署環境設定身分驗證、白名單和連接埠。工具不會把範例自動套用到伺服器。

### 公開副本與發佈版的差異

公開副本剔除了啟動器設定、玩家與伺服器記錄、裝置指紋、快取、過期任務備份及已停用的模組。投影模組的本機絕對路徑已改為相對路徑。Ruins 模板內的擁有人識別碼已換成代用值，同一擁有人仍使用相同的值。這些改動只適用於公開副本，重新組裝的 ZIP 雜湊值會與原檔不同。

### 離線測試

在本目錄用 Node.js 24 執行以下測試，檢查建築領地、遠征撤離及富爾頓回收邏輯。測試使用模擬世界，毋須載入存檔。

```sh
node --test patches/building_claims/offline.test.cjs patches/evac_fulton/offline.test.cjs
```

## English

The 26 December build updates daily missions, settlement checks, raids, the endgame and quest guidance. Restart the client to load the new Spore Protector targeting fix for SBW.

Clone the repository with Git and run the commands above from `1.1.3` using Python 3.11 or later. Supply the original 26 December release ZIP for the selected side. The client build includes 23 bundled mods. Its launcher resolves the remaining 172 mods and two resource packs from the index. The server overlay includes all 158 server mods and requires a separate Forge 47.4.10 installation. Review the EULA and configure authentication before starting the server. The sample properties retain offline mode and are never applied automatically.

The public snapshot removes machine-specific data and replaces ownership identifiers in Ruins templates. Rebuilt archives will differ from the originals. The Node.js tests cover claims, extraction and Fulton recovery with simulated game objects.
