/**
 * ============================================================
 * 小一勇者卡牌大冒險 - Google Sheets 7 分頁圖文驅動後端 (Apps Script)
 * ============================================================
 * 自動建立並美化 7 張可維護資料表（含 =IMAGE() 圖片預覽公式）：
 * 1. Players   : 1~50 號學生座號、密碼、等級、紙娃娃裝備與通關進度
 * 2. Config    : GM 密碼與全域設定
 * 3. Worlds    : 5 大冒險世界（國文、英文、數學、自然、魔王城堡）
 * 4. Monsters  : 14 隻怪獸與大魔王（含數值、掉落裝備與圖片預覽）
 * 5. Equipment : 22 件紙娃娃裝備（含圖示預覽與角色疊圖預覽）
 * 6. Cards     : 6 張戰鬥卡牌（含威力公式與卡面圖預覽）
 * 7. Questions : 40 題小一四科題庫（純欄位 opt1/opt2/opt3 + 選填題目圖片預覽）
 */

var TOTAL_SEATS = 50;
var DEFAULT_PLAYER_PIN = "1234";
var DEFAULT_GM_PIN = "9999";
var ASSET_BASE_URL = "https://jhih-huei.github.io/SiangChiu/game/assets";

/**
 * 打開試算表時自動新增上方「🎮 勇者遊戲工具」選單
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("🎮 勇者遊戲工具")
      .addItem("✨ 一鍵建立／補齊 7 張資料表（含預設圖文）", "setupAllSheets")
      .addToUi();
  } catch (e) {}
}

/**
 * 可直接在 Apps Script 編輯器選取此函式按「執行」，立刻建好 7 張表供逐一檢查！
 */
function setupAllSheets() {
  ensureSheetsInitialized();
  try {
    SpreadsheetApp.getUi().alert("✅ 已完成 7 張遊戲資料表建立與預設圖文填入（Players, Config, Worlds, Monsters, Equipment, Cards, Questions）！");
  } catch (e) {}
}

function doGet() {
  return jsonResponse({
    ok: true,
    service: "SiangChiu RPG 7-Sheet Data+Image Backend",
    sheets: ["Players", "Config", "Worlds", "Monsters", "Equipment", "Cards", "Questions"]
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
        sheets: ["Players", "Config", "Worlds", "Monsters", "Equipment", "Cards", "Questions"],
        serverTime: new Date().toISOString()
      });
    }

    if (action === "getSeatsSummary") {
      var players = readAllPlayers();
      var cfg = readConfig();
      var catalog = readFullCatalog();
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
        config: { unlockAll: !!cfg.unlockAll },
        catalog: catalog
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
      return jsonResponse({
        ok: true,
        player: target,
        questions: readAllQuestions(),
        catalog: readFullCatalog(),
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
      incoming.seatId = sId;
      incoming.pin = existing.pin;
      incoming.updatedAt = new Date().toISOString();
      writeSinglePlayer(sId, incoming);
      return jsonResponse({ ok: true, player: incoming });
    }

    // ---- GM 最高權限動作 ----
    var gmCfg = readConfig();
    if (String(body.gmPin || "") !== String(gmCfg.gmPin)) {
      return jsonResponse({ ok: false, error: "GM 密碼錯誤" });
    }

    if (action === "gmLogin") {
      return jsonResponse({
        ok: true,
        players: readAllPlayers(),
        questions: readAllQuestions(),
        catalog: readFullCatalog(),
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

function getSS() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function styleHeader(sheet, colCount) {
  sheet.setFrozenRows(1);
  var rng = sheet.getRange(1, 1, 1, colCount);
  rng.setBackground("#192b52").setFontColor("#f5c542").setFontWeight("bold").setVerticalAlignment("middle");
  sheet.setRowHeight(1, 34);
}

// ============================================================
// 初始化 7 張資料表（若已存在則保留使用者的修改不覆蓋）
// ============================================================
function ensureSheetsInitialized() {
  var ss = getSS();

  // 1. Players
  var pSheet = ss.getSheetByName("Players");
  if (!pSheet) {
    pSheet = ss.insertSheet("Players");
    var pHeaders = [
      "seatId", "name", "pin", "level", "exp", "wins",
      "appearanceJson", "equipmentJson", "ownedItemsJson", "clearedStagesJson", "updatedAt"
    ];
    pSheet.getRange(1, 1, 1, pHeaders.length).setValues([pHeaders]);
    styleHeader(pSheet, pHeaders.length);
    var pRows = [];
    for (var i = 1; i <= TOTAL_SEATS; i++) {
      pRows.push(playerToRow(defaultPlayer(i, DEFAULT_PLAYER_PIN)));
    }
    pSheet.getRange(2, 1, pRows.length, pHeaders.length).setValues(pRows);
    pSheet.getRange(2, 3, TOTAL_SEATS, 1).setNumberFormat("@");
  }

  // 2. Config
  var cSheet = ss.getSheetByName("Config");
  if (!cSheet) {
    cSheet = ss.insertSheet("Config");
    cSheet.getRange(1, 1, 1, 2).setValues([["key", "value"]]);
    styleHeader(cSheet, 2);
    cSheet.getRange(2, 1, 3, 2).setValues([
      ["gmPin", DEFAULT_GM_PIN],
      ["unlockAll", "false"],
      ["assetBaseUrl", ASSET_BASE_URL]
    ]);
    cSheet.getRange(2, 2, 1, 1).setNumberFormat("@");
    cSheet.setColumnWidth(1, 140);
    cSheet.setColumnWidth(2, 360);
  }

  // 3. Worlds
  var wSheet = ss.getSheetByName("Worlds");
  if (!wSheet) {
    wSheet = ss.insertSheet("Worlds");
    var wHeaders = ["id", "subject", "icon", "theme", "nameZy", "subtitleZy", "requiresBosses"];
    wSheet.getRange(1, 1, 1, wHeaders.length).setValues([wHeaders]);
    styleHeader(wSheet, wHeaders.length);
    var wRows = seedWorldsRows();
    wSheet.getRange(2, 1, wRows.length, wHeaders.length).setValues(wRows);
    wSheet.setColumnWidth(5, 220);
    wSheet.setColumnWidth(6, 280);
  }

  // 4. Monsters（含圖片網址 + =IMAGE() 預覽欄）
  var mSheet = ss.getSheetByName("Monsters");
  if (!mSheet) {
    mSheet = ss.insertSheet("Monsters");
    var mHeaders = [
      "id", "worldId", "order", "isBoss", "isFinalBoss", "nameZy", "monsterId",
      "hp", "atk", "exp", "dropItem", "extraDrops", "introZy", "spriteUrl", "imagePreview"
    ];
    mSheet.getRange(1, 1, 1, mHeaders.length).setValues([mHeaders]);
    styleHeader(mSheet, mHeaders.length);
    var mRows = seedMonstersRows();
    mSheet.getRange(2, 1, mRows.length, mHeaders.length).setValues(mRows);
    mSheet.setRowHeights(2, mRows.length, 72);
    mSheet.setColumnWidth(6, 210);
    mSheet.setColumnWidth(13, 280);
    mSheet.setColumnWidth(14, 300);
    mSheet.setColumnWidth(15, 86);
  }

  // 5. Equipment（含圖示網址 + 預覽 + 紙娃娃疊圖網址 + 預覽）
  var eSheet = ss.getSheetByName("Equipment");
  if (!eSheet) {
    eSheet = ss.insertSheet("Equipment");
    var eHeaders = [
      "id", "slot", "nameZy", "atk", "def", "hp", "bonusCard", "starter", "descZy",
      "iconUrl", "iconPreview", "dollLayerUrl", "dollPreview"
    ];
    eSheet.getRange(1, 1, 1, eHeaders.length).setValues([eHeaders]);
    styleHeader(eSheet, eHeaders.length);
    var eRows = seedEquipmentRows();
    eSheet.getRange(2, 1, eRows.length, eHeaders.length).setValues(eRows);
    eSheet.setRowHeights(2, eRows.length, 68);
    eSheet.setColumnWidth(3, 210);
    eSheet.setColumnWidth(9, 250);
    eSheet.setColumnWidth(10, 290);
    eSheet.setColumnWidth(11, 80);
    eSheet.setColumnWidth(12, 290);
    eSheet.setColumnWidth(13, 80);
  }

  // 6. Cards（含卡面圖網址 + =IMAGE() 預覽欄）
  var cardSheet = ss.getSheetByName("Cards");
  if (!cardSheet) {
    cardSheet = ss.insertSheet("Cards");
    var cardHeaders = [
      "id", "nameZy", "type", "art", "sfx", "color",
      "basePower", "atkScale", "baseShield", "defScale", "chipDamage", "baseHeal", "hpScale",
      "descZy", "artUrl", "artPreview"
    ];
    cardSheet.getRange(1, 1, 1, cardHeaders.length).setValues([cardHeaders]);
    styleHeader(cardSheet, cardHeaders.length);
    var cardRows = seedCardsRows();
    cardSheet.getRange(2, 1, cardRows.length, cardHeaders.length).setValues(cardRows);
    cardSheet.setRowHeights(2, cardRows.length, 68);
    cardSheet.setColumnWidth(2, 190);
    cardSheet.setColumnWidth(14, 260);
    cardSheet.setColumnWidth(15, 290);
    cardSheet.setColumnWidth(16, 80);
  }

  // 7. Questions（好維護純欄位 + 選填題目附圖預覽）
  var qSheet = ss.getSheetByName("Questions");
  if (!qSheet) {
    qSheet = ss.insertSheet("Questions");
    var qHeaders = ["id", "subject", "qZy", "opt1", "opt2", "opt3", "answer(1~3)", "speakEn", "qImageUrl", "qImagePreview"];
    qSheet.getRange(1, 1, 1, qHeaders.length).setValues([qHeaders]);
    styleHeader(qSheet, qHeaders.length);
    var qRows = seedQuestionsRows();
    qSheet.getRange(2, 1, qRows.length, qHeaders.length).setValues(qRows);
    qSheet.setColumnWidth(3, 320);
    qSheet.setColumnWidth(4, 140);
    qSheet.setColumnWidth(5, 140);
    qSheet.setColumnWidth(6, 140);
    qSheet.setColumnWidth(9, 240);
    qSheet.setColumnWidth(10, 80);
  }
}

// ============================================================
// 讀取完整遊戲設定資料 (Catalog)
// ============================================================
function readFullCatalog() {
  return {
    worlds: readWorlds(),
    monsters: readMonsters(),
    equipment: readEquipment(),
    cards: readCards()
  };
}

function readWorlds() {
  var sheet = getSS().getSheetByName("Worlds");
  if (!sheet || sheet.getLastRow() < 2) return [];
  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 7).getValues();
  return vals.filter(function (r) { return r[0]; }).map(function (r) {
    var req = String(r[6] || "").trim();
    return {
      id: String(r[0]),
      subject: String(r[1] || "chinese"),
      icon: String(r[2] || "🗺️"),
      theme: String(r[3] || "forest"),
      nameZy: String(r[4] || r[0]),
      subtitleZy: String(r[5] || ""),
      requiresBosses: req ? req.split(",").map(function (s) { return s.trim(); }).filter(Boolean) : []
    };
  });
}

function readMonsters() {
  var sheet = getSS().getSheetByName("Monsters");
  if (!sheet || sheet.getLastRow() < 2) return [];
  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 14).getValues();
  return vals.filter(function (r) { return r[0] && r[1]; }).map(function (r) {
    var extras = String(r[11] || "").trim();
    return {
      id: String(r[0]),
      worldId: String(r[1]),
      order: Number(r[2]) || 1,
      isBoss: String(r[3]).toLowerCase() === "true",
      isFinalBoss: String(r[4]).toLowerCase() === "true",
      nameZy: String(r[5] || r[0]),
      monsterId: String(r[6] || r[0]),
      hp: Number(r[7]) || 20,
      atk: Number(r[8]) || 4,
      exp: Number(r[9]) || 15,
      dropItem: String(r[10] || "").trim(),
      extraDrops: extras ? extras.split(",").map(function (s) { return s.trim(); }).filter(Boolean) : [],
      introZy: String(r[12] || ""),
      spriteUrl: String(r[13] || "").trim()
    };
  });
}

function readEquipment() {
  var sheet = getSS().getSheetByName("Equipment");
  if (!sheet || sheet.getLastRow() < 2) return [];
  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 12).getValues();
  return vals.filter(function (r) { return r[0] && r[1]; }).map(function (r) {
    return {
      id: String(r[0]),
      slot: String(r[1]),
      nameZy: String(r[2] || r[0]),
      atk: Number(r[3]) || 0,
      def: Number(r[4]) || 0,
      hp: Number(r[5]) || 0,
      bonusCard: String(r[6] || "").trim(),
      starter: String(r[7]).toLowerCase() === "true",
      descZy: String(r[8] || ""),
      iconUrl: String(r[9] || "").trim(),
      dollLayerUrl: String(r[11] || "").trim()
    };
  });
}

function readCards() {
  var sheet = getSS().getSheetByName("Cards");
  if (!sheet || sheet.getLastRow() < 2) return [];
  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 15).getValues();
  return vals.filter(function (r) { return r[0]; }).map(function (r) {
    return {
      id: String(r[0]),
      nameZy: String(r[1] || r[0]),
      type: String(r[2] || "attack"),
      art: String(r[3] || "slash"),
      sfx: String(r[4] || "slash"),
      color: String(r[5] || "red"),
      basePower: Number(r[6]) || 0,
      atkScale: Number(r[7]) || 1,
      baseShield: Number(r[8]) || 0,
      defScale: Number(r[9]) || 1,
      chipDamage: Number(r[10]) || 0,
      baseHeal: Number(r[11]) || 0,
      hpScale: Number(r[12]) || 0.2,
      descZy: String(r[13] || ""),
      artUrl: String(r[14] || "").trim()
    };
  });
}

// ============================================================
// Players / Questions / Config 讀寫工具
// ============================================================
function defaultPlayer(seatId, pin) {
  var hairList = ["brown", "black", "gold", "blue"];
  var styleList = ["short", "long", "twintails"];
  return {
    seatId: seatId,
    name: seatId + " 號勇者",
    pin: String(pin || DEFAULT_PLAYER_PIN),
    level: 1,
    exp: 0,
    wins: 0,
    appearance: { hairStyle: styleList[seatId % 3], hairColor: hairList[seatId % 4] },
    equipment: { weapon: "wood_sword", shield: "none", armor: "cloth_tunic", helmet: "none", cape: "none" },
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
    JSON.stringify(p.appearance || { hairStyle: "short", hairColor: "brown" }),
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
    appearance: safeJson(row[6], { hairStyle: "short", hairColor: "brown" }),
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
  return sheet.getRange(2, 1, lastRow - 1, 11).getValues().map(rowToPlayer);
}

function writeAllPlayers(players) {
  var sheet = getSS().getSheetByName("Players");
  var rows = players.map(playerToRow);
  sheet.getRange(2, 1, rows.length, 11).setValues(rows);
  sheet.getRange(2, 3, rows.length, 1).setNumberFormat("@");
}

function writeSinglePlayer(seatId, player) {
  var sheet = getSS().getSheetByName("Players");
  var rowNum = Number(seatId) + 1;
  sheet.getRange(rowNum, 1, 1, 11).setValues([playerToRow(player)]);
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
  if (!sheet || sheet.getLastRow() < 2) return [];
  var cols = Math.min(sheet.getLastColumn(), 9);
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, cols).getValues();
  return values
    .filter(function (r) { return r[0] && r[2]; })
    .map(function (r) {
      // 相容舊版 optionsJson 或新版 opt1/opt2/opt3
      if (cols <= 6) {
        return {
          id: String(r[0]),
          subject: String(r[1] || "chinese"),
          qZy: String(r[2]),
          optionsZy: safeJson(r[3], ["A", "B", "C"]),
          answer: Number(r[4]) || 0,
          speakEn: String(r[5] || ""),
          qImageUrl: ""
        };
      }
      var ansNum = Number(r[6]);
      var zeroIdx = (ansNum >= 1 && ansNum <= 3) ? ansNum - 1 : 0;
      return {
        id: String(r[0]),
        subject: String(r[1] || "chinese"),
        qZy: String(r[2]),
        optionsZy: [String(r[3] || ""), String(r[4] || ""), String(r[5] || "")],
        answer: zeroIdx,
        speakEn: String(r[7] || ""),
        qImageUrl: String(r[8] || "").trim()
      };
    });
}

function writeAllQuestions(questions) {
  var sheet = getSS().getSheetByName("Questions");
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, 10).clearContent();
  }
  if (!questions || !questions.length) return;
  var rows = questions.map(function (q, idx) {
    var rowNum = idx + 2;
    var opts = q.optionsZy || ["", "", ""];
    return [
      String(q.id || ("q_" + (idx + 1))),
      String(q.subject || "chinese"),
      String(q.qZy || ""),
      String(opts[0] || ""),
      String(opts[1] || ""),
      String(opts[2] || ""),
      (Number(q.answer) || 0) + 1,
      String(q.speakEn || ""),
      String(q.qImageUrl || ""),
      '=IF(I' + rowNum + '="","",IMAGE(I' + rowNum + ',1))'
    ];
  });
  sheet.getRange(2, 1, rows.length, 10).setValues(rows);
}

function readConfig() {
  var sheet = getSS().getSheetByName("Config");
  var cfg = { gmPin: DEFAULT_GM_PIN, unlockAll: false };
  if (!sheet || sheet.getLastRow() < 2) return cfg;
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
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
  try { return str ? JSON.parse(str) : fallback; } catch (e) { return fallback; }
}

// ============================================================
// 預設種子資料（與前端 Beta 完全同步，含 GitHub Pages 圖片網址與 =IMAGE() 公式）
// ============================================================
function seedWorldsRows() {
  return [
    ["chinese", "chinese", "📖", "forest",  "國[ㄍㄨㄛˊ]文[ㄨㄣˊ]森[ㄙㄣ]林[ㄌㄧㄣˊ]", "注[ㄓㄨˋ]音[ㄧㄣ]與[ㄩˇ]認[ㄖㄣˋ]字[ㄗˋ]大[ㄉㄚˋ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]", ""],
    ["english", "english", "🔤", "meadow",  "英[ㄧㄥ]文[ㄨㄣˊ]草[ㄘㄠˇ]原[ㄩㄢˊ]", "A B C 單[ㄉㄢ]字[ㄗˋ]探[ㄊㄢˋ]險[ㄒㄧㄢˇ]", ""],
    ["math",    "math",    "🔢", "volcano", "數[ㄕㄨˋ]學[ㄒㄩㄝˊ]火[ㄏㄨㄛˇ]山[ㄕㄢ]", "加[ㄐㄧㄚ]減[ㄐㄧㄢˇ]算[ㄙㄨㄢˋ]數[ㄕㄨˋ]大[ㄉㄚˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]", ""],
    ["science", "science", "🌿", "coast",   "自[ㄗˋ]然[ㄖㄢˊ]海[ㄏㄞˇ]岸[ㄢˋ]", "動[ㄉㄨㄥˋ]植[ㄓˊ]物[ㄨˋ]與[ㄩˇ]生[ㄕㄥ]活[ㄏㄨㄛˊ]小[ㄒㄧㄠˇ]百[ㄅㄞˇ]科[ㄎㄜ]", ""],
    ["castle",  "mixed",   "👑", "castle",  "魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]堡[ㄅㄠˇ]", "四[ㄙˋ]科[ㄎㄜ]綜[ㄗㄨㄥˋ]合[ㄏㄜˊ]最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]決[ㄐㄩㄝˊ]戰[ㄓㄢˋ]！", "zh_3,en_3,ma_3,sc_3"]
  ];
}

function seedMonstersRows() {
  var list = [
    ["zh_1", "chinese", 1, false, false, "錯[ㄘㄨㄛˋ]字[ㄗˋ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]", "slime_zh", 20, 4, 18, "wood_shield", "", "軟[ㄖㄨㄢˇ]綿[ㄇㄧㄢˊ]綿[ㄇㄧㄢˊ]的[˙ㄉㄜ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]擋[ㄉㄤˇ]住[ㄓㄨˋ]了[˙ㄌㄜ]路[ㄌㄨˋ]！"],
    ["zh_2", "chinese", 2, false, false, "注[ㄓㄨˋ]音[ㄧㄣ]小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]", "bat_zh", 30, 6, 26, "red_bandana", "", "愛[ㄞˋ]搗[ㄉㄠˇ]蛋[ㄉㄢˋ]的[˙ㄉㄜ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]飛[ㄈㄟ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"],
    ["zh_3", "chinese", 3, true,  false, "文[ㄨㄣˊ]字[ㄗˋ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]", "golem_zh", 46, 8, 42, "iron_sword", "", "森[ㄙㄣ]林[ㄌㄧㄣˊ]頭[ㄊㄡˊ]目[ㄇㄨˋ]出[ㄔㄨ]現[ㄒㄧㄢˋ]了[˙ㄌㄜ]！答[ㄉㄚˊ]對[ㄉㄨㄟˋ]國[ㄍㄨㄛˊ]文[ㄨㄣˊ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]！"],
    ["en_1", "english", 1, false, false, "字[ㄗˋ]母[ㄇㄨˇ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]", "slime_en", 22, 5, 20, "leather_vest", "", "黃[ㄏㄨㄤˊ]澄[ㄔㄥˊ]澄[ㄔㄥˊ]的[˙ㄉㄜ]字[ㄗˋ]母[ㄇㄨˇ]怪[ㄍㄨㄞˋ]跳[ㄊㄧㄠˋ]出[ㄔㄨ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["en_2", "english", 2, false, false, "單[ㄉㄢ]字[ㄗˋ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]", "fox_en", 34, 7, 30, "straw_hat", "", "機[ㄐㄧ]靈[ㄌㄧㄥˊ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]要[ㄧㄠˋ]考[ㄎㄠˇ]你[ㄋㄧˇ]英[ㄧㄥ]文[ㄨㄣˊ]喔[ㄛ]！"],
    ["en_3", "english", 3, true,  false, "ABC 貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]王[ㄨㄤˊ]", "owl_en", 50, 9, 48, "red_cape", "", "草[ㄘㄠˇ]原[ㄩㄢˊ]頭[ㄊㄡˊ]目[ㄇㄨˋ]展[ㄓㄢˇ]開[ㄎㄞ]翅[ㄔˋ]膀[ㄅㄤˇ]！準[ㄓㄨㄣˇ]備[ㄅㄟˋ]迎[ㄧㄥˊ]戰[ㄓㄢˋ]！"],
    ["ma_1", "math",    1, false, false, "加[ㄐㄧㄚ]法[ㄈㄚˇ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]", "dragon_math", 26, 6, 24, "iron_shield", "", "噴[ㄆㄣ]著[˙ㄓㄜ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]花[ㄏㄨㄚ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["ma_2", "math",    2, false, false, "減[ㄐㄧㄢˇ]法[ㄈㄚˇ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]", "rock_math", 38, 8, 34, "iron_helm", "", "硬[ㄧㄥˋ]邦[ㄅㄤ]邦[ㄅㄤ]的[˙ㄉㄜ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]滾[ㄍㄨㄣˇ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["ma_3", "math",    3, true,  false, "數[ㄕㄨˋ]字[ㄗˋ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]王[ㄨㄤˊ]", "lava_math", 58, 10, 55, "flame_sword", "", "火[ㄏㄨㄛˇ]山[ㄕㄢ]頭[ㄊㄡˊ]目[ㄇㄨˋ]降[ㄐㄧㄤˋ]臨[ㄌㄧㄣˊ]！打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]拿[ㄋㄚˊ]烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]大[ㄉㄚˋ]劍[ㄐㄧㄢˋ]！"],
    ["sc_1", "science", 1, false, false, "泡[ㄆㄠˋ]泡[ㄆㄠˋ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]", "crab_sci", 28, 6, 26, "silver_armor", "", "吐[ㄊㄨˇ]著[˙ㄓㄜ]泡[ㄆㄠˋ]泡[ㄆㄠˋ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]橫[ㄏㄥˊ]著[˙ㄓㄜ]走[ㄗㄡˇ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"],
    ["sc_2", "science", 2, false, false, "雷[ㄌㄟˊ]雲[ㄩㄣˊ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]", "jelly_sci", 40, 8, 36, "wizard_hat", "", "閃[ㄕㄢˇ]著[˙ㄓㄜ]藍[ㄌㄢˊ]光[ㄍㄨㄤ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]飄[ㄆㄧㄠ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["sc_3", "science", 3, true,  false, "四[ㄙˋ]季[ㄐㄧˋ]大[ㄉㄚˋ]樹[ㄕㄨˋ]精[ㄐㄧㄥ]", "tree_sci", 62, 11, 60, "thunder_wand", "", "海[ㄏㄞˇ]岸[ㄢˋ]守[ㄕㄡˇ]護[ㄏㄨˋ]神[ㄕㄣˊ]樹[ㄕㄨˋ]考[ㄎㄠˇ]驗[ㄧㄢˋ]你[ㄋㄧˇ]的[˙ㄉㄜ]自[ㄗˋ]然[ㄖㄢˊ]知[ㄓ]識[ㄕˋ]！"],
    ["boss_1", "castle", 1, true, false, "暗[ㄢˋ]黑[ㄏㄟ]騎[ㄑㄧˊ]士[ㄕˋ]", "knight_boss", 75, 12, 75, "holy_shield", "star_robe,star_cape", "魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]的[˙ㄉㄜ]守[ㄕㄡˇ]門[ㄇㄣˊ]騎[ㄑㄧˊ]士[ㄕˋ]擋[ㄉㄤˇ]住[ㄓㄨˋ]去[ㄑㄩˋ]路[ㄌㄨˋ]！"],
    ["boss_final", "castle", 2, true, true, "暗[ㄢˋ]黑[ㄏㄟ]題[ㄊㄧˊ]庫[ㄎㄨˋ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]", "demon_king", 100, 14, 120, "gold_crown", "star_blade,dragon_armor,rainbow_shield,gold_wings", "最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]現[ㄒㄧㄢˋ]身[ㄕㄣ]！小[ㄒㄧㄠˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]，用[ㄩㄥˋ]智[ㄓˋ]慧[ㄏㄨㄟˋ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]吧[˙ㄅㄚ]！"]
  ];
  return list.map(function (row, idx) {
    var rNum = idx + 2;
    var url = ASSET_BASE_URL + "/monsters/" + row[6] + ".png";
    return row.concat([url, '=IF(N' + rNum + '="","",IMAGE(N' + rNum + ',1))']);
  });
}

function seedEquipmentRows() {
  var list = [
    ["wood_sword",     "weapon", "木[ㄇㄨˋ]頭[˙ㄊㄡ]小[ㄒㄧㄠˇ]劍[ㄐㄧㄢˋ]", 2, 0, 0, "", true,  "新[ㄒㄧㄣ]手[ㄕㄡˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]的[˙ㄉㄜ]第[ㄉㄧˋ]一[ㄧ]把[ㄅㄚˇ]劍[ㄐㄧㄢˋ]"],
    ["iron_sword",     "weapon", "亮[ㄌㄧㄤˋ]晶[ㄐㄧㄥ]晶[ㄐㄧㄥ]鐵[ㄊㄧㄝˇ]劍[ㄐㄧㄢˋ]", 5, 0, 0, "", false, "攻[ㄍㄨㄥ]擊[ㄐㄧˊ]力[ㄌㄧˋ]變[ㄅㄧㄢˋ]強[ㄑㄧㄤˊ]了[˙ㄌㄜ]！"],
    ["flame_sword",    "weapon", "烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]大[ㄉㄚˋ]劍[ㄐㄧㄢˋ]", 8, 0, 5, "fireball", false, "帶[ㄉㄞˋ]著[˙ㄓㄜ]火[ㄏㄨㄛˇ]焰[ㄧㄢˋ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]的[˙ㄉㄜ]神[ㄕㄣˊ]劍[ㄐㄧㄢˋ]"],
    ["thunder_wand",   "weapon", "閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]魔[ㄇㄛˊ]法[ㄈㄚˇ]杖[ㄓㄤˋ]", 10, 1, 5, "thunder", false, "召[ㄓㄠˋ]喚[ㄏㄨㄢˋ]閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"],
    ["star_blade",     "weapon", "星[ㄒㄧㄥ]辰[ㄔㄣˊ]聖[ㄕㄥˋ]劍[ㄐㄧㄢˋ]", 14, 2, 10, "star_burst", false, "打[ㄉㄚˇ]敗[ㄅㄞˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]傳[ㄔㄨㄢˊ]說[ㄕㄨㄛ]聖[ㄕㄥˋ]劍[ㄐㄧㄢˋ]！"],
    ["wood_shield",    "shield", "小[ㄒㄧㄠˇ]木[ㄇㄨˋ]盾[ㄉㄨㄣˋ]", 0, 2, 4, "", false, "擋[ㄉㄤˇ]住[ㄓㄨˋ]小[ㄒㄧㄠˇ]怪[ㄍㄨㄞˋ]物[ㄨˋ]的[˙ㄉㄜ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]"],
    ["iron_shield",    "shield", "騎[ㄑㄧˊ]士[ㄕˋ]鐵[ㄊㄧㄝˇ]盾[ㄉㄨㄣˋ]", 0, 4, 8, "", false, "非[ㄈㄟ]常[ㄔㄤˊ]堅[ㄐㄧㄢ]固[ㄍㄨˋ]的[˙ㄉㄜ]銀[ㄧㄣˊ]色[ㄙㄜˋ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]"],
    ["holy_shield",    "shield", "聖[ㄕㄥˋ]光[ㄍㄨㄤ]黃[ㄏㄨㄤˊ]金[ㄐㄧㄣ]盾[ㄉㄨㄣˋ]", 1, 6, 12, "", false, "閃[ㄕㄢˇ]耀[ㄧㄠˋ]金[ㄐㄧㄣ]光[ㄍㄨㄤ]保[ㄅㄠˇ]護[ㄏㄨˋ]勇[ㄩㄥˇ]者[ㄓㄜˇ]"],
    ["rainbow_shield", "shield", "彩[ㄘㄞˇ]虹[ㄏㄨㄥˊ]星[ㄒㄧㄥ]盾[ㄉㄨㄣˋ]", 2, 8, 16, "", false, "七[ㄑㄧ]彩[ㄘㄞˇ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]守[ㄕㄡˇ]護[ㄏㄨˋ]全[ㄑㄩㄢˊ]身[ㄕㄣ]！"],
    ["cloth_tunic",    "armor",  "勇[ㄩㄥˇ]者[ㄓㄜˇ]布[ㄅㄨˋ]衣[ㄧ]", 0, 1, 5, "", true,  "舒[ㄕㄨ]服[ㄈㄨˊ]又[ㄧㄡˋ]好[ㄏㄠˇ]跑[ㄆㄠˇ]跳[ㄊㄧㄠˋ]的[˙ㄉㄜ]衣[ㄧ]服[ㄈㄨˊ]"],
    ["leather_vest",   "armor",  "森[ㄙㄣ]林[ㄌㄧㄣˊ]皮[ㄆㄧˊ]甲[ㄐㄧㄚˇ]", 1, 2, 10, "", false, "冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]家[ㄐㄧㄚ]喜[ㄒㄧˇ]歡[ㄏㄨㄢ]穿[ㄔㄨㄢ]的[˙ㄉㄜ]皮[ㄆㄧˊ]背[ㄅㄟˋ]心[ㄒㄧㄣ]"],
    ["silver_armor",   "armor",  "白[ㄅㄞˊ]銀[ㄧㄣˊ]鎧[ㄎㄞˇ]甲[ㄐㄧㄚˇ]", 1, 4, 16, "", false, "亮[ㄌㄧㄤˋ]閃[ㄕㄢˇ]閃[ㄕㄢˇ]的[˙ㄉㄜ]騎[ㄑㄧˊ]士[ㄕˋ]盔[ㄎㄨㄟ]甲[ㄐㄧㄚˇ]"],
    ["star_robe",      "armor",  "星[ㄒㄧㄥ]辰[ㄔㄣˊ]魔[ㄇㄛˊ]法[ㄈㄚˇ]袍[ㄆㄠˊ]", 3, 4, 18, "", false, "繡[ㄒㄧㄡˋ]滿[ㄇㄢˇ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]的[˙ㄉㄜ]神[ㄕㄣˊ]奇[ㄑㄧˊ]長[ㄔㄤˊ]袍[ㄆㄠˊ]"],
    ["dragon_armor",   "armor",  "紅[ㄏㄨㄥˊ]龍[ㄌㄨㄥˊ]神[ㄕㄣˊ]甲[ㄐㄧㄚˇ]", 4, 7, 25, "", false, "最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]勇[ㄩㄥˇ]者[ㄓㄜˇ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]的[˙ㄉㄜ]龍[ㄌㄨㄥˊ]鱗[ㄌㄧㄣˊ]甲[ㄐㄧㄚˇ]"],
    ["red_bandana",    "helmet", "熱[ㄖㄜˋ]血[ㄒㄧㄝˇ]紅[ㄏㄨㄥˊ]頭[ㄊㄡˊ]巾[ㄐㄧㄣ]", 2, 1, 4, "", false, "戴[ㄉㄞˋ]上[ㄕㄤˋ]就[ㄐㄧㄡˋ]充[ㄔㄨㄥ]滿[ㄇㄢˇ]勇[ㄩㄥˇ]氣[ㄑㄧˋ]！"],
    ["straw_hat",      "helmet", "冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]草[ㄘㄠˇ]帽[ㄇㄠˋ]", 1, 2, 8, "", false, "在[ㄗㄞˋ]草[ㄘㄠˇ]原[ㄩㄢˊ]探[ㄊㄢˋ]險[ㄒㄧㄢˇ]最[ㄗㄨㄟˋ]棒[ㄅㄤˋ]的[˙ㄉㄜ]帽[ㄇㄠˋ]子[˙ㄗ]"],
    ["iron_helm",      "helmet", "騎[ㄑㄧˊ]士[ㄕˋ]頭[ㄊㄡˊ]盔[ㄎㄨㄟ]", 2, 4, 10, "", false, "保[ㄅㄠˇ]護[ㄏㄨˋ]腦[ㄋㄠˇ]袋[ㄉㄞˋ]不[ㄅㄨˋ]受[ㄕㄡˋ]傷[ㄕㄤ]"],
    ["wizard_hat",     "helmet", "星[ㄒㄧㄥ]空[ㄎㄨㄥ]魔[ㄇㄛˊ]法[ㄈㄚˇ]帽[ㄇㄠˋ]", 4, 3, 12, "", false, "戴[ㄉㄞˋ]上[ㄕㄤˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]聰[ㄘㄨㄥ]明[ㄇㄧㄥˊ]喔[ㄛ]！"],
    ["gold_crown",     "helmet", "勇[ㄩㄥˇ]者[ㄓㄜˇ]黃[ㄏㄨㄤˊ]金[ㄐㄧㄣ]王[ㄨㄤˊ]冠[ㄍㄨㄢ]", 6, 5, 20, "", false, "打[ㄉㄚˇ]敗[ㄅㄞˋ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]榮[ㄖㄨㄥˊ]耀[ㄧㄠˋ]王[ㄨㄤˊ]冠[ㄍㄨㄢ]！"],
    ["red_cape",       "cape",   "勇[ㄩㄥˇ]者[ㄓㄜˇ]紅[ㄏㄨㄥˊ]披[ㄆㄧ]風[ㄈㄥ]", 2, 2, 6, "", false, "風[ㄈㄥ]吹[ㄔㄨㄟ]起[ㄑㄧˇ]來[ㄌㄞˊ]超[ㄔㄠ]級[ㄐㄧˊ]帥[ㄕㄨㄞˋ]！"],
    ["star_cape",      "cape",   "星[ㄒㄧㄥ]光[ㄍㄨㄤ]披[ㄆㄧ]風[ㄈㄥ]", 3, 3, 12, "", false, "夜[ㄧㄝˋ]晚[ㄨㄢˇ]會[ㄏㄨㄟˋ]發[ㄈㄚ]亮[ㄌㄧㄤˋ]的[˙ㄉㄜ]披[ㄆㄧ]風[ㄈㄥ]"],
    ["gold_wings",     "cape",   "天[ㄊㄧㄢ]使[ㄕˇ]金[ㄐㄧㄣ]翅[ㄔˋ]膀[ㄅㄤˇ]", 5, 5, 20, "", false, "帶[ㄉㄞˋ]著[˙ㄓㄜ]勇[ㄩㄥˇ]者[ㄓㄜˇ]飛[ㄈㄟ]向[ㄒㄧㄤˋ]勝[ㄕㄥˋ]利[ㄌㄧˋ]！"]
  ];
  return list.map(function (row, idx) {
    var rNum = idx + 2;
    var iconUrl = ASSET_BASE_URL + "/equipment/icons/" + row[0] + ".png";
    var layerUrl = ASSET_BASE_URL + "/equipment/layers/" + row[0] + ".png";
    return row.concat([
      iconUrl,
      '=IF(J' + rNum + '="","",IMAGE(J' + rNum + ',1))',
      layerUrl,
      '=IF(L' + rNum + '="","",IMAGE(L' + rNum + ',1))'
    ]);
  });
}

function seedCardsRows() {
  var list = [
    ["hero_slash",   "勇[ㄩㄥˇ]者[ㄓㄜˇ]斬[ㄓㄢˇ]",             "attack", "slash",   "slash",   "red",    7,  1.0,  0,  0,   0, 0,  0,    "用[ㄩㄥˋ]力[ㄌㄧˋ]揮[ㄏㄨㄟ]劍[ㄐㄧㄢˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"],
    ["guard_shield", "守[ㄕㄡˇ]護[ㄏㄨˋ]盾[ㄉㄨㄣˋ]",           "shield", "shield",  "shield",  "blue",   0,  0,    8,  1.2, 3, 0,  0,    "舉[ㄐㄩˇ]起[ㄑㄧˇ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]擋[ㄉㄤˇ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]，順[ㄕㄨㄣˋ]便[ㄅㄧㄢˋ]撞[ㄓㄨㄤˋ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"],
    ["heal_potion",  "回[ㄏㄨㄟˊ]血[ㄒㄧㄝˇ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]", "heal",   "heal",    "heal",    "green",  0,  0,    0,  0,   0, 12, 0.25, "喝[ㄏㄜ]下[ㄒㄧㄚˋ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]，補[ㄅㄨˇ]滿[ㄇㄢˇ]體[ㄊㄧˇ]力[ㄌㄧˋ]！"],
    ["wind_slash",   "疾[ㄐㄧˊ]風[ㄈㄥ]連[ㄌㄧㄢˊ]斬[ㄓㄢˇ]",   "attack", "slash",   "slash",   "red",    9,  1.1,  0,  0,   0, 0,  0,    "快[ㄎㄨㄞˋ]速[ㄙㄨˋ]連[ㄌㄧㄢˊ]續[ㄒㄩˋ]揮[ㄏㄨㄟ]劍[ㄐㄧㄢˋ]！"],
    ["iron_guard",   "鋼[ㄍㄤ]鐵[ㄊㄧㄝˇ]壁[ㄅㄧˋ]壘[ㄌㄟˇ]",   "shield", "shield",  "shield",  "blue",   0,  0,    13, 1.4, 5, 0,  0,    "超[ㄔㄠ]強[ㄑㄧㄤˊ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]守[ㄕㄡˇ]護[ㄏㄨˋ]！"],
    ["holy_heal",    "聖[ㄕㄥˋ]光[ㄍㄨㄤ]治[ㄓˋ]癒[ㄩˋ]",       "heal",   "heal",    "heal",    "green",  0,  0,    0,  0,   0, 18, 0.35, "大[ㄉㄚˋ]量[ㄌㄧㄤˋ]回[ㄏㄨㄟˊ]復[ㄈㄨˋ]體[ㄊㄧˇ]力[ㄌㄧˋ]！"],
    ["fireball",     "火[ㄏㄨㄛˇ]球[ㄑㄧㄡˊ]術[ㄕㄨˋ]",         "attack", "fire",    "fire",    "orange", 11, 1.2,  0,  0,   0, 0,  0,    "發[ㄈㄚ]射[ㄕㄜˋ]燙[ㄊㄤˋ]燙[ㄊㄤˋ]的[˙ㄉㄜ]大[ㄉㄚˋ]火[ㄏㄨㄛˇ]球[ㄑㄧㄡˊ]！"],
    ["thunder",      "閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]擊[ㄐㄧˊ]",           "attack", "thunder", "thunder", "gold",   13, 1.3,  0,  0,   0, 0,  0,    "呼[ㄏㄨ]喚[ㄏㄨㄢˋ]閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]轟[ㄏㄨㄥ]隆[ㄌㄨㄥˊ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]！"],
    ["star_burst",   "星[ㄒㄧㄥ]辰[ㄔㄣˊ]大[ㄉㄚˋ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]", "attack", "star", "thunder", "gold", 17, 1.45, 0, 0, 0, 0, 0, "超[ㄔㄠ]級[ㄐㄧˊ]強[ㄑㄧㄤˊ]力[ㄌㄧˋ]的[˙ㄉㄜ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]衝[ㄔㄨㄥ]擊[ㄐㄧˊ]！"]
  ];
  return list.map(function (row, idx) {
    var rNum = idx + 2;
    var artUrl = ASSET_BASE_URL + "/cards/" + row[3] + ".png";
    return row.concat([artUrl, '=IF(O' + rNum + '="","",IMAGE(O' + rNum + ',1))']);
  });
}

function seedQuestionsRows() {
  var list = [
    ["q_zh_1",  "chinese", "「大[ㄉㄚˋ]」的[˙ㄉㄜ]相[ㄒㄧㄤ]反[ㄈㄢˇ]詞[ㄘˊ]是[ㄕˋ]哪[ㄋㄚˇ]一[ㄧ]個[˙ㄍㄜ]？", "小[ㄒㄧㄠˇ]", "高[ㄍㄠ]", "多[ㄉㄨㄛ]", 1, "", ""],
    ["q_zh_2",  "chinese", "「太陽[ㄧㄤˊ]」的[˙ㄉㄜ]第[ㄉㄧˋ]一[ㄧ]個[˙ㄍㄜ]字[ㄗˋ]怎[ㄗㄣˇ]麼[˙ㄇㄜ]念[ㄋㄧㄢˋ]？", "ㄊㄞˋ", "ㄉㄞˋ", "ㄊㄠˋ", 1, "", ""],
    ["q_zh_3",  "chinese", "一[ㄧ]（　）小[ㄒㄧㄠˇ]狗[ㄍㄡˇ]，括[ㄍㄨㄚ]號[ㄏㄠˋ]裡[ㄌㄧˇ]要[ㄧㄠˋ]填[ㄊㄧㄢˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "隻[ㄓ]", "本[ㄅㄣˇ]", "朵[ㄉㄨㄛˇ]", 1, "", ""],
    ["q_zh_4",  "chinese", "「上[ㄕㄤˋ]」的[˙ㄉㄜ]相[ㄒㄧㄤ]反[ㄈㄢˇ]詞[ㄘˊ]是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "左[ㄗㄨㄛˇ]", "下[ㄒㄧㄚˋ]", "前[ㄑㄧㄢˊ]", 2, "", ""],
    ["q_zh_5",  "chinese", "「蘋[ㄆㄧㄥˊ]果[ㄍㄨㄛˇ]」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "動[ㄉㄨㄥˋ]物[ㄨˋ]", "水[ㄕㄨㄟˇ]果[ㄍㄨㄛˇ]", "玩[ㄨㄢˊ]具[ㄐㄩˋ]", 2, "", ""],
    ["q_zh_6",  "chinese", "一[ㄧ]（　）書[ㄕㄨ]，括[ㄍㄨㄚ]號[ㄏㄠˋ]裡[ㄌㄧˇ]要[ㄧㄠˋ]填[ㄊㄧㄢˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "張[ㄓㄤ]", "條[ㄊㄧㄠˊ]", "本[ㄅㄣˇ]", 3, "", ""],
    ["q_zh_7",  "chinese", "「白[ㄅㄞˊ]天[ㄊㄧㄢ]」的[˙ㄉㄜ]相[ㄒㄧㄤ]反[ㄈㄢˇ]詞[ㄘˊ]是[ㄕˋ]？", "黑[ㄏㄟ]夜[ㄧㄝˋ]", "早[ㄗㄠˇ]上[ㄕㄤˋ]", "中[ㄓㄨㄥ]午[ㄨˇ]", 1, "", ""],
    ["q_zh_8",  "chinese", "哪[ㄋㄚˇ]一[ㄧ]個[˙ㄍㄜ]字[ㄗˋ]跟[ㄍㄣ]「水[ㄕㄨㄟˇ]」有[ㄧㄡˇ]關[ㄍㄨㄢ]？", "火[ㄏㄨㄛˇ]", "河[ㄏㄜˊ]", "山[ㄕㄢ]", 2, "", ""],
    ["q_zh_9",  "chinese", "「開[ㄎㄞ]心[ㄒㄧㄣ]」的[˙ㄉㄜ]意[ㄧˋ]思[˙ㄙ]跟[ㄍㄣ]哪[ㄋㄚˇ]個[˙ㄍㄜ]最[ㄗㄨㄟˋ]像[ㄒㄧㄤˋ]？", "高[ㄍㄠ]興[ㄒㄧㄥˋ]", "生[ㄕㄥ]氣[ㄑㄧˋ]", "難[ㄋㄢˊ]過[ㄍㄨㄛˋ]", 1, "", ""],
    ["q_zh_10", "chinese", "「書[ㄕㄨ]包」的[˙ㄉㄜ]「包」注[ㄓㄨˋ]音[ㄧㄣ]是[ㄕˋ]？", "ㄆㄠ", "ㄅㄠ", "ㄇㄠ", 2, "", ""],

    ["q_en_1",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Apple」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "🍎 蘋[ㄆㄧㄥˊ]果[ㄍㄨㄛˇ]", "🍌 香[ㄒㄧㄤ]蕉[ㄐㄧㄠ]", "🍇 葡[ㄆㄨˊ]萄[ㄊㄠˊ]", 1, "Apple", ""],
    ["q_en_2",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Dog」是[ㄕˋ]哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]動[ㄉㄨㄥˋ]物[ㄨˋ]？", "🐱 小[ㄒㄧㄠˇ]貓[ㄇㄠ]", "🐶 小[ㄒㄧㄠˇ]狗[ㄍㄡˇ]", "🐰 兔[ㄊㄨˋ]子[˙ㄗ]", 2, "Dog", ""],
    ["q_en_3",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Cat」是[ㄕˋ]哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]動[ㄉㄨㄥˋ]物[ㄨˋ]？", "🐱 小[ㄒㄧㄠˇ]貓[ㄇㄠ]", "🐟 小[ㄒㄧㄠˇ]魚[ㄩˊ]", "🐦 小[ㄒㄧㄠˇ]鳥[ㄋㄧㄠˇ]", 1, "Cat", ""],
    ["q_en_4",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Red」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]顏[ㄧㄢˊ]色[ㄙㄜˋ]？", "🔵 藍[ㄌㄢˊ]色[ㄙㄜˋ]", "🟢 綠[ㄌㄩˋ]色[ㄙㄜˋ]", "🔴 紅[ㄏㄨㄥˊ]色[ㄙㄜˋ]", 3, "Red", ""],
    ["q_en_5",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Blue」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]顏[ㄧㄢˊ]色[ㄙㄜˋ]？", "🟡 黃[ㄏㄨㄤˊ]色[ㄙㄜˋ]", "🔵 藍[ㄌㄢˊ]色[ㄙㄜˋ]", "⚪ 白[ㄅㄞˊ]色[ㄙㄜˋ]", 2, "Blue", ""],
    ["q_en_6",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Three」是[ㄕˋ]數[ㄕㄨˋ]字[ㄗˋ]幾[ㄐㄧˇ]？", "1", "3", "5", 2, "Three", ""],
    ["q_en_7",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Sun」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "☀️ 太[ㄊㄞˋ]陽[ㄧㄤˊ]", "🌙 月[ㄩㄝˋ]亮[ㄌㄧㄤˋ]", "⭐ 星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]", 1, "Sun", ""],
    ["q_en_8",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Book」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "✏️ 鉛[ㄑㄧㄢ]筆[ㄅㄧˇ]", "🎒 書[ㄕㄨ]包[ㄅㄠ]", "📖 書[ㄕㄨ]本[ㄅㄣˇ]", 3, "Book", ""],
    ["q_en_9",  "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Banana」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "🍌 香[ㄒㄧㄤ]蕉[ㄐㄧㄠ]", "🍉 西[ㄒㄧ]瓜[ㄍㄨㄚ]", "🍓 草[ㄘㄠˇ]莓[ㄇㄟˊ]", 1, "Banana", ""],
    ["q_en_10", "english", "英[ㄧㄥ]文[ㄨㄣˊ]「Fish」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "🐸 青[ㄑㄧㄥ]蛙[ㄨㄚ]", "🐟 魚[ㄩˊ]", "🐢 烏[ㄨ]龜[ㄍㄨㄟ]", 2, "Fish", ""],

    ["q_ma_1",  "math",    "3 ＋ 4 ＝ ？（算[ㄙㄨㄢˋ]算[ㄙㄨㄢˋ]看[ㄎㄢˋ]！）", "6", "7", "8", 2, "", ""],
    ["q_ma_2",  "math",    "5 ＋ 5 ＝ ？", "10", "9", "11", 1, "", ""],
    ["q_ma_3",  "math",    "9 － 3 ＝ ？", "5", "7", "6", 3, "", ""],
    ["q_ma_4",  "math",    "8 ＋ 4 ＝ ？", "11", "12", "13", 2, "", ""],
    ["q_ma_5",  "math",    "10 － 6 ＝ ？", "4", "5", "3", 1, "", ""],
    ["q_ma_6",  "math",    "哪[ㄋㄚˇ]一[ㄧ]個[˙ㄍㄜ]數[ㄕㄨˋ]字[ㄗˋ]最[ㄗㄨㄟˋ]大[ㄉㄚˋ]？", "12", "19", "15", 2, "", ""],
    ["q_ma_7",  "math",    "6 ＋ 7 ＝ ？", "12", "14", "13", 3, "", ""],
    ["q_ma_8",  "math",    "15 － 5 ＝ ？", "10", "9", "11", 1, "", ""],
    ["q_ma_9",  "math",    "桌[ㄓㄨㄛ]上[ㄕㄤˋ]有[ㄧㄡˇ] 4 顆[ㄎㄜ]糖[ㄊㄤˊ]，又[ㄧㄡˋ]拿[ㄋㄚˊ]來[ㄌㄞˊ] 5 顆[ㄎㄜ]，共[ㄍㄨㄥˋ]有[ㄧㄡˇ]幾[ㄐㄧˇ]顆[ㄎㄜ]？", "8 顆[ㄎㄜ]", "9 顆[ㄎㄜ]", "10 顆[ㄎㄜ]", 2, "", ""],
    ["q_ma_10", "math",    "12 － 4 ＝ ？", "7", "8", "9", 2, "", ""],

    ["q_sc_1",  "science", "植[ㄓˊ]物[ㄨˋ]長[ㄓㄤˇ]大[ㄉㄚˋ]最[ㄗㄨㄟˋ]需[ㄒㄩ]要[ㄧㄠˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "陽[ㄧㄤˊ]光[ㄍㄨㄤ]和[ㄏㄜˊ]水[ㄕㄨㄟˇ]", "汽[ㄑㄧˋ]水[ㄕㄨㄟˇ]和[ㄏㄜˊ]糖[ㄊㄤˊ]果[ㄍㄨㄛˇ]", "玩[ㄨㄢˊ]具[ㄐㄩˋ]車[ㄔㄜ]", 1, "", ""],
    ["q_sc_2",  "science", "魚[ㄩˊ]兒[ㄦ]住[ㄓㄨˋ]在[ㄗㄞˋ]哪[ㄋㄚˇ]裡[ㄌㄧˇ]？", "樹[ㄕㄨˋ]上[ㄕㄤˋ]", "水[ㄕㄨㄟˇ]裡[ㄌㄧˇ]", "沙[ㄕㄚ]漠[ㄇㄛˋ]裡[ㄌㄧˇ]", 2, "", ""],
    ["q_sc_3",  "science", "哪[ㄋㄚˇ]一[ㄧ]個[˙ㄍㄜ]季[ㄐㄧˋ]節[ㄐㄧㄝˊ]天[ㄊㄧㄢ]氣[ㄑㄧˋ]最[ㄗㄨㄟˋ]熱[ㄖㄜˋ]？", "冬[ㄉㄨㄥ]天[ㄊㄧㄢ]", "夏[ㄒㄧㄚˋ]天[ㄊㄧㄢ]", "秋[ㄑㄧㄡ]天[ㄊㄧㄢ]", 2, "", ""],
    ["q_sc_4",  "science", "毛[ㄇㄠˊ]毛[˙ㄇㄠ]蟲[ㄔㄨㄥˊ]長[ㄓㄤˇ]大[ㄉㄚˋ]後[ㄏㄡˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]成[ㄔㄥˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "🦋 蝴[ㄏㄨˊ]蝶[ㄉㄧㄝˊ]", "🐸 青[ㄑㄧㄥ]蛙[ㄨㄚ]", "🐝 蜜[ㄇㄧˋ]蜂[ㄈㄥ]", 1, "", ""],
    ["q_sc_5",  "science", "下[ㄒㄧㄚˋ]雨[ㄩˇ]是[ㄕˋ]從[ㄘㄨㄥˊ]哪[ㄋㄚˇ]裡[ㄌㄧˇ]掉[ㄉㄧㄠˋ]下[ㄒㄧㄚˋ]來[ㄌㄞˊ]的[˙ㄉㄜ]？", "☁️ 雲[ㄩㄣˊ]朵[ㄉㄨㄛˇ]", "🌙 月[ㄩㄝˋ]亮[ㄌㄧㄤˋ]", "🏔️ 高[ㄍㄠ]山[ㄕㄢ]", 1, "", ""],
    ["q_sc_6",  "science", "冰[ㄅㄧㄥ]塊[ㄎㄨㄞˋ]放[ㄈㄤˋ]在[ㄗㄞˋ]太[ㄊㄞˋ]陽[ㄧㄤˊ]下[ㄒㄧㄚˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]成[ㄔㄥˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "石[ㄕˊ]頭[˙ㄊㄡ]", "水[ㄕㄨㄟˇ]", "木[ㄇㄨˋ]頭[˙ㄊㄡ]", 2, "", ""],
    ["q_sc_7",  "science", "哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]動[ㄉㄨㄥˋ]物[ㄨˋ]有[ㄧㄡˇ]翅[ㄔˋ]膀[ㄅㄤˇ]會[ㄏㄨㄟˋ]飛[ㄈㄟ]？", "🐢 烏[ㄨ]龜[ㄍㄨㄟ]", "🐘 大[ㄉㄚˋ]象[ㄒㄧㄤˋ]", "🐦 小[ㄒㄧㄠˇ]鳥[ㄋㄧㄠˇ]", 3, "", ""],
    ["q_sc_8",  "science", "晚[ㄨㄢˇ]上[ㄕㄤˋ]天[ㄊㄧㄢ]空[ㄎㄨㄥ]常[ㄔㄤˊ]看[ㄎㄢˋ]到[ㄉㄠˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "月[ㄩㄝˋ]亮[ㄌㄧㄤˋ]和[ㄏㄜˊ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]", "彩[ㄘㄞˇ]虹[ㄏㄨㄥˊ]", "太[ㄊㄞˋ]陽[ㄧㄤˊ]", 1, "", ""],
    ["q_sc_9",  "science", "磁[ㄘˊ]鐵[ㄊㄧㄝˇ]可[ㄎㄜˇ]以[ㄧˇ]吸[ㄒㄧ]起[ㄑㄧˇ]哪[ㄋㄚˇ]一[ㄧ]種[ㄓㄨㄥˇ]東[ㄉㄨㄥ]西[˙ㄒㄧ]？", "紙[ㄓˇ]片[ㄆㄧㄢˋ]", "迴[ㄏㄨㄟˊ]紋[ㄨㄣˊ]針[ㄓㄣ]", "橡[ㄒㄧㄤˋ]皮[ㄆㄧˊ]擦[ㄘㄚ]", 2, "", ""],
    ["q_sc_10", "science", "蝌[ㄎㄜ]蚪[ㄉㄡˇ]長[ㄓㄤˇ]大[ㄉㄚˋ]後[ㄏㄡˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]成[ㄔㄥˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？", "🐸 青[ㄑㄧㄥ]蛙[ㄨㄚ]", "🐟 金[ㄐㄧㄣ]魚[ㄩˊ]", "🦆 小[ㄒㄧㄠˇ]鴨[ㄧㄚ]", 1, "", ""]
  ];
  return list.map(function (row, idx) {
    var rNum = idx + 2;
    return row.concat(['=IF(I' + rNum + '="","",IMAGE(I' + rNum + ',1))']);
  });
}
