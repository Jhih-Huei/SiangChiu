// ============================================================
// 怪物像素圖 24x24：chinese
// 新增怪物：複製一段 PixelArt.addMonster("id", ...)，id 要和 worlds 裡的 monster 一致
// ============================================================
(function () {
  const { drawGrid, r, p } = PixelArt;

  // 國文：錯字史萊姆（藍綠水滴＋小鉛筆頭）
  PixelArt.addMonster("slime_zh", (ctx, o) => {
    drawGrid(ctx, 3, 5, [
      ".......oooo.......",
      "......oCCCCo......",
      ".....oCWCCCCo.....",
      "....oCWWCCCCC o...".replace(" ", ""),
      "...oCCCCCCCCCCo...",
      "..oCCCCCCCCCCCCo..",
      ".oCCCCoCCCCoCCCCo.",
      ".oCCCoWoCCoWoCCCo.",
      ".oCCCoooCCoooCCCo.",
      "oCCppCCCCCCCCppCCo",
      "oCCCCCCCCCCCCCCCCo",
      "oCCcCCooooooCCcCCo",
      ".oCcCCCCCCCCCCcCo.",
      "..occcccccccccco..",
      "...oooooooooooo..."
    ], { o, C: "#38d9a9", W: "#e6fcf5", c: "#12b886", p: "#ffa8a8" });
  });

  // 國文：注音蝙蝠
  PixelArt.addMonster("bat_zh", (ctx, o) => {
    drawGrid(ctx, 1, 5, [
      "..oo..............oo..",
      ".oPPo...oo..oo...oPPo.",
      "oPPPPo.oPPooPPo.oPPPPo",
      "oPPpPPooPPPPPPooPPpPPo",
      "oPPpPPPPPPPPPPPPPPpPPo",
      ".oPPpPPPoWPPWoPPPpPPo.",
      "..oPPpPPoRPP RoPPpPPo.".replace(" ", ""),
      "...ooPPPPPPPPPPPPoo...",
      ".....oPPPWooWPPPo.....",
      "......oPPPPPPPPo......",
      ".......oooooooo......."
    ], { o, P: "#6741d9", p: "#9775fa", W: "#ffffff", R: "#ff6b6b" });
  });

  // 國文頭目：文字石巨人
  PixelArt.addMonster("golem_zh", (ctx, o) => {
    drawGrid(ctx, 2, 2, [
      ".....oooooooooo.....",
      "....oSSWWWWWWSSo....",
      "...oSSSsYYYYsSSSo...",
      "...oSSsoYSSYoSSSo...",
      "..ooSSssssssssSSoo..",
      ".oSSSSSYYYYYYSSSSSo.",
      "oSSSsSSSSSSSSSSsSSSo",
      "oSSSsSSsYYYYsSSsSSSo",
      "oSSooSSsYYYYsSSooSSo",
      "oSSo.oSSSSSSSSo.oSSo",
      "oSSo.oSSssssSSo.oSSo",
      ".oo..oSSooooSSo..oo.",
      ".....oSSo..oSSo.....",
      "....oSSSo..oSSSo....",
      "....oooo....oooo...."
    ], { o, S: "#868e96", W: "#ced4da", s: "#495057", Y: "#ffd43b" });
  });
})();
