// ============================================================
// 手寫漢字辨識與美觀評分引擎 (Handwriting Recognizer & Grader)
// 架構設計：
//   - 預設 mode = "local"：純前端離線運作（距離場比對 + 混淆字競爭 + 四維美觀打分）
//   - 保留 mode = "ai" / "hybrid" 擴充介面：未來可透過 Code.gs 串接 Gemini Vision
// ============================================================
(function () {
  const LAYOUT_SIZE = 96;
  const SHAPE_SIZE = 64;
  const SHAPE_PAD = 6; // 64x64 內部留白，字形落於 52x52
  const INF = 1e9;
  const FONT_STACK = '"BiauKai", "DFKai-SB", "標楷體", "Kaiti TC", "TW-Kai", "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", serif';
  const BASE_DISTRACTORS = ["一", "口", "十", "人", "大", "木", "日", "山"];

  const templateCache = new Map();

  // ------------------------------------------------------------
  // 1. 精確 2D 歐氏距離變換 (Felzenszwalb & Huttenlocher, O(W*H))
  // ------------------------------------------------------------
  function edt1d(f, n, d, v, z) {
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      while (true) {
        const r = v[k];
        s = ((f[q] + q * q) - (f[r] + r * r)) / (2 * (q - r));
        if (s <= z[k]) {
          k--;
        } else {
          break;
        }
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      const dx = q - v[k];
      d[q] = dx * dx + f[v[k]];
    }
  }

  function computeEDT(mask, size) {
    const f = new Float32Array(size);
    const d = new Float32Array(size);
    const v = new Int32Array(size);
    const z = new Float32Array(size + 1);
    const grid = new Float32Array(size * size);

    // 逐欄
    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        f[y] = mask[y * size + x] ? 0 : INF;
      }
      edt1d(f, size, d, v, z);
      for (let y = 0; y < size; y++) {
        grid[y * size + x] = d[y];
      }
    }
    // 逐列
    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        f[x] = grid[rowOff + x];
      }
      edt1d(f, size, d, v, z);
      for (let x = 0; x < size; x++) {
        grid[rowOff + x] = Math.sqrt(d[x]);
      }
    }
    return grid;
  }

  // ------------------------------------------------------------
  // 2. 二值化點陣分析工具 (Bounding Box + 3x3 密度特徵)
  // ------------------------------------------------------------
  function extractMaskFromCtx(ctx, size, alphaThreshold) {
    const img = ctx.getImageData(0, 0, size, size).data;
    const mask = new Uint8Array(size * size);
    let minX = size, minY = size, maxX = -1, maxY = -1, count = 0;
    let sumX = 0, sumY = 0;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const a = img[(y * size + x) * 4 + 3];
        if (a >= alphaThreshold) {
          mask[y * size + x] = 1;
          count++;
          sumX += x;
          sumY += y;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (count === 0) {
      return {
        mask,
        count: 0,
        bbox: { minX: 0, minY: 0, maxX: 0, maxY: 0, w: 0, h: 0, cx: size / 2, cy: size / 2 }
      };
    }
    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    return {
      mask,
      count,
      bbox: {
        minX,
        minY,
        maxX,
        maxY,
        w,
        h,
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2,
        massCx: sumX / count,
        massCy: sumY / count
      }
    };
  }

  function computeGrid3x3(mask, size, bbox) {
    const vec = new Float32Array(9);
    if (!bbox || bbox.w <= 0 || bbox.h <= 0) return vec;
    const padW = Math.max(bbox.w, 6);
    const padH = Math.max(bbox.h, 6);
    const ox = bbox.cx - padW / 2;
    const oy = bbox.cy - padH / 2;
    let total = 0;
    for (let y = bbox.minY; y <= bbox.maxY; y++) {
      const gy = Math.min(2, Math.max(0, Math.floor(((y - oy) / padH) * 3)));
      for (let x = bbox.minX; x <= bbox.maxX; x++) {
        if (!mask[y * size + x]) continue;
        const gx = Math.min(2, Math.max(0, Math.floor(((x - ox) / padW) * 3)));
        vec[gy * 3 + gx] += 1;
        total++;
      }
    }
    if (total > 0) {
      let norm = 0;
      for (let i = 0; i < 9; i++) norm += vec[i] * vec[i];
      norm = Math.sqrt(norm) || 1;
      for (let i = 0; i < 9; i++) vec[i] /= norm;
    }
    return vec;
  }

  function cosineSim(a, b) {
    let dot = 0;
    for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
    return Math.max(0, Math.min(1, dot));
  }

  // ------------------------------------------------------------
  // 3. 標準國字範本建構與快取
  // ------------------------------------------------------------
  function getCharTemplate(char) {
    if (templateCache.has(char)) return templateCache.get(char);

    // Step 1: 先畫在 128x128 取得精準字形範圍
    const rawSize = 128;
    const rawCanvas = document.createElement("canvas");
    rawCanvas.width = rawSize;
    rawCanvas.height = rawSize;
    const rctx = rawCanvas.getContext("2d", { willReadFrequently: true });
    rctx.clearRect(0, 0, rawSize, rawSize);
    rctx.fillStyle = "#000";
    rctx.font = `700 96px ${FONT_STACK}`;
    rctx.textAlign = "center";
    rctx.textBaseline = "middle";
    rctx.fillText(char, rawSize / 2, rawSize / 2 + 4);
    const rawInfo = extractMaskFromCtx(rctx, rawSize, 55);

    // Step 2: 裁切並等比例縮放至 64x64 正規化空間（供形狀比對）
    const shapeCanvas = document.createElement("canvas");
    shapeCanvas.width = SHAPE_SIZE;
    shapeCanvas.height = SHAPE_SIZE;
    const sctx = shapeCanvas.getContext("2d", { willReadFrequently: true });
    sctx.clearRect(0, 0, SHAPE_SIZE, SHAPE_SIZE);

    if (rawInfo.count > 0) {
      const inner = SHAPE_SIZE - SHAPE_PAD * 2;
      const scale = Math.min(inner / rawInfo.bbox.w, inner / rawInfo.bbox.h);
      const dw = rawInfo.bbox.w * scale;
      const dh = rawInfo.bbox.h * scale;
      const dx = (SHAPE_SIZE - dw) / 2;
      const dy = (SHAPE_SIZE - dh) / 2;
      sctx.drawImage(
        rawCanvas,
        rawInfo.bbox.minX,
        rawInfo.bbox.minY,
        rawInfo.bbox.w,
        rawInfo.bbox.h,
        dx,
        dy,
        dw,
        dh
      );
    }

    const shapeInfo = extractMaskFromCtx(sctx, SHAPE_SIZE, 45);
    const shapeDist = computeEDT(shapeInfo.mask, SHAPE_SIZE);
    const grid3x3 = computeGrid3x3(shapeInfo.mask, SHAPE_SIZE, shapeInfo.bbox);
    const aspect = shapeInfo.bbox.h > 0 ? shapeInfo.bbox.w / shapeInfo.bbox.h : 1;

    const tpl = {
      char,
      shapeMask: shapeInfo.mask,
      shapeDist,
      shapeCount: shapeInfo.count,
      shapeBbox: shapeInfo.bbox,
      grid3x3,
      aspect
    };
    templateCache.set(char, tpl);
    return tpl;
  }

  // ------------------------------------------------------------
  // 4. 玩家筆畫點陣化（分為「版面空間 96x96」與「形狀空間 64x64」）
  // ------------------------------------------------------------
  function drawStrokesToCtx(ctx, strokes, mapX, mapY, lineWidth) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#000";
    ctx.fillStyle = "#000";
    ctx.lineWidth = lineWidth;

    for (const stroke of strokes) {
      if (!stroke || stroke.length === 0) continue;
      if (stroke.length === 1) {
        const x = mapX(stroke[0].x);
        const y = mapY(stroke[0].y);
        ctx.beginPath();
        ctx.arc(x, y, lineWidth * 0.55, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(mapX(stroke[0].x), mapY(stroke[0].y));
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(mapX(stroke[i].x), mapY(stroke[i].y));
      }
      ctx.stroke();
    }
  }

  function analyzeUserStrokes(strokes) {
    // 1. 計算正規化座標 [0, 1] 下的筆畫統計
    let minX = 1, minY = 1, maxX = 0, maxY = 0;
    let totalLen = 0;
    let validStrokes = 0;
    let jitterEvents = 0;
    let totalSegments = 0;

    for (const stroke of strokes) {
      if (!stroke || stroke.length === 0) continue;
      validStrokes++;
      let prevDirX = 0, prevDirY = 0, hasPrevDir = false;
      let accX = stroke[0].x, accY = stroke[0].y;

      for (let i = 0; i < stroke.length; i++) {
        const pt = stroke[i];
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
        if (i > 0) {
          const dx = pt.x - stroke[i - 1].x;
          const dy = pt.y - stroke[i - 1].y;
          totalLen += Math.hypot(dx, dy);

          // 採樣距離 >= 0.025 再算方向變化，過濾掉觸控微抖
          const sdx = pt.x - accX;
          const sdy = pt.y - accY;
          const sdist = Math.hypot(sdx, sdy);
          if (sdist >= 0.028) {
            const nx = sdx / sdist;
            const ny = sdy / sdist;
            if (hasPrevDir) {
              const dot = prevDirX * nx + prevDirY * ny;
              totalSegments++;
              // 短距離大幅折返（超過 115 度）視為抖動／亂撇
              if (dot < -0.42 && sdist < 0.085) {
                jitterEvents++;
              }
            }
            prevDirX = nx;
            prevDirY = ny;
            hasPrevDir = true;
            accX = pt.x;
            accY = pt.y;
          }
        }
      }
    }

    // 2. 版面空間 (96x96)
    const layoutCanvas = document.createElement("canvas");
    layoutCanvas.width = LAYOUT_SIZE;
    layoutCanvas.height = LAYOUT_SIZE;
    const lctx = layoutCanvas.getContext("2d", { willReadFrequently: true });
    lctx.clearRect(0, 0, LAYOUT_SIZE, LAYOUT_SIZE);
    drawStrokesToCtx(lctx, strokes, (x) => x * LAYOUT_SIZE, (y) => y * LAYOUT_SIZE, 4.4);
    const layoutInfo = extractMaskFromCtx(lctx, LAYOUT_SIZE, 50);

    // 3. 正規化形狀空間 (64x64)
    const shapeCanvas = document.createElement("canvas");
    shapeCanvas.width = SHAPE_SIZE;
    shapeCanvas.height = SHAPE_SIZE;
    const sctx = shapeCanvas.getContext("2d", { willReadFrequently: true });
    sctx.clearRect(0, 0, SHAPE_SIZE, SHAPE_SIZE);

    const rawW = Math.max(0.01, maxX - minX);
    const rawH = Math.max(0.01, maxY - minY);
    const inner = SHAPE_SIZE - SHAPE_PAD * 2;
    const scale = Math.min(inner / rawW, inner / rawH);
    const dw = rawW * scale;
    const dh = rawH * scale;
    const ox = (SHAPE_SIZE - dw) / 2;
    const oy = (SHAPE_SIZE - dh) / 2;

    if (validStrokes > 0) {
      drawStrokesToCtx(
        sctx,
        strokes,
        (x) => ox + (x - minX) * scale,
        (y) => oy + (y - minY) * scale,
        4.2
      );
    }

    const shapeInfo = extractMaskFromCtx(sctx, SHAPE_SIZE, 45);
    const shapeDist = computeEDT(shapeInfo.mask, SHAPE_SIZE);
    const grid3x3 = computeGrid3x3(shapeInfo.mask, SHAPE_SIZE, shapeInfo.bbox);

    return {
      strokeCount: validStrokes,
      totalLen,
      jitterRatio: totalSegments > 0 ? jitterEvents / totalSegments : 0,
      normBbox: {
        minX,
        minY,
        maxX,
        maxY,
        w: maxX - minX,
        h: maxY - minY,
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2
      },
      layoutCount: layoutInfo.count,
      layoutRatio: layoutInfo.count / (LAYOUT_SIZE * LAYOUT_SIZE),
      shapeMask: shapeInfo.mask,
      shapeDist,
      shapeCount: shapeInfo.count,
      shapeBbox: shapeInfo.bbox,
      grid3x3,
      aspect: shapeInfo.bbox.h > 0 ? shapeInfo.bbox.w / shapeInfo.bbox.h : 1
    };
  }

  // ------------------------------------------------------------
  // 5. 雙向形狀相似度比對（使用者 vs 任意候選標準字）
  // ------------------------------------------------------------
  function compareShape(user, tpl) {
    if (!user.shapeCount || !tpl.shapeCount) {
      return { combined: 0, recall: 0, precision: 0, softF1: 0, gridCos: 0, chamferScore: 0 };
    }
    const tol = 5.2; // 64x64 空間內寬容半徑（約 8% 字寬）
    let sumU2R = 0, hitU = 0;
    let sumR2U = 0, hitR = 0;
    const len = SHAPE_SIZE * SHAPE_SIZE;

    for (let i = 0; i < len; i++) {
      if (user.shapeMask[i]) {
        const d = tpl.shapeDist[i];
        sumU2R += d;
        if (d <= tol) hitU++;
      }
      if (tpl.shapeMask[i]) {
        const d = user.shapeDist[i];
        sumR2U += d;
        if (d <= tol) hitR++;
      }
    }

    const meanU2R = sumU2R / user.shapeCount;
    const meanR2U = sumR2U / tpl.shapeCount;
    const precision = hitU / user.shapeCount;
    const recall = hitR / tpl.shapeCount;
    const softF1 = (precision + recall) > 0 ? (2 * precision * recall) / (precision + recall) : 0;

    const meanDist = 0.52 * meanR2U + 0.48 * meanU2R;
    const chamferScore = Math.exp(-0.155 * meanDist);
    const gridCos = cosineSim(user.grid3x3, tpl.grid3x3);

    // 長寬比輔助（避免把扁字「一」或細字當成方字）
    const clampAR = (a) => Math.max(0.28, Math.min(3.5, a));
    const uAR = clampAR(user.aspect);
    const rAR = clampAR(tpl.aspect);
    const aspectSim = Math.min(uAR / rAR, rAR / uAR);

    const combined =
      0.42 * chamferScore +
      0.34 * softF1 +
      0.16 * gridCos +
      0.08 * aspectSim;

    return {
      combined,
      chamferScore,
      precision,
      recall,
      softF1,
      gridCos,
      aspectSim,
      meanU2R,
      meanR2U
    };
  }

  // ------------------------------------------------------------
  // 6. 純前端評分核心 (Local Evaluator)
  // ------------------------------------------------------------
  function evaluateCharLocal(input) {
    const {
      char,
      strokes = [],
      expectedStrokes = 4,
      confusables = [],
      passScore = 60,
      usedHint = false
    } = input;

    const tpl = getCharTemplate(char);
    const user = analyzeUserStrokes(strokes);

    // A. 空白檢查
    if (user.strokeCount === 0 || user.layoutCount < 28 || user.totalLen < 0.14) {
      return {
        char,
        isCorrect: false,
        pass: false,
        status: "empty",
        score: 0,
        reasonsZy: ["還[ㄏㄞˊ]沒[ㄇㄟˊ]寫[ㄒㄧㄝˇ]完[ㄨㄢˊ]喔[˙ㄛ]！"],
        breakdown: { shape: 0, layout: 0, structure: 0, smoothness: 0 }
      };
    }

    // B. 亂塗作弊檢查（整格塗滿或線條超長）
    const maxLen = Math.max(8.5, expectedStrokes * 1.45);
    if (user.layoutRatio > 0.42 || user.totalLen > maxLen) {
      return {
        char,
        isCorrect: false,
        pass: false,
        status: "wrong",
        score: 0,
        reasonsZy: ["畫[ㄏㄨㄚˋ]太[ㄊㄞˋ]多[ㄉㄨㄛ]亂[ㄌㄨㄢˋ]線[ㄒㄧㄢˋ]囉[˙ㄌㄛ]，請[ㄑㄧㄥˇ]一[ㄧ]筆[ㄅㄧˇ]一[ㄧ]畫[ㄏㄨㄚˋ]寫[ㄒㄧㄝˇ]！"],
        breakdown: { shape: 0, layout: 0, structure: 0, smoothness: 0 }
      };
    }

    // C. 目標字相似度 + 混淆字競爭辨識
    const targetSim = compareShape(user, tpl);
    const candidateSet = new Set([...confusables, ...BASE_DISTRACTORS]);
    candidateSet.delete(char);

    let bestOther = null;
    candidateSet.forEach((otherChar) => {
      if (!otherChar || otherChar === char) return;
      const otherTpl = getCharTemplate(otherChar);
      const sim = compareShape(user, otherTpl);
      if (!bestOther || sim.combined > bestOther.combined) {
        bestOther = { char: otherChar, ...sim };
      }
    });

    // 判寫錯字條件
    const tooDifferent =
      targetSim.combined < 0.48 ||
      targetSim.recall < 0.36 ||
      targetSim.precision < 0.36;

    const looksLikeOther =
      bestOther &&
      bestOther.combined >= 0.55 &&
      bestOther.combined > targetSim.combined + 0.045;

    const extremeStrokeMismatch =
      (expectedStrokes >= 3 && user.strokeCount === 1 && targetSim.combined < 0.68) ||
      (user.strokeCount >= expectedStrokes * 3 + 4);

    if (tooDifferent || looksLikeOther || extremeStrokeMismatch) {
      const reasonsZy = [];
      if (looksLikeOther) {
        reasonsZy.push(`看[ㄎㄢˋ]起[ㄑㄧˇ]來[ㄌㄞˊ]像[ㄒㄧㄤˋ]「${bestOther.char}」，不[ㄅㄨˋ]是[ㄕˋ]「${char}」喔[˙ㄛ]！`);
      } else if (targetSim.recall < 0.40) {
        reasonsZy.push(`少[ㄕㄠˇ]了[˙ㄌㄜ]筆[ㄅㄧˇ]畫[ㄏㄨㄚˋ]，不[ㄅㄨˋ]像[ㄒㄧㄤˋ]「${char}」喔[˙ㄛ]！`);
      } else if (targetSim.precision < 0.40) {
        reasonsZy.push(`多[ㄉㄨㄛ]了[˙ㄌㄜ]不[ㄅㄨˋ]對[ㄉㄨㄟˋ]的[˙ㄉㄜ]筆[ㄅㄧˇ]畫[ㄏㄨㄚˋ]，再[ㄗㄞˋ]試[ㄕˋ]一[ㄧ]次[ㄘˋ]！`);
      } else {
        reasonsZy.push(`這[ㄓㄜˋ]個[˙ㄍㄜ]字[ㄗˋ]寫[ㄒㄧㄝˇ]錯[ㄘㄨㄛˋ]囉[˙ㄌㄛ]，正[ㄓㄥˋ]確[ㄑㄩㄝˋ]是[ㄕˋ]「${char}」！`);
      }
      return {
        char,
        isCorrect: false,
        pass: false,
        status: "wrong",
        score: 0,
        recognizedChar: looksLikeOther ? bestOther.char : null,
        reasonsZy,
        breakdown: {
          shape: Math.round(targetSim.combined * 45),
          layout: 0,
          structure: 0,
          smoothness: 0
        }
      };
    }

    // D. 確認寫對字 → 四維「工整度／美觀」評分（滿分 100）
    const reasonsZy = [];

    // 1) 字形準確度 (0 ~ 45)
    const shapeNorm = Math.max(0, Math.min(1, (targetSim.combined - 0.46) / 0.40));
    const shapeScore = Math.round(5 + shapeNorm * 40);
    if (shapeScore < 26) {
      reasonsZy.push("筆[ㄅㄧˇ]畫[ㄏㄨㄚˋ]位[ㄨㄟˋ]置[ㄓˋ]有[ㄧㄡˇ]點[ㄉㄧㄢˇ]歪[ㄨㄞ]，再[ㄗㄞˋ]工[ㄍㄨㄥ]整[ㄓㄥˇ]一[ㄧ]點[ㄉㄧㄢˇ]！");
    }

    // 2) 九宮格構圖與大小 (0 ~ 25)
    const nb = user.normBbox;
    const centerDist = Math.hypot(nb.cx - 0.5, nb.cy - 0.5);
    const centerScore = Math.round(13 * Math.max(0, Math.min(1, 1 - Math.max(0, centerDist - 0.06) / 0.22)));
    if (centerDist > 0.14) {
      reasonsZy.push("字[ㄗˋ]寫[ㄒㄧㄝˇ]偏[ㄆㄧㄢ]了[˙ㄌㄜ]，要[ㄧㄠˋ]寫[ㄒㄧㄝˇ]在[ㄗㄞˋ]格[ㄍㄜˊ]子[˙ㄗ]正[ㄓㄥˋ]中[ㄓㄨㄥ]間[ㄐㄧㄢ]喔[˙ㄛ]！");
    }

    const sizeSpan = Math.max(nb.w, nb.h);
    let sizeScore = 12;
    if (sizeSpan < 0.44) {
      sizeScore = Math.round(12 * Math.max(0, (sizeSpan - 0.14) / 0.30));
      if (sizeSpan < 0.38) {
        reasonsZy.push("字[ㄗˋ]寫[ㄒㄧㄝˇ]太[ㄊㄞˋ]小[ㄒㄧㄠˇ]了[˙ㄌㄜ]，再[ㄗㄞˋ]寫[ㄒㄧㄝˇ]大[ㄉㄚˋ]一[ㄧ]點[ㄉㄧㄢˇ]！");
      }
    } else if (sizeSpan > 0.88) {
      sizeScore = Math.round(12 * Math.max(0.25, 1 - (sizeSpan - 0.88) / 0.16));
      if (sizeSpan > 0.92) {
        reasonsZy.push("字[ㄗˋ]太[ㄊㄞˋ]貼[ㄊㄧㄝ]邊[ㄅㄧㄢ]框[ㄎㄨㄤ]囉[˙ㄌㄛ]，留[ㄌㄧㄡˊ]一[ㄧ]點[ㄉㄧㄢˇ]白[ㄅㄞˊ]邊[ㄅㄧㄢ]會[ㄏㄨㄟˋ]更[ㄍㄥˋ]美[ㄇㄟˇ]！");
      }
    }
    const layoutScore = Math.min(25, centerScore + sizeScore);

    // 3) 筆畫數與長寬比例 (0 ~ 20)
    const strokeDiff = Math.abs(user.strokeCount - expectedStrokes);
    let strokeScore = 12;
    if (strokeDiff === 1) strokeScore = 9;
    else if (strokeDiff === 2) strokeScore = 6;
    else if (strokeDiff === 3) strokeScore = 3;
    else if (strokeDiff >= 4) strokeScore = 1;

    if (strokeDiff >= 2) {
      reasonsZy.push(`筆[ㄅㄧˇ]畫[ㄏㄨㄚˋ]數[ㄕㄨˋ]不[ㄅㄨˋ]太[ㄊㄞˋ]對[ㄉㄨㄟˋ]（標[ㄅㄧㄠ]準[ㄓㄨㄣˇ] ${expectedStrokes} 畫[ㄏㄨㄚˋ]，你[ㄋㄧˇ]寫[ㄒㄧㄝˇ]了[˙ㄌㄜ] ${user.strokeCount} 畫[ㄏㄨㄚˋ]）`);
    }

    const aspectScore = Math.round(8 * Math.max(0, Math.min(1, (targetSim.aspectSim - 0.35) / 0.58)));
    if (targetSim.aspectSim < 0.62) {
      reasonsZy.push("字[ㄗˋ]的[˙ㄉㄜ]胖[ㄆㄤˋ]瘦[ㄕㄡˋ]比[ㄅㄧˇ]例[ㄌㄧˋ]有[ㄧㄡˇ]點[ㄉㄧㄢˇ]走[ㄗㄡˇ]鐘[ㄓㄨㄥ]囉[˙ㄌㄛ]！");
    }
    const structureScore = Math.min(20, strokeScore + aspectScore);

    // 4) 運筆平穩度 (0 ~ 10)
    const smoothNorm = Math.max(0, Math.min(1, 1 - user.jitterRatio * 2.6));
    const smoothnessScore = Math.round(1 + smoothNorm * 9);
    if (smoothnessScore <= 5) {
      reasonsZy.push("線[ㄒㄧㄢˋ]條[ㄊㄧㄠˊ]有[ㄧㄡˇ]點[ㄉㄧㄢˇ]抖[ㄉㄡˇ]，慢[ㄇㄢˋ]慢[ㄇㄢˋ]穩[ㄨㄣˇ]穩[ㄨㄣˇ]寫[ㄒㄧㄝˇ]！");
    }

    let total = Math.max(0, Math.min(100, shapeScore + layoutScore + structureScore + smoothnessScore));

    // 若構圖嚴重失衡（縮在角落或小如螞蟻），套用整體工整度折減，避免寫太醜仍僥倖過關
    if (layoutScore < 12) {
      const layoutFactor = 0.56 + 0.44 * (layoutScore / 12);
      total = Math.round(total * layoutFactor);
    }

    if (usedHint && total > 75) {
      total = 75;
      reasonsZy.push("有[ㄧㄡˇ]開[ㄎㄞ]描[ㄇㄧㄠˊ]紅[ㄏㄨㄥˊ]提[ㄊㄧˊ]示[ㄕˋ]（最[ㄗㄨㄟˋ]高[ㄍㄠ] 75 分[ㄈㄣ]）");
    }

    const pass = total >= passScore;
    if (reasonsZy.length === 0) {
      if (total >= 90) reasonsZy.push("超[ㄔㄠ]級[ㄐㄧˊ]端[ㄉㄨㄢ]正[ㄓㄥˋ]！小[ㄒㄧㄠˇ]小[ㄒㄧㄠˇ]書[ㄕㄨ]法[ㄈㄚˇ]家[ㄐㄧㄚ]！");
      else if (total >= 80) reasonsZy.push("寫[ㄒㄧㄝˇ]得[˙ㄉㄜ]很[ㄏㄣˇ]漂[ㄆㄧㄠˋ]亮[ㄌㄧㄤˋ]喔[˙ㄛ]！");
      else if (pass) reasonsZy.push("寫[ㄒㄧㄝˇ]對[ㄉㄨㄟˋ]囉[˙ㄌㄛ]！再[ㄗㄞˋ]工[ㄍㄨㄥ]整[ㄓㄥˇ]一[ㄧ]點[ㄉㄧㄢˇ]會[ㄏㄨㄟˋ]更[ㄍㄥˋ]高[ㄍㄠ]分[ㄈㄣ]！");
      else reasonsZy.push("寫[ㄒㄧㄝˇ]對[ㄉㄨㄟˋ]字[ㄗˋ]但[ㄉㄢˋ]不[ㄅㄨˋ]夠[ㄍㄡˋ]工[ㄍㄨㄥ]整[ㄓㄥˇ]，再[ㄗㄞˋ]漂[ㄆㄧㄠˋ]亮[ㄌㄧㄤˋ]一[ㄧ]點[ㄉㄧㄢˇ]試[ㄕˋ]試[ㄕˋ]看[ㄎㄢˋ]！");
    }

    return {
      char,
      isCorrect: true,
      pass,
      status: pass ? "pass" : "ugly",
      score: total,
      recognizedChar: char,
      reasonsZy,
      breakdown: {
        shape: shapeScore,
        layout: layoutScore,
        structure: structureScore,
        smoothness: smoothnessScore
      }
    };
  }

  // ------------------------------------------------------------
  // 7. 可擴充評分介面 (MVP 用 local，日後可切 ai / hybrid)
  // ------------------------------------------------------------
  let currentMode = "local"; // "local" | "ai" | "hybrid"
  let aiGraderFn = null;

  async function evaluateChar(input) {
    if ((currentMode === "ai" || currentMode === "hybrid") && typeof aiGraderFn === "function") {
      try {
        const aiRes = await aiGraderFn(input);
        if (aiRes && typeof aiRes.score === "number") {
          return aiRes;
        }
      } catch (err) {
        if (currentMode === "ai") throw err;
        // hybrid 模式自動降級回純前端評分
      }
    }
    return evaluateCharLocal(input);
  }

  async function evaluateWord({ word, chars, passScore = 60 }) {
    const charResults = [];
    for (const c of chars) {
      const res = await evaluateChar({ ...c, passScore });
      charResults.push(res);
    }
    const allCorrect = charResults.every((r) => r.isCorrect);
    const allPassed = charResults.every((r) => r.pass);
    const avgScore = charResults.length
      ? Math.round(charResults.reduce((s, r) => s + r.score, 0) / charResults.length)
      : 0;
    const minScore = charResults.length
      ? Math.min(...charResults.map((r) => r.score))
      : 0;

    return {
      word,
      allCorrect,
      allPassed,
      avgScore,
      minScore,
      charResults
    };
  }

  // ------------------------------------------------------------
  // 8. 互動式九宮格／米字格手寫畫布元件 (支援手指、Apple Pencil、滑鼠)
  // ------------------------------------------------------------
  function createWritingPad(canvas, options = {}) {
    const targetChar = options.char || "";
    const onChange = typeof options.onChange === "function" ? options.onChange : null;

    let strokes = [];
    let activeStroke = null;
    let activePointerId = null;
    let showHint = false;
    let usedHint = false;
    let showAnswer = false;
    let locked = false;

    function getLogicalSize() {
      const rect = canvas.getBoundingClientRect();
      return {
        w: Math.max(180, Math.round(rect.width || 240)),
        h: Math.max(180, Math.round(rect.height || 240))
      };
    }

    function syncResolution() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const { w, h } = getLogicalSize();
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      return { w, h, dpr };
    }

    function redraw() {
      const { w, h, dpr } = syncResolution();
      const ctx = canvas.getContext("2d");
      ctx.save();
      ctx.scale(dpr, dpr);

      // 生字簿米白紙底
      ctx.fillStyle = "#fffdf5";
      ctx.fillRect(0, 0, w, h);

      // 九宮格 + 十字虛線（台灣國小生字簿風格）
      ctx.save();
      ctx.strokeStyle = "rgba(214, 92, 72, 0.28)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 4]);

      // 三等分九宮格線
      for (const ratio of [1 / 3, 2 / 3]) {
        ctx.beginPath();
        ctx.moveTo(w * ratio, 0);
        ctx.lineTo(w * ratio, h);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, h * ratio);
        ctx.lineTo(w, h * ratio);
        ctx.stroke();
      }

      // 中心十字線稍深一點
      ctx.strokeStyle = "rgba(214, 92, 72, 0.42)";
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      ctx.restore();

      // 描紅提示（極淡灰色）或批改後正確字形對照（淡紅色）
      if ((showHint || showAnswer) && targetChar) {
        ctx.save();
        ctx.fillStyle = showAnswer ? "rgba(220, 53, 69, 0.22)" : "rgba(120, 130, 150, 0.20)";
        ctx.font = `700 ${Math.round(w * 0.74)}px ${FONT_STACK}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(targetChar, w / 2, h / 2 + w * 0.03);
        ctx.restore();
      }

      // 繪製玩家筆畫（平滑二次貝茲曲線＋深墨色）
      const all = activeStroke ? [...strokes, activeStroke] : strokes;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#18223a";
      ctx.fillStyle = "#18223a";
      const penWidth = Math.max(5.5, w * 0.042);
      ctx.lineWidth = penWidth;

      for (const st of all) {
        if (!st.length) continue;
        if (st.length === 1) {
          ctx.beginPath();
          ctx.arc(st[0].x * w, st[0].y * h, penWidth * 0.52, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(st[0].x * w, st[0].y * h);
        for (let i = 1; i < st.length - 1; i++) {
          const xc = ((st[i].x + st[i + 1].x) / 2) * w;
          const yc = ((st[i].y + st[i + 1].y) / 2) * h;
          ctx.quadraticCurveTo(st[i].x * w, st[i].y * h, xc, yc);
        }
        const last = st[st.length - 1];
        ctx.lineTo(last.x * w, last.y * h);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    }

    function getNormPoint(e) {
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      return { x, y };
    }

    function onPointerDown(e) {
      if (locked) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      activePointerId = e.pointerId;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      const pt = getNormPoint(e);
      activeStroke = [pt];
      redraw();
    }

    function onPointerMove(e) {
      if (!activeStroke || e.pointerId !== activePointerId) return;
      e.preventDefault();
      const pt = getNormPoint(e);
      const prev = activeStroke[activeStroke.length - 1];
      if (Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 0.008) {
        activeStroke.push(pt);
        redraw();
      }
    }

    function finishStroke(e) {
      if (!activeStroke || (e && e.pointerId !== activePointerId)) return;
      strokes.push(activeStroke);
      activeStroke = null;
      activePointerId = null;
      redraw();
      if (onChange) onChange(strokes.length);
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", finishStroke);
    canvas.addEventListener("pointercancel", finishStroke);

    // 初始繪製
    redraw();

    return {
      redraw,
      undo() {
        if (locked || !strokes.length) return false;
        strokes.pop();
        redraw();
        if (onChange) onChange(strokes.length);
        return true;
      },
      clear() {
        strokes = [];
        activeStroke = null;
        showAnswer = false;
        redraw();
        if (onChange) onChange(0);
      },
      setShowHint(val) {
        showHint = !!val;
        if (showHint) usedHint = true;
        redraw();
      },
      isHintShown() {
        return showHint;
      },
      hasUsedHint() {
        return usedHint;
      },
      resetHintUsage() {
        showHint = false;
        usedHint = false;
        redraw();
      },
      setShowAnswer(val) {
        showAnswer = !!val;
        redraw();
      },
      setLocked(val) {
        locked = !!val;
      },
      getStrokes() {
        return strokes.map((st) => st.map((pt) => ({ x: pt.x, y: pt.y })));
      },
      hasInk() {
        return strokes.length > 0;
      },
      toDataURL() {
        return canvas.toDataURL("image/png");
      },
      destroy() {
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", finishStroke);
        canvas.removeEventListener("pointercancel", finishStroke);
      }
    };
  }

  window.HandwritingEvaluator = {
    getMode: () => currentMode,
    setMode(mode) {
      if (["local", "ai", "hybrid"].includes(mode)) currentMode = mode;
    },
    setAiGrader(fn) {
      aiGraderFn = typeof fn === "function" ? fn : null;
    },
    evaluateChar,
    evaluateWord,
    createWritingPad
  };
})();
