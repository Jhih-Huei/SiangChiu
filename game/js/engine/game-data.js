// ============================================================
// 遊戲資料庫 (Game Data: Worlds, Stages, Equipment, Cards, Questions)
// 所有名稱與題目皆附帶標準注音標記，之後可隨時擴充或由 GM 透過試算表修改
// ============================================================
(function () {
  const EQUIPMENT = window.GameContent.equipment; // 內容在 content/ 資料夾

  // ---- 戰鬥卡牌 ----
  const CARDS = window.GameContent.cards; // 內容在 content/ 資料夾

  // ---- 五大世界與 14 道關卡 ----
  const WORLDS = window.GameContent.worlds; // 內容在 content/ 資料夾

  // ---- 小一預設四科題庫（之後 GM 可在後台或 Google Sheet 隨時增修） ----
  const DEFAULT_QUESTIONS = window.GameContent.questions; // 內容在 content/ 資料夾

  // 輔助查詢函式
  function getItemById(id, slot) {
    if (slot) {
      return EQUIPMENT.find((e) => e.id === id && e.slot === slot) || null;
    }
    return EQUIPMENT.find((e) => e.id === id && e.id !== "none") || null;
  }

  function getCardById(id) {
    return CARDS.find((c) => c.id === id) || CARDS[0];
  }

  function getWorldById(id) {
    return WORLDS.find((w) => w.id === id) || WORLDS[0];
  }

  function getStageById(stageId) {
    for (const w of WORLDS) {
      const s = w.stages.find((st) => st.id === stageId);
      if (s) return { world: w, stage: s };
    }
    return null;
  }

  function expForNextLevel(level) {
    return 20 + (level - 1) * 15;
  }

  function calcHeroStats(player) {
    const lv = Math.max(1, Number(player.level) || 1);
    let maxHp = 28 + (lv - 1) * 6;
    let atk = 5 + (lv - 1) * 2;
    let def = 2 + Math.floor((lv - 1) * 1);

    const eq = player.equipment || {};
    ["weapon", "shield", "armor", "helmet", "cape"].forEach((slot) => {
      const item = getItemById(eq[slot], slot);
      if (item) {
        maxHp += item.hp || 0;
        atk += item.atk || 0;
        def += item.def || 0;
      }
    });

    return { maxHp, atk, def };
  }

  function getHeroDeck(player) {
    // 基礎牌組 + 裝備解鎖特殊強卡
    const deck = ["hero_slash", "hero_slash", "guard_shield", "heal_potion", "fireball"];
    const eq = player.equipment || {};
    ["weapon", "shield", "armor", "helmet", "cape"].forEach((slot) => {
      const item = getItemById(eq[slot], slot);
      if (item && item.bonusCard) {
        deck.push(item.bonusCard);
      }
    });
    if ((player.level || 1) >= 4) deck.push("thunder");
    if ((player.level || 1) >= 7) deck.push("star_burst");
    return deck;
  }

  function createDefaultPlayer(seatId, pin) {
    const defaultPin = pin || (window.GAME_CONFIG && window.GAME_CONFIG.DEFAULT_PLAYER_PIN) || "1234";
    return {
      seatId: Number(seatId),
      name: `${seatId} 號勇者`,
      pin: String(defaultPin),
      level: 1,
      exp: 0,
      appearance: {
        gender: seatId % 2 === 0 ? "girl" : "boy",
        hairColor: ["brown", "black", "gold", "blue"][seatId % 4]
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
      wins: 0,
      updatedAt: ""
    };
  }

  const SUBJECT_LABELS = {
    chinese: { nameZy: "國[ㄍㄨㄛˊ]文[ㄨㄣˊ]", icon: "📖" },
    english: { nameZy: "英[ㄧㄥ]文[ㄨㄣˊ]", icon: "🔤" },
    math:    { nameZy: "數[ㄕㄨˋ]學[ㄒㄩㄝˊ]", icon: "🔢" },
    science: { nameZy: "自[ㄗˋ]然[ㄖㄢˊ]", icon: "🌿" },
    mixed:   { nameZy: "四[ㄙˋ]科[ㄎㄜ]綜[ㄗㄨㄥˋ]合[ㄏㄜˊ]", icon: "👑" }
  };

  const DEFAULT_NONE_SLOTS = EQUIPMENT.filter((e) => e.id === "none");

  /**
   * 將 Google Sheets 回傳的 Worlds / Monsters / Equipment / Cards 覆寫進遊戲資料
   * 若某張分頁尚未填資料，會自動保留內建預設值
   */
  function applyRemoteCatalog(catalog) {
    if (!catalog || typeof catalog !== "object") return;

    if (Array.isArray(catalog.equipment) && catalog.equipment.length) {
      const nextEq = [];
      const seenNoneSlots = new Set();
      catalog.equipment.forEach((it) => {
        if (!it || !it.id || !it.slot) return;
        if (it.id === "none") seenNoneSlots.add(it.slot);
        nextEq.push({
          id: String(it.id),
          slot: String(it.slot),
          nameZy: String(it.nameZy || it.id),
          atk: Number(it.atk) || 0,
          def: Number(it.def) || 0,
          hp: Number(it.hp) || 0,
          bonusCard: it.bonusCard ? String(it.bonusCard) : undefined,
          starter: !!it.starter,
          descZy: String(it.descZy || ""),
          iconUrl: it.iconUrl ? String(it.iconUrl) : "",
          dollLayerUrl: it.dollLayerUrl ? String(it.dollLayerUrl) : ""
        });
      });
      DEFAULT_NONE_SLOTS.forEach((n) => {
        if (!seenNoneSlots.has(n.slot)) nextEq.push({ ...n });
      });
      if (nextEq.length) {
        EQUIPMENT.length = 0;
        nextEq.forEach((x) => EQUIPMENT.push(x));
      }
    }

    if (Array.isArray(catalog.cards) && catalog.cards.length) {
      const nextCards = catalog.cards
        .filter((c) => c && c.id)
        .map((c) => ({
          id: String(c.id),
          nameZy: String(c.nameZy || c.id),
          type: String(c.type || "attack"),
          art: String(c.art || "slash"),
          artUrl: c.artUrl ? String(c.artUrl) : "",
          sfx: String(c.sfx || "slash"),
          color: String(c.color || "red"),
          basePower: Number(c.basePower) || 0,
          atkScale: Number(c.atkScale) || 1,
          baseShield: Number(c.baseShield) || 0,
          defScale: Number(c.defScale) || 1,
          chipDamage: Number(c.chipDamage) || 0,
          baseHeal: Number(c.baseHeal) || 0,
          hpScale: Number(c.hpScale) || 0.2,
          descZy: String(c.descZy || "")
        }));
      if (nextCards.length) {
        CARDS.length = 0;
        nextCards.forEach((x) => CARDS.push(x));
      }
    }

    if (Array.isArray(catalog.worlds) && catalog.worlds.length && Array.isArray(catalog.monsters) && catalog.monsters.length) {
      const worldMap = new Map();
      const nextWorlds = catalog.worlds
        .filter((w) => w && w.id)
        .map((w) => {
          const obj = {
            id: String(w.id),
            subject: String(w.subject || "chinese"),
            icon: String(w.icon || "🗺️"),
            theme: String(w.theme || "forest"),
            nameZy: String(w.nameZy || w.id),
            subtitleZy: String(w.subtitleZy || ""),
            requiresBosses: Array.isArray(w.requiresBosses) && w.requiresBosses.length ? w.requiresBosses : undefined,
            stages: []
          };
          worldMap.set(obj.id, obj);
          return obj;
        });

      catalog.monsters
        .filter((m) => m && m.id && worldMap.has(String(m.worldId)))
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
        .forEach((m) => {
          worldMap.get(String(m.worldId)).stages.push({
            id: String(m.id),
            isBoss: !!m.isBoss,
            isFinalBoss: !!m.isFinalBoss,
            nameZy: String(m.nameZy || m.id),
            monsterId: String(m.monsterId || m.id),
            spriteUrl: m.spriteUrl ? String(m.spriteUrl) : "",
            hp: Math.max(1, Number(m.hp) || 20),
            atk: Math.max(1, Number(m.atk) || 4),
            exp: Math.max(1, Number(m.exp) || 15),
            dropItem: m.dropItem ? String(m.dropItem) : undefined,
            extraDrops: Array.isArray(m.extraDrops) && m.extraDrops.length ? m.extraDrops : undefined,
            introZy: String(m.introZy || "")
          });
        });

      const validWorlds = nextWorlds.filter((w) => w.stages.length > 0);
      if (validWorlds.length) {
        WORLDS.length = 0;
        validWorlds.forEach((w) => WORLDS.push(w));
      }
    }
  }

  window.GameData = {
    EQUIPMENT,
    CARDS,
    WORLDS,
    DEFAULT_QUESTIONS,
    SUBJECT_LABELS,
    getItemById,
    getCardById,
    getWorldById,
    getStageById,
    expForNextLevel,
    calcHeroStats,
    getHeroDeck,
    createDefaultPlayer,
    applyRemoteCatalog
  };
})();
