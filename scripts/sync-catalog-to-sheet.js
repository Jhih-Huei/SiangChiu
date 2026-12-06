#!/usr/bin/env node
/**
 * 單向同步腳本：將 game/js/game-data.js 的最新遊戲目錄同步到 Google Sheets（僅供開發者檢視）。
 *
 * 同步分頁：Worlds, Monsters, Equipment, Cards, Skills
 * （不碰 Players, Config, Questions 等動態資料）
 *
 * 用法：
 *   node scripts/sync-catalog-to-sheet.js
 *   node scripts/sync-catalog-to-sheet.js --dry-run
 *   node scripts/sync-catalog-to-sheet.js --spreadsheet-id <SPREADSHEET_ID>
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");

const DEFAULT_SPREADSHEET_ID = "18CaCieHRT9-r-pn1EavIVzfzxiE7zzcrhR4oDlryTKU";
const ASSET_BASE_URL = "https://jhih-huei.github.io/SiangChiu/game/assets";

function parseArgs(argv) {
  const opts = { dryRun: false, spreadsheetId: DEFAULT_SPREADSHEET_ID };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--dry-run") {
      opts.dryRun = true;
    } else if (argv[i] === "--spreadsheet-id" && argv[i + 1]) {
      opts.spreadsheetId = argv[++i];
    }
  }
  return opts;
}

function loadGameData() {
  const repoRoot = path.resolve(__dirname, "..");
  const dataPath = path.join(repoRoot, "game", "js", "game-data.js");
  const code = fs.readFileSync(dataPath, "utf8");
  const ctx = { window: {}, console };
  vm.runInNewContext(code, ctx, { filename: dataPath });
  if (!ctx.window.GameData) {
    throw new Error("無法從 game/js/game-data.js 載入 window.GameData");
  }
  return ctx.window.GameData;
}

function buildSheetPayloads(gd) {
  const worldsRows = [
    ["id", "subject", "icon", "theme", "nameZy", "subtitleZy", "requiresBosses"],
    ...gd.WORLDS.map((w) => [
      w.id,
      w.subject || "",
      w.icon || "",
      w.theme || "",
      w.nameZy || "",
      w.subtitleZy || "",
      Array.isArray(w.requiresBosses) ? w.requiresBosses.join(",") : ""
    ])
  ];

  const monstersRows = [
    [
      "id", "worldId", "order", "isBoss", "isFinalBoss", "nameZy", "monsterId",
      "hp", "atk", "exp", "dropItem", "extraDrops", "introZy", "spriteUrl", "imagePreview"
    ]
  ];
  let mRowNum = 2;
  for (const w of gd.WORLDS) {
    w.stages.forEach((st, idx) => {
      const spriteUrl = st.spriteUrl || `${ASSET_BASE_URL}/monsters/${st.monsterId}.png`;
      monstersRows.push([
        st.id,
        w.id,
        idx + 1,
        Boolean(st.isBoss),
        Boolean(st.isFinalBoss),
        st.nameZy || "",
        st.monsterId || "",
        Number(st.hp) || 0,
        Number(st.atk) || 0,
        Number(st.exp) || 0,
        st.dropItem || "",
        Array.isArray(st.extraDrops) ? st.extraDrops.join(",") : "",
        st.introZy || "",
        spriteUrl,
        `=IF(N${mRowNum}="","",IMAGE(N${mRowNum},1))`
      ]);
      mRowNum++;
    });
  }

  const equipmentItems = gd.EQUIPMENT.filter((it) => it && it.id && it.id !== "none");
  const equipmentRows = [
    [
      "id", "slot", "reqLevel", "nameZy", "atk", "def", "hp", "mp", "str", "int",
      "reqVit", "reqMp", "reqInt", "reqStr", "bonusCard", "starter", "descZy",
      "iconUrl", "iconPreview", "dollLayerUrl", "dollPreview"
    ],
    ...equipmentItems.map((it, idx) => {
      const rNum = idx + 2;
      const iconUrl = it.iconUrl || `${ASSET_BASE_URL}/equipment/icons/${it.id}.png`;
      const layerUrl = it.dollLayerUrl || `${ASSET_BASE_URL}/equipment/layers/${it.id}.png`;
      return [
        it.id,
        it.slot || "",
        Number(it.reqLevel) || 1,
        it.nameZy || "",
        Number(it.atk) || 0,
        Number(it.def) || 0,
        Number(it.hp) || 0,
        Number(it.mp) || 0,
        Number(it.str) || 0,
        Number(it.int) || 0,
        Number(it.reqVit) || 0,
        Number(it.reqMp) || 0,
        Number(it.reqInt) || 0,
        Number(it.reqStr) || 0,
        it.bonusCard || "",
        Boolean(it.starter),
        it.descZy || "",
        iconUrl,
        `=IF(R${rNum}="","",IMAGE(R${rNum},1))`,
        layerUrl,
        `=IF(T${rNum}="","",IMAGE(T${rNum},1))`
      ];
    })
  ];

  const baseCards = gd.CARDS.filter((c) => c && !c.isSkill);
  const cardsRows = [
    [
      "id", "nameZy", "type", "art", "sfx", "color",
      "basePower", "atkScale", "baseShield", "defScale", "chipDamage", "baseHeal"
    ],
    ...baseCards.map((c) => [
      c.id,
      c.nameZy || "",
      c.type || "",
      c.art || "",
      c.sfx || "",
      c.color || "",
      Number(c.basePower) || 0,
      Number(c.atkScale) || 0,
      Number(c.baseShield) || 0,
      Number(c.defScale) || 0,
      Number(c.chipDamage) || 0,
      Number(c.baseHeal) || 0
    ])
  ];

  const skills = gd.getSkills();
  const skillsRows = [
    [
      "id", "nameZy", "type", "art", "sfx", "color", "reqInt", "mpCost",
      "basePower", "atkScale", "intScale", "baseShield", "defScale",
      "chipDamage", "baseHeal", "hpScale", "unlockStageId", "descZy"
    ],
    ...skills.map((s) => [
      s.id,
      s.nameZy || "",
      s.type || "",
      s.art || "",
      s.sfx || "",
      s.color || "",
      Number(s.reqInt) || 0,
      Number(s.mpCost) || 0,
      Number(s.basePower) || 0,
      Number(s.atkScale) || 0,
      Number(s.intScale) || 0,
      Number(s.baseShield) || 0,
      Number(s.defScale) || 0,
      Number(s.chipDamage) || 0,
      Number(s.baseHeal) || 0,
      Number(s.hpScale) || 0,
      s.unlockStageId || "",
      s.descZy || ""
    ])
  ];

  return [
    { sheet: "Worlds", colEnd: "G", rows: worldsRows },
    { sheet: "Monsters", colEnd: "O", rows: monstersRows },
    { sheet: "Equipment", colEnd: "U", rows: equipmentRows },
    { sheet: "Cards", colEnd: "L", rows: cardsRows },
    { sheet: "Skills", colEnd: "R", rows: skillsRows }
  ];
}

function getCurrentRowCount(spreadsheetId, sheetName) {
  try {
    const out = execFileSync(
      "gsheets",
      ["readonly", "read", spreadsheetId, `${sheetName}!A:A`, "--json"],
      { encoding: "utf8" }
    );
    const parsed = JSON.parse(out);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch (_) {
    return 0;
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const gd = loadGameData();
  const payloads = buildSheetPayloads(gd);

  const batchOps = payloads.map(({ sheet, colEnd, rows }) => {
    const existingRows = opts.dryRun ? 0 : getCurrentRowCount(opts.spreadsheetId, sheet);
    const paddedRows = rows.slice();
    const colCount = rows[0].length;
    while (paddedRows.length < existingRows) {
      paddedRows.push(Array(colCount).fill(""));
    }
    return {
      op: "write",
      range: `${sheet}!A1:${colEnd}${paddedRows.length}`,
      data: paddedRows
    };
  });

  for (const p of payloads) {
    console.log(`- ${p.sheet}: ${p.rows.length - 1} 筆資料`);
  }

  if (opts.dryRun) {
    console.log("Dry run 完成，未寫入 Google Sheets。");
    return;
  }

  const tmpFile = path.join(os.tmpdir(), `siangchiu-catalog-sync-${Date.now()}.json`);
  try {
    fs.writeFileSync(tmpFile, JSON.stringify(batchOps, null, 2));
    const result = execFileSync(
      "gsheets",
      ["mutate", "batch", opts.spreadsheetId, "-f", tmpFile],
      { encoding: "utf8" }
    );
    process.stdout.write(result);
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
}

main();
