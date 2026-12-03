// ============================================================
// 裝備小圖示 16x16 點陣 (Item Icons)
// key 是 id，pal 是調色盤（字元→顏色），rows 是每一列的像素。'.' 代表透明。
// ============================================================
(function () {
  const OUTLINE = PixelArt.OUTLINE;
  PixelArt.addIcons({
    wood_sword: {
      pal: { o: OUTLINE, B: "#ba7d4c", b: "#7a4a24", Y: "#ffd43b" },
      rows: [
        "...........ooo..",
        "..........oBBo..",
        ".........oBBbo..",
        "........oBBbo...",
        ".......oBBbo....",
        "......oBBbo.....",
        ".....oBBbo......",
        "....oBBbo.......",
        "..ooYBo.........",
        ".oYYYo..........",
        "..oBYo..........",
        ".oBbo...........",
        "oBbo............",
        "ooo............."
      ]
    },
    iron_sword: {
      pal: { o: OUTLINE, W: "#f1f6fc", S: "#9cb0c9", Y: "#ffd43b", b: "#7a4a24" },
      rows: [
        "...........ooo..",
        "..........oWWo..",
        ".........oWWSo..",
        "........oWWSo...",
        ".......oWWSo....",
        "......oWWSo.....",
        ".....oWWSo......",
        "....oWWSo.......",
        "..ooYWo.........",
        ".oYYYo..........",
        "..oSYo..........",
        ".obbo...........",
        "oYYo............",
        "ooo............."
      ]
    },
    flame_sword: {
      pal: { o: OUTLINE, F: "#ff922b", R: "#fa5252", Y: "#fff3bf", b: "#5c2b16" },
      rows: [
        "..........oooo..",
        ".........oFYYo..",
        "........oFFRYo..",
        ".......oFFRYo...",
        "......oFFRYo....",
        ".....oFFRYo.....",
        "....oFFRYo......",
        "...oFRRYo.......",
        "..oYYYRo........",
        ".oYYRYo.........",
        "..oRYo..........",
        ".obbo...........",
        "oYYo............",
        "ooo............."
      ]
    },
    thunder_wand: {
      pal: { o: OUTLINE, Y: "#ffd43b", W: "#ffffff", B: "#339af0", b: "#6c4a2b" },
      rows: [
        "........ooooo...",
        ".......oYYYYYo..",
        "......oYYWWWYYo.",
        "......oYWWWWWYo.",
        "......oYYWWWYYo.",
        ".......oYYYYYo..",
        "......oBooooo...",
        ".....oBbo.......",
        "....oBbo........",
        "...oBbo.........",
        "..oBbo..........",
        ".oBbo...........",
        "oYYo............",
        "ooo............."
      ]
    },
    star_blade: {
      pal: { o: OUTLINE, C: "#4dabf7", W: "#ffffff", Y: "#ffe066", B: "#1c7ed6" },
      rows: [
        "..........oooo..",
        ".........oCWWo..",
        "........oCWWYo..",
        ".......oCWWYo...",
        "......oCWWYo....",
        ".....oCWWYo.....",
        "....oCWWYo......",
        "...oCWWYo.......",
        ".ooYYYCo........",
        "oYYYYYo.........",
        ".ooBYo..........",
        ".oBBo...........",
        "oYYo............",
        "ooo............."
      ]
    },
    wood_shield: {
      pal: { o: OUTLINE, b: "#704225", B: "#a6683c", Y: "#ffd43b" },
      rows: [
        "...oooooooooo...",
        "..oBBBBBBBBBB o.".replace(" ", ""),
        "..oBbbbbbbbbBo..",
        "..oBbBBBBBBbBo..",
        "..oBbBBYYBBbBo..",
        "..oBbBBYYBBbBo..",
        "..oBbBBBBBBbBo..",
        "..oBbbbbbbbbBo..",
        "...oBBBBBBBBo...",
        "....oBBBBBB o...".replace(" ", ""),
        ".....oBBBBo.....",
        "......oBBo......",
        ".......oo......."
      ]
    },
    iron_shield: {
      pal: { o: OUTLINE, S: "#a5b6ca", W: "#eef5fc", B: "#228be6", Y: "#ffd43b" },
      rows: [
        "...oooooooooo...",
        "..oWWWWWWWWWWo..",
        "..oWSSSSSSSSWo..",
        "..oWSBBBBBB SWo.".replace(" ", ""),
        "..oWSBBYYBBSWo..",
        "..oWSBBYYBBSWo..",
        "..oWSBBBBBB SWo.".replace(" ", ""),
        "..oWSSSSSSSSWo..",
        "...oSSSSSSSSo...",
        "....oSSSSSSo....",
        ".....oSSSSo.....",
        "......oSSo......",
        ".......oo......."
      ]
    },
    holy_shield: {
      pal: { o: OUTLINE, Y: "#ffd43b", W: "#ffffff", B: "#74c0fc" },
      rows: [
        "...oooooooooo...",
        "..oYYYYYYYYYYo..",
        "..oYWWWWWWWWYo..",
        "..oYWWBYYBWWYo..",
        "..oYWYYYYYYWYo..",
        "..oYWYYYYYYWYo..",
        "..oYWWBYYBWWYo..",
        "..oYWWWWWWWWYo..",
        "...oYYYYYYYYo...",
        "....oYYYYYYo....",
        ".....oYYYYo.....",
        "......oYYo......",
        ".......oo......."
      ]
    },
    rainbow_shield: {
      pal: { o: OUTLINE, Y: "#ffe066", R: "#ff6b6b", G: "#51cf66", B: "#339af0", P: "#cc5de8" },
      rows: [
        "...oooooooooo...",
        "..oYYYYYYYYYYo..",
        "..oYRRRRRRRRYo..",
        "..oYGGGGGGGGYo..",
        "..oYBBBBBBBBYo..",
        "..oYPPPPPPPPYo..",
        "..oYRRRRRRRRYo..",
        "..oYGGGGGGGGYo..",
        "...oYYYYYYYYo...",
        "....oYYYYYYo....",
        ".....oYYYYo.....",
        "......oYYo......",
        ".......oo......."
      ]
    },
    cloth_tunic: {
      pal: { o: OUTLINE, t: "#3b82c4", T: "#74c0fc", b: "#704225", Y: "#ffd43b" },
      rows: [
        "....ooo..ooo....",
        "..ooTTTooTTToo..",
        ".oTTTttttttTTTo.",
        ".oTTttttttttTTo.",
        ".oooottttttoooo.",
        "....otttttto....",
        "....obbbbYYo....",
        "....otttttto....",
        "....otttttto....",
        "...oottttttoo...",
        "...oooooooooo..."
      ]
    },
    leather_vest: {
      pal: { o: OUTLINE, g: "#3f9c54", L: "#9c5e35", b: "#5c341a", Y: "#ffd43b" },
      rows: [
        "....ooo..ooo....",
        "..oogggoogggoo..",
        ".ogggLLLLLLgggo.",
        ".oggLLLLLLLLggo.",
        ".ooooLLLLLLoooo.",
        "....oLLLLLLo....",
        "....obbYYbbo....",
        "....oLLLLLLo....",
        "....oLLLLLLo....",
        "...ooLLLLLLoo...",
        "...oooooooooo..."
      ]
    },
    silver_armor: {
      pal: { o: OUTLINE, S: "#b8c7d9", W: "#eef5fc", s: "#7a8da6", B: "#3170c9", Y: "#ffd43b" },
      rows: [
        "....ooo..ooo....",
        "..ooWWWooWWWoo..",
        ".oWWWSSSSSSWWWo.",
        ".oWWSSBBBBSSWWo.",
        ".ooooSSYYSSoooo.",
        "....oSSSSSSo....",
        "....osssssso....",
        "....oSSSSSSo....",
        "....oSssssSo....",
        "...ooSSSSSSoo...",
        "...oooooooooo..."
      ]
    },
    star_robe: {
      pal: { o: OUTLINE, P: "#30499b", p: "#5374d6", Y: "#ffe066" },
      rows: [
        "....ooo..ooo....",
        "..ooYYYooYYYoo..",
        ".oYYPPPPPPPPYYo.",
        ".oYPPpPPPPpPPYo.",
        ".ooooPPYYPPoooo.",
        "....oPPPPPPo....",
        "....oPpPPpPo....",
        "...oPPYPPYPPo...",
        "...oPPPPPPPPo...",
        "..ooYYYYYYYYoo..",
        "..oooooooooooo.."
      ]
    },
    dragon_armor: {
      pal: { o: OUTLINE, R: "#d9383a", r: "#871414", Y: "#ffd43b" },
      rows: [
        "....ooo..ooo....",
        "..ooYYYooYYYoo..",
        ".oYYRRRRRRRRYYo.",
        ".oYRRrrYYrrRRYo.",
        ".ooooRRYYRRoooo.",
        "....oRRRRRRo....",
        "....oYYYYYYo....",
        "....oRrrrrRo....",
        "....oRRRRRRo....",
        "...ooYYYYYYoo...",
        "...oooooooooo..."
      ]
    },
    red_bandana: {
      pal: { o: OUTLINE, r: "#e03131", R: "#ff6b6b", Y: "#ffd43b" },
      rows: [
        "................",
        "................",
        "....oooooooo....",
        "..oorRRRRRRroo..",
        ".orRRRRYYRRRRro.",
        ".orrrrrYYrrrrro.",
        "..oooooooooooo..",
        "..........orro..",
        "...........orro.",
        "............oo.."
      ]
    },
    straw_hat: {
      pal: { o: OUTLINE, Y: "#f7d060", y: "#d49b27", r: "#e03131" },
      rows: [
        "................",
        "....oooooooo....",
        "...oyYYYYYYyo...",
        "..oyYYYYYYYYyo..",
        "..oyYYYYYYYYyo..",
        ".oorrrrrrrrrroo.",
        "oyYYYYYYYYYYYYyo",
        "oooooooooooooooo"
      ]
    },
    iron_helm: {
      pal: { o: OUTLINE, S: "#9fb0c4", W: "#eef5fc", s: "#67788e", Y: "#ffd43b" },
      rows: [
        "....oooooooo....",
        "..ooSWWWWWWS oo.".replace(" ", ""),
        ".oSSWWWWWWWWSSo.",
        ".oSSssYYYYssSSo.",
        ".oSSssssssssSSo.",
        ".oSSooooooooSSo.",
        ".oSSo......oSSo.",
        "..oo........oo.."
      ]
    },
    wizard_hat: {
      pal: { o: OUTLINE, P: "#2d4ea8", p: "#4c6ef5", Y: "#ffe066" },
      rows: [
        ".......ooo......",
        "......oPPPo.....",
        ".....oPPYPPo....",
        "....oPPpPpPPo...",
        "...oPPPPPPPPPo..",
        "..oPPPPYPPPPPPo.",
        ".ooYYYYYYYYYYoo.",
        "oPPPPPPPPPPPPPPo",
        "oooooooooooooooo"
      ]
    },
    gold_crown: {
      pal: { o: OUTLINE, Y: "#ffd43b", W: "#fff3bf", R: "#fa5252", B: "#339af0" },
      rows: [
        "................",
        ".oo...ooo...oo..",
        "oYYo.oYWYo.oYYo.",
        "oYYYooYYYooYYYo.",
        "oYYYYYYYYYYYYYo.",
        "oYYRYYBBBYYRYYo.",
        "oYYYYYYYYYYYYYo.",
        ".ooooooooooooo.."
      ]
    },
    red_cape: {
      pal: { o: OUTLINE, r: "#d9383a", R: "#ff6b6b", Y: "#ffd43b" },
      rows: [
        "...oooooooooo...",
        "..oYYrrrrrrYYo..",
        "..orRRRRRRRRro..",
        ".orrrrrrrrrrrro.",
        ".orrRRrrrrRRrro.",
        ".orrrrrrrrrrrro.",
        "orrrrrrrrrrrrrro",
        "oooorrrrrrrroooo",
        "...oooooooooo..."
      ]
    },
    star_cape: {
      pal: { o: OUTLINE, b: "#264694", B: "#4c6ef5", Y: "#ffe066" },
      rows: [
        "...oooooooooo...",
        "..oYYbbbbbbYYo..",
        "..obBBBBBBBBbo..",
        ".obbbYbbbbYbbbo.",
        ".obbbbbbbbbbbbo.",
        ".obYbbbbbbbbYbo.",
        "obbbbbYbbYbbbbbo",
        "oooobbbbbbbboooo",
        "...oooooooooo..."
      ]
    },
    gold_wings: {
      pal: { o: OUTLINE, Y: "#ffd43b", W: "#fff9db", g: "#d99216" },
      rows: [
        ".ooo........ooo.",
        "oYYYo......oYYYo",
        "oYWWYo....oYWWYo",
        "oYYYYYo..oYYYYYo",
        ".oYYYggooYYggYo.",
        "..oYYggYYggYYo..",
        "...ooggYYggoo...",
        "....oooooooo...."
      ]
    }
  });
})();
