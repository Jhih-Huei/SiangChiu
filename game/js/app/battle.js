// ============================================================
// 畫面 5：卡牌戰鬥引擎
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
    picked.push(attackCards[Math.floor(Math.random() * attackCards.length)]);

    while (picked.length < 3) {
      const cid = deck[Math.floor(Math.random() * deck.length)];
      picked.push(cid);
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

  function calcCardEffectValues(card) {
    const b = State.battle;
    if (card.type === "attack") {
      return { damage: Math.round(card.basePower + b.heroAtk * (card.atkScale || 1)) };
    }
    if (card.type === "shield") {
      return {
        shield: Math.round(card.baseShield + b.heroDef * (card.defScale || 1)),
        damage: card.chipDamage || 0
      };
    }
    if (card.type === "heal") {
      return { heal: Math.round(card.baseHeal + b.heroMaxHp * (card.hpScale || 0.2)) };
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
        <div class="card-desc">${zy(card.descZy)}</div>
      `;
      Art.drawCardArt(btn.querySelector("canvas"), card.artUrl || card.art, card.art);

      btn.addEventListener("click", () => {
        if (b.busy) return;
        Audio.playSfx("card");
        App.openQuizForCard(card, idx);
      });
      handEl.appendChild(btn);
    });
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
      setTimeout(() => App.handleVictory(), 650);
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
        setTimeout(() => App.handleDefeat(), 700);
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


  Object.assign(App, { startBattle, dealNewHand, updateBattleHud, setBattleLog, calcCardEffectValues, renderBattleHand, triggerAnim, spawnFloatText, resolvePlayerCard, afterPlayerAction, resolveEnemyTurn });
})();
