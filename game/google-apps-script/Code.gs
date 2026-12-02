/**
 * ============================================================
 * 小一勇者卡牌大冒險 - Google Sheets 後端 (Google Apps Script)
 * ============================================================
 * 功能：
 * - 自動建立三個分頁：Players (1~50號)、Questions (四科題庫)、Config (GM密碼與設定)
 * - 使用 LockService 防止多位同學同時存檔時互相覆蓋
 * - 密碼於後端驗證，不暴露在 GitHub 前端程式碼
 * - GM 可直接在 Google 試算表或網頁 GM 後台雙向管理所有資料
 */

var TOTAL_SEATS = 50;
var DEFAULT_PLAYER_PIN = "1234";
var DEFAULT_GM_PIN = "9999";

function doGet() {
  return jsonResponse({
    ok: true,
    service: "SiangChiu RPG Google Sheets Backend",
    hint: "Use POST JSON requests from the web game."
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(12000);
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var action = body.action || "";

    ensureSheetsInitialized();

    if (action === "ping") {
      return jsonResponse({
        ok: true,
        mode: "google_sheets",
        seats: TOTAL_SEATS,
        serverTime: new Date().toISOString()
      });
    }

    if (action === "getSeatsSummary") {
      var players = readAllPlayers();
      var cfg = readConfig();
      var seats = players.map(function (p) {
        return {
          seatId: p.seatId,
          name: p.name,
          level: p.level,
          wins: p.wins || 0,
          clearedCount: (p.clearedStages || []).length,
          appearance: p.appearance,
          equipment: p.equipment
        };
      });
      return jsonResponse({
        ok: true,
        seats: seats,
        config: { unlockAll: !!cfg.unlockAll }
      });
    }

    if (action === "verifyPlayer") {
      var seatId = Number(body.seatId);
      var pin = String(body.pin || "");
      var allPlayers = readAllPlayers();
      var target = findPlayer(allPlayers, seatId);
      if (!target) return jsonResponse({ ok: false, error: "找不到此座號" });
      if (String(target.pin) !== pin) {
        return jsonResponse({ ok: false, error: "密碼不對喔，請再試一次！" });
      }
      var config = readConfig();
      var questions = readAllQuestions();
      return jsonResponse({
        ok: true,
        player: target,
        questions: questions,
        config: { unlockAll: !!config.unlockAll }
      });
    }

    if (action === "savePlayer") {
      var sId = Number(body.seatId);
      var sPin = String(body.pin || "");
      var incoming = body.player;
      var currentList = readAllPlayers();
      var existing = findPlayer(currentList, sId);
      if (!existing) return jsonResponse({ ok: false, error: "找不到此座號" });
      if (String(existing.pin) !== sPin) {
        return jsonResponse({ ok: false, error: "密碼驗證失敗，無法存檔" });
      }
      // 保留後端密碼，不允許學生端自行篡改密碼
      incoming.seatId = sId;
      incoming.pin = existing.pin;
      incoming.updatedAt = new Date().toISOString();
      writeSinglePlayer(sId, incoming);
      return jsonResponse({ ok: true, player: incoming });
    }

    // ---- 以下為 GM 最高權限動作 ----
    var gmCfg = readConfig();
    if (String(body.gmPin || "") !== String(gmCfg.gmPin)) {
      return jsonResponse({ ok: false, error: "GM 密碼錯誤" });
    }

    if (action === "gmLogin") {
      return jsonResponse({
        ok: true,
        players: readAllPlayers(),
        questions: readAllQuestions(),
        config: gmCfg
      });
    }

    if (action === "gmUpdatePlayer") {
      var pSeat = Number(body.seatId);
      var updated = body.player;
      updated.seatId = pSeat;
      updated.updatedAt = new Date().toISOString();
      writeSinglePlayer(pSeat, updated);
      return jsonResponse({ ok: true, player: updated });
    }

    if (action === "gmBatchSetPins") {
      var newPin = String(body.pin || DEFAULT_PLAYER_PIN);
      var list = readAllPlayers();
      for (var i = 0; i < list.length; i++) {
        list[i].pin = newPin;
        list[i].updatedAt = new Date().toISOString();
      }
      writeAllPlayers(list);
      return jsonResponse({ ok: true });
    }

    if (action === "gmResetSeat") {
      var rSeat = Number(body.seatId);
      var old = findPlayer(readAllPlayers(), rSeat);
      var fresh = defaultPlayer(rSeat, old ? old.pin : DEFAULT_PLAYER_PIN);
      writeSinglePlayer(rSeat, fresh);
      return jsonResponse({ ok: true, player: fresh });
    }

    if (action === "gmResetAll") {
      var cur = readAllPlayers();
      var resetList = [];
      for (var j = 1; j <= TOTAL_SEATS; j++) {
        var found = findPlayer(cur, j);
        resetList.push(defaultPlayer(j, found ? found.pin : DEFAULT_PLAYER_PIN));
      }
      writeAllPlayers(resetList);
      return jsonResponse({ ok: true, players: resetList });
    }

    if (action === "gmSaveQuestions") {
      writeAllQuestions(body.questions || []);
      return jsonResponse({ ok: true });
    }

    if (action === "gmUpdateConfig") {
      var nextCfg = {
        gmPin: String((body.config && body.config.gmPin) || gmCfg.gmPin),
        unlockAll: !!(body.config && body.config.unlockAll)
      };
      writeConfig(nextCfg);
      return jsonResponse({ ok: true, config: nextCfg });
    }

    return jsonResponse({ ok: false, error: "未知的 action: " + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================
// 試算表初始化與讀寫工具
// ============================================================
function getSS() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSheetsInitialized() {
  var ss = getSS();

  // 1. Players 分頁
  var pSheet = ss.getSheetByName("Players");
  if (!pSheet) {
    pSheet = ss.insertSheet("Players");
    pSheet.appendRow([
      "seatId", "name", "pin", "level", "exp", "wins",
      "appearanceJson", "equipmentJson", "ownedItemsJson", "clearedStagesJson", "updatedAt"
    ]);
    var rows = [];
    for (var i = 1; i <= TOTAL_SEATS; i++) {
      rows.push(playerToRow(defaultPlayer(i, DEFAULT_PLAYER_PIN)));
    }
    pSheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
    // 將 pin 欄位強制設為純文字格式，避免 0123 變成 123
    pSheet.getRange(2, 3, TOTAL_SEATS, 1).setNumberFormat("@");
  }

  // 2. Questions 分頁
  var qSheet = ss.getSheetByName("Questions");
  if (!qSheet) {
    qSheet = ss.insertSheet("Questions");
    qSheet.appendRow(["id", "subject", "qZy", "optionsJson", "answer", "speakEn"]);
  }

  // 3. Config 分頁
  var cSheet = ss.getSheetByName("Config");
  if (!cSheet) {
    cSheet = ss.insertSheet("Config");
    cSheet.appendRow(["key", "value"]);
    cSheet.getRange(2, 1, 2, 2).setValues([
      ["gmPin", DEFAULT_GM_PIN],
      ["unlockAll", "false"]
    ]);
    cSheet.getRange(2, 2, 1, 1).setNumberFormat("@");
  }
}

function defaultPlayer(seatId, pin) {
  var hairList = ["brown", "black", "gold", "blue"];
  return {
    seatId: seatId,
    name: seatId + " 號勇者",
    pin: String(pin || DEFAULT_PLAYER_PIN),
    level: 1,
    exp: 0,
    wins: 0,
    appearance: {
      gender: seatId % 2 === 0 ? "girl" : "boy",
      hairColor: hairList[seatId % 4]
    },
    equipment: {
      weapon: "wood_sword",
      shield: "none",
      armor: "cloth_tunic",
      helmet: "none",
      cape: "none"
    },
    ownedItems: ["wood_sword", "cloth_tunic"],
    clearedStages: [],
    updatedAt: ""
  };
}

function playerToRow(p) {
  return [
    Number(p.seatId),
    String(p.name || (p.seatId + " 號勇者")),
    String(p.pin || DEFAULT_PLAYER_PIN).padStart(4, "0"),
    Number(p.level) || 1,
    Number(p.exp) || 0,
    Number(p.wins) || 0,
    JSON.stringify(p.appearance || { gender: "boy", hairColor: "brown" }),
    JSON.stringify(p.equipment || { weapon: "wood_sword", shield: "none", armor: "cloth_tunic", helmet: "none", cape: "none" }),
    JSON.stringify(p.ownedItems || ["wood_sword", "cloth_tunic"]),
    JSON.stringify(p.clearedStages || []),
    String(p.updatedAt || "")
  ];
}

function rowToPlayer(row) {
  var seatId = Number(row[0]);
  return {
    seatId: seatId,
    name: String(row[1] || (seatId + " 號勇者")),
    pin: String(row[2] === "" ? DEFAULT_PLAYER_PIN : row[2]).padStart(4, "0"),
    level: Number(row[3]) || 1,
    exp: Number(row[4]) || 0,
    wins: Number(row[5]) || 0,
    appearance: safeJson(row[6], { gender: "boy", hairColor: "brown" }),
    equipment: safeJson(row[7], { weapon: "wood_sword", shield: "none", armor: "cloth_tunic", helmet: "none", cape: "none" }),
    ownedItems: safeJson(row[8], ["wood_sword", "cloth_tunic"]),
    clearedStages: safeJson(row[9], []),
    updatedAt: String(row[10] || "")
  };
}

function readAllPlayers() {
  var sheet = getSS().getSheetByName("Players");
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, 11).getValues();
  return values.map(rowToPlayer);
}

function writeAllPlayers(players) {
  var sheet = getSS().getSheetByName("Players");
  var rows = players.map(playerToRow);
  sheet.getRange(2, 1, rows.length, 11).setValues(rows);
  sheet.getRange(2, 3, rows.length, 1).setNumberFormat("@");
}

function writeSinglePlayer(seatId, player) {
  var sheet = getSS().getSheetByName("Players");
  var rowNum = Number(seatId) + 1; // 第 1 列為表頭，seatId 1 在第 2 列
  var rowValues = playerToRow(player);
  sheet.getRange(rowNum, 1, 1, 11).setValues([rowValues]);
  sheet.getRange(rowNum, 3, 1, 1).setNumberFormat("@");
}

function findPlayer(players, seatId) {
  for (var i = 0; i < players.length; i++) {
    if (Number(players[i].seatId) === Number(seatId)) return players[i];
  }
  return null;
}

function readAllQuestions() {
  var sheet = getSS().getSheetByName("Questions");
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
  return values
    .filter(function (r) { return r[0] && r[2]; })
    .map(function (r) {
      return {
        id: String(r[0]),
        subject: String(r[1] || "chinese"),
        qZy: String(r[2]),
        optionsZy: safeJson(r[3], ["A", "B", "C"]),
        answer: Number(r[4]) || 0,
        speakEn: String(r[5] || "")
      };
    });
}

function writeAllQuestions(questions) {
  var sheet = getSS().getSheetByName("Questions");
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, 6).clearContent();
  }
  if (!questions || !questions.length) return;
  var rows = questions.map(function (q, idx) {
    return [
      String(q.id || ("q_" + (idx + 1))),
      String(q.subject || "chinese"),
      String(q.qZy || ""),
      JSON.stringify(q.optionsZy || []),
      Number(q.answer) || 0,
      String(q.speakEn || "")
    ];
  });
  sheet.getRange(2, 1, rows.length, 6).setValues(rows);
}

function readConfig() {
  var sheet = getSS().getSheetByName("Config");
  var lastRow = sheet.getLastRow();
  var cfg = { gmPin: DEFAULT_GM_PIN, unlockAll: false };
  if (lastRow < 2) return cfg;
  var values = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  for (var i = 0; i < values.length; i++) {
    var k = String(values[i][0] || "");
    var v = values[i][1];
    if (k === "gmPin") cfg.gmPin = String(v || DEFAULT_GM_PIN).padStart(4, "0");
    if (k === "unlockAll") cfg.unlockAll = String(v).toLowerCase() === "true";
  }
  return cfg;
}

function writeConfig(cfg) {
  var sheet = getSS().getSheetByName("Config");
  sheet.getRange(2, 1, 2, 2).setValues([
    ["gmPin", String(cfg.gmPin || DEFAULT_GM_PIN).padStart(4, "0")],
    ["unlockAll", cfg.unlockAll ? "true" : "false"]
  ]);
  sheet.getRange(2, 2, 1, 1).setNumberFormat("@");
}

function safeJson(str, fallback) {
  try {
    if (!str) return fallback;
    return JSON.parse(str);
  } catch (e) {
    return fallback;
  }
}
