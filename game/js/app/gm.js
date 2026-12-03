// ============================================================
// 彈窗 4：GM 管理後台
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
  // 彈窗 4：GM 最高權限管理後台
  // ============================================================
  function initGmEvents() {
    $("btn-gm-close").addEventListener("click", () => {
      Audio.playSfx("click");
      closeModal("modal-gm");
      if ($("screen-seats").classList.contains("active")) {
        App.loadSeatsScreen();
      } else if (State.player) {
        App.renderHubScreen();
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


  Object.assign(App, { initGmEvents, openGmModal, renderGmPlayersTable, renderGmQuestionsTable, renderGmSystemTab });
})();
