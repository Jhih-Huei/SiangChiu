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

  /**
   * 解析帶有 [注音] 標記的字串，轉為 <ruby> HTML
   * 例: zy("勇[ㄩㄥˇ]者[ㄓㄜˇ]大[ㄉㄚˋ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]")
   */
  function zy(text) {
    if (text === null || text === undefined) return "";
    const str = String(text);
    // 匹配「單一字元[注音]」
    const regex = /(.)\[([^\]]+)\]/g;
    let result = "";
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(str)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(str.slice(lastIndex, match.index));
      }
      const ch = escapeHtml(match[1]);
      const bopoHtml = formatBopomofo(match[2]);
      result += `<span class="zy-ruby"><span class="zy-ch">${ch}</span><span class="zy-rt" aria-hidden="true">${bopoHtml}</span></span>`;
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < str.length) {
      result += escapeHtml(str.slice(lastIndex));
    }
    return result;
  }

  /**
   * 移除 [注音] 標記，取得純文字（用於語音朗讀或標題）
   */
  function stripZy(text) {
    if (!text) return "";
    return String(text).replace(/\[[^\]]+\]/g, "");
  }

  window.Zhuyin = {
    zy,
    stripZy,
    escapeHtml,
    formatBopomofo
  };
})();
