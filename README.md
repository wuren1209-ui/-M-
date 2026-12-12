# LINEAGE LEGACY — 傳說的繼承者

2.5D 經典韓系離線單機 MMORPG（Phaser 3 + React + TypeScript + Vite + IndexedDB + PWA）。

## 核心特色
- **五大固定職業**：騎士、精靈、法師、黑暗妖精、聖騎士（原創職業，含神聖護盾與 52 級「永冬君王的傳承」）。
- **完整技能與數值系統**：每職業 15 種專屬技能（共 75 種）、3D6 初始能力骰子（總和 75、單項 7~20）、51 級起自由配點（單項上限 35）、統一 `GameBalanceConfig` 與 `CombatSystem`。
- **裝備、強化與收藏**：超過 160 件原創裝備（12 欄位、6 品質）、安全強化與祝福卷軸、鎖定與自動販賣白/黑名單。
- **變身與魔法娃娃**：獨立每日 10 次免費單抽（台灣時間 00:00 重置）、300 鑽單抽、2700 鑽 10+1 抽、圖鑑收藏加成與公開機率。
- **20 張原創地圖與 95 種怪物**：60 一般怪物、15 精英怪物、10 區域 BOSS、5 世界 BOSS、5 隱藏 BOSS。
- **自動掛機與離線收益**：10 狀態機 + A* 尋路 + 卡點脫困；離線收益最高 12 小時批次模擬結算。
- **99 級與 10 次轉生**：保留核心養成並套用經驗倍率 `M(n) = min(1 + 0.2n, 3)`。
- **單機模擬 PK 與競技場**：本機 NPC 對手與模擬排行榜。
- **管理者測試面板**：在遊戲對話欄輸入 `Whosyourdaddy` 開啟（支援測試隔離模式）。

## 本機啟動方式

```bash
npm install
npm run dev
```

建置正式版與預覽：

```bash
npm run build
npm run preview
```

執行核心邏輯與數值平衡測試：

```bash
npm run test:core
```

## HTTPS 部署與 PWA 離線安裝說明
1. 執行 `npm run build` 產生 `dist/` 靜態網站目錄。
2. 將 `dist/` 部署至任何支援 **HTTPS** 的靜態網站託管服務（如 Cloudflare Pages、GitHub Pages、Netlify、Vercel 或自架 Nginx HTTPS）。
3. **重要提醒**：不可直接以 `file://` 開啟 `index.html`，瀏覽器安全規範僅允許在 `https://` 或 `http://localhost` 環境下註冊 Service Worker（`public/sw.js`）與啟用完整 PWA 離線啟動。
4. 首次於支援的瀏覽器（Chrome / Edge / Android Chrome / iOS Safari）開啟並載入快取後，點擊「安裝應用程式 / 加入主畫面」，即可於完全無網路環境下啟動並透過 IndexedDB 永久保存進度。

## 素材授權紀錄
- 角色、怪物、BOSS、地圖物件精靈圖目前採用本專案原創之程序化 Canvas 生成架構（標記為 `[PLACEHOLDER_ASSET_PACK]`，位於 `src/game/graphics/ProceduralSprites.ts`），可隨時替換為外部授權圖集。
- PWA 圖示（`public/icons/icon-192.svg`、`public/icons/icon-512.svg`）為本專案原創 SVG 向量圖示，無使用任何第三方受著作權保護之資產。
