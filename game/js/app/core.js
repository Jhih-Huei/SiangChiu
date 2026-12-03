// ============================================================
// App 核心：共用狀態與 UI 小工具 (State, $, toast, modal)
// 其他 js/app/*.js 模組都透過 window.App 互相呼叫
// ============================================================
(function () {
  const { zy, stripZy, escapeHtml } = window.Zhuyin;
  const Audio = window.GameAudio;
  const Art = window.PixelArt;
  const Data = window.GameData;
  const Storage = window.GameStorage;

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
      badge.textContent = "💾 本機試玩模式 (預設密碼 1234)";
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }


  function openModal(id) {
    $(id).classList.add("open");
  }

  function closeModal(id) {
    $(id).classList.remove("open");
  }


  window.App = { $, State, showToast, updateSyncBadge, updateAudioButton, showScreen, openModal, closeModal };
})();
