/**
 * ============================================================
 * 小一勇者卡牌大冒險 - Google Sheets 8 分頁圖文驅動後端 (Apps Script)
 * ============================================================
 * 自動建立並美化 8 張可維護資料表（含 =IMAGE() 圖片預覽公式）：
 * 1. Players   : 1~50 號學生座號、密碼、等級、升級點數、四大能力(血/魔/智/力)、7部位紙娃娃裝備、技能與通關進度
 * 2. Config    : GM 密碼與全域設定
 * 3. Worlds    : 5 大冒險世界（國文、英文、數學、自然、魔王城堡）
 * 4. Monsters  : 14 隻怪獸與大魔王（含數值、掉落裝備含手套/鞋子與圖片預覽）
 * 5. Equipment : 30 件 7 部位紙娃娃裝備（含手套/鞋子、能力加成與能力需求限制、圖示與角色疊圖預覽）
 * 6. Cards     : 3 張基礎戰鬥抽牌（0 MP，攻擊吃力量加成）
 * 7. Skills    : 7 個智慧技能樹絕招（含智慧門檻、MP 消耗、高破壞力公式與圖示預覽）
 * 8. Questions : 40 題小一四科題庫（純欄位 opt1/opt2/opt3 + 選填題目圖片預覽）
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
      .addItem("✨ 一鍵建立／補齊 8 張資料表（含預設圖文）", "setupAllSheets")
      .addToUi();
  } catch (e) {}
}

/**
 * 可直接在 Apps Script 編輯器選取此函式按「執行」，立刻建好 8 張表供逐一檢查！
 */
function setupAllSheets() {
  ensureSheetsInitialized();
  try {
    SpreadsheetApp.getUi().alert("✅ 已完成 8 張遊戲資料表建立與預設圖文填入（Players, Config, Worlds, Monsters, Equipment, Cards, Skills, Questions）！");
  } catch (e) {}
}

function doGet() {
  return jsonResponse({
    ok: true,
    service: "SiangChiu RPG 8-Sheet Data+Image Backend",
    sheets: ["Players", "Config", "Worlds", "Monsters", "Equipment", "Cards", "Skills", "Questions"]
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
        sheets: ["Players", "Config", "Worlds", "Monsters", "Equipment", "Cards", "Skills", "Questions"],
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
          clearedCount: (p.clearedStages || []).filter(function (id) { return String(id).indexOf("#") === -1; }).length,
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
      var sheet = getSS().getSheetByName("Players");
      var rowNum = sId + 1;
      if (rowNum < 2 || rowNum > sheet.getLastRow()) {
        return jsonResponse({ ok: false, error: "找不到此座號" });
      }
      var rowHead = sheet.getRange(rowNum, 1, 1, 3).getValues()[0];
      if (Number(rowHead[0]) !== sId) {
        return jsonResponse({ ok: false, error: "找不到此座號" });
      }
      if (String(rowHead[2]) !== sPin) {
        return jsonResponse({ ok: false, error: "密碼驗證失敗，無法存檔" });
      }
      incoming.seatId = sId;
      incoming.pin = String(rowHead[2]);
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
// 初始化 8 張資料表（若已存在則保留使用者的修改不覆蓋）
// ============================================================
function ensureSheetsInitialized() {
  var ss = getSS();

  // 1. Players (15 欄)
  var pSheet = ss.getSheetByName("Players");
  if (!pSheet) {
    pSheet = ss.insertSheet("Players");
    var pHeaders = [
      "seatId", "name", "pin", "level", "exp", "wins", "statPoints", "statsJson",
      "appearanceJson", "equipmentJson", "ownedItemsJson", "learnedSkillsJson",
      "disabledSkillsJson", "clearedStagesJson", "updatedAt"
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
    mSheet.setColumnWidth(12, 220);
    mSheet.setColumnWidth(13, 280);
    mSheet.setColumnWidth(14, 300);
    mSheet.setColumnWidth(15, 86);
  }

  // 5. Equipment（30 件 7 部位，含能力加成、能力門檻與雙圖預覽）
  var eSheet = ss.getSheetByName("Equipment");
  if (!eSheet) {
    eSheet = ss.insertSheet("Equipment");
    var eHeaders = [
      "id", "slot", "reqLevel", "nameZy", "atk", "def", "hp", "mp", "str", "int",
      "reqVit", "reqMp", "reqInt", "reqStr", "bonusCard", "starter", "descZy",
      "iconUrl", "iconPreview", "dollLayerUrl", "dollPreview"
    ];
    eSheet.getRange(1, 1, 1, eHeaders.length).setValues([eHeaders]);
    styleHeader(eSheet, eHeaders.length);
    var eRows = seedEquipmentRows();
    eSheet.getRange(2, 1, eRows.length, eHeaders.length).setValues(eRows);
    eSheet.setRowHeights(2, eRows.length, 68);
    eSheet.setColumnWidth(4, 210);
    eSheet.setColumnWidth(17, 250);
    eSheet.setColumnWidth(18, 290);
    eSheet.setColumnWidth(19, 80);
    eSheet.setColumnWidth(20, 290);
    eSheet.setColumnWidth(21, 80);
  }

  // 6. Cards（3 張基礎 0 MP 抽牌）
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

  // 7. Skills（7 個智慧技能樹絕招，含智慧門檻、MP 消耗與高破壞力公式）
  var skSheet = ss.getSheetByName("Skills");
  if (!skSheet) {
    skSheet = ss.insertSheet("Skills");
    var skHeaders = [
      "id", "nameZy", "type", "art", "sfx", "color", "reqInt", "mpCost",
      "basePower", "atkScale", "intScale", "baseShield", "defScale", "chipDamage",
      "baseHeal", "hpScale", "unlockStageId", "descZy", "iconUrl", "iconPreview"
    ];
    skSheet.getRange(1, 1, 1, skHeaders.length).setValues([skHeaders]);
    styleHeader(skSheet, skHeaders.length);
    var skRows = seedSkillsRows();
    skSheet.getRange(2, 1, skRows.length, skHeaders.length).setValues(skRows);
    skSheet.setRowHeights(2, skRows.length, 68);
    skSheet.setColumnWidth(2, 200);
    skSheet.setColumnWidth(18, 280);
    skSheet.setColumnWidth(19, 290);
    skSheet.setColumnWidth(20, 80);
  }

  // 8. Questions（好維護純欄位 + 選填題目附圖預覽）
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
    cards: readCards(),
    skills: readSkills()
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
  var cols = sheet.getLastColumn();
  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.min(cols, 21)).getValues();
  return vals.filter(function (r) { return r[0] && r[1]; }).map(function (r) {
    // 支援 21 欄新版（含 reqLevel/mp/str/int/reqVit/reqMp/reqInt/reqStr）
    if (cols >= 20) {
      return {
        id: String(r[0]),
        slot: String(r[1]),
        reqLevel: Math.max(1, Number(r[2]) || 1),
        nameZy: String(r[3] || r[0]),
        atk: Number(r[4]) || 0,
        def: Number(r[5]) || 0,
        hp: Number(r[6]) || 0,
        mp: Number(r[7]) || 0,
        str: Number(r[8]) || 0,
        int: Number(r[9]) || 0,
        reqVit: Number(r[10]) || 0,
        reqMp: Number(r[11]) || 0,
        reqInt: Number(r[12]) || 0,
        reqStr: Number(r[13]) || 0,
        bonusCard: String(r[14] || "").trim(),
        starter: String(r[15]).toLowerCase() === "true",
        descZy: String(r[16] || ""),
        iconUrl: String(r[17] || "").trim(),
        dollLayerUrl: String(r[19] || "").trim()
      };
    }
    // 相容舊版 13 欄
    return {
      id: String(r[0]),
      slot: String(r[1]),
      reqLevel: 1,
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

function readSkills() {
  var sheet = getSS().getSheetByName("Skills");
  if (!sheet || sheet.getLastRow() < 2) return [];
  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 19).getValues();
  return vals.filter(function (r) { return r[0]; }).map(function (r) {
    return {
      id: String(r[0]),
      nameZy: String(r[1] || r[0]),
      type: String(r[2] || "attack"),
      art: String(r[3] || "star"),
      sfx: String(r[4] || "fire"),
      color: String(r[5] || "gold"),
      reqInt: Number(r[6]) || 1,
      mpCost: Number(r[7]) || 4,
      basePower: Number(r[8]) || 0,
      atkScale: Number(r[9]) || 1.2,
      intScale: Number(r[10]) || 4,
      baseShield: Number(r[11]) || 0,
      defScale: Number(r[12]) || 1.4,
      chipDamage: Number(r[13]) || 0,
      baseHeal: Number(r[14]) || 0,
      hpScale: Number(r[15]) || 0.3,
      unlockStageId: String(r[16] || "").trim(),
      descZy: String(r[17] || ""),
      iconUrl: String(r[18] || "").trim()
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
    statPoints: 0,
    stats: { vit: 1, mp: 1, int: 1, str: 1 },
    appearance: { hairStyle: styleList[seatId % 3], hairColor: hairList[seatId % 4] },
    equipment: {
      weapon: "wood_sword",
      shield: "none",
      armor: "cloth_tunic",
      helmet: "none",
      cape: "none",
      gloves: "cloth_gloves",
      boots: "leather_boots"
    },
    ownedItems: ["wood_sword", "cloth_tunic", "cloth_gloves", "leather_boots"],
    learnedSkills: [],
    disabledSkills: [],
    clearedStages: [],
    updatedAt: ""
  };
}

function playerToRow(p) {
  var eq = p.equipment || {
    weapon: "wood_sword", shield: "none", armor: "cloth_tunic",
    helmet: "none", cape: "none", gloves: "cloth_gloves", boots: "leather_boots"
  };
  return [
    Number(p.seatId),
    String(p.name || (p.seatId + " 號勇者")),
    String(p.pin || DEFAULT_PLAYER_PIN).padStart(4, "0"),
    Number(p.level) || 1,
    Number(p.exp) || 0,
    Number(p.wins) || 0,
    Number(p.statPoints) || 0,
    JSON.stringify(p.stats || { vit: 1, mp: 1, int: 1, str: 1 }),
    JSON.stringify(p.appearance || { hairStyle: "short", hairColor: "brown" }),
    JSON.stringify(eq),
    JSON.stringify(p.ownedItems || ["wood_sword", "cloth_tunic", "cloth_gloves", "leather_boots"]),
    JSON.stringify(p.learnedSkills || []),
    JSON.stringify(p.disabledSkills || []),
    JSON.stringify(p.clearedStages || []),
    String(p.updatedAt || "")
  ];
}

function rowToPlayer(row) {
  var seatId = Number(row[0]);
  // 支援 15 欄新版（含 statPoints / statsJson / learnedSkillsJson / disabledSkillsJson）
  if (row.length >= 15) {
    return {
      seatId: seatId,
      name: String(row[1] || (seatId + " 號勇者")),
      pin: String(row[2] === "" ? DEFAULT_PLAYER_PIN : row[2]).padStart(4, "0"),
      level: Number(row[3]) || 1,
      exp: Number(row[4]) || 0,
      wins: Number(row[5]) || 0,
      statPoints: Number(row[6]) || 0,
      stats: safeJson(row[7], { vit: 1, mp: 1, int: 1, str: 1 }),
      appearance: safeJson(row[8], { hairStyle: "short", hairColor: "brown" }),
      equipment: safeJson(row[9], {
        weapon: "wood_sword", shield: "none", armor: "cloth_tunic",
        helmet: "none", cape: "none", gloves: "cloth_gloves", boots: "leather_boots"
      }),
      ownedItems: safeJson(row[10], ["wood_sword", "cloth_tunic", "cloth_gloves", "leather_boots"]),
      learnedSkills: safeJson(row[11], []),
      disabledSkills: safeJson(row[12], []),
      clearedStages: safeJson(row[13], []),
      updatedAt: String(row[14] || "")
    };
  }
  // 相容舊版 11 欄
  return {
    seatId: seatId,
    name: String(row[1] || (seatId + " 號勇者")),
    pin: String(row[2] === "" ? DEFAULT_PLAYER_PIN : row[2]).padStart(4, "0"),
    level: Number(row[3]) || 1,
    exp: Number(row[4]) || 0,
    wins: Number(row[5]) || 0,
    statPoints: 0,
    stats: { vit: 1, mp: 1, int: 1, str: 1 },
    appearance: safeJson(row[6], { hairStyle: "short", hairColor: "brown" }),
    equipment: safeJson(row[7], {
      weapon: "wood_sword", shield: "none", armor: "cloth_tunic",
      helmet: "none", cape: "none", gloves: "cloth_gloves", boots: "leather_boots"
    }),
    ownedItems: safeJson(row[8], ["wood_sword", "cloth_tunic", "cloth_gloves", "leather_boots"]),
    learnedSkills: [],
    disabledSkills: [],
    clearedStages: safeJson(row[9], []),
    updatedAt: String(row[10] || "")
  };
}

function readAllPlayers() {
  var sheet = getSS().getSheetByName("Players");
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var cols = Math.min(sheet.getLastColumn(), 15);
  return sheet.getRange(2, 1, lastRow - 1, cols).getValues().map(rowToPlayer);
}

function writeAllPlayers(players) {
  var sheet = getSS().getSheetByName("Players");
  var rows = players.map(playerToRow);
  sheet.getRange(2, 1, rows.length, 15).setValues(rows);
  sheet.getRange(2, 3, rows.length, 1).setNumberFormat("@");
}

function writeSinglePlayer(seatId, player) {
  var sheet = getSS().getSheetByName("Players");
  var rowNum = Number(seatId) + 1;
  sheet.getRange(rowNum, 1, 1, 15).setValues([playerToRow(player)]);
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
// 預設種子資料（與前端 game-data.js 完全同步，含 GitHub Pages 圖片網址與 =IMAGE() 公式）
// ============================================================
function seedWorldsRows() {
  return [
    ["chinese", "chinese", "📖", "forest",  "國文森林", "注[ㄓㄨˋ]音[ㄧㄣ]與[ㄩˇ]認[ㄖㄣˋ]字[ㄗˋ]大[ㄉㄚˋ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]", ""],
    ["english", "english", "🔤", "meadow",  "英文草原", "A B C 單[ㄉㄢ]字[ㄗˋ]探[ㄊㄢˋ]險[ㄒㄧㄢˇ]", ""],
    ["math",    "math",    "🔢", "volcano", "數學火山", "加[ㄐㄧㄚ]減[ㄐㄧㄢˇ]算[ㄙㄨㄢˋ]數[ㄕㄨˋ]大[ㄉㄚˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]", ""],
    ["science", "science", "🌿", "coast",   "自然海岸", "動[ㄉㄨㄥˋ]植[ㄓˊ]物[ㄨˋ]與[ㄩˇ]生[ㄕㄥ]活[ㄏㄨㄛˊ]小[ㄒㄧㄠˇ]百[ㄅㄞˇ]科[ㄎㄜ]", ""],
    ["castle",  "mixed",   "👑", "castle",  "魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]堡[ㄅㄠˇ]", "四[ㄙˋ]科[ㄎㄜ]綜[ㄗㄨㄥˋ]合[ㄏㄜˊ]最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]決[ㄐㄩㄝˊ]戰[ㄓㄢˋ]！", "zh_3,en_3,ma_3,sc_3"]
  ];
}

function seedMonstersRows() {
  var list = [
    ["zh_1","chinese",1,false,false,"錯[ㄘㄨㄛˋ]字[ㄗˋ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]","slime_zh",20,4,18,"wood_shield","","軟[ㄖㄨㄢˇ]綿[ㄇㄧㄢˊ]綿[ㄇㄧㄢˊ]的[˙ㄉㄜ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]擋[ㄉㄤˇ]住[ㄓㄨˋ]了[˙ㄌㄜ]路[ㄌㄨˋ]！"],
    ["zh_2","chinese",2,false,false,"注[ㄓㄨˋ]音[ㄧㄣ]小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]","bat_zh",24,5,22,"red_bandana","leather_gloves","愛[ㄞˋ]搗[ㄉㄠˇ]蛋[ㄉㄢˋ]的[˙ㄉㄜ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]飛[ㄈㄟ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"],
    ["zh_3","chinese",3,true,false,"文[ㄨㄣˊ]字[ㄗˋ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]","golem_zh",30,6,28,"iron_sword","","森[ㄙㄣ]林[ㄌㄧㄣˊ]小[ㄒㄧㄠˇ]頭[ㄊㄡˊ]目[ㄇㄨˋ]出[ㄔㄨ]現[ㄒㄧㄢˋ]了[˙ㄌㄜ]！答[ㄉㄚˊ]對[ㄉㄨㄟˋ]國[ㄍㄨㄛˊ]文[ㄨㄣˊ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]！"],
    ["zh_4","chinese",4,false,false,"部[ㄅㄨˋ]首[ㄕㄡˇ]綠[ㄌㄩˋ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]","slime_zh",32,6,30,"wood_shield","","喜[ㄒㄧˇ]歡[ㄏㄨㄢ]吃[ㄔ]部[ㄅㄨˋ]首[ㄕㄡˇ]的[˙ㄉㄜ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]跳[ㄊㄧㄠˋ]出[ㄔㄨ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["zh_5","chinese",5,false,false,"造[ㄗㄠˋ]詞[ㄘˊ]夜[ㄧㄝˋ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]","bat_zh",35,7,32,"leather_gloves","","夜[ㄧㄝˋ]晚[ㄨㄢˇ]的[˙ㄉㄜ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]想[ㄒㄧㄤˇ]考[ㄎㄠˇ]你[ㄋㄧˇ]詞[ㄘˊ]語[ㄩˇ]喔[ㄛ]！"],
    ["zh_6","chinese",6,false,false,"聲[ㄕㄥ]調[ㄉㄧㄠˋ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]","fox_en",38,7,34,"red_bandana","","一[ㄧ]聲[ㄕㄥ]二[ㄦˋ]聲[ㄕㄥ]三[ㄙㄢ]聲[ㄕㄥ]四[ㄙˋ]聲[ㄕㄥ]，別[ㄅㄧㄝˊ]搞[ㄍㄠˇ]混[ㄏㄨㄣˋ]了[˙ㄌㄜ]！"],
    ["zh_7","chinese",7,false,false,"成[ㄔㄥˊ]語[ㄩˇ]石[ㄕˊ]頭[˙ㄊㄡ]怪[ㄍㄨㄞˋ]","rock_math",40,8,36,"iron_sword","","背[ㄅㄟˋ]著[˙ㄓㄜ]成[ㄔㄥˊ]語[ㄩˇ]的[˙ㄉㄜ]石[ㄕˊ]頭[˙ㄊㄡ]怪[ㄍㄨㄞˋ]擋[ㄉㄤˇ]在[ㄗㄞˋ]前[ㄑㄧㄢˊ]面[ㄇㄧㄢˋ]！"],
    ["zh_8","chinese",8,false,false,"筆[ㄅㄧˇ]畫[ㄏㄨㄚˋ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]","owl_en",42,8,38,"wizard_hat","","樹[ㄕㄨˋ]梢[ㄕㄠ]上[ㄕㄤˋ]的[˙ㄉㄜ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]正[ㄓㄥˋ]在[ㄗㄞˋ]數[ㄕㄨˇ]筆[ㄅㄧˇ]畫[ㄏㄨㄚˋ]！"],
    ["zh_9","chinese",9,false,false,"古[ㄍㄨˇ]詩[ㄕ]樹[ㄕㄨˋ]精[ㄐㄧㄥ]靈[ㄌㄧㄥˊ]","tree_sci",44,8,40,"iron_sword","","會[ㄏㄨㄟˋ]吟[ㄧㄣˊ]詩[ㄕ]的[˙ㄉㄜ]大[ㄉㄚˋ]樹[ㄕㄨˋ]精[ㄐㄧㄥ]靈[ㄌㄧㄥˊ]發[ㄈㄚ]出[ㄔㄨ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]！"],
    ["zh_10","chinese",10,true,false,"國[ㄍㄨㄛˊ]文[ㄨㄣˊ]大[ㄉㄚˋ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]","golem_zh",48,9,45,"iron_sword","","森[ㄙㄣ]林[ㄌㄧㄣˊ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]頭[ㄊㄡˊ]目[ㄇㄨˋ]登[ㄉㄥ]場[ㄔㄤˇ]！用[ㄩㄥˋ]國[ㄍㄨㄛˊ]文[ㄨㄣˊ]知[ㄓ]識[ㄕˋ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]！"],
    ["en_1","english",1,false,false,"字[ㄗˋ]母[ㄇㄨˇ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]","slime_en",22,5,20,"leather_vest","","黃[ㄏㄨㄤˊ]澄[ㄔㄥˊ]澄[ㄔㄥˊ]的[˙ㄉㄜ]字[ㄗˋ]母[ㄇㄨˇ]怪[ㄍㄨㄞˋ]跳[ㄊㄧㄠˋ]出[ㄔㄨ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["en_2","english",2,false,false,"單[ㄉㄢ]字[ㄗˋ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]","fox_en",26,6,24,"straw_hat","swift_boots","機[ㄐㄧ]靈[ㄌㄧㄥˊ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]要[ㄧㄠˋ]考[ㄎㄠˇ]你[ㄋㄧˇ]英[ㄧㄥ]文[ㄨㄣˊ]喔[ㄛ]！"],
    ["en_3","english",3,true,false,"ABC 貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]王[ㄨㄤˊ]","owl_en",32,7,30,"red_cape","","草[ㄘㄠˇ]原[ㄩㄢˊ]小[ㄒㄧㄠˇ]頭[ㄊㄡˊ]目[ㄇㄨˋ]展[ㄓㄢˇ]開[ㄎㄞ]翅[ㄔˋ]膀[ㄅㄤˇ]！準[ㄓㄨㄣˇ]備[ㄅㄟˋ]迎[ㄧㄥˊ]戰[ㄓㄢˋ]！"],
    ["en_4","english",4,false,false,"拼[ㄆㄧㄣ]音[ㄧㄣ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]","slime_en",35,7,32,"leather_vest","","愛[ㄞˋ]拼[ㄆㄧㄣ]單[ㄉㄢ]字[ㄗˋ]的[˙ㄉㄜ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]滾[ㄍㄨㄣˇ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["en_5","english",5,false,false,"動[ㄉㄨㄥˋ]詞[ㄘˊ]小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]","bat_zh",38,7,34,"swift_boots","","Run! Jump! Fly! 小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]飛[ㄈㄟ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"],
    ["en_6","english",6,false,false,"顏[ㄧㄢˊ]色[ㄙㄜˋ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]","crab_sci",40,8,36,"straw_hat","","Red, Blue, Yellow! 小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]揮[ㄏㄨㄟ]舞[ㄨˇ]大[ㄉㄚˋ]螯[ㄠˊ]！"],
    ["en_7","english",7,false,false,"數[ㄕㄨˋ]字[ㄗˋ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]","fox_en",42,8,38,"red_cape","","One, Two, Three! 小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]出[ㄔㄨ]題[ㄊㄧˊ]啦[˙ㄌㄚ]！"],
    ["en_8","english",8,false,false,"水[ㄕㄨㄟˇ]果[ㄍㄨㄛˇ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]","jelly_sci",45,8,42,"swift_boots","","Apple, Banana! 飄[ㄆㄧㄠ]浮[ㄈㄨˊ]的[˙ㄉㄜ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["en_9","english",9,false,false,"句[ㄐㄩˋ]型[ㄒㄧㄥˊ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]","dragon_math",48,9,45,"red_cape","","How are you? 小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]準[ㄓㄨㄣˇ]備[ㄅㄟˋ]好[ㄏㄠˇ]了[˙ㄌㄜ]！"],
    ["en_10","english",10,true,false,"英[ㄧㄥ]文[ㄨㄣˊ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]大[ㄉㄚˋ]王[ㄨㄤˊ]","owl_en",52,9,50,"red_cape","","草[ㄘㄠˇ]原[ㄩㄢˊ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]大[ㄉㄚˋ]王[ㄨㄤˊ]降[ㄐㄧㄤˋ]臨[ㄌㄧㄣˊ]！"],
    ["ma_1","math",1,false,false,"加[ㄐㄧㄚ]法[ㄈㄚˇ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]","dragon_math",26,6,24,"iron_shield","","噴[ㄆㄣ]著[˙ㄓㄜ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]花[ㄏㄨㄚ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["ma_2","math",2,false,false,"減[ㄐㄧㄢˇ]法[ㄈㄚˇ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]","rock_math",30,7,28,"iron_helm","knight_gauntlets","硬[ㄧㄥˋ]邦[ㄅㄤ]邦[ㄅㄤ]的[˙ㄉㄜ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]滾[ㄍㄨㄣˇ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["ma_3","math",3,true,false,"數[ㄕㄨˋ]字[ㄗˋ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]王[ㄨㄤˊ]","lava_math",36,8,35,"flame_sword","","火[ㄏㄨㄛˇ]山[ㄕㄢ]小[ㄒㄧㄠˇ]頭[ㄊㄡˊ]目[ㄇㄨˋ]降[ㄐㄧㄤˋ]臨[ㄌㄧㄣˊ]！打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]拿[ㄋㄚˊ]烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]大[ㄉㄚˋ]劍[ㄐㄧㄢˋ]！"],
    ["ma_4","math",4,false,false,"連[ㄌㄧㄢˊ]加[ㄐㄧㄚ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]","slime_zh",39,8,38,"iron_shield","","1+2+3 是[ㄕˋ]多[ㄉㄨㄛ]少[ㄕㄠˇ]呢[˙ㄋㄜ]？史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]問[ㄨㄣˋ]你[ㄋㄧˇ]喔[ㄛ]！"],
    ["ma_5","math",5,false,false,"連[ㄌㄧㄢˊ]減[ㄐㄧㄢˇ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]","dragon_math",42,8,40,"knight_gauntlets","","噴[ㄆㄣ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]把[ㄅㄚˇ]數[ㄕㄨˋ]字[ㄗˋ]變[ㄅㄧㄢˋ]小[ㄒㄧㄠˇ]了[˙ㄌㄜ]！"],
    ["ma_6","math",6,false,false,"乘[ㄔㄥˊ]法[ㄈㄚˇ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]","rock_math",46,9,44,"iron_helm","","九[ㄐㄧㄡˇ]九[ㄐㄧㄡˇ]乘[ㄔㄥˊ]法[ㄈㄚˇ]表[ㄅㄧㄠˇ]的[˙ㄉㄜ]考[ㄎㄠˇ]驗[ㄧㄢˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["ma_7","math",7,false,false,"時[ㄕˊ]鐘[ㄓㄨㄥ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]","golem_zh",49,9,48,"flame_sword","","滴[ㄉㄧ]答[ㄉㄚ]滴[ㄉㄧ]答[ㄉㄚ]，現[ㄒㄧㄢˋ]在[ㄗㄞˋ]幾[ㄐㄧˇ]點[ㄉㄧㄢˇ]幾[ㄐㄧˇ]分[ㄈㄣ]？"],
    ["ma_8","math",8,false,false,"幾[ㄐㄧˇ]何[ㄏㄜˊ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]","crab_sci",52,9,50,"knight_gauntlets","","三[ㄙㄢ]角[ㄐㄧㄠˇ]形[ㄒㄧㄥˊ]跟[ㄍㄣ]正[ㄓㄥˋ]方[ㄈㄤ]形[ㄒㄧㄥˊ]，哪[ㄋㄚˇ]個[˙ㄍㄜ]邊[ㄅㄧㄢ]多[ㄉㄨㄛ]？"],
    ["ma_9","math",9,false,false,"心[ㄒㄧㄣ]算[ㄙㄨㄢˋ]暗[ㄢˋ]黑[ㄏㄟ]騎[ㄑㄧˊ]士[ㄕˋ]","knight_boss",55,10,52,"flame_sword","","快[ㄎㄨㄞˋ]速[ㄙㄨˋ]心[ㄒㄧㄣ]算[ㄙㄨㄢˋ]的[˙ㄉㄜ]騎[ㄑㄧˊ]士[ㄕˋ]擋[ㄉㄤˇ]住[ㄓㄨˋ]去[ㄑㄩˋ]路[ㄌㄨˋ]！"],
    ["ma_10","math",10,true,false,"火[ㄏㄨㄛˇ]山[ㄕㄢ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]","lava_math",60,10,58,"flame_sword","","數[ㄕㄨˋ]學[ㄒㄩㄝˊ]火[ㄏㄨㄛˇ]山[ㄕㄢ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]王[ㄨㄤˊ]現[ㄒㄧㄢˋ]身[ㄕㄣ]！"],
    ["sc_1","science",1,false,false,"泡[ㄆㄠˋ]泡[ㄆㄠˋ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]","crab_sci",28,6,26,"silver_armor","","吐[ㄊㄨˇ]著[˙ㄓㄜ]泡[ㄆㄠˋ]泡[ㄆㄠˋ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]橫[ㄏㄥˊ]著[˙ㄓㄜ]走[ㄗㄡˇ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"],
    ["sc_2","science",2,false,false,"雷[ㄌㄟˊ]雲[ㄩㄣˊ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]","jelly_sci",32,7,30,"wizard_hat","star_boots","閃[ㄕㄢˇ]著[˙ㄓㄜ]藍[ㄌㄢˊ]光[ㄍㄨㄤ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]飄[ㄆㄧㄠ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["sc_3","science",3,true,false,"四[ㄙˋ]季[ㄐㄧˋ]大[ㄉㄚˋ]樹[ㄕㄨˋ]精[ㄐㄧㄥ]","tree_sci",38,8,36,"thunder_wand","","海[ㄏㄞˇ]岸[ㄢˋ]守[ㄕㄡˇ]護[ㄏㄨˋ]神[ㄕㄣˊ]樹[ㄕㄨˋ]考[ㄎㄠˇ]驗[ㄧㄢˋ]你[ㄋㄧˇ]的[˙ㄉㄜ]自[ㄗˋ]然[ㄖㄢˊ]知[ㄓ]識[ㄕˋ]！"],
    ["sc_4","science",4,false,false,"貝[ㄅㄟˋ]殼[ㄎㄜˊ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]","crab_sci",42,8,40,"silver_armor","","背[ㄅㄟ]著[˙ㄓㄜ]漂[ㄆㄧㄠ]亮[ㄌㄧㄤˋ]貝[ㄅㄟˋ]殼[ㄎㄜˊ]的[˙ㄉㄜ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["sc_5","science",5,false,false,"電[ㄉㄧㄢˋ]光[ㄍㄨㄤ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]","jelly_sci",45,9,44,"star_boots","","滋[ㄗ]滋[ㄗ]作[ㄗㄨㄛˋ]響[ㄒㄧㄤˇ]的[˙ㄉㄜ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]發[ㄈㄚ]出[ㄔㄨ]電[ㄉㄧㄢˋ]光[ㄍㄨㄤ]！"],
    ["sc_6","science",6,false,false,"海[ㄏㄞˇ]風[ㄈㄥ]小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]","bat_zh",48,9,46,"wizard_hat","","乘[ㄔㄥˊ]著[˙ㄓㄜ]海[ㄏㄞˇ]風[ㄈㄥ]飛[ㄈㄟ]翔[ㄒㄧㄤˊ]的[˙ㄉㄜ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]！"],
    ["sc_7","science",7,false,false,"潮[ㄔㄠˊ]汐[ㄒㄧˋ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]","rock_math",52,10,50,"silver_armor","","海[ㄏㄞˇ]邊[ㄅㄧㄢ]的[˙ㄉㄜ]礁[ㄐㄧㄠ]石[ㄕˊ]動[ㄉㄨㄥˋ]起[ㄑㄧˇ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["sc_8","science",8,false,false,"天[ㄊㄧㄢ]氣[ㄑㄧˋ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]","owl_en",55,10,54,"star_boots","","晴[ㄑㄧㄥˊ]天[ㄊㄧㄢ]雨[ㄩˇ]天[ㄊㄧㄢ]，貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]都[ㄉㄡ]知[ㄓ]道[ㄉㄠˋ]！"],
    ["sc_9","science",9,false,false,"星[ㄒㄧㄥ]空[ㄎㄨㄥ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]怪[ㄍㄨㄞˋ]","lava_math",58,10,56,"thunder_wand","","地[ㄉㄧˋ]球[ㄑㄧㄡˊ]與[ㄩˇ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]的[˙ㄉㄜ]奧[ㄠˋ]秘[ㄇㄧˋ]考[ㄎㄠˇ]驗[ㄧㄢˋ]！"],
    ["sc_10","science",10,true,false,"海[ㄏㄞˇ]岸[ㄢˋ]古[ㄍㄨˇ]老[ㄌㄠˇ]大[ㄉㄚˋ]樹[ㄕㄨˋ]王[ㄨㄤˊ]","tree_sci",64,11,62,"thunder_wand","","自[ㄗˋ]然[ㄖㄢˊ]海[ㄏㄞˇ]岸[ㄢˋ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]守[ㄕㄡˇ]護[ㄏㄨˋ]神[ㄕㄣˊ]樹[ㄕㄨˋ]王[ㄨㄤˊ]現[ㄒㄧㄢˋ]身[ㄕㄣ]！"],
    ["boss_1","castle",1,true,false,"暗[ㄢˋ]黑[ㄏㄟ]騎[ㄑㄧˊ]士[ㄕˋ]","knight_boss",68,11,68,"holy_shield","star_robe,star_cape,dragon_gauntlets","魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]的[˙ㄉㄜ]守[ㄕㄡˇ]門[ㄇㄣˊ]騎[ㄑㄧˊ]士[ㄕˋ]擋[ㄉㄤˇ]住[ㄓㄨˋ]去[ㄑㄩˋ]路[ㄌㄨˋ]！"],
    ["boss_2","castle",2,false,false,"城[ㄔㄥˊ]堡[ㄅㄠˇ]魔[ㄇㄛˊ]法[ㄈㄚˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]","bat_zh",72,11,72,"star_robe","","城[ㄔㄥˊ]堡[ㄅㄠˇ]走[ㄗㄡˇ]廊[ㄌㄤˊ]飛[ㄈㄟ]出[ㄔㄨ]了[˙ㄌㄜ]魔[ㄇㄛˊ]法[ㄈㄚˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]！"],
    ["boss_3","castle",3,false,false,"魔[ㄇㄛˊ]導[ㄉㄠˇ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]","jelly_sci",76,12,76,"star_cape","","散[ㄙㄢˋ]發[ㄈㄚ]紫[ㄗˇ]光[ㄍㄨㄤ]的[˙ㄉㄜ]魔[ㄇㄛˊ]導[ㄉㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]飄[ㄆㄧㄠ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"],
    ["boss_4","castle",4,false,false,"黑[ㄏㄟ]曜[ㄧㄠˋ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]","golem_zh",82,12,82,"dragon_gauntlets","","巨[ㄐㄩˋ]大[ㄉㄚˋ]的[˙ㄉㄜ]黑[ㄏㄟ]曜[ㄧㄠˋ]石[ㄕˊ]守[ㄕㄡˇ]衛[ㄨㄟˋ]擋[ㄉㄤˇ]在[ㄗㄞˋ]大[ㄉㄚˋ]廳[ㄊㄧㄥ]！"],
    ["boss_5","castle",5,false,false,"烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]魔[ㄇㄛˊ]龍[ㄌㄨㄥˊ]","dragon_math",88,12,88,"holy_shield","","城[ㄔㄥˊ]堡[ㄅㄠˇ]飼[ㄙˋ]養[ㄧㄤˇ]的[˙ㄉㄜ]烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]魔[ㄇㄛˊ]龍[ㄌㄨㄥˊ]咆[ㄆㄠˊ]哮[ㄒㄧㄠ]著[˙ㄓㄜ]！"],
    ["boss_6","castle",6,false,false,"暗[ㄢˋ]夜[ㄧㄝˋ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]","owl_en",94,13,95,"star_robe","","聰[ㄘㄨㄥ]明[ㄇㄧㄥˊ]的[˙ㄉㄜ]暗[ㄢˋ]夜[ㄧㄝˋ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]出[ㄔㄨ]現[ㄒㄧㄢˋ]了[˙ㄌㄜ]！"],
    ["boss_7","castle",7,false,false,"熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]魔[ㄇㄛˊ]像[ㄒㄧㄤˋ]","lava_math",100,13,102,"star_cape","","熾[ㄔˋ]熱[ㄖㄜˋ]的[˙ㄉㄜ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]魔[ㄇㄛˊ]像[ㄒㄧㄤˋ]從[ㄘㄨㄥˊ]地[ㄉㄧˋ]底[ㄉㄧˇ]升[ㄕㄥ]起[ㄑㄧˇ]！"],
    ["boss_8","castle",8,false,false,"枯[ㄎㄨ]木[ㄇㄨˋ]魔[ㄇㄛˊ]樹[ㄕㄨˋ]王[ㄨㄤˊ]","tree_sci",106,14,110,"dragon_gauntlets","","城[ㄔㄥˊ]堡[ㄅㄠˇ]中[ㄓㄨㄥ]庭[ㄊㄧㄥˊ]的[˙ㄉㄜ]魔[ㄇㄛˊ]樹[ㄕㄨˋ]王[ㄨㄤˊ]甦[ㄙㄨ]醒[ㄒㄧㄥˇ]了[˙ㄌㄜ]！"],
    ["boss_9","castle",9,true,false,"魔[ㄇㄛˊ]王[ㄨㄤˊ]親[ㄑㄧㄣ]衛[ㄨㄟˋ]騎[ㄑㄧˊ]士[ㄕˋ]","knight_boss",112,14,120,"holy_shield","star_blade,dragon_armor","大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]親[ㄑㄧㄣ]衛[ㄨㄟˋ]騎[ㄑㄧˊ]士[ㄕˋ]！"],
    ["boss_final","castle",10,true,true,"暗[ㄢˋ]黑[ㄏㄟ]題[ㄊㄧˊ]庫[ㄎㄨˋ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]","demon_king",120,15,140,"gold_crown","star_blade,dragon_armor,rainbow_shield,gold_wings,dragon_boots","最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]現[ㄒㄧㄢˋ]身[ㄕㄣ]！小[ㄒㄧㄠˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]，用[ㄩㄥˋ]智[ㄓˋ]慧[ㄏㄨㄟˋ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]吧[˙ㄅㄚ]！"]
  ];
  return list.map(function (row, idx) {
    var rNum = idx + 2;
    var url = ASSET_BASE_URL + "/monsters/" + row[6] + ".png";
    return row.concat([url, '=IF(N' + rNum + '="","",IMAGE(N' + rNum + ',1))']);
  });
}

function seedEquipmentRows() {
  // id, slot, reqLevel, nameZy, atk, def, hp, mp, str, int, reqVit, reqMp, reqInt, reqStr, bonusCard, starter, descZy
  var list = [
    ["wood_sword",       "weapon", 1, "木[ㄇㄨˋ]頭[˙ㄊㄡ]小[ㄒㄧㄠˇ]劍[ㄐㄧㄢˋ]",           2, 0,  0,  0, 0, 0, 0, 0, 0, 0, "",           true,  "新[ㄒㄧㄣ]手[ㄕㄡˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]的[˙ㄉㄜ]第[ㄉㄧˋ]一[ㄧ]把[ㄅㄚˇ]劍[ㄐㄧㄢˋ]"],
    ["iron_sword",       "weapon", 2, "亮[ㄌㄧㄤˋ]晶[ㄐㄧㄥ]晶[ㄐㄧㄥ]鐵[ㄊㄧㄝˇ]劍[ㄐㄧㄢˋ]", 5, 0,  0,  0, 1, 0, 0, 0, 0, 2, "",           false, "攻[ㄍㄨㄥ]擊[ㄐㄧˊ]力[ㄌㄧˋ]變[ㄅㄧㄢˋ]強[ㄑㄧㄤˊ]了[˙ㄌㄜ]！"],
    ["flame_sword",        "weapon", 4, "烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]大[ㄉㄚˋ]劍[ㄐㄧㄢˋ]",           9, 0,  5,  2, 2, 0, 0, 0, 0, 3, "fireball",   false, "帶[ㄉㄞˋ]著[˙ㄓㄜ]火[ㄏㄨㄛˇ]焰[ㄧㄢˋ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]的[˙ㄉㄜ]神[ㄕㄣˊ]劍[ㄐㄧㄢˋ]"],
    ["diamond_slingshot",  "weapon", 5, "鑽[ㄗㄨㄢˋ]石[ㄕˊ]彈[ㄉㄢˋ]弓[ㄍㄨㄥ]",            11, 1,  6,  4, 2, 1, 0, 0, 1, 3, "",           false, "發[ㄈㄚ]射[ㄕㄜˋ]閃[ㄕㄢˇ]亮[ㄌㄧㄤˋ]鑽[ㄗㄨㄢˋ]石[ㄕˊ]彈[ㄉㄢˋ]珠[ㄓㄨ]的[˙ㄉㄜ]超[ㄔㄠ]酷[ㄎㄨˋ]彈[ㄉㄢˋ]弓[ㄍㄨㄥ]！"],
    ["thunder_wand",       "weapon", 6, "閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]魔[ㄇㄛˊ]法[ㄈㄚˇ]杖[ㄓㄤˋ]",    10, 1,  5,  6, 0, 2, 0, 2, 3, 0, "thunder",    false, "召[ㄓㄠˋ]喚[ㄏㄨㄢˋ]閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"],
    ["star_blade",         "weapon", 8, "星[ㄒㄧㄥ]辰[ㄔㄣˊ]聖[ㄕㄥˋ]劍[ㄐㄧㄢˋ]",          15, 2, 10,  6, 3, 2, 0, 0, 3, 5, "star_burst", false, "打[ㄉㄚˇ]敗[ㄅㄞˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]傳[ㄔㄨㄢˊ]說[ㄕㄨㄛ]聖[ㄕㄥˋ]劍[ㄐㄧㄢˋ]！"],
    ["diamond_bow",        "weapon", 8, "鑽[ㄗㄨㄢˋ]石[ㄕˊ]弓[ㄍㄨㄥ]箭[ㄐㄧㄢˋ]",          16, 1,  8,  6, 3, 2, 0, 0, 2, 5, "",           false, "射[ㄕㄜˋ]出[ㄔㄨ]閃[ㄕㄢˇ]耀[ㄧㄠˋ]鑽[ㄗㄨㄢˋ]石[ㄕˊ]光[ㄍㄨㄤ]箭[ㄐㄧㄢˋ]的[˙ㄉㄜ]傳[ㄔㄨㄢˊ]說[ㄕㄨㄛ]神[ㄕㄣˊ]弓[ㄍㄨㄥ]！"],

    ["wood_shield",      "shield", 1, "小[ㄒㄧㄠˇ]木[ㄇㄨˋ]盾[ㄉㄨㄣˋ]",                    0, 2,  4,  0, 0, 0, 0, 0, 0, 0, "",           false, "擋[ㄉㄤˇ]住[ㄓㄨˋ]小[ㄒㄧㄠˇ]怪[ㄍㄨㄞˋ]物[ㄨˋ]的[˙ㄉㄜ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]"],
    ["iron_shield",      "shield", 3, "騎[ㄑㄧˊ]士[ㄕˋ]鐵[ㄊㄧㄝˇ]盾[ㄉㄨㄣˋ]",            0, 4,  8,  0, 0, 0, 2, 0, 0, 2, "",           false, "非[ㄈㄟ]常[ㄔㄤˊ]堅[ㄐㄧㄢ]固[ㄍㄨˋ]的[˙ㄉㄜ]銀[ㄧㄣˊ]色[ㄙㄜˋ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]"],
    ["holy_shield",      "shield", 6, "聖[ㄕㄥˋ]光[ㄍㄨㄤ]黃[ㄏㄨㄤˊ]金[ㄐㄧㄣ]盾[ㄉㄨㄣˋ]", 1, 6, 14,  4, 0, 1, 3, 0, 2, 0, "",           false, "閃[ㄕㄢˇ]耀[ㄧㄠˋ]金[ㄐㄧㄣ]光[ㄍㄨㄤ]保[ㄅㄠˇ]護[ㄏㄨˋ]勇[ㄩㄥˇ]者[ㄓㄜˇ]"],
    ["rainbow_shield",   "shield", 8, "彩[ㄘㄞˇ]虹[ㄏㄨㄥˊ]星[ㄒㄧㄥ]盾[ㄉㄨㄣˋ]",          2, 8, 18,  6, 1, 2, 4, 2, 0, 0, "",           false, "七[ㄑㄧ]彩[ㄘㄞˇ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]守[ㄕㄡˇ]護[ㄏㄨˋ]全[ㄑㄩㄢˊ]身[ㄕㄣ]！"],

    ["cloth_tunic",      "armor",  1, "勇[ㄩㄥˇ]者[ㄓㄜˇ]布[ㄅㄨˋ]衣[ㄧ]",                  0, 1,  5,  0, 0, 0, 0, 0, 0, 0, "",           true,  "舒[ㄕㄨ]服[ㄈㄨˊ]又[ㄧㄡˋ]好[ㄏㄠˇ]跑[ㄆㄠˇ]跳[ㄊㄧㄠˋ]的[˙ㄉㄜ]衣[ㄧ]服[ㄈㄨˊ]"],
    ["leather_vest",     "armor",  2, "森[ㄙㄣ]林[ㄌㄧㄣˊ]皮[ㄆㄧˊ]甲[ㄐㄧㄚˇ]",            1, 2, 10,  0, 0, 0, 0, 0, 0, 0, "",           false, "冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]家[ㄐㄧㄚ]喜[ㄒㄧˇ]歡[ㄏㄨㄢ]穿[ㄔㄨㄢ]的[˙ㄉㄜ]皮[ㄆㄧˊ]背[ㄅㄟˋ]心[ㄒㄧㄣ]"],
    ["silver_armor",     "armor",  4, "白[ㄅㄞˊ]銀[ㄧㄣˊ]鎧[ㄎㄞˇ]甲[ㄐㄧㄚˇ]",            1, 4, 16,  0, 1, 0, 2, 0, 0, 2, "",           false, "亮[ㄌㄧㄤˋ]閃[ㄕㄢˇ]閃[ㄕㄢˇ]的[˙ㄉㄜ]騎[ㄑㄧˊ]士[ㄕˋ]盔[ㄎㄨㄟ]甲[ㄐㄧㄚˇ]"],
    ["star_robe",        "armor",  6, "星[ㄒㄧㄥ]辰[ㄔㄣˊ]魔[ㄇㄛˊ]法[ㄈㄚˇ]袍[ㄆㄠˊ]",      2, 4, 18, 10, 0, 3, 0, 3, 3, 0, "",           false, "繡[ㄒㄧㄡˋ]滿[ㄇㄢˇ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]的[˙ㄉㄜ]神[ㄕㄣˊ]奇[ㄑㄧˊ]長[ㄔㄤˊ]袍[ㄆㄠˊ]"],
    ["skull_armor",      "armor",  7, "骷[ㄎㄨ]髏[ㄌㄡˊ]頭[ㄊㄡˊ]盔[ㄎㄨㄟ]甲[ㄐㄧㄚˇ]",    3, 6, 24,  4, 2, 1, 3, 0, 0, 3, "",           false, "刻[ㄎㄜˋ]著[˙ㄓㄜ]超[ㄔㄠ]帥[ㄕㄨㄞˋ]骷[ㄎㄨ]髏[ㄌㄡˊ]頭[ㄊㄡˊ]的[˙ㄉㄜ]暗[ㄢˋ]影[ㄧㄥˇ]戰[ㄓㄢˋ]甲[ㄐㄧㄚˇ]！"],
    ["dragon_armor",     "armor",  8, "紅[ㄏㄨㄥˊ]龍[ㄌㄨㄥˊ]神[ㄕㄣˊ]甲[ㄐㄧㄚˇ]",        4, 7, 28,  5, 2, 0, 4, 0, 0, 4, "",           false, "最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]勇[ㄩㄥˇ]者[ㄓㄜˇ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]的[˙ㄉㄜ]龍[ㄌㄨㄥˊ]鱗[ㄌㄧㄣˊ]甲[ㄐㄧㄚˇ]"],

    ["red_bandana",      "helmet", 1, "熱[ㄖㄜˋ]血[ㄒㄧㄝˇ]紅[ㄏㄨㄥˊ]頭[ㄊㄡˊ]巾[ㄐㄧㄣ]",  2, 1,  4,  0, 1, 0, 0, 0, 0, 0, "",           false, "戴[ㄉㄞˋ]上[ㄕㄤˋ]就[ㄐㄧㄡˋ]充[ㄔㄨㄥ]滿[ㄇㄢˇ]勇[ㄩㄥˇ]氣[ㄑㄧˋ]！"],
    ["straw_hat",        "helmet", 2, "冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]草[ㄘㄠˇ]帽[ㄇㄠˋ]",              1, 2,  8,  2, 0, 0, 0, 0, 0, 0, "",           false, "在[ㄗㄞˋ]草[ㄘㄠˇ]原[ㄩㄢˊ]探[ㄊㄢˋ]險[ㄒㄧㄢˇ]最[ㄗㄨㄟˋ]棒[ㄅㄤˋ]的[˙ㄉㄜ]帽[ㄇㄠˋ]子[˙ㄗ]"],
    ["iron_helm",        "helmet", 4, "騎[ㄑㄧˊ]士[ㄕˋ]頭[ㄊㄡˊ]盔[ㄎㄨㄟ]",                2, 4, 10,  0, 1, 0, 2, 0, 0, 2, "",           false, "保[ㄅㄠˇ]護[ㄏㄨˋ]腦[ㄋㄠˇ]袋[ㄉㄞˋ]不[ㄅㄨˋ]受[ㄕㄡˋ]傷[ㄕㄤ]"],
    ["wizard_hat",       "helmet", 5, "星[ㄒㄧㄥ]空[ㄎㄨㄥ]魔[ㄇㄛˊ]法[ㄈㄚˇ]帽[ㄇㄠˋ]",      2, 3, 10,  8, 0, 3, 0, 2, 3, 0, "",           false, "戴[ㄉㄞˋ]上[ㄕㄤˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]聰[ㄘㄨㄥ]明[ㄇㄧㄥˊ]喔[ㄛ]！"],
    ["gold_crown",       "helmet", 8, "勇[ㄩㄥˇ]者[ㄓㄜˇ]黃[ㄏㄨㄤˊ]金[ㄐㄧㄣ]王[ㄨㄤˊ]冠[ㄍㄨㄢ]", 5, 5, 20, 10, 2, 3, 3, 0, 4, 0, "",   false, "打[ㄉㄚˇ]敗[ㄅㄞˋ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]榮[ㄖㄨㄥˊ]耀[ㄧㄠˋ]王[ㄨㄤˊ]冠[ㄍㄨㄢ]！"],

    ["red_cape",           "cape", 3, "勇[ㄩㄥˇ]者[ㄓㄜˇ]紅[ㄏㄨㄥˊ]披[ㄆㄧ]風[ㄈㄥ]",        2, 2,  6,  2, 1, 0, 0, 0, 0, 2, "",           false, "風[ㄈㄥ]吹[ㄔㄨㄟ]起[ㄑㄧˇ]來[ㄌㄞˊ]超[ㄔㄠ]級[ㄐㄧˊ]帥[ㄕㄨㄞˋ]！"],
    ["star_cape",          "cape", 6, "星[ㄒㄧㄥ]光[ㄍㄨㄤ]披[ㄆㄧ]風[ㄈㄥ]",                2, 3, 12,  8, 0, 2, 0, 2, 3, 0, "",           false, "夜[ㄧㄝˋ]晚[ㄨㄢˇ]會[ㄏㄨㄟˋ]發[ㄈㄚ]亮[ㄌㄧㄤˋ]的[˙ㄉㄜ]披[ㄆㄧ]風[ㄈㄥ]"],
    ["invisibility_cloak", "cape", 7, "隱[ㄧㄣˇ]形[ㄒㄧㄥˊ]斗[ㄉㄡˇ]篷[ㄆㄥˊ]",              3, 6, 16, 10, 1, 3, 0, 2, 3, 0, "",           false, "披[ㄆㄧ]上[ㄕㄤˋ]就[ㄐㄧㄡˋ]像[ㄒㄧㄤˋ]消[ㄒㄧㄠ]失[ㄕ]在[ㄗㄞˋ]空[ㄎㄨㄥ]氣[ㄑㄧˋ]中[ㄓㄨㄥ]的[˙ㄉㄜ]魔[ㄇㄛˊ]法[ㄈㄚˇ]斗[ㄉㄡˇ]篷[ㄆㄥˊ]！"],
    ["gold_wings",         "cape", 8, "天[ㄊㄧㄢ]使[ㄕˇ]金[ㄐㄧㄣ]翅[ㄔˋ]膀[ㄅㄤˇ]",          4, 5, 20, 10, 2, 2, 3, 3, 3, 0, "",           false, "帶[ㄉㄞˋ]著[˙ㄓㄜ]勇[ㄩㄥˇ]者[ㄓㄜˇ]飛[ㄈㄟ]向[ㄒㄧㄤˋ]勝[ㄕㄥˋ]利[ㄌㄧˋ]！"],

    ["cloth_gloves",     "gloves", 1, "棉[ㄇㄧㄢˊ]布[ㄅㄨˋ]小[ㄒㄧㄠˇ]手[ㄕㄡˇ]套[ㄊㄠˋ]",    1, 1,  2,  0, 1, 0, 0, 0, 0, 0, "",           true,  "軟[ㄖㄨㄢˇ]綿[ㄇㄧㄢˊ]綿[ㄇㄧㄢˊ]的[˙ㄉㄜ]新[ㄒㄧㄣ]手[ㄕㄡˇ]手[ㄕㄡˇ]套[ㄊㄠˋ]"],
    ["leather_gloves",   "gloves", 2, "獵[ㄌㄧㄝˋ]人[ㄖㄣˊ]皮[ㄆㄧˊ]手[ㄕㄡˇ]套[ㄊㄠˋ]",      2, 2,  5,  0, 2, 0, 0, 0, 0, 2, "",           false, "抓[ㄓㄨㄚ]劍[ㄐㄧㄢˋ]更[ㄍㄥˋ]穩[ㄨㄣˇ]，力[ㄌㄧˋ]量[ㄌㄧㄤˋ]提[ㄊㄧˊ]升[ㄕㄥ]！"],
    ["knight_gauntlets", "gloves", 4, "騎[ㄑㄧˊ]士[ㄕˋ]鐵[ㄊㄧㄝˇ]護[ㄏㄨˋ]手[ㄕㄡˇ]",        4, 3,  8,  0, 3, 0, 2, 0, 0, 3, "",           false, "厚[ㄏㄡˋ]實[ㄕˊ]的[˙ㄉㄜ]銀[ㄧㄣˊ]色[ㄙㄜˋ]鐵[ㄊㄧㄝˇ]手[ㄕㄡˇ]套[ㄊㄠˋ]！"],
    ["dragon_gauntlets", "gloves", 7, "炎[ㄧㄢˊ]龍[ㄌㄨㄥˊ]神[ㄕㄣˊ]手[ㄕㄡˇ]套[ㄊㄠˋ]",      6, 4, 12,  4, 4, 2, 0, 0, 2, 5, "",           false, "蘊[ㄩㄣˋ]含[ㄏㄢˊ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]怪[ㄍㄨㄞˋ]力[ㄌㄧˋ]的[˙ㄉㄜ]傳[ㄔㄨㄢˊ]說[ㄕㄨㄛ]護[ㄏㄨˋ]手[ㄕㄡˇ]！"],

    ["leather_boots",    "boots",  1, "冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]小[ㄒㄧㄠˇ]皮[ㄆㄧˊ]靴[ㄒㄩㄝ]",    0, 1,  5,  2, 0, 0, 0, 0, 0, 0, "",           true,  "走[ㄗㄡˇ]山[ㄕㄢ]路[ㄌㄨˋ]也[ㄧㄝˇ]不[ㄅㄨˋ]累[ㄌㄟˋ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]靴[ㄒㄩㄝ]子[˙ㄗ]"],
    ["swift_boots",      "boots",  2, "疾[ㄐㄧˊ]風[ㄈㄥ]快[ㄎㄨㄞˋ]跑[ㄆㄠˇ]鞋[ㄒㄧㄝˊ]",      1, 2, 10,  4, 1, 0, 2, 0, 0, 0, "",           false, "跑[ㄆㄠˇ]得[˙ㄉㄜ]像[ㄒㄧㄤˋ]風[ㄈㄥ]一[ㄧ]樣[ㄧㄤˋ]快[ㄎㄨㄞˋ]！"],
    ["star_boots",       "boots",  5, "星[ㄒㄧㄥ]光[ㄍㄨㄤ]魔[ㄇㄛˊ]法[ㄈㄚˇ]靴[ㄒㄩㄝ]",      1, 3, 12,  8, 0, 2, 0, 2, 3, 0, "",           false, "走[ㄗㄡˇ]路[ㄌㄨˋ]會[ㄏㄨㄟˋ]灑[ㄙㄚˇ]出[ㄔㄨ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]魔[ㄇㄛˊ]力[ㄌㄧˋ]！"],
    ["dragon_boots",     "boots",  7, "勇[ㄩㄥˇ]者[ㄓㄜˇ]龍[ㄌㄨㄥˊ]鱗[ㄌㄧㄣˊ]靴[ㄒㄩㄝ]",    3, 5, 18,  6, 2, 1, 4, 0, 0, 4, "",           false, "踏[ㄊㄚˋ]碎[ㄙㄨㄟˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]地[ㄉㄧˋ]板[ㄅㄢˇ]的[˙ㄉㄜ]超[ㄔㄠ]強[ㄑㄧㄤˊ]神[ㄕㄣˊ]靴[ㄒㄩㄝ]！"]
  ];
  return list.map(function (row, idx) {
    var rNum = idx + 2;
    var iconUrl = ASSET_BASE_URL + "/equipment/icons/" + row[0] + ".png";
    var layerUrl = ASSET_BASE_URL + "/equipment/layers/" + row[0] + ".png";
    return row.concat([
      iconUrl,
      '=IF(R' + rNum + '="","",IMAGE(R' + rNum + ',1))',
      layerUrl,
      '=IF(T' + rNum + '="","",IMAGE(T' + rNum + ',1))'
    ]);
  });
}

function seedCardsRows() {
  var list = [
    ["hero_slash",   "勇[ㄩㄥˇ]者[ㄓㄜˇ]斬[ㄓㄢˇ]",             "attack", "slash",  "slash",  "red",   6, 1.0, 0, 0,   0, 0,  0,    "用[ㄩㄥˋ]力[ㄌㄧˋ]揮[ㄏㄨㄟ]劍[ㄐㄧㄢˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！（吃[ㄔ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]）"],
    ["guard_shield", "守[ㄕㄡˇ]護[ㄏㄨˋ]盾[ㄉㄨㄣˋ]",           "shield", "shield", "shield", "blue",  0, 0,   8, 1.2, 3, 0,  0,    "舉[ㄐㄩˇ]起[ㄑㄧˇ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]擋[ㄉㄤˇ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]，順[ㄕㄨㄣˋ]便[ㄅㄧㄢˋ]撞[ㄓㄨㄤˋ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"],
    ["heal_potion",  "回[ㄏㄨㄟˊ]血[ㄒㄧㄝˇ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]", "heal",   "heal",   "heal",   "green", 0, 0,   0, 0,   0, 12, 0.25, "喝[ㄏㄜ]下[ㄒㄧㄚˋ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]，補[ㄅㄨˇ]滿[ㄇㄢˇ]體[ㄊㄧˇ]力[ㄌㄧˋ]！"]
  ];
  return list.map(function (row, idx) {
    var rNum = idx + 2;
    var artUrl = ASSET_BASE_URL + "/cards/" + row[3] + ".png";
    return row.concat([artUrl, '=IF(O' + rNum + '="","",IMAGE(O' + rNum + ',1))']);
  });
}

function seedSkillsRows() {
  // id, nameZy, type, art, sfx, color, reqInt, mpCost, basePower, atkScale, intScale, baseShield, defScale, chipDamage, baseHeal, hpScale, unlockStageId, descZy
  var list = [
    ["wind_slash", "疾[ㄐㄧˊ]風[ㄈㄥ]連[ㄌㄧㄢˊ]斬[ㄓㄢˇ]",       "attack", "slash",   "slash",   "red",    2,  3, 16, 1.25, 3.0,  0, 0,   0,  0, 0,    "zh_1",           "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 3 魔[ㄇㄛˊ]力[ㄌㄧˋ]快[ㄎㄨㄞˋ]速[ㄙㄨˋ]連[ㄌㄧㄢˊ]斬[ㄓㄢˇ]，破[ㄆㄛˋ]壞[ㄏㄨㄞˋ]力[ㄌㄧˋ]大[ㄉㄚˋ]增[ㄗㄥ]！"],
    ["fireball",   "火[ㄏㄨㄛˇ]球[ㄑㄧㄡˊ]術[ㄕㄨˋ]",             "attack", "fire",    "fire",    "orange", 2,  4, 20, 1.2,  4.0,  0, 0,   0,  0, 0,    "ma_1",           "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 4 魔[ㄇㄛˊ]力[ㄌㄧˋ]發[ㄈㄚ]射[ㄕㄜˋ]爆[ㄅㄠˋ]裂[ㄌㄧㄝˋ]大[ㄉㄚˋ]火[ㄏㄨㄛˇ]球[ㄑㄧㄡˊ]！"],
    ["iron_guard", "鋼[ㄍㄤ]鐵[ㄊㄧㄝˇ]壁[ㄅㄧˋ]壘[ㄌㄟˇ]",       "shield", "shield",  "shield",  "blue",   3,  4,  0, 0,    2.5, 18, 1.6, 10,  0, 0,    "zh_3",           "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 4 魔[ㄇㄛˊ]力[ㄌㄧˋ]築[ㄓㄨˊ]起[ㄑㄧˇ]超[ㄔㄠ]厚[ㄏㄡˋ]鐵[ㄊㄧㄝˇ]壁[ㄅㄧˋ]並[ㄅㄧㄥˋ]重[ㄓㄨㄥˋ]擊[ㄐㄧˊ]！"],
    ["holy_heal",  "聖[ㄕㄥˋ]光[ㄍㄨㄤ]治[ㄓˋ]癒[ㄩˋ]",           "heal",   "heal",    "heal",    "green",  3,  5,  0, 0,    4.0,  0, 0,   0, 28, 0.35, "en_3",           "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 5 魔[ㄇㄛˊ]力[ㄌㄧˋ]大[ㄉㄚˋ]量[ㄌㄧㄤˋ]回[ㄏㄨㄟˊ]復[ㄈㄨˋ]體[ㄊㄧˇ]力[ㄌㄧˋ]！"],
    ["ink_slash",  "神[ㄕㄣˊ]筆[ㄅㄧˇ]破[ㄆㄛˋ]魔[ㄇㄛˊ]斬[ㄓㄢˇ]", "attack", "brush",   "slash",   "gold",   3,  5, 26, 1.3,  4.5,  0, 0,   0,  0, 0,    "town_writing_1", "新竹市書[ㄕㄨ]法[ㄈㄚˇ]學[ㄒㄩㄝˊ]堂[ㄊㄤˊ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]高[ㄍㄠ]威[ㄨㄟ]力[ㄌㄧˋ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]！"],
    ["thunder",    "閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]擊[ㄐㄧˊ]",               "attack", "thunder", "thunder", "gold",   5,  7, 34, 1.4,  5.5,  0, 0,   0,  0, 0,    "sc_2",           "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 7 魔[ㄇㄛˊ]力[ㄌㄧˋ]召[ㄓㄠˋ]喚[ㄏㄨㄢˋ]雷[ㄌㄟˊ]霆[ㄊㄧㄥˊ]轟[ㄏㄨㄥ]炸[ㄓㄚˋ]！"],
    ["star_burst", "星[ㄒㄧㄥ]辰[ㄔㄣˊ]大[ㄉㄚˋ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]", "attack", "star",  "thunder", "gold",   7, 10, 50, 1.6,  7.5,  0, 0,   0,  0, 0,    "boss_1",         "究[ㄐㄧㄡˋ]極[ㄐㄧˊ]智[ㄓˋ]慧[ㄏㄨㄟˋ]奧[ㄠˋ]義[ㄧˋ]！消[ㄒㄧㄠ]耗[ㄏㄠˋ] 10 魔[ㄇㄛˊ]力[ㄌㄧˋ]一[ㄧ]擊[ㄐㄧˊ]打[ㄉㄚˇ]飛[ㄈㄟ]魔[ㄇㄛˊ]王[ㄨㄤˊ]！"]
  ];
  return list.map(function (row, idx) {
    var rNum = idx + 2;
    var iconUrl = ASSET_BASE_URL + "/cards/" + row[3] + ".png";
    return row.concat([iconUrl, '=IF(S' + rNum + '="","",IMAGE(S' + rNum + ',1))']);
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
