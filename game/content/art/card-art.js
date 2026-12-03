// ============================================================
// 卡牌插畫 16x16 點陣 (Card Art)
// key 是 id，pal 是調色盤（字元→顏色），rows 是每一列的像素。'.' 代表透明。
// ============================================================
(function () {
  const OUTLINE = PixelArt.OUTLINE;
  PixelArt.addCardArts({
    slash: {
      pal: { o: OUTLINE, W: "#ffffff", C: "#74c0fc", S: "#adb5bd", Y: "#ffd43b" },
      rows: [
        "..........oooo..",
        ".........oWWCo..",
        "........oWWCo...",
        "..oo...oWWCo....",
        ".oCCo.oWWCo.....",
        "oCWWCoWWCo......",
        ".oCCoWWCo.......",
        "..ooWWCo........",
        "...oYYo...oo....",
        "..oYYo...oCCo...",
        ".oSYo.....oo....",
        "oSSo............",
        "ooo............."
      ]
    },
    fire: {
      pal: { o: OUTLINE, R: "#f03e3e", O: "#ff922b", Y: "#ffe066", W: "#fff9db" },
      rows: [
        ".......oo.......",
        "......oROo......",
        ".....oROOo......",
        "....oROYYOo.....",
        "...oROYYYYOo....",
        "..oRROYWYYROo...",
        "..oROYYWWYYOo...",
        ".oRROYYWWYYROo..",
        ".oRROYYYYYYROo..",
        "..oRROYYYYROo...",
        "...oRRROORRo....",
        "....oRRRRRo.....",
        ".....ooooo......"
      ]
    },
    thunder: {
      pal: { o: OUTLINE, Y: "#ffd43b", W: "#ffffff", O: "#f08c00" },
      rows: [
        ".......ooooo....",
        "......oYYYYo....",
        ".....oYYWWYo....",
        "....oYYWWYo.....",
        "...oYYWWYoooo...",
        "..oYYYYYYYYYYo..",
        "..oooooWWYYYYo..",
        "......oWWYYYo...",
        ".....oWWYYo.....",
        "....oWWYYo......",
        "...oWYYOo.......",
        "..oYYOo.........",
        "..oooo.........."
      ]
    },
    shield: {
      pal: { o: OUTLINE, B: "#339af0", C: "#a5d8ff", Y: "#ffd43b", W: "#ffffff" },
      rows: [
        "...oooooooooo...",
        "..oYYYYYYYYYYo..",
        "..oYCCCCCCCCYo..",
        "..oYCBBWWBBCYo..",
        "..oYCBWWWWBCYo..",
        "..oYCBBWWBBCYo..",
        "..oYCCCCCCCCYo..",
        "...oYYYYYYYYo...",
        "....oYBBBBYo....",
        ".....oYYYYo.....",
        "......oYYo......",
        ".......oo......."
      ]
    },
    heal: {
      pal: { o: OUTLINE, G: "#40c057", L: "#b2f2bb", W: "#ffffff", b: "#9c6644" },
      rows: [
        "......oooo......",
        "......obbo......",
        ".....ooWWoo.....",
        "....oWWGGWWo....",
        "...oWGGGGGGWo...",
        "..oWGGLWWLGGWo..",
        "..oWGGWWWWGGWo..",
        "..oWGGLWWLGGWo..",
        "..oWGGGGGGGGWo..",
        "...oWGGGGGGWo...",
        "....oWWWWWWo....",
        ".....oooooo....."
      ]
    },
    star: {
      pal: { o: OUTLINE, Y: "#ffd43b", W: "#ffffff", O: "#fab005", P: "#ff8787" },
      rows: [
        ".......oo.......",
        "......oYYo......",
        ".....oYWWYo.....",
        ".ooooYWWWWYoooo.",
        "oYYYYWWWWWWYYYYo",
        ".oOYYWWWWWWYYOo.",
        "..oOYYWWWWYYOo..",
        "...oOYYYYYYOo...",
        "..oOYYYoOYYYOo..",
        "..oYYOo..oOYYo..",
        ".oYYo......oYYo.",
        ".ooo........ooo."
      ]
    }
  });
})();
