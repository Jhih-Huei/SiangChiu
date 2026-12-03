// ============================================================
// 畫面 2：勇者主城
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
  // 畫面 2：勇者主城與五大關卡地圖
  // ============================================================
  function renderHubScreen() {
    const p = State.player;
    if (!p) return;
    const stats = Data.calcHeroStats(p);
    const needExp = Data.expForNextLevel(p.level);

    Art.drawHero($("hub-hero-canvas"), p.appearance, p.equipment);
    $("hub-seat-badge").textContent = `${p.seatId} 號`;
    $("hub-hero-name").textContent = p.name;
    $("hub-hero-lv").textContent = `Lv. ${p.level}`;
    $("hub-exp-label").innerHTML = zy("經[ㄐㄧㄥ]驗[ㄧㄢˋ]值[ㄓˊ]");
    $("hub-exp-num").textContent = `${p.exp} / ${needExp}`;
    $("hub-exp-fill").style.width = `${Math.min(100, Math.round((p.exp / needExp) * 100))}%`;

    $("hub-stat-chips").innerHTML = `
      <span class="stat-chip">❤️ ${zy("血[ㄒㄩㄝˇ]量[ㄌㄧㄤˋ]")} ${stats.maxHp}</span>
      <span class="stat-chip">⚔️ ${zy("攻[ㄍㄨㄥ]擊[ㄐㄧˊ]")} ${stats.atk}</span>
      <span class="stat-chip">🛡️ ${zy("防[ㄈㄤˊ]禦[ㄩˋ]")} ${stats.def}</span>
      <span class="stat-chip">🏆 ${zy("勝[ㄕㄥˋ]利[ㄌㄧˋ]")} ${p.wins || 0}</span>
    `;

    // 渲染五大世界地圖卡片
    const grid = $("world-grid");
    grid.innerHTML = "";
    const cleared = new Set(p.clearedStages || []);

    Data.WORLDS.forEach((world) => {
      const doneCount = world.stages.filter((st) => cleared.has(st.id)).length;
      const locked = !State.config.unlockAll &&
        world.requiresBosses &&
        !world.requiresBosses.every((bossId) => cleared.has(bossId));

      const card = document.createElement("div");
      card.className = `world-card theme-${world.theme}` + (locked ? " locked" : "");
      card.innerHTML = `
        <div class="world-card-top">
          <span class="world-icon">${world.icon}</span>
          <span class="world-stars">${locked ? "🔒 尚[ㄕㄤˋ]未[ㄨㄟˋ]解[ㄐㄧㄝˇ]鎖[ㄙㄨㄛˇ]" : `⭐ ${doneCount} / ${world.stages.length}`}</span>
        </div>
        <div class="world-name">${zy(world.nameZy)}</div>
        <div class="world-sub">${locked
          ? zy("打[ㄉㄚˇ]敗[ㄅㄞˋ]國[ㄍㄨㄛˊ]、英[ㄧㄥ]、數[ㄕㄨˋ]、自[ㄗˋ]然[ㄖㄢˊ]四[ㄙˋ]大[ㄉㄚˋ]頭[ㄊㄡˊ]目[ㄇㄨˋ]後[ㄏㄡˋ]開[ㄎㄞ]啟[ㄑㄧˇ]！")
          : zy(world.subtitleZy)}</div>
      `;

      if (locked) {
        card.querySelector(".world-stars").innerHTML = "🔒 " + zy("未[ㄨㄟˋ]開[ㄎㄞ]啟[ㄑㄧˇ]");
      }

      card.addEventListener("click", () => {
        if (locked) {
          Audio.playSfx("pinErr");
          showToast("先打敗國、英、數、自然四個關卡頭目，就能開啟魔王城堡喔！");
          return;
        }
        Audio.playSfx("click");
        App.openStagesScreen(world.id);
      });
      grid.appendChild(card);
    });
  }


  Object.assign(App, { renderHubScreen });
})();
