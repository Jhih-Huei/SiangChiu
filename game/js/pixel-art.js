// ============================================================
// 日式 RPG 像素美術與紙娃娃分層引擎 (Pixel Art & Paper-Doll Engine)
// 採用 24x24 / 16x16 點陣網格 + 清晰深色描邊 + image-rendering: pixelated
// ============================================================
(function () {
  const OUTLINE = "#1a1829";

  const HAIR_PALETTES = {
    brown: { base: "#7c4a2d", hi: "#a86b43", dark: "#4e2d1a" },
    black: { base: "#2f3547", hi: "#525b76", dark: "#191c28" },
    gold:  { base: "#e5a935", hi: "#ffe07d", dark: "#a86e14" },
    blue:  { base: "#2d68b8", hi: "#5ba0f2", dark: "#1b3f75" }
  };

  function setupCanvas(canvas, gridW, gridH) {
    canvas.width = gridW;
    canvas.height = gridH;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, gridW, gridH);
    return ctx;
  }

  function r(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function p(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  }

  function drawGrid(ctx, ox, oy, rows, palette) {
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        const col = palette[ch];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(ox + x, oy + y, 1, 1);
        }
      }
    }
  }

  // ------------------------------------------------------------
  // 1. 紙娃娃勇者圖層 (24x24)
  // ------------------------------------------------------------
  function drawCapeLayer(ctx, capeId) {
    if (!capeId || capeId === "none") return;
    if (capeId === "red_cape") {
      drawGrid(ctx, 5, 13, [
        "..oooooooooo..",
        ".orrrrrrrrrro.",
        ".orRRRRRRRRro.",
        "orrrrrrrrrrrro",
        "orrddrrrrddrro",
        "orrrrrrrrrrrro",
        "oooorrrrrroooo",
        "...oooooooo..."
      ], { o: OUTLINE, r: "#d9383a", R: "#ff6b6b", d: "#9c1f24" });
    } else if (capeId === "star_cape") {
      drawGrid(ctx, 5, 13, [
        "..oooooooooo..",
        ".obbbbbbbbbbo.",
        ".obbbYbbYbbbo.",
        "obbbbbbbbbbbbo",
        "obYbbbbbbbbYbo",
        "obbbbYbbYbbbbo",
        "oooobbbbbboooo",
        "...oooooooo..."
      ], { o: OUTLINE, b: "#264694", Y: "#ffe066" });
    } else if (capeId === "invisibility_cloak") {
      drawGrid(ctx, 5, 13, [
        "..oooooooooo..",
        ".oCCCCCCCCCCo.",
        ".ocWccccccWco.",
        "occcvccccvccco",
        "occcccWWccccco",
        "ocvccccccccvco",
        "oooccccccccooo",
        "...oooooooo..."
      ], {
        o: "rgba(76, 95, 168, 0.72)",
        c: "rgba(125, 211, 252, 0.35)",
        C: "rgba(186, 230, 253, 0.58)",
        v: "rgba(167, 139, 250, 0.45)",
        W: "#ffffff"
      });
    } else if (capeId === "gold_wings") {
      drawGrid(ctx, 1, 9, [
        ".ooo................ooo.",
        "oYYYo..............oYYYo",
        "oYWWYo............oYWWYo",
        "oYYYYYo..oooooo..oYYYYYo",
        ".oYYYggooYYYYYYooggYYYo.",
        "..oYYggYYYYYYYYYYggYYo..",
        "...ooggYYYYYYYYYYggoo...",
        "....oooYYYYYYYYYYooo....",
        "......oooooooooooo......"
      ], { o: OUTLINE, Y: "#ffd147", W: "#fff8cc", g: "#d99216" });
    }
  }

  function drawHeroBase(ctx, appearance) {
    const hairStyle = (appearance && appearance.hairStyle)
      || (appearance && appearance.gender === "girl" ? "twintails" : "short");
    const hairKey = (appearance && appearance.hairColor) || "brown";
    const hair = HAIR_PALETTES[hairKey] || HAIR_PALETTES.brown;

    // 雙腳與靴子
    drawGrid(ctx, 8, 19, [
      "ooo..ooo",
      "obboobbo",
      "oBBoBBBo",
      "oooooooo"
    ], { o: OUTLINE, b: "#6e4228", B: "#965c38" });

    // 髮型後層（去性別化：短髮／長髮／雙馬尾自由選）
    if (hairStyle === "twintails") {
      drawGrid(ctx, 4, 8, [
        ".oo..........oo.",
        "oHho........ohHo",
        "ohho........ohho",
        "odho........ohdo",
        ".oo..........oo."
      ], { o: OUTLINE, h: hair.base, H: hair.hi, d: hair.dark });
    } else if (hairStyle === "long") {
      drawGrid(ctx, 5, 7, [
        ".oo........oo.",
        "oHho......ohHo",
        "ohho......ohho",
        "ohho......ohho",
        "ohho......ohho",
        "ohho......ohho",
        "odho......ohdo",
        ".ood......doo.",
        "..oo......oo.."
      ], { o: OUTLINE, h: hair.base, H: hair.hi, d: hair.dark });
    }

    // 頭部外框 + 皮膚 + 眼睛 + 可愛腮紅
    drawGrid(ctx, 6, 4, [
      "..oooooooo..",
      ".oHHHHHHHHo.",
      "oHhhhhhhhhHo",
      "ohhhsssshhho",
      "ohssssssssho",
      "osssssssssso",
      "ossEssssEsso",
      "ossKssssKsso",
      "osppssssppso",
      ".osssssssso.",
      "..oooooooo.."
    ], {
      o: OUTLINE,
      h: hair.base,
      H: hair.hi,
      s: "#ffdbb5",
      E: "#1a1829",
      K: "#3b5998",
      p: "#ff99a8"
    });

    // 眼睛亮點
    p(ctx, 9, 10, "#ffffff");
    p(ctx, 14, 10, "#ffffff");

    // 瀏海小層次
    r(ctx, 8, 6, 8, 2, hair.base);
    p(ctx, 9, 6, hair.hi);
    p(ctx, 13, 6, hair.hi);
    p(ctx, 11, 8, hair.base);
    if (hairStyle === "twintails" || hairStyle === "long") {
      p(ctx, 7, 10, hair.base);
      p(ctx, 16, 10, hair.base);
    }

    // 基礎身體與雙手
    drawGrid(ctx, 6, 14, [
      "..oooooooo..",
      ".ossbbbbssso".slice(0, 12),
      "osssbbbbssso",
      "osooobbbooso",
      ".ooobbbbooo.",
      "...oooooo..."
    ], { o: OUTLINE, s: "#ffdbb5", b: "#3c8dbc" });
  }

  function drawArmorLayer(ctx, armorId) {
    const id = armorId || "cloth_tunic";
    if (id === "cloth_tunic") {
      drawGrid(ctx, 7, 14, [
        ".oooooooo.",
        "otttttttto",
        "otTTttTTto",
        "otbbYYbbto",
        "otttttttto",
        ".oooooooo."
      ], { o: OUTLINE, t: "#3b82c4", T: "#6ab0f3", b: "#704225", Y: "#ffd147" });
    } else if (id === "leather_vest") {
      drawGrid(ctx, 7, 14, [
        ".oooooooo.",
        "oggggggggo",
        "ogLLbbLLgo",
        "ogbbYYbbgo",
        "ogLLLLLLgo",
        ".oooooooo."
      ], { o: OUTLINE, g: "#3f9c54", L: "#8f5633", b: "#542f18", Y: "#ffd147" });
    } else if (id === "silver_armor") {
      drawGrid(ctx, 7, 14, [
        ".oooooooo.",
        "oSSWWWWSSo",
        "oSSsBBsSSo",
        "oSSsYYsSSo",
        "oSSssssSSo",
        ".oooooooo."
      ], { o: OUTLINE, S: "#b8c7d9", W: "#eef5fc", s: "#7a8da6", B: "#3170c9", Y: "#ffd147" });
    } else if (id === "star_robe") {
      drawGrid(ctx, 7, 14, [
        ".oooooooo.",
        "oPPYYYYPPo",
        "oPpPPPPpPo",
        "oPPYPPYPPo",
        "oYYYYYYYYo",
        ".oooooooo."
      ], { o: OUTLINE, P: "#30499b", p: "#5374d6", Y: "#ffe066" });
    } else if (id === "skull_armor") {
      drawGrid(ctx, 7, 14, [
        ".oooooooo.",
        "oSSWWWWSSo",
        "oKKoWWoKKo",
        "oKKWWWWKKo",
        "oPPKWWKPPo",
        ".oooooooo."
      ], { o: OUTLINE, K: "#3b3654", W: "#f8f9fa", S: "#cbd5e1", P: "#a855f7" });
    } else if (id === "dragon_armor") {
      drawGrid(ctx, 7, 14, [
        ".oooooooo.",
        "oRRYYYYRRo",
        "oRrrYYrrRo",
        "oRRYYYYRRo",
        "oYrrrrrrYo",
        ".oooooooo."
      ], { o: OUTLINE, R: "#c92a2a", r: "#871414", Y: "#ffd43b" });
    }
  }

  function drawHelmetLayer(ctx, helmetId) {
    if (!helmetId || helmetId === "none") return;
    if (helmetId === "red_bandana") {
      drawGrid(ctx, 6, 5, [
        ".oooooooooo.",
        "orrrrrrrrrro",
        "orrrYYYYrrro",
        ".oooooooooo."
      ], { o: OUTLINE, r: "#e03131", Y: "#ffd43b" });
    } else if (helmetId === "straw_hat") {
      drawGrid(ctx, 4, 2, [
        "....oooooooo....",
        "...oyYYYYYYyo...",
        "..oyYYYYYYYYyo..",
        "ooorrrrrrrrrrooo",
        "oyYYYYYYYYYYYYyo",
        "oooooooooooooooo"
      ], { o: OUTLINE, Y: "#f7d060", y: "#d49b27", r: "#e03131" });
    } else if (helmetId === "iron_helm") {
      drawGrid(ctx, 5, 2, [
        "....oooooo....",
        "..ooSWWWWS oo.".replace(" ", ""),
        ".oSSWWWWWWSSo.",
        ".oSSssYYssSSo.",
        "ooSSssssssSSoo",
        "oSSooooooooSSo"
      ], { o: OUTLINE, S: "#9fb0c4", W: "#e9f2fb", s: "#67788e", Y: "#ffd43b" });
    } else if (helmetId === "wizard_hat") {
      drawGrid(ctx, 4, 0, [
        ".......ooo......",
        "......oPPPo.....",
        ".....oPPYPPo....",
        "....oPPPPPPPo...",
        "...oPPPPPPPPPo..",
        ".ooYYYYYYYYYYoo.",
        "oPPPPPPPPPPPPPPo",
        "oooooooooooooooo"
      ], { o: OUTLINE, P: "#2d4ea8", Y: "#ffe066" });
    } else if (helmetId === "gold_crown") {
      drawGrid(ctx, 6, 1, [
        ".oo..oo..oo.",
        "oYYooYYooYYo",
        "oYYYYYYYYYYo",
        "oYRYYBBYYRYo",
        "oYYYYYYYYYYo",
        ".oooooooooo."
      ], { o: OUTLINE, Y: "#ffd43b", R: "#fa5252", B: "#339af0" });
    }
  }

  function drawShieldLayer(ctx, shieldId) {
    if (!shieldId || shieldId === "none") return;
    if (shieldId === "wood_shield") {
      drawGrid(ctx, 1, 13, [
        ".ooooo.",
        "obBBBbo",
        "obBYBbo",
        "obBBBbo",
        "obbbbbo",
        ".obbbo.",
        "..ooo.."
      ], { o: OUTLINE, b: "#704225", B: "#a6683c", Y: "#d9b675" });
    } else if (shieldId === "iron_shield") {
      drawGrid(ctx, 1, 13, [
        ".ooooo.",
        "oSWWWSo",
        "oSBBBS o".replace(" ", ""),
        "oSBYBSo",
        "oSsssSo",
        ".oSSSo.",
        "..ooo.."
      ], { o: OUTLINE, S: "#a5b6ca", W: "#eef5fc", s: "#6e8096", B: "#2b6cb0", Y: "#ffd43b" });
    } else if (shieldId === "holy_shield") {
      drawGrid(ctx, 1, 12, [
        ".ooooo.",
        "oYYYYYo",
        "oYWWWY o".replace(" ", ""),
        "oYWYWYo",
        "oYWWWY o".replace(" ", ""),
        "oYYYYYo",
        ".oYYYo.",
        "..ooo.."
      ], { o: OUTLINE, Y: "#ffd43b", W: "#ffffff" });
    } else if (shieldId === "rainbow_shield") {
      drawGrid(ctx, 1, 12, [
        ".ooooo.",
        "oYYYYYo",
        "oYRRRYo",
        "oYGGGYo",
        "oYBBBYo",
        "oYYYYYo",
        ".oYYYo.",
        "..ooo.."
      ], { o: OUTLINE, Y: "#ffe066", R: "#ff6b6b", G: "#51cf66", B: "#339af0" });
    }
  }

  function drawWeaponLayer(ctx, weaponId) {
    if (weaponId === "none") return;
    const id = weaponId || "wood_sword";
    if (id === "wood_sword") {
      drawGrid(ctx, 17, 7, [
        "...oo.",
        "..oBbo",
        "..oBbo",
        ".oBbo.",
        ".oBbo.",
        "oBbo..",
        "ooYYo.",
        ".obbo.",
        "..oo.."
      ], { o: OUTLINE, B: "#ba7d4c", b: "#7a4a24", Y: "#ffd43b" });
    } else if (id === "iron_sword") {
      drawGrid(ctx, 17, 6, [
        "....oo",
        "...oWS",
        "..oWSo",
        ".oWSo.",
        ".oWSo.",
        "oWSo..",
        "oYYoo.",
        "obYo..",
        ".oo..."
      ], { o: OUTLINE, W: "#f1f6fc", S: "#9cb0c9", Y: "#ffd43b", b: "#7a4a24" });
    } else if (id === "flame_sword") {
      drawGrid(ctx, 17, 5, [
        "...ooo",
        "..oFYo",
        "..oRYo",
        ".oFRYo",
        ".oRYo.",
        "oFRo..",
        "oYYoo.",
        "oRbo..",
        ".oo..."
      ], { o: OUTLINE, F: "#ff922b", R: "#f03e3e", Y: "#fff3bf", b: "#5c2b16" });
    } else if (id === "thunder_wand") {
      drawGrid(ctx, 17, 5, [
        "..ooo.",
        ".oYYYo",
        "oYWWYo",
        ".oYYYo",
        "..oBo.",
        ".oBo..",
        ".oBo..",
        "oBo...",
        "oo...."
      ], { o: OUTLINE, Y: "#ffd43b", W: "#ffffff", B: "#339af0" });
    } else if (id === "star_blade") {
      drawGrid(ctx, 16, 4, [
        "....ooo",
        "...oCWo",
        "..oCWYo",
        ".oCWYo.",
        ".oCWYo.",
        "oCWYo..",
        "oYYYoo.",
        "oBYYo..",
        ".ooo..."
      ], { o: OUTLINE, C: "#4dabf7", W: "#ffffff", Y: "#ffe066", B: "#228be6" });
    } else if (id === "diamond_slingshot") {
      drawGrid(ctx, 16, 7, [
        "oo...oo",
        "oWoooWo",
        "oDYPYDo",
        ".oDWDo.",
        "..oDo..",
        "..oWo..",
        "..oYo..",
        "..ooo.."
      ], { o: OUTLINE, D: "#22d3ee", W: "#e0faff", Y: "#ffd43b", P: "#ff6b9d" });
    } else if (id === "diamond_bow") {
      drawGrid(ctx, 17, 6, [
        "ooo....",
        "oSWo...",
        "oSoDo..",
        "oS.oDo.",
        "oYWWWDo",
        "oS.oDo.",
        "oSoDo..",
        "oSWo...",
        "ooo...."
      ], { o: OUTLINE, D: "#22d3ee", W: "#e0faff", Y: "#ffd43b", S: "#e2e8f0" });
    }
  }

  // 外部圖片快取（支援 Google Sheets 填入自訂 PNG 網址或相對 assets/ 路徑）
  const IMAGE_CACHE = new Map();

  function isImageUrl(src) {
    if (!src || typeof src !== "string") return false;
    const s = src.trim();
    return /^(https?:\/\/|data:image\/|assets\/|\.\/|\.\.\/)/i.test(s) || /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(s);
  }

  function stripPixelPrefix(src) {
    if (!src || typeof src !== "string") return "";
    return src.trim().replace(/^pixel:/i, "");
  }

  function getCachedImage(url, onLoad) {
    const key = url.trim();
    let entry = IMAGE_CACHE.get(key);
    if (!entry) {
      entry = { img: new Image(), loaded: false, error: false, callbacks: [] };
      entry.img.crossOrigin = "anonymous";
      entry.img.onload = () => {
        entry.loaded = true;
        entry.callbacks.forEach((fn) => fn(entry.img));
        entry.callbacks = [];
      };
      entry.img.onerror = () => {
        entry.error = true;
        entry.callbacks = [];
      };
      entry.img.src = key;
      IMAGE_CACHE.set(key, entry);
    }
    if (entry.loaded) return entry.img;
    if (!entry.error && typeof onLoad === "function") {
      entry.callbacks.push(onLoad);
    }
    return null;
  }

  function drawBootsLayer(ctx, bootsId) {
    if (!bootsId || bootsId === "none") return;
    if (bootsId === "leather_boots") {
      drawGrid(ctx, 8, 19, [
        "ooo..ooo",
        "oBBoBBBo",
        "oYYooYYo",
        "oooooooo"
      ], { o: OUTLINE, B: "#9c5e35", Y: "#e3b26f" });
    } else if (bootsId === "swift_boots") {
      drawGrid(ctx, 7, 19, [
        ".ooo..ooo.",
        "oWCCooCCWo",
        "oCCCooCCCo",
        ".oooooooo."
      ], { o: OUTLINE, C: "#38d9a9", W: "#ffffff" });
    } else if (bootsId === "star_boots") {
      drawGrid(ctx, 7, 19, [
        ".ooo..ooo.",
        "oYPPooPPYo",
        "oPPYooYPPo",
        ".oooooooo."
      ], { o: OUTLINE, P: "#3b5bdb", Y: "#ffe066" });
    } else if (bootsId === "dragon_boots") {
      drawGrid(ctx, 7, 19, [
        ".ooo..ooo.",
        "oYRRooRRYo",
        "oRRYooYRRo",
        ".oooooooo."
      ], { o: OUTLINE, R: "#e03131", Y: "#ffd43b" });
    }
  }

  function drawGlovesLayer(ctx, glovesId) {
    if (!glovesId || glovesId === "none") return;
    if (glovesId === "cloth_gloves") {
      drawGrid(ctx, 6, 15, [
        ".oo......oo.",
        "oWBo....oBWo",
        ".oo......oo."
      ], { o: OUTLINE, W: "#f8f9fa", B: "#74c0fc" });
    } else if (glovesId === "leather_gloves") {
      drawGrid(ctx, 6, 15, [
        ".oo......oo.",
        "oBYo....oYBo",
        ".oo......oo."
      ], { o: OUTLINE, B: "#9c5e35", Y: "#ffd43b" });
    } else if (glovesId === "knight_gauntlets") {
      drawGrid(ctx, 6, 15, [
        ".oo......oo.",
        "oSWo....oWSo",
        "oSSo....oSSo"
      ], { o: OUTLINE, S: "#adb5bd", W: "#ffffff" });
    } else if (glovesId === "dragon_gauntlets") {
      drawGrid(ctx, 6, 15, [
        ".oo......oo.",
        "oRYo....oYRo",
        "oRRo....oRRo"
      ], { o: OUTLINE, R: "#e03131", Y: "#ffd43b" });
    }
  }

  function drawHero(canvas, appearance, equipment) {
    const eq = equipment || {};
    const slots = [
      { key: "cape", drawBuiltin: drawCapeLayer },
      { key: "__body__", drawBuiltin: null },
      { key: "boots", drawBuiltin: drawBootsLayer },
      { key: "armor", drawBuiltin: drawArmorLayer },
      { key: "gloves", drawBuiltin: drawGlovesLayer },
      { key: "helmet", drawBuiltin: drawHelmetLayer },
      { key: "shield", drawBuiltin: drawShieldLayer },
      { key: "weapon", drawBuiltin: drawWeaponLayer }
    ];

    // 查詢是否有任何已穿戴部位在 Google Sheets 指定了自訂紙娃娃圖層網址
    const customUrls = {};
    let hasCustomLayer = false;
    if (window.GameData && typeof window.GameData.getItemById === "function") {
      ["cape", "boots", "armor", "gloves", "helmet", "shield", "weapon"].forEach((slot) => {
        const itemId = eq[slot];
        if (!itemId || itemId === "none") return;
        const item = window.GameData.getItemById(itemId, slot);
        if (item && isImageUrl(item.dollLayerUrl)) {
          customUrls[slot] = item.dollLayerUrl;
          hasCustomLayer = true;
        }
      });
    }

    if (!hasCustomLayer) {
      const ctx = setupCanvas(canvas, 24, 24);
      drawCapeLayer(ctx, eq.cape);
      drawHeroBase(ctx, appearance);
      drawBootsLayer(ctx, eq.boots);
      drawArmorLayer(ctx, eq.armor);
      drawGlovesLayer(ctx, eq.gloves);
      drawHelmetLayer(ctx, eq.helmet);
      drawShieldLayer(ctx, eq.shield);
      drawWeaponLayer(ctx, eq.weapon);
      return;
    }

    // 96x96 畫布：將 24x24 內建層（4倍縮放）與外部自訂透明 PNG 精準疊合
    const ctx = setupCanvas(canvas, 96, 96);
    const tmp = document.createElement("canvas");
    tmp.width = 24;
    tmp.height = 24;
    const tctx = tmp.getContext("2d");
    tctx.imageSmoothingEnabled = false;

    const redraw = () => drawHero(canvas, appearance, equipment);

    slots.forEach((s) => {
      if (s.key === "__body__") {
        tctx.clearRect(0, 0, 24, 24);
        drawHeroBase(tctx, appearance);
        ctx.drawImage(tmp, 0, 0, 96, 96);
        return;
      }
      const url = customUrls[s.key];
      if (url) {
        const img = getCachedImage(url, redraw);
        if (img) {
          ctx.drawImage(img, 0, 0, 96, 96);
          return;
        }
      }
      // 尚未載入完成或無自訂網址時，使用內建像素層（零閃爍）
      tctx.clearRect(0, 0, 24, 24);
      s.drawBuiltin(tctx, eq[s.key]);
      ctx.drawImage(tmp, 0, 0, 96, 96);
    });
  }

  // ------------------------------------------------------------
  // 2. 裝備小圖示 (16x16)
  // ------------------------------------------------------------
  function drawItemIcon(canvas, itemIdOrUrl, fallbackId) {
    if (isImageUrl(itemIdOrUrl)) {
      const img = getCachedImage(itemIdOrUrl, () => drawItemIcon(canvas, itemIdOrUrl, fallbackId));
      if (img) {
        const ctxImg = setupCanvas(canvas, 64, 64);
        ctxImg.drawImage(img, 0, 0, 64, 64);
        return;
      }
      if (!fallbackId) {
        setupCanvas(canvas, 64, 64);
        return;
      }
    }
    const itemId = stripPixelPrefix(isImageUrl(itemIdOrUrl) ? fallbackId : itemIdOrUrl);
    const ctx = setupCanvas(canvas, 16, 16);
    const icons = {
      bare_hands: {
        pal: { o: OUTLINE, s: "#ffdbb5", H: "#fff0db", d: "#d9a273" },
        rows: [
          "....oooooooo....",
          "...oHHoHHoHHo...",
          "..oHssHssHssHo..",
          "..osssssssssso..",
          "..osddssssddso..",
          ".ooHssssssssso..",
          "oHHssssssssddo..",
          "osssddssssdddo..",
          ".ooossssssddo...",
          "...oosssssdo....",
          "....ossssdo.....",
          "....osdddo......",
          "....oooooo......"
        ]
      },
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
      diamond_slingshot: {
        pal: { o: OUTLINE, D: "#22d3ee", W: "#e0faff", d: "#0891b2", Y: "#ffd43b", P: "#ff6b9d" },
        rows: [
          "..ooo......ooo..",
          ".oWWDo....oDWWo.",
          ".oDWDoo..ooDWDo.",
          "..oDWDPPPPDWDo..",
          "...oDWdYYdWDo...",
          "....oDWWWWDo....",
          ".....oDddDo.....",
          "......oDWo......",
          "......oDdo......",
          "......oDWo......",
          "......oDdo......",
          ".....oYDDYo.....",
          "......oooo......"
        ]
      },
      diamond_bow: {
        pal: { o: OUTLINE, D: "#22d3ee", W: "#e0faff", d: "#0891b2", Y: "#ffd43b", S: "#e2e8f0" },
        rows: [
          "...oooo.........",
          "..oSWWDo........",
          "..oSoDWDo.......",
          "..oS..oDWo......",
          "..oS...oDWo.oo..",
          ".oYYooo.oDWoWDo.",
          "oYWWWWWWWWWWWDDo",
          ".oYYooo.oDWoWDo.",
          "..oS...oDWo.oo..",
          "..oS..oDWo......",
          "..oSoDWDo.......",
          "..oSWWDo........",
          "...oooo........."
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
      skull_armor: {
        pal: { o: OUTLINE, K: "#3b3654", k: "#231f36", W: "#f8f9fa", S: "#cbd5e1", P: "#a855f7" },
        rows: [
          "....ooo..ooo....",
          "..ooSSSooSSSoo..",
          ".oSSKKKKKKKKSSo.",
          ".oSKKWWWWWWKKSo.",
          ".ooooWWWWWWoooo.",
          "....oWoWWoWo....",
          "....oWWWWWWo....",
          "....oKWoWoKo....",
          "....oKkkkkKo....",
          "...ooPPPPPPoo...",
          "...oooooooooo..."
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
      invisibility_cloak: {
        pal: {
          o: "rgba(76, 95, 168, 0.72)",
          c: "rgba(125, 211, 252, 0.35)",
          C: "rgba(186, 230, 253, 0.58)",
          v: "rgba(167, 139, 250, 0.45)",
          W: "#ffffff",
          Y: "#67e8f9"
        },
        rows: [
          ".....oooooo.....",
          "....oCCCCCCo....",
          "...oCccccccCo...",
          "...oYYccccYYo...",
          "..ocCCvvvvCCco..",
          "..ocWccccccWco..",
          ".occcvccccvccco.",
          ".occcccWWccccco.",
          "ocvccccccccccvco",
          "ooocccWccWcccooo",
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
      },
      cloth_gloves: {
        pal: { o: OUTLINE, W: "#f1f6fc", B: "#74c0fc", b: "#339af0" },
        rows: [
          ".....oo.oo.oo...",
          "....oWWoWWoWWo..",
          "..oooWWWWWWWWo..",
          ".oWWoWWWWWWWWo..",
          ".oWWWWWWWWWWWo..",
          "..oWWWWWWWWWWo..",
          "...oBBBBBBBBo...",
          "...obbbbbbbbo...",
          "....oooooooo...."
        ]
      },
      leather_gloves: {
        pal: { o: OUTLINE, L: "#a6683c", d: "#704225", Y: "#ffd43b" },
        rows: [
          ".....oo.oo.oo...",
          "....oLLoLLoLLo..",
          "..oooLLLLLLLLo..",
          ".oLLoLLLLLLLLo..",
          ".oLLLLLLLLLLLo..",
          "..oLLLLLLLLLLo..",
          "...oYYYYYYYYo...",
          "...oddddddddo...",
          "....oooooooo...."
        ]
      },
      knight_gauntlets: {
        pal: { o: OUTLINE, S: "#adb5bd", W: "#f1f6fc", s: "#6c757d", Y: "#ffd43b" },
        rows: [
          ".....oo.oo.oo...",
          "....oWWoWWoWWo..",
          "..oooSWWWWWWWo..",
          ".oSWoSSSSSSSSo..",
          ".oSSSWWWSSSSSo..",
          "..oSSSSSSSSSSo..",
          "...oYYYYYYYYo...",
          "...osssssssso...",
          "....oooooooo...."
        ]
      },
      dragon_gauntlets: {
        pal: { o: OUTLINE, R: "#e03131", r: "#9c1919", Y: "#ffd43b", O: "#ff922b" },
        rows: [
          ".....oo.oo.oo...",
          "....oYYoYYoYYo..",
          "..oooRRRRRRRRo..",
          ".oRRoROORRRRRo..",
          ".oRRRRYYRRRRRo..",
          "..oRRRRRRRRRRo..",
          "...oYYYYYYYYo...",
          "...orrrrrrrro...",
          "....oooooooo...."
        ]
      },
      leather_boots: {
        pal: { o: OUTLINE, B: "#a6683c", d: "#6e4228", Y: "#e3b26f" },
        rows: [
          ".....oooooo.....",
          ".....oYYYYo.....",
          ".....oBBBBo.....",
          ".....oBBBBo.....",
          "....ooBBBBoo....",
          "...oBBBBBBBBo...",
          "..oBBBBBBBBBo...",
          "..odddddddddo...",
          "..ooooooooooo..."
        ]
      },
      swift_boots: {
        pal: { o: OUTLINE, C: "#20c997", W: "#ffffff", c: "#0ca678" },
        rows: [
          "..oo.oooooo.....",
          ".oWWoCCCCCCo....",
          "..oooCWWWWCo....",
          ".....oCCCCo.....",
          "....ooCCCCoo....",
          "...oCCCCCCCCo...",
          "..oCCCCCCCCCo...",
          "..occccccccco...",
          "..ooooooooooo..."
        ]
      },
      star_boots: {
        pal: { o: OUTLINE, P: "#3b5bdb", p: "#5c7cfa", Y: "#ffe066" },
        rows: [
          ".....oooooo.....",
          ".....oYYYYo.....",
          ".....oPPpPo.....",
          ".....oPYPPo.....",
          "....ooPPPPoo....",
          "...oPPYPPPPPo...",
          "..oPPPPPPPPPo...",
          "..oYYYYYYYYYo...",
          "..ooooooooooo..."
        ]
      },
      dragon_boots: {
        pal: { o: OUTLINE, R: "#e03131", r: "#871414", Y: "#ffd43b" },
        rows: [
          ".....oooooo.....",
          ".....oYYYYo.....",
          ".....oRRRRo.....",
          ".....oRYYRo.....",
          "....ooRRRRoo....",
          "...oRRYRRRRRo...",
          "..oRRRRRRRRRo...",
          "..orrrrrrrrro...",
          "..ooooooooooo..."
        ]
      }
    };

    const def = icons[itemId];
    if (!def) {
      // 空白「無裝備」圖示
      drawGrid(ctx, 3, 3, [
        "..oooooo..",
        ".o......o.",
        "o..oooo..o",
        "o.o....o.o",
        "o.o....o.o",
        "o..oooo..o",
        ".o......o.",
        "..oooooo.."
      ], { o: "#7b879c" });
      return;
    }
    const oy = Math.floor((16 - def.rows.length) / 2);
    drawGrid(ctx, 0, oy, def.rows, def.pal);
  }

  // ------------------------------------------------------------
  // 3. 卡牌插畫圖示 (16x16)
  // ------------------------------------------------------------
  function drawCardArt(canvas, artIdOrUrl, fallbackId) {
    if (isImageUrl(artIdOrUrl)) {
      const img = getCachedImage(artIdOrUrl, () => drawCardArt(canvas, artIdOrUrl, fallbackId));
      if (img) {
        const ctxImg = setupCanvas(canvas, 64, 64);
        ctxImg.drawImage(img, 0, 0, 64, 64);
        return;
      }
      if (!fallbackId) {
        setupCanvas(canvas, 64, 64);
        return;
      }
    }
    const artId = stripPixelPrefix(isImageUrl(artIdOrUrl) ? fallbackId : artIdOrUrl);
    const ctx = setupCanvas(canvas, 16, 16);
    const arts = {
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
      },
      brush: {
        pal: { o: OUTLINE, b: "#8d5524", B: "#c68642", Y: "#ffd43b", W: "#fffdf5", k: "#1f2937", C: "#4dabf7" },
        rows: [
          "...........ooo..",
          "..........oBbo..",
          ".........oBbo...",
          "........oBbo....",
          "..oo...oBbo.....",
          ".oCCo.oYYo......",
          "..oo.oWWYo..oo..",
          "....oWWko..oCCo.",
          "...oWkko....oo..",
          "..oWkkko........",
          "..okkko.........",
          "..okko..........",
          "...oo..........."
        ]
      }
    };
    const def = arts[artId] || arts.slash;
    const oy = Math.floor((16 - def.rows.length) / 2);
    drawGrid(ctx, 0, oy, def.rows, def.pal);
  }

  // ------------------------------------------------------------
  // 4. 怪物與大魔王像素圖鑑 (24x24)
  // ------------------------------------------------------------
  function drawMonster(canvas, monsterIdOrUrl, fallbackId) {
    if (isImageUrl(monsterIdOrUrl)) {
      const img = getCachedImage(monsterIdOrUrl, () => drawMonster(canvas, monsterIdOrUrl, fallbackId));
      if (img) {
        const ctxImg = setupCanvas(canvas, 96, 96);
        ctxImg.drawImage(img, 0, 0, 96, 96);
        return;
      }
      if (!fallbackId) {
        setupCanvas(canvas, 96, 96);
        return;
      }
    }
    const monsterId = stripPixelPrefix(isImageUrl(monsterIdOrUrl) ? fallbackId : monsterIdOrUrl);
    const ctx = setupCanvas(canvas, 24, 24);
    const o = OUTLINE;

    switch (monsterId) {
      case "slime_zh": { // 國文：錯字史萊姆（藍綠水滴＋小鉛筆頭）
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
        break;
      }
      case "bat_zh": { // 國文：注音蝙蝠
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
        break;
      }
      case "golem_zh": { // 國文頭目：文字石巨人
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
        break;
      }
      case "slime_en": { // 英文：字母史萊姆（陽光橘黃）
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
        break;
      }
      case "fox_en": { // 英文：單字小狐狸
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
        break;
      }
      case "owl_en": { // 英文頭目：ABC 貓頭鷹王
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
        break;
      }
      case "dragon_math": { // 數學：加法小火龍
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
        break;
      }
      case "rock_math": { // 數學：減法岩石怪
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
        break;
      }
      case "lava_math": { // 數學頭目：數字熔岩王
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
        break;
      }
      case "crab_sci": { // 自然：泡泡小螃蟹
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
        break;
      }
      case "jelly_sci": { // 自然：雷雲小水母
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
        break;
      }
      case "tree_sci": { // 自然頭目：四季大樹精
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
        break;
      }
      case "knight_boss": { // 魔王城守衛：暗黑騎士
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
        break;
      }
      case "demon_king":
      default: { // 最終大魔王：暗黑題庫大魔王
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
        break;
      }
    }
  }

  window.PixelArt = {
    drawHero,
    drawItemIcon,
    drawCardArt,
    drawMonster,
    HAIR_PALETTES
  };
})();
