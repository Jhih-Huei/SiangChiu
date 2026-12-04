// ============================================================
// 標準注音輔助模組 (Taiwan Bopomofo Ruby Helper)
// 透過 HTML <ruby> + 直排注音 CSS，讓小一學生在各種裝置都能看清楚注音
// 語法支援: zy("勇[ㄩㄥˇ]者[ㄓㄜˇ]打[ㄉㄚˇ]魔[ㄇㄛˊ]王[ㄨㄤˊ]")
// ============================================================
(function () {
  const TONE_MARKS = new Set(["ˊ", "ˇ", "ˋ"]);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /**
   * 將單個注音字串格式化為台灣國小課本樣式：
   * - 輕聲「˙」放在注音上方
   * - 二聲「ˊ」、三聲「ˇ」、四聲「ˋ」放在最後一個注音符號右側
   */
  function formatBopomofo(bopo) {
    if (!bopo) return "";
    let clean = bopo.trim();
    let isNeutral = false;
    let tone = "";

    if (clean.startsWith("˙")) {
      isNeutral = true;
      clean = clean.slice(1);
    } else if (clean.endsWith("˙")) {
      isNeutral = true;
      clean = clean.slice(0, -1);
    } else {
      const last = clean[clean.length - 1];
      if (TONE_MARKS.has(last)) {
        tone = last;
        clean = clean.slice(0, -1);
      }
    }

    const neutralHtml = isNeutral ? '<span class="zy-dot">˙</span>' : "";
    const toneHtml = tone ? `<span class="zy-tone">${tone}</span>` : "";
    const symsHtml = Array.from(clean).map((c) => `<span>${escapeHtml(c)}</span>`).join("");
    return `<span class="zy-bopo">${neutralHtml}<span class="zy-syms">${symsHtml}</span>${toneHtml}</span>`;
  }

  // 小一常見簡單基礎國字（筆畫少、生活常見，直接顯示國字；其餘較難字以純注音顯示）
  const SIMPLE_G1_CHARS = new Set(Array.from(
    "一二三四五六七八九十百千" +
    "大小多少上下左右中前後早晚白天今明年古" +
    "天地日月山水火木石土風雨雲花草林森河海田竹" +
    "人子女生父母爸媽王友手口耳目心足牙毛牛羊馬魚鳥" +
    "白紅青長短高好正反明新老自" +
    "來去出入回開立坐走看吃笑哭打生住有在是不了的你我他它" +
    "工力刀門文米瓜豆書本字車光色分"
  ));

  /**
   * 移除 [注音] 標記，取得純文字（用於語音朗讀或家長閱讀小字）
   */
  function stripZy(text) {
    if (!text) return "";
    return String(text).replace(/\[[^\]]+\]/g, "");
  }

  /**
   * 產生給小一學生閱讀的「簡單字用國字、難字用純注音」HTML，
   * 並在尾端附上較小的全部國字原文讓家長閱讀。
   * 例: zy("勇[ㄩㄥˇ]者[ㄓㄜˇ]打[ㄉㄚˇ]魔[ㄇㄛˊ]王[ㄨㄤˊ]")
   */
  function zy(text, opts) {
    if (text === null || text === undefined) return "";
    const str = String(text);
    const showParent = !opts || opts.parent !== false;
    // 匹配「單一字元[注音]」
    const regex = /(.)\[([^\]]+)\]/g;
    let body = "";
    let lastIndex = 0;
    let hasZhuyin = false;
    let match;

    while ((match = regex.exec(str)) !== null) {
      if (match.index > lastIndex) {
        body += escapeHtml(str.slice(lastIndex, match.index));
      }
      const rawCh = match[1];
      if (SIMPLE_G1_CHARS.has(rawCh)) {
        body += `<span class="zy-simple">${escapeHtml(rawCh)}</span>`;
      } else {
        hasZhuyin = true;
        const bopoHtml = formatBopomofo(match[2]);
        body += `<span class="zy-only" aria-label="${escapeHtml(rawCh)}">${bopoHtml}</span>`;
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < str.length) {
      body += escapeHtml(str.slice(lastIndex));
    }

    if (showParent && hasZhuyin) {
      // 尾端小字：完整國字原文供家長對照閱讀（去除開頭純表情避免重複）
      const plain = stripZy(str).replace(/^[\s\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]+/u, "").trim();
      if (plain) {
        return `<span class="zy-mixed"><span class="zy-kid">${body}</span><span class="zy-parent">${escapeHtml(plain)}</span></span>`;
      }
    }

    return `<span class="zy-mixed"><span class="zy-kid">${body}</span></span>`;
  }

  window.Zhuyin = {
    zy,
    stripZy,
    escapeHtml,
    formatBopomofo,
    SIMPLE_G1_CHARS
  };
})();
