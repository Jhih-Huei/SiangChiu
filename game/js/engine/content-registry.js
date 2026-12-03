// ============================================================
// 內容註冊表 (Content Registry)
// content/ 資料夾內的檔案透過 GameContent.add(類型, ...資料) 把內容登記進來
// 載入順序 = 遊戲中的顯示順序
// ============================================================
window.GameContent = {
  equipment: [],
  cards: [],
  worlds: [],
  questions: [],
  add(kind, ...items) {
    if (!this[kind]) throw new Error("未知的內容類型: " + kind);
    this[kind].push(...items);
  }
};
