# ☁️ Google Sheets 7 分頁圖文資料庫串接教學（約 3 分鐘）

本遊戲已全面支援 **Google Sheets 圖文資料驅動**：除了 1～50 號學生存檔外，**世界關卡、怪獸與大魔王、紙娃娃裝備、戰鬥卡牌、四科題庫** 都能在 Google 試算表內直接看到圖片縮圖並隨時維護！

## 步驟一：建立 Google 試算表並貼上 `Code.gs`
1. 打開 [Google 試算表](https://sheets.google.com)，新增一份空白試算表（例如命名為「小一勇者遊戲總資料庫」）。
2. 點選上方選單 **「擴充功能」→「Apps Script」**。
3. 清空編輯器原本內容，完整複製並貼上 [`Code.gs`](./google-apps-script/Code.gs) 後按 `Ctrl + S` 儲存。

## 步驟二：一鍵建立 7 張圖文資料表（馬上逐頁檢查！）
1. 在 Apps Script 上方工具列的函式下拉選單中，選擇 **`setupAllSheets`**，然後點 **「執行」**。
2. 第一次會跳出 Google 權限確認（若出現「Google 尚未驗證這個應用程式」→ 點左下角「進階」→「前往…（不安全）」允許自己寫的腳本）。
3. 回到你的 Google 試算表，就會看到自動建好並排好版的 **7 張分頁**：
   - **`Players`**（1～50 號學生座號、4 位密碼、進度）
   - **`Config`**（GM 密碼與系統開關）
   - **`Worlds`**（5 大世界關卡）
   - **`Monsters`**（14 隻怪獸與大魔王 ＋ `=IMAGE()` 縮圖預覽）
   - **`Equipment`**（22 件紙娃娃裝備 ＋ 圖示預覽 ＋ 角色疊圖預覽）
   - **`Cards`**（6 張戰鬥卡牌 ＋ 卡面預覽）
   - **`Questions`**（40 題小一四科題庫 ＋ 選填題目附圖預覽）

## 步驟三：部署為網路應用程式（Web App）
1. 在 Apps Script 點右上角 **「部署」→「新增部署作業」**。
2. 類型點齒輪 → 選擇 **「網路應用程式」**。
3. 權限設定：
   - **執行身分**：選擇 **「我」**
   - **誰可以存取**：選擇 **「所有人」**
4. 點 **「部署」**，複製產生的 **網路應用程式網址**（`https://script.google.com/macros/s/.../exec`）。

## 步驟四：貼進遊戲連線（並實測速度 `ms`）
- **單機立即測試**：開啟遊戲 → 點右上角 **「🛡️ GM 管理」**（預設密碼 `9999`）→ **「☁️ Google Sheets 連線與系統」** → 貼上網址 → 按 **「🔗 測試並連線」**。
- **全班 50 台裝置自動連線**：將同一個網址貼到 [`game/js/config.js`](./js/config.js) 的 `GOOGLE_SCRIPT_URL`，push 到 GitHub Pages 即可。

---

## 🎨 如何更換或新增自訂圖片？
1. 所有內建像素 PNG 圖片皆已匯出在 `game/assets/`：
   - `game/assets/monsters/`（怪獸／魔王 `96×96` 透明 PNG）
   - `game/assets/equipment/icons/`（裝備圖示 `64×64` 透明 PNG）
   - `game/assets/equipment/layers/`（紙娃娃穿戴疊圖 `96×96` 透明 PNG，內附 `_template_hero_base.png` 對位底圖！）
   - `game/assets/cards/`（卡牌插畫 `64×64` 透明 PNG）
2. 你和兒子畫好新圖後，把 PNG 放進對應資料夾並 push 到 GitHub（或貼任何公開圖片網址），再到 Google Sheets 修改 `spriteUrl` / `iconUrl` / `dollLayerUrl` / `artUrl` / `qImageUrl` 欄位，試算表內會立刻顯示新預覽圖，網頁重整就立即生效！
