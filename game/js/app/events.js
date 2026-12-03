// ============================================================
// 初始化靜態文字與事件綁定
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
  // 初始化靜態注音文字與事件綁定
  // ============================================================
  function initStaticLabels() {
    $("banner-heading").innerHTML = zy("小[ㄒㄧㄠˇ]一[ㄧ]勇[ㄩㄥˇ]者[ㄓㄜˇ]卡[ㄎㄚˇ]牌[ㄆㄞˊ]大[ㄉㄚˋ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]");
    $("banner-sub").innerHTML = zy("請[ㄑㄧㄥˇ]點[ㄉㄧㄢˇ]選[ㄒㄩㄢˇ]你[ㄋㄧˇ]的[˙ㄉㄜ]座[ㄗㄨㄛˋ]號[ㄏㄠˋ]（1～50 號[ㄏㄠˋ]），輸[ㄕㄨ]入[ㄖㄨˋ]密[ㄇㄧˋ]碼[ㄇㄚˇ]就[ㄐㄧㄡˋ]能[ㄋㄥˊ]打[ㄉㄚˇ]怪[ㄍㄨㄞˋ]升[ㄕㄥ]級[ㄐㄧˊ]拿[ㄋㄚˊ]裝[ㄓㄨㄤ]備[ㄅㄟˋ]喔[˙ㄛ]！");
    $("btn-open-wardrobe").innerHTML = "🎽 " + zy("紙[ㄓˇ]娃[ㄨㄚˊ]娃[ㄨㄚˊ]換[ㄏㄨㄢˋ]裝[ㄓㄨㄤ]間[ㄐㄧㄢ]");
    $("btn-logout-seat").innerHTML = "🔄 " + zy("換[ㄏㄨㄢˋ]別[ㄅㄧㄝˊ]的[˙ㄉㄜ]座[ㄗㄨㄛˋ]號[ㄏㄠˋ]");
    $("hub-world-heading").innerHTML = "🗺️ " + zy("選[ㄒㄩㄢˇ]擇[ㄗㄜˊ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]關[ㄍㄨㄢ]卡[ㄎㄚˇ]");
    $("btn-stages-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("btn-wardrobe-back").innerHTML = "⬅️ " + zy("回[ㄏㄨㄟˊ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    $("wardrobe-heading").innerHTML = "🎽 " + zy("勇[ㄩㄥˇ]者[ㄓㄜˇ]紙[ㄓˇ]娃[ㄨㄚˊ]娃[ㄨㄚˊ]換[ㄏㄨㄢˋ]裝[ㄓㄨㄤ]間[ㄐㄧㄢ]");
    $("wardrobe-style-label").innerHTML = zy("勇[ㄩㄥˇ]者[ㄓㄜˇ]外[ㄨㄞˋ]型[ㄒㄧㄥˊ]與[ㄩˇ]髮[ㄈㄚˇ]色[ㄙㄜˋ]");
    $("btn-flee-battle").innerHTML = "🏃 " + zy("先[ㄒㄧㄢ]撤[ㄔㄜˋ]退[ㄊㄨㄟˋ]");
    $("battle-hand-heading").innerHTML = "🃏 " + zy("請[ㄑㄧㄥˇ]選[ㄒㄩㄢˇ]一[ㄧ]張[ㄓㄤ]卡[ㄎㄚˇ]牌[ㄆㄞˊ]出[ㄔㄨ]招[ㄓㄠ]！");

    // 標題橫幅上的範例勇者與大魔王像素圖
    Art.drawHero(
      $("banner-hero-canvas"),
      { gender: "boy", hairColor: "gold" },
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
      App.loadSeatsScreen();
    });

    $("btn-open-gm").addEventListener("click", () => {
      Audio.playSfx("click");
      App.openPinModal("gm", null);
    });

    $("btn-pin-cancel").addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-pin");
    });

    $("btn-open-wardrobe").addEventListener("click", () => {
      Audio.playSfx("click");
      App.openWardrobeScreen();
    });

    $("btn-logout-seat").addEventListener("click", () => {
      Audio.playSfx("click");
      State.player = null;
      State.currentSeatId = null;
      State.currentPin = null;
      Audio.playBgm("town");
      App.loadSeatsScreen();
      showScreen("screen-seats");
    });

    $("btn-stages-back").addEventListener("click", () => {
      Audio.playSfx("click");
      App.renderHubScreen();
      showScreen("screen-hub");
    });

    $("btn-wardrobe-back").addEventListener("click", () => {
      Audio.playSfx("click");
      App.renderHubScreen();
      showScreen("screen-hub");
    });

    $("btn-flee-battle").addEventListener("click", () => {
      Audio.playSfx("click");
      Audio.playBgm("town");
      App.openStagesScreen(State.selectedWorldId);
    });

    // 鍵盤支援數字密碼輸入 (電腦版更順手)
    window.addEventListener("keydown", (e) => {
      if (!$("modal-pin").classList.contains("open") || State.pinBusy) return;
      if (e.key >= "0" && e.key <= "9") {
        App.onPinDigit(e.key);
      } else if (e.key === "Backspace") {
        App.onPinBackspace();
      } else if (e.key === "Escape") {
        closeModal("modal-pin");
      }
    });

    App.initPinNumpad();
    App.initGmEvents();
  }


  Object.assign(App, { initStaticLabels, bindEvents });
})();
