// ============================================================
// 彈窗 1：密碼鍵盤與登入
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
  // 彈窗 1：0~9 四位數字密碼鍵盤
  // ============================================================
  function initPinNumpad() {
    const pad = $("pin-numpad");
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "清除", "0", "⬅️"];
    pad.innerHTML = "";
    keys.forEach((k) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "num-btn" + (k.length > 1 ? " action" : "");
      btn.textContent = k;
      btn.addEventListener("click", () => {
        if (State.pinBusy) return;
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

    if (mode === "gm") {
      $("pin-modal-title").innerHTML = "🛡️ GM 管理者密碼";
      $("pin-modal-hint").textContent = Storage.isCloudMode()
        ? "請輸入 GM 4 位數字密碼（於 Google Sheets 後端驗證）"
        : "本機試玩模式預設 GM 密碼為 9999";
    } else {
      $("pin-modal-title").innerHTML = zy(`請[ㄑㄧㄥˇ]輸[ㄕㄨ]入[ㄖㄨˋ] ${seatObj.seatId} 號[ㄏㄠˋ]的[˙ㄉㄜ]密[ㄇㄧˋ]碼[ㄇㄚˇ]`);
      $("pin-modal-hint").innerHTML = Storage.isCloudMode()
        ? zy("請[ㄑㄧㄥˇ]點[ㄉㄧㄢˇ]下[ㄒㄧㄚˋ]面[ㄇㄧㄢˋ] 4 個[˙ㄍㄜ]數[ㄕㄨˋ]字[ㄗˋ]進[ㄐㄧㄣˋ]入[ㄖㄨˋ]遊[ㄧㄡˊ]戲[ㄒㄧˋ]！")
        : zy("試[ㄕˋ]玩[ㄨㄢˊ]預[ㄩˋ]設[ㄕㄜˋ]密[ㄇㄧˋ]碼[ㄇㄚˇ]：1 2 3 4");
    }

    renderPinDots();
    openModal("modal-pin");
  }

  function renderPinDots() {
    const slots = $("pin-dots").querySelectorAll(".pin-slot");
    slots.forEach((slot, idx) => {
      const ch = State.pinBuffer[idx];
      slot.textContent = ch ? "★" : "";
      slot.classList.toggle("filled", !!ch);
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
        App.openGmModal();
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
        App.renderHubScreen();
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
    if (!State.player || !State.currentSeatId) return;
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


  Object.assign(App, { initPinNumpad, openPinModal, renderPinDots, onPinDigit, onPinBackspace, submitPin, syncCurrentPlayer });
})();
