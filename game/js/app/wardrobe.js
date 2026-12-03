// ============================================================
// 畫面 4：紙娃娃換裝間
// ============================================================
(function () {
  const { zy, stripZy, escapeHtml } = window.Zhuyin;
  const Audio = window.GameAudio;
  const Art = window.PixelArt;
  const Data = window.GameData;
  const Storage = window.GameStorage;
  const App = window.App;
  const { $, State, showToast, updateSyncBadge, updateAudioButton, showScreen, openModal, closeModal } = App;

  // ============================================================
  // 畫面 4：紙娃娃換裝間 (Paper Doll Wardrobe)
  // ============================================================
  const WARDROBE_SLOTS = [
    { key: "weapon", icon: "⚔️", labelZy: "武[ㄨˇ]器[ㄑㄧˋ]" },
    { key: "shield", icon: "🛡️", labelZy: "盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]" },
    { key: "armor",  icon: "👕", labelZy: "盔[ㄎㄨㄟ]甲[ㄐㄧㄚˇ]" },
    { key: "helmet", icon: "👒", labelZy: "頭[ㄊㄡˊ]飾[ㄕˋ]" },
    { key: "cape",   icon: "🧣", labelZy: "披[ㄆㄧ]風[ㄈㄥ]" }
  ];

  function openWardrobeScreen() {
    renderWardrobe();
    showScreen("screen-wardrobe");
  }

  function renderWardrobe() {
    const p = State.player;
    const stats = Data.calcHeroStats(p);
    Art.drawHero($("wardrobe-hero-canvas"), p.appearance, p.equipment);

    $("wardrobe-hero-stats").innerHTML = `
      <span class="stat-chip">❤️ ${stats.maxHp}</span>
      <span class="stat-chip">⚔️ ${stats.atk}</span>
      <span class="stat-chip">🛡️ ${stats.def}</span>
    `;

    // 男/女勇者切換
    const gRow = $("wardrobe-gender-row");
    gRow.innerHTML = "";
    [
      { key: "boy", text: "👦 " + zy("小[ㄒㄧㄠˇ]男[ㄋㄢˊ]勇[ㄩㄥˇ]者[ㄓㄜˇ]") },
      { key: "girl", text: "👧 " + zy("小[ㄒㄧㄠˇ]女[ㄋㄩˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]") }
    ].forEach((g) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "px-btn sm " + (p.appearance.gender === g.key ? "gold" : "ghost");
      btn.innerHTML = g.text;
      btn.addEventListener("click", () => {
        Audio.playSfx("equip");
        p.appearance.gender = g.key;
        renderWardrobe();
        App.syncCurrentPlayer(true);
      });
      gRow.appendChild(btn);
    });

    // 髮色選擇
    const hRow = $("wardrobe-hair-row");
    hRow.innerHTML = "";
    Object.keys(Art.HAIR_PALETTES).forEach((hk) => {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "hair-swatch" + (p.appearance.hairColor === hk ? " active" : "");
      sw.style.background = Art.HAIR_PALETTES[hk].base;
      sw.title = hk;
      sw.addEventListener("click", () => {
        Audio.playSfx("equip");
        p.appearance.hairColor = hk;
        renderWardrobe();
        App.syncCurrentPlayer(true);
      });
      hRow.appendChild(sw);
    });

    // 裝備分類分頁
    const tabWrap = $("wardrobe-slot-tabs");
    tabWrap.innerHTML = "";
    WARDROBE_SLOTS.forEach((sl) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "px-btn sm " + (State.wardrobeSlot === sl.key ? "gold" : "ghost");
      btn.innerHTML = `${sl.icon} ${zy(sl.labelZy)}`;
      btn.addEventListener("click", () => {
        Audio.playSfx("click");
        State.wardrobeSlot = sl.key;
        renderWardrobe();
      });
      tabWrap.appendChild(btn);
    });

    // 該部位裝備清單
    const grid = $("wardrobe-equip-grid");
    grid.innerHTML = "";
    const owned = new Set(p.ownedItems || []);
    const items = Data.EQUIPMENT.filter((e) => e.slot === State.wardrobeSlot);

    items.forEach((item) => {
      const isOwned = item.starter || item.id === "none" || owned.has(item.id);
      const isEquipped = (p.equipment[item.slot] || "none") === item.id;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "equip-card" + (isEquipped ? " equipped" : "") + (!isOwned ? " locked" : "");

      const statParts = [];
      if (item.atk) statParts.push(`⚔️+${item.atk}`);
      if (item.def) statParts.push(`🛡️+${item.def}`);
      if (item.hp) statParts.push(`❤️+${item.hp}`);
      const statStr = statParts.length ? statParts.join(" ") : "基礎";

      card.innerHTML = `
        <canvas class="pixel-canvas equip-icon-canvas"></canvas>
        <div class="equip-name">${zy(item.nameZy)}</div>
        <div class="equip-stats">${isOwned ? statStr : "🔒 打怪獲得"}</div>
        <div style="font-size:0.82rem;color:#6b5f4d;">${isEquipped ? "✅ 穿戴中" : (isOwned ? zy(item.descZy) : "")}</div>
      `;

      Art.drawItemIcon(card.querySelector("canvas"), item.iconUrl || item.id, item.id);

      card.addEventListener("click", () => {
        if (!isOwned) {
          Audio.playSfx("pinErr");
          showToast("打敗關卡怪物就能獲得這件裝備喔！");
          return;
        }
        Audio.playSfx("equip");
        p.equipment[item.slot] = item.id;
        renderWardrobe();
        App.syncCurrentPlayer(false);
      });

      grid.appendChild(card);
    });
  }


  Object.assign(App, { openWardrobeScreen, renderWardrobe });
})();
