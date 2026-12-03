// ============================================================
// 答題彈窗
// ============================================================
(function () {
  const { zy, stripZy, escapeHtml } = window.Zhuyin;
  const Audio = window.GameAudio;
  const Art = window.PixelArt;
  const Data = window.GameData;
  const Storage = window.GameStorage;
  const App = window.App;
  const { $, State, showToast, updateSyncBadge, updateAudioButton, showScreen, openModal, closeModal } = App;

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
    App.renderBattleHand();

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
          $("quiz-feedback").innerHTML = `<span style="color:#8ce99a;">⭕ ${zy("答[ㄉㄚˊ]對[ㄉㄨㄟˋ]了[˙ㄌㄜ]！全[ㄑㄩㄢˊ]力[ㄌㄧˋ]發[ㄈㄚ]動[ㄉㄨㄥˋ]卡[ㄎㄚˇ]牌[ㄆㄞˊ]！")}</span>`;
        } else {
          btn.classList.add("wrong");
          const rightBtn = optWrap.querySelectorAll("button")[Number(q.answer)];
          if (rightBtn) rightBtn.classList.add("correct");
          Audio.playSfx("wrong");
          $("quiz-feedback").innerHTML = `<span style="color:#ffd8a8;">💡 ${zy("沒[ㄇㄟˊ]關[ㄍㄨㄢ]係[˙ㄒㄧ]，正[ㄓㄥˋ]確[ㄑㄩㄝˋ]答[ㄉㄚˊ]案[ㄢˋ]是[ㄕˋ]綠[ㄌㄩˋ]色[ㄙㄜˋ]那[ㄋㄚˋ]個[˙ㄍㄜ]！卡[ㄎㄚˇ]牌[ㄆㄞˊ]還[ㄏㄞˊ]是[ㄕˋ]會[ㄏㄨㄟˋ]發[ㄈㄚ]動[ㄉㄨㄥˋ]一[ㄧ]半[ㄅㄢˋ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]喔[˙ㄛ]！")}</span>`;
        }

        setTimeout(() => {
          closeModal("modal-quiz");
          App.resolvePlayerCard(card, isCorrect);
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


  Object.assign(App, { pickQuestionForSubject, openQuizForCard });
})();
