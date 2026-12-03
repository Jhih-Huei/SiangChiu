// ============================================================
// 怪物像素圖 24x24：math
// 新增怪物：複製一段 PixelArt.addMonster("id", ...)，id 要和 worlds 裡的 monster 一致
// ============================================================
(function () {
  const { drawGrid, r, p } = PixelArt;

  // 數學：加法小火龍
  PixelArt.addMonster("dragon_math", (ctx, o) => {
    drawGrid(ctx, 2, 4, [
      "....oo....oo........",
      "...oYYo..oYYo.......",
      "..oRRRRooRRRRo......",
      ".oRRRRRRRRRRRRo.....",
      ".oRRRoWRRRoWRRo.....",
      ".oRRRooRRRooRRo.....",
      "..oRRRRRRRRRRo..oo..",
      "...ooYYYYYYoo..oORo.",
      "..oRRYYYYYYRRo.oRYo.",
      ".oRRRYYYYYYRRRooROo.",
      ".oRRoYYYYYYoRRRRRo..",
      "..oo.oYYYYo..oooo...",
      "....oRRoRRo.........",
      "....ooo.ooo........."
    ], { o, R: "#fa5252", Y: "#ffe066", O: "#ff922b", W: "#ffffff" });
  });

  // 數學：減法岩石怪
  PixelArt.addMonster("rock_math", (ctx, o) => {
    drawGrid(ctx, 3, 5, [
      "....oooooooooo....",
      "..ooDDDDDDDDDDoo..",
      ".oDDddddddddddDDo.",
      "oDDdDDdDDDDdDDdDDo",
      "oDDdoRRoDDoRRoDDDo",
      "oDDdoRRoDDoRRoDDDo",
      "oDDddddddddddddDDo",
      "oDDddOOOOOOOOddDDo",
      "oDDddddddddddddDDo",
      ".oDDddddddddddDDo.",
      "..ooDDdoooDDdoo...",
      "....ooo...ooo....."
    ], { o, D: "#a67c52", d: "#6e4e2e", R: "#ff6b6b", O: "#ffd43b" });
  });

  // 數學頭目：數字熔岩王
  PixelArt.addMonster("lava_math", (ctx, o) => {
    drawGrid(ctx, 2, 2, [
      "...oo...oo...oo.....",
      "..oYYo.oYYo.oYYo....",
      ".oOYYOoOYYOoOYYOo...",
      ".oRRRRRRRRRRRRRRo...",
      "oRRddRRRRRRRRddRRo..",
      "oRRdYYYRddRYYYdRRo..",
      "oRRdYWWYddYWWYdRRo..",
      "oRRRddddddddddRRRo..",
      "oRRRRYYYYYYYYRRRRo..",
      "oRRooRRYYYYRRooRRo..",
      "oRRo.oRRRRRRo.oRRo..",
      ".oo..oRRYYRRo..oo...",
      ".....oRRoRRo........",
      "....oOOo.oOOo......."
    ], { o, R: "#c92a2a", d: "#5c1111", O: "#ff922b", Y: "#ffe066", W: "#ffffff" });
  });
})();
