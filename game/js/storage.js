// ============================================================
// 資料存取層 (Storage Adapter: Google Sheets Apps Script + 本機快取試玩模式)
// 架構刻意解耦，未來若需切換 Firebase Firestore 只需替換此檔案即可
// ============================================================
(function () {
  const LS_PLAYERS = "sc_rpg_players_v1";
  const LS_QUESTIONS = "sc_rpg_questions_v1";
  const LS_CONFIG = "sc_rpg_config_v1";
  const LS_SCRIPT_URL = "sc_rpg_script_url_v1";

  class StorageAdapter {
    constructor() {
      this.lastLatencyMs = null;
      this.lastError = null;
      this._ensureLocalSeed();
    }

    getScriptUrl() {
      const saved = (localStorage.getItem(LS_SCRIPT_URL) || "").trim();
      if (saved) return saved;
      return ((window.GAME_CONFIG && window.GAME_CONFIG.GOOGLE_SCRIPT_URL) || "").trim();
    }

    setScriptUrl(url) {
      const clean = String(url || "").trim();
      if (clean) {
        localStorage.setItem(LS_SCRIPT_URL, clean);
      } else {
        localStorage.removeItem(LS_SCRIPT_URL);
      }
    }

    isCloudMode() {
      return /^https:\/\/script\.google\.com\//.test(this.getScriptUrl());
    }

    // ---- 本機試玩資料庫初始化 ----
    _ensureLocalSeed() {
      const total = (window.GAME_CONFIG && window.GAME_CONFIG.TOTAL_SEATS) || 50;
      if (!localStorage.getItem(LS_PLAYERS)) {
        const list = [];
        for (let i = 1; i <= total; i++) {
          list.push(window.GameData.createDefaultPlayer(i));
        }
        localStorage.setItem(LS_PLAYERS, JSON.stringify(list));
      }
      if (!localStorage.getItem(LS_QUESTIONS)) {
        localStorage.setItem(LS_QUESTIONS, JSON.stringify(window.GameData.DEFAULT_QUESTIONS));
      }
      if (!localStorage.getItem(LS_CONFIG)) {
        localStorage.setItem(LS_CONFIG, JSON.stringify({
          gmPin: (window.GAME_CONFIG && window.GAME_CONFIG.DEFAULT_GM_PIN) || "9999",
          unlockAll: false
        }));
      }
    }

    _getLocalPlayers() {
      this._ensureLocalSeed();
      try {
        return JSON.parse(localStorage.getItem(LS_PLAYERS)) || [];
      } catch (e) {
        return [];
      }
    }

    _setLocalPlayers(players) {
      localStorage.setItem(LS_PLAYERS, JSON.stringify(players));
    }

    _getLocalQuestions() {
      this._ensureLocalSeed();
      try {
        const arr = JSON.parse(localStorage.getItem(LS_QUESTIONS));
        return Array.isArray(arr) && arr.length ? arr : window.GameData.DEFAULT_QUESTIONS;
      } catch (e) {
        return window.GameData.DEFAULT_QUESTIONS;
      }
    }

    _setLocalQuestions(questions) {
      localStorage.setItem(LS_QUESTIONS, JSON.stringify(questions));
    }

    _getLocalConfig() {
      this._ensureLocalSeed();
      try {
        return JSON.parse(localStorage.getItem(LS_CONFIG)) || { gmPin: "9999", unlockAll: false };
      } catch (e) {
        return { gmPin: "9999", unlockAll: false };
      }
    }

    _setLocalConfig(cfg) {
      localStorage.setItem(LS_CONFIG, JSON.stringify(cfg));
    }

    // ---- Google Apps Script 通訊核心 ----
    async _callCloud(payload) {
      const url = this.getScriptUrl();
      if (!url) throw new Error("未設定 Google Apps Script 網址");
      const t0 = performance.now();
      try {
        const res = await fetch(url, {
          method: "POST",
          // 使用 text/plain 避免 Google Apps Script 的 CORS preflight 問題
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
          redirect: "follow"
        });
        const text = await res.text();
        this.lastLatencyMs = Math.round(performance.now() - t0);
        let data;
        try {
          data = JSON.parse(text);
        } catch (err) {
          throw new Error("Google Sheets 回傳格式異常，請確認部署權限已設為「所有人」");
        }
        this.lastError = null;
        return data;
      } catch (err) {
        this.lastLatencyMs = Math.round(performance.now() - t0);
        this.lastError = err.message || "連線失敗";
        throw err;
      }
    }

    // ---- 公開 API ----
    async testConnection(customUrl) {
      const oldUrl = this.getScriptUrl();
      if (customUrl !== undefined) this.setScriptUrl(customUrl);
      try {
        const data = await this._callCloud({ action: "ping" });
        return { ok: !!data.ok, latencyMs: this.lastLatencyMs, data };
      } catch (err) {
        if (customUrl !== undefined) this.setScriptUrl(oldUrl);
        return { ok: false, latencyMs: this.lastLatencyMs, error: err.message };
      }
    }

    async getSeatsSummary() {
      if (this.isCloudMode()) {
        const res = await this._callCloud({ action: "getSeatsSummary" });
        if (!res.ok) throw new Error(res.error || "讀取座號清單失敗");
        // 遊戲目錄（關卡、怪物、裝備、卡片、技能）以程式碼 game-data.js 為唯一資料來源，
        // Google Sheets 僅供開發者檢視，以及同步 Players / Config / Questions。
        return {
          mode: "cloud",
          latencyMs: this.lastLatencyMs,
          seats: res.seats || [],
          config: res.config || { unlockAll: false }
        };
      }
      const players = this._getLocalPlayers();
      const cfg = this._getLocalConfig();
      const seats = players.map((p) => ({
        seatId: p.seatId,
        name: p.name,
        level: p.level,
        wins: p.wins || 0,
        clearedCount: (p.clearedStages || []).filter((id) => !String(id).includes("#")).length,
        appearance: p.appearance,
        equipment: p.equipment
      }));
      return {
        mode: "local",
        latencyMs: 0,
        seats,
        config: { unlockAll: !!cfg.unlockAll }
      };
    }

    async verifyPlayer(seatId, pin) {
      if (this.isCloudMode()) {
        const res = await this._callCloud({ action: "verifyPlayer", seatId: Number(seatId), pin: String(pin) });
        if (!res.ok) return { ok: false, error: res.error || "密碼不對喔！", latencyMs: this.lastLatencyMs };
        return {
          ok: true,
          player: res.player,
          questions: (res.questions && res.questions.length) ? res.questions : window.GameData.DEFAULT_QUESTIONS,
          config: res.config || { unlockAll: false },
          latencyMs: this.lastLatencyMs
        };
      }
      const players = this._getLocalPlayers();
      const found = players.find((p) => Number(p.seatId) === Number(seatId));
      if (!found) return { ok: false, error: "找不到這個座號" };
      if (String(found.pin) !== String(pin)) {
        return { ok: false, error: "密碼不對喔，請再試一次！" };
      }
      const cfg = this._getLocalConfig();
      return {
        ok: true,
        player: JSON.parse(JSON.stringify(found)),
        questions: this._getLocalQuestions(),
        config: { unlockAll: !!cfg.unlockAll },
        latencyMs: 0
      };
    }

    async savePlayer(seatId, pin, playerData) {
      playerData.updatedAt = new Date().toISOString();
      if (this.isCloudMode()) {
        const res = await this._callCloud({
          action: "savePlayer",
          seatId: Number(seatId),
          pin: String(pin),
          player: playerData
        });
        if (!res.ok) throw new Error(res.error || "雲端存檔失敗");
        return { ok: true, latencyMs: this.lastLatencyMs };
      }
      const players = this._getLocalPlayers();
      const idx = players.findIndex((p) => Number(p.seatId) === Number(seatId));
      if (idx >= 0) {
        const keptPin = players[idx].pin;
        players[idx] = { ...playerData, pin: keptPin };
        this._setLocalPlayers(players);
      }
      return { ok: true, latencyMs: 0 };
    }

    savePlayerKeepalive(seatId, pin, playerData) {
      if (!playerData) return;
      playerData.updatedAt = new Date().toISOString();
      if (this.isCloudMode()) {
        const url = this.getScriptUrl();
        if (!url) return;
        try {
          fetch(url, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              action: "savePlayer",
              seatId: Number(seatId),
              pin: String(pin),
              player: playerData
            }),
            redirect: "follow",
            keepalive: true
          }).catch(() => {});
        } catch (e) {}
        return;
      }
      const players = this._getLocalPlayers();
      const idx = players.findIndex((p) => Number(p.seatId) === Number(seatId));
      if (idx >= 0) {
        const keptPin = players[idx].pin;
        players[idx] = { ...playerData, pin: keptPin };
        this._setLocalPlayers(players);
      }
    }

    // ---- GM 最高權限 API ----
    async gmLogin(gmPin) {
      if (this.isCloudMode()) {
        const res = await this._callCloud({ action: "gmLogin", gmPin: String(gmPin) });
        if (!res.ok) return { ok: false, error: res.error || "GM 密碼錯誤" };
        return {
          ok: true,
          players: res.players || [],
          questions: (res.questions && res.questions.length) ? res.questions : window.GameData.DEFAULT_QUESTIONS,
          config: res.config || { gmPin: String(gmPin), unlockAll: false },
          latencyMs: this.lastLatencyMs
        };
      }
      const cfg = this._getLocalConfig();
      if (String(cfg.gmPin) !== String(gmPin)) {
        return { ok: false, error: "GM 密碼錯誤（試玩預設為 9999）" };
      }
      return {
        ok: true,
        players: this._getLocalPlayers(),
        questions: this._getLocalQuestions(),
        config: cfg,
        latencyMs: 0
      };
    }

    async gmUpdatePlayer(gmPin, seatId, updatedPlayer) {
      updatedPlayer.updatedAt = new Date().toISOString();
      if (this.isCloudMode()) {
        const res = await this._callCloud({
          action: "gmUpdatePlayer",
          gmPin: String(gmPin),
          seatId: Number(seatId),
          player: updatedPlayer
        });
        if (!res.ok) throw new Error(res.error || "更新玩家失敗");
        return { ok: true, latencyMs: this.lastLatencyMs };
      }
      const players = this._getLocalPlayers();
      const idx = players.findIndex((p) => Number(p.seatId) === Number(seatId));
      if (idx >= 0) {
        players[idx] = JSON.parse(JSON.stringify(updatedPlayer));
        this._setLocalPlayers(players);
      }
      return { ok: true, latencyMs: 0 };
    }

    async gmBatchSetPins(gmPin, newPin) {
      if (this.isCloudMode()) {
        const res = await this._callCloud({
          action: "gmBatchSetPins",
          gmPin: String(gmPin),
          pin: String(newPin)
        });
        if (!res.ok) throw new Error(res.error || "批次更新密碼失敗");
        return { ok: true, latencyMs: this.lastLatencyMs };
      }
      const players = this._getLocalPlayers();
      players.forEach((p) => { p.pin = String(newPin); });
      this._setLocalPlayers(players);
      return { ok: true, latencyMs: 0 };
    }

    async gmResetSeat(gmPin, seatId) {
      if (this.isCloudMode()) {
        const res = await this._callCloud({
          action: "gmResetSeat",
          gmPin: String(gmPin),
          seatId: Number(seatId)
        });
        if (!res.ok) throw new Error(res.error || "重設座號失敗");
        return { ok: true, player: res.player, latencyMs: this.lastLatencyMs };
      }
      const players = this._getLocalPlayers();
      const idx = players.findIndex((p) => Number(p.seatId) === Number(seatId));
      const oldPin = idx >= 0 ? players[idx].pin : undefined;
      const fresh = window.GameData.createDefaultPlayer(seatId, oldPin);
      if (idx >= 0) players[idx] = fresh;
      this._setLocalPlayers(players);
      return { ok: true, player: fresh, latencyMs: 0 };
    }

    async gmResetAll(gmPin) {
      if (this.isCloudMode()) {
        const res = await this._callCloud({ action: "gmResetAll", gmPin: String(gmPin) });
        if (!res.ok) throw new Error(res.error || "重設全班失敗");
        return { ok: true, players: res.players, latencyMs: this.lastLatencyMs };
      }
      const players = this._getLocalPlayers().map((p) => window.GameData.createDefaultPlayer(p.seatId, p.pin));
      this._setLocalPlayers(players);
      return { ok: true, players, latencyMs: 0 };
    }

    async gmSaveQuestions(gmPin, questions) {
      if (this.isCloudMode()) {
        const res = await this._callCloud({
          action: "gmSaveQuestions",
          gmPin: String(gmPin),
          questions
        });
        if (!res.ok) throw new Error(res.error || "儲存題庫失敗");
        return { ok: true, latencyMs: this.lastLatencyMs };
      }
      this._setLocalQuestions(questions);
      return { ok: true, latencyMs: 0 };
    }

    async gmUpdateConfig(gmPin, newConfig) {
      if (this.isCloudMode()) {
        const res = await this._callCloud({
          action: "gmUpdateConfig",
          gmPin: String(gmPin),
          config: newConfig
        });
        if (!res.ok) throw new Error(res.error || "更新系統設定失敗");
        return { ok: true, config: res.config, latencyMs: this.lastLatencyMs };
      }
      const merged = { ...this._getLocalConfig(), ...newConfig };
      this._setLocalConfig(merged);
      return { ok: true, config: merged, latencyMs: 0 };
    }
  }

  window.GameStorage = new StorageAdapter();
})();
