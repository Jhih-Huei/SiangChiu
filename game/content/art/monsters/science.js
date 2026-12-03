// ============================================================
// 怪物像素圖 24x24：science
// 新增怪物：複製一段 PixelArt.addMonster("id", ...)，id 要和 worlds 裡的 monster 一致
// ============================================================
(function () {
  const { drawGrid, r, p } = PixelArt;

  // 自然：泡泡小螃蟹
  PixelArt.addMonster("crab_sci", (ctx, o) => {
    drawGrid(ctx, 2, 6, [
      ".ooo............ooo.",
      "oRRRo..oo..oo..oRRRo",
      "oRRo..oWWooWWo..oRRo",
      ".oRRo.oWoooWWo.oRRo.",
      "..oRRooRRRRRRooRRo..",
      "...oRRRRRRRRRRRRo...",
      "..oRRRRRRRRRRRRRRo..",
      ".oRRooRRRRRRRRooRRo.",
      ".oRRo.oRRooRRo.oRRo.",
      "oRRo..oRRRRRRo..oRRo",
      "ooo....oooooo....ooo"
    ], { o, R: "#ff6b6b", W: "#ffffff" });
  });

  // 自然：雷雲小水母
  PixelArt.addMonster("jelly_sci", (ctx, o) => {
    drawGrid(ctx, 4, 3, [
      "....oooooooo....",
      "..ooCCCCCCCCoo..",
      ".oCCWWCCCCCCCo..",
      "oCCWWCCCCCCCCCCo",
      "oCCCCoCCCCoCCCCo",
      "oCCCoWoCCoWoCCCo",
      "oCCCoooCCoooCCCo",
      "oCCppCCCCCCppCCo",
      ".oooooooooooooo.",
      ".oYo.oCo.oCo.oYo",
      "..oYo.oCo.oCo.oY",
      ".oYo.oCo.oCo.oYo",
      "..oo..oo..oo..oo"
    ], { o, C: "#4dabf7", W: "#e7f5ff", p: "#ff8787", Y: "#ffe066" });
  });

  // 自然頭目：四季大樹精
  PixelArt.addMonster("tree_sci", (ctx, o) => {
    drawGrid(ctx, 2, 1, [
      ".....oooooooooo.....",
      "...ooGGGGGGGGGGoo...",
      "..oGGggGGGGGGPPGG o.".replace(" ", ""),
      ".oGGGGGGGGGGPPPGGGo.",
      ".oGGYYGGGGGGGGGGGGo.",
      "..oGGGGGGGGGGGGGG o.".replace(" ", ""),
      "...oooBBBBBBBBooo...",
      "....oBBbBBBBbBBo....",
      "...oBBboYBBYoBBBo...",
      "..oBBoBBBBBBBBooBo..",
      "..oBo.oBBooBBo.oBo..",
      "...o..oBBBBBB o..o..".replace(" ", ""),
      ".....oBBbBBbBBo.....",
      "....oBBBo..oBBBo....",
      "....oooo....oooo...."
    ], { o, G: "#40c057", g: "#2b8a3e", P: "#ff8787", Y: "#ffe066", B: "#8d5524", b: "#5c3412" });
  });
})();
