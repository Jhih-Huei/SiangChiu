// ============================================================
// 小一勇者卡牌大冒險 - 主遊戲控制器 (Main Game App Controller)
// ============================================================
(function () {
  const { zy, stripZy, escapeHtml, formatBopomofo } = window.Zhuyin;
  const Audio = window.GameAudio;
  const Art = window.PixelArt;
  const Data = window.GameData;
  const Storage = window.GameStorage;
  const Handwriting = window.HandwritingEvaluator;

  const $ = (id) => document.getElementById(id);

  // 全域狀態
  const State = {
    seatsSummary: [],
    seatRange: "1-10",
    config: { unlockAll: false },
    currentSeatId: null,
    currentPin: null,
    player: null,
    questions: Data.DEFAULT_QUESTIONS,
    selectedWorldId: null,
    wardrobeSlot: "weapon",
    battle: null,
    handwriting: null,
    // PIN 視窗狀態
    pinMode: null, // "seat" | "gm"
    pinTargetSeat: null,
    pinBuffer: "",
    pinBusy: false,
    // GM 狀態
    gmPin: null,
    gmPlayers: [],
    gmQuestions: [],
    gmConfig: {},
    gmEditSeatId: null
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function updateSyncBadge(mode, latencyMs) {
    const badge = $("sync-badge");
    if (mode === "cloud" || Storage.isCloudMode()) {
      badge.className = "sync-badge cloud";
      const msTxt = typeof latencyMs === "number" ? ` (${latencyMs} ms)` : "";
      badge.textContent = `☁️ Google Sheets 已連線${msTxt}`;
    } else {
      badge.className = "sync-badge local";
      badge.textContent = "💾 本機試玩 (密碼 1234)";
    }
  }

  function updateAudioButton() {
    const btn = $("btn-toggle-audio");
    btn.textContent = Audio.muted ? "🔇 靜音中" : "🔊 音樂開";
  }

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = $(screenId);
    if (target) target.classList.add("active");
    const isSeatScreen = screenId === "screen-seats";
    const homeBtn = $("btn-home-portal");
    const logoutBtn = $("btn-logout-seat");
    if (homeBtn) homeBtn.style.display = isSeatScreen ? "" : "none";
    if (logoutBtn) logoutBtn.style.display = isSeatScreen ? "none" : "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ============================================================
  // 初始化靜態注音文字與事件綁定
  // ============================================================
  function initStaticLabels() {
    $("banner-heading").innerHTML = zy("小[ㄒㄧㄠˇ]一[ㄧ]勇[ㄩㄥˇ]者[ㄓㄜˇ]卡[ㄎㄚˇ]牌[ㄆㄞˊ]大[ㄉㄚˋ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]");
    $("banner-sub").innerHTML = zy("請[ㄑㄧㄥˇ]點[ㄉㄧㄢˇ]選[ㄒㄩㄢˇ]你[ㄋㄧˇ]的[˙ㄉㄜ]座[ㄗㄨㄛˋ]號[ㄏㄠˋ]");
    $("btn-open-wardrobe").innerHTML = "🛡️ " + zy("裝[ㄓㄨㄤ]備[ㄅㄟˋ]");
    $("btn-open-skills").innerHTML = "⚡ " + zy("技[ㄐㄧˋ]能[ㄋㄥˊ]");
    $("btn-logout-seat").innerHTML = "🔄 " + zy("換[ㄏㄨㄢˋ]座[ㄗㄨㄛˋ]號[ㄏㄠˋ]");
    $("hub-world-heading").innerHTML = "🗺️ " + zy("選[ㄒㄩㄢˇ]擇[ㄗㄜˊ]關[ㄍㄨㄢ]卡[ㄎㄚˇ]");
    $("btn-stages-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("btn-wardrobe-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("wardrobe-heading").innerHTML = "🛡️ " + zy("裝[ㄓㄨㄤ]備[ㄅㄟˋ]");
    $("btn-skills-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("skills-heading").innerHTML = "⚡ " + zy("技[ㄐㄧˋ]能[ㄋㄥˊ]");
    $("wardrobe-style-label").innerHTML = zy("髮[ㄈㄚˇ]型[ㄒㄧㄥˊ]與[ㄩˇ]髮[ㄈㄚˇ]色[ㄙㄜˋ]");
    $("btn-flee-battle").innerHTML = "🏃 " + zy("撤[ㄔㄜˋ]退[ㄊㄨㄟˋ]");
    $("battle-hand-heading").innerHTML = "🃏 " + zy("選[ㄒㄩㄢˇ]擇[ㄗㄜˊ]卡[ㄎㄚˇ]牌[ㄆㄞˊ]");
    $("btn-town-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("btn-hw-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]新[ㄒㄧㄣ]竹[ㄓㄨˊ]市[ㄕˋ]");
    $("btn-hw-submit").innerHTML = "✅ " + zy("寫[ㄒㄧㄝˇ]好[ㄏㄠˇ]了[˙ㄌㄜ]！送[ㄙㄨㄥˋ]出[ㄔㄨ]評[ㄆㄧㄥˊ]分[ㄈㄣ]");
    $("btn-hw-retry").innerHTML = "✏️ " + zy("重[ㄔㄨㄥˊ]寫[ㄒㄧㄝˇ]沒[ㄇㄟˊ]過[ㄍㄨㄛˋ]關[ㄍㄨㄢ]的[˙ㄉㄜ]字[ㄗˋ]");
    $("btn-hw-next").innerHTML = "➡️ " + zy("下[ㄒㄧㄚˋ]一[ㄧ]題[ㄊㄧˊ]");
    $("btn-quiz-speak").innerHTML = "🔊 " + zy("聽[ㄊㄧㄥ]題[ㄊㄧˊ]目[ㄇㄨˋ]");

    // 標題橫幅上的範例勇者與大魔王像素圖
    Art.drawHero(
      $("banner-hero-canvas"),
      { hairStyle: "short", hairColor: "gold" },
      { weapon: "star_blade", shield: "holy_shield", armor: "silver_armor", helmet: "gold_crown", cape: "red_cape" }
    );
    Art.drawMonster($("banner-boss-canvas"), "demon_king");
  }

  function bindEvents() {
    // 第一次互動解鎖 Web Audio
    const unlockOnce = () => {
      Audio.unlock();
      window.removeEventListener("pointerdown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce);

    $("btn-toggle-audio").addEventListener("click", () => {
      Audio.toggleMute();
      updateAudioButton();
    });

    $("btn-refresh-seats").addEventListener("click", () => {
      Audio.playSfx("click");
      loadSeatsScreen();
    });

    $("btn-open-gm").addEventListener("click", () => {
      Audio.playSfx("click");
      openPinModal("gm", null);
    });

    $("btn-pin-cancel").addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-pin");
    });

    $("btn-open-wardrobe").addEventListener("click", () => {
      Audio.playSfx("click");
      openWardrobeScreen();
    });

    $("btn-open-skills").addEventListener("click", () => {
      Audio.playSfx("click");
      openSkillsScreen();
    });

    $("btn-logout-seat").addEventListener("click", () => {
      Audio.playSfx("click");
      cleanupHandwritingPads();
      State.player = null;
      State.currentSeatId = null;
      State.currentPin = null;
      State.battle = null;
      State.handwriting = null;
      closeModal("modal-pin");
      closeModal("modal-quiz");
      closeModal("modal-result");
      Audio.playBgm("town");
      loadSeatsScreen();
      showScreen("screen-seats");
    });

    $("btn-stages-back").addEventListener("click", () => {
      Audio.playSfx("click");
      renderHubScreen();
      showScreen("screen-hub");
    });

    $("btn-wardrobe-back").addEventListener("click", () => {
      Audio.playSfx("click");
      renderHubScreen();
      showScreen("screen-hub");
    });

    $("btn-skills-back").addEventListener("click", () => {
      Audio.playSfx("click");
      renderHubScreen();
      showScreen("screen-hub");
    });

    $("btn-flee-battle").addEventListener("click", () => {
      Audio.playSfx("click");
      Audio.playBgm("town");
      openStagesScreen(State.selectedWorldId);
    });

    $("btn-town-back").addEventListener("click", () => {
      Audio.playSfx("click");
      renderHubScreen();
      showScreen("screen-hub");
    });

    $("btn-hw-back").addEventListener("click", () => {
      Audio.playSfx("click");
      cleanupHandwritingPads();
      State.handwriting = null;
      openTownScreen();
    });

    $("btn-hw-submit").addEventListener("click", () => {
      submitHandwritingRound();
    });

    $("btn-hw-retry").addEventListener("click", () => {
      Audio.playSfx("click");
      retryFailedHandwritingPads();
    });

    $("btn-hw-next").addEventListener("click", () => {
      Audio.playSfx("click");
      advanceHandwritingRound();
    });

    // 鍵盤支援數字密碼輸入 (電腦版更順手)
    window.addEventListener("keydown", (e) => {
      if (!$("modal-pin").classList.contains("open") || State.pinBusy) return;
      if (e.key >= "0" && e.key <= "9") {
        flashPinKey(e.key);
        onPinDigit(e.key);
      } else if (e.key === "Backspace") {
        flashPinKey("⬅️");
        onPinBackspace();
      } else if (e.key === "Escape") {
        closeModal("modal-pin");
      }
    });

    initPinNumpad();
    initGmEvents();
  }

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
        openPinModal("seat", seat);
      });
      grid.appendChild(card);
    });
  }

  // ============================================================
  // 彈窗 1：0~9 四位數字密碼鍵盤
  // ============================================================
  const pinKeyTimers = new Map();

  function flashPinKey(key) {
    const pad = $("pin-numpad");
    if (!pad) return;
    const btn = Array.from(pad.querySelectorAll(".num-btn")).find((b) => b.dataset.key === key);
    if (!btn) return;
    if (pinKeyTimers.has(btn)) {
      clearTimeout(pinKeyTimers.get(btn));
    }
    btn.classList.remove("pressed");
    void btn.offsetWidth;
    btn.classList.add("pressed");
    pinKeyTimers.set(btn, setTimeout(() => {
      btn.classList.remove("pressed");
      pinKeyTimers.delete(btn);
    }, 180));
  }

  function initPinNumpad() {
    const pad = $("pin-numpad");
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "清除", "0", "⬅️"];
    pad.innerHTML = "";
    keys.forEach((k) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "num-btn" + (k.length > 1 ? " action" : "");
      btn.dataset.key = k;
      btn.textContent = k;
      btn.addEventListener("pointerdown", () => {
        if (State.pinBusy) return;
        flashPinKey(k);
      });
      btn.addEventListener("click", () => {
        if (State.pinBusy) return;
        flashPinKey(k);
        if (k === "清除") {
          Audio.playSfx("click");
          State.pinBuffer = "";
          renderPinDots();
        } else if (k === "⬅️") {
          onPinBackspace();
        } else {
          onPinDigit(k);
        }
      });
      pad.appendChild(btn);
    });
  }

  function openPinModal(mode, seatObj) {
    State.pinMode = mode;
    State.pinTargetSeat = seatObj;
    State.pinBuffer = "";
    State.pinBusy = false;
    $("pin-error").textContent = "";

    const hintEl = $("pin-modal-hint");
    if (mode === "gm") {
      $("pin-modal-title").innerHTML = "🛡️ GM 密碼";
      hintEl.textContent = Storage.isCloudMode() ? "" : "預設密碼：9999";
    } else {
      $("pin-modal-title").innerHTML = zy(`請[ㄑㄧㄥˇ]輸[ㄕㄨ]入[ㄖㄨˋ] ${seatObj.seatId} 號[ㄏㄠˋ]密[ㄇㄧˋ]碼[ㄇㄚˇ]`);
      hintEl.innerHTML = Storage.isCloudMode()
        ? ""
        : zy("預[ㄩˋ]設[ㄕㄜˋ]密[ㄇㄧˋ]碼[ㄇㄚˇ]：1 2 3 4");
    }
    hintEl.style.display = hintEl.textContent.trim() ? "block" : "none";

    renderPinDots();
    openModal("modal-pin");
  }

  function renderPinDots() {
    const slots = $("pin-dots").querySelectorAll(".pin-slot");
    slots.forEach((slot, idx) => {
      const ch = State.pinBuffer[idx];
      const wasFilled = slot.classList.contains("filled");
      slot.textContent = ch ? "★" : "";
      slot.classList.toggle("filled", !!ch);
      slot.classList.toggle("next", !ch && idx === State.pinBuffer.length);
      if (ch && !wasFilled) {
        slot.style.animation = "none";
        void slot.offsetWidth;
        slot.style.animation = "";
      }
    });
  }

  function onPinDigit(d) {
    if (State.pinBuffer.length >= 4) return;
    Audio.playSfx("pin");
    State.pinBuffer += d;
    renderPinDots();
    if (State.pinBuffer.length === 4) {
      submitPin();
    }
  }

  function onPinBackspace() {
    if (!State.pinBuffer.length) return;
    Audio.playSfx("click");
    State.pinBuffer = State.pinBuffer.slice(0, -1);
    renderPinDots();
  }

  async function submitPin() {
    State.pinBusy = true;
    $("pin-error").textContent = "⏳ 驗證密碼中...";
    const pin = State.pinBuffer;

    try {
      if (State.pinMode === "gm") {
        const res = await Storage.gmLogin(pin);
        if (!res.ok) {
          Audio.playSfx("pinErr");
          $("pin-error").textContent = "❌ " + (res.error || "GM 密碼錯誤");
          State.pinBuffer = "";
          renderPinDots();
          State.pinBusy = false;
          return;
        }
        Audio.playSfx("pinOk");
        State.gmPin = pin;
        State.gmPlayers = res.players || [];
        State.gmQuestions = res.questions || Data.DEFAULT_QUESTIONS;
        State.gmConfig = res.config || { gmPin: pin, unlockAll: false };
        if (Storage.isCloudMode()) updateSyncBadge("cloud", res.latencyMs);
        closeModal("modal-pin");
        openGmModal();
      } else {
        const seatId = State.pinTargetSeat.seatId;
        const res = await Storage.verifyPlayer(seatId, pin);
        if (!res.ok) {
          Audio.playSfx("pinErr");
          $("pin-error").textContent = "❌ " + (res.error || "密碼不對喔！");
          State.pinBuffer = "";
          renderPinDots();
          State.pinBusy = false;
          return;
        }
        Audio.playSfx("pinOk");
        State.currentSeatId = seatId;
        State.currentPin = pin;
        State.player = res.player;
        State.questions = res.questions && res.questions.length ? res.questions : Data.DEFAULT_QUESTIONS;
        State.config = res.config || { unlockAll: false };
        if (Storage.isCloudMode()) updateSyncBadge("cloud", res.latencyMs);
        closeModal("modal-pin");
        Audio.playBgm("town");
        renderHubScreen();
        showScreen("screen-hub");
        showToast(`歡迎回來，${State.player.name}！`);
      }
    } catch (err) {
      Audio.playSfx("pinErr");
      $("pin-error").textContent = "⚠️ 連線錯誤：" + err.message;
      State.pinBuffer = "";
      renderPinDots();
    }
    State.pinBusy = false;
  }

  async function syncCurrentPlayer(quiet) {
    if (!State.player || State.player.isSuperAccount || !State.currentSeatId) return;
    try {
      const res = await Storage.savePlayer(State.currentSeatId, State.currentPin, State.player);
      if (Storage.isCloudMode()) {
        updateSyncBadge("cloud", res.latencyMs);
        if (!quiet) showToast(`☁️ 進度已存到雲端 (${res.latencyMs} ms)`);
      } else if (!quiet) {
        showToast("💾 進度已儲存！");
      }
    } catch (err) {
      showToast("⚠️ 存檔失敗：" + err.message);
    }
  }

  // ============================================================
  // 畫面 2：勇者主城與五大關卡地圖
  // ============================================================
  function renderHubScreen() {
    const p = State.player;
    if (!p) return;
    const stats = Data.calcHeroStats(p);
    const needExp = Data.expForNextLevel(p.level);

    Art.drawHero($("hub-hero-canvas"), p.appearance, p.equipment);
    $("hub-seat-badge").textContent = p.isSuperAccount ? "👑 SUPER" : `${p.seatId} 號`;
    $("hub-hero-name").textContent = p.name;
    $("hub-hero-lv").textContent = `Lv. ${p.level}`;
    $("hub-exp-label").innerHTML = zy("經[ㄐㄧㄥ]驗[ㄧㄢˋ]值[ㄓˊ]");
    $("hub-exp-num").textContent = p.isSuperAccount ? "MAX" : `${p.exp} / ${needExp}`;
    $("hub-exp-fill").style.width = p.isSuperAccount ? "100%" : `${Math.min(100, Math.round((p.exp / needExp) * 100))}%`;

    $("hub-stat-chips").innerHTML = `
      <span class="stat-chip">❤️ ${zy("血[ㄒㄩㄝˇ]量[ㄌㄧㄤˋ]")} ${stats.maxHp}</span>
      <span class="stat-chip">⚔️ ${zy("攻[ㄍㄨㄥ]擊[ㄐㄧˊ]")} ${stats.atk}</span>
      <span class="stat-chip">🛡️ ${zy("防[ㄈㄤˊ]禦[ㄩˋ]")} ${stats.def}</span>
      <span class="stat-chip">🏆 ${zy("勝[ㄕㄥˋ]利[ㄌㄧˋ]")} ${p.wins || 0}</span>
    `;

    // 渲染互動式冒險世界地圖地標節點
    const WORLD_MAP_COORDS = {
      english: { x: 23, y: 36 },
      chinese: { x: 23, y: 76 },
      math:    { x: 77, y: 37 },
      science: { x: 77, y: 76 },
      castle:  { x: 50, y: 58 }
    };
    const FALLBACK_COORDS = [
      { x: 23, y: 76 },
      { x: 23, y: 36 },
      { x: 77, y: 37 },
      { x: 77, y: 76 },
      { x: 50, y: 58 }
    ];

    const grid = $("world-grid");
    grid.innerHTML = "";
    const cleared = new Set(p.clearedStages || []);

    Data.WORLDS.forEach((world, idx) => {
      const doneCount = world.stages.filter((st) => cleared.has(st.id)).length;
      const isAllCleared = world.stages.length > 0 && doneCount === world.stages.length;
      const locked = !State.config.unlockAll &&
        !p.isSuperAccount &&
        world.requiresBosses &&
        !world.requiresBosses.every((bossId) => cleared.has(bossId));

      const pos = WORLD_MAP_COORDS[world.id] || WORLD_MAP_COORDS[world.theme] || FALLBACK_COORDS[idx % FALLBACK_COORDS.length];
      const node = document.createElement("button");
      node.type = "button";
      node.className = `map-node theme-${world.theme}` + (locked ? " locked" : "") + (isAllCleared ? " cleared" : "");
      node.style.left = `${pos.x}%`;
      node.style.top = `${pos.y}%`;
      node.innerHTML = `
        <span class="map-pin-medallion" style="animation-delay:${(idx * 0.28).toFixed(2)}s;">${locked ? "🔒" : world.icon}</span>
        <span class="map-node-label">
          <span class="map-node-title">${zy(world.nameZy)}</span>
          <span class="map-node-stars">${locked ? zy("未[ㄨㄟˋ]開[ㄎㄞ]啟[ㄑㄧˇ]") : (isAllCleared ? "✅" : `⭐ ${doneCount}/${world.stages.length}`)}</span>
        </span>
      `;

      node.addEventListener("click", () => {
        if (locked) {
          Audio.playSfx("pinErr");
          showToast("打敗四個關卡頭目就能開啟魔王城堡！");
          return;
        }
        Audio.playSfx("click");
        openStagesScreen(world.id);
      });
      grid.appendChild(node);
    });

    // 渲染城鎮節點：新竹市（非打怪小關卡集合）
    if (Data.TOWN_HUB) {
      const town = Data.TOWN_HUB;
      const playableStages = town.stages.filter((st) => st.available !== false);
      const townDone = playableStages.filter((st) => cleared.has(st.id)).length;
      const townAllCleared = playableStages.length > 0 && townDone === playableStages.length;

      const townNode = document.createElement("button");
      townNode.type = "button";
      townNode.className = `map-node theme-${town.theme}` + (townAllCleared ? " cleared" : "");
      townNode.style.left = "50%";
      townNode.style.top = "18%";
      townNode.innerHTML = `
        <span class="map-pin-medallion" style="animation-delay:0.15s;">${town.icon}</span>
        <span class="map-node-label">
          <span class="map-node-title">${zy(town.nameZy)}</span>
          <span class="map-node-stars">${townAllCleared ? "✅" : `⭐ ${townDone}/${playableStages.length}`}</span>
        </span>
      `;
      townNode.addEventListener("click", () => {
        Audio.playSfx("click");
        openTownScreen();
      });
      grid.appendChild(townNode);
    }
  }

  // ============================================================
  // 畫面 3：關卡內怪物列表
  // ============================================================
  function openStagesScreen(worldId) {
    State.selectedWorldId = worldId;
    const world = Data.getWorldById(worldId);
    const cleared = new Set(State.player.clearedStages || []);
    const learnedSkills = new Set(Data.getLearnedSkillIds(State.player));

    $("stages-world-title").innerHTML = `${world.icon} ${zy(world.nameZy)}`;
    const list = $("stage-list");
    list.innerHTML = "";

    world.stages.forEach((st, idx) => {
      const isCleared = cleared.has(st.id);
      const rewardItem = Data.getItemById(st.dropItem);
      const rewardSkill = Data.getSkillByStageId(st.id);
      const skillLearned = rewardSkill && learnedSkills.has(rewardSkill.id);

      const card = document.createElement("div");
      card.className = "parchment-box stage-card";
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;">
          <span class="seat-num-pill">第 ${idx + 1} 關</span>
          ${st.isBoss ? `<span class="stage-boss-tag">👑 ${zy(st.isFinalBoss ? "大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]" : "頭[ㄊㄡˊ]目[ㄇㄨˋ]")}</span>` : ""}
          ${isCleared ? `<span class="seat-num-pill" style="background:var(--emerald);">✅ 已通關</span>` : ""}
        </div>
        <div class="stage-sprite-box">
          <canvas class="pixel-canvas stage-monster-canvas"></canvas>
        </div>
        <div style="font-size:1.25rem;font-weight:900;">${zy(st.nameZy)}</div>
        <div style="font-weight:800;color:#5a4d3c;font-size:0.95rem;">
          ❤️ HP ${st.hp} ｜ ⚔️ ${zy("攻[ㄍㄨㄥ]擊[ㄐㄧˊ]")} ${st.atk} ｜ ✨ EXP +${st.exp}
        </div>
        ${rewardItem ? `
          <div class="stage-reward-box">
            <canvas class="pixel-canvas reward-icon-canvas"></canvas>
            <span>🎁 ${zy("裝[ㄓㄨㄤ]備[ㄅㄟˋ]")}：${zy(rewardItem.nameZy)}${rewardItem.reqLevel > 1 ? ` (Lv.${rewardItem.reqLevel})` : ""}</span>
          </div>
        ` : ""}
        ${rewardSkill ? `
          <div class="stage-skill-box">
            <canvas class="pixel-canvas reward-icon-canvas stage-skill-icon"></canvas>
            <span>⚡ ${zy("技[ㄐㄧˋ]能[ㄋㄥˊ]")}：${zy(rewardSkill.nameZy)}${skillLearned ? " ✅" : ""}</span>
          </div>
        ` : ""}
        <button class="px-btn ${st.isBoss ? "red" : "green"} lg" style="width:100%;" type="button">
          ⚔️ ${zy("挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]！")}
        </button>
      `;

      Art.drawMonster(card.querySelector(".stage-monster-canvas"), st.spriteUrl || st.monsterId, st.monsterId);
      if (rewardItem) {
        Art.drawItemIcon(card.querySelector(".reward-icon-canvas"), rewardItem.iconUrl || rewardItem.id, rewardItem.id);
      }
      if (rewardSkill) {
        Art.drawCardArt(card.querySelector(".stage-skill-icon"), rewardSkill.artUrl || rewardSkill.art, rewardSkill.art);
      }

      card.querySelector("button").addEventListener("click", () => {
        Audio.playSfx("card");
        startBattle(world, st);
      });

      list.appendChild(card);
    });

    showScreen("screen-stages");
  }

  // ============================================================
  // 畫面 4：裝備 (Paper Doll Equipment)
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
      <span class="stat-chip">⭐ Lv.${p.level}</span>
      <span class="stat-chip">❤️ ${stats.maxHp}</span>
      <span class="stat-chip">⚔️ ${stats.atk}</span>
      <span class="stat-chip">🛡️ ${stats.def}</span>
    `;

    // 髮型選擇（去性別化：短髮／長髮／雙馬尾自由挑選）
    const currentHairStyle = (p.appearance && p.appearance.hairStyle)
      || (p.appearance && p.appearance.gender === "girl" ? "twintails" : "short");
    const sRow = $("wardrobe-hairstyle-row");
    sRow.innerHTML = "";
    [
      { key: "short", text: zy("短[ㄉㄨㄢˇ]髮[ㄈㄚˇ]") },
      { key: "long", text: zy("長[ㄔㄤˊ]髮[ㄈㄚˇ]") },
      { key: "twintails", text: zy("雙[ㄕㄨㄤ]馬[ㄇㄚˇ]尾[ㄨㄟˇ]") }
    ].forEach((st) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "px-btn sm " + (currentHairStyle === st.key ? "gold" : "ghost");
      btn.innerHTML = st.text;
      btn.addEventListener("click", () => {
        Audio.playSfx("equip");
        if (!p.appearance) p.appearance = { hairColor: "brown" };
        p.appearance.hairStyle = st.key;
        delete p.appearance.gender;
        renderWardrobe();
        syncCurrentPlayer(true);
      });
      sRow.appendChild(btn);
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
        syncCurrentPlayer(true);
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

    // 該部位已擁有的裝備清單（未取得的裝備不顯示）
    const grid = $("wardrobe-equip-grid");
    grid.innerHTML = "";
    const owned = new Set(p.ownedItems || []);
    const items = Data.EQUIPMENT.filter(
      (e) => e.slot === State.wardrobeSlot && (e.starter || e.id === "none" || owned.has(e.id))
    );

    items.forEach((item) => {
      const isEquipped = (p.equipment[item.slot] || "none") === item.id;
      const reqLv = Math.max(1, Number(item.reqLevel) || 1);
      const meetsLevel = Data.canEquipItem(p, item);

      const card = document.createElement("button");
      card.type = "button";
      card.className = "equip-card" + (isEquipped ? " equipped" : "") + (!meetsLevel ? " level-locked" : "");

      const statParts = [];
      if (item.atk) statParts.push(`⚔️+${item.atk}`);
      if (item.def) statParts.push(`🛡️+${item.def}`);
      if (item.hp) statParts.push(`❤️+${item.hp}`);
      const statStr = statParts.length ? statParts.join(" ") : "基礎";

      let statusHtml = "";
      if (!meetsLevel) {
        statusHtml = `<div class="equip-req-pill locked">🔒 ${zy("需[ㄒㄩ]要[ㄧㄠˋ]")} Lv.${reqLv}</div>`;
      } else if (isEquipped) {
        statusHtml = `<div style="font-size:0.82rem;color:#2b8a3e;font-weight:800;">✅ 穿戴中</div>`;
      } else if (reqLv > 1) {
        statusHtml = `<div class="equip-req-pill">Lv.${reqLv}</div>`;
      }

      card.innerHTML = `
        <canvas class="pixel-canvas equip-icon-canvas"></canvas>
        <div class="equip-name">${zy(item.nameZy)}</div>
        <div class="equip-stats">${statStr}</div>
        ${statusHtml}
      `;

      const fallbackIconId = item.slot === "weapon" && item.id === "none" ? "bare_hands" : item.id;
      Art.drawItemIcon(card.querySelector("canvas"), item.iconUrl || fallbackIconId, fallbackIconId);

      card.addEventListener("click", () => {
        if (!meetsLevel) {
          Audio.playSfx("pinErr");
          showToast(`需要 Lv.${reqLv} 才能裝備（目前 Lv.${p.level}）！`);
          return;
        }
        Audio.playSfx("equip");
        p.equipment[item.slot] = item.id;
        renderWardrobe();
        syncCurrentPlayer(false);
      });

      grid.appendChild(card);
    });
  }

  // ============================================================
  // 畫面 4B：技能 (打敗怪物習得)
  // ============================================================
  function openSkillsScreen() {
    renderSkills();
    showScreen("screen-skills");
  }

  function renderSkills() {
    const p = State.player;
    if (!p) return;
    const stats = Data.calcHeroStats(p);
    const allSkills = Data.getSkills();
    const learnedSet = new Set(Data.getLearnedSkillIds(p));
    const activeSet = new Set(Data.getActiveSkillIds(p));

    $("skills-count-pill").textContent = `已習得 ${learnedSet.size} / ${allSkills.length}`;

    const grid = $("skills-grid");
    grid.innerHTML = "";

    allSkills.forEach((sk) => {
      const isLearned = learnedSet.has(sk.id);
      const isActive = isLearned && activeSet.has(sk.id);
      const val = calcCardEffectValues(sk, stats);
      let powerText = "";
      if (sk.type === "attack") powerText = `⚔️ ${val.damage}`;
      else if (sk.type === "shield") powerText = `🛡️ +${val.shield}`;
      else if (sk.type === "heal") powerText = `❤️ +${val.heal}`;

      const stageInfo = sk.unlockStageId ? Data.getStageById(sk.unlockStageId) : null;
      const isTownUnlock = !!(stageInfo && stageInfo.isTown);
      const monsterNameZy = stageInfo ? stageInfo.stage.nameZy : "怪[ㄍㄨㄞˋ]物[ㄨˋ]";
      const monsterNamePlain = stripZy(monsterNameZy);
      const unlockActionZy = isTownUnlock ? "通[ㄊㄨㄥ]過[ㄍㄨㄛˋ]" : "打[ㄉㄚˇ]敗[ㄅㄞˋ]";

      const card = document.createElement("button");
      card.type = "button";
      card.className = `skill-card card-${sk.color}` + (isActive ? " active" : "") + (!isLearned ? " locked" : "");
      card.innerHTML = `
        <div class="card-art-frame">
          <canvas class="pixel-canvas card-art-canvas"></canvas>
        </div>
        <div class="card-title">${zy(sk.nameZy)}</div>
        <div class="card-power-pill">${powerText}</div>
        <div class="skill-status-pill">${
          !isLearned
            ? `🔒 ${zy(unlockActionZy)}「${zy(monsterNameZy)}」`
            : (isActive ? `✅ ${zy("使[ㄕˇ]用[ㄩㄥˋ]中[ㄓㄨㄥ]")}` : `💤 ${zy("未[ㄨㄟˋ]啟[ㄑㄧˇ]用[ㄩㄥˋ]")}`)
        }</div>
      `;

      Art.drawCardArt(card.querySelector("canvas"), sk.artUrl || sk.art, sk.art);

      card.addEventListener("click", () => {
        if (!isLearned) {
          Audio.playSfx("pinErr");
          showToast(
            isTownUnlock
              ? `前往「新竹市」通過「${monsterNamePlain}」就能習得這個技能！`
              : `打敗「${monsterNamePlain}」就能習得這個技能！`
          );
          return;
        }
        Audio.playSfx("equip");
        if (!Array.isArray(p.disabledSkills)) p.disabledSkills = [];
        if (p.disabledSkills.includes(sk.id)) {
          p.disabledSkills = p.disabledSkills.filter((id) => id !== sk.id);
        } else {
          p.disabledSkills.push(sk.id);
        }
        renderSkills();
        syncCurrentPlayer(true);
      });

      grid.appendChild(card);
    });
  }

  // ============================================================
  // 畫面 5：日式 RPG 卡牌回合制戰鬥引擎
  // ============================================================
  function startBattle(world, stage) {
    const stats = Data.calcHeroStats(State.player);
    State.battle = {
      world,
      stage,
      heroHp: stats.maxHp,
      heroMaxHp: stats.maxHp,
      heroAtk: stats.atk,
      heroDef: stats.def,
      heroShield: 0,
      enemyHp: stage.hp,
      enemyMaxHp: stage.hp,
      enemyAtk: stage.atk,
      nextEnemyAtk: stage.atk,
      hand: [],
      turn: 1,
      busy: false,
      usedQuestionIds: new Set()
    };

    const stageEl = $("battle-stage");
    stageEl.className = `battle-stage theme-${world.theme}`;
    $("battle-stage-title").innerHTML = `${world.icon} ${zy(world.nameZy)} ｜ ${zy(stage.nameZy)}`;
    $("battle-hero-name").textContent = State.player.name;
    $("battle-enemy-name").innerHTML = zy(stage.nameZy);

    Art.drawHero($("battle-hero-canvas"), State.player.appearance, State.player.equipment);
    Art.drawMonster($("battle-enemy-canvas"), stage.spriteUrl || stage.monsterId, stage.monsterId);

    Audio.playBgm(stage.isBoss ? "boss" : "battle");

    dealNewHand();
    updateBattleHud();
    setBattleLog(stage.introZy);
    showScreen("screen-battle");
  }

  function dealNewHand() {
    const b = State.battle;
    const deck = Data.getHeroDeck(State.player);
    const picked = [];
    // 確保每回合至少有一張攻擊卡，讓小朋友每回合都能推進戰鬥
    const attackCards = deck.filter((id) => Data.getCardById(id).type === "attack");
    const firstAtk = attackCards[Math.floor(Math.random() * attackCards.length)];
    if (firstAtk) picked.push(firstAtk);

    // 優先從剩餘不重複的牌（含已習得技能）抽取，讓已學到的技能容易出場
    const remaining = deck.filter((id) => !picked.includes(id));
    remaining.sort(() => Math.random() - 0.5);
    while (picked.length < 3 && remaining.length > 0) {
      picked.push(remaining.shift());
    }
    while (picked.length < 3) {
      picked.push(deck[Math.floor(Math.random() * deck.length)]);
    }
    // 隨機洗牌順序
    picked.sort(() => Math.random() - 0.5);
    b.hand = picked;

    // 決定敵人下一回合預告傷害
    const variance = Math.floor(Math.random() * 3) - 1; // -1 ~ +1
    b.nextEnemyAtk = Math.max(2, b.enemyAtk + variance);
    renderBattleHand();
  }

  function updateBattleHud() {
    const b = State.battle;
    if (!b) return;

    $("battle-hero-hp-text").textContent = `${b.heroHp} / ${b.heroMaxHp}`;
    const hPct = Math.max(0, Math.round((b.heroHp / b.heroMaxHp) * 100));
    const hBar = $("battle-hero-hp-bar");
    hBar.style.width = `${hPct}%`;
    hBar.classList.toggle("low", hPct <= 30);

    const shieldEl = $("battle-hero-shield");
    if (b.heroShield > 0) {
      shieldEl.style.display = "inline-block";
      shieldEl.textContent = `🛡️ ${b.heroShield}`;
    } else {
      shieldEl.style.display = "none";
    }

    $("hero-status-bubble").innerHTML = zy(`第[ㄉㄧˋ] ${b.turn} 回[ㄏㄨㄟˊ]合[ㄏㄜˊ]`);
    $("enemy-intent-bubble").innerHTML = `⚔️ ${zy("準[ㄓㄨㄣˇ]備[ㄅㄟˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]")} ${b.nextEnemyAtk}`;

    $("battle-enemy-hp-text").textContent = `${b.enemyHp} / ${b.enemyMaxHp}`;
    const ePct = Math.max(0, Math.round((b.enemyHp / b.enemyMaxHp) * 100));
    $("battle-enemy-hp-bar").style.width = `${ePct}%`;
  }

  function setBattleLog(zyText) {
    $("battle-log-box").innerHTML = `💬 <span>${zy(zyText)}</span>`;
  }

  function calcCardEffectValues(card, customStats) {
    const b = State.battle;
    const atk = customStats ? customStats.atk : (b ? b.heroAtk : 5);
    const def = customStats ? customStats.def : (b ? b.heroDef : 2);
    const maxHp = customStats ? customStats.maxHp : (b ? b.heroMaxHp : 28);
    if (card.type === "attack") {
      return { damage: Math.round(card.basePower + atk * (card.atkScale || 1)) };
    }
    if (card.type === "shield") {
      return {
        shield: Math.round(card.baseShield + def * (card.defScale || 1)),
        damage: card.chipDamage || 0
      };
    }
    if (card.type === "heal") {
      return { heal: Math.round(card.baseHeal + maxHp * (card.hpScale || 0.2)) };
    }
    return {};
  }

  function renderBattleHand() {
    const b = State.battle;
    const handEl = $("battle-card-hand");
    handEl.innerHTML = "";

    b.hand.forEach((cardId, idx) => {
      const card = Data.getCardById(cardId);
      const val = calcCardEffectValues(card);
      let powerText = "";
      if (card.type === "attack") powerText = `⚔️ ${val.damage}`;
      else if (card.type === "shield") powerText = `🛡️ +${val.shield}`;
      else if (card.type === "heal") powerText = `❤️ +${val.heal}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `battle-card card-${card.color}`;
      btn.disabled = b.busy;
      btn.innerHTML = `
        <div class="card-art-frame">
          <canvas class="pixel-canvas card-art-canvas"></canvas>
        </div>
        <div class="card-title">${zy(card.nameZy)}</div>
        <div class="card-power-pill">${powerText}</div>
      `;
      Art.drawCardArt(btn.querySelector("canvas"), card.artUrl || card.art, card.art);

      btn.addEventListener("click", () => {
        if (b.busy) return;
        Audio.playSfx("card");
        openQuizForCard(card, idx);
      });
      handEl.appendChild(btn);
    });
  }

  function pickQuestionForSubject(subject) {
    const b = State.battle;
    let pool = State.questions;
    if (subject !== "mixed") {
      const subPool = State.questions.filter((q) => q.subject === subject);
      if (subPool.length) pool = subPool;
    }
    let fresh = pool.filter((q) => !b.usedQuestionIds.has(q.id));
    if (!fresh.length) {
      b.usedQuestionIds.clear();
      fresh = pool;
    }
    const q = fresh[Math.floor(Math.random() * fresh.length)];
    b.usedQuestionIds.add(q.id);
    return q;
  }

  function openQuizForCard(card) {
    const b = State.battle;
    b.busy = true;
    renderBattleHand();

    const q = pickQuestionForSubject(b.world.subject);
    const subjInfo = Data.SUBJECT_LABELS[q.subject] || Data.SUBJECT_LABELS.chinese;

    $("quiz-subject-pill").innerHTML = `${subjInfo.icon} ${zy(subjInfo.nameZy)} ｜ ${zy(card.nameZy)}`;
    const qImgHtml = q.qImageUrl
      ? `<div style="margin-bottom:10px;"><img src="${escapeHtml(q.qImageUrl)}" alt="題目圖片" style="max-height:130px;max-width:100%;border:3px solid #131120;border-radius:6px;image-rendering:pixelated;"></div>`
      : "";
    $("quiz-question-text").innerHTML = qImgHtml + zy(q.qZy);
    $("quiz-feedback").textContent = "";

    const speakBtn = $("btn-quiz-speak");
    speakBtn.onclick = () => {
      if (q.speakEn) {
        Audio.speak(q.speakEn, "en-US");
      } else {
        Audio.speak(stripZy(q.qZy), "zh-TW");
      }
    };

    const optWrap = $("quiz-options");
    optWrap.innerHTML = "";
    (q.optionsZy || []).forEach((optZy, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-opt-btn";
      btn.innerHTML = zy(optZy);
      btn.addEventListener("click", () => {
        // 鎖定選項避免重複點擊
        optWrap.querySelectorAll("button").forEach((el) => { el.disabled = true; });
        const isCorrect = idx === Number(q.answer);
        if (isCorrect) {
          btn.classList.add("correct");
          Audio.playSfx("correct");
          $("quiz-feedback").innerHTML = `<span style="color:#8ce99a;">⭕ ${zy("答[ㄉㄚˊ]對[ㄉㄨㄟˋ]了[˙ㄌㄜ]！全[ㄑㄩㄢˊ]力[ㄌㄧˋ]出[ㄔㄨ]招[ㄓㄠ]！")}</span>`;
        } else {
          btn.classList.add("wrong");
          const rightBtn = optWrap.querySelectorAll("button")[Number(q.answer)];
          if (rightBtn) rightBtn.classList.add("correct");
          Audio.playSfx("wrong");
          $("quiz-feedback").innerHTML = `<span style="color:#ffd8a8;">💡 ${zy("正[ㄓㄥˋ]確[ㄑㄩㄝˋ]答[ㄉㄚˊ]案[ㄢˋ]是[ㄕˋ]綠[ㄌㄩˋ]色[ㄙㄜˋ]！發[ㄈㄚ]動[ㄉㄨㄥˋ]一[ㄧ]半[ㄅㄢˋ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]！")}</span>`;
        }

        setTimeout(() => {
          closeModal("modal-quiz");
          resolvePlayerCard(card, isCorrect);
        }, isCorrect ? 800 : 1550);
      });
      optWrap.appendChild(btn);
    });

    openModal("modal-quiz");
    if (q.speakEn) {
      // 英文關卡自動唸一次英文單字，幫助小一小朋友聽讀！
      setTimeout(() => Audio.speak(q.speakEn, "en-US"), 260);
    }
  }

  function triggerAnim(canvasId, animClass) {
    const el = $(canvasId);
    el.classList.remove("anim-attack-right", "anim-attack-left", "anim-hurt");
    void el.offsetWidth;
    el.classList.add(animClass);
    setTimeout(() => el.classList.remove(animClass), 420);
  }

  function spawnFloatText(slotId, text, cls = "") {
    const slot = $(slotId);
    const el = document.createElement("div");
    el.className = "float-dmg " + cls;
    el.textContent = text;
    slot.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }

  function resolvePlayerCard(card, isCorrect) {
    const b = State.battle;
    const mult = isCorrect ? 1 : 0.5;
    const val = calcCardEffectValues(card);

    Audio.playSfx(card.sfx || "slash");

    if (card.type === "attack") {
      const dmg = Math.max(2, Math.round(val.damage * mult));
      triggerAnim("battle-hero-canvas", "anim-attack-right");
      setTimeout(() => {
        triggerAnim("battle-enemy-canvas", "anim-hurt");
        b.enemyHp = Math.max(0, b.enemyHp - dmg);
        spawnFloatText("enemy-sprite-slot", `-${dmg}`, isCorrect ? "crit" : "");
        setBattleLog(`勇[ㄩㄥˇ]者[ㄓㄜˇ]使[ㄕˇ]出[ㄔㄨ]「${card.nameZy}」，造[ㄗㄠˋ]成[ㄔㄥˊ] ${dmg} 點[ㄉㄧㄢˇ]傷[ㄕㄤ]害[ㄏㄞˋ]！`);
        updateBattleHud();
        afterPlayerAction();
      }, 220);
    } else if (card.type === "shield") {
      const gainShield = Math.max(3, Math.round(val.shield * mult));
      const chip = Math.max(1, Math.round((val.damage || 2) * mult));
      b.heroShield += gainShield;
      spawnFloatText("hero-sprite-slot", `🛡️ +${gainShield}`, "shield");
      triggerAnim("battle-hero-canvas", "anim-attack-right");
      setTimeout(() => {
        b.enemyHp = Math.max(0, b.enemyHp - chip);
        triggerAnim("battle-enemy-canvas", "anim-hurt");
        spawnFloatText("enemy-sprite-slot", `-${chip}`);
        setBattleLog(`勇[ㄩㄥˇ]者[ㄓㄜˇ]舉[ㄐㄩˇ]起[ㄑㄧˇ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]獲[ㄏㄨㄛˋ]得[ㄉㄜˊ] ${gainShield} 點[ㄉㄧㄢˇ]防[ㄈㄤˊ]護[ㄏㄨˋ]，並[ㄅㄧㄥˋ]撞[ㄓㄨㄤˋ]了[˙ㄌㄜ]怪[ㄍㄨㄞˋ]物[ㄨˋ] ${chip} 點[ㄉㄧㄢˇ]！`);
        updateBattleHud();
        afterPlayerAction();
      }, 220);
    } else if (card.type === "heal") {
      const healAmt = Math.max(5, Math.round(val.heal * mult));
      b.heroHp = Math.min(b.heroMaxHp, b.heroHp + healAmt);
      spawnFloatText("hero-sprite-slot", `+${healAmt} HP`, "heal");
      setBattleLog(`勇[ㄩㄥˇ]者[ㄓㄜˇ]喝[ㄏㄜ]下[ㄒㄧㄚˋ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]，回[ㄏㄨㄟˊ]復[ㄈㄨˋ]了[˙ㄌㄜ] ${healAmt} 點[ㄉㄧㄢˇ]體[ㄊㄧˇ]力[ㄌㄧˋ]！`);
      updateBattleHud();
      setTimeout(afterPlayerAction, 450);
    }
  }

  function afterPlayerAction() {
    const b = State.battle;
    if (b.enemyHp <= 0) {
      setTimeout(() => handleVictory(), 650);
      return;
    }
    setTimeout(() => resolveEnemyTurn(), 750);
  }

  function resolveEnemyTurn() {
    const b = State.battle;
    // 防禦力減傷 + 護盾先吸收
    const rawDmg = Math.max(1, b.nextEnemyAtk - Math.floor(b.heroDef * 0.45));
    let blocked = 0;
    let finalDmg = rawDmg;

    if (b.heroShield > 0) {
      blocked = Math.min(b.heroShield, rawDmg);
      b.heroShield -= blocked;
      finalDmg = rawDmg - blocked;
    }

    triggerAnim("battle-enemy-canvas", "anim-attack-left");
    setTimeout(() => {
      Audio.playSfx(finalDmg > 0 ? "hit" : "shield");
      if (finalDmg > 0) {
        triggerAnim("battle-hero-canvas", "anim-hurt");
        b.heroHp = Math.max(0, b.heroHp - finalDmg);
        spawnFloatText("hero-sprite-slot", `-${finalDmg}`);
        setBattleLog(`${b.stage.nameZy} 發[ㄈㄚ]動[ㄉㄨㄥˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]！${blocked > 0 ? `盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]擋[ㄉㄤˇ]住[ㄓㄨˋ] ${blocked} 點[ㄉㄧㄢˇ]，` : ""}勇[ㄩㄥˇ]者[ㄓㄜˇ]受[ㄕㄡˋ]到[ㄉㄠˋ] ${finalDmg} 點[ㄉㄧㄢˇ]傷[ㄕㄤ]害[ㄏㄞˋ]！`);
      } else {
        spawnFloatText("hero-sprite-slot", "🛡️ 擋住!", "shield");
        setBattleLog(`太[ㄊㄞˋ]棒[ㄅㄤˋ]了[˙ㄌㄜ]！勇[ㄩㄥˇ]者[ㄓㄜˇ]的[˙ㄉㄜ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]完[ㄨㄢˊ]全[ㄑㄩㄢˊ]擋[ㄉㄤˇ]住[ㄓㄨˋ]怪[ㄍㄨㄞˋ]物[ㄨˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]！`);
      }
      updateBattleHud();

      if (b.heroHp <= 0) {
        setTimeout(() => handleDefeat(), 700);
        return;
      }

      setTimeout(() => {
        b.turn += 1;
        b.busy = false;
        dealNewHand();
        updateBattleHud();
      }, 650);
    }, 240);
  }

  async function handleVictory() {
    const b = State.battle;
    const p = State.player;
    Audio.playSfx("victory");

    const prevLearnedSkills = new Set(Data.getLearnedSkillIds(p));

    p.wins = (p.wins || 0) + 1;
    if (!p.clearedStages.includes(b.stage.id)) {
      p.clearedStages.push(b.stage.id);
    }

    // 計算經驗值與升級
    const oldLv = p.level;
    p.exp += b.stage.exp;
    while (p.exp >= Data.expForNextLevel(p.level)) {
      p.exp -= Data.expForNextLevel(p.level);
      p.level += 1;
    }
    const leveledUp = p.level > oldLv;
    if (leveledUp) {
      setTimeout(() => Audio.playSfx("levelup"), 700);
    }

    // 處理裝備掉落
    const droppedIds = [];
    if (b.stage.dropItem) droppedIds.push(b.stage.dropItem);
    if (Array.isArray(b.stage.extraDrops)) {
      b.stage.extraDrops.forEach((id) => droppedIds.push(id));
    }

    const newItems = [];
    droppedIds.forEach((id) => {
      if (!p.ownedItems.includes(id)) {
        p.ownedItems.push(id);
        const itemObj = Data.getItemById(id);
        if (itemObj) newItems.push(itemObj);
      }
    });

    // 處理打敗怪物習得新技能
    const stageSkill = Data.getSkillByStageId(b.stage.id);
    let newSkill = null;
    if (stageSkill && !prevLearnedSkills.has(stageSkill.id)) {
      if (!Array.isArray(p.learnedSkills)) p.learnedSkills = [];
      if (!p.learnedSkills.includes(stageSkill.id)) {
        p.learnedSkills.push(stageSkill.id);
      }
      if (Array.isArray(p.disabledSkills)) {
        p.disabledSkills = p.disabledSkills.filter((id) => id !== stageSkill.id);
      }
      newSkill = stageSkill;
    }

    // 雲端／本機存檔
    await syncCurrentPlayer(false);

    // 顯示勝利結算彈窗
    $("result-title").innerHTML = b.stage.isFinalBoss
      ? "👑 " + zy("恭[ㄍㄨㄥ]喜[ㄒㄧˇ]打[ㄉㄚˇ]敗[ㄅㄞˋ]最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]！")
      : "🎉 " + zy("戰[ㄓㄢˋ]鬥[ㄉㄡˋ]勝[ㄕㄥˋ]利[ㄌㄧˋ]！");

    let bodyHtml = `
      <div class="parchment-box" style="padding:14px;margin-bottom:12px;">
        <div style="font-size:1.15rem;font-weight:900;margin-bottom:6px;">
          ✨ ${zy("獲[ㄏㄨㄛˋ]得[ㄉㄜˊ]經[ㄐㄧㄥ]驗[ㄧㄢˋ]值[ㄓˊ]")} +${b.stage.exp}
        </div>
        ${leveledUp ? `<div style="font-size:1.25rem;font-weight:900;color:#d9480f;margin-bottom:6px;">🆙 ${zy("升[ㄕㄥ]級[ㄐㄧˊ]囉[˙ㄌㄛ]！變[ㄅㄧㄢˋ]成[ㄔㄥˊ]")} Lv.${p.level}！</div>` : ""}
        ${b.stage.isFinalBoss ? `<div style="font-size:1.15rem;font-weight:900;color:#2b8a3e;">🏆 ${zy("你[ㄋㄧˇ]是[ㄕˋ]全[ㄑㄩㄢˊ]班[ㄅㄢ]最[ㄗㄨㄟˋ]棒[ㄅㄤˋ]的[˙ㄉㄜ]智[ㄓˋ]慧[ㄏㄨㄟˋ]勇[ㄩㄥˇ]者[ㄓㄜˇ]！")}</div>` : ""}
      </div>
    `;

    if (newSkill) {
      bodyHtml += `<div style="font-weight:900;color:#74c0fc;margin-bottom:8px;">⚡ ${zy("習[ㄒㄧˊ]得[ㄉㄜˊ]新[ㄒㄧㄣ]技[ㄐㄧˋ]能[ㄋㄥˊ]！")}</div>`;
      bodyHtml += `<div id="result-skill-wrap" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:12px;"></div>`;
    }

    if (newItems.length) {
      bodyHtml += `<div style="font-weight:900;color:var(--gold);margin-bottom:8px;">🎁 ${zy("獲[ㄏㄨㄛˋ]得[ㄉㄜˊ]新[ㄒㄧㄣ]裝[ㄓㄨㄤ]備[ㄅㄟˋ]！")}</div>`;
      bodyHtml += `<div id="result-drops-wrap" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;"></div>`;
    }

    $("result-body").innerHTML = bodyHtml;

    if (newSkill) {
      const sWrap = $("result-skill-wrap");
      const sBox = document.createElement("div");
      sBox.className = "parchment-box";
      sBox.style.padding = "10px 16px";
      sBox.style.display = "flex";
      sBox.style.flexDirection = "column";
      sBox.style.alignItems = "center";
      sBox.style.gap = "4px";
      sBox.innerHTML = `
        <canvas class="pixel-canvas" style="width:52px;height:52px;"></canvas>
        <div style="font-weight:900;">${zy(newSkill.nameZy)}</div>
      `;
      Art.drawCardArt(sBox.querySelector("canvas"), newSkill.artUrl || newSkill.art, newSkill.art);
      sWrap.appendChild(sBox);
    }

    if (newItems.length) {
      const wrap = $("result-drops-wrap");
      newItems.forEach((item) => {
        const reqLv = Math.max(1, Number(item.reqLevel) || 1);
        const canEquipNow = Data.canEquipItem(p, item);
        const box = document.createElement("div");
        box.className = "parchment-box";
        box.style.padding = "10px 14px";
        box.style.display = "flex";
        box.style.flexDirection = "column";
        box.style.alignItems = "center";
        box.style.gap = "4px";
        box.innerHTML = `
          <canvas class="pixel-canvas" style="width:52px;height:52px;"></canvas>
          <div style="font-weight:900;">${zy(item.nameZy)}</div>
          ${!canEquipNow ? `<div style="font-size:0.82rem;font-weight:800;color:#b01e1e;">🔒 ${zy("需[ㄒㄩ]要[ㄧㄠˋ]")} Lv.${reqLv}</div>` : ""}
        `;
        Art.drawItemIcon(box.querySelector("canvas"), item.iconUrl || item.id, item.id);
        wrap.appendChild(box);
      });
    }

    const actions = $("result-actions");
    actions.innerHTML = "";

    const equipableNewItems = newItems.filter((it) => Data.canEquipItem(p, it));
    if (equipableNewItems.length) {
      const equipBtn = document.createElement("button");
      equipBtn.type = "button";
      equipBtn.className = "px-btn gold";
      equipBtn.innerHTML = "✨ " + zy("馬[ㄇㄚˇ]上[ㄕㄤˋ]穿[ㄔㄨㄢ]上[ㄕㄤˋ]去[ㄑㄩˋ]！");
      equipBtn.addEventListener("click", async () => {
        Audio.playSfx("equip");
        equipableNewItems.forEach((it) => { p.equipment[it.slot] = it.id; });
        await syncCurrentPlayer(false);
        closeModal("modal-result");
        Audio.playBgm("town");
        openWardrobeScreen();
      });
      actions.appendChild(equipBtn);
    } else if (newItems.length) {
      const viewEquipBtn = document.createElement("button");
      viewEquipBtn.type = "button";
      viewEquipBtn.className = "px-btn gold";
      viewEquipBtn.innerHTML = "🛡️ " + zy("查[ㄔㄚˊ]看[ㄎㄢˋ]裝[ㄓㄨㄤ]備[ㄅㄟˋ]");
      viewEquipBtn.addEventListener("click", () => {
        Audio.playSfx("click");
        closeModal("modal-result");
        Audio.playBgm("town");
        openWardrobeScreen();
      });
      actions.appendChild(viewEquipBtn);
    }

    if (newSkill) {
      const skillBtn = document.createElement("button");
      skillBtn.type = "button";
      skillBtn.className = "px-btn orange";
      skillBtn.innerHTML = "⚡ " + zy("查[ㄔㄚˊ]看[ㄎㄢˋ]技[ㄐㄧˋ]能[ㄋㄥˊ]");
      skillBtn.addEventListener("click", () => {
        Audio.playSfx("click");
        closeModal("modal-result");
        Audio.playBgm("town");
        openSkillsScreen();
      });
      actions.appendChild(skillBtn);
    }

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "px-btn green";
    mapBtn.innerHTML = "🗺️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    mapBtn.addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-result");
      Audio.playBgm("town");
      renderHubScreen();
      showScreen("screen-hub");
    });
    actions.appendChild(mapBtn);

    openModal("modal-result");
  }

  function handleDefeat() {
    Audio.playSfx("defeat");
    const b = State.battle;

    $("result-title").innerHTML = "💫 " + zy("勇[ㄩㄥˇ]者[ㄓㄜˇ]累[ㄌㄟˋ]了[˙ㄌㄜ]！");
    $("result-body").innerHTML = `
      <div class="parchment-box" style="padding:14px;">
        <div style="font-size:1.1rem;font-weight:800;line-height:1.7;">
          ${zy("休[ㄒㄧㄡ]息[˙ㄒㄧ]一[ㄧ]下[ㄒㄧㄚˋ]，再[ㄗㄞˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]一[ㄧ]次[ㄘˋ]吧[˙ㄅㄚ]！")}
        </div>
      </div>
    `;

    const actions = $("result-actions");
    actions.innerHTML = "";

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "px-btn green";
    retryBtn.innerHTML = "⚔️ " + zy("再[ㄗㄞˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]一[ㄧ]次[ㄘˋ]");
    retryBtn.addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-result");
      startBattle(b.world, b.stage);
    });
    actions.appendChild(retryBtn);

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "px-btn ghost";
    backBtn.innerHTML = "🗺️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    backBtn.addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-result");
      Audio.playBgm("town");
      renderHubScreen();
      showScreen("screen-hub");
    });
    actions.appendChild(backBtn);

    openModal("modal-result");
  }

  // ============================================================
  // 畫面 6：新竹市城鎮大廳（非打怪小關卡集合）
  // ============================================================
  function openTownScreen() {
    const town = Data.TOWN_HUB;
    const cleared = new Set((State.player && State.player.clearedStages) || []);
    const learnedSkills = new Set(Data.getLearnedSkillIds(State.player));

    $("town-title").innerHTML = `${town.icon} ${zy(town.nameZy)}`;
    $("town-banner-name").innerHTML = `${town.icon} ${zy(town.nameZy)}`;
    $("town-banner-sub").innerHTML = zy(town.subtitleZy);

    const list = $("town-stage-list");
    list.innerHTML = "";

    town.stages.forEach((st) => {
      const isAvailable = st.available !== false;
      const isCleared = cleared.has(st.id);
      const rewardSkill = Data.getSkillByStageId(st.id);
      const skillLearned = rewardSkill && learnedSkills.has(rewardSkill.id);

      const card = document.createElement("div");
      card.className = "parchment-box town-stage-card" + (!isAvailable ? " coming-soon" : "");
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;">
          ${isAvailable
            ? `<span class="seat-num-pill">${zy("小[ㄒㄧㄠˇ]關[ㄍㄨㄢ]卡[ㄎㄚˇ]")}</span>`
            : `<span class="seat-num-pill" style="background:#6c757d;">🚧 ${zy("籌[ㄔㄡˊ]備[ㄅㄟˋ]中[ㄓㄨㄥ]")}</span>`}
          ${isCleared ? `<span class="seat-num-pill" style="background:var(--emerald);">✅ ${zy("已[ㄧˇ]通[ㄊㄨㄥ]關[ㄍㄨㄢ]")}</span>` : ""}
        </div>
        <div class="town-stage-icon">${st.icon || "🏮"}</div>
        <div class="town-stage-title">${zy(st.nameZy)}</div>
        ${st.subtitleZy ? `<div class="town-stage-sub">${zy(st.subtitleZy)}</div>` : ""}
        <div class="town-stage-desc">${zy(st.descZy || "")}</div>
        ${isAvailable && st.minigameType === "handwriting" ? `
          <div class="town-meta-row">
            <span>📝 ${st.rounds || 3} ${zy("題[ㄊㄧˊ]語[ㄩˇ]詞[ㄘˊ]")}</span>
            <span>🎯 ${zy("每[ㄇㄟˇ]字[ㄗˋ]滿[ㄇㄢˇ]")} ${st.passScore || 60} ${zy("分[ㄈㄣ]")}</span>
            <span>✨ EXP +${st.exp || 30}</span>
          </div>
        ` : ""}
        ${rewardSkill ? `
          <div class="stage-skill-box">
            <canvas class="pixel-canvas reward-icon-canvas town-skill-icon"></canvas>
            <span>⚡ ${zy("破[ㄆㄛˋ]關[ㄍㄨㄢ]技[ㄐㄧˋ]能[ㄋㄥˊ]")}：${zy(rewardSkill.nameZy)}${skillLearned ? " ✅" : ""}</span>
          </div>
        ` : ""}
        <button class="px-btn ${isAvailable ? "orange" : "ghost"} lg" style="width:100%;" type="button" ${isAvailable ? "" : "disabled"}>
          ${isAvailable
            ? `✍️ ${zy(isCleared ? "再[ㄗㄞˋ]練[ㄌㄧㄢˋ]習[ㄒㄧˊ]一[ㄧ]次[ㄘˋ]" : "進[ㄐㄧㄣˋ]入[ㄖㄨˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]！")}`
            : `🔒 ${zy("敬[ㄐㄧㄥˋ]請[ㄑㄧㄥˇ]期[ㄑㄧˊ]待[ㄉㄞˋ]")}`}
        </button>
      `;

      if (rewardSkill) {
        const iconCanvas = card.querySelector(".town-skill-icon");
        if (iconCanvas) {
          Art.drawCardArt(iconCanvas, rewardSkill.artUrl || rewardSkill.art, rewardSkill.art);
        }
      }

      if (isAvailable) {
        card.querySelector("button").addEventListener("click", () => {
          Audio.playSfx("card");
          launchTownStage(st);
        });
      }

      list.appendChild(card);
    });

    showScreen("screen-town");
  }

  function launchTownStage(stage) {
    switch (stage.minigameType) {
      case "handwriting":
        startHandwritingStage(stage);
        break;
      default:
        showToast("這個小關卡還在籌備中喔！");
        break;
    }
  }

  // ============================================================
  // 畫面 7：書法學堂（看注音寫語詞手寫關卡）
  // ============================================================
  function cleanupHandwritingPads() {
    if (State.handwriting && Array.isArray(State.handwriting.pads)) {
      State.handwriting.pads.forEach((entry) => {
        if (entry && entry.pad && entry.pad.destroy) entry.pad.destroy();
      });
      State.handwriting.pads = [];
    }
  }

  function pickHandwritingWords(count) {
    const pool = [...(Data.HANDWRITING_WORDS || [])];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, Math.min(count, pool.length));
  }

  function startHandwritingStage(stage) {
    cleanupHandwritingPads();
    const rounds = Math.max(1, Number(stage.rounds) || 3);
    const maxHearts = Math.max(1, Number(stage.maxHearts) || 3);
    const passScore = Math.max(40, Number(stage.passScore) || 60);
    const words = pickHandwritingWords(rounds);

    State.handwriting = {
      stage,
      words,
      roundIdx: 0,
      hearts: maxHearts,
      maxHearts,
      passScore,
      totalScore: 0,
      roundScores: [],
      pads: [],
      locked: false,
      roundPassed: false
    };

    showScreen("screen-handwriting");
    renderHandwritingRound();
  }

  function updateHandwritingHud() {
    const hw = State.handwriting;
    if (!hw) return;
    $("hw-round-pill").textContent = `第 ${hw.roundIdx + 1} / ${hw.words.length} 題`;
    const heartsStr = "❤️".repeat(Math.max(0, hw.hearts)) + "🖤".repeat(Math.max(0, hw.maxHearts - hw.hearts));
    $("hw-hearts-pill").textContent = heartsStr;
    $("hw-score-pill").textContent = `⭐ ${hw.totalScore} 分`;
  }

  function renderHandwritingRound() {
    const hw = State.handwriting;
    if (!hw) return;
    cleanupHandwritingPads();

    const item = hw.words[hw.roundIdx];
    const chars = Array.from(item.word);
    hw.locked = false;
    hw.roundPassed = false;

    updateHandwritingHud();

    $("hw-prompt-badge").innerHTML = `✍️ ${zy(hw.stage.nameZy)} ｜ ${zy("請[ㄑㄧㄥˇ]看[ㄎㄢˋ]注[ㄓㄨˋ]音[ㄧㄣ]寫[ㄒㄧㄝˇ]出[ㄔㄨ]國[ㄍㄨㄛˊ]字[ㄗˋ]")}`;
    $("hw-hint-emoji").textContent = item.hintIcon || "📝";
    $("hw-zhuyin-word").innerHTML = item.zhuyin
      .map((bopo) => `<span class="hw-zhuyin-tile">${formatBopomofo(bopo)}</span>`)
      .join("");
    $("hw-rule-hint").innerHTML = zy(`每[ㄇㄟˇ]個[˙ㄍㄜ]字[ㄗˋ]寫[ㄒㄧㄝˇ]對[ㄉㄨㄟˋ]且[ㄑㄧㄝˇ]滿[ㄇㄢˇ] ${hw.passScore} 分[ㄈㄣ]才[ㄘㄞˊ]過[ㄍㄨㄛˋ]關[ㄍㄨㄢ]，寫[ㄒㄧㄝˇ]太[ㄊㄞˋ]醜[ㄔㄡˇ]會[ㄏㄨㄟˋ]扣[ㄎㄡˋ]愛[ㄞˋ]心[ㄒㄧㄣ]喔[˙ㄛ]！`);

    $("btn-hw-speak").onclick = () => {
      Audio.speak(item.speakText || item.word, "zh-TW");
    };

    const grid = $("hw-pads-grid");
    grid.innerHTML = "";
    hw.pads = [];

    chars.forEach((ch, idx) => {
      const bopo = item.zhuyin[idx] || "";
      const expectedStrokes = (item.strokes && item.strokes[idx]) || 4;
      const confusables = (item.confusables && item.confusables[idx]) || [];

      const card = document.createElement("div");
      card.className = "parchment-box hw-pad-card";
      card.innerHTML = `
        <div class="hw-pad-header">
          <div class="hw-pad-label">
            <span>${zy(`第[ㄉㄧˋ] ${idx + 1} 字[ㄗˋ]`)}</span>
            <span class="hw-pad-zy-mini">${formatBopomofo(bopo)}</span>
          </div>
          <span class="hw-pad-score-pill" data-role="score-pill">${zy("待[ㄉㄞˋ]作[ㄗㄨㄛˋ]答[ㄉㄚˊ]")}</span>
        </div>
        <div class="hw-canvas-wrap">
          <canvas class="hw-canvas"></canvas>
        </div>
        <div class="hw-pad-toolbar">
          <button class="px-btn ghost sm" type="button" data-action="undo">↩️ ${zy("退[ㄊㄨㄟˋ]一[ㄧ]筆[ㄅㄧˇ]")}</button>
          <button class="px-btn ghost sm" type="button" data-action="clear">🗑️ ${zy("重[ㄔㄨㄥˊ]寫[ㄒㄧㄝˇ]")}</button>
          <button class="px-btn gold sm" type="button" data-action="hint">👻 ${zy("提[ㄊㄧˊ]示[ㄕˋ]")}</button>
        </div>
        <div class="hw-pad-tip" data-role="tip"></div>
        <div class="hw-breakdown-chips" data-role="breakdown"></div>
      `;

      grid.appendChild(card);

      const canvas = card.querySelector("canvas");
      const scorePill = card.querySelector('[data-role="score-pill"]');
      const tipEl = card.querySelector('[data-role="tip"]');
      const breakdownEl = card.querySelector('[data-role="breakdown"]');
      const undoBtn = card.querySelector('[data-action="undo"]');
      const clearBtn = card.querySelector('[data-action="clear"]');
      const hintBtn = card.querySelector('[data-action="hint"]');

      const pad = Handwriting.createWritingPad(canvas, {
        char: ch,
        onChange: () => {
          if (!entry.passed) {
            scorePill.className = "hw-pad-score-pill";
            scorePill.innerHTML = pad.hasInk() ? zy("書[ㄕㄨ]寫[ㄒㄧㄝˇ]中[ㄓㄨㄥ]") : zy("待[ㄉㄞˋ]作[ㄗㄨㄛˋ]答[ㄉㄚˊ]");
          }
        }
      });

      const entry = {
        idx,
        char: ch,
        bopo,
        expectedStrokes,
        confusables,
        card,
        canvas,
        pad,
        scorePill,
        tipEl,
        breakdownEl,
        undoBtn,
        clearBtn,
        hintBtn,
        passed: false,
        lastResult: null
      };

      undoBtn.addEventListener("click", () => {
        if (entry.passed || hw.locked) return;
        Audio.playSfx("click");
        pad.undo();
      });

      clearBtn.addEventListener("click", () => {
        if (entry.passed || hw.locked) return;
        Audio.playSfx("click");
        pad.clear();
        card.classList.remove("state-wrong", "state-ugly");
        tipEl.textContent = "";
        breakdownEl.innerHTML = "";
      });

      hintBtn.addEventListener("click", () => {
        if (entry.passed || hw.locked) return;
        Audio.playSfx("click");
        const nextShow = !pad.isHintShown();
        pad.setShowHint(nextShow);
        hintBtn.innerHTML = nextShow ? `🙈 ${zy("關[ㄍㄨㄢ]提[ㄊㄧˊ]示[ㄕˋ]")}` : `👻 ${zy("提[ㄊㄧˊ]示[ㄕˋ]")}`;
        if (nextShow) {
          tipEl.className = "hw-pad-tip";
          tipEl.innerHTML = zy("已[ㄧˇ]開[ㄎㄞ]啟[ㄑㄧˇ]描[ㄇㄧㄠˊ]紅[ㄏㄨㄥˊ]提[ㄊㄧˊ]示[ㄕˋ]（此[ㄘˇ]字[ㄗˋ]最[ㄗㄨㄟˋ]高[ㄍㄠ] 75 分[ㄈㄣ]）");
        }
      });

      hw.pads.push(entry);
    });

    // 等版面完成排版後重繪一次確保高清對齊
    requestAnimationFrame(() => {
      hw.pads.forEach((entry) => entry.pad.redraw());
    });

    $("hw-feedback-panel").style.display = "none";
    $("hw-feedback-panel").innerHTML = "";
    $("btn-hw-submit").style.display = "";
    $("btn-hw-submit").disabled = false;
    $("btn-hw-retry").style.display = "none";
    $("btn-hw-next").style.display = "none";

    // 自動唸一次語詞，協助小一小朋友理解詞意
    setTimeout(() => {
      if (State.handwriting === hw) {
        Audio.speak(item.speakText || item.word, "zh-TW");
      }
    }, 300);
  }

  async function submitHandwritingRound() {
    const hw = State.handwriting;
    if (!hw || hw.locked) return;

    // 檢查是否每一格都有下筆
    const missing = hw.pads.find((e) => !e.passed && !e.pad.hasInk());
    if (missing) {
      Audio.playSfx("pinErr");
      showToast(`第 ${missing.idx + 1} 個字還沒寫喔！`);
      return;
    }

    hw.locked = true;
    $("btn-hw-submit").disabled = true;

    const item = hw.words[hw.roundIdx];
    const evalInputs = hw.pads.map((e) => ({
      char: e.char,
      strokes: e.pad.getStrokes(),
      canvas: e.canvas,
      expectedStrokes: e.expectedStrokes,
      confusables: e.confusables,
      usedHint: e.pad.hasUsedHint(),
      alreadyPassed: e.passed,
      cachedResult: e.lastResult
    }));

    // 已過關的字保留原成績，其餘送入評分器（支援非同步 AI 介面）
    const charResults = [];
    for (let i = 0; i < evalInputs.length; i++) {
      const inp = evalInputs[i];
      if (inp.alreadyPassed && inp.cachedResult) {
        charResults.push(inp.cachedResult);
      } else {
        const res = await Handwriting.evaluateChar({
          char: inp.char,
          strokes: inp.strokes,
          canvas: inp.canvas,
          expectedStrokes: inp.expectedStrokes,
          confusables: inp.confusables,
          passScore: hw.passScore,
          usedHint: inp.usedHint
        });
        charResults.push(res);
      }
    }

    const allCorrect = charResults.every((r) => r.isCorrect);
    const allPassed = charResults.every((r) => r.pass);
    const avgScore = Math.round(charResults.reduce((sum, r) => sum + r.score, 0) / charResults.length);

    // 更新每格顯示與回饋
    hw.pads.forEach((entry, i) => {
      const r = charResults[i];
      entry.lastResult = r;
      entry.card.classList.remove("state-pass", "state-ugly", "state-wrong");

      if (r.pass) {
        entry.passed = true;
        entry.pad.setLocked(true);
        entry.pad.setShowAnswer(false);
        entry.undoBtn.disabled = true;
        entry.clearBtn.disabled = true;
        entry.hintBtn.disabled = true;
        entry.card.classList.add("state-pass");
        entry.scorePill.className = "hw-pad-score-pill pass";
        entry.scorePill.textContent = `⭕ ${r.score} 分`;
        entry.tipEl.className = "hw-pad-tip pass";
        entry.tipEl.innerHTML = (r.reasonsZy || []).map((t) => zy(t)).join("<br>");
      } else if (r.isCorrect) {
        // 寫對了但太醜（分數 < 60）一樣沒過關！
        entry.pad.setLocked(true);
        entry.pad.setShowAnswer(true);
        entry.card.classList.add("state-ugly");
        entry.scorePill.className = "hw-pad-score-pill ugly";
        entry.scorePill.textContent = `⚠️ ${r.score} 分（太醜沒過）`;
        entry.tipEl.className = "hw-pad-tip ugly";
        entry.tipEl.innerHTML = (r.reasonsZy || []).map((t) => zy(t)).join("<br>");
      } else {
        entry.pad.setLocked(true);
        entry.pad.setShowAnswer(true);
        entry.card.classList.add("state-wrong");
        entry.scorePill.className = "hw-pad-score-pill wrong";
        entry.scorePill.textContent = "❌ 0 分（寫錯）";
        entry.tipEl.className = "hw-pad-tip wrong";
        entry.tipEl.innerHTML = (r.reasonsZy || []).map((t) => zy(t)).join("<br>");
      }

      if (r.isCorrect && r.breakdown) {
        entry.breakdownEl.innerHTML = `
          <span class="hw-breakdown-chip">字形 ${r.breakdown.shape}/45</span>
          <span class="hw-breakdown-chip">構圖 ${r.breakdown.layout}/25</span>
          <span class="hw-breakdown-chip">筆畫比例 ${r.breakdown.structure}/20</span>
          <span class="hw-breakdown-chip">平穩 ${r.breakdown.smoothness}/10</span>
        `;
      } else {
        entry.breakdownEl.innerHTML = "";
      }
    });

    const panel = $("hw-feedback-panel");
    panel.style.display = "";

    if (allPassed) {
      Audio.playSfx("correct");
      hw.roundPassed = true;
      hw.totalScore += avgScore;
      hw.roundScores.push(avgScore);
      updateHandwritingHud();

      const stars = avgScore >= 90 ? "⭐⭐⭐" : (avgScore >= 80 ? "⭐⭐" : "⭐");
      panel.innerHTML = `
        <div style="color:#8ce99a;font-size:1.2rem;margin-bottom:4px;">
          ${stars} ${zy("過[ㄍㄨㄛˋ]關[ㄍㄨㄢ]得[ㄉㄜˊ]分[ㄈㄣ]！")}「${escapeHtml(item.word)}」+${avgScore} ${zy("分[ㄈㄣ]")}
        </div>
        <div style="color:#d6e4ff;font-size:0.95rem;">
          ${avgScore >= 90
            ? zy("太[ㄊㄞˋ]厲[ㄌㄧˋ]害[ㄏㄞˋ]了[˙ㄌㄜ]！字[ㄗˋ]跡[ㄐㄧ]超[ㄔㄠ]級[ㄐㄧˊ]工[ㄍㄨㄥ]整[ㄓㄥˇ]！")
            : (avgScore >= 80
              ? zy("寫[ㄒㄧㄝˇ]得[˙ㄉㄜ]又[ㄧㄡˋ]對[ㄉㄨㄟˋ]又[ㄧㄡˋ]漂[ㄆㄧㄠˋ]亮[ㄌㄧㄤˋ]！")
              : zy("寫[ㄒㄧㄝˇ]對[ㄉㄨㄟˋ]囉[˙ㄌㄛ]！下[ㄒㄧㄚˋ]一[ㄧ]題[ㄊㄧˊ]繼[ㄐㄧˋ]續[ㄒㄩˋ]加[ㄐㄧㄚ]油[ㄧㄡˊ]！"))}
        </div>
      `;

      $("btn-hw-submit").style.display = "none";
      $("btn-hw-retry").style.display = "none";
      $("btn-hw-next").style.display = "";
      $("btn-hw-next").innerHTML = hw.roundIdx + 1 >= hw.words.length
        ? "🎉 " + zy("領[ㄌㄧㄥˇ]取[ㄑㄩˇ]破[ㄆㄛˋ]關[ㄍㄨㄢ]獎[ㄐㄧㄤˇ]勵[ㄌㄧˋ]！")
        : "➡️ " + zy("下[ㄒㄧㄚˋ]一[ㄧ]題[ㄊㄧˊ]");
    } else {
      Audio.playSfx("wrong");
      hw.hearts = Math.max(0, hw.hearts - 1);
      updateHandwritingHud();

      const hasWrong = !allCorrect;
      const failHeadline = hasWrong
        ? zy("有[ㄧㄡˇ]字[ㄗˋ]寫[ㄒㄧㄝˇ]錯[ㄘㄨㄛˋ]囉[˙ㄌㄛ]！扣[ㄎㄡˋ]一[ㄧ]顆[ㄎㄜ]愛[ㄞˋ]心[ㄒㄧㄣ]")
        : zy(`雖[ㄙㄨㄟ]然[ㄖㄢˊ]寫[ㄒㄧㄝˇ]對[ㄉㄨㄟˋ]字[ㄗˋ]，但[ㄉㄢˋ]寫[ㄒㄧㄝˇ]太[ㄊㄞˋ]醜[ㄔㄡˇ]未[ㄨㄟˋ]滿[ㄇㄢˇ] ${hw.passScore} 分[ㄈㄣ]！扣[ㄎㄡˋ]一[ㄧ]顆[ㄎㄜ]愛[ㄞˋ]心[ㄒㄧㄣ]`);

      panel.innerHTML = `
        <div style="color:#ffa8a8;font-size:1.12rem;margin-bottom:4px;">❌ ${failHeadline}</div>
        <div style="color:#ffe066;font-size:0.94rem;">
          ${hw.hearts > 0
            ? zy("請[ㄑㄧㄥˇ]參[ㄘㄢ]考[ㄎㄠˇ]格[ㄍㄜˊ]子[˙ㄗ]裡[ㄌㄧˇ]的[˙ㄉㄜ]淡[ㄉㄢˋ]紅[ㄏㄨㄥˊ]範[ㄈㄢˋ]本[ㄅㄣˇ]，重[ㄔㄨㄥˊ]寫[ㄒㄧㄝˇ]沒[ㄇㄟˊ]過[ㄍㄨㄛˋ]關[ㄍㄨㄢ]的[˙ㄉㄜ]字[ㄗˋ]吧[˙ㄅㄚ]！")
            : zy("愛[ㄞˋ]心[ㄒㄧㄣ]用[ㄩㄥˋ]完[ㄨㄢˊ]了[˙ㄌㄜ]！本[ㄅㄣˇ]次[ㄘˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]沒[ㄇㄟˊ]過[ㄍㄨㄛˋ]關[ㄍㄨㄢ]！")}
        </div>
      `;

      $("btn-hw-submit").style.display = "none";
      $("btn-hw-next").style.display = "none";

      if (hw.hearts <= 0) {
        $("btn-hw-retry").style.display = "none";
        setTimeout(() => finishHandwritingStage(false), 1100);
      } else {
        $("btn-hw-retry").style.display = "";
      }
    }
  }

  function retryFailedHandwritingPads() {
    const hw = State.handwriting;
    if (!hw) return;
    hw.locked = false;

    hw.pads.forEach((entry) => {
      if (!entry.passed) {
        entry.pad.setLocked(false);
        entry.pad.clear();
        entry.card.classList.remove("state-wrong", "state-ugly");
        entry.scorePill.className = "hw-pad-score-pill";
        entry.scorePill.innerHTML = zy("再[ㄗㄞˋ]寫[ㄒㄧㄝˇ]一[ㄧ]次[ㄘˋ]");
        entry.tipEl.className = "hw-pad-tip";
        entry.tipEl.innerHTML = zy("加[ㄐㄧㄚ]油[ㄧㄡˊ]！寫[ㄒㄧㄝˇ]在[ㄗㄞˋ]格[ㄍㄜˊ]子[˙ㄗ]中[ㄓㄨㄥ]間[ㄐㄧㄢ]喔[˙ㄛ]！");
        entry.breakdownEl.innerHTML = "";
      }
    });

    $("hw-feedback-panel").style.display = "none";
    $("btn-hw-retry").style.display = "none";
    $("btn-hw-submit").style.display = "";
    $("btn-hw-submit").disabled = false;
  }

  function advanceHandwritingRound() {
    const hw = State.handwriting;
    if (!hw) return;
    if (hw.roundIdx + 1 >= hw.words.length) {
      finishHandwritingStage(true);
    } else {
      hw.roundIdx++;
      renderHandwritingRound();
    }
  }

  async function finishHandwritingStage(victory) {
    const hw = State.handwriting;
    if (!hw) return;
    const stage = hw.stage;
    const p = State.player;
    const avgAll = hw.roundScores.length
      ? Math.round(hw.roundScores.reduce((a, b) => a + b, 0) / hw.roundScores.length)
      : 0;

    if (!victory) {
      Audio.playSfx("defeat");
      $("result-title").innerHTML = "📝 " + zy("本[ㄅㄣˇ]次[ㄘˋ]沒[ㄇㄟˊ]過[ㄍㄨㄛˋ]關[ㄍㄨㄢ]");
      $("result-body").innerHTML = `
        <div class="parchment-box" style="padding:14px;">
          <div style="font-size:1.1rem;font-weight:900;margin-bottom:6px;">
            ⭐ ${zy("累[ㄌㄟˇ]積[ㄐㄧ]分[ㄈㄣ]數[ㄕㄨˋ]")}：${hw.totalScore} ${zy("分[ㄈㄣ]")}
          </div>
          <div style="font-size:0.98rem;font-weight:800;line-height:1.7;">
            ${zy("寫[ㄒㄧㄝˇ]字[ㄗˋ]不[ㄅㄨˋ]要[ㄧㄠˋ]急[ㄐㄧˊ]，把[ㄅㄚˇ]每[ㄇㄟˇ]個[˙ㄍㄜ]字[ㄗˋ]寫[ㄒㄧㄝˇ]對[ㄉㄨㄟˋ]又[ㄧㄡˋ]寫[ㄒㄧㄝˇ]正[ㄓㄥˋ]，再[ㄗㄞˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]一[ㄧ]次[ㄘˋ]吧[˙ㄅㄚ]！")}
          </div>
        </div>
      `;
      const actions = $("result-actions");
      actions.innerHTML = "";

      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "px-btn green";
      retryBtn.innerHTML = "✍️ " + zy("再[ㄗㄞˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]一[ㄧ]次[ㄘˋ]");
      retryBtn.addEventListener("click", () => {
        Audio.playSfx("click");
        closeModal("modal-result");
        startHandwritingStage(stage);
      });
      actions.appendChild(retryBtn);

      const townBtn = document.createElement("button");
      townBtn.type = "button";
      townBtn.className = "px-btn ghost";
      townBtn.innerHTML = "🏘️ " + zy("回[ㄏㄨㄟˊ]新[ㄒㄧㄣ]竹[ㄓㄨˊ]市[ㄕˋ]");
      townBtn.addEventListener("click", () => {
        Audio.playSfx("click");
        closeModal("modal-result");
        cleanupHandwritingPads();
        State.handwriting = null;
        openTownScreen();
      });
      actions.appendChild(townBtn);

      openModal("modal-result");
      return;
    }

    // 破關勝利結算：經驗值 + 習得技能 + 雲端／本機存檔
    Audio.playSfx("victory");
    const bonusExp = avgAll >= 85 ? 10 : 0;
    const totalExpGain = (stage.exp || 35) + bonusExp;

    let leveledUp = false;
    if (!p.isSuperAccount) {
      p.exp = (p.exp || 0) + totalExpGain;
      while (p.exp >= Data.expForNextLevel(p.level)) {
        p.exp -= Data.expForNextLevel(p.level);
        p.level += 1;
        leveledUp = true;
      }
    }
    if (leveledUp) {
      setTimeout(() => Audio.playSfx("levelup"), 450);
    }

    if (!Array.isArray(p.clearedStages)) p.clearedStages = [];
    if (!p.clearedStages.includes(stage.id)) {
      p.clearedStages.push(stage.id);
    }

    // 檢查破關習得技能
    const stageSkill = Data.getSkillByStageId(stage.id);
    if (!Array.isArray(p.learnedSkills)) p.learnedSkills = [];
    let newSkill = null;
    if (stageSkill && !p.learnedSkills.includes(stageSkill.id)) {
      p.learnedSkills.push(stageSkill.id);
      if (Array.isArray(p.disabledSkills)) {
        p.disabledSkills = p.disabledSkills.filter((id) => id !== stageSkill.id);
      }
      newSkill = stageSkill;
    }

    await syncCurrentPlayer(false);

    const stars = avgAll >= 90 ? "⭐⭐⭐" : (avgAll >= 80 ? "⭐⭐" : "⭐");
    $("result-title").innerHTML = "🎉 " + zy("書[ㄕㄨ]法[ㄈㄚˇ]學[ㄒㄩㄝˊ]堂[ㄊㄤˊ]破[ㄆㄛˋ]關[ㄍㄨㄢ]！");

    let bodyHtml = `
      <div class="parchment-box" style="padding:14px;margin-bottom:12px;">
        <div style="font-size:1.3rem;font-weight:900;margin-bottom:6px;">
          ${stars} ${zy("平[ㄆㄧㄥˊ]均[ㄐㄩㄣ]分[ㄈㄣ]數[ㄕㄨˋ]")}：${avgAll} ${zy("分[ㄈㄣ]")}（${zy("總[ㄗㄨㄥˇ]分[ㄈㄣ]")} ${hw.totalScore}）
        </div>
        <div style="font-size:1.1rem;font-weight:900;margin-bottom:6px;">
          ✨ ${zy("獲[ㄏㄨㄛˋ]得[ㄉㄜˊ]經[ㄐㄧㄥ]驗[ㄧㄢˋ]值[ㄓˊ]")} +${totalExpGain}${bonusExp ? `（${zy("美[ㄇㄟˇ]字[ㄗˋ]加[ㄐㄧㄚ]成[ㄔㄥˊ]")} +${bonusExp}）` : ""}
        </div>
        ${leveledUp ? `<div style="font-size:1.2rem;font-weight:900;color:#d9480f;">🆙 ${zy("升[ㄕㄥ]級[ㄐㄧˊ]囉[˙ㄌㄛ]！變[ㄅㄧㄢˋ]成[ㄔㄥˊ]")} Lv.${p.level}！</div>` : ""}
      </div>
    `;

    if (newSkill) {
      bodyHtml += `<div style="font-weight:900;color:#74c0fc;margin-bottom:8px;">⚡ ${zy("習[ㄒㄧˊ]得[ㄉㄜˊ]新[ㄒㄧㄣ]竹[ㄓㄨˊ]市[ㄕˋ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]技[ㄐㄧˋ]能[ㄋㄥˊ]！")}</div>`;
      bodyHtml += `<div id="result-skill-wrap" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:12px;"></div>`;
    }

    $("result-body").innerHTML = bodyHtml;

    if (newSkill) {
      const sWrap = $("result-skill-wrap");
      const sBox = document.createElement("div");
      sBox.className = "parchment-box";
      sBox.style.padding = "10px 16px";
      sBox.style.display = "flex";
      sBox.style.flexDirection = "column";
      sBox.style.alignItems = "center";
      sBox.style.gap = "4px";
      sBox.innerHTML = `
        <canvas class="pixel-canvas" style="width:52px;height:52px;"></canvas>
        <div style="font-weight:900;">${zy(newSkill.nameZy)}</div>
      `;
      Art.drawCardArt(sBox.querySelector("canvas"), newSkill.artUrl || newSkill.art, newSkill.art);
      sWrap.appendChild(sBox);
    }

    const actions = $("result-actions");
    actions.innerHTML = "";

    if (newSkill) {
      const skillBtn = document.createElement("button");
      skillBtn.type = "button";
      skillBtn.className = "px-btn orange";
      skillBtn.innerHTML = "⚡ " + zy("查[ㄔㄚˊ]看[ㄎㄢˋ]技[ㄐㄧˋ]能[ㄋㄥˊ]");
      skillBtn.addEventListener("click", () => {
        Audio.playSfx("click");
        closeModal("modal-result");
        cleanupHandwritingPads();
        State.handwriting = null;
        openSkillsScreen();
      });
      actions.appendChild(skillBtn);
    }

    const townBtn = document.createElement("button");
    townBtn.type = "button";
    townBtn.className = "px-btn gold";
    townBtn.innerHTML = "🏘️ " + zy("回[ㄏㄨㄟˊ]新[ㄒㄧㄣ]竹[ㄓㄨˊ]市[ㄕˋ]");
    townBtn.addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-result");
      cleanupHandwritingPads();
      State.handwriting = null;
      openTownScreen();
    });
    actions.appendChild(townBtn);

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "px-btn green";
    mapBtn.innerHTML = "🗺️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    mapBtn.addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-result");
      cleanupHandwritingPads();
      State.handwriting = null;
      renderHubScreen();
      showScreen("screen-hub");
    });
    actions.appendChild(mapBtn);

    openModal("modal-result");
  }

  // ============================================================
  // 彈窗 4：GM 最高權限管理後台
  // ============================================================
  function initGmEvents() {
    $("btn-gm-super-account").addEventListener("click", () => {
      Audio.playSfx("levelup");
      State.currentSeatId = 0;
      State.currentPin = null;
      State.player = Data.createSuperAccount();
      State.questions = State.gmQuestions && State.gmQuestions.length ? State.gmQuestions : Data.DEFAULT_QUESTIONS;
      closeModal("modal-gm");
      Audio.playBgm("town");
      renderHubScreen();
      showScreen("screen-hub");
      showToast("👑 已進入 Super Account（全裝備・全技能・最高數值）！");
    });

    $("btn-gm-close").addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-gm");
      if ($("screen-seats").classList.contains("active")) {
        loadSeatsScreen();
      } else if (State.player) {
        if (!State.player.isSuperAccount) {
          const latest = State.gmPlayers.find((x) => Number(x.seatId) === Number(State.player.seatId));
          if (latest) {
            State.player = JSON.parse(JSON.stringify(latest));
            State.currentPin = latest.pin;
          }
        }
        if ($("screen-wardrobe").classList.contains("active")) {
          renderWardrobe();
        } else if ($("screen-skills").classList.contains("active")) {
          renderSkills();
        } else if ($("screen-stages").classList.contains("active") && State.selectedWorldId) {
          openStagesScreen(State.selectedWorldId);
        } else {
          renderHubScreen();
        }
      }
    });

    // GM 分頁切換
    $("gm-tabs").querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        Audio.playSfx("click");
        const tab = btn.dataset.gmtab;
        $("gm-tabs").querySelectorAll("button").forEach((b) => {
          b.className = "px-btn sm " + (b.dataset.gmtab === tab ? "gold" : "ghost");
        });
        document.querySelectorAll(".gm-section").forEach((s) => s.classList.remove("active"));
        $(`gm-tab-${tab}`).classList.add("active");
      });
    });

    $("gm-search-seat").addEventListener("input", renderGmPlayersTable);
    $("gm-q-filter").addEventListener("change", renderGmQuestionsTable);

    // 批次套用全班 50 號密碼
    $("btn-gm-batch-pin").addEventListener("click", async () => {
      const pin = $("gm-batch-pin").value.trim();
      if (!/^\d{4}$/.test(pin)) {
        showToast("請輸入 4 位數字（0～9）！");
        return;
      }
      if (!confirm(`確定將 1～50 號全部座號的密碼都設為 ${pin} 嗎？`)) return;
      try {
        const res = await Storage.gmBatchSetPins(State.gmPin, pin);
        State.gmPlayers.forEach((p) => { p.pin = pin; });
        renderGmPlayersTable();
        showToast(`✅ 全班 50 號密碼已改為 ${pin}` + (res.latencyMs ? ` (${res.latencyMs} ms)` : ""));
      } catch (err) {
        showToast("❌ 失敗：" + err.message);
      }
    });

    // 重設全班進度
    $("btn-gm-reset-all").addEventListener("click", async () => {
      if (!confirm("⚠️ 確定要重設 1～50 號全部學生的等級、裝備與通關進度嗎？（密碼會保留）")) return;
      try {
        const res = await Storage.gmResetAll(State.gmPin);
        State.gmPlayers = res.players || [];
        renderGmPlayersTable();
        showToast("✅ 已重設全班 50 號進度");
      } catch (err) {
        showToast("❌ 失敗：" + err.message);
      }
    });

    // 單一座號編輯區
    $("btn-gm-edit-cancel").addEventListener("click", () => {
      $("gm-edit-seat-box").style.display = "none";
      State.gmEditSeatId = null;
    });

    $("btn-gm-save-seat").addEventListener("click", async () => {
      const p = State.gmPlayers.find((x) => x.seatId === State.gmEditSeatId);
      if (!p) return;
      const pin = $("gm-ed-pin").value.trim();
      if (!/^\d{4}$/.test(pin)) {
        showToast("密碼必須是 4 位數字 (0～9)！");
        return;
      }
      p.name = $("gm-ed-name").value.trim() || `${p.seatId} 號勇者`;
      p.pin = pin;
      p.level = Math.max(1, Number($("gm-ed-level").value) || 1);
      p.exp = Math.max(0, Number($("gm-ed-exp").value) || 0);
      try {
        const res = await Storage.gmUpdatePlayer(State.gmPin, p.seatId, p);
        renderGmPlayersTable();
        showToast(`💾 已更新 ${p.seatId} 號資料` + (res.latencyMs ? ` (${res.latencyMs} ms)` : ""));
      } catch (err) {
        showToast("❌ 更新失敗：" + err.message);
      }
    });

    $("btn-gm-grant-all").addEventListener("click", async () => {
      const p = State.gmPlayers.find((x) => x.seatId === State.gmEditSeatId);
      if (!p) return;
      p.ownedItems = Data.EQUIPMENT.filter((e) => e.id !== "none").map((e) => e.id);
      try {
        await Storage.gmUpdatePlayer(State.gmPin, p.seatId, p);
        renderGmPlayersTable();
        showToast(`🎁 已發放全部裝備給 ${p.seatId} 號！`);
      } catch (err) {
        showToast("❌ 失敗：" + err.message);
      }
    });

    $("btn-gm-grant-skills").addEventListener("click", async () => {
      const p = State.gmPlayers.find((x) => x.seatId === State.gmEditSeatId);
      if (!p) return;
      p.learnedSkills = Data.getSkills().map((sk) => sk.id);
      p.disabledSkills = [];
      try {
        await Storage.gmUpdatePlayer(State.gmPin, p.seatId, p);
        renderGmPlayersTable();
        showToast(`⚡ 已讓 ${p.seatId} 號習得全部技能！`);
      } catch (err) {
        showToast("❌ 失敗：" + err.message);
      }
    });

    $("btn-gm-clear-bosses").addEventListener("click", async () => {
      const p = State.gmPlayers.find((x) => x.seatId === State.gmEditSeatId);
      if (!p) return;
      ["zh_1", "zh_2", "zh_3", "en_1", "en_2", "en_3", "ma_1", "ma_2", "ma_3", "sc_1", "sc_2", "sc_3"].forEach((id) => {
        if (!p.clearedStages.includes(id)) p.clearedStages.push(id);
      });
      try {
        await Storage.gmUpdatePlayer(State.gmPin, p.seatId, p);
        renderGmPlayersTable();
        showToast(`👑 已幫 ${p.seatId} 號解鎖魔王城堡！`);
      } catch (err) {
        showToast("❌ 失敗：" + err.message);
      }
    });

    // 新增題目
    $("btn-gm-add-q").addEventListener("click", () => {
      const subject = $("gm-new-q-subject").value;
      const qZy = $("gm-new-q-text").value.trim();
      const o0 = $("gm-new-q-opt0").value.trim();
      const o1 = $("gm-new-q-opt1").value.trim();
      const o2 = $("gm-new-q-opt2").value.trim();
      const ans = Number($("gm-new-q-ans").value) || 0;
      const speakEn = $("gm-new-q-en").value.trim();
      if (!qZy || !o0 || !o1 || !o2) {
        showToast("請填寫題目與三個選項！");
        return;
      }
      State.gmQuestions.unshift({
        id: "q_custom_" + Date.now(),
        subject,
        qZy,
        optionsZy: [o0, o1, o2],
        answer: ans,
        speakEn: speakEn || undefined
      });
      $("gm-new-q-text").value = "";
      $("gm-new-q-opt0").value = "";
      $("gm-new-q-opt1").value = "";
      $("gm-new-q-opt2").value = "";
      $("gm-new-q-en").value = "";
      renderGmQuestionsTable();
      showToast("已加入清單，別忘了按上方「儲存全部題庫變更」！");
    });

    $("btn-gm-save-questions").addEventListener("click", async () => {
      try {
        const res = await Storage.gmSaveQuestions(State.gmPin, State.gmQuestions);
        State.questions = State.gmQuestions;
        showToast(`💾 題庫已儲存 (共 ${State.gmQuestions.length} 題)` + (res.latencyMs ? ` (${res.latencyMs} ms)` : ""));
      } catch (err) {
        showToast("❌ 儲存題庫失敗：" + err.message);
      }
    });

    // Google Sheets 連線測試
    $("btn-gm-test-sheet").addEventListener("click", async () => {
      const url = $("gm-script-url").value.trim();
      if (!/^https:\/\/script\.google\.com\//.test(url)) {
        $("gm-sheet-status").textContent = "❌ 網址格式須以 https://script.google.com/ 開頭";
        return;
      }
      $("gm-sheet-status").textContent = "⏳ 正在測試 Google Sheets 連線與回應速度...";
      const res = await Storage.testConnection(url);
      if (res.ok) {
        $("gm-sheet-status").textContent = `✅ 連線成功！Google Sheets 回應耗時：${res.latencyMs} ms`;
        updateSyncBadge("cloud", res.latencyMs);
        // 重新用目前 GM 密碼拉取雲端資料
        const loginRes = await Storage.gmLogin(State.gmPin);
        if (loginRes.ok) {
          State.gmPlayers = loginRes.players;
          State.gmQuestions = loginRes.questions.length ? loginRes.questions : Data.DEFAULT_QUESTIONS;
          State.gmConfig = loginRes.config;
          renderGmPlayersTable();
          renderGmQuestionsTable();
          renderGmSystemTab();
        } else {
          showToast("已連線雲端，但雲端 GM 密碼與目前不同（雲端預設 9999），請關閉後台重新登入 GM。");
        }
      } else {
        $("gm-sheet-status").textContent = `❌ 連線失敗 (${res.latencyMs} ms)：${res.error}`;
      }
    });

    $("btn-gm-clear-sheet").addEventListener("click", () => {
      Storage.setScriptUrl("");
      $("gm-script-url").value = "";
      $("gm-sheet-status").textContent = "已切回本機試玩模式。";
      updateSyncBadge("local");
    });

    $("btn-gm-save-config").addEventListener("click", async () => {
      const newGmPin = $("gm-cfg-pin").value.trim() || State.gmPin;
      if (!/^\d{4}$/.test(newGmPin)) {
        showToast("GM 密碼必須是 4 位數字！");
        return;
      }
      const unlockAll = $("gm-cfg-unlock-all").checked;
      try {
        const res = await Storage.gmUpdateConfig(State.gmPin, { gmPin: newGmPin, unlockAll });
        State.gmPin = newGmPin;
        State.gmConfig = res.config;
        State.config = { unlockAll };
        showToast("💾 系統設定已儲存！" + (res.latencyMs ? ` (${res.latencyMs} ms)` : ""));
      } catch (err) {
        showToast("❌ 儲存設定失敗：" + err.message);
      }
    });
  }

  function openGmModal() {
    $("gm-edit-seat-box").style.display = "none";
    renderGmPlayersTable();
    renderGmQuestionsTable();
    renderGmSystemTab();
    openModal("modal-gm");
  }

  function renderGmPlayersTable() {
    const kw = ($("gm-search-seat").value || "").trim().toLowerCase();
    const tbody = $("gm-players-tbody");
    tbody.innerHTML = "";

    State.gmPlayers
      .filter((p) => !kw || String(p.seatId).includes(kw) || String(p.name).toLowerCase().includes(kw))
      .forEach((p) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${p.seatId} 號</strong></td>
          <td>${escapeHtml(p.name)}</td>
          <td><code>${escapeHtml(p.pin)}</code></td>
          <td>Lv.${p.level}</td>
          <td>${(p.clearedStages || []).length} / 14</td>
          <td>${(p.ownedItems || []).length}</td>
          <td style="white-space:nowrap;">
            <button class="px-btn gold sm btn-ed" type="button">編輯</button>
            <button class="px-btn red sm btn-rst" type="button">重設</button>
          </td>
        `;
        tr.querySelector(".btn-ed").addEventListener("click", () => {
          State.gmEditSeatId = p.seatId;
          $("gm-edit-seat-heading").textContent = `✏️ 編輯 ${p.seatId} 號資料`;
          $("gm-ed-name").value = p.name;
          $("gm-ed-pin").value = p.pin;
          $("gm-ed-level").value = p.level;
          $("gm-ed-exp").value = p.exp;
          $("gm-edit-seat-box").style.display = "block";
        });
        tr.querySelector(".btn-rst").addEventListener("click", async () => {
          if (!confirm(`確定重設 ${p.seatId} 號（${p.name}）的進度嗎？`)) return;
          try {
            const res = await Storage.gmResetSeat(State.gmPin, p.seatId);
            const idx = State.gmPlayers.findIndex((x) => x.seatId === p.seatId);
            if (idx >= 0 && res.player) State.gmPlayers[idx] = res.player;
            renderGmPlayersTable();
            showToast(`已重設 ${p.seatId} 號`);
          } catch (err) {
            showToast("❌ 重設失敗：" + err.message);
          }
        });
        tbody.appendChild(tr);
      });
  }

  function renderGmQuestionsTable() {
    const filter = $("gm-q-filter").value;
    const tbody = $("gm-questions-tbody");
    tbody.innerHTML = "";

    const list = State.gmQuestions.filter((q) => filter === "all" || q.subject === filter);
    $("gm-q-count").textContent = `顯示 ${list.length} / 共 ${State.gmQuestions.length} 題`;

    list.forEach((q) => {
      const subj = Data.SUBJECT_LABELS[q.subject] || { icon: "❓", nameZy: q.subject };
      const tr = document.createElement("tr");
      const optsHtml = (q.optionsZy || [])
        .map((o, idx) => idx === Number(q.answer) ? `<strong style="color:#8ce99a;">✓ ${escapeHtml(stripZy(o))}</strong>` : escapeHtml(stripZy(o)))
        .join(" ｜ ");
      tr.innerHTML = `
        <td>${subj.icon} ${stripZy(subj.nameZy)}</td>
        <td>${escapeHtml(stripZy(q.qZy))}</td>
        <td>${optsHtml}</td>
        <td><button class="px-btn red sm" type="button">刪除</button></td>
      `;
      tr.querySelector("button").addEventListener("click", () => {
        State.gmQuestions = State.gmQuestions.filter((x) => x.id !== q.id);
        renderGmQuestionsTable();
      });
      tbody.appendChild(tr);
    });
  }

  function renderGmSystemTab() {
    $("gm-script-url").value = Storage.getScriptUrl();
    $("gm-cfg-pin").value = State.gmConfig.gmPin || State.gmPin || "9999";
    $("gm-cfg-unlock-all").checked = !!State.gmConfig.unlockAll;
    $("gm-sheet-status").textContent = Storage.isCloudMode()
      ? `☁️ 目前為 Google Sheets 雲端模式${Storage.lastLatencyMs ? `（最近回應：${Storage.lastLatencyMs} ms）` : ""}`
      : "💾 目前為本機試玩模式（尚未貼上 Apps Script 網址）";
  }

  function openModal(id) {
    $(id).classList.add("open");
  }

  function closeModal(id) {
    $(id).classList.remove("open");
  }

  // ============================================================
  // 啟動遊戲！
  // ============================================================
  function boot() {
    initStaticLabels();
    bindEvents();
    updateAudioButton();
    loadSeatsScreen();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
