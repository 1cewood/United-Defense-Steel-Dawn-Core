# ⚙️ United Defense: Steel Dawn - Core Systems & Scripts

Welcome to the central nervous system of **[United Defense: Steel Dawn]**. This repository contains the core `KubeJS` server-side scripts that drive the custom gameplay loops, combat mechanics, and server performance optimizations of the modpack.

> 歡迎來到**《統合防禦·鋼鐵晨曦》**的中樞神經。本倉庫包含了驅動該整合包自研玩法循環、戰鬥機制以及伺服器效能最佳化的核心 `KubeJS` 伺服器端腳本。

---

### 🌟 Core Architectural Highlights (核心架構亮點)

#### 1. Performance-Driven Gameplay Engineering (效能驅動的玩法工程)
* **Scripts:** `homecheck.js`, `dailyjob.js`, `news.js`, `tactical_items_logic.js`
* **Highlight:** Designed entirely original core gameplay loops from scratch. The `homecheck` dynamic scanning algorithm was specifically engineered to balance gameplay depth with computational limits, ensuring smooth execution even on low-end hardware. Furthermore, existing mod APIs were repurposed (hacked) to create novel mechanics, such as tactical airstrikes and one-click base deployments.
* *(從零打造原創核心玩法循環。其中 `homecheck` 的動態掃描演算法針對運算瓶頸進行了嚴格最佳化，確保低配電腦亦能流暢運行。此外，透過對現有模組 API 的重利用與「Hack」，實現了戰術空襲與一鍵部署建築等非預期的新玩法。)*

#### 2. Telemetry-Based Server Optimization (基於測試的伺服器最佳化)
* **Scripts:** `run_body.js`, `clean.js`
* **Highlight:** Built upon extensive single-player and live server playtesting. These scripts implement anti-lag protocols and garbage collection logic to maintain Server Tick Rates (TPS) and ensure a seamless player experience during heavy automation.
* *(基於大量單機與線上伺服器遊玩測試所建立。這些腳本實裝了防卡頓協議與實體清理邏輯，以維持伺服器 TPS，確保在重度自動化場景下的極致遊玩體驗。)*

#### 3. Combat System Derivation & Rebalancing (戰鬥系統衍生與數值重構)
* **Scripts:** `hit.js`, `spore_entity_logic_enhancement.js`
* **Highlight:** Beyond simple numerical tweaks, these scripts introduce bespoke combat mechanics to complement the rebalanced data of the `Spore` and `SW` mods, transforming pure stat changes into deeply interactive gameplay experiences.
* *(不僅僅是修改數值，這些腳本為 `Spore` 孢子模組與 `SW` 卓越前線模組引入了量身定制的戰鬥機制，將單純的數據平衡轉化為具備深度的互動遊玩體驗。)*

#### 4. Complex Economy & Cross-Mod Integration (複雜經濟與跨模組整合)
* **Scripts:** `integrated_tech_and_recipes.js`, `spore_recipes_and_recycling.js`
* **Highlight:** Executed high-intensity cross-mod integration, resolving dependency conflicts and establishing a unified tech tree (especially surrounding Alex's Caves), enabling advanced "sequence-breaking" gameplay.
* *(執行高強度的跨模組聯動，解決依賴衝突並建立統一的科技樹（特別是圍繞 Alex 洞穴模組），為玩家提供具備策略性的「跳步」破局玩法。)*

#### 5. Agile Development & Asset Pragmatism (敏捷開發與資產實用主義)
* **Highlight:** Developed with zero budget and no dedicated artists. To maximize efficiency and focus on gameplay logic, all custom items were registered using procedurally dyed vanilla textures. This represents a calculated compromise between operational cost and rapid iteration.
* *(在零預算與無專職美術的限制下進行開發。為了將資源最大化集中於系統邏輯，所有自訂物品皆採用原版貼圖染色技術進行註冊。這體現了在開發成本與快速迭代之間的高效妥協與專案管理智慧。)*
