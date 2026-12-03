// ============================================================
// 戰鬥結算（勝利／失敗）
// ============================================================
(function () {
  const { zy, stripZy, escapeHtml } = window.Zhuyin;
  const Audio = window.GameAudio;
  const Art = window.PixelArt;
  const Data = window.GameData;
  const Storage = window.GameStorage;
  const App = window.App;
  const { $, State, showToast, updateSyncBadge, updateAudioButton, showScreen, openModal, closeModal } = App;

  async function handleVictory() {
    const b = State.battle;
    const p = State.player;
    Audio.playSfx("victory");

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

    // 雲端／本機存檔
    await App.syncCurrentPlayer(false);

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

    if (newItems.length) {
      bodyHtml += `<div style="font-weight:900;color:var(--gold);margin-bottom:8px;">🎁 ${zy("獲[ㄏㄨㄛˋ]得[ㄉㄜˊ]新[ㄒㄧㄣ]裝[ㄓㄨㄤ]備[ㄅㄟˋ]！")}</div>`;
      bodyHtml += `<div id="result-drops-wrap" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;"></div>`;
    }

    $("result-body").innerHTML = bodyHtml;

    if (newItems.length) {
      const wrap = $("result-drops-wrap");
      newItems.forEach((item) => {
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
        `;
        Art.drawItemIcon(box.querySelector("canvas"), item.iconUrl || item.id, item.id);
        wrap.appendChild(box);
      });
    }

    const actions = $("result-actions");
    actions.innerHTML = "";

    if (newItems.length) {
      const equipBtn = document.createElement("button");
      equipBtn.type = "button";
      equipBtn.className = "px-btn gold";
      equipBtn.innerHTML = "✨ " + zy("馬[ㄇㄚˇ]上[ㄕㄤˋ]穿[ㄔㄨㄢ]上[ㄕㄤˋ]去[ㄑㄩˋ]！");
      equipBtn.addEventListener("click", async () => {
        Audio.playSfx("equip");
        newItems.forEach((it) => { p.equipment[it.slot] = it.id; });
        await App.syncCurrentPlayer(false);
        closeModal("modal-result");
        Audio.playBgm("town");
        App.openWardrobeScreen();
      });
      actions.appendChild(equipBtn);
    }

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "px-btn green";
    mapBtn.innerHTML = "🗺️ " + zy("回[ㄏㄨㄟˊ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]地[ㄉㄧˋ]圖[ㄊㄨˊ]");
    mapBtn.addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-result");
      Audio.playBgm("town");
      App.renderHubScreen();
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
          ${zy("沒[ㄇㄟˊ]關[ㄍㄨㄢ]係[˙ㄒㄧ]，休[ㄒㄧㄡ]息[˙ㄒㄧ]一[ㄧ]下[ㄒㄧㄚˋ]再[ㄗㄞˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]！也[ㄧㄝˇ]可[ㄎㄜˇ]以[ㄧˇ]先[ㄒㄧㄢ]去[ㄑㄩˋ]換[ㄏㄨㄢˋ]裝[ㄓㄨㄤ]變[ㄅㄧㄢˋ]強[ㄑㄧㄤˊ]喔[˙ㄛ]！")}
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
      App.startBattle(b.world, b.stage);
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
      App.renderHubScreen();
      showScreen("screen-hub");
    });
    actions.appendChild(backBtn);

    openModal("modal-result");
  }


  Object.assign(App, { handleVictory, handleDefeat });
})();
