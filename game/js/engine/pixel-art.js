// ============================================================
// 日式 RPG 像素美術與紙娃娃分層引擎 (Pixel Art & Paper-Doll Engine)
// 採用 24x24 / 16x16 點陣網格 + 清晰深色描邊 + image-rendering: pixelated
// ============================================================
(function () {
  const OUTLINE = "#1a1829";

  // 內容註冊表：由 content/art/*.js 填入
  const ITEM_ICONS = {};
  const CARD_ARTS = {};
  const MONSTERS = {};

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
    const gender = (appearance && appearance.gender) || "boy";
    const hairKey = (appearance && appearance.hairColor) || "brown";
    const hair = HAIR_PALETTES[hairKey] || HAIR_PALETTES.brown;

    // 雙腳與靴子
    drawGrid(ctx, 8, 19, [
      "ooo..ooo",
      "obboobbo",
      "oBBoBBBo",
      "oooooooo"
    ], { o: OUTLINE, b: "#6e4228", B: "#965c38" });

    // 女生雙馬尾後層
    if (gender === "girl") {
      drawGrid(ctx, 4, 8, [
        ".oo..........oo.",
        "oHho........ohHo",
        "ohho........ohho",
        "odho........ohdo",
        ".oo..........oo."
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
    if (gender === "girl") {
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

  function drawHero(canvas, appearance, equipment) {
    const eq = equipment || {};
    const slots = [
      { key: "cape", drawBuiltin: drawCapeLayer },
      { key: "__body__", drawBuiltin: null },
      { key: "armor", drawBuiltin: drawArmorLayer },
      { key: "helmet", drawBuiltin: drawHelmetLayer },
      { key: "shield", drawBuiltin: drawShieldLayer },
      { key: "weapon", drawBuiltin: drawWeaponLayer }
    ];

    // 查詢是否有任何已穿戴部位在 Google Sheets 指定了自訂紙娃娃圖層網址
    const customUrls = {};
    let hasCustomLayer = false;
    if (window.GameData && typeof window.GameData.getItemById === "function") {
      ["cape", "armor", "helmet", "shield", "weapon"].forEach((slot) => {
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
      drawArmorLayer(ctx, eq.armor);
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
    const icons = ITEM_ICONS;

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
    const arts = CARD_ARTS;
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

    (MONSTERS[monsterId] || MONSTERS.demon_king)(ctx, o);
  }

  window.PixelArt = {
    OUTLINE,
    drawGrid,
    r,
    p,
    addIcons: (obj) => Object.assign(ITEM_ICONS, obj),
    addCardArts: (obj) => Object.assign(CARD_ARTS, obj),
    addMonster: (id, fn) => { MONSTERS[id] = fn; },
    drawHero,
    drawItemIcon,
    drawCardArt,
    drawMonster,
    HAIR_PALETTES
  };
})();
