# 協作規則（給人和 AI 助手看）

這份專案由兩人分工維護。**在 Antigravity 對話中修改此專案的 AI 助手，請務必遵守本文件。**

## 分工與檔案所有權

| 負責人 | 範圍 | 可以修改的路徑 |
|---|---|---|
| 內容／美術／音效 | 題目、怪物、裝備、卡牌、圖檔、音樂音效、配色 | `game/content/**`、`game/assets/**`、`game/css/**` |
| 架構 | 遊戲邏輯、存檔、後端、畫面流程 | `game/js/**`、`game/google-apps-script/**`、`game/index.html` |

- 做內容工作時，**不要修改 `game/js/`**。如果需要新功能，例如新的卡牌效果類型或新欄位，請在 PR 或 Issue 裡描述需求，交給架構負責人處理。
- 唯一的例外：新增 `content/` 底下的**新檔案**時，要在 `game/index.html` 的「內容」區塊加一行 `<script>`。

## 目錄結構

```
game/
  content/                ← 內容（純資料，一個主題一個檔案）
    questions/<科目>.js     題庫（chinese / english / math / science）
    worlds/<世界>.js        世界與關卡怪物數值
    equipment/<部位>.js     裝備（weapon / shield / armor / helmet / cape）
    cards.js               戰鬥卡牌
    art/icons.js           裝備 16x16 點陣圖
    art/card-art.js        卡牌 16x16 點陣圖
    art/monsters/<世界>.js  怪物 24x24 點陣圖
    audio/music.js         背景音樂
    audio/sfx.js           音效
  assets/                 PNG 圖檔
  css/NN-<畫面>.css         樣式（依畫面拆分）
  js/engine/              引擎：注音、音效引擎、像素引擎、資料層、存檔
  js/app/<畫面>.js         各畫面邏輯（透過 window.App 互相呼叫）
```

## 內容格式速查

- 注音寫法：`字[ㄓㄨˋ]`，例如 `勇[ㄩㄥˇ]者[ㄓㄜˇ]`；輕聲寫 `[˙ㄇㄜ]`。
- 題目：`{ id: "q_ma_7", subject: "math", qZy: "...", optionsZy: ["A","B","C"], answer: 0 }`。`answer` 從 0 開始算，`id` 不可重複。
- 新增怪物需要兩步：在 `art/monsters/*.js` 用 `PixelArt.addMonster("id", ...)` 畫圖，再到 `worlds/*.js` 的 stage 引用同一個 id。也可以直接改用圖片網址。
- 裝備的 `id` 要和 `assets/equipment/icons/<id>.png`、`layers/<id>.png` 同名。
- 音效名稱是遊戲程式寫死的（列在 `audio/sfx.js` 頂端），可以改聲音，但不要改名稱。

## Git 流程（減少衝突）

1. 開始前先 `git pull origin main`。
2. 開新分支：內容用 `content/<主題>`，架構用 `feature/<主題>`。
3. commit 要小而專一，一次只做一件事。
4. push 後開 Pull Request，由另一人看過再合併到 `main`（`main` 會直接上線到 GitHub Pages）。
5. 合併前在瀏覽器開 `game/index.html`，確認沒有錯誤。
