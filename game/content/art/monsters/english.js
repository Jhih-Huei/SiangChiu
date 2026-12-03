// ============================================================
// 怪物像素圖 24x24：english
// 新增怪物：複製一段 PixelArt.addMonster("id", ...)，id 要和 worlds 裡的 monster 一致
// ============================================================
(function () {
  const { drawGrid, r, p } = PixelArt;

  // 英文：字母史萊姆（陽光橘黃）
  PixelArt.addMonster("slime_en", (ctx, o) => {
    drawGrid(ctx, 3, 5, [
      ".......oooo.......",
      "......oYYYYo......",
      ".....oYWYYYYo.....",
      "....oYWWYYYYYo....",
      "...oYYYYYYYYYYo...",
      "..oYYYYYYYYYYYYo..",
      ".oYYYYoYYYYoYYYYo.",
      ".oYYYoWoYYoWoYYYo.",
      ".oYYYoooYYoooYYYo.",
      "oYYppYYYYYYYYppYYo",
      "oYYYYYYoYYoYYYYYYo",
      "oYYyYYYYooYYYYyYYo",
      ".oYyYYYYYYYYYYyYo.",
      "..oyyyyyyyyyyyyo..",
      "...oooooooooooo..."
    ], { o, Y: "#ffd43b", W: "#fff9db", y: "#f08c00", p: "#ff8787" });
  });

  // 英文：單字小狐狸
  PixelArt.addMonster("fox_en", (ctx, o) => {
    drawGrid(ctx, 3, 4, [
      ".oo............oo.",
      "oOOo..........oOOo",
      "oOwooo......ooowOo",
      "oOOOOOooooooOOOOOo",
      ".oOOOOOOOOOOOOOOo.",
      ".oOOOoOOOOOOoOOOo.",
      ".oOOoWoOOOOoWoOOo.",
      ".oOOoooWWWWoooOOo.",
      "..oOOWWWooWWWOo...",
      "...oWWWWWWWWWWo...",
      "..ooOOOOOOOOOOoo..",
      ".oOOOWWWWWWWWOOOo.",
      ".oOOoOWWWWWWOoOOo.",
      "..oo..oOOOOo..oo..",
      "......oo..oo......"
    ], { o, O: "#ff922b", w: "#ffd8a8", W: "#fff9db" });
  });

  // 英文頭目：ABC 貓頭鷹王
  PixelArt.addMonster("owl_en", (ctx, o) => {
    drawGrid(ctx, 3, 2, [
      ".....oo..oo..oo.....",
      "....oYYooYYooYYo....",
      "....oYYYYYYYYYYo....",
      "..ooBBBBBBBBBBBBoo..",
      ".oBBbBBBBBBBBBBbBBo.",
      ".oBBWWWWBBBBWWWWBBo.",
      "oBBWWooWWBBWWooWWBBo",
      "oBBWWooWWYYWWooWWBBo",
      "oBBWWWWBYYYYBWWWWBBo",
      "oBBbBBBBYYYYBBBBbBBo",
      "oBBbBBWWWWWWWWBBbBBo",
      ".oBBbBWWbWWbWWBbBBo.",
      "..oBBBWWWWWWWWBBBo..",
      "...ooBBBBBBBBBBoo...",
      "....oYYo....oYYo...."
    ], { o, B: "#5c7cfa", b: "#364fc7", W: "#ffffff", Y: "#ffd43b" });
  });
})();
