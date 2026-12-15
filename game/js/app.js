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
    recentQuestionIds: new Set(),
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
    $("btn-open-skills").innerHTML = "⚡ " + zy("技[ㄐㄧˋ]能[ㄋㄥˊ]樹[ㄕㄨˋ]");
    $("btn-logout-seat").innerHTML = "🔄 " + zy("換[ㄏㄨㄢˋ]座[ㄗㄨㄛˋ]號[ㄏㄠˋ]");
    $("btn-stages-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("btn-wardrobe-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("wardrobe-heading").innerHTML = "🛡️ " + zy("裝[ㄓㄨㄤ]備[ㄅㄟˋ]");
    $("btn-skills-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("skills-heading").innerHTML = "🌟 技能與配點";
    $("skills-alloc-heading").innerHTML = "📊 配點";
    $("skills-tree-heading").innerHTML = "⚡ 技能";
    $("wardrobe-style-label").innerHTML = zy("髮[ㄈㄚˇ]型[ㄒㄧㄥˊ]與[ㄩˇ]髮[ㄈㄚˇ]色[ㄙㄜˋ]");
    $("btn-flee-battle").innerHTML = "🏃 " + zy("撤[ㄔㄜˋ]退[ㄊㄨㄟˋ]");
    $("battle-hand-heading").innerHTML = "🃏 " + zy("手[ㄕㄡˇ]牌[ㄆㄞˊ]") + " (基礎＋技能・防禦自動減傷)";
    $("battle-skills-heading").innerHTML = "⚡ " + zy("勇[ㄩㄥˇ]者[ㄓㄜˇ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]") + " (消耗魔力・高破壞力)";
    $("btn-town-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("btn-hw-back").textContent = "⬅️ 回新竹市";
    $("btn-hw-submit").textContent = "✅ 送出";
    $("btn-hw-retry").textContent = "✏️ 再寫一次";
    $("btn-hw-next").textContent = "➡️ 下一關";
    $("btn-quiz-speak").innerHTML = "🔊 " + zy("聽[ㄊㄧㄥ]題[ㄊㄧˊ]目[ㄇㄨˋ]");

    // 標題橫幅上的範例勇者與大魔王像素圖（展示 7 部位含手套與鞋子）
    Art.drawHero(
      $("banner-hero-canvas"),
      { hairStyle: "short", hairColor: "gold" },
      {
        weapon: "star_blade",
        shield: "holy_shield",
        armor: "silver_armor",
        helmet: "gold_crown",
        cape: "red_cape",
        gloves: "dragon_gauntlets",
        boots: "dragon_boots"
      }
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
      if (State.townDirty) {
        State.townDirty = false;
        syncCurrentPlayer(false);
      }
      renderHubScreen();
      showScreen("screen-hub");
    });

    if ($("btn-open-shop")) {
      $("btn-open-shop").addEventListener("click", () => {
        Audio.playSfx("click");
        openShopModal("weapons");
      });
    }
    if ($("btn-shop-close")) {
      $("btn-shop-close").addEventListener("click", () => {
        Audio.playSfx("click");
        $("modal-shop").classList.remove("active");
      });
    }
    if ($("btn-shop-tab-weapons")) {
      $("btn-shop-tab-weapons").addEventListener("click", () => {
        Audio.playSfx("click");
        renderShop("weapons");
      });
    }
    if ($("btn-shop-tab-skills")) {
      $("btn-shop-tab-skills").addEventListener("click", () => {
        Audio.playSfx("click");
        renderShop("skills");
      });
    }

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
        State.player = Data.normalizePlayer(res.player);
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

  let _saveInFlight = false;
  let _saveQueued = false;
  let _saveQueuedQuiet = true;

  function syncCurrentPlayer(quiet) {
    if (!State.player || State.player.isSuperAccount || !State.currentSeatId) return Promise.resolve();
    if (_saveInFlight) {
      _saveQueued = true;
      if (!quiet) _saveQueuedQuiet = false;
      return Promise.resolve();
    }
    _saveInFlight = true;
    _saveQueued = false;
    _saveQueuedQuiet = true;

    return Storage.savePlayer(State.currentSeatId, State.currentPin, State.player)
      .then((res) => {
        if (Storage.isCloudMode()) {
          updateSyncBadge("cloud", res.latencyMs);
          if (!quiet) showToast(`☁️ 進度已存到雲端 (${res.latencyMs} ms)`);
        } else if (!quiet) {
          showToast("💾 進度已儲存！");
        }
      })
      .catch((err) => {
        showToast("⚠️ 存檔失敗：" + err.message);
      })
      .finally(() => {
        _saveInFlight = false;
        if (_saveQueued) {
          const nextQuiet = _saveQueuedQuiet;
          _saveQueued = false;
          _saveQueuedQuiet = true;
          syncCurrentPlayer(nextQuiet);
        }
      });
  }

  window.addEventListener("pagehide", () => {
    if (!State.player || State.player.isSuperAccount || !State.currentSeatId) return;
    if (State.townDirty || _saveQueued) {
      State.townDirty = false;
      _saveQueued = false;
      Storage.savePlayerKeepalive(State.currentSeatId, State.currentPin, State.player);
    }
  });

  // ============================================================
  // 畫面 2：勇者主城與五大關卡地圖
  // ============================================================
  function renderHubScreen() {
    const p = Data.normalizePlayer(State.player);
    if (!p) return;
    const stats = Data.calcHeroStats(p);
    const needExp = Data.expForNextLevel(p.level);

    Art.drawHero($("hub-hero-canvas"), p.appearance, p.equipment);
    $("hub-seat-badge").textContent = p.isSuperAccount ? "👑 SUPER" : `${p.seatId} 號`;
    $("hub-hero-name").textContent = p.name;
    $("hub-hero-lv").textContent = `Lv. ${p.level}`;
    if ($("hub-hero-gold")) $("hub-hero-gold").textContent = `🪙 ${p.gold || 0}`;
    $("hub-exp-label").innerHTML = zy("經[ㄐㄧㄥ]驗[ㄧㄢˋ]值[ㄓˊ]");
    $("hub-exp-num").textContent = p.isSuperAccount ? "MAX" : `${p.exp} / ${needExp}`;
    $("hub-exp-fill").style.width = p.isSuperAccount ? "100%" : `${Math.min(100, Math.round((p.exp / needExp) * 100))}%`;

    $("hub-stat-chips").innerHTML = `
      <span class="stat-chip">❤️ ${zy("血[ㄒㄧㄝˇ]量[ㄌㄧㄤˋ]")} ${stats.maxHp}</span>
      <span class="stat-chip">💧 ${zy("魔[ㄇㄛˊ]力[ㄌㄧˋ]")} ${stats.maxMp}</span>
      <span class="stat-chip">⚔️ ${zy("攻[ㄍㄨㄥ]擊[ㄐㄧˊ]")} ${stats.atk}</span>
      <span class="stat-chip">🛡️ ${zy("防[ㄈㄤˊ]禦[ㄩˋ]")} ${stats.def}</span>
      <span class="stat-chip">💪 ${zy("力[ㄌㄧˋ]量[ㄌㄧㄤˋ]")} ${stats.str}</span>
      <span class="stat-chip">🧠 ${zy("智[ㄓˋ]慧[ㄏㄨㄟˋ]")} ${stats.int}</span>
      <span class="stat-chip">🏆 ${zy("勝[ㄕㄥˋ]利[ㄌㄧˋ]")} ${p.wins || 0}</span>
    `;

    // 若有未分配升級點數，在技能樹按鈕上顯示醒目紅點徽章
    const pts = p.statPoints || 0;
    $("btn-open-skills").innerHTML = "⚡ " + zy("技[ㄐㄧˋ]能[ㄋㄥˊ]樹[ㄕㄨˋ]") +
      (pts > 0 ? ` <span class="point-badge-pill">+${pts}點</span>` : "");

    // 渲染互動式冒險世界地圖地標節點（精簡無浮動徽章，手機版面更整潔）
    const WORLD_MAP_COORDS = {
      english: { x: 21, y: 39 },
      chinese: { x: 21, y: 82 },
      math:    { x: 79, y: 40 },
      science: { x: 79, y: 82 },
      castle:  { x: 50, y: 77 }
    };
    const FALLBACK_COORDS = [
      { x: 21, y: 82 },
      { x: 21, y: 39 },
      { x: 79, y: 40 },
      { x: 79, y: 82 },
      { x: 50, y: 77 }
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
        <span class="map-node-label">
          <span class="map-node-title">${locked ? "🔒 " : ""}${zy(world.nameZy)}</span>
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

      let progressLabel = townAllCleared ? "✅" : `⭐ ${townDone}/${playableStages.length}`;
      if (!townAllCleared && playableStages.length === 1 && playableStages[0].requiredClears) {
        const st0 = playableStages[0];
        const cnt0 = Data.getTownClearCount(p, st0.id, st0.requiredClears);
        progressLabel = `⭐ ${cnt0}/${st0.requiredClears}`;
      }

      const townNode = document.createElement("button");
      townNode.type = "button";
      townNode.className = `map-node theme-${town.theme}` + (townAllCleared ? " cleared" : "");
      townNode.style.left = "50%";
      townNode.style.top = "32%";
      townNode.innerHTML = `
        <span class="map-node-label">
          <span class="map-node-title">${zy(town.nameZy)}</span>
          <span class="map-node-stars">${progressLabel}</span>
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

    $("stages-world-title").innerHTML = `${world.icon} ${zy(world.nameZy)}`;
    const list = $("stage-list");
    list.innerHTML = "";

    world.stages.forEach((st, idx) => {
      const isCleared = cleared.has(st.id);
      const rewardItems = [];
      if (st.dropItem) {
        const mainIt = Data.getItemById(st.dropItem);
        if (mainIt) rewardItems.push(mainIt);
      }
      if (Array.isArray(st.extraDrops)) {
        st.extraDrops.forEach((id) => {
          const ex = Data.getItemById(id);
          if (ex && !rewardItems.some((r) => r.id === ex.id)) rewardItems.push(ex);
        });
      }

      const card = document.createElement("div");
      card.className = "parchment-box stage-card";
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      card.title = st.nameZy.replace(/\[.*?\]/g, "");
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
        ${rewardItems.slice(0, 2).map((rw, rIdx) => `
          <div class="stage-reward-box">
            <canvas class="pixel-canvas reward-icon-canvas" data-reward-idx="${rIdx}"></canvas>
            <span>🎁 ${zy(`掉[ㄉㄧㄠˋ]落[ㄌㄨㄛˋ]：${rw.nameZy}`)}${rw.reqLevel > 1 ? ` (Lv.${rw.reqLevel})` : ""} ${(State.player.ownedItems || []).includes(rw.id) ? "✅" : `🎲${Math.round(Data.getDropRate(st, rw.id !== st.dropItem) * 100)}%`}</span>
          </div>
        `).join("")}
        ${rewardItems.length > 2 ? `<div style="font-size:0.84rem;font-weight:800;color:#8f3d23;">✨ 另外還會掉落 ${rewardItems.length - 2} 件傳說裝備！</div>` : ""}
      `;

      Art.drawMonster(card.querySelector(".stage-monster-canvas"), st.spriteUrl || st.monsterId, st.monsterId);
      rewardItems.slice(0, 2).forEach((rw, rIdx) => {
        const cvs = card.querySelector(`[data-reward-idx="${rIdx}"]`);
        if (cvs) Art.drawItemIcon(cvs, rw.iconUrl || rw.id, rw.id);
      });

      const enterStage = () => {
        Audio.playSfx("card");
        startBattle(world, st);
      };
      card.addEventListener("click", enterStage);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          enterStage();
        }
      });

      list.appendChild(card);
    });

    showScreen("screen-stages");
  }

  // ============================================================
  // 畫面 4：裝備 (7 部位 Paper Doll Equipment + 進階能力限制)
  // ============================================================
  const WARDROBE_SLOTS = [
    { key: "weapon", icon: "⚔️", labelZy: "武[ㄨˇ]器[ㄑㄧˋ]" },
    { key: "shield", icon: "🛡️", labelZy: "盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]" },
    { key: "armor",  icon: "👕", labelZy: "盔[ㄎㄨㄟ]甲[ㄐㄧㄚˇ]" },
    { key: "helmet", icon: "👒", labelZy: "頭[ㄊㄡˊ]飾[ㄕˋ]" },
    { key: "cape",   icon: "🧣", labelZy: "披[ㄆㄧ]風[ㄈㄥ]" },
    { key: "gloves", icon: "🧤", labelZy: "手[ㄕㄡˇ]套[ㄊㄠˋ]" },
    { key: "boots",  icon: "👢", labelZy: "鞋[ㄒㄧㄝˊ]子[˙ㄗ]" }
  ];

  function openWardrobeScreen() {
    renderWardrobe();
    showScreen("screen-wardrobe");
  }

  function formatEquipReqs(item) {
    const reqs = [];
    if ((item.reqLevel || 1) > 1) reqs.push(`Lv.${item.reqLevel}`);
    if (item.reqVit) reqs.push(`❤️血量${item.reqVit}`);
    if (item.reqMp) reqs.push(`💧魔力${item.reqMp}`);
    if (item.reqInt) reqs.push(`🧠智慧${item.reqInt}`);
    if (item.reqStr) reqs.push(`💪力量${item.reqStr}`);
    return reqs;
  }

  function renderWardrobe() {
    const p = Data.normalizePlayer(State.player);
    const stats = Data.calcHeroStats(p);
    Art.drawHero($("wardrobe-hero-canvas"), p.appearance, p.equipment);

    $("wardrobe-hero-stats").innerHTML = `
      <span class="stat-chip">⭐ Lv.${p.level}</span>
      <span class="stat-chip">❤️ ${stats.maxHp}</span>
      <span class="stat-chip">💧 ${stats.maxMp}</span>
      <span class="stat-chip">⚔️ ${stats.atk}</span>
      <span class="stat-chip">🛡️ ${stats.def}</span>
      <span class="stat-chip">💪 ${stats.str}</span>
      <span class="stat-chip">🧠 ${stats.int}</span>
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

    // 7 部位裝備分類分頁（含手套、鞋子）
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
      const reqCheck = Data.checkEquipRequirements(p, item);
      const meetsReq = reqCheck.ok;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "equip-card" + (isEquipped ? " equipped" : "") + (!meetsReq ? " level-locked" : "");

      const statParts = [];
      if (item.atk) statParts.push(`⚔️+${item.atk}`);
      if (item.def) statParts.push(`🛡️+${item.def}`);
      if (item.hp) statParts.push(`❤️+${item.hp}`);
      if (item.mp) statParts.push(`💧+${item.mp}`);
      if (item.str) statParts.push(`💪+${item.str}`);
      if (item.int) statParts.push(`🧠+${item.int}`);
      const statStr = statParts.length ? statParts.join(" ") : "基礎";

      let statusHtml = "";
      if (!meetsReq) {
        const missPills = reqCheck.missing
          .map((m) => `<span class="equip-req-pill locked">🔒 ${m.icon}${m.label}${m.need}</span>`)
          .join("");
        statusHtml = `<div class="equip-req-row">${missPills}</div>`;
      } else if (isEquipped) {
        statusHtml = `<div style="font-size:0.82rem;color:#2b8a3e;font-weight:800;">✅ 穿戴中</div>`;
      } else {
        const allReqs = formatEquipReqs(item);
        if (allReqs.length) {
          statusHtml = `<div class="equip-req-row">${allReqs.map((t) => `<span class="equip-req-pill">${t}</span>`).join("")}</div>`;
        }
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
        if (!meetsReq) {
          Audio.playSfx("pinErr");
          const msg = reqCheck.missing.map((m) => `${m.label}${m.need}(目前${m.cur})`).join("、");
          showToast(`能力不足！還需要 ${msg}，快去練功配點吧！`);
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
  // 畫面 4B：技能樹與四大能力配點 (血量 / 魔力 / 智慧 / 力量)
  // ============================================================
  const STAT_ALLOC_DEFS = [
    {
      key: "vit", icon: "❤️",
      labelZy: "血[ㄒㄧㄝˇ]量[ㄌㄧㄤˋ]",
      desc: "每 +1 點：最大 HP +1"
    },
    {
      key: "mp", icon: "💧",
      labelZy: "魔[ㄇㄛˊ]力[ㄌㄧˋ]",
      desc: "每 +1 點：最大 MP +1，戰鬥中可施放更多高破壞力技能"
    },
    {
      key: "int", icon: "🧠",
      labelZy: "智[ㄓˋ]慧[ㄏㄨㄟˋ]",
      desc: "每 +1 點：智慧 +1，解鎖更高階技能門檻，並提升技能威力"
    },
    {
      key: "str", icon: "💪",
      labelZy: "力[ㄌㄧˋ]量[ㄌㄧㄤˋ]",
      desc: "每 +1 點：戰鬥抽牌攻擊力 +1，揮劍更痛、解鎖高階裝備"
    }
  ];

  function openSkillsScreen() {
    renderSkills();
    showScreen("screen-skills");
  }

  function renderSkills() {
    const p = Data.normalizePlayer(State.player);
    if (!p) return;
    const stats = Data.calcHeroStats(p);
    const allSkills = Data.getSkills().slice().sort((a, b) => (a.reqInt || 1) - (b.reqInt || 1));
    const learnedSet = new Set(Data.getLearnedSkillIds(p));
    const activeSet = new Set(Data.getActiveSkillIds(p));

    $("skills-count-pill").textContent = `已習得 ${learnedSet.size} / ${allSkills.length}`;

    // 剩餘能力點數橫幅
    const pts = p.statPoints || 0;
    $("skills-points-title").innerHTML = p.isSuperAccount
      ? "👑 Super Account 全能力滿點・全技能解鎖"
      : (pts > 0
        ? `🌟 剩餘點數：<span style="color:#ff8787;">${pts} 點</span>`
        : "⭐ 每次升級可獲得 +1 點");
    $("skills-points-hint").textContent = pts > 0
      ? "把點數加到「血量、魔力、智慧、力量」，就能學會強力技能與穿戴進階神裝！"
      : "去打怪練功累積經驗值升級，就能獲得新的點數喔！";

    $("skills-summary-chips").innerHTML = `
      <span class="stat-chip">❤️ HP ${stats.maxHp}</span>
      <span class="stat-chip">💧 MP ${stats.maxMp}</span>
      <span class="stat-chip">⚔️ 攻擊 ${stats.atk}</span>
      <span class="stat-chip">🧠 總智慧 ${stats.int}</span>
    `;

    // 四大能力配點卡片
    const allocGrid = $("stat-alloc-grid");
    allocGrid.innerHTML = "";
    STAT_ALLOC_DEFS.forEach((def) => {
      const baseVal = p.stats[def.key] || 1;
      const bonusNote =
        def.key === "int" && stats.int > baseVal ? ` (含裝備 ${stats.int})` :
        (def.key === "str" && stats.str > baseVal ? ` (含裝備 ${stats.str})` : "");

      const card = document.createElement("div");
      card.className = "parchment-box stat-alloc-card";
      card.innerHTML = `
        <div class="stat-alloc-head">${def.icon} ${stripZy(def.labelZy)}</div>
        <div class="stat-alloc-val">${baseVal}${bonusNote ? `<span style="font-size:0.78rem;color:#2b8a3e;">${bonusNote}</span>` : ""}</div>
        <div class="stat-alloc-desc">${def.desc}</div>
        <div style="display:flex;gap:6px;">
          <button class="px-btn ${baseVal > 1 && !p.isSuperAccount ? "red" : "ghost"} sm" style="flex:1;font-size:1.3rem;" type="button" data-act="minus" ${baseVal > 1 && !p.isSuperAccount ? "" : "disabled"}>－</button>
          <button class="px-btn ${pts > 0 && !p.isSuperAccount ? "green" : "ghost"} sm" style="flex:1;font-size:1.3rem;" type="button" data-act="plus" ${pts > 0 && !p.isSuperAccount ? "" : "disabled"}>＋</button>
        </div>
      `;

      card.querySelector('[data-act="plus"]').addEventListener("click", () => {
        if (p.isSuperAccount || (p.statPoints || 0) <= 0) return;
        Audio.playSfx("levelup");
        p.statPoints -= 1;
        p.stats[def.key] = (p.stats[def.key] || 1) + 1;
        renderSkills();
        syncCurrentPlayer(true);
      });
      card.querySelector('[data-act="minus"]').addEventListener("click", () => {
        if (p.isSuperAccount || (p.stats[def.key] || 1) <= 1) return;
        Audio.playSfx("click");
        p.stats[def.key] -= 1;
        p.statPoints = (p.statPoints || 0) + 1;
        renderSkills();
        syncCurrentPlayer(true);
      });

      allocGrid.appendChild(card);
    });

    // 技能卡片：只顯示已取得的技能；能力值不足時灰色顯示
    const grid = $("skills-grid");
    grid.innerHTML = "";

    const ownedSkills = allSkills.filter((sk) => learnedSet.has(sk.id));
    if (!ownedSkills.length) {
      grid.innerHTML = `<div class="parchment-box" style="text-align:center;font-weight:800;">還沒有技能，快去打怪取得吧！</div>`;
    }

    ownedSkills.forEach((sk) => {
      const isLearned = true;
      const statOk = Data.canLearnSkill(p, sk);
      const isActive = statOk && activeSet.has(sk.id);
      const canLearn = false;
      const reqInt = Number(sk.reqInt) || 1;
      const mpCost = Number(sk.mpCost) || 0;
      const val = calcCardEffectValues(sk, stats);

      let powerText = "";
      if (sk.type === "attack") powerText = `💥 傷害 ${val.damage}`;
      else if (sk.type === "shield") powerText = `🛡️ 護盾 +${val.shield}・撞擊 ${val.damage}`;
      else if (sk.type === "heal") powerText = `💚 回血 +${val.heal}`;

      let statusHtml = "";
      if (!statOk) {
        const diff = Math.max(1, reqInt - stats.int);
        statusHtml = `🔒 智慧不足：需要 ${reqInt}（還差 ${diff}）`;
      } else {
        statusHtml = isActive ? "✅ 戰鬥啟用中" : "💤 已停用（點擊開啟）";
      }

      const card = document.createElement("button");
      card.type = "button";
      card.className = `skill-card card-${sk.color}` +
        (isActive ? " active" : "") +
        (!statOk ? " locked" : "");
      card.innerHTML = `
        <div class="card-art-frame">
          <canvas class="pixel-canvas card-art-canvas"></canvas>
        </div>
        <div class="card-title">${zy(sk.nameZy)}</div>
        <div class="skill-meta-row">
          <span class="int-pill">🧠 智慧 ${reqInt}</span>
          <span class="mp-pill">💧 消耗 ${mpCost} MP</span>
        </div>
        <div class="card-power-pill">${powerText}</div>
        <div class="card-desc">${zy(sk.descZy || "")}</div>
        <div class="skill-status-pill">${statusHtml}</div>
      `;

      Art.drawCardArt(card.querySelector("canvas"), sk.artUrl || sk.art, sk.art);

      card.addEventListener("click", () => {
        if (!statOk) {
          Audio.playSfx("pinErr");
          showToast(`智慧需要達到 ${reqInt} 才能使用（目前智慧 ${stats.int}），快去配點吧！`);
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
  // 畫面 5：日式 RPG 卡牌回合制戰鬥引擎 (基礎手牌吃力量 + 絕招消耗 MP 高破壞力)
  // ============================================================
  function startBattle(world, stage) {
    const p = Data.normalizePlayer(State.player);
    const stats = Data.calcHeroStats(p);
    State.battle = {
      world,
      stage,
      heroHp: stats.maxHp,
      heroMaxHp: stats.maxHp,
      heroMp: stats.maxMp,
      heroMaxMp: stats.maxMp,
      heroAtk: stats.atk,
      heroDef: stats.def,
      heroInt: stats.int,
      heroStr: stats.str,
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
    $("battle-hero-name").textContent = p.name;
    $("battle-enemy-name").innerHTML = zy(stage.nameZy);

    Art.drawHero($("battle-hero-canvas"), p.appearance, p.equipment);
    Art.drawMonster($("battle-enemy-canvas"), stage.spriteUrl || stage.monsterId, stage.monsterId);

    Audio.playBgm(stage.isBoss ? "boss" : "battle");

    dealNewHand();
    renderBattleSkills();
    updateBattleHud();
    $("battle-log-box").innerHTML = "";
    showScreen("screen-battle");
  }

  function dealNewHand() {
    const b = State.battle;
    drawHand();
    // 決定敵人下一回合預告傷害
    const variance = Math.floor(Math.random() * 3) - 1; // -1 ~ +1
    b.nextEnemyAtk = Math.max(2, b.enemyAtk + variance);
    renderBattleHand();
  }

  // 重新抽 3 張手牌（每使用一張卡片就整手重抽）
  function drawHand() {
    const b = State.battle;
    const deck = Data.getHeroDeck(State.player);
    // 基礎攻擊與技能混合，隨機抽 3 張；至少保留一張 0 魔力基礎攻擊，避免魔力不足卡關
    const picked = ["hero_slash"];
    while (picked.length < 3) {
      picked.push(deck[Math.floor(Math.random() * deck.length)]);
    }
    // 隨機洗牌順序
    picked.sort(() => Math.random() - 0.5);
    b.hand = picked;
  }

  function updateBattleHud() {
    const b = State.battle;
    if (!b) return;

    $("battle-hero-hp-text").textContent = `${b.heroHp} / ${b.heroMaxHp}`;
    const hPct = Math.max(0, Math.round((b.heroHp / b.heroMaxHp) * 100));
    const hBar = $("battle-hero-hp-bar");
    hBar.style.width = `${hPct}%`;
    hBar.classList.toggle("low", hPct <= 30);

    $("battle-hero-mp-text").textContent = `${b.heroMp} / ${b.heroMaxMp}`;
    const mPct = b.heroMaxMp > 0 ? Math.max(0, Math.round((b.heroMp / b.heroMaxMp) * 100)) : 0;
    $("battle-hero-mp-bar").style.width = `${mPct}%`;

    const shieldEl = $("battle-hero-shield");
    if (b.heroShield > 0) {
      shieldEl.style.display = "inline-block";
      shieldEl.textContent = `🛡️ ${b.heroShield}`;
    } else {
      shieldEl.style.display = "none";
    }

    // $("hero-status-bubble").innerHTML = zy(`第[ㄉㄧˋ] ${b.turn} 回[ㄏㄨㄟˊ]合[ㄏㄜˊ]`);
    // $("enemy-intent-bubble").innerHTML = `⚔️ ${zy("準[ㄓㄨㄣˇ]備[ㄅㄟˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]")} ${b.nextEnemyAtk}`;

    $("battle-enemy-hp-text").textContent = `${b.enemyHp} / ${b.enemyMaxHp}`;
    const ePct = Math.max(0, Math.round((b.enemyHp / b.enemyMaxHp) * 100));
    $("battle-enemy-hp-bar").style.width = `${ePct}%`;
  }

  function setBattleLog(zyText) {
    // 不顯示戰鬥訊息框
    $("battle-log-box").innerHTML = "";
  }

  function calcCardEffectValues(card, customStats) {
    const b = State.battle;
    const atk = customStats ? customStats.atk : (b ? b.heroAtk : 5);
    const def = customStats ? customStats.def : (b ? b.heroDef : 2);
    const maxHp = customStats ? customStats.maxHp : (b ? b.heroMaxHp : 28);
    const intVal = customStats ? (customStats.int || 1) : (b ? (b.heroInt || 1) : 1);
    const intBonus = Math.round(intVal * (card.intScale || 0));

    if (card.type === "attack") {
      return { damage: Math.round((card.basePower || 0) + atk * (card.atkScale || 1) + intBonus) };
    }
    if (card.type === "shield") {
      return {
        shield: Math.round((card.baseShield || 0) + def * (card.defScale || 1) + intBonus),
        damage: Math.round((card.chipDamage || 0) + Math.floor(intBonus * 0.6))
      };
    }
    if (card.type === "heal") {
      return { heal: Math.round((card.baseHeal || 0) + maxHp * (card.hpScale || 0.2) + intBonus) };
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

      const mpCost = Number(card.mpCost) || 0;
      const enoughMp = b.heroMp >= mpCost;
      if (mpCost > 0) powerText += ` 💧${mpCost}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `battle-card card-${card.color}`;
      btn.disabled = b.busy || !enoughMp;
      btn.innerHTML = `
        <div class="card-art-frame">
          <canvas class="pixel-canvas card-art-canvas"></canvas>
        </div>
        <div class="card-title">${zy(card.nameZy)}</div>
        <div class="card-power-pill">${powerText}</div>
      `;
      Art.drawCardArt(btn.querySelector("canvas"), card.artUrl || card.art, card.art);

      btn.addEventListener("click", () => {
        if (b.busy || b.heroMp < mpCost) return;
        Audio.playSfx("card");
        openQuizForCard(card, idx);
      });
      handEl.appendChild(btn);
    });
  }

  function renderBattleSkills() {
    // 技能已併入隨機手牌，不再另外顯示技能列
    const secEl = $("battle-skills-section");
    if (secEl) secEl.style.display = "none";
    return;
    // eslint-disable-next-line no-unreachable
    const b = State.battle;
    const sec = $("battle-skills-section");
    const row = $("battle-skill-row");
    if (!b || !sec || !row) return;

    const activeIds = Data.getActiveSkillIds(State.player);
    const activeSkills = activeIds.map((id) => Data.getCardById(id)).filter(Boolean);

    if (!activeSkills.length) {
      sec.style.display = "none";
      row.innerHTML = "";
      return;
    }

    sec.style.display = "";
    row.innerHTML = "";

    activeSkills.forEach((sk) => {
      const val = calcCardEffectValues(sk);
      const mpCost = Number(sk.mpCost) || 0;
      const enoughMp = b.heroMp >= mpCost;

      let powerText = "";
      if (sk.type === "attack") powerText = `💥 ${val.damage}`;
      else if (sk.type === "shield") powerText = `🛡️+${val.shield} 💥${val.damage}`;
      else if (sk.type === "heal") powerText = `💚+${val.heal}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "battle-skill-btn";
      btn.disabled = b.busy || !enoughMp;
      btn.innerHTML = `
        <canvas class="pixel-canvas battle-skill-icon"></canvas>
        <div class="battle-skill-info">
          <div class="battle-skill-name">${zy(sk.nameZy)}</div>
          <div class="battle-skill-meta">
            <span class="mp-pill">💧 -${mpCost} MP</span>
            <span>${powerText}</span>
            ${!enoughMp ? `<span style="color:#ffa8a8;">(魔力不足)</span>` : ""}
          </div>
        </div>
      `;

      Art.drawCardArt(btn.querySelector("canvas"), sk.artUrl || sk.art, sk.art);

      btn.addEventListener("click", () => {
        if (b.busy || b.heroMp < mpCost) return;
        Audio.playSfx("card");
        openQuizForCard(sk);
      });

      row.appendChild(btn);
    });
  }

  function getTargetDifficultyForBattle(b) {
    if (!b || !b.stage) return 1;
    const stages = (b.world && b.world.stages) || [];
    const idx = stages.findIndex((s) => s.id === b.stage.id);
    if (b.stage.isBoss || b.stage.hp >= 43 || idx >= 7) return 3;
    if (b.stage.hp >= 29 || idx >= 3) return 2;
    return 1;
  }

  function pickQuestionForSubject(subject) {
    const b = State.battle;
    let pool = State.questions;
    if (subject !== "mixed") {
      const subPool = State.questions.filter((q) => q.subject === subject);
      if (subPool.length) pool = subPool;
    }

    if (b.stage && b.stage.questionType) {
      const typePool = pool.filter((q) => q.type === b.stage.questionType);
      if (typePool.length) pool = typePool;
    } else {
      const normalPool = pool.filter((q) => !q.type || q.type === "choice");
      if (normalPool.length) pool = normalPool;
    }

    // 依怪物強度篩選題目難度（若題庫有設定 difficulty）
    const targetDiff = getTargetDifficultyForBattle(b);
    const diffPool = pool.filter((q) => (q.difficulty || 1) === targetDiff);
    const activePool = diffPool.length >= 3 ? diffPool : pool;

    // 優先挑選本場與近期都未出現過的題目，降低重複率
    let fresh = activePool.filter((q) => !b.usedQuestionIds.has(q.id) && !State.recentQuestionIds.has(q.id));
    if (!fresh.length) {
      // 若該難度池已全部出過，清除該池的近期紀錄再重抽
      activePool.forEach((q) => State.recentQuestionIds.delete(q.id));
      fresh = activePool.filter((q) => !b.usedQuestionIds.has(q.id));
    }
    if (!fresh.length) {
      b.usedQuestionIds.clear();
      fresh = activePool;
    }
    const q = fresh[Math.floor(Math.random() * fresh.length)];
    b.usedQuestionIds.add(q.id);
    State.recentQuestionIds.add(q.id);
    return q;
  }

  function renderOrderSortQuiz(q, optWrap, card) {
    const items = (q.expressions || []).map((ex, i) => ({ ...ex, id: i }));
    // 洗牌算式順序
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }

    const poolIds = items.map((it) => it.id);
    const slotIds = [null, null, null];
    let locked = false;
    let dragPayload = null; // { itemId, fromSlot: number|null }

    const isDesc = q.order !== "asc";
    const orderLabel = isDesc
      ? zy("由[ㄧㄡˊ]大[ㄉㄚˋ]到[ㄉㄠˋ]小[ㄒㄧㄠˇ]（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）")
      : zy("由[ㄧㄡˊ]小[ㄒㄧㄠˇ]到[ㄉㄚˋ]大[ㄉㄚˋ]（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）");

    const container = document.createElement("div");
    container.className = "order-quiz-wrap";

    const hint = document.createElement("div");
    hint.className = "order-quiz-hint";
    hint.innerHTML = `${isDesc ? "🔽" : "🔼"} ${orderLabel} ｜ ${zy("拖[ㄊㄨㄛ]曳[ㄧˋ]或[ㄏㄨㄛˋ]點[ㄉㄧㄢˇ]擊[ㄐㄧˊ]放[ㄈㄤˋ]入[ㄖㄨˋ]答[ㄉㄚˊ]案[ㄢˋ]區[ㄑㄩ]")}`;
    container.appendChild(hint);

    const board = document.createElement("div");
    board.className = "order-quiz-board";

    const poolCol = document.createElement("div");
    poolCol.className = "order-pool-col";
    poolCol.innerHTML = `<div class="order-col-title">${zy("算[ㄙㄨㄢˋ]式[ㄕˋ]區[ㄑㄩ]")}</div>`;
    const poolZone = document.createElement("div");
    poolZone.className = "order-pool-zone";
    poolCol.appendChild(poolZone);

    const ansCol = document.createElement("div");
    ansCol.className = "order-ans-col";
    ansCol.innerHTML = `<div class="order-col-title">${zy("答[ㄉㄚˊ]案[ㄢˋ]區[ㄑㄩ]")}</div>`;
    const slotsWrap = document.createElement("div");
    slotsWrap.className = "order-slots-wrap";
    ansCol.appendChild(slotsWrap);

    board.appendChild(poolCol);
    board.appendChild(ansCol);
    container.appendChild(board);

    const submitBtn = document.createElement("button");
    submitBtn.type = "button";
    submitBtn.className = "px-btn green order-submit-btn";
    submitBtn.innerHTML = `✔ ${zy("確[ㄑㄩㄝˋ]定[ㄉㄧㄥˋ]送[ㄙㄨㄥˋ]出[ㄔㄨ]")}`;
    submitBtn.disabled = true;
    container.appendChild(submitBtn);

    optWrap.appendChild(container);

    function makeCardEl(item, fromSlot) {
      const el = document.createElement("div");
      el.className = "order-expr-card";
      el.draggable = !locked;
      el.textContent = item.text;

      el.addEventListener("dragstart", (e) => {
        if (locked) {
          e.preventDefault();
          return;
        }
        dragPayload = { itemId: item.id, fromSlot };
        el.classList.add("dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(item.id));
        }
      });

      el.addEventListener("dragend", () => {
        el.classList.remove("dragging");
        dragPayload = null;
      });

      el.addEventListener("click", () => {
        if (locked) return;
        if (fromSlot === null) {
          const emptyIdx = slotIds.indexOf(null);
          if (emptyIdx !== -1) {
            const pIdx = poolIds.indexOf(item.id);
            if (pIdx !== -1) poolIds.splice(pIdx, 1);
            slotIds[emptyIdx] = item.id;
            render();
          }
        } else {
          slotIds[fromSlot] = null;
          poolIds.push(item.id);
          render();
        }
      });

      return el;
    }

    poolZone.addEventListener("dragover", (e) => {
      if (locked) return;
      e.preventDefault();
      poolZone.classList.add("drag-over");
    });
    poolZone.addEventListener("dragleave", () => {
      poolZone.classList.remove("drag-over");
    });
    poolZone.addEventListener("drop", (e) => {
      e.preventDefault();
      poolZone.classList.remove("drag-over");
      if (locked || !dragPayload) return;
      const { itemId, fromSlot } = dragPayload;
      if (fromSlot !== null) {
        slotIds[fromSlot] = null;
        if (!poolIds.includes(itemId)) poolIds.push(itemId);
        render();
      }
    });

    function render() {
      poolZone.innerHTML = "";
      poolIds.forEach((id) => {
        const item = items.find((it) => it.id === id);
        if (item) poolZone.appendChild(makeCardEl(item, null));
      });

      slotsWrap.innerHTML = "";
      const slotLabels = ["1 (上)", "2 (中)", "3 (下)"];
      slotIds.forEach((id, sIdx) => {
        const slot = document.createElement("div");
        slot.className = "order-slot";
        slot.dataset.slotIndex = String(sIdx);

        const badge = document.createElement("span");
        badge.className = "order-slot-badge";
        badge.textContent = slotLabels[sIdx];
        slot.appendChild(badge);

        const body = document.createElement("div");
        body.className = "order-slot-body";
        if (id !== null) {
          const item = items.find((it) => it.id === id);
          if (item) body.appendChild(makeCardEl(item, sIdx));
        } else {
          const ph = document.createElement("span");
          ph.className = "order-slot-placeholder";
          ph.textContent = "拖曳至此";
          body.appendChild(ph);
        }
        slot.appendChild(body);

        slot.addEventListener("dragover", (e) => {
          if (locked) return;
          e.preventDefault();
          slot.classList.add("drag-over");
        });
        slot.addEventListener("dragleave", () => {
          slot.classList.remove("drag-over");
        });
        slot.addEventListener("drop", (e) => {
          e.preventDefault();
          slot.classList.remove("drag-over");
          if (locked || !dragPayload) return;
          const { itemId, fromSlot } = dragPayload;
          if (fromSlot === sIdx) return;

          const existingId = slotIds[sIdx];
          if (fromSlot === null) {
            const pIdx = poolIds.indexOf(itemId);
            if (pIdx !== -1) poolIds.splice(pIdx, 1);
            if (existingId !== null) poolIds.push(existingId);
            slotIds[sIdx] = itemId;
          } else {
            slotIds[fromSlot] = existingId;
            slotIds[sIdx] = itemId;
          }
          render();
        });

        slotsWrap.appendChild(slot);
      });

      submitBtn.disabled = locked || slotIds.some((id) => id === null);
    }

    submitBtn.addEventListener("click", () => {
      if (locked || slotIds.some((id) => id === null)) return;
      locked = true;
      submitBtn.disabled = true;

      const chosen = slotIds.map((id) => items.find((it) => it.id === id));
      const vals = chosen.map((it) => it.value);
      const isCorrect = isDesc
        ? vals[0] > vals[1] && vals[1] > vals[2]
        : vals[0] < vals[1] && vals[1] < vals[2];

      const sorted = [...items].sort((a, b) => (isDesc ? b.value - a.value : a.value - b.value));
      const slotEls = slotsWrap.querySelectorAll(".order-slot");
      slotEls.forEach((slotEl, idx) => {
        if (chosen[idx].value === sorted[idx].value) {
          slotEl.classList.add("correct");
        } else {
          slotEl.classList.add("wrong");
        }
      });

      if (isCorrect) {
        Audio.playSfx("correct");
        $("quiz-feedback").innerHTML = `<span style="color:#8ce99a;">⭕ ${zy("答[ㄉㄚˊ]對[ㄉㄨㄟˋ]了[˙ㄌㄜ]！全[ㄑㄩㄢˊ]力[ㄌㄧˋ]出[ㄔㄨ]招[ㄓㄠ]！")}</span>`;
      } else {
        Audio.playSfx("wrong");
        const ansText = sorted.map((it) => `${it.text}(${it.value})`).join(" → ");
        $("quiz-feedback").innerHTML = `<span style="color:#ffd8a8;">💡 ${zy("正[ㄓㄥˋ]確[ㄑㄩㄝˋ]順[ㄕㄨㄣˋ]序[ㄒㄩˋ]")}：${ansText}</span>`;
      }

      setTimeout(() => {
        closeModal("modal-quiz");
        resolvePlayerCard(card, isCorrect);
      }, isCorrect ? 800 : 1550);
    });

    render();
  }

  function openQuizForCard(card) {
    const b = State.battle;
    b.busy = true;
    renderBattleHand();
    renderBattleSkills();

    const q = pickQuestionForSubject(b.world.subject);
    const subjInfo = Data.SUBJECT_LABELS[q.subject] || Data.SUBJECT_LABELS.chinese;

    const mpBadge = card.mpCost > 0 ? ` (💧 -${card.mpCost} MP)` : "";
    $("quiz-subject-pill").innerHTML = `${subjInfo.icon} ${zy(subjInfo.nameZy)} ｜ ${zy(card.nameZy)}${mpBadge}`;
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
    if (q.type === "order_sort") {
      renderOrderSortQuiz(q, optWrap, card);
    } else {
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
            $("quiz-feedback").innerHTML = `<span style="color:#ffd8a8;">💡 ${zy("正[ㄓㄥˋ]確[ㄑㄩㄝˋ]答[ㄉㄚˊ]案[ㄢˋ]是[ㄕˋ]綠[ㄌㄩˋ]色[ㄙㄜˋ]！答[ㄉㄚˊ]錯[ㄘㄨㄛˋ]無[ㄨˊ]法[ㄈㄚˇ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]！")}</span>`;
          }

          setTimeout(() => {
            closeModal("modal-quiz");
            resolvePlayerCard(card, isCorrect);
          }, isCorrect ? 800 : 1550);
        });
        optWrap.appendChild(btn);
      });
    }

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
    // 使用卡片後立刻整手重抽
    drawHand();
    renderBattleHand();
    if (!isCorrect) {
      spawnFloatText("hero-sprite-slot", "❌ 沒命中");
      setTimeout(() => afterPlayerAction(), 450);
      return;
    }

    const mult = 1;
    const val = calcCardEffectValues(card);

    // 施放技能時扣除魔力 MP
    const mpCost = Number(card.mpCost) || 0;
    if (mpCost > 0) {
      b.heroMp = Math.max(0, b.heroMp - mpCost);
      updateBattleHud();
    }
    const mpNote = mpCost > 0 ? `（消[ㄒㄧㄠ]耗[ㄏㄠˋ] ${mpCost} MP）` : "";

    Audio.playSfx(card.sfx || "slash");

    if (card.type === "attack") {
      const dmg = Math.max(2, Math.round(val.damage * mult));
      triggerAnim("battle-hero-canvas", "anim-attack-right");
      setTimeout(() => {
        triggerAnim("battle-enemy-canvas", "anim-hurt");
        b.enemyHp = Math.max(0, b.enemyHp - dmg);
        const dmgLabel = card.isSkill ? `💥 -${dmg}!` : `-${dmg}`;
        spawnFloatText("enemy-sprite-slot", dmgLabel, (isCorrect || card.isSkill) ? "crit" : "");
        setBattleLog(`勇[ㄩㄥˇ]者[ㄓㄜˇ]使[ㄕˇ]出[ㄔㄨ]「${card.nameZy}」${mpNote}，造[ㄗㄠˋ]成[ㄔㄥˊ] ${dmg} 點[ㄉㄧㄢˇ]傷[ㄕㄤ]害[ㄏㄞˋ]！`);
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
        setBattleLog(`勇[ㄩㄥˇ]者[ㄓㄜˇ]使[ㄕˇ]出[ㄔㄨ]「${card.nameZy}」${mpNote}獲[ㄏㄨㄛˋ]得[ㄉㄜˊ] ${gainShield} 點[ㄉㄧㄢˇ]防[ㄈㄤˊ]護[ㄏㄨˋ]，並[ㄅㄧㄥˋ]撞[ㄓㄨㄤˋ]了[˙ㄌㄜ]怪[ㄍㄨㄞˋ]物[ㄨˋ] ${chip} 點[ㄉㄧㄢˇ]！`);
        updateBattleHud();
        afterPlayerAction();
      }, 220);
    } else if (card.type === "heal") {
      const healAmt = Math.max(5, Math.round(val.heal * mult));
      b.heroHp = Math.min(b.heroMaxHp, b.heroHp + healAmt);
      spawnFloatText("hero-sprite-slot", `+${healAmt} HP`, "heal");
      setBattleLog(`勇[ㄩㄥˇ]者[ㄓㄜˇ]使[ㄕˇ]出[ㄔㄨ]「${card.nameZy}」${mpNote}，回[ㄏㄨㄟˊ]復[ㄈㄨˋ]了[˙ㄌㄜ] ${healAmt} 點[ㄉㄧㄢˇ]體[ㄊㄧˇ]力[ㄌㄧˋ]！`);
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
        // 每回合自動回復 3 點魔力，鼓勵策略搭配抽牌與絕招
        b.heroMp = Math.min(b.heroMaxMp, b.heroMp + 3);
        b.busy = false;
        // 手牌已在出牌時重抽，這裡只更新敵人下一回合預告傷害
        const variance = Math.floor(Math.random() * 3) - 1;
        b.nextEnemyAtk = Math.max(2, b.enemyAtk + variance);
        renderBattleHand();
        renderBattleSkills();
        updateBattleHud();
      }, 650);
    }, 240);
  }

  async function handleVictory() {
    const b = State.battle;
    const p = Data.normalizePlayer(State.player);
    Audio.playSfx("victory");

    p.wins = (p.wins || 0) + 1;
    if (!p.clearedStages.includes(b.stage.id)) {
      p.clearedStages.push(b.stage.id);
    }

    // 計算經驗值與升級（每次升級獲得 +1 能力點數！）
    const oldLv = p.level;
    const goldReward = Data.getStageGoldReward(b.stage);
    if (!p.isSuperAccount) {
      p.gold = (p.gold || 0) + goldReward;
      p.exp += b.stage.exp;
      while (p.exp >= Data.expForNextLevel(p.level)) {
        p.exp -= Data.expForNextLevel(p.level);
        p.level += 1;
      }
    }
    const levelsGained = Math.max(0, p.level - oldLv);
    const leveledUp = levelsGained > 0;
    if (leveledUp) {
      p.statPoints = (p.statPoints || 0) + levelsGained;
      setTimeout(() => Audio.playSfx("levelup"), 700);
    }

    // 處理裝備掉落（機率性掉落，鼓勵重複挑戰）
    const droppedIds = [];
    const rollDrop = (id, isExtra) => {
      if (Math.random() < Data.getDropRate(b.stage, isExtra)) droppedIds.push(id);
    };
    if (b.stage.dropItem) rollDrop(b.stage.dropItem, false);
    if (Array.isArray(b.stage.extraDrops)) {
      b.stage.extraDrops.forEach((id) => rollDrop(id, true));
    }

    const newItems = [];
    droppedIds.forEach((id) => {
      if (!p.ownedItems.includes(id)) {
        p.ownedItems.push(id);
        const itemObj = Data.getItemById(id);
        if (itemObj) newItems.push(itemObj);
      }
    });

    // 雲端／本機存檔
    await syncCurrentPlayer(false);

    // 顯示勝利結算彈窗
    $("result-title").innerHTML = b.stage.isFinalBoss
      ? "👑 " + zy("恭[ㄍㄨㄥ]喜[ㄒㄧˇ]打[ㄉㄚˇ]敗[ㄅㄞˋ]最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]！")
      : "🎉 " + zy("戰[ㄓㄢˋ]鬥[ㄉㄡˋ]勝[ㄕㄥˋ]利[ㄌㄧˋ]！");

    let bodyHtml = `
      <div class="parchment-box" style="padding:14px;margin-bottom:12px;">
        <div style="font-size:1.15rem;font-weight:900;margin-bottom:6px;">
          ✨ ${zy("經[ㄐㄧㄥ]驗[ㄧㄢˋ]值[ㄓˊ]")} +${b.stage.exp}　🪙 ${zy("金[ㄐㄧㄣ]幣[ㄅㄧˋ]")} +${goldReward}
        </div>
        ${leveledUp ? `
          <div style="font-size:1.25rem;font-weight:900;color:#d9480f;margin-bottom:4px;">
            🆙 ${zy("升[ㄕㄥ]級[ㄐㄧˊ]了[˙ㄌㄜ]！變[ㄅㄧㄢˋ]成[ㄔㄥˊ]")} Lv.${p.level}！
          </div>
          <div style="font-size:1.08rem;font-weight:900;color:#6741d9;margin-bottom:6px;">
            🌟 ${zy(`獲[ㄏㄨㄛˋ]得[ㄉㄜˊ] +${levelsGained} 能[ㄋㄥˊ]力[ㄌㄧˋ]點[ㄉㄧㄢˇ]數[ㄕㄨˋ]！`)}
          </div>
        ` : ""}
        ${b.stage.isFinalBoss ? `<div style="font-size:1.15rem;font-weight:900;color:#2b8a3e;">🏆 ${zy("你[ㄋㄧˇ]是[ㄕˋ]全[ㄑㄩㄢˊ]班[ㄅㄢ]最[ㄗㄨㄟˋ]棒[ㄅㄤˋ]的[˙ㄉㄜ]智[ㄓˋ]慧[ㄏㄨㄟˋ]勇[ㄩㄥˇ]者[ㄓㄜˇ]！")}</div>` : ""}
      </div>
    `;

    if (newItems.length) {
      bodyHtml += `<div style="font-weight:900;color:var(--gold);margin-bottom:8px;">🎁 ${zy("獲[ㄏㄨㄛˋ]得[ㄉㄜˊ]新[ㄒㄧㄣ]裝[ㄓㄨㄤ]備[ㄅㄟˋ]！")}</div>`;
      bodyHtml += `<div id="result-drops-wrap" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;"></div>`;
    } else if (b.stage.dropItem || (b.stage.extraDrops || []).length) {
      bodyHtml += `<div style="font-weight:900;color:#8f3d23;margin-bottom:8px;">🎲 ${zy("這[ㄓㄜˋ]次[ㄘˋ]沒[ㄇㄟˊ]有[ㄧㄡˇ]掉[ㄉㄧㄠˋ]寶[ㄅㄠˇ]，再[ㄗㄞˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]一[ㄧ]次[ㄘˋ]試[ㄕˋ]試[ㄕˋ]看[ㄎㄢˋ]！")}</div>`;
    }

    $("result-body").innerHTML = bodyHtml;

    if (newItems.length) {
      const wrap = $("result-drops-wrap");
      newItems.forEach((item) => {
        const reqCheck = Data.checkEquipRequirements(p, item);
        const canEquipNow = reqCheck.ok;
        const box = document.createElement("div");
        box.className = "parchment-box";
        box.style.padding = "10px 14px";
        box.style.display = "flex";
        box.style.flexDirection = "column";
        box.style.alignItems = "center";
        box.style.gap = "4px";
        const missText = !canEquipNow
          ? reqCheck.missing.map((m) => `${m.icon}${m.label}${m.need}`).join(" ")
          : "";
        box.innerHTML = `
          <canvas class="pixel-canvas" style="width:52px;height:52px;"></canvas>
          <div style="font-weight:900;">${zy(item.nameZy)}</div>
          ${!canEquipNow ? `<div style="font-size:0.82rem;font-weight:800;color:#b01e1e;">🔒 需 ${missText}</div>` : ""}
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

    if ((p.statPoints || 0) > 0) {
      const skillBtn = document.createElement("button");
      skillBtn.type = "button";
      skillBtn.className = "px-btn orange";
      skillBtn.innerHTML = `📊 ${zy("技[ㄐㄧˋ]能[ㄋㄥˊ]樹[ㄕㄨˋ]")} (+${p.statPoints})`;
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
          ${zy("休[ㄒㄧㄡ]息[ㄒㄧˊ]一[ㄧ]下[ㄒㄧㄚˋ]，再[ㄗㄞˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]一[ㄧ]次[ㄘˋ]吧[˙ㄅㄚ]！")}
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
    const p = State.player;
    const cleared = new Set((p && p.clearedStages) || []);
    const learnedSkills = new Set(Data.getLearnedSkillIds(p));

    $("town-title").textContent = `${town.icon} ${town.namePlain || stripZy(town.nameZy)}`;
    $("town-banner-name").textContent = `${town.icon} ${town.namePlain || stripZy(town.nameZy)}`;
    $("town-banner-sub").textContent = town.subtitle || stripZy(town.subtitleZy || "");
    if ($("town-hero-gold")) $("town-hero-gold").textContent = `🪙 ${(p && p.gold) || 0}`;

    const list = $("town-stage-list");
    list.innerHTML = "";

    town.stages.forEach((st) => {
      const isAvailable = st.available !== false;
      const reqClears = Math.max(1, Number(st.requiredClears) || 5);
      const clearCount = isAvailable ? Data.getTownClearCount(p, st.id, reqClears) : 0;
      const isRewardClaimed = cleared.has(st.id) || clearCount >= reqClears;
      const rewardSkill = Data.getSkillByStageId(st.id);
      const skillLearned = rewardSkill && learnedSkills.has(rewardSkill.id);
      const stageName = st.namePlain || stripZy(st.nameZy);
      const stageDesc = st.desc || stripZy(st.descZy || "");
      const skillName = rewardSkill ? stripZy(rewardSkill.nameZy) : "";

      const card = document.createElement("div");
      card.className = "parchment-box town-stage-card" + (!isAvailable ? " coming-soon" : "");
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;">
          ${isAvailable
            ? `<span class="seat-num-pill">小關卡</span>`
            : `<span class="seat-num-pill" style="background:#6c757d;">🚧 籌備中</span>`}
          ${isRewardClaimed ? `<span class="seat-num-pill" style="background:var(--emerald);">✅ 已領獎勵</span>` : ""}
        </div>
        <div class="town-stage-icon">${st.icon || "🏮"}</div>
        <div class="town-stage-title">${escapeHtml(stageName)}</div>
        <div class="town-stage-desc">${escapeHtml(stageDesc)}</div>
        ${isAvailable && (st.minigameType === "handwriting" || st.minigameType === "typo_choice" || st.minigameType === "fill_blank_choice" || st.minigameType === "zhuyin_choice" || st.minigameType === "polyphone_choice") ? `
          <div class="town-progress-pill ${isRewardClaimed ? "done" : ""}">
            🏆 破關進度：${clearCount} / ${reqClears}
          </div>
        ` : ""}
        ${rewardSkill ? `
          <div class="stage-skill-box">
            <canvas class="pixel-canvas reward-icon-canvas town-skill-icon"></canvas>
            <span>⚡ 獎勵：${escapeHtml(skillName)}${skillLearned ? " ✅" : ""}</span>
          </div>
        ` : ""}
        <button class="px-btn ${isAvailable ? "orange" : "ghost"} lg" style="width:100%;" type="button" ${isAvailable ? "" : "disabled"}>
          ${isAvailable
            ? (st.minigameType === "typo_choice"
                ? (isRewardClaimed ? "🔍 繼續練習" : "🔍 開始挑戰！")
                : st.minigameType === "fill_blank_choice"
                  ? (isRewardClaimed ? "📝 繼續練習" : "📝 開始挑戰！")
                  : st.minigameType === "zhuyin_choice"
                    ? (isRewardClaimed ? "🎯 繼續練習" : "🎯 開始挑戰！")
                    : st.minigameType === "polyphone_choice"
                      ? (isRewardClaimed ? "🗣️ 繼續練習" : "🗣️ 開始挑戰！")
                      : (isRewardClaimed ? "✍️ 繼續練習" : "✍️ 開始寫字！"))
            : "🔒 敬請期待"}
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
      case "typo_choice":
        startTypoStage(stage, Data.TYPO_QUESTIONS, "🔍 選出正確的國字");
        break;
      case "fill_blank_choice":
        startTypoStage(stage, Data.FILL_BLANK_QUESTIONS, "📝 選出正確的國字（三選一）");
        break;
      case "zhuyin_choice":
        startZhuyinStage(stage, Data.ZHUYIN_CHOICE_QUESTIONS, "🎯 圈出正確的注音");
        break;
      case "polyphone_choice":
        startZhuyinStage(stage, Data.POLYPHONE_QUESTIONS, "🗣️ 選出破音字的正確讀音");
        break;
      default:
        showToast("這個小關卡還在籌備中喔！");
        break;
    }
  }

  function openShopModal(tab) {
    renderShop(tab || "weapons");
    $("modal-shop").classList.add("active");
  }

  function renderShop(tab) {
    const activeTab = tab === "skills" ? "skills" : "weapons";
    const p = Data.normalizePlayer(State.player);
    const gold = p.gold || 0;

    if ($("shop-hero-gold")) $("shop-hero-gold").textContent = `🪙 ${gold}`;
    if ($("town-hero-gold")) $("town-hero-gold").textContent = `🪙 ${gold}`;
    if ($("hub-hero-gold")) $("hub-hero-gold").textContent = `🪙 ${gold}`;

    $("btn-shop-tab-weapons").className = "px-btn sm " + (activeTab === "weapons" ? "gold" : "ghost");
    $("btn-shop-tab-skills").className = "px-btn sm " + (activeTab === "skills" ? "gold" : "ghost");

    const list = $("shop-list");
    list.innerHTML = "";

    if (activeTab === "weapons") {
      const weapons = Data.EQUIPMENT.filter((e) => e.slot === "weapon" && e.id !== "none");
      weapons.forEach((item) => {
        const owned = (p.ownedItems || []).includes(item.id);
        const price = Data.getItemPrice(item);
        const canAfford = gold >= price;
        const statsParts = [];
        if (item.atk) statsParts.push(`攻擊 +${item.atk}`);
        if (item.str) statsParts.push(`力量 +${item.str}`);
        if (item.int) statsParts.push(`智力 +${item.int}`);
        if (item.hp) statsParts.push(`生命 +${item.hp}`);
        if (item.mp) statsParts.push(`魔力 +${item.mp}`);

        const card = document.createElement("div");
        card.className = "parchment-box";
        card.style.cssText = "padding:12px;display:flex;flex-direction:column;gap:8px;justify-content:space-between;";
        card.innerHTML = `
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <strong style="font-size:1rem;">⚔️ ${escapeHtml(stripZy(item.nameZy))}</strong>
              <span class="seat-num-pill">Lv.${item.reqLevel || 1}</span>
            </div>
            <div style="font-size:0.82rem;color:#6c757d;margin-top:4px;">${escapeHtml(stripZy(item.descZy || ""))}</div>
            ${statsParts.length ? `<div style="font-size:0.82rem;font-weight:800;color:#2b8a3e;margin-top:4px;">${escapeHtml(statsParts.join("・"))}</div>` : ""}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;">
            <span style="font-weight:900;color:#d9480f;">🪙 ${price}</span>
            ${owned
              ? `<span class="seat-num-pill" style="background:var(--emerald);">✅ 已擁有</span>`
              : `<button class="px-btn ${canAfford ? "gold" : "ghost"} sm btn-buy-weapon" type="button" ${canAfford ? "" : "disabled"}>${canAfford ? "購買" : "金幣不足"}</button>`}
          </div>
        `;
        const buyBtn = card.querySelector(".btn-buy-weapon");
        if (buyBtn) {
          buyBtn.addEventListener("click", async () => {
            if ((p.gold || 0) < price || (p.ownedItems || []).includes(item.id)) return;
            p.gold -= price;
            p.ownedItems.push(item.id);
            Audio.playSfx("victory");
            await syncCurrentPlayer(false);
            renderHubScreen();
            renderShop("weapons");
          });
        }
        list.appendChild(card);
      });
    } else {
      const skills = Data.getSkills();
      const learned = new Set(Data.getLearnedSkillIds(p));
      skills.forEach((sk) => {
        const isLearned = learned.has(sk.id);
        const price = Data.getSkillPrice(sk);
        const canAfford = gold >= price;

        const card = document.createElement("div");
        card.className = "parchment-box";
        card.style.cssText = "padding:12px;display:flex;flex-direction:column;gap:8px;justify-content:space-between;";
        card.innerHTML = `
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <strong style="font-size:1rem;">⚡ ${escapeHtml(stripZy(sk.nameZy))}</strong>
              <span class="seat-num-pill">MP ${sk.mpCost || 0}</span>
            </div>
            <div style="font-size:0.82rem;color:#6c757d;margin-top:4px;">${escapeHtml(stripZy(sk.descZy || ""))}</div>
            <div style="font-size:0.82rem;font-weight:800;color:#1971c2;margin-top:4px;">威力：${sk.power || 0}・需求 Lv.${sk.reqLevel || 1}</div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;">
            <span style="font-weight:900;color:#d9480f;">🪙 ${price}</span>
            ${isLearned
              ? `<span class="seat-num-pill" style="background:var(--emerald);">✅ 已習得</span>`
              : `<button class="px-btn ${canAfford ? "gold" : "ghost"} sm btn-buy-skill" type="button" ${canAfford ? "" : "disabled"}>${canAfford ? "購買" : "金幣不足"}</button>`}
          </div>
        `;
        const buyBtn = card.querySelector(".btn-buy-skill");
        if (buyBtn) {
          buyBtn.addEventListener("click", async () => {
            if ((p.gold || 0) < price || Data.getLearnedSkillIds(p).includes(sk.id)) return;
            p.gold -= price;
            if (!Array.isArray(p.learnedSkills)) p.learnedSkills = [];
            p.learnedSkills.push(sk.id);
            Audio.playSfx("victory");
            await syncCurrentPlayer(false);
            renderHubScreen();
            renderShop("skills");
          });
        }
        list.appendChild(card);
      });
    }
  }

  // ============================================================
  // 畫面 9：圈注音擂台 / 破音字道館（一句話 + 圈出國字的正確注音）
  // ============================================================
  function startZhuyinStage(stage, questionBank, badgeText) {
    const req = Math.max(1, Number(stage.requiredClears) || 5);
    State.zhuyinChoice = {
      stage,
      questionBank: questionBank || Data.ZHUYIN_CHOICE_QUESTIONS || [],
      requiredClears: req,
      usedIds: [],
      current: null,
      answered: false
    };
    if (badgeText) $("zy-prompt-badge").textContent = badgeText;

    $("btn-zy-back").onclick = () => {
      Audio.playSfx("card");
      openTownScreen();
    };
    $("btn-zy-speak").onclick = () => {
      const q = State.zhuyinChoice && State.zhuyinChoice.current;
      if (q && Audio.speak) Audio.speak(q.speakText || q.sentence.replace(/[【】]/g, ""));
    };
    $("btn-zy-next").onclick = () => {
      Audio.playSfx("card");
      loadNextZhuyinQuestion();
    };

    updateZhuyinHud();
    loadNextZhuyinQuestion();
    showScreen("screen-zhuyin");
  }

  function updateZhuyinHud() {
    const zc = State.zhuyinChoice;
    if (!zc) return;
    const req = zc.requiredClears;
    const count = Data.getTownClearCount(State.player, zc.stage.id, req);
    $("zy-progress-pill").textContent = `🏆 破關 ${count} / ${req}`;
    let stars = "";
    for (let i = 0; i < req; i += 1) {
      stars += i < count ? "⭐" : "⚪";
    }
    $("zy-stars-pill").textContent = stars;
  }

  function loadNextZhuyinQuestion() {
    const zc = State.zhuyinChoice;
    if (!zc) return;
    const bank = zc.questionBank || Data.ZHUYIN_CHOICE_QUESTIONS || [];
    const pool = bank.filter((q) => !zc.usedIds.includes(q.id));
    const candidates = pool.length ? pool : bank;
    if (!pool.length) zc.usedIds = [];
    if (!candidates.length) return;

    const q = candidates[Math.floor(Math.random() * candidates.length)];
    zc.usedIds.push(q.id);
    zc.current = q;
    zc.answered = false;

    const box = $("zy-sentence-box");
    const match = q.sentence.match(/^(.*?)【(.)】(.*)$/);
    if (match) {
      box.innerHTML = `${escapeHtml(match[1])}<span class="zy-target-char">${escapeHtml(match[2])}</span>${escapeHtml(match[3])}`;
    } else {
      box.textContent = q.sentence;
    }

    const options = [...q.choices].sort(() => Math.random() - 0.5);
    const grid = $("zy-choices-grid");
    grid.innerHTML = "";
    options.forEach((zy) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "zy-choice-btn";
      btn.textContent = zy;
      btn.addEventListener("click", () => handleZhuyinChoice(zy, btn));
      grid.appendChild(btn);
    });

    const panel = $("zy-feedback-panel");
    panel.style.display = "none";
    panel.innerHTML = "";
    $("btn-zy-next").style.display = "none";
  }

  async function handleZhuyinChoice(chosenZy, clickedBtn) {
    const zc = State.zhuyinChoice;
    if (!zc || zc.answered || !zc.current) return;
    zc.answered = true;

    const q = zc.current;
    const isCorrect = chosenZy === q.correct;

    const buttons = $("zy-choices-grid").querySelectorAll("button");
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.textContent === q.correct) b.classList.add("correct");
      else if (b === clickedBtn && !isCorrect) b.classList.add("wrong");
    });

    const panel = $("zy-feedback-panel");
    panel.style.display = "";

    if (!isCorrect) {
      Audio.playSfx("wrong");
      panel.innerHTML = `
        <div style="color:#ffa8a8;font-size:1.12rem;font-weight:900;">
          ❌ 圈錯囉！「${escapeHtml(q.targetChar)}」的正確注音是「${escapeHtml(q.correct)}」
        </div>
        ${q.hint ? `<div style="margin-top:6px;color:#d6e4ff;font-size:0.96rem;">💡 ${escapeHtml(q.hint)}</div>` : ""}
      `;
      $("btn-zy-next").style.display = "";
      $("btn-zy-next").textContent = "➡️ 下一題";
      return;
    }

    const stage = zc.stage;
    const req = zc.requiredClears;
    const p = Data.normalizePlayer(State.player);
    if (!Array.isArray(p.clearedStages)) p.clearedStages = [];
    const prevCount = Data.getTownClearCount(p, stage.id, req);
    const alreadyRewarded = p.clearedStages.includes(stage.id);
    const nextCount = Math.min(req, prevCount + 1);

    if (prevCount < req) {
      const milestoneKey = `${stage.id}#${nextCount}`;
      if (!p.clearedStages.includes(milestoneKey)) {
        p.clearedStages.push(milestoneKey);
      }
    }

    updateZhuyinHud();

    if (nextCount >= req && !alreadyRewarded) {
      Audio.playSfx("victory");
      p.clearedStages.push(stage.id);

      const totalExpGain = stage.exp || 35;
      let levelsGained = 0;
      if (!p.isSuperAccount) {
        p.exp = (p.exp || 0) + totalExpGain;
        while (p.exp >= Data.expForNextLevel(p.level)) {
          p.exp -= Data.expForNextLevel(p.level);
          p.level += 1;
          levelsGained += 1;
        }
      }
      const leveledUp = levelsGained > 0;
      if (leveledUp) {
        p.statPoints = (p.statPoints || 0) + levelsGained;
        setTimeout(() => Audio.playSfx("levelup"), 450);
      }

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

      State.townDirty = true;

      panel.innerHTML = `
        <div style="color:#8ce99a;font-size:1.2rem;font-weight:900;">
          🎉 圈對了！累積破關 ${req}/${req}！
        </div>
        ${q.hint ? `<div style="margin-top:6px;color:#d6e4ff;font-size:0.96rem;">💡 ${escapeHtml(q.hint)}</div>` : ""}
      `;
      $("btn-zy-next").style.display = "";
      $("btn-zy-next").textContent = "➡️ 繼續練習";

      openHandwritingRewardModal({
        score: 100,
        totalExpGain,
        bonusExp: 0,
        leveledUp,
        levelsGained,
        newSkill,
        req
      });
      return;
    }

    Audio.playSfx("correct");
    if (alreadyRewarded) {
      const pExp = stage.practiceExp || 5;
      if (!p.isSuperAccount) {
        p.exp = (p.exp || 0) + pExp;
        while (p.exp >= Data.expForNextLevel(p.level)) {
          p.exp -= Data.expForNextLevel(p.level);
          p.level += 1;
          p.statPoints = (p.statPoints || 0) + 1;
        }
      }
    }
    State.townDirty = true;

    panel.innerHTML = `
      <div style="color:#8ce99a;font-size:1.15rem;font-weight:900;">
        ⭕ 圈對了！${alreadyRewarded ? `獲得練習經驗 +${stage.practiceExp || 5}` : `破關進度 ${nextCount}/${req}`}
      </div>
      ${q.hint ? `<div style="margin-top:6px;color:#d6e4ff;font-size:0.96rem;">💡 ${escapeHtml(q.hint)}</div>` : ""}
    `;
    $("btn-zy-next").style.display = "";
    $("btn-zy-next").textContent = "➡️ 下一題";
  }

  // ============================================================
  // 畫面 8：火眼辨字館（一句話 + 兩個相像錯別字選擇）
  // ============================================================
  function startTypoStage(stage, questionBank, badgeText) {
    const req = Math.max(1, Number(stage.requiredClears) || 5);
    State.typo = {
      stage,
      questionBank: questionBank || Data.TYPO_QUESTIONS || [],
      requiredClears: req,
      usedIds: [],
      current: null,
      answered: false
    };

    if ($("typo-prompt-badge")) {
      $("typo-prompt-badge").textContent = badgeText || "🔍 選出正確的國字";
    }

    $("btn-typo-back").onclick = () => {
      Audio.playSfx("card");
      openTownScreen();
    };
    $("btn-typo-speak").onclick = () => {
      const q = State.typo && State.typo.current;
      if (q && Audio.speak) Audio.speak(q.speakText || q.sentence.replace("（　）", q.correct));
    };
    $("btn-typo-next").onclick = () => {
      Audio.playSfx("card");
      loadNextTypoQuestion();
    };

    updateTypoHud();
    loadNextTypoQuestion();
    showScreen("screen-typo");
  }

  function updateTypoHud() {
    const tp = State.typo;
    if (!tp) return;
    const req = tp.requiredClears;
    const count = Data.getTownClearCount(State.player, tp.stage.id, req);
    $("typo-progress-pill").textContent = `🏆 破關 ${count} / ${req}`;
    let stars = "";
    for (let i = 0; i < req; i += 1) {
      stars += i < count ? "⭐" : "⚪";
    }
    $("typo-stars-pill").textContent = stars;
  }

  function loadNextTypoQuestion() {
    const tp = State.typo;
    if (!tp) return;
    const bank = tp.questionBank || Data.TYPO_QUESTIONS || [];
    const pool = bank.filter((q) => !tp.usedIds.includes(q.id));
    const candidates = pool.length ? pool : bank;
    if (!pool.length) tp.usedIds = [];
    if (!candidates.length) return;

    const q = candidates[Math.floor(Math.random() * candidates.length)];
    tp.usedIds.push(q.id);
    tp.current = q;
    tp.answered = false;

    const parts = q.sentence.split("（　）");
    const box = $("typo-sentence-box");
    if (parts.length === 2) {
      box.innerHTML = `${escapeHtml(parts[0])}<span class="typo-blank" id="typo-blank">？</span>${escapeHtml(parts[1])}`;
    } else {
      box.textContent = q.sentence;
    }

    let options;
    if (Array.isArray(q.options) && q.options.length > 0) {
      options = [...q.options];
      for (let i = options.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }
    } else {
      options = Math.random() < 0.5 ? [q.correct, q.wrong] : [q.wrong, q.correct];
    }

    const grid = $("typo-choices-grid");
    grid.classList.toggle("cols-3", options.length === 3);
    grid.innerHTML = "";
    options.forEach((ch) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "typo-choice-btn";
      btn.textContent = ch;
      btn.addEventListener("click", () => handleTypoChoice(ch, btn));
      grid.appendChild(btn);
    });

    const panel = $("typo-feedback-panel");
    panel.style.display = "none";
    panel.innerHTML = "";
    $("btn-typo-next").style.display = "none";
  }

  async function handleTypoChoice(chosenChar, clickedBtn) {
    const tp = State.typo;
    if (!tp || tp.answered || !tp.current) return;
    tp.answered = true;

    const q = tp.current;
    const isCorrect = chosenChar === q.correct;

    const buttons = $("typo-choices-grid").querySelectorAll("button");
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.textContent === q.correct) b.classList.add("correct");
      else if (b === clickedBtn && !isCorrect) b.classList.add("wrong");
    });

    const blank = $("typo-blank");
    if (blank) {
      blank.textContent = q.correct;
      blank.classList.add(isCorrect ? "filled-correct" : "filled-wrong");
    }

    const panel = $("typo-feedback-panel");
    panel.style.display = "";

    if (!isCorrect) {
      Audio.playSfx("wrong");
      panel.innerHTML = `
        <div style="color:#ffa8a8;font-size:1.12rem;font-weight:900;">
          ❌ 選錯囉！正確答案是「${escapeHtml(q.correct)}」
        </div>
        ${q.hint ? `<div style="margin-top:6px;color:#d6e4ff;font-size:0.96rem;">💡 ${escapeHtml(q.hint)}</div>` : ""}
      `;
      $("btn-typo-next").style.display = "";
      $("btn-typo-next").textContent = "➡️ 下一題";
      return;
    }

    const stage = tp.stage;
    const req = tp.requiredClears;
    const p = Data.normalizePlayer(State.player);
    if (!Array.isArray(p.clearedStages)) p.clearedStages = [];
    const prevCount = Data.getTownClearCount(p, stage.id, req);
    const alreadyRewarded = p.clearedStages.includes(stage.id);
    const nextCount = Math.min(req, prevCount + 1);

    if (prevCount < req) {
      const milestoneKey = `${stage.id}#${nextCount}`;
      if (!p.clearedStages.includes(milestoneKey)) {
        p.clearedStages.push(milestoneKey);
      }
    }

    updateTypoHud();

    if (nextCount >= req && !alreadyRewarded) {
      Audio.playSfx("victory");
      p.clearedStages.push(stage.id);

      const totalExpGain = stage.exp || 35;
      let levelsGained = 0;
      if (!p.isSuperAccount) {
        p.exp = (p.exp || 0) + totalExpGain;
        while (p.exp >= Data.expForNextLevel(p.level)) {
          p.exp -= Data.expForNextLevel(p.level);
          p.level += 1;
          levelsGained += 1;
        }
      }
      const leveledUp = levelsGained > 0;
      if (leveledUp) {
        p.statPoints = (p.statPoints || 0) + levelsGained;
        setTimeout(() => Audio.playSfx("levelup"), 450);
      }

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

      State.townDirty = true;

      panel.innerHTML = `
        <div style="color:#8ce99a;font-size:1.2rem;font-weight:900;">
          🎉 答對了！累積破關 ${req}/${req}！
        </div>
        ${q.hint ? `<div style="margin-top:6px;color:#d6e4ff;font-size:0.96rem;">💡 ${escapeHtml(q.hint)}</div>` : ""}
      `;
      $("btn-typo-next").style.display = "";
      $("btn-typo-next").textContent = "➡️ 繼續練習";

      openHandwritingRewardModal({
        score: 100,
        totalExpGain,
        bonusExp: 0,
        leveledUp,
        levelsGained,
        newSkill,
        req
      });
      return;
    }

    Audio.playSfx("correct");
    if (alreadyRewarded) {
      const pExp = stage.practiceExp || 5;
      if (!p.isSuperAccount) {
        p.exp = (p.exp || 0) + pExp;
        while (p.exp >= Data.expForNextLevel(p.level)) {
          p.exp -= Data.expForNextLevel(p.level);
          p.level += 1;
          p.statPoints = (p.statPoints || 0) + 1;
        }
      }
    }
    State.townDirty = true;

    panel.innerHTML = `
      <div style="color:#8ce99a;font-size:1.15rem;font-weight:900;">
        ⭕ 答對了！${alreadyRewarded ? `獲得練習經驗 +${stage.practiceExp || 5}` : `破關進度 ${nextCount}/${req}`}
      </div>
      ${q.hint ? `<div style="margin-top:6px;color:#d6e4ff;font-size:0.96rem;">💡 ${escapeHtml(q.hint)}</div>` : ""}
    `;
    $("btn-typo-next").style.display = "";
    $("btn-typo-next").textContent = "➡️ 下一題";
  }

  // ============================================================
  // 畫面 7：書法學堂（一次寫一字・一次一關・累積 5 次領獎勵）
  // ============================================================
  function cleanupHandwritingPads() {
    if (State.handwriting && Array.isArray(State.handwriting.pads)) {
      State.handwriting.pads.forEach((entry) => {
        if (entry && entry.pad && entry.pad.destroy) entry.pad.destroy();
      });
      State.handwriting.pads = [];
    }
  }

  function buildSingleCharTasks() {
    const tasks = [];
    (Data.HANDWRITING_WORDS || []).forEach((item) => {
      const chars = Array.from(item.word);
      chars.forEach((ch, idx) => {
        tasks.push({
          id: `${item.id}_${idx}`,
          word: item.word,
          chars,
          zhuyin: item.zhuyin || [],
          targetIdx: idx,
          char: ch,
          bopo: (item.zhuyin && item.zhuyin[idx]) || "",
          hintIcon: item.hintIcon || "📝",
          speakText: item.speakText || item.word,
          expectedStrokes: (item.strokes && item.strokes[idx]) || 4,
          confusables: (item.confusables && item.confusables[idx]) || []
        });
      });
    });
    for (let i = tasks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tasks[i], tasks[j]] = [tasks[j], tasks[i]];
    }
    return tasks;
  }

  function startHandwritingStage(stage) {
    cleanupHandwritingPads();
    const passScore = Math.max(40, Number(stage.passScore) || 60);
    const requiredClears = Math.max(1, Number(stage.requiredClears) || 5);
    const queue = buildSingleCharTasks();

    State.handwriting = {
      stage,
      queue,
      queueIdx: 0,
      passScore,
      requiredClears,
      pads: [],
      locked: false,
      stagePassed: false
    };

    showScreen("screen-handwriting");
    renderHandwritingRound();
  }

  function getCurrentHandwritingTask() {
    const hw = State.handwriting;
    if (!hw || !hw.queue.length) return null;
    if (hw.queueIdx >= hw.queue.length) {
      hw.queue = buildSingleCharTasks();
      hw.queueIdx = 0;
    }
    return hw.queue[hw.queueIdx];
  }

  function updateHandwritingHud() {
    const hw = State.handwriting;
    if (!hw) return;
    const count = Data.getTownClearCount(State.player, hw.stage.id, hw.requiredClears);
    const req = hw.requiredClears;
    $("hw-progress-pill").textContent = count >= req
      ? `✅ 已破關 ${count}/${req}`
      : `🏆 破關 ${count} / ${req}`;
    $("hw-stars-pill").textContent = "⭐".repeat(Math.min(count, req)) + "⚪".repeat(Math.max(0, req - count));
  }

  function renderHandwritingRound() {
    const hw = State.handwriting;
    if (!hw) return;
    cleanupHandwritingPads();

    const task = getCurrentHandwritingTask();
    if (!task) return;

    hw.locked = false;
    hw.stagePassed = false;
    updateHandwritingHud();

    $("hw-prompt-badge").textContent = `✍️ ${hw.stage.namePlain || stripZy(hw.stage.nameZy)}`;
    $("hw-hint-emoji").textContent = task.hintIcon;

    // 語詞提示：目標字只給注音金框，另一個字給國字＋注音避免同音字混淆
    $("hw-zhuyin-word").innerHTML = task.chars
      .map((ch, idx) => {
        const bopo = task.zhuyin[idx] || "";
        if (idx === task.targetIdx) {
          return `<span class="hw-zhuyin-tile" title="請寫出這個字">${formatBopomofo(bopo)}</span>`;
        }
        return `<span class="hw-context-tile">${zy(`${ch}[${bopo}]`)}</span>`;
      })
      .join("");

    $("btn-hw-speak").onclick = () => {
      Audio.speak(task.speakText || task.word, "zh-TW");
    };

    const grid = $("hw-pads-grid");
    grid.innerHTML = "";
    hw.pads = [];

    const card = document.createElement("div");
    card.className = "parchment-box hw-pad-card";
    card.innerHTML = `
      <div class="hw-pad-header">
        <div class="hw-pad-label">
          <span class="hw-pad-zy-mini">${formatBopomofo(task.bopo)}</span>
        </div>
        <span class="hw-pad-score-pill" data-role="score-pill">待作答</span>
      </div>
      <div class="hw-canvas-wrap">
        <canvas class="hw-canvas"></canvas>
      </div>
      <div class="hw-pad-toolbar">
        <button class="px-btn ghost sm" type="button" data-action="undo">↩️ 退一筆</button>
        <button class="px-btn ghost sm" type="button" data-action="clear">🗑️ 重寫</button>
        <button class="px-btn gold sm" type="button" data-action="hint">👻 提示</button>
      </div>
      <div class="hw-pad-tip" data-role="tip"></div>
    `;

    grid.appendChild(card);

    const canvas = card.querySelector("canvas");
    const scorePill = card.querySelector('[data-role="score-pill"]');
    const tipEl = card.querySelector('[data-role="tip"]');
    const undoBtn = card.querySelector('[data-action="undo"]');
    const clearBtn = card.querySelector('[data-action="clear"]');
    const hintBtn = card.querySelector('[data-action="hint"]');

    const pad = Handwriting.createWritingPad(canvas, {
      char: task.char,
      onChange: () => {
        if (!entry.passed) {
          scorePill.className = "hw-pad-score-pill";
          scorePill.textContent = pad.hasInk() ? "書寫中" : "待作答";
        }
      }
    });

    const entry = {
      idx: 0,
      char: task.char,
      bopo: task.bopo,
      expectedStrokes: task.expectedStrokes,
      confusables: task.confusables,
      card,
      canvas,
      pad,
      scorePill,
      tipEl,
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
    });

    hintBtn.addEventListener("click", () => {
      if (entry.passed || hw.locked) return;
      Audio.playSfx("click");
      const nextShow = !pad.isHintShown();
      pad.setShowHint(nextShow);
      hintBtn.textContent = nextShow ? "🙈 關提示" : "👻 提示";
    });

    hw.pads.push(entry);

    requestAnimationFrame(() => {
      pad.redraw();
    });

    $("hw-feedback-panel").style.display = "none";
    $("hw-feedback-panel").innerHTML = "";
    $("btn-hw-submit").style.display = "";
    $("btn-hw-submit").disabled = false;
    $("btn-hw-retry").style.display = "none";
    $("btn-hw-next").style.display = "none";

    setTimeout(() => {
      if (State.handwriting === hw) {
        Audio.speak(task.speakText || task.word, "zh-TW");
      }
    }, 280);
  }

  async function submitHandwritingRound() {
    const hw = State.handwriting;
    if (!hw || hw.locked || !hw.pads.length) return;

    const entry = hw.pads[0];
    if (!entry.pad.hasInk()) {
      Audio.playSfx("pinErr");
      showToast("還沒寫字喔！");
      return;
    }

    hw.locked = true;
    $("btn-hw-submit").disabled = true;

    const r = await Handwriting.evaluateChar({
      char: entry.char,
      strokes: entry.pad.getStrokes(),
      canvas: entry.canvas,
      expectedStrokes: entry.expectedStrokes,
      confusables: entry.confusables,
      passScore: hw.passScore,
      usedHint: entry.pad.hasUsedHint()
    });

    entry.lastResult = r;
    entry.card.classList.remove("state-pass", "state-ugly", "state-wrong");

    const plainTips = (r.reasonsZy || []).map((t) => stripZy(t)).filter(Boolean);
    const panel = $("hw-feedback-panel");
    panel.style.display = "";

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
      entry.tipEl.textContent = plainTips[0] || "寫得很棒！";

      hw.stagePassed = true;
      await handleHandwritingStageClear(r.score);
    } else {
      Audio.playSfx("wrong");
      entry.pad.setLocked(true);
      entry.pad.setShowAnswer(true);

      if (r.isCorrect) {
        entry.card.classList.add("state-ugly");
        entry.scorePill.className = "hw-pad-score-pill ugly";
        entry.scorePill.textContent = `⚠️ ${r.score} 分`;
        entry.tipEl.className = "hw-pad-tip ugly";
      } else {
        entry.card.classList.add("state-wrong");
        entry.scorePill.className = "hw-pad-score-pill wrong";
        entry.scorePill.textContent = "❌ 寫錯";
        entry.tipEl.className = "hw-pad-tip wrong";
      }
      entry.tipEl.textContent = plainTips.join(" ");

      const headline = r.isCorrect ? "寫太醜囉，沒過關！" : "寫錯字囉，沒過關！";
      panel.innerHTML = `
        <div style="color:#ffa8a8;font-size:1.12rem;margin-bottom:4px;">❌ ${headline}</div>
        <div style="color:#ffe066;font-size:0.92rem;">參考淡紅範本再寫一次</div>
      `;

      $("btn-hw-submit").style.display = "none";
      $("btn-hw-retry").style.display = "";
      $("btn-hw-next").style.display = "";
      $("btn-hw-next").textContent = "🔀 換一題";
    }
  }

  async function handleHandwritingStageClear(score) {
    const hw = State.handwriting;
    const stage = hw.stage;
    const p = Data.normalizePlayer(State.player);
    const req = hw.requiredClears;

    if (!Array.isArray(p.clearedStages)) p.clearedStages = [];
    const prevCount = Data.getTownClearCount(p, stage.id, req);
    const alreadyRewarded = p.clearedStages.includes(stage.id);
    const nextCount = Math.min(req, prevCount + 1);

    if (prevCount < req) {
      const milestoneKey = `${stage.id}#${nextCount}`;
      if (!p.clearedStages.includes(milestoneKey)) {
        p.clearedStages.push(milestoneKey);
      }
    }

    updateHandwritingHud();

    const stars = score >= 90 ? "⭐⭐⭐" : (score >= 80 ? "⭐⭐" : "⭐");
    const panel = $("hw-feedback-panel");

    if (nextCount >= req && !alreadyRewarded) {
      Audio.playSfx("victory");
      p.clearedStages.push(stage.id);

      const bonusExp = score >= 85 ? 10 : 0;
      const totalExpGain = (stage.exp || 35) + bonusExp;
      let levelsGained = 0;
      if (!p.isSuperAccount) {
        p.exp = (p.exp || 0) + totalExpGain;
        while (p.exp >= Data.expForNextLevel(p.level)) {
          p.exp -= Data.expForNextLevel(p.level);
          p.level += 1;
          levelsGained += 1;
        }
      }
      const leveledUp = levelsGained > 0;
      if (leveledUp) {
        p.statPoints = (p.statPoints || 0) + levelsGained;
        setTimeout(() => Audio.playSfx("levelup"), 450);
      }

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

      State.townDirty = true;

      panel.innerHTML = `
        <div style="color:#8ce99a;font-size:1.2rem;">
          🎉 ${stars} ${score} 分！累積破關 ${req}/${req}！
        </div>
      `;
      $("btn-hw-submit").style.display = "none";
      $("btn-hw-retry").style.display = "none";
      $("btn-hw-next").style.display = "";
      $("btn-hw-next").textContent = "➡️ 繼續練習";

      openHandwritingRewardModal({ score, totalExpGain, bonusExp, leveledUp, levelsGained, newSkill, req });
      return;
    }

    Audio.playSfx("correct");
    if (alreadyRewarded) {
      const pExp = stage.practiceExp || 5;
      let pLevels = 0;
      if (!p.isSuperAccount) {
        p.exp = (p.exp || 0) + pExp;
        while (p.exp >= Data.expForNextLevel(p.level)) {
          p.exp -= Data.expForNextLevel(p.level);
          p.level += 1;
          pLevels += 1;
        }
      }
      if (pLevels > 0) {
        p.statPoints = (p.statPoints || 0) + pLevels;
        setTimeout(() => Audio.playSfx("levelup"), 450);
      }
      State.townDirty = true;
      panel.innerHTML = `
        <div style="color:#8ce99a;font-size:1.18rem;margin-bottom:4px;">
          ${stars} ${score} 分！過關！
        </div>
        <div style="color:#d6e4ff;font-size:0.94rem;">✨ 經驗值 +${pExp}${pLevels > 0 ? ` ｜ 🆙 升級 Lv.${p.level} (+${pLevels} 能力點數)` : ""}</div>
      `;
    } else {
      State.townDirty = true;
      const remain = req - nextCount;
      panel.innerHTML = `
        <div style="color:#8ce99a;font-size:1.18rem;margin-bottom:4px;">
          ${stars} ${score} 分！過關！
        </div>
        <div style="color:#ffe066;font-size:0.96rem;">
          🏆 破關進度 ${nextCount} / ${req}，再 ${remain} 次領獎勵！
        </div>
      `;
    }

    $("btn-hw-submit").style.display = "none";
    $("btn-hw-retry").style.display = "none";
    $("btn-hw-next").style.display = "";
    $("btn-hw-next").textContent = "➡️ 下一關";
  }

  function openHandwritingRewardModal({ score, totalExpGain, bonusExp, leveledUp, levelsGained, newSkill, req }) {
    const stars = score >= 90 ? "⭐⭐⭐" : (score >= 80 ? "⭐⭐" : "⭐");
    $("result-title").textContent = `🎉 累積破關 ${req} 次！`;

    let bodyHtml = `
      <div class="parchment-box" style="padding:14px;margin-bottom:12px;">
        <div style="font-size:1.25rem;font-weight:900;margin-bottom:6px;">
          ${stars} 本關分數：${score} 分
        </div>
        <div style="font-size:1.08rem;font-weight:900;margin-bottom:6px;">
          ✨ 獲得經驗值 +${totalExpGain}${bonusExp ? `（美字加成 +${bonusExp}）` : ""}
        </div>
        ${leveledUp ? `<div style="font-size:1.18rem;font-weight:900;color:#d9480f;">🆙 升級囉！Lv.${State.player.level}（獲得 +${levelsGained || 1} 能力點數）！</div>` : ""}
      </div>
    `;

    if (newSkill) {
      bodyHtml += `<div style="font-weight:900;color:#74c0fc;margin-bottom:8px;">⚡ 領取專屬技能！</div>`;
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
        <div style="font-weight:900;">${escapeHtml(stripZy(newSkill.nameZy))}</div>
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
      skillBtn.textContent = "⚡ 查看技能";
      skillBtn.addEventListener("click", () => {
        Audio.playSfx("click");
        closeModal("modal-result");
        cleanupHandwritingPads();
        State.handwriting = null;
        openSkillsScreen();
      });
      actions.appendChild(skillBtn);
    }

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "px-btn gold";
    nextBtn.textContent = "✍️ 繼續練習";
    nextBtn.addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-result");
      advanceHandwritingRound();
    });
    actions.appendChild(nextBtn);

    const townBtn = document.createElement("button");
    townBtn.type = "button";
    townBtn.className = "px-btn green";
    townBtn.textContent = "🏘️ 回新竹市";
    townBtn.addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-result");
      cleanupHandwritingPads();
      State.handwriting = null;
      openTownScreen();
    });
    actions.appendChild(townBtn);

    openModal("modal-result");
  }

  function retryFailedHandwritingPads() {
    const hw = State.handwriting;
    if (!hw || !hw.pads.length) return;
    hw.locked = false;

    const entry = hw.pads[0];
    entry.pad.setLocked(false);
    entry.pad.clear();
    entry.card.classList.remove("state-wrong", "state-ugly");
    entry.scorePill.className = "hw-pad-score-pill";
    entry.scorePill.textContent = "再寫一次";
    entry.tipEl.className = "hw-pad-tip";
    entry.tipEl.textContent = "";

    $("hw-feedback-panel").style.display = "none";
    $("btn-hw-retry").style.display = "none";
    $("btn-hw-next").style.display = "none";
    $("btn-hw-submit").style.display = "";
    $("btn-hw-submit").disabled = false;
  }

  function advanceHandwritingRound() {
    const hw = State.handwriting;
    if (!hw) return;
    hw.queueIdx++;
    renderHandwritingRound();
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
            State.player = Data.normalizePlayer(JSON.parse(JSON.stringify(latest)));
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
      Data.normalizePlayer(p);
      const pin = $("gm-ed-pin").value.trim();
      if (!/^\d{4}$/.test(pin)) {
        showToast("密碼必須是 4 位數字 (0～9)！");
        return;
      }
      p.name = $("gm-ed-name").value.trim() || `${p.seatId} 號勇者`;
      p.pin = pin;
      p.level = Math.max(1, Number($("gm-ed-level").value) || 1);
      p.exp = Math.max(0, Number($("gm-ed-exp").value) || 0);
      p.statPoints = Math.max(0, Number($("gm-ed-pts").value) || 0);
      p.stats = {
        vit: Math.max(1, Number($("gm-ed-vit").value) || 1),
        mp: Math.max(1, Number($("gm-ed-mp").value) || 1),
        int: Math.max(1, Number($("gm-ed-int").value) || 1),
        str: Math.max(1, Number($("gm-ed-str").value) || 1)
      };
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
      Data.normalizePlayer(p);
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
      Data.normalizePlayer(p);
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
      Data.normalizePlayer(p);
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
        Data.normalizePlayer(p);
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
          Data.normalizePlayer(p);
          $("gm-edit-seat-heading").textContent = `✏️ 編輯 ${p.seatId} 號資料`;
          $("gm-ed-name").value = p.name;
          $("gm-ed-pin").value = p.pin;
          $("gm-ed-level").value = p.level;
          $("gm-ed-exp").value = p.exp;
          $("gm-ed-pts").value = p.statPoints || 0;
          $("gm-ed-vit").value = p.stats.vit || 1;
          $("gm-ed-mp").value = p.stats.mp || 1;
          $("gm-ed-int").value = p.stats.int || 1;
          $("gm-ed-str").value = p.stats.str || 1;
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
