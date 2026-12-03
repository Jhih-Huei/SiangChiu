// ============================================================
// 怪物像素圖 24x24：bosses
// 新增怪物：複製一段 PixelArt.addMonster("id", ...)，id 要和 worlds 裡的 monster 一致
// ============================================================
(function () {
  const { drawGrid, r, p } = PixelArt;

  // 魔王城守衛：暗黑騎士
  PixelArt.addMonster("knight_boss", (ctx, o) => {
    drawGrid(ctx, 3, 2, [
      ".....oo....oo.....",
      "....oDDo..oDDo....",
      "...oDDDDooDDDDo...",
      "...oDDDDDDDDDDo...",
      "...oDDooRRooDDo...",
      "...oDDDDDDDDDDo...",
      "..ooDDDDYYDDDDoo..",
      ".oDDdDDDDDDDDdDDo.",
      "oDDddDDYYYYDDddDDo",
      "oDDo.oDDDDDDo.oDDo",
      ".oo..oDDddDDo..oo.",
      ".....oDDooDDo.....",
      "....oDDDoDDDo.....",
      "....oooo.oooo....."
    ], { o, D: "#3b3f5c", d: "#23253a", R: "#ff4d4f", Y: "#ffd43b" });
  });

  // 最終大魔王：暗黑題庫大魔王
  PixelArt.addMonster("demon_king", (ctx, o) => {
    drawGrid(ctx, 1, 1, [
      "..oo..............oo..",
      ".oYYo...oo..oo...oYYo.",
      ".oOYYo.oYYooYYo.oYYOo.",
      "..oOYYooYYYYYYooYYOo..",
      "...ooPPPPPPPPPPPPoo...",
      "..oPPPPPPPPPPPPPPPPo..",
      "..oPPPooPPPPPPooPPPo..",
      ".oPPPoYYoPPPPoYYoPPPo.",
      ".oPPPooooPPPPooooPPPo.",
      "..oPPPPPPWWWWPPPPPPo..",
      ".ooRRPPPPooooPPPPRRoo.",
      "oRRRRoPPPPPPPPPPoRRRRo",
      "oRRrRoPPYYYYYYPPoRrRRo",
      "oRRrRoPPPPYYPPPPoRrRRo",
      ".oRRooPPPPPPPPPPooRRo.",
      "..oo..oPPPooPPPo..oo..",
      "......oPPPo.oPPPo.....",
      ".....oYYYYo.oYYYYo....",
      ".....ooooo...ooooo...."
    ], { o, P: "#4a2574", R: "#c92a2a", r: "#7a1414", Y: "#ffd43b", O: "#f08c00", W: "#ffffff" });
  });
})();
