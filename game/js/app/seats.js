// ============================================================
// 畫面 1：座號大廳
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
  // 畫面 1：1 ~ 50 號座號大廳
  // ============================================================
  const SEAT_RANGES = [
    { key: "1-10", label: "1～10 號", min: 1, max: 10 },
    { key: "11-20", label: "11～20 號", min: 11, max: 20 },
    { key: "21-30", label: "21～30 號", min: 21, max: 30 },
    { key: "31-40", label: "31～40 號", min: 31, max: 40 },
    { key: "41-50", label: "41～50 號", min: 41, max: 50 },
    { key: "all", label: "全部 1～50", min: 1, max: 50 }
  ];

  async function loadSeatsScreen() {
    const grid = $("seat-grid");
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:28px;font-weight:800;">⏳ 讀取 50 個座號名單中...</div>`;
    try {
      const res = await Storage.getSeatsSummary();
      State.seatsSummary = res.seats || [];
      State.config = res.config || { unlockAll: false };
      updateSyncBadge(res.mode, res.latencyMs);
      renderSeatRangeTabs();
      renderSeatGrid();
    } catch (err) {
      updateSyncBadge("local");
      grid.innerHTML = `<div class="jrpg-box" style="grid-column:1/-1;padding:20px;text-align:center;">
        <p style="color:#ff9c9c;font-weight:800;">⚠️ 無法連線到 Google Sheets：${escapeHtml(err.message)}</p>
        <p style="font-size:0.92rem;">請點右上角「GM 管理」檢查 Apps Script 網址，或切回本機試玩模式。</p>
      </div>`;
    }
  }

  function renderSeatRangeTabs() {
    const wrap = $("seat-range-tabs");
    wrap.innerHTML = "";
    SEAT_RANGES.forEach((rg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seat-tab" + (State.seatRange === rg.key ? " active" : "");
      btn.textContent = rg.label;
      btn.addEventListener("click", () => {
        Audio.playSfx("click");
        State.seatRange = rg.key;
        renderSeatRangeTabs();
        renderSeatGrid();
      });
      wrap.appendChild(btn);
    });
  }

  function renderSeatGrid() {
    const grid = $("seat-grid");
    grid.innerHTML = "";
    const rg = SEAT_RANGES.find((x) => x.key === State.seatRange) || SEAT_RANGES[0];
    const filtered = State.seatsSummary.filter((s) => s.seatId >= rg.min && s.seatId <= rg.max);

    filtered.forEach((seat) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "seat-card";
      card.innerHTML = `
        <span class="seat-num-pill">${seat.seatId} 號</span>
        <canvas class="pixel-canvas seat-avatar"></canvas>
        <div class="seat-name">${escapeHtml(seat.name)}</div>
        <div class="seat-meta">Lv.${seat.level || 1} ｜ ⭐ ${seat.clearedCount || 0}</div>
      `;
      const cvs = card.querySelector("canvas");
      Art.drawHero(cvs, seat.appearance, seat.equipment);
      card.addEventListener("click", () => {
        Audio.playSfx("click");
        App.openPinModal("seat", seat);
      });
      grid.appendChild(card);
    });
  }


  Object.assign(App, { loadSeatsScreen, renderSeatRangeTabs, renderSeatGrid });
})();
