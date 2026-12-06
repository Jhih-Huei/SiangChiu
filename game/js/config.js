// ============================================================
// 遊戲設定檔 (Game Configuration)
// 部署好 Google Apps Script 後，將 Web App 網址貼到下方 GOOGLE_SCRIPT_URL
// 並推送至 GitHub Pages，全班 50 台 iPad / 手機 / 電腦就會自動連到同一份試算表！
// ============================================================
window.GAME_CONFIG = {
  // 範例: "https://script.google.com/macros/s/AKfycbxxxx.../exec"
  // 留空時會自動使用本機試玩模式（亦可在 GM 後台貼上網址即時測試）
  GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwMS3zby3tLNw2bGcjpbPJKmpH2rmXZsqwhHATUwkxe6uSk2AgVRZmxKs31gSthiD19/exec",

  // 預設試玩參數（連接 Google Sheets 後，以試算表 Config 分頁為準）
  DEFAULT_PLAYER_PIN: "1234",
  DEFAULT_GM_PIN: "9999",
  TOTAL_SEATS: 50,
  VERSION: "0.9.0-beta"
};
