# PoE2 Buddy 繁中版 · Classic

為使用繁體中文的《流亡黯道 2》玩家製作的 Windows 工具。保留原版主畫面和地圖回顧，加入繁中掉落辨識與可拖曳的收益浮窗。

[下載 Windows x64 測試版](../../releases/tag/v1.0.1) · [使用與建置說明](README-ZH.md) · [上游文件](README.upstream.md)

## 1.0.1 · 繁中掉落辨識修正

- 地面標籤和滑鼠提示同時顯示時，同名繁中物品只計一次。若標籤寫有數量，採用畫面中最高的明示數量。
- 排除背包、倉庫和獨立提示框。前後兩次辨識都出現背包面板時，略過中間一次的孤立名稱。
- 已有紀錄不會重算。同時掉落多件同名散件時可能少計，畫面只讀到名稱時仍可能誤計。離開視野超過 12 秒後再次出現，同一件物品可能重新計入。

## 收益浮窗

![收益浮窗，使用模擬資料](docs/classic/classic-hud.png)

本圖收益與今日累計以神聖石（D）顯示。圖中是模擬資料。浮窗會輪播掉落明細，點選「移動浮窗」即可調整位置，鎖定後滑鼠可穿透。

## 地圖回顧

![地圖回顧設定，使用模擬資料](docs/classic/classic-screen.png)

## 開始使用

1. 先從系統匣結束舊版。免安裝版請完整解壓後執行 PoE2-Buddy-ZH.exe，勿直接從壓縮檔啟動。
2. 到「一般設定」確認 Client.txt，然後開啟「地圖回顧」，選擇門檻、同步過濾器 S 級及是否錄影。已設定者可用「重新設定」。若要追蹤較便宜的通貨，請降低門檻或逐行指定名稱。
3. 按「移動浮窗」預覽，按住面板拖動後按「鎖定」。鎖定後點擊穿透，位置保存於本機。預覽資料不記帳。右上角可關閉浮窗。
4. 遊戲在前景並進入新地圖後，浮窗顯示符合條件的掉落。同類合併，每頁五種，自動輪播。今日依本地時間午夜切換，按掉落時間歸屬，包含尚未結束的本圖。金額為掉落時估價總和，無每小時收益，不扣成本，未定價不計金額。
5. Windows 螢幕文字辨識只看畫面上可見的標籤，可能漏讀、重複或誤認，未拾取也可能計入。建議無邊框視窗模式。行情取自 poe.ninja，行情快取 15 分鐘，地圖追蹤清單通常在進圖時檢查 30 分鐘有效期，離線可能沿用舊資料。不同賽季或角色的當日紀錄未分開。

## 建置

依序執行 npm ci、npm run typecheck、npm test、npm run build。以 RUNTIME_DIR 指向 Electron 45.7.0 win32-x64 目錄，NSISDIR 指向含 Bin/makensis.exe 的 NSIS 目錄，執行 npm run local:win。輸出位於 release/classic-1.0.1。授權請見 LICENSE-Buddy.txt 及 assets/zh-items-LICENSE.txt。

## 版本與授權

由 Breynald 維護的社群版本，基於 [Camyana 的 PoE2 Buddy v0.1.20](https://github.com/Camyana/poe2-price-checker/tree/39dbe781a858e216156688065a1065c5cc80eb8f)。請參閱 [MIT 授權](LICENSE-Buddy.txt) 和 [ExileAppraiser 物品名稱資料授權](assets/zh-items-LICENSE.txt)。

此測試版未簽章。介面使用人工校訂和離線機器翻譯，部分動態訊息、攻略與外部資料仍可能顯示英文。估價不代表實際成交或拾取紀錄。
