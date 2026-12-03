// ============================================================
// 畫面 3：關卡怪物列表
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
      const rewardItem = Data.getItemById(st.dropItem);

      const card = document.createElement("div");
      card.className = "parchment-box stage-card";
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;">
          <span class="seat-num-pill">第 ${idx + 1} 關</span>
          ${st.isBoss ? `<span class="stage-boss-tag">👑 ${zy(st.isFinalBoss ? "最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]" : "關[ㄍㄨㄢ]卡[ㄎㄚˇ]頭[ㄊㄡˊ]目[ㄇㄨˋ]")}</span>` : ""}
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
            <span>🎁 ${zy("掉[ㄉㄧㄠˋ]落[ㄌㄨㄛˋ]")}：${zy(rewardItem.nameZy)}</span>
          </div>
        ` : ""}
        <button class="px-btn ${st.isBoss ? "red" : "green"} lg" style="width:100%;" type="button">
          ⚔️ ${zy("出[ㄔㄨ]發[ㄈㄚ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]！")}
        </button>
      `;

      Art.drawMonster(card.querySelector(".stage-monster-canvas"), st.spriteUrl || st.monsterId, st.monsterId);
      if (rewardItem) {
        Art.drawItemIcon(card.querySelector(".reward-icon-canvas"), rewardItem.iconUrl || rewardItem.id, rewardItem.id);
      }

      card.querySelector("button").addEventListener("click", () => {
        Audio.playSfx("card");
        App.startBattle(world, st);
      });

      list.appendChild(card);
    });

    showScreen("screen-stages");
  }


  Object.assign(App, { openStagesScreen });
})();
