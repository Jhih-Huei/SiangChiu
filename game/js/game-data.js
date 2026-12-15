// ============================================================
// 遊戲資料庫 (Game Data: Worlds, Stages, Equipment, Cards, Questions)
// 所有名稱與題目皆附帶標準注音標記，之後可隨時擴充或由 GM 透過試算表修改
// ============================================================
(function () {
  const EQUIPMENT = [
    // ---- 武器 (weapon) ----
    {
      id: "none", slot: "weapon", reqLevel: 1,
      nameZy: "赤[ㄔˋ]手[ㄕㄡˇ]空[ㄎㄨㄥ]拳[ㄑㄩㄢˊ]",
      atk: 0, def: 0, hp: 0, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "不[ㄅㄨˋ]拿[ㄋㄚˊ]武[ㄨˇ]器[ㄑㄧˋ]，徒[ㄊㄨˊ]手[ㄕㄡˇ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]"
    },
    {
      id: "wood_sword", slot: "weapon", reqLevel: 1,
      nameZy: "木[ㄇㄨˋ]頭[˙ㄊㄡ]小[ㄒㄧㄠˇ]劍[ㄐㄧㄢˋ]",
      atk: 2, def: 0, hp: 0, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "新[ㄒㄧㄣ]手[ㄕㄡˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]的[˙ㄉㄜ]第[ㄉㄧˋ]一[ㄧ]把[ㄅㄚˇ]劍[ㄐㄧㄢˋ]"
    },
    {
      id: "iron_sword", slot: "weapon", reqLevel: 2,
      nameZy: "亮[ㄌㄧㄤˋ]晶[ㄐㄧㄥ]晶[ㄐㄧㄥ]鐵[ㄊㄧㄝˇ]劍[ㄐㄧㄢˋ]",
      atk: 5, def: 0, hp: 0, mp: 0, str: 1, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 2,
      descZy: "攻[ㄍㄨㄥ]擊[ㄐㄧˊ]力[ㄌㄧˋ]變[ㄅㄧㄢˋ]強[ㄑㄧㄤˊ]了[˙ㄌㄜ]！"
    },
    {
      id: "flame_sword", slot: "weapon", reqLevel: 4,
      nameZy: "烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]大[ㄉㄚˋ]劍[ㄐㄧㄢˋ]",
      atk: 9, def: 0, hp: 5, mp: 2, str: 2, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 3, bonusCard: "fireball",
      descZy: "帶[ㄉㄞˋ]著[˙ㄓㄜ]火[ㄏㄨㄛˇ]焰[ㄧㄢˋ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]的[˙ㄉㄜ]神[ㄕㄣˊ]劍[ㄐㄧㄢˋ]"
    },
    {
      id: "diamond_slingshot", slot: "weapon", reqLevel: 5,
      nameZy: "鑽[ㄗㄨㄢˋ]石[ㄕˊ]彈[ㄉㄢˋ]弓[ㄍㄨㄥ]",
      atk: 11, def: 1, hp: 6, mp: 4, str: 2, int: 1, reqVit: 0, reqMp: 0, reqInt: 1, reqStr: 3,
      descZy: "發[ㄈㄚ]射[ㄕㄜˋ]閃[ㄕㄢˇ]亮[ㄌㄧㄤˋ]鑽[ㄗㄨㄢˋ]石[ㄕˊ]彈[ㄉㄢˋ]珠[ㄓㄨ]的[˙ㄉㄜ]超[ㄔㄠ]酷[ㄎㄨˋ]彈[ㄉㄢˋ]弓[ㄍㄨㄥ]！"
    },
    {
      id: "thunder_wand", slot: "weapon", reqLevel: 6,
      nameZy: "閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]魔[ㄇㄛˊ]法[ㄈㄚˇ]杖[ㄓㄤˋ]",
      atk: 10, def: 1, hp: 5, mp: 6, str: 0, int: 2, reqVit: 0, reqMp: 2, reqInt: 3, reqStr: 0, bonusCard: "thunder",
      descZy: "召[ㄓㄠˋ]喚[ㄏㄨㄢˋ]閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"
    },
    {
      id: "star_blade", slot: "weapon", reqLevel: 8,
      nameZy: "星[ㄒㄧㄥ]辰[ㄔㄣˊ]聖[ㄕㄥˋ]劍[ㄐㄧㄢˋ]",
      atk: 15, def: 2, hp: 10, mp: 6, str: 3, int: 2, reqVit: 0, reqMp: 0, reqInt: 3, reqStr: 5, bonusCard: "star_burst",
      descZy: "打[ㄉㄚˇ]敗[ㄅㄞˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]傳[ㄔㄨㄢˊ]說[ㄕㄨㄛ]聖[ㄕㄥˋ]劍[ㄐㄧㄢˋ]！"
    },
    {
      id: "diamond_bow", slot: "weapon", reqLevel: 8,
      nameZy: "鑽[ㄗㄨㄢˋ]石[ㄕˊ]弓[ㄍㄨㄥ]箭[ㄐㄧㄢˋ]",
      atk: 16, def: 1, hp: 8, mp: 6, str: 3, int: 2, reqVit: 0, reqMp: 0, reqInt: 2, reqStr: 5,
      descZy: "射[ㄕㄜˋ]出[ㄔㄨ]閃[ㄕㄢˇ]耀[ㄧㄠˋ]鑽[ㄗㄨㄢˋ]石[ㄕˊ]光[ㄍㄨㄤ]箭[ㄐㄧㄢˋ]的[˙ㄉㄜ]傳[ㄔㄨㄢˊ]說[ㄕㄨㄛ]神[ㄕㄣˊ]弓[ㄍㄨㄥ]！"
    },

    // ---- 盾牌 (shield) ----
    {
      id: "none", slot: "shield", reqLevel: 1,
      nameZy: "沒[ㄇㄟˊ]有[ㄧㄡˇ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]",
      atk: 0, def: 0, hp: 0, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "雙[ㄕㄨㄤ]手[ㄕㄡˇ]輕[ㄑㄧㄥ]鬆[ㄙㄨㄥ]出[ㄔㄨ]發[ㄈㄚ]"
    },
    {
      id: "wood_shield", slot: "shield", reqLevel: 1,
      nameZy: "小[ㄒㄧㄠˇ]木[ㄇㄨˋ]盾[ㄉㄨㄣˋ]",
      atk: 0, def: 2, hp: 4, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0,
      descZy: "擋[ㄉㄤˇ]住[ㄓㄨˋ]小[ㄒㄧㄠˇ]怪[ㄍㄨㄞˋ]物[ㄨˋ]的[˙ㄉㄜ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]"
    },
    {
      id: "iron_shield", slot: "shield", reqLevel: 3,
      nameZy: "騎[ㄑㄧˊ]士[ㄕˋ]鐵[ㄊㄧㄝˇ]盾[ㄉㄨㄣˋ]",
      atk: 0, def: 4, hp: 8, mp: 0, str: 0, int: 0, reqVit: 2, reqMp: 0, reqInt: 0, reqStr: 2,
      descZy: "非[ㄈㄟ]常[ㄔㄤˊ]堅[ㄐㄧㄢ]固[ㄍㄨˋ]的[˙ㄉㄜ]銀[ㄧㄣˊ]色[ㄙㄜˋ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]"
    },
    {
      id: "holy_shield", slot: "shield", reqLevel: 6,
      nameZy: "聖[ㄕㄥˋ]光[ㄍㄨㄤ]黃[ㄏㄨㄤˊ]金[ㄐㄧㄣ]盾[ㄉㄨㄣˋ]",
      atk: 1, def: 6, hp: 14, mp: 4, str: 0, int: 1, reqVit: 3, reqMp: 0, reqInt: 2, reqStr: 0,
      descZy: "閃[ㄕㄢˇ]耀[ㄧㄠˋ]金[ㄐㄧㄣ]光[ㄍㄨㄤ]保[ㄅㄠˇ]護[ㄏㄨˋ]勇[ㄩㄥˇ]者[ㄓㄜˇ]"
    },
    {
      id: "rainbow_shield", slot: "shield", reqLevel: 8,
      nameZy: "彩[ㄘㄞˇ]虹[ㄏㄨㄥˊ]星[ㄒㄧㄥ]盾[ㄉㄨㄣˋ]",
      atk: 2, def: 8, hp: 18, mp: 6, str: 1, int: 2, reqVit: 4, reqMp: 2, reqInt: 0, reqStr: 0,
      descZy: "七[ㄑㄧ]彩[ㄘㄞˇ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]守[ㄕㄡˇ]護[ㄏㄨˋ]全[ㄑㄩㄢˊ]身[ㄕㄣ]！"
    },

    // ---- 盔甲 (armor) ----
    {
      id: "cloth_tunic", slot: "armor", reqLevel: 1,
      nameZy: "勇[ㄩㄥˇ]者[ㄓㄜˇ]布[ㄅㄨˋ]衣[ㄧ]",
      atk: 0, def: 1, hp: 5, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "舒[ㄕㄨ]服[ㄈㄨˊ]又[ㄧㄡˋ]好[ㄏㄠˇ]跑[ㄆㄠˇ]跳[ㄊㄧㄠˋ]的[˙ㄉㄜ]衣[ㄧ]服[ㄈㄨˊ]"
    },
    {
      id: "leather_vest", slot: "armor", reqLevel: 2,
      nameZy: "森[ㄙㄣ]林[ㄌㄧㄣˊ]皮[ㄆㄧˊ]甲[ㄐㄧㄚˇ]",
      atk: 1, def: 2, hp: 10, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0,
      descZy: "冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]家[ㄐㄧㄚ]喜[ㄒㄧˇ]歡[ㄏㄨㄢ]穿[ㄔㄨㄢ]的[˙ㄉㄜ]皮[ㄆㄧˊ]背[ㄅㄟˋ]心[ㄒㄧㄣ]"
    },
    {
      id: "silver_armor", slot: "armor", reqLevel: 4,
      nameZy: "白[ㄅㄞˊ]銀[ㄧㄣˊ]鎧[ㄎㄞˇ]甲[ㄐㄧㄚˇ]",
      atk: 1, def: 4, hp: 16, mp: 0, str: 1, int: 0, reqVit: 2, reqMp: 0, reqInt: 0, reqStr: 2,
      descZy: "亮[ㄌㄧㄤˋ]閃[ㄕㄢˇ]閃[ㄕㄢˇ]的[˙ㄉㄜ]騎[ㄑㄧˊ]士[ㄕˋ]盔[ㄎㄨㄟ]甲[ㄐㄧㄚˇ]"
    },
    {
      id: "star_robe", slot: "armor", reqLevel: 6,
      nameZy: "星[ㄒㄧㄥ]辰[ㄔㄣˊ]魔[ㄇㄛˊ]法[ㄈㄚˇ]袍[ㄆㄠˊ]",
      atk: 2, def: 4, hp: 18, mp: 10, str: 0, int: 3, reqVit: 0, reqMp: 3, reqInt: 3, reqStr: 0,
      descZy: "繡[ㄒㄧㄡˋ]滿[ㄇㄢˇ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]的[˙ㄉㄜ]神[ㄕㄣˊ]奇[ㄑㄧˊ]長[ㄔㄤˊ]袍[ㄆㄠˊ]"
    },
    {
      id: "skull_armor", slot: "armor", reqLevel: 7,
      nameZy: "骷[ㄎㄨ]髏[ㄌㄡˊ]頭[ㄊㄡˊ]盔[ㄎㄨㄟ]甲[ㄐㄧㄚˇ]",
      atk: 3, def: 6, hp: 24, mp: 4, str: 2, int: 1, reqVit: 3, reqMp: 0, reqInt: 0, reqStr: 3,
      descZy: "刻[ㄎㄜˋ]著[˙ㄓㄜ]超[ㄔㄠ]帥[ㄕㄨㄞˋ]骷[ㄎㄨ]髏[ㄌㄡˊ]頭[ㄊㄡˊ]的[˙ㄉㄜ]暗[ㄢˋ]影[ㄧㄥˇ]戰[ㄓㄢˋ]甲[ㄐㄧㄚˇ]！"
    },
    {
      id: "dragon_armor", slot: "armor", reqLevel: 8,
      nameZy: "紅[ㄏㄨㄥˊ]龍[ㄌㄨㄥˊ]神[ㄕㄣˊ]甲[ㄐㄧㄚˇ]",
      atk: 4, def: 7, hp: 28, mp: 5, str: 2, int: 0, reqVit: 4, reqMp: 0, reqInt: 0, reqStr: 4,
      descZy: "最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]勇[ㄩㄥˇ]者[ㄓㄜˇ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]的[˙ㄉㄜ]龍[ㄌㄨㄥˊ]鱗[ㄌㄧㄣˊ]甲[ㄐㄧㄚˇ]"
    },

    // ---- 頭飾 (helmet) ----
    {
      id: "none", slot: "helmet", reqLevel: 1,
      nameZy: "不[ㄅㄨˋ]戴[ㄉㄞˋ]帽[ㄇㄠˋ]子[˙ㄗ]",
      atk: 0, def: 0, hp: 0, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "露[ㄌㄡˋ]出[ㄔㄨ]帥[ㄕㄨㄞˋ]氣[ㄑㄧˋ]髮[ㄈㄚˇ]型[ㄒㄧㄥˊ]"
    },
    {
      id: "red_bandana", slot: "helmet", reqLevel: 1,
      nameZy: "熱[ㄖㄜˋ]血[ㄒㄧㄝˇ]紅[ㄏㄨㄥˊ]頭[ㄊㄡˊ]巾[ㄐㄧㄣ]",
      atk: 2, def: 1, hp: 4, mp: 0, str: 1, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0,
      descZy: "戴[ㄉㄞˋ]上[ㄕㄤˋ]就[ㄐㄧㄡˋ]充[ㄔㄨㄥ]滿[ㄇㄢˇ]勇[ㄩㄥˇ]氣[ㄑㄧˋ]！"
    },
    {
      id: "straw_hat", slot: "helmet", reqLevel: 2,
      nameZy: "冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]草[ㄘㄠˇ]帽[ㄇㄠˋ]",
      atk: 1, def: 2, hp: 8, mp: 2, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0,
      descZy: "在[ㄗㄞˋ]草[ㄘㄠˇ]原[ㄩㄢˊ]探[ㄊㄢˋ]險[ㄒㄧㄢˇ]最[ㄗㄨㄟˋ]棒[ㄅㄤˋ]的[˙ㄉㄜ]帽[ㄇㄠˋ]子[˙ㄗ]"
    },
    {
      id: "iron_helm", slot: "helmet", reqLevel: 4,
      nameZy: "騎[ㄑㄧˊ]士[ㄕˋ]頭[ㄊㄡˊ]盔[ㄎㄨㄟ]",
      atk: 2, def: 4, hp: 10, mp: 0, str: 1, int: 0, reqVit: 2, reqMp: 0, reqInt: 0, reqStr: 2,
      descZy: "保[ㄅㄠˇ]護[ㄏㄨˋ]腦[ㄋㄠˇ]袋[ㄉㄞˋ]不[ㄅㄨˋ]受[ㄕㄡˋ]傷[ㄕㄤ]"
    },
    {
      id: "wizard_hat", slot: "helmet", reqLevel: 5,
      nameZy: "星[ㄒㄧㄥ]空[ㄎㄨㄥ]魔[ㄇㄛˊ]法[ㄈㄚˇ]帽[ㄇㄠˋ]",
      atk: 2, def: 3, hp: 10, mp: 8, str: 0, int: 3, reqVit: 0, reqMp: 2, reqInt: 3, reqStr: 0,
      descZy: "戴[ㄉㄞˋ]上[ㄕㄤˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]聰[ㄘㄨㄥ]明[ㄇㄧㄥˊ]喔[ㄛ]！"
    },
    {
      id: "gold_crown", slot: "helmet", reqLevel: 8,
      nameZy: "勇[ㄩㄥˇ]者[ㄓㄜˇ]黃[ㄏㄨㄤˊ]金[ㄐㄧㄣ]王[ㄨㄤˊ]冠[ㄍㄨㄢ]",
      atk: 5, def: 5, hp: 20, mp: 10, str: 2, int: 3, reqVit: 3, reqMp: 0, reqInt: 4, reqStr: 0,
      descZy: "打[ㄉㄚˇ]敗[ㄅㄞˋ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]榮[ㄖㄨㄥˊ]耀[ㄧㄠˋ]王[ㄨㄤˊ]冠[ㄍㄨㄢ]！"
    },

    // ---- 披風 (cape) ----
    {
      id: "none", slot: "cape", reqLevel: 1,
      nameZy: "沒[ㄇㄟˊ]有[ㄧㄡˇ]披[ㄆㄧ]風[ㄈㄥ]",
      atk: 0, def: 0, hp: 0, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "輕[ㄑㄧㄥ]便[ㄅㄧㄢˋ]好[ㄏㄠˇ]行[ㄒㄧㄥˊ]動[ㄉㄨㄥˋ]"
    },
    {
      id: "red_cape", slot: "cape", reqLevel: 3,
      nameZy: "勇[ㄩㄥˇ]者[ㄓㄜˇ]紅[ㄏㄨㄥˊ]披[ㄆㄧ]風[ㄈㄥ]",
      atk: 2, def: 2, hp: 6, mp: 2, str: 1, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 2,
      descZy: "風[ㄈㄥ]吹[ㄔㄨㄟ]起[ㄑㄧˇ]來[ㄌㄞˊ]超[ㄔㄠ]級[ㄐㄧˊ]帥[ㄕㄨㄞˋ]！"
    },
    {
      id: "star_cape", slot: "cape", reqLevel: 6,
      nameZy: "星[ㄒㄧㄥ]光[ㄍㄨㄤ]披[ㄆㄧ]風[ㄈㄥ]",
      atk: 2, def: 3, hp: 12, mp: 8, str: 0, int: 2, reqVit: 0, reqMp: 2, reqInt: 3, reqStr: 0,
      descZy: "夜[ㄧㄝˋ]晚[ㄨㄢˇ]會[ㄏㄨㄟˋ]發[ㄈㄚ]亮[ㄌㄧㄤˋ]的[˙ㄉㄜ]披[ㄆㄧ]風[ㄈㄥ]"
    },
    {
      id: "invisibility_cloak", slot: "cape", reqLevel: 7,
      nameZy: "隱[ㄧㄣˇ]形[ㄒㄧㄥˊ]斗[ㄉㄡˇ]篷[ㄆㄥˊ]",
      atk: 3, def: 6, hp: 16, mp: 10, str: 1, int: 3, reqVit: 0, reqMp: 2, reqInt: 3, reqStr: 0,
      descZy: "披[ㄆㄧ]上[ㄕㄤˋ]就[ㄐㄧㄡˋ]像[ㄒㄧㄤˋ]消[ㄒㄧㄠ]失[ㄕ]在[ㄗㄞˋ]空[ㄎㄨㄥ]氣[ㄑㄧˋ]中[ㄓㄨㄥ]的[˙ㄉㄜ]魔[ㄇㄛˊ]法[ㄈㄚˇ]斗[ㄉㄡˇ]篷[ㄆㄥˊ]！"
    },
    {
      id: "gold_wings", slot: "cape", reqLevel: 8,
      nameZy: "天[ㄊㄧㄢ]使[ㄕˇ]金[ㄐㄧㄣ]翅[ㄔˋ]膀[ㄅㄤˇ]",
      atk: 4, def: 5, hp: 20, mp: 10, str: 2, int: 2, reqVit: 3, reqMp: 3, reqInt: 3, reqStr: 0,
      descZy: "帶[ㄉㄞˋ]著[˙ㄓㄜ]勇[ㄩㄥˇ]者[ㄓㄜˇ]飛[ㄈㄟ]向[ㄒㄧㄤˋ]勝[ㄕㄥˋ]利[ㄌㄧˋ]！"
    },

    // ---- 🧤 手套 (gloves) NEW! ----
    {
      id: "none", slot: "gloves", reqLevel: 1,
      nameZy: "沒[ㄇㄟˊ]戴[ㄉㄞˋ]手[ㄕㄡˇ]套[ㄊㄠˋ]",
      atk: 0, def: 0, hp: 0, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "空[ㄎㄨㄥ]手[ㄕㄡˇ]輕[ㄑㄧㄥ]鬆[ㄙㄨㄥ]握[ㄨㄛˋ]劍[ㄐㄧㄢˋ]"
    },
    {
      id: "cloth_gloves", slot: "gloves", reqLevel: 1,
      nameZy: "棉[ㄇㄧㄢˊ]布[ㄅㄨˋ]小[ㄒㄧㄠˇ]手[ㄕㄡˇ]套[ㄊㄠˋ]",
      atk: 1, def: 1, hp: 2, mp: 0, str: 1, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "軟[ㄖㄨㄢˇ]綿[ㄇㄧㄢˊ]綿[ㄇㄧㄢˊ]的[˙ㄉㄜ]新[ㄒㄧㄣ]手[ㄕㄡˇ]手[ㄕㄡˇ]套[ㄊㄠˋ]"
    },
    {
      id: "leather_gloves", slot: "gloves", reqLevel: 2,
      nameZy: "獵[ㄌㄧㄝˋ]人[ㄖㄣˊ]皮[ㄆㄧˊ]手[ㄕㄡˇ]套[ㄊㄠˋ]",
      atk: 2, def: 2, hp: 5, mp: 0, str: 2, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 2,
      descZy: "抓[ㄓㄨㄚ]劍[ㄐㄧㄢˋ]更[ㄍㄥˋ]穩[ㄨㄣˇ]，力[ㄌㄧˋ]量[ㄌㄧㄤˋ]提[ㄊㄧˊ]升[ㄕㄥ]！"
    },
    {
      id: "knight_gauntlets", slot: "gloves", reqLevel: 4,
      nameZy: "騎[ㄑㄧˊ]士[ㄕˋ]鐵[ㄊㄧㄝˇ]護[ㄏㄨˋ]手[ㄕㄡˇ]",
      atk: 4, def: 3, hp: 8, mp: 0, str: 3, int: 0, reqVit: 2, reqMp: 0, reqInt: 0, reqStr: 3,
      descZy: "厚[ㄏㄡˋ]實[ㄕˊ]的[˙ㄉㄜ]銀[ㄧㄣˊ]色[ㄙㄜˋ]鐵[ㄊㄧㄝˇ]手[ㄕㄡˇ]套[ㄊㄠˋ]！"
    },
    {
      id: "dragon_gauntlets", slot: "gloves", reqLevel: 7,
      nameZy: "炎[ㄧㄢˊ]龍[ㄌㄨㄥˊ]神[ㄕㄣˊ]手[ㄕㄡˇ]套[ㄊㄠˋ]",
      atk: 6, def: 4, hp: 12, mp: 4, str: 4, int: 2, reqVit: 0, reqMp: 0, reqInt: 2, reqStr: 5,
      descZy: "蘊[ㄩㄣˋ]含[ㄏㄢˊ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]怪[ㄍㄨㄞˋ]力[ㄌㄧˋ]的[˙ㄉㄜ]傳[ㄔㄨㄢˊ]說[ㄕㄨㄛ]護[ㄏㄨˋ]手[ㄕㄡˇ]！"
    },

    // ---- 👢 鞋子 (boots) NEW! ----
    {
      id: "none", slot: "boots", reqLevel: 1,
      nameZy: "基[ㄐㄧ]礎[ㄔㄨˇ]布[ㄅㄨˋ]鞋[ㄒㄧㄝˊ]",
      atk: 0, def: 0, hp: 0, mp: 0, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "輕[ㄑㄧㄥ]快[ㄎㄨㄞˋ]的[˙ㄉㄜ]日[ㄖˋ]常[ㄔㄤˊ]步[ㄅㄨˋ]鞋[ㄒㄧㄝˊ]"
    },
    {
      id: "leather_boots", slot: "boots", reqLevel: 1,
      nameZy: "冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]小[ㄒㄧㄠˇ]皮[ㄆㄧˊ]靴[ㄒㄩㄝ]",
      atk: 0, def: 1, hp: 5, mp: 2, str: 0, int: 0, reqVit: 0, reqMp: 0, reqInt: 0, reqStr: 0, starter: true,
      descZy: "走[ㄗㄡˇ]山[ㄕㄢ]路[ㄌㄨˋ]也[ㄧㄝˇ]不[ㄅㄨˋ]累[ㄌㄟˋ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]靴[ㄒㄩㄝ]子[˙ㄗ]"
    },
    {
      id: "swift_boots", slot: "boots", reqLevel: 2,
      nameZy: "疾[ㄐㄧˊ]風[ㄈㄥ]快[ㄎㄨㄞˋ]跑[ㄆㄠˇ]鞋[ㄒㄧㄝˊ]",
      atk: 1, def: 2, hp: 10, mp: 4, str: 1, int: 0, reqVit: 2, reqMp: 0, reqInt: 0, reqStr: 0,
      descZy: "跑[ㄆㄠˇ]得[˙ㄉㄜ]像[ㄒㄧㄤˋ]風[ㄈㄥ]一[ㄧ]樣[ㄧㄤˋ]快[ㄎㄨㄞˋ]！"
    },
    {
      id: "star_boots", slot: "boots", reqLevel: 5,
      nameZy: "星[ㄒㄧㄥ]光[ㄍㄨㄤ]魔[ㄇㄛˊ]法[ㄈㄚˇ]靴[ㄒㄩㄝ]",
      atk: 1, def: 3, hp: 12, mp: 8, str: 0, int: 2, reqVit: 0, reqMp: 2, reqInt: 3, reqStr: 0,
      descZy: "走[ㄗㄡˇ]路[ㄌㄨˋ]會[ㄏㄨㄟˋ]灑[ㄙㄚˇ]出[ㄔㄨ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]魔[ㄇㄛˊ]力[ㄌㄧˋ]！"
    },
    {
      id: "dragon_boots", slot: "boots", reqLevel: 7,
      nameZy: "勇[ㄩㄥˇ]者[ㄓㄜˇ]龍[ㄌㄨㄥˊ]鱗[ㄌㄧㄣˊ]靴[ㄒㄩㄝ]",
      atk: 3, def: 5, hp: 18, mp: 6, str: 2, int: 1, reqVit: 4, reqMp: 0, reqInt: 0, reqStr: 4,
      descZy: "踏[ㄊㄚˋ]碎[ㄙㄨㄟˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]地[ㄉㄧˋ]板[ㄅㄢˇ]的[˙ㄉㄜ]超[ㄔㄠ]強[ㄑㄧㄤˊ]神[ㄕㄣˊ]靴[ㄒㄩㄝ]！"
    }
  ];

  // ---- 戰鬥卡牌（基礎0魔力抽牌受力量加成 + 智慧技能樹消耗魔力超高破壞力！） ----
  const CARDS = [
    // 基礎招式（0 魔力，戰鬥抽牌使用，受力量加成）
    {
      id: "hero_slash",
      nameZy: "勇[ㄩㄥˇ]者[ㄓㄜˇ]斬[ㄓㄢˇ]",
      type: "attack", art: "slash", sfx: "slash", color: "red",
      starter: true, mpCost: 0, reqInt: 0,
      basePower: 6, atkScale: 1.0,
      descZy: "用[ㄩㄥˋ]力[ㄌㄧˋ]揮[ㄏㄨㄟ]劍[ㄐㄧㄢˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！（吃[ㄔ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]）"
    },
    {
      id: "guard_shield",
      nameZy: "守[ㄕㄡˇ]護[ㄏㄨˋ]盾[ㄉㄨㄣˋ]",
      type: "shield", art: "shield", sfx: "shield", color: "blue",
      starter: true, mpCost: 0, reqInt: 0,
      baseShield: 8, defScale: 1.2, chipDamage: 3,
      descZy: "舉[ㄐㄩˇ]起[ㄑㄧˇ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]擋[ㄉㄤˇ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]，順[ㄕㄨㄣˋ]便[ㄅㄧㄢˋ]撞[ㄓㄨㄤˋ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"
    },
    {
      id: "heal_potion",
      nameZy: "回[ㄏㄨㄟˊ]血[ㄒㄧㄝˇ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]",
      type: "heal", art: "heal", sfx: "heal", color: "green",
      starter: true, mpCost: 0, reqInt: 0,
      baseHeal: 12, hpScale: 0.25,
      descZy: "喝[ㄏㄜ]下[ㄒㄧㄚˋ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]，補[ㄅㄨˇ]滿[ㄇㄢˇ]體[ㄊㄧˇ]力[ㄌㄧˋ]！"
    },

    // 🌟 技能樹招式：智慧達標即可學會（或完成對應挑戰），施放需消耗魔力但破壞力大幅提升！
    {
      id: "wind_slash",
      nameZy: "疾[ㄐㄧˊ]風[ㄈㄥ]連[ㄌㄧㄢˊ]斬[ㄓㄢˇ]",
      type: "attack", art: "slash", sfx: "slash", color: "red",
      isSkill: true, unlockStageId: "zh_1",
      reqInt: 2, mpCost: 3,
      basePower: 16, atkScale: 1.25, intScale: 3.0,
      descZy: "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 3 魔[ㄇㄛˊ]力[ㄌㄧˋ]快[ㄎㄨㄞˋ]速[ㄙㄨˋ]連[ㄌㄧㄢˊ]斬[ㄓㄢˇ]，破[ㄆㄛˋ]壞[ㄏㄨㄞˋ]力[ㄌㄧˋ]大[ㄉㄚˋ]增[ㄗㄥ]！"
    },
    {
      id: "fireball",
      nameZy: "火[ㄏㄨㄛˇ]球[ㄑㄧㄡˊ]術[ㄕㄨˋ]",
      type: "attack", art: "fire", sfx: "fire", color: "orange",
      isSkill: true, unlockStageId: "ma_1",
      reqInt: 2, mpCost: 4,
      basePower: 20, atkScale: 1.2, intScale: 4.0,
      descZy: "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 4 魔[ㄇㄛˊ]力[ㄌㄧˋ]發[ㄈㄚ]射[ㄕㄜˋ]爆[ㄅㄠˋ]裂[ㄌㄧㄝˋ]大[ㄉㄚˋ]火[ㄏㄨㄛˇ]球[ㄑㄧㄡˊ]！"
    },
    {
      id: "iron_guard",
      nameZy: "鋼[ㄍㄤ]鐵[ㄊㄧㄝˇ]壁[ㄅㄧˋ]壘[ㄌㄟˇ]",
      type: "shield", art: "shield", sfx: "shield", color: "blue",
      isSkill: true, unlockStageId: "zh_3",
      reqInt: 3, mpCost: 4,
      baseShield: 18, defScale: 1.6, intScale: 2.5, chipDamage: 10,
      descZy: "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 4 魔[ㄇㄛˊ]力[ㄌㄧˋ]築[ㄓㄨˊ]起[ㄑㄧˇ]超[ㄔㄠ]厚[ㄏㄡˋ]鐵[ㄊㄧㄝˇ]壁[ㄅㄧˋ]並[ㄅㄧㄥˋ]重[ㄓㄨㄥˋ]擊[ㄐㄧˊ]！"
    },
    {
      id: "holy_heal",
      nameZy: "聖[ㄕㄥˋ]光[ㄍㄨㄤ]治[ㄓˋ]癒[ㄩˋ]",
      type: "heal", art: "heal", sfx: "heal", color: "green",
      isSkill: true, unlockStageId: "en_3",
      reqInt: 3, mpCost: 5,
      baseHeal: 28, hpScale: 0.35, intScale: 4.0,
      descZy: "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 5 魔[ㄇㄛˊ]力[ㄌㄧˋ]大[ㄉㄚˋ]量[ㄌㄧㄤˋ]回[ㄏㄨㄟˊ]復[ㄈㄨˋ]體[ㄊㄧˇ]力[ㄌㄧˋ]！"
    },
    {
      id: "ink_slash",
      nameZy: "神[ㄕㄣˊ]筆[ㄅㄧˇ]破[ㄆㄛˋ]魔[ㄇㄛˊ]斬[ㄓㄢˇ]",
      type: "attack", art: "brush", sfx: "slash", color: "gold",
      isSkill: true, unlockStageId: "town_writing_1",
      reqInt: 3, mpCost: 5,
      basePower: 26, atkScale: 1.3, intScale: 4.5,
      descZy: "新竹市書[ㄕㄨ]法[ㄈㄚˇ]學[ㄒㄩㄝˊ]堂[ㄊㄤˊ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]高[ㄍㄠ]威[ㄨㄟ]力[ㄌㄧˋ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]！"
    },
    {
      id: "typo_eye",
      nameZy: "火[ㄏㄨㄛˇ]眼[ㄧㄢˇ]金[ㄐㄧㄣ]睛[ㄐㄧㄥ]",
      type: "attack", art: "star", sfx: "thunder", color: "gold",
      isSkill: true, unlockStageId: "town_typo_1",
      reqInt: 4, mpCost: 6,
      basePower: 30, atkScale: 1.35, intScale: 5.0,
      descZy: "新竹市火[ㄏㄨㄛˇ]眼[ㄧㄢˇ]辨[ㄅㄧㄢˋ]字[ㄗˋ]館[ㄍㄨㄢˇ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]！"
    },
    {
      id: "zhuyin_arrow",
      nameZy: "注[ㄓㄨˋ]音[ㄧㄣ]連[ㄌㄧㄢˊ]環[ㄏㄨㄢˊ]箭[ㄐㄧㄢˋ]",
      type: "attack", art: "thunder", sfx: "slash", color: "gold",
      isSkill: true, unlockStageId: "town_zhuyin_1",
      reqInt: 4, mpCost: 6,
      basePower: 32, atkScale: 1.35, intScale: 5.2,
      descZy: "新竹市圈[ㄑㄩㄢ]注[ㄓㄨˋ]音[ㄧㄣ]擂[ㄌㄟˊ]台[ㄊㄞˊ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]！"
    },
    {
      id: "polyphone_master",
      nameZy: "破[ㄆㄛˋ]音[ㄧㄣ]神[ㄕㄣˊ]通[ㄊㄨㄥ]",
      type: "attack", art: "star", sfx: "thunder", color: "gold",
      isSkill: true, unlockStageId: "town_polyphone_1",
      reqInt: 5, mpCost: 7,
      basePower: 35, atkScale: 1.4, intScale: 5.5,
      descZy: "新竹市破[ㄆㄛˋ]音[ㄧㄣ]字[ㄗˋ]道[ㄉㄠˋ]館[ㄍㄨㄢˇ]專[ㄓㄨㄢ]屬[ㄕㄨˇ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]！"
    },
    {
      id: "thunder",
      nameZy: "閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]擊[ㄐㄧˊ]",
      type: "attack", art: "thunder", sfx: "thunder", color: "gold",
      isSkill: true, unlockStageId: "sc_2",
      reqInt: 5, mpCost: 7,
      basePower: 34, atkScale: 1.4, intScale: 5.5,
      descZy: "消[ㄒㄧㄠ]耗[ㄏㄠˋ] 7 魔[ㄇㄛˊ]力[ㄌㄧˋ]召[ㄓㄠˋ]喚[ㄏㄨㄢˋ]雷[ㄌㄟˊ]霆[ㄊㄧㄥˊ]轟[ㄏㄨㄥ]炸[ㄓㄚˋ]！"
    },
    {
      id: "star_burst",
      nameZy: "星[ㄒㄧㄥ]辰[ㄔㄣˊ]大[ㄉㄚˋ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]",
      type: "attack", art: "star", sfx: "thunder", color: "gold",
      isSkill: true, unlockStageId: "boss_1",
      reqInt: 7, mpCost: 10,
      basePower: 50, atkScale: 1.6, intScale: 7.5,
      descZy: "究[ㄐㄧㄡˋ]極[ㄐㄧˊ]智[ㄓˋ]慧[ㄏㄨㄟˋ]奧[ㄠˋ]義[ㄧˋ]！消[ㄒㄧㄠ]耗[ㄏㄠˋ] 10 魔[ㄇㄛˊ]力[ㄌㄧˋ]一[ㄧ]擊[ㄐㄧˊ]打[ㄉㄚˇ]飛[ㄈㄟ]魔[ㄇㄛˊ]王[ㄨㄤˊ]！"
    }
  ];

  // ---- 五大世界與各 10 道關卡（共 50 隻怪物） ----
  const WORLDS = [
    {
      id: "chinese",
      subject: "chinese",
      icon: "📖",
      theme: "forest",
      nameZy: "國文森林",
      subtitleZy: "注[ㄓㄨˋ]音[ㄧㄣ]與[ㄩˇ]認[ㄖㄣˋ]字[ㄗˋ]大[ㄉㄚˋ]冒[ㄇㄠˋ]險[ㄒㄧㄢˇ]",
      stages: [
        {
          id: "zh_1",
          nameZy: "錯[ㄘㄨㄛˋ]字[ㄗˋ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]",
          monsterId: "slime_zh",
          hp: 20, atk: 4, exp: 18,
          dropItem: "wood_shield",
          introZy: "軟[ㄖㄨㄢˇ]綿[ㄇㄧㄢˊ]綿[ㄇㄧㄢˊ]的[˙ㄉㄜ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]擋[ㄉㄤˇ]住[ㄓㄨˋ]了[˙ㄌㄜ]路[ㄌㄨˋ]！"
        },
        {
          id: "zh_2",
          nameZy: "注[ㄓㄨˋ]音[ㄧㄣ]小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]",
          monsterId: "bat_zh",
          hp: 24, atk: 5, exp: 22,
          dropItem: "red_bandana",
          extraDrops: ["leather_gloves"],
          introZy: "愛[ㄞˋ]搗[ㄉㄠˇ]蛋[ㄉㄢˋ]的[˙ㄉㄜ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]飛[ㄈㄟ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"
        },
        {
          id: "zh_3",
          isBoss: true,
          nameZy: "文[ㄨㄣˊ]字[ㄗˋ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]",
          monsterId: "golem_zh",
          hp: 30, atk: 6, exp: 28,
          dropItem: "iron_sword",
          introZy: "森[ㄙㄣ]林[ㄌㄧㄣˊ]小[ㄒㄧㄠˇ]頭[ㄊㄡˊ]目[ㄇㄨˋ]出[ㄔㄨ]現[ㄒㄧㄢˋ]了[˙ㄌㄜ]！答[ㄉㄚˊ]對[ㄉㄨㄟˋ]國[ㄍㄨㄛˊ]文[ㄨㄣˊ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]！"
        },
        {
          id: "zh_4",
          nameZy: "部[ㄅㄨˋ]首[ㄕㄡˇ]綠[ㄌㄩˋ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]",
          monsterId: "slime_zh",
          hp: 32, atk: 6, exp: 30,
          dropItem: "wood_shield",
          introZy: "喜[ㄒㄧˇ]歡[ㄏㄨㄢ]吃[ㄔ]部[ㄅㄨˋ]首[ㄕㄡˇ]的[˙ㄉㄜ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]跳[ㄊㄧㄠˋ]出[ㄔㄨ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "zh_5",
          nameZy: "造[ㄗㄠˋ]詞[ㄘˊ]夜[ㄧㄝˋ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]",
          monsterId: "bat_zh",
          hp: 35, atk: 7, exp: 32,
          dropItem: "leather_gloves",
          introZy: "夜[ㄧㄝˋ]晚[ㄨㄢˇ]的[˙ㄉㄜ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]想[ㄒㄧㄤˇ]考[ㄎㄠˇ]你[ㄋㄧˇ]詞[ㄘˊ]語[ㄩˇ]喔[ㄛ]！"
        },
        {
          id: "zh_6",
          nameZy: "聲[ㄕㄥ]調[ㄉㄧㄠˋ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]",
          monsterId: "fox_en",
          hp: 38, atk: 7, exp: 34,
          dropItem: "red_bandana",
          introZy: "一[ㄧ]聲[ㄕㄥ]二[ㄦˋ]聲[ㄕㄥ]三[ㄙㄢ]聲[ㄕㄥ]四[ㄙˋ]聲[ㄕㄥ]，別[ㄅㄧㄝˊ]搞[ㄍㄠˇ]混[ㄏㄨㄣˋ]了[˙ㄌㄜ]！"
        },
        {
          id: "zh_7",
          nameZy: "成[ㄔㄥˊ]語[ㄩˇ]石[ㄕˊ]頭[˙ㄊㄡ]怪[ㄍㄨㄞˋ]",
          monsterId: "rock_math",
          hp: 40, atk: 8, exp: 36,
          dropItem: "iron_sword",
          introZy: "背[ㄅㄟˋ]著[˙ㄓㄜ]成[ㄔㄥˊ]語[ㄩˇ]的[˙ㄉㄜ]石[ㄕˊ]頭[˙ㄊㄡ]怪[ㄍㄨㄞˋ]擋[ㄉㄤˇ]在[ㄗㄞˋ]前[ㄑㄧㄢˊ]面[ㄇㄧㄢˋ]！"
        },
        {
          id: "zh_8",
          nameZy: "筆[ㄅㄧˇ]畫[ㄏㄨㄚˋ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]",
          monsterId: "owl_en",
          hp: 42, atk: 8, exp: 38,
          dropItem: "wizard_hat",
          introZy: "樹[ㄕㄨˋ]梢[ㄕㄠ]上[ㄕㄤˋ]的[˙ㄉㄜ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]正[ㄓㄥˋ]在[ㄗㄞˋ]數[ㄕㄨˇ]筆[ㄅㄧˇ]畫[ㄏㄨㄚˋ]！"
        },
        {
          id: "zh_9",
          nameZy: "古[ㄍㄨˇ]詩[ㄕ]樹[ㄕㄨˋ]精[ㄐㄧㄥ]靈[ㄌㄧㄥˊ]",
          monsterId: "tree_sci",
          hp: 44, atk: 8, exp: 40,
          dropItem: "iron_sword",
          introZy: "會[ㄏㄨㄟˋ]吟[ㄧㄣˊ]詩[ㄕ]的[˙ㄉㄜ]大[ㄉㄚˋ]樹[ㄕㄨˋ]精[ㄐㄧㄥ]靈[ㄌㄧㄥˊ]發[ㄈㄚ]出[ㄔㄨ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]！"
        },
        {
          id: "zh_10",
          isBoss: true,
          nameZy: "國[ㄍㄨㄛˊ]文[ㄨㄣˊ]大[ㄉㄚˋ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]",
          monsterId: "golem_zh",
          hp: 48, atk: 9, exp: 45,
          dropItem: "iron_sword",
          introZy: "森[ㄙㄣ]林[ㄌㄧㄣˊ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]頭[ㄊㄡˊ]目[ㄇㄨˋ]登[ㄉㄥ]場[ㄔㄤˇ]！用[ㄩㄥˋ]國[ㄍㄨㄛˊ]文[ㄨㄣˊ]知[ㄓ]識[ㄕˋ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]！"
        }
      ]
    },
    {
      id: "english",
      subject: "english",
      icon: "🔤",
      theme: "meadow",
      nameZy: "英文草原",
      subtitleZy: "A B C 單[ㄉㄢ]字[ㄗˋ]探[ㄊㄢˋ]險[ㄒㄧㄢˇ]",
      stages: [
        {
          id: "en_1",
          nameZy: "字[ㄗˋ]母[ㄇㄨˇ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]",
          monsterId: "slime_en",
          hp: 22, atk: 5, exp: 20,
          dropItem: "leather_vest",
          introZy: "黃[ㄏㄨㄤˊ]澄[ㄔㄥˊ]澄[ㄔㄥˊ]的[˙ㄉㄜ]字[ㄗˋ]母[ㄇㄨˇ]怪[ㄍㄨㄞˋ]跳[ㄊㄧㄠˋ]出[ㄔㄨ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "en_2",
          nameZy: "單[ㄉㄢ]字[ㄗˋ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]",
          monsterId: "fox_en",
          hp: 26, atk: 6, exp: 24,
          dropItem: "straw_hat",
          extraDrops: ["swift_boots"],
          introZy: "機[ㄐㄧ]靈[ㄌㄧㄥˊ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]要[ㄧㄠˋ]考[ㄎㄠˇ]你[ㄋㄧˇ]英[ㄧㄥ]文[ㄨㄣˊ]喔[ㄛ]！"
        },
        {
          id: "en_3",
          isBoss: true,
          nameZy: "ABC 貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]王[ㄨㄤˊ]",
          monsterId: "owl_en",
          hp: 32, atk: 7, exp: 30,
          dropItem: "red_cape",
          introZy: "草[ㄘㄠˇ]原[ㄩㄢˊ]小[ㄒㄧㄠˇ]頭[ㄊㄡˊ]目[ㄇㄨˋ]展[ㄓㄢˇ]開[ㄎㄞ]翅[ㄔˋ]膀[ㄅㄤˇ]！準[ㄓㄨㄣˇ]備[ㄅㄟˋ]迎[ㄧㄥˊ]戰[ㄓㄢˋ]！"
        },
        {
          id: "en_4",
          nameZy: "拼[ㄆㄧㄣ]音[ㄧㄣ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]",
          monsterId: "slime_en",
          hp: 35, atk: 7, exp: 32,
          dropItem: "leather_vest",
          introZy: "愛[ㄞˋ]拼[ㄆㄧㄣ]單[ㄉㄢ]字[ㄗˋ]的[˙ㄉㄜ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]滾[ㄍㄨㄣˇ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "en_5",
          nameZy: "動[ㄉㄨㄥˋ]詞[ㄘˊ]小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]",
          monsterId: "bat_zh",
          hp: 38, atk: 7, exp: 34,
          dropItem: "swift_boots",
          introZy: "Run! Jump! Fly! 小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]飛[ㄈㄟ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"
        },
        {
          id: "en_6",
          nameZy: "顏[ㄧㄢˊ]色[ㄙㄜˋ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]",
          monsterId: "crab_sci",
          hp: 40, atk: 8, exp: 36,
          dropItem: "straw_hat",
          introZy: "Red, Blue, Yellow! 小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]揮[ㄏㄨㄟ]舞[ㄨˇ]大[ㄉㄚˋ]螯[ㄠˊ]！"
        },
        {
          id: "en_7",
          nameZy: "數[ㄕㄨˋ]字[ㄗˋ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]",
          monsterId: "fox_en",
          hp: 42, atk: 8, exp: 38,
          dropItem: "red_cape",
          introZy: "One, Two, Three! 小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]出[ㄔㄨ]題[ㄊㄧˊ]啦[˙ㄌㄚ]！"
        },
        {
          id: "en_8",
          nameZy: "水[ㄕㄨㄟˇ]果[ㄍㄨㄛˇ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]",
          monsterId: "jelly_sci",
          hp: 45, atk: 8, exp: 42,
          dropItem: "swift_boots",
          introZy: "Apple, Banana! 飄[ㄆㄧㄠ]浮[ㄈㄨˊ]的[˙ㄉㄜ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "en_9",
          nameZy: "句[ㄐㄩˋ]型[ㄒㄧㄥˊ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]",
          monsterId: "dragon_math",
          hp: 48, atk: 9, exp: 45,
          dropItem: "red_cape",
          introZy: "How are you? 小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]準[ㄓㄨㄣˇ]備[ㄅㄟˋ]好[ㄏㄠˇ]了[˙ㄌㄜ]！"
        },
        {
          id: "en_10",
          isBoss: true,
          nameZy: "英[ㄧㄥ]文[ㄨㄣˊ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]大[ㄉㄚˋ]王[ㄨㄤˊ]",
          monsterId: "owl_en",
          hp: 52, atk: 9, exp: 50,
          dropItem: "red_cape",
          introZy: "草[ㄘㄠˇ]原[ㄩㄢˊ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]大[ㄉㄚˋ]王[ㄨㄤˊ]降[ㄐㄧㄤˋ]臨[ㄌㄧㄣˊ]！"
        }
      ]
    },
    {
      id: "math",
      subject: "math",
      icon: "🔢",
      theme: "volcano",
      nameZy: "數學火山",
      subtitleZy: "加[ㄐㄧㄚ]減[ㄐㄧㄢˇ]算[ㄙㄨㄢˋ]數[ㄕㄨˋ]大[ㄉㄚˋ]挑[ㄊㄧㄠˇ]戰[ㄓㄢˋ]",
      stages: [
        {
          id: "ma_1",
          nameZy: "加[ㄐㄧㄚ]法[ㄈㄚˇ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]",
          monsterId: "dragon_math",
          hp: 26, atk: 6, exp: 24,
          dropItem: "iron_shield",
          introZy: "噴[ㄆㄣ]著[˙ㄓㄜ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]花[ㄏㄨㄚ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "ma_2",
          nameZy: "減[ㄐㄧㄢˇ]法[ㄈㄚˇ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]",
          monsterId: "rock_math",
          hp: 30, atk: 7, exp: 28,
          dropItem: "iron_helm",
          extraDrops: ["knight_gauntlets"],
          introZy: "硬[ㄧㄥˋ]邦[ㄅㄤ]邦[ㄅㄤ]的[˙ㄉㄜ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]滾[ㄍㄨㄣˇ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "ma_3",
          isBoss: true,
          nameZy: "數[ㄕㄨˋ]字[ㄗˋ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]王[ㄨㄤˊ]",
          monsterId: "lava_math",
          hp: 36, atk: 8, exp: 35,
          dropItem: "flame_sword",
          introZy: "火[ㄏㄨㄛˇ]山[ㄕㄢ]小[ㄒㄧㄠˇ]頭[ㄊㄡˊ]目[ㄇㄨˋ]降[ㄐㄧㄤˋ]臨[ㄌㄧㄣˊ]！打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]拿[ㄋㄚˊ]烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]大[ㄉㄚˋ]劍[ㄐㄧㄢˋ]！"
        },
        {
          id: "ma_4",
          nameZy: "連[ㄌㄧㄢˊ]加[ㄐㄧㄚ]史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]",
          monsterId: "slime_zh",
          hp: 39, atk: 8, exp: 38,
          dropItem: "iron_shield",
          introZy: "1+2+3 是[ㄕˋ]多[ㄉㄨㄛ]少[ㄕㄠˇ]呢[˙ㄋㄜ]？史[ㄕˇ]萊[ㄌㄞˊ]姆[ㄇㄨˇ]問[ㄨㄣˋ]你[ㄋㄧˇ]喔[ㄛ]！"
        },
        {
          id: "ma_5",
          nameZy: "連[ㄌㄧㄢˊ]減[ㄐㄧㄢˇ]小[ㄒㄧㄠˇ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]",
          monsterId: "dragon_math",
          hp: 42, atk: 8, exp: 40,
          dropItem: "knight_gauntlets",
          introZy: "噴[ㄆㄣ]火[ㄏㄨㄛˇ]龍[ㄌㄨㄥˊ]把[ㄅㄚˇ]數[ㄕㄨˋ]字[ㄗˋ]變[ㄅㄧㄢˋ]小[ㄒㄧㄠˇ]了[˙ㄌㄜ]！"
        },
        {
          id: "ma_6",
          nameZy: "乘[ㄔㄥˊ]法[ㄈㄚˇ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]",
          monsterId: "rock_math",
          hp: 46, atk: 9, exp: 44,
          dropItem: "iron_helm",
          introZy: "九[ㄐㄧㄡˇ]九[ㄐㄧㄡˇ]乘[ㄔㄥˊ]法[ㄈㄚˇ]表[ㄅㄧㄠˇ]的[˙ㄉㄜ]考[ㄎㄠˇ]驗[ㄧㄢˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "ma_7",
          nameZy: "時[ㄕˊ]鐘[ㄓㄨㄥ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]",
          monsterId: "golem_zh",
          hp: 49, atk: 9, exp: 48,
          dropItem: "flame_sword",
          introZy: "滴[ㄉㄧ]答[ㄉㄚ]滴[ㄉㄧ]答[ㄉㄚ]，現[ㄒㄧㄢˋ]在[ㄗㄞˋ]幾[ㄐㄧˇ]點[ㄉㄧㄢˇ]幾[ㄐㄧˇ]分[ㄈㄣ]？"
        },
        {
          id: "ma_8",
          nameZy: "幾[ㄐㄧˇ]何[ㄏㄜˊ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]",
          monsterId: "crab_sci",
          hp: 52, atk: 9, exp: 50,
          dropItem: "knight_gauntlets",
          introZy: "三[ㄙㄢ]角[ㄐㄧㄠˇ]形[ㄒㄧㄥˊ]跟[ㄍㄣ]正[ㄓㄥˋ]方[ㄈㄤ]形[ㄒㄧㄥˊ]，哪[ㄋㄚˇ]個[˙ㄍㄜ]邊[ㄅㄧㄢ]多[ㄉㄨㄛ]？"
        },
        {
          id: "ma_9",
          nameZy: "心[ㄒㄧㄣ]算[ㄙㄨㄢˋ]暗[ㄢˋ]黑[ㄏㄟ]騎[ㄑㄧˊ]士[ㄕˋ]",
          monsterId: "knight_boss",
          hp: 55, atk: 10, exp: 52,
          dropItem: "diamond_slingshot",
          introZy: "快[ㄎㄨㄞˋ]速[ㄙㄨˋ]心[ㄒㄧㄣ]算[ㄙㄨㄢˋ]的[˙ㄉㄜ]騎[ㄑㄧˊ]士[ㄕˋ]擋[ㄉㄤˇ]住[ㄓㄨˋ]去[ㄑㄩˋ]路[ㄌㄨˋ]！"
        },
        {
          id: "ma_10",
          isBoss: true,
          nameZy: "火[ㄏㄨㄛˇ]山[ㄕㄢ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]",
          monsterId: "lava_math",
          hp: 60, atk: 10, exp: 58,
          dropItem: "flame_sword",
          extraDrops: ["diamond_slingshot"],
          introZy: "數[ㄕㄨˋ]學[ㄒㄩㄝˊ]火[ㄏㄨㄛˇ]山[ㄕㄢ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]王[ㄨㄤˊ]現[ㄒㄧㄢˋ]身[ㄕㄣ]！"
        },
        {
          id: "ma_11",
          nameZy: "算[ㄙㄨㄢˋ]式[ㄕˋ]排[ㄆㄞˊ]序[ㄒㄩˋ]龍[ㄌㄨㄥˊ]",
          monsterId: "dragon_math",
          hp: 54, atk: 9, exp: 55,
          dropItem: "flame_sword",
          questionType: "order_sort",
          introZy: "把[ㄅㄚˇ]三[ㄙㄢ]個[˙ㄍㄜ]算[ㄙㄨㄢˋ]式[ㄕˋ]拖[ㄊㄨㄛ]曳[ㄧˋ]排[ㄆㄞˊ]好[ㄏㄠˇ]順[ㄕㄨㄣˋ]序[ㄒㄩˋ]，打[ㄉㄚˇ]敗[ㄅㄞˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]排[ㄆㄞˊ]序[ㄒㄩˋ]龍[ㄌㄨㄥˊ]！"
        }
      ]
    },
    {
      id: "science",
      subject: "science",
      icon: "🌿",
      theme: "coast",
      nameZy: "自然海岸",
      subtitleZy: "動[ㄉㄨㄥˋ]植[ㄓˊ]物[ㄨˋ]與[ㄩˇ]生[ㄕㄥ]活[ㄏㄨㄛˊ]小[ㄒㄧㄠˇ]百[ㄅㄞˇ]科[ㄎㄜ]",
      stages: [
        {
          id: "sc_1",
          nameZy: "泡[ㄆㄠˋ]泡[ㄆㄠˋ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]",
          monsterId: "crab_sci",
          hp: 28, atk: 6, exp: 26,
          dropItem: "silver_armor",
          introZy: "吐[ㄊㄨˇ]著[˙ㄓㄜ]泡[ㄆㄠˋ]泡[ㄆㄠˋ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]橫[ㄏㄥˊ]著[˙ㄓㄜ]走[ㄗㄡˇ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"
        },
        {
          id: "sc_2",
          nameZy: "雷[ㄌㄟˊ]雲[ㄩㄣˊ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]",
          monsterId: "jelly_sci",
          hp: 32, atk: 7, exp: 30,
          dropItem: "wizard_hat",
          extraDrops: ["star_boots"],
          introZy: "閃[ㄕㄢˇ]著[˙ㄓㄜ]藍[ㄌㄢˊ]光[ㄍㄨㄤ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]飄[ㄆㄧㄠ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "sc_3",
          isBoss: true,
          nameZy: "四[ㄙˋ]季[ㄐㄧˋ]大[ㄉㄚˋ]樹[ㄕㄨˋ]精[ㄐㄧㄥ]",
          monsterId: "tree_sci",
          hp: 38, atk: 8, exp: 36,
          dropItem: "thunder_wand",
          introZy: "海[ㄏㄞˇ]岸[ㄢˋ]守[ㄕㄡˇ]護[ㄏㄨˋ]神[ㄕㄣˊ]樹[ㄕㄨˋ]考[ㄎㄠˇ]驗[ㄧㄢˋ]你[ㄋㄧˇ]的[˙ㄉㄜ]自[ㄗˋ]然[ㄖㄢˊ]知[ㄓ]識[ㄕˋ]！"
        },
        {
          id: "sc_4",
          nameZy: "貝[ㄅㄟˋ]殼[ㄎㄜˊ]小[ㄒㄧㄠˇ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]",
          monsterId: "crab_sci",
          hp: 42, atk: 8, exp: 40,
          dropItem: "silver_armor",
          introZy: "背[ㄅㄟ]著[˙ㄓㄜ]漂[ㄆㄧㄠ]亮[ㄌㄧㄤˋ]貝[ㄅㄟˋ]殼[ㄎㄜˊ]的[˙ㄉㄜ]螃[ㄆㄤˊ]蟹[ㄒㄧㄝˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "sc_5",
          nameZy: "電[ㄉㄧㄢˋ]光[ㄍㄨㄤ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]",
          monsterId: "jelly_sci",
          hp: 45, atk: 9, exp: 44,
          dropItem: "star_boots",
          introZy: "滋[ㄗ]滋[ㄗ]作[ㄗㄨㄛˋ]響[ㄒㄧㄤˇ]的[˙ㄉㄜ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]發[ㄈㄚ]出[ㄔㄨ]電[ㄉㄧㄢˋ]光[ㄍㄨㄤ]！"
        },
        {
          id: "sc_6",
          nameZy: "海[ㄏㄞˇ]風[ㄈㄥ]小[ㄒㄧㄠˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]",
          monsterId: "bat_zh",
          hp: 48, atk: 9, exp: 46,
          dropItem: "wizard_hat",
          introZy: "乘[ㄔㄥˊ]著[˙ㄓㄜ]海[ㄏㄞˇ]風[ㄈㄥ]飛[ㄈㄟ]翔[ㄒㄧㄤˊ]的[˙ㄉㄜ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]！"
        },
        {
          id: "sc_7",
          nameZy: "潮[ㄔㄠˊ]汐[ㄒㄧˋ]岩[ㄧㄢˊ]石[ㄕˊ]怪[ㄍㄨㄞˋ]",
          monsterId: "rock_math",
          hp: 52, atk: 10, exp: 50,
          dropItem: "silver_armor",
          introZy: "海[ㄏㄞˇ]邊[ㄅㄧㄢ]的[˙ㄉㄜ]礁[ㄐㄧㄠ]石[ㄕˊ]動[ㄉㄨㄥˋ]起[ㄑㄧˇ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "sc_8",
          nameZy: "天[ㄊㄧㄢ]氣[ㄑㄧˋ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]",
          monsterId: "owl_en",
          hp: 55, atk: 10, exp: 54,
          dropItem: "star_boots",
          introZy: "晴[ㄑㄧㄥˊ]天[ㄊㄧㄢ]雨[ㄩˇ]天[ㄊㄧㄢ]，貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]都[ㄉㄡ]知[ㄓ]道[ㄉㄠˋ]！"
        },
        {
          id: "sc_9",
          nameZy: "星[ㄒㄧㄥ]空[ㄎㄨㄥ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]怪[ㄍㄨㄞˋ]",
          monsterId: "lava_math",
          hp: 58, atk: 10, exp: 56,
          dropItem: "thunder_wand",
          extraDrops: ["invisibility_cloak"],
          introZy: "地[ㄉㄧˋ]球[ㄑㄧㄡˊ]與[ㄩˇ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]的[˙ㄉㄜ]奧[ㄠˋ]秘[ㄇㄧˋ]考[ㄎㄠˇ]驗[ㄧㄢˋ]！"
        },
        {
          id: "sc_10",
          isBoss: true,
          nameZy: "海[ㄏㄞˇ]岸[ㄢˋ]古[ㄍㄨˇ]老[ㄌㄠˇ]大[ㄉㄚˋ]樹[ㄕㄨˋ]王[ㄨㄤˊ]",
          monsterId: "tree_sci",
          hp: 64, atk: 11, exp: 62,
          dropItem: "thunder_wand",
          extraDrops: ["diamond_bow"],
          introZy: "自[ㄗˋ]然[ㄖㄢˊ]海[ㄏㄞˇ]岸[ㄢˋ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]守[ㄕㄡˇ]護[ㄏㄨˋ]神[ㄕㄣˊ]樹[ㄕㄨˋ]王[ㄨㄤˊ]現[ㄒㄧㄢˋ]身[ㄕㄣ]！"
        }
      ]
    },
    {
      id: "castle",
      subject: "mixed",
      icon: "👑",
      theme: "castle",
      requiresBosses: ["zh_3", "en_3", "ma_3", "sc_3"],
      nameZy: "魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]堡[ㄅㄠˇ]",
      subtitleZy: "四[ㄙˋ]科[ㄎㄜ]綜[ㄗㄨㄥˋ]合[ㄏㄜˊ]最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]決[ㄐㄩㄝˊ]戰[ㄓㄢˋ]！",
      stages: [
        {
          id: "boss_1",
          isBoss: true,
          nameZy: "暗[ㄢˋ]黑[ㄏㄟ]騎[ㄑㄧˊ]士[ㄕˋ]",
          monsterId: "knight_boss",
          hp: 68, atk: 11, exp: 68,
          dropItem: "holy_shield",
          extraDrops: ["star_robe", "star_cape", "dragon_gauntlets"],
          introZy: "魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]的[˙ㄉㄜ]守[ㄕㄡˇ]門[ㄇㄣˊ]騎[ㄑㄧˊ]士[ㄕˋ]擋[ㄉㄤˇ]住[ㄓㄨˋ]去[ㄑㄩˋ]路[ㄌㄨˋ]！"
        },
        {
          id: "boss_2",
          nameZy: "城[ㄔㄥˊ]堡[ㄅㄠˇ]魔[ㄇㄛˊ]法[ㄈㄚˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]",
          monsterId: "bat_zh",
          hp: 72, atk: 11, exp: 72,
          dropItem: "star_robe",
          introZy: "城[ㄔㄥˊ]堡[ㄅㄠˇ]走[ㄗㄡˇ]廊[ㄌㄤˊ]飛[ㄈㄟ]出[ㄔㄨ]了[˙ㄌㄜ]魔[ㄇㄛˊ]法[ㄈㄚˇ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]！"
        },
        {
          id: "boss_3",
          nameZy: "魔[ㄇㄛˊ]導[ㄉㄠˇ]小[ㄒㄧㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]",
          monsterId: "jelly_sci",
          hp: 76, atk: 12, exp: 76,
          dropItem: "star_cape",
          extraDrops: ["invisibility_cloak"],
          introZy: "散[ㄙㄢˋ]發[ㄈㄚ]紫[ㄗˇ]光[ㄍㄨㄤ]的[˙ㄉㄜ]魔[ㄇㄛˊ]導[ㄉㄠˇ]水[ㄕㄨㄟˇ]母[ㄇㄨˇ]飄[ㄆㄧㄠ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]了[˙ㄌㄜ]！"
        },
        {
          id: "boss_4",
          nameZy: "黑[ㄏㄟ]曜[ㄧㄠˋ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]",
          monsterId: "golem_zh",
          hp: 82, atk: 12, exp: 82,
          dropItem: "dragon_gauntlets",
          extraDrops: ["skull_armor"],
          introZy: "巨[ㄐㄩˋ]大[ㄉㄚˋ]的[˙ㄉㄜ]黑[ㄏㄟ]曜[ㄧㄠˋ]石[ㄕˊ]守[ㄕㄡˇ]衛[ㄨㄟˋ]擋[ㄉㄤˇ]在[ㄗㄞˋ]大[ㄉㄚˋ]廳[ㄊㄧㄥ]！"
        },
        {
          id: "boss_5",
          nameZy: "烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]魔[ㄇㄛˊ]龍[ㄌㄨㄥˊ]",
          monsterId: "dragon_math",
          hp: 88, atk: 12, exp: 88,
          dropItem: "diamond_bow",
          introZy: "城[ㄔㄥˊ]堡[ㄅㄠˇ]飼[ㄙˋ]養[ㄧㄤˇ]的[˙ㄉㄜ]烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]魔[ㄇㄛˊ]龍[ㄌㄨㄥˊ]咆[ㄆㄠˊ]哮[ㄒㄧㄠ]著[˙ㄓㄜ]！"
        },
        {
          id: "boss_6",
          nameZy: "暗[ㄢˋ]夜[ㄧㄝˋ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]",
          monsterId: "owl_en",
          hp: 94, atk: 13, exp: 95,
          dropItem: "skull_armor",
          introZy: "聰[ㄘㄨㄥ]明[ㄇㄧㄥˊ]的[˙ㄉㄜ]暗[ㄢˋ]夜[ㄧㄝˋ]貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]出[ㄔㄨ]現[ㄒㄧㄢˋ]了[˙ㄌㄜ]！"
        },
        {
          id: "boss_7",
          nameZy: "熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]魔[ㄇㄛˊ]像[ㄒㄧㄤˋ]",
          monsterId: "lava_math",
          hp: 100, atk: 13, exp: 102,
          dropItem: "invisibility_cloak",
          introZy: "熾[ㄔˋ]熱[ㄖㄜˋ]的[˙ㄉㄜ]熔[ㄖㄨㄥˊ]岩[ㄧㄢˊ]魔[ㄇㄛˊ]像[ㄒㄧㄤˋ]從[ㄘㄨㄥˊ]地[ㄉㄧˋ]底[ㄉㄧˇ]升[ㄕㄥ]起[ㄑㄧˇ]！"
        },
        {
          id: "boss_8",
          nameZy: "枯[ㄎㄨ]木[ㄇㄨˋ]魔[ㄇㄛˊ]樹[ㄕㄨˋ]王[ㄨㄤˊ]",
          monsterId: "tree_sci",
          hp: 106, atk: 14, exp: 110,
          dropItem: "dragon_gauntlets",
          introZy: "城[ㄔㄥˊ]堡[ㄅㄠˇ]中[ㄓㄨㄥ]庭[ㄊㄧㄥˊ]的[˙ㄉㄜ]魔[ㄇㄛˊ]樹[ㄕㄨˋ]王[ㄨㄤˊ]甦[ㄙㄨ]醒[ㄒㄧㄥˇ]了[˙ㄌㄜ]！"
        },
        {
          id: "boss_9",
          isBoss: true,
          nameZy: "魔[ㄇㄛˊ]王[ㄨㄤˊ]親[ㄑㄧㄣ]衛[ㄨㄟˋ]騎[ㄑㄧˊ]士[ㄕˋ]",
          monsterId: "knight_boss",
          hp: 112, atk: 14, exp: 120,
          dropItem: "holy_shield",
          extraDrops: ["star_blade", "diamond_bow", "skull_armor", "dragon_armor"],
          introZy: "大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]最[ㄗㄨㄟˋ]強[ㄑㄧㄤˊ]親[ㄑㄧㄣ]衛[ㄨㄟˋ]騎[ㄑㄧˊ]士[ㄕˋ]！"
        },
        {
          id: "boss_final",
          isBoss: true,
          isFinalBoss: true,
          nameZy: "暗[ㄢˋ]黑[ㄏㄟ]題[ㄊㄧˊ]庫[ㄎㄨˋ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]",
          monsterId: "demon_king",
          hp: 120, atk: 15, exp: 140,
          dropItem: "gold_crown",
          extraDrops: ["star_blade", "diamond_bow", "skull_armor", "dragon_armor", "rainbow_shield", "invisibility_cloak", "gold_wings", "dragon_boots"],
          introZy: "最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]現[ㄒㄧㄢˋ]身[ㄕㄣ]！小[ㄒㄧㄠˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]，用[ㄩㄥˋ]智[ㄓˋ]慧[ㄏㄨㄟˋ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]吧[˙ㄅㄚ]！"
        }
      ]
    }
  ];

  // ---- 城鎮系統：新竹市（非打怪小關卡集合，累積破關可習得專屬技能） ----
  const TOWN_HUB = {
    id: "hsinchu_town",
    kind: "town",
    icon: "🏘️",
    theme: "town",
    nameZy: "新竹市",
    namePlain: "新竹市",
    subtitle: "挑戰小關卡，破關領技能！",
    stages: [
      {
        id: "town_writing_1",
        minigameType: "handwriting",
        icon: "✍️",
        nameZy: "書[ㄕㄨ]法[ㄈㄚˇ]學[ㄒㄩㄝˊ]堂[ㄊㄤˊ]",
        namePlain: "書法學堂",
        desc: "看注音寫國字，累積 5 次領技能",
        passScore: 60,
        requiredClears: 5,
        exp: 35,
        practiceExp: 5,
        available: true
      },
      {
        id: "town_typo_1",
        minigameType: "typo_choice",
        icon: "🔍",
        nameZy: "火[ㄏㄨㄛˇ]眼[ㄧㄢˇ]辨[ㄅㄧㄢˋ]字[ㄗˋ]館[ㄍㄨㄢˇ]",
        namePlain: "火眼辨字館",
        desc: "看句子選正確國字，累積 5 次領技能",
        requiredClears: 5,
        exp: 35,
        practiceExp: 5,
        available: true
      },
      {
        id: "town_zhuyin_1",
        minigameType: "zhuyin_choice",
        icon: "🎯",
        nameZy: "圈[ㄑㄩㄢ]注[ㄓㄨˋ]音[ㄧㄣ]擂[ㄌㄟˊ]台[ㄊㄞˊ]",
        namePlain: "圈注音擂台",
        desc: "看句子圈出國字的正確注音，累積 5 次領技能",
        requiredClears: 5,
        exp: 35,
        practiceExp: 5,
        available: true
      },
      {
        id: "town_polyphone_1",
        minigameType: "polyphone_choice",
        icon: "🗣️",
        nameZy: "破[ㄆㄛˋ]音[ㄧㄣ]字[ㄗˋ]道[ㄉㄠˋ]館[ㄍㄨㄢˇ]",
        namePlain: "破音字道館",
        desc: "分辨破音字的正確讀音，累積 5 次領技能",
        requiredClears: 5,
        exp: 35,
        practiceExp: 5,
        available: true
      },
      {
        id: "town_fill_blank_1",
        minigameType: "fill_blank_choice",
        icon: "📝",
        nameZy: "詞[ㄘˊ]語[ㄩˇ]填[ㄊㄧㄢˊ]空[ㄎㄨㄥ]屋[ㄨ]",
        namePlain: "詞語填空屋",
        desc: "看句子選出正確的國字（三選一），累積 5 次領技能",
        requiredClears: 5,
        exp: 35,
        practiceExp: 5,
        available: true
      },
      {
        id: "town_listening_soon",
        minigameType: "coming_soon",
        icon: "🎵",
        nameZy: "風[ㄈㄥ]城[ㄔㄥˊ]聽[ㄊㄧㄥ]音[ㄧㄣ]館[ㄍㄨㄢˇ]",
        namePlain: "風城聽音館",
        desc: "聽聲音選注音，敬請期待",
        exp: 30,
        available: false
      },
      {
        id: "town_puzzle_soon",
        minigameType: "coming_soon",
        icon: "🧩",
        nameZy: "迎[ㄧㄥˊ]曦[ㄒㄧ]造[ㄗㄠˋ]詞[ㄘˊ]屋[ㄨ]",
        namePlain: "迎曦造詞屋",
        desc: "拼出正確語詞，敬請期待",
        exp: 30,
        available: false
      }
    ]
  };

  // ---- 詞語填空屋題庫（一句話挖空一個字 + 三個選項） ----
  const FILL_BLANK_QUESTIONS = [
    {
      id: "fb_1",
      sentence: "小鳥在樹上（　）歌。",
      speakText: "小鳥在樹上唱歌。",
      correct: "唱",
      options: ["唱", "吃", "睡"],
      hint: "「唱歌」的「唱」，要用嘴巴發出聲音。"
    },
    {
      id: "fb_2",
      sentence: "媽媽在廚房（　）飯。",
      speakText: "媽媽在廚房煮飯。",
      correct: "煮",
      options: ["煮", "洗", "穿"],
      hint: "「煮飯」的「煮」，是用火把食物弄熟。"
    },
    {
      id: "fb_3",
      sentence: "天空下起（　）來了。",
      speakText: "天空下起雨來了。",
      correct: "雨",
      options: ["雨", "風", "雲"],
      hint: "「下雨」的「雨」，是從天上掉下來的水滴。"
    },
    {
      id: "fb_4",
      sentence: "我每天早上都（　）牙。",
      speakText: "我每天早上都刷牙。",
      correct: "刷",
      options: ["刷", "梳", "擦"],
      hint: "「刷牙」的「刷」，是用牙刷把牙齒清乾淨。"
    },
    {
      id: "fb_5",
      sentence: "小狗在草地上（　）步。",
      speakText: "小狗在草地上跑步。",
      correct: "跑",
      options: ["跑", "飛", "游"],
      hint: "「跑步」的「跑」，是用腳快速移動。"
    },
    {
      id: "fb_6",
      sentence: "哥哥喜歡看（　）事書。",
      speakText: "哥哥喜歡看故事書。",
      correct: "故",
      options: ["故", "畫", "字"],
      hint: "「故事書」的「故」，指寫有故事的書。"
    },
    {
      id: "fb_7",
      sentence: "太陽從東邊（　）起來了。",
      speakText: "太陽從東邊升起來了。",
      correct: "升",
      options: ["升", "掉", "跳"],
      hint: "「升起」的「升」，是往上升高的意思。"
    },
    {
      id: "fb_8",
      sentence: "妹妹用蠟筆（　）圖。",
      speakText: "妹妹用蠟筆畫圖。",
      correct: "畫",
      options: ["畫", "寫", "看"],
      hint: "「畫圖」的「畫」，是用筆描繪圖案。"
    },
    {
      id: "fb_9",
      sentence: "魚兒在水裡（　）來游去。",
      speakText: "魚兒在水裡游來游去。",
      correct: "游",
      options: ["游", "走", "爬"],
      hint: "「游來游去」的「游」，是在水裡移動。"
    },
    {
      id: "fb_10",
      sentence: "秋天到了，樹葉（　）黃了。",
      speakText: "秋天到了，樹葉變黃了。",
      correct: "變",
      options: ["變", "開", "長"],
      hint: "「變黃」的「變」，是顏色發生改變。"
    },
    {
      id: "fb_11",
      sentence: "上課時要專心（　）講。",
      speakText: "上課時要專心聽講。",
      correct: "聽",
      options: ["聽", "說", "笑"],
      hint: "「聽講」的「聽」，是用耳朵仔細聽老師說話。"
    },
    {
      id: "fb_12",
      sentence: "風（　）得樹枝搖來搖去。",
      speakText: "風吹得樹枝搖來搖去。",
      correct: "吹",
      options: ["吹", "推", "拉"],
      hint: "「風吹」的「吹」，是風流動時帶動樹枝。"
    },
    {
      id: "fb_13",
      sentence: "花園裡開滿了（　）麗的花。",
      speakText: "花園裡開滿了美麗的花。",
      correct: "美",
      options: ["美", "大", "香"],
      hint: "「美麗」的「美」，形容花朵很好看。"
    },
    {
      id: "fb_14",
      sentence: "我幫爸爸（　）了一杯茶。",
      speakText: "我幫爸爸倒了一杯茶。",
      correct: "倒",
      options: ["倒", "吃", "咬"],
      hint: "「倒茶」的「倒」，是把茶水倒進杯子裡。"
    },
    {
      id: "fb_15",
      sentence: "晚上天上有閃亮的星（　）。",
      speakText: "晚上天上有閃亮的星星。",
      correct: "星",
      options: ["星", "月", "雲"],
      hint: "「星星」是夜空中一閃一閃發亮的天體。"
    },
    {
      id: "fb_16",
      sentence: "過馬路時要（　）看左右來車。",
      speakText: "過馬路時要小心看左右來車。",
      correct: "小",
      options: ["小", "大", "多"],
      hint: "「小心」就是注意安全，不能大意。"
    },
    {
      id: "fb_17",
      sentence: "同學們一起在操場（　）球。",
      speakText: "同學們一起在操場打球。",
      correct: "打",
      options: ["打", "抱", "拿"],
      hint: "「打球」的「打」，是進行球類運動。"
    },
    {
      id: "fb_18",
      sentence: "蝴蝶在花朵上（　）舞。",
      speakText: "蝴蝶在花朵上飛舞。",
      correct: "飛",
      options: ["飛", "跑", "坐"],
      hint: "「飛舞」的「飛」，是蝴蝶拍動翅膀在空中移動。"
    },
    {
      id: "fb_19",
      sentence: "冬天的時候天氣很（　）冷。",
      speakText: "冬天的時候天氣很寒冷。",
      correct: "寒",
      options: ["寒", "溫", "熱"],
      hint: "「寒冷」形容冬天的氣溫很低。"
    },
    {
      id: "fb_20",
      sentence: "我們要愛護（　）邊的小動物。",
      speakText: "我們要愛護身邊的小動物。",
      correct: "身",
      options: ["身", "手", "腳"],
      hint: "「身邊」指的是我們周圍、旁邊。"
    }
  ];

  // ---- 火眼辨字館題庫（一句話 + 兩個相像的錯別字選擇） ----
  const TYPO_QUESTIONS = [
    {
      id: "tp_1",
      sentence: "今天天氣真（　），我們去公園玩。",
      speakText: "今天天氣真晴朗，我們去公園玩。",
      correct: "晴",
      wrong: "睛",
      hint: "「晴」是日字旁，代表好天氣；「睛」是目字旁，代表眼睛。"
    },
    {
      id: "tp_2",
      sentence: "這件事情要靠自（　）完成。",
      speakText: "這件事情要靠自己完成。",
      correct: "己",
      wrong: "已",
      hint: "「己」沒有出頭，代表自己；「已」有半出頭，代表已經。"
    },
    {
      id: "tp_3",
      sentence: "媽媽帶我去市場（　）水果。",
      speakText: "媽媽帶我去市場買水果。",
      correct: "買",
      wrong: "賣",
      hint: "「買」是花錢把東西帶回家；「賣」上面多一個十，是把東西賣給別人。"
    },
    {
      id: "tp_4",
      sentence: "跑完步要好好（　）息一下。",
      speakText: "跑完步要好好休息一下。",
      correct: "休",
      wrong: "體",
      hint: "「休」是人靠在木頭旁休息；「體」是身體。"
    },
    {
      id: "tp_5",
      sentence: "樹枝上停了一隻可愛的小（　）。",
      speakText: "樹枝上停了一隻可愛的小鳥。",
      correct: "鳥",
      wrong: "烏",
      hint: "「鳥」裡面有一點，像是小鳥的眼睛；「烏」沒有那一點，代表黑色。"
    },
    {
      id: "tp_6",
      sentence: "（　）陽公公早上從東邊升起。",
      speakText: "太陽公公早上從東邊升起。",
      correct: "太",
      wrong: "大",
      hint: "「太」底下多了一點，組成「太陽」；「大」是大小的大。"
    },
    {
      id: "tp_7",
      sentence: "中（　）十二點是吃飯的時間。",
      speakText: "中午十二點是吃飯的時間。",
      correct: "午",
      wrong: "牛",
      hint: "「午」上面沒有出頭，代表中午；「牛」上面有出頭，代表小牛。"
    },
    {
      id: "tp_8",
      sentence: "運動完好口（　），趕快喝水吧！",
      speakText: "運動完好口渴，趕快喝水吧！",
      correct: "渴",
      wrong: "喝",
      hint: "「渴」是水字旁，代表想喝水；「喝」是口字旁，代表用嘴巴喝。"
    },
    {
      id: "tp_9",
      sentence: "我（　）在新竹市，這裡風很大。",
      speakText: "我住在新竹市，這裡風很大。",
      correct: "住",
      wrong: "往",
      hint: "「住」是人字旁，代表居住；「往」是彳字旁，代表前往。"
    },
    {
      id: "tp_10",
      sentence: "操場上有人在打（　）球。",
      speakText: "操場上有人在打籃球。",
      correct: "籃",
      wrong: "藍",
      hint: "「籃」是竹字頭，籃球框以前是用竹籃做的；「藍」是草字頭，代表藍色。"
    },
    {
      id: "tp_11",
      sentence: "哥哥參加學校的（　）河比賽。",
      speakText: "哥哥參加學校的拔河比賽。",
      correct: "拔",
      wrong: "撥",
      hint: "「拔」是拔河、拔草；「撥」是撥電話、撥開。"
    },
    {
      id: "tp_12",
      sentence: "這朵花的花（　）非常漂亮。",
      speakText: "這朵花的花瓣非常漂亮。",
      correct: "瓣",
      wrong: "辨",
      hint: "「瓣」中間是瓜，代表花瓣；「辨」中間是刂，代表分辨。"
    },
    {
      id: "tp_13",
      sentence: "動物園裡有一隻很大隻的大（　）。",
      speakText: "動物園裡有一隻很大隻的大象。",
      correct: "象",
      wrong: "像",
      hint: "「象」是動物大象；「像」是人字旁，代表好像、畫像。"
    },
    {
      id: "tp_14",
      sentence: "上學記得要（　）書包和水壺。",
      speakText: "上學記得要帶書包和水壺。",
      correct: "帶",
      wrong: "代",
      hint: "「帶」是攜帶東西；「代」是代表、代替。"
    },
    {
      id: "tp_15",
      sentence: "雨停了，天空出現七（　）彩虹。",
      speakText: "雨停了，天空出現七彩彩虹。",
      correct: "彩",
      wrong: "採",
      hint: "「彩」是色彩、彩虹；「採」是手字旁，代表採花、採水果。"
    },
    {
      id: "tp_16",
      sentence: "我們一起（　）打節奏，真開心！",
      speakText: "我們一起拍打節奏，真開心！",
      correct: "拍",
      wrong: "怕",
      hint: "「拍」是手字旁，代表拍打；「怕」是心字旁，代表害怕。"
    },
    {
      id: "tp_17",
      sentence: "黑漆漆的房間讓我有點害（　）。",
      speakText: "黑漆漆的房間讓我有點害怕。",
      correct: "怕",
      wrong: "伯",
      hint: "「怕」是心字旁，代表害怕；「伯」是人字旁，代表伯父。"
    },
    {
      id: "tp_18",
      sentence: "（　）父今天買了好吃的點心給我。",
      speakText: "伯父今天買了好吃的點心給我。",
      correct: "伯",
      wrong: "拍",
      hint: "「伯」是人字旁，代表伯父；「拍」是手字旁，代表拍打。"
    },
    {
      id: "tp_19",
      sentence: "洗完臉要用（　）巾擦乾。",
      speakText: "洗完臉要用毛巾擦乾。",
      correct: "毛",
      wrong: "手",
      hint: "「毛」最後一筆向右彎鉤，代表毛巾；「手」最後一筆是直鉤，代表手指。"
    },
    {
      id: "tp_20",
      sentence: "伸出（　）指頭數一數有幾個。",
      speakText: "伸出手指頭數一數有幾個。",
      correct: "手",
      wrong: "毛",
      hint: "「手」代表手指、雙手；「毛」代表毛巾、羽毛。"
    },
    {
      id: "tp_21",
      sentence: "教室的（　）邊有一棵大樹。",
      speakText: "教室的左邊有一棵大樹。",
      correct: "左",
      wrong: "在",
      hint: "「左」裡面是「工」，代表左邊；「在」裡面是「土」，代表現在、存在。"
    },
    {
      id: "tp_22",
      sentence: "現（　）是下課時間，大家可以去操場玩。",
      speakText: "現在是下課時間，大家可以去操場玩。",
      correct: "在",
      wrong: "左",
      hint: "「在」裡面是「土」，代表現在、存在；「左」裡面是「工」，代表左邊。"
    },
    {
      id: "tp_23",
      sentence: "請往（　）方轉彎就會看到公園。",
      speakText: "請往右方轉彎就會看到公園。",
      correct: "右",
      wrong: "石",
      hint: "「右」上面那一撇有出頭，代表右方；「石」上面沒有出頭，代表石頭。"
    },
    {
      id: "tp_24",
      sentence: "路邊有一顆圓圓的大（　）頭。",
      speakText: "路邊有一顆圓圓的大石頭。",
      correct: "石",
      wrong: "右",
      hint: "「石」上面沒有出頭，代表石頭；「右」上面那一撇有出頭，代表右方。"
    },
    {
      id: "tp_25",
      sentence: "這不（　）我的書包，是哥哥的。",
      speakText: "這不是我的書包，是哥哥的。",
      correct: "是",
      wrong: "最",
      hint: "「是」上面是「日」，代表不是；「最」上面是「曰」且左下多一筆，代表最好。"
    },
    {
      id: "tp_26",
      sentence: "我（　）到遺失的橡皮擦了！",
      speakText: "我找到遺失的橡皮擦了！",
      correct: "找",
      wrong: "我",
      hint: "「找」是手字旁，代表尋找、找到；「我」代表自己。"
    }
  ];

  // ---- 圈注音擂台題庫（一句話 + 標出國字 + 圈選正確注音） ----
  const ZHUYIN_CHOICE_QUESTIONS = [
    {
      id: "zc_1",
      sentence: "今天天氣真【晴】朗，我們去公園玩。",
      speakText: "今天天氣真晴朗，我們去公園玩。",
      targetChar: "晴",
      correct: "ㄑㄧㄥˊ",
      choices: ["ㄑㄧㄥˊ", "ㄐㄧㄥ", "ㄑㄧㄣˊ"],
      hint: "「晴」讀作 ㄑㄧㄥˊ（二聲），韻母是 ㄥ。"
    },
    {
      id: "zc_2",
      sentence: "這件事情要靠自【己】完成。",
      speakText: "這件事情要靠自己完成。",
      targetChar: "己",
      correct: "ㄐㄧˇ",
      choices: ["ㄐㄧˇ", "ㄧˇ", "ㄐㄧˋ"],
      hint: "「己」讀作 ㄐㄧˇ（三聲），和「已（ㄧˇ）」不同喔！"
    },
    {
      id: "zc_3",
      sentence: "媽媽帶我去市場【買】水果。",
      speakText: "媽媽帶我去市場買水果。",
      targetChar: "買",
      correct: "ㄇㄞˇ",
      choices: ["ㄇㄞˇ", "ㄇㄞˋ", "ㄇㄟˇ"],
      hint: "「買」讀作 ㄇㄞˇ（三聲）；「賣」才是 ㄇㄞˋ（四聲）。"
    },
    {
      id: "zc_4",
      sentence: "樹枝上停了一隻可愛的小【鳥】。",
      speakText: "樹枝上停了一隻可愛的小鳥。",
      targetChar: "鳥",
      correct: "ㄋㄧㄠˇ",
      choices: ["ㄋㄧㄠˇ", "ㄨ", "ㄌㄧㄠˇ"],
      hint: "「鳥」讀作 ㄋㄧㄠˇ（三聲），聲母是 ㄋ。"
    },
    {
      id: "zc_5",
      sentence: "【和】同學一起玩遊戲真開心。",
      speakText: "和同學一起玩遊戲真開心。",
      targetChar: "和",
      correct: "ㄏㄢˋ",
      choices: ["ㄏㄢˋ", "ㄏㄜˊ", "ㄏㄨㄛˋ"],
      hint: "在這裡當連接詞「和」，常讀作 ㄏㄢˋ。"
    },
    {
      id: "zc_6",
      sentence: "運動完好口【渴】，趕快喝水吧！",
      speakText: "運動完好口渴，趕快喝水吧！",
      targetChar: "渴",
      correct: "ㄎㄜˇ",
      choices: ["ㄎㄜˇ", "ㄏㄜ", "ㄎㄜˋ"],
      hint: "「渴」讀作 ㄎㄜˇ（三聲）；「喝」才是 ㄏㄜ（一聲）。"
    },
    {
      id: "zc_7",
      sentence: "操場上有人在打【籃】球。",
      speakText: "操場上有人在打籃球。",
      targetChar: "籃",
      correct: "ㄌㄢˊ",
      choices: ["ㄌㄢˊ", "ㄋㄢˊ", "ㄌㄢˇ"],
      hint: "「籃」讀作 ㄌㄢˊ（二聲），聲母是 ㄌ。"
    },
    {
      id: "zc_8",
      sentence: "我們一起【拍】打節奏，真開心！",
      speakText: "我們一起拍打節奏，真開心！",
      targetChar: "拍",
      correct: "ㄆㄞ",
      choices: ["ㄆㄞ", "ㄆㄚˋ", "ㄅㄛˊ"],
      hint: "「拍」讀作 ㄆㄞ（一聲），「怕」是 ㄆㄚˋ，「伯」是 ㄅㄛˊ。"
    },
    {
      id: "zc_9",
      sentence: "黑漆漆的房間讓我有點害【怕】。",
      speakText: "黑漆漆的房間讓我有點害怕。",
      targetChar: "怕",
      correct: "ㄆㄚˋ",
      choices: ["ㄆㄚˋ", "ㄆㄞ", "ㄅㄞˊ"],
      hint: "「怕」讀作 ㄆㄚˋ（四聲）。"
    },
    {
      id: "zc_10",
      sentence: "教室的【左】邊有一棵大樹。",
      speakText: "教室的左邊有一棵大樹。",
      targetChar: "左",
      correct: "ㄗㄨㄛˇ",
      choices: ["ㄗㄨㄛˇ", "ㄗㄞˋ", "ㄧㄡˋ"],
      hint: "「左」讀作 ㄗㄨㄛˇ（三聲）。"
    },
    {
      id: "zc_11",
      sentence: "路邊有一顆圓圓的大【石】頭。",
      speakText: "路邊有一顆圓圓的大石頭。",
      targetChar: "石",
      correct: "ㄕˊ",
      choices: ["ㄕˊ", "ㄧㄡˋ", "ㄙˊ"],
      hint: "「石」讀作 ㄕˊ（二聲），是捲舌音 ㄕ。"
    },
    {
      id: "zc_12",
      sentence: "洗完臉要用【毛】巾擦乾。",
      speakText: "洗完臉要用毛巾擦乾。",
      targetChar: "毛",
      correct: "ㄇㄠˊ",
      choices: ["ㄇㄠˊ", "ㄕㄡˇ", "ㄇㄠˋ"],
      hint: "「毛」讀作 ㄇㄠˊ（二聲）。"
    },
    {
      id: "zc_13",
      sentence: "圖書館在學校的【右】邊。",
      speakText: "圖書館在學校的右邊。",
      targetChar: "右",
      correct: "ㄧㄡˋ",
      choices: ["ㄧㄡˋ", "ㄗㄨㄛˇ"],
      hint: "「右」讀作 ㄧㄡˋ（四聲）；「左」才是 ㄗㄨㄛˇ。"
    },
    {
      id: "zc_14",
      sentence: "哥哥喜歡跑步，我【也】喜歡。",
      speakText: "哥哥喜歡跑步，我也喜歡。",
      targetChar: "也",
      correct: "ㄧㄝˇ",
      choices: ["ㄧㄝˇ", "ㄊㄚ"],
      hint: "「也」讀作 ㄧㄝˇ（三聲）；「他」才是 ㄊㄚ。"
    },
    {
      id: "zc_15",
      sentence: "在吃東西前，記得先洗【手】。",
      speakText: "在吃東西前，記得先洗手。",
      targetChar: "手",
      correct: "ㄕㄡˇ",
      choices: ["ㄕㄡˇ", "ㄇㄠˊ"],
      hint: "「手」讀作 ㄕㄡˇ（三聲）；「毛」才是 ㄇㄠˊ。"
    },
    {
      id: "zc_16",
      sentence: "小鳥在樹【上】唱歌。",
      speakText: "小鳥在樹上唱歌。",
      targetChar: "上",
      correct: "ㄕㄤˋ",
      choices: ["ㄕㄤˋ", "ㄒㄧㄚˋ"],
      hint: "「上」讀作 ㄕㄤˋ（四聲）；「下」才是 ㄒㄧㄚˋ。"
    },
    {
      id: "zc_17",
      sentence: "我在樹【下】休息。",
      speakText: "我在樹下休息。",
      targetChar: "下",
      correct: "ㄒㄧㄚˋ",
      choices: ["ㄒㄧㄚˋ", "ㄕㄤˋ"],
      hint: "「下」讀作 ㄒㄧㄚˋ（四聲）；「上」才是 ㄕㄤˋ。"
    }
  ];

  // ---- 破音字道館題庫（同一國字不同讀音辨析） ----
  const POLYPHONE_QUESTIONS = [
    {
      id: "pp_1",
      sentence: "這條繩子好【長】喔！",
      speakText: "這條繩子好長喔！",
      targetChar: "長",
      correct: "ㄔㄤˊ",
      choices: ["ㄔㄤˊ", "ㄓㄤˇ"],
      hint: "表示長度時讀作 ㄔㄤˊ（二聲）；表示長大、生長時讀作 ㄓㄤˇ。"
    },
    {
      id: "pp_2",
      sentence: "小樹苗慢慢【長】大了。",
      speakText: "小樹苗慢慢長大了。",
      targetChar: "長",
      correct: "ㄓㄤˇ",
      choices: ["ㄓㄤˇ", "ㄔㄤˊ"],
      hint: "「長大」的「長」讀作 ㄓㄤˇ（三聲）。"
    },
    {
      id: "pp_3",
      sentence: "我最喜歡聽音【樂】了。",
      speakText: "我最喜歡聽音樂了。",
      targetChar: "樂",
      correct: "ㄩㄝˋ",
      choices: ["ㄩㄝˋ", "ㄌㄜˋ"],
      hint: "「音樂」的「樂」讀作 ㄩㄝˋ；「快樂」的「樂」讀作 ㄌㄜˋ。"
    },
    {
      id: "pp_4",
      sentence: "大家快【樂】地唱著歌。",
      speakText: "大家快樂地唱著歌。",
      targetChar: "樂",
      correct: "ㄌㄜˋ",
      choices: ["ㄌㄜˋ", "ㄩㄝˋ"],
      hint: "「快樂」的「樂」讀作 ㄌㄜˋ；「音樂」的「樂」讀作 ㄩㄝˋ。"
    },
    {
      id: "pp_5",
      sentence: "過馬路要走人【行】道。",
      speakText: "過馬路要走人行道。",
      targetChar: "行",
      correct: "ㄒㄧㄥˊ",
      choices: ["ㄒㄧㄥˊ", "ㄏㄤˊ"],
      hint: "「人行道」的「行」讀作 ㄒㄧㄥˊ；「銀行」的「行」讀作 ㄏㄤˊ。"
    },
    {
      id: "pp_6",
      sentence: "媽媽去銀【行】領錢。",
      speakText: "媽媽去銀行領錢。",
      targetChar: "行",
      correct: "ㄏㄤˊ",
      choices: ["ㄏㄤˊ", "ㄒㄧㄥˊ"],
      hint: "「銀行」的「行」讀作 ㄏㄤˊ；「行走」的「行」讀作 ㄒㄧㄥˊ。"
    },
    {
      id: "pp_7",
      sentence: "這個書包好【重】啊！",
      speakText: "這個書包好重啊！",
      targetChar: "重",
      correct: "ㄓㄨㄥˋ",
      choices: ["ㄓㄨㄥˋ", "ㄔㄨㄥˊ"],
      hint: "表示重量時讀作 ㄓㄨㄥˋ；表示再一次（重新）時讀作 ㄔㄨㄥˊ。"
    },
    {
      id: "pp_8",
      sentence: "寫錯了，請【重】新寫一次。",
      speakText: "寫錯了，請重新寫一次。",
      targetChar: "重",
      correct: "ㄔㄨㄥˊ",
      choices: ["ㄔㄨㄥˊ", "ㄓㄨㄥˋ"],
      hint: "「重新」的「重」讀作 ㄔㄨㄥˊ；「重量」的「重」讀作 ㄓㄨㄥˋ。"
    },
    {
      id: "pp_9",
      sentence: "老師【教】我們寫國字。",
      speakText: "老師教我們寫國字。",
      targetChar: "教",
      correct: "ㄐㄧㄠ",
      choices: ["ㄐㄧㄠ", "ㄐㄧㄠˋ"],
      hint: "當動詞「教書、教導」時讀作 ㄐㄧㄠ（一聲）；「教室」讀作 ㄐㄧㄠˋ。"
    },
    {
      id: "pp_10",
      sentence: "我們在【教】室裡上課。",
      speakText: "我們在教室裡上課。",
      targetChar: "教",
      correct: "ㄐㄧㄠˋ",
      choices: ["ㄐㄧㄠˋ", "ㄐㄧㄠ"],
      hint: "「教室」的「教」讀作 ㄐㄧㄠˋ（四聲）。"
    },
    {
      id: "pp_11",
      sentence: "今天的天氣真【好】。",
      speakText: "今天的天氣真好。",
      targetChar: "好",
      correct: "ㄏㄠˇ",
      choices: ["ㄏㄠˇ", "ㄏㄠˋ"],
      hint: "表示美好時讀作 ㄏㄠˇ（三聲）；表示喜歡（好學）時讀作 ㄏㄠˋ。"
    },
    {
      id: "pp_12",
      sentence: "他很【好】學，常常舉手發問。",
      speakText: "他很好學，常常舉手發問。",
      targetChar: "好",
      correct: "ㄏㄠˋ",
      choices: ["ㄏㄠˋ", "ㄏㄠˇ"],
      hint: "「好學」表示喜愛學習，讀作 ㄏㄠˋ（四聲）。"
    },
    {
      id: "pp_13",
      sentence: "這隻小狗真是可愛【的】毛小孩。",
      speakText: "這隻小狗真是可愛的毛小孩。",
      targetChar: "的",
      correct: "˙ㄉㄜ",
      choices: ["˙ㄉㄜ", "ㄉㄧˊ", "ㄉㄧˋ"],
      hint: "「可愛的」讀輕聲 ˙ㄉㄜ；「的確」讀 ㄉㄧˊ；「目的」讀 ㄉㄧˋ。"
    },
    {
      id: "pp_14",
      sentence: "這件事【的】確是我想錯了。",
      speakText: "這件事的確是我想錯了。",
      targetChar: "的",
      correct: "ㄉㄧˊ",
      choices: ["ㄉㄧˊ", "˙ㄉㄜ", "ㄉㄧˋ"],
      hint: "「的確」的「的」讀作 ㄉㄧˊ（二聲）。"
    },
    {
      id: "pp_15",
      sentence: "我們這次比賽的目【的】是學習合作。",
      speakText: "我們這次比賽的目的是學習合作。",
      targetChar: "的",
      correct: "ㄉㄧˋ",
      choices: ["ㄉㄧˋ", "˙ㄉㄜ", "ㄉㄧˊ"],
      hint: "「目的」的「的」讀作 ㄉㄧˋ（四聲）。"
    },
    {
      id: "pp_16",
      sentence: "我們把這顆大西瓜平【分】給大家。",
      speakText: "我們把這顆大西瓜平分給大家。",
      targetChar: "分",
      correct: "ㄈㄣ",
      choices: ["ㄈㄣ", "ㄈㄣˋ"],
      hint: "「平分」的「分」讀作 ㄈㄣ（一聲）；「身分」讀作 ㄈㄣˋ。"
    },
    {
      id: "pp_17",
      sentence: "請出示你的身【分】證件。",
      speakText: "請出示你的身分證件。",
      targetChar: "分",
      correct: "ㄈㄣˋ",
      choices: ["ㄈㄣˋ", "ㄈㄣ"],
      hint: "「身分」的「分」讀作 ㄈㄣˋ（四聲）。"
    },
    {
      id: "pp_18",
      sentence: "小貓對會動的毛線球很好【奇】。",
      speakText: "小貓對會動的毛線球很好奇。",
      targetChar: "好",
      correct: "ㄏㄠˋ",
      choices: ["ㄏㄠˋ", "ㄏㄠˇ"],
      hint: "「好奇」的「好」讀作 ㄏㄠˋ（四聲）；「好朋友」讀作 ㄏㄠˇ。"
    },
    {
      id: "pp_19",
      sentence: "火車終於準時到【了】。",
      speakText: "火車終於準時到了。",
      targetChar: "了",
      correct: "˙ㄌㄜ",
      choices: ["˙ㄌㄜ", "ㄌㄧㄠˇ"],
      hint: "「到了」的「了」讀輕聲 ˙ㄌㄜ；「了不起」讀作 ㄌㄧㄠˇ。"
    },
    {
      id: "pp_20",
      sentence: "你一個人完成這麼難的任務，真【了】不起！",
      speakText: "你一個人完成這麼難的任務，真了不起！",
      targetChar: "了",
      correct: "ㄌㄧㄠˇ",
      choices: ["ㄌㄧㄠˇ", "˙ㄌㄜ"],
      hint: "「了不起」的「了」讀作 ㄌㄧㄠˇ（三聲）。"
    },
    {
      id: "pp_21",
      sentence: "他的【個】子比去年長高了不少。",
      speakText: "他的個子比去年長高了不少。",
      targetChar: "個",
      correct: "ㄍㄜˋ",
      choices: ["ㄍㄜˋ", "˙ㄍㄜ", "ㄍㄜˇ"],
      hint: "「個子」讀作 ㄍㄜˋ；「這個」讀輕聲 ˙ㄍㄜ；「自個兒」讀 ㄍㄜˇ。"
    }
  ];

  // ---- 看注音寫語詞題庫（小一常見詞語 + 標準筆畫數 + 混淆字對照組） ----
  const HANDWRITING_WORDS = [
    {
      id: "hw_1", word: "大人", zhuyin: ["ㄉㄚˋ", "ㄖㄣˊ"], hintIcon: "🧑",
      speakText: "大人，長大了的大人",
      strokes: [3, 2],
      confusables: [["太", "天", "犬", "木", "人"], ["入", "八", "大", "天"]]
    },
    {
      id: "hw_2", word: "大小", zhuyin: ["ㄉㄚˋ", "ㄒㄧㄠˇ"], hintIcon: "⚖️",
      speakText: "大小，大和小",
      strokes: [3, 3],
      confusables: [["太", "天", "犬", "人"], ["少", "水", "心", "山"]]
    },
    {
      id: "hw_3", word: "上下", zhuyin: ["ㄕㄤˋ", "ㄒㄧㄚˋ"], hintIcon: "⬆️",
      speakText: "上下，上面和下面",
      strokes: [3, 3],
      confusables: [["下", "土", "十", "工"], ["上", "不", "卜", "十"]]
    },
    {
      id: "hw_4", word: "山水", zhuyin: ["ㄕㄢ", "ㄕㄨㄟˇ"], hintIcon: "🏞️",
      speakText: "山水，高山和流水",
      strokes: [3, 4],
      confusables: [["出", "小", "土", "王"], ["小", "木", "火", "永"]]
    },
    {
      id: "hw_5", word: "火山", zhuyin: ["ㄏㄨㄛˇ", "ㄕㄢ"], hintIcon: "🌋",
      speakText: "火山，噴火的火山",
      strokes: [4, 3],
      confusables: [["人", "大", "水", "木"], ["出", "小", "土", "王"]]
    },
    {
      id: "hw_6", word: "日月", zhuyin: ["ㄖˋ", "ㄩㄝˋ"], hintIcon: "🌗",
      speakText: "日月，太陽和月亮",
      strokes: [4, 4],
      confusables: [["目", "口", "田", "白"], ["目", "日", "用", "門"]]
    },
    {
      id: "hw_7", word: "白天", zhuyin: ["ㄅㄞˊ", "ㄊㄧㄢ"], hintIcon: "🌞",
      speakText: "白天，太陽出來的白天",
      strokes: [5, 4],
      confusables: [["日", "百", "自", "田"], ["大", "夫", "太", "人"]]
    },
    {
      id: "hw_8", word: "太陽", zhuyin: ["ㄊㄞˋ", "ㄧㄤˊ"], hintIcon: "☀️",
      speakText: "太陽，天上亮亮的太陽",
      strokes: [4, 12],
      confusables: [["大", "犬", "天", "木"], ["陰", "隊", "易", "日"]]
    },
    {
      id: "hw_9", word: "水田", zhuyin: ["ㄕㄨㄟˇ", "ㄊㄧㄢˊ"], hintIcon: "🌾",
      speakText: "水田，種稻子的水田",
      strokes: [4, 5],
      confusables: [["小", "木", "火", "人"], ["日", "口", "由", "甲"]]
    },
    {
      id: "hw_10", word: "木頭", zhuyin: ["ㄇㄨˋ", "˙ㄊㄡ"], hintIcon: "🪵",
      speakText: "木頭，大樹的木頭",
      strokes: [4, 16],
      confusables: [["本", "禾", "大", "十"], ["豆", "頁", "買", "須"]]
    },
    {
      id: "hw_11", word: "小狗", zhuyin: ["ㄒㄧㄠˇ", "ㄍㄡˇ"], hintIcon: "🐶",
      speakText: "小狗，汪汪叫的小狗",
      strokes: [3, 8],
      confusables: [["少", "水", "心", "山"], ["句", "包", "貓", "抱"]]
    },
    {
      id: "hw_12", word: "小羊", zhuyin: ["ㄒㄧㄠˇ", "ㄧㄤˊ"], hintIcon: "🐑",
      speakText: "小羊，咩咩叫的小羊",
      strokes: [3, 6],
      confusables: [["少", "水", "心", "山"], ["半", "王", "牛", "美"]]
    },
    {
      id: "hw_13", word: "牛羊", zhuyin: ["ㄋㄧㄡˊ", "ㄧㄤˊ"], hintIcon: "🐄",
      speakText: "牛羊，草原上的牛和羊",
      strokes: [4, 6],
      confusables: [["午", "生", "手", "十"], ["半", "王", "美", "牛"]]
    },
    {
      id: "hw_14", word: "王子", zhuyin: ["ㄨㄤˊ", "ㄗˇ"], hintIcon: "🤴",
      speakText: "王子，城堡裡的王子",
      strokes: [4, 3],
      confusables: [["玉", "土", "工", "三"], ["了", "字", "手", "小"]]
    },
    {
      id: "hw_15", word: "門口", zhuyin: ["ㄇㄣˊ", "ㄎㄡˇ"], hintIcon: "🚪",
      speakText: "門口，教室的門口",
      strokes: [8, 3],
      confusables: [["問", "間", "月", "日"], ["日", "田", "回", "中"]]
    },
    {
      id: "hw_16", word: "左右", zhuyin: ["ㄗㄨㄛˇ", "ㄧㄡˋ"], hintIcon: "↔️",
      speakText: "左右，左邊和右邊",
      strokes: [5, 5],
      confusables: [["右", "在", "友", "石"], ["左", "石", "古", "友"]]
    },
    {
      id: "hw_17", word: "手心", zhuyin: ["ㄕㄡˇ", "ㄒㄧㄣ"], hintIcon: "✋",
      speakText: "手心，手掌的中心",
      strokes: [4, 4],
      confusables: [["毛", "牛", "午", "千"], ["必", "小", "火", "水"]]
    },
    {
      id: "hw_18", word: "雨天", zhuyin: ["ㄩˇ", "ㄊㄧㄢ"], hintIcon: "🌧️",
      speakText: "雨天，下雨的天氣",
      strokes: [8, 4],
      confusables: [["兩", "雪", "雲", "門"], ["大", "夫", "太", "人"]]
    }
  ];

  // ---- 小一預設四科題庫（之後 GM 可在後台或 Google Sheet 隨時增修） ----
  const DEFAULT_QUESTIONS = [
    // 📖 國文 (chinese)
    {
      id: "q_zh_1", subject: "chinese",
      qZy: "「大[ㄉㄚˋ]」的[˙ㄉㄜ]相[ㄒㄧㄤ]反[ㄈㄢˇ]詞[ㄘˊ]是[ㄕˋ]哪[ㄋㄚˇ]一[ㄧ]個[˙ㄍㄜ]？",
      optionsZy: ["小[ㄒㄧㄠˇ]", "高[ㄍㄠ]", "多[ㄉㄨㄛ]"],
      answer: 0
    },
    {
      id: "q_zh_2", subject: "chinese",
      qZy: "「太陽[ㄧㄤˊ]」的[˙ㄉㄜ]第[ㄉㄧˋ]一[ㄧ]個[˙ㄍㄜ]字[ㄗˋ]怎[ㄗㄣˇ]麼[˙ㄇㄜ]念[ㄋㄧㄢˋ]？",
      optionsZy: ["ㄊㄞˋ", "ㄉㄞˋ", "ㄊㄠˋ"],
      answer: 0
    },
    {
      id: "q_zh_3", subject: "chinese",
      qZy: "一[ㄧ]（　）小[ㄒㄧㄠˇ]狗[ㄍㄡˇ]，括[ㄍㄨㄚ]號[ㄏㄠˋ]裡[ㄌㄧˇ]要[ㄧㄠˋ]填[ㄊㄧㄢˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["隻[ㄓ]", "本[ㄅㄣˇ]", "朵[ㄉㄨㄛˇ]"],
      answer: 0
    },
    {
      id: "q_zh_4", subject: "chinese",
      qZy: "「上[ㄕㄤˋ]」的[˙ㄉㄜ]相[ㄒㄧㄤ]反[ㄈㄢˇ]詞[ㄘˊ]是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["左[ㄗㄨㄛˇ]", "下[ㄒㄧㄚˋ]", "前[ㄑㄧㄢˊ]"],
      answer: 1
    },
    {
      id: "q_zh_5", subject: "chinese",
      qZy: "「蘋[ㄆㄧㄥˊ]果[ㄍㄨㄛˇ]」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["動[ㄉㄨㄥˋ]物[ㄨˋ]", "水[ㄕㄨㄟˇ]果[ㄍㄨㄛˇ]", "玩[ㄨㄢˊ]具[ㄐㄩˋ]"],
      answer: 1
    },
    {
      id: "q_zh_6", subject: "chinese",
      qZy: "一[ㄧ]（　）書[ㄕㄨ]，括[ㄍㄨㄚ]號[ㄏㄠˋ]裡[ㄌㄧˇ]要[ㄧㄠˋ]填[ㄊㄧㄢˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["張[ㄓㄤ]", "條[ㄊㄧㄠˊ]", "本[ㄅㄣˇ]"],
      answer: 2
    },
    {
      id: "q_zh_7", subject: "chinese",
      qZy: "「白[ㄅㄞˊ]天[ㄊㄧㄢ]」的[˙ㄉㄜ]相[ㄒㄧㄤ]反[ㄈㄢˇ]詞[ㄘˊ]是[ㄕˋ]？",
      optionsZy: ["黑[ㄏㄟ]夜[ㄧㄝˋ]", "早[ㄗㄠˇ]上[ㄕㄤˋ]", "中[ㄓㄨㄥ]午[ㄨˇ]"],
      answer: 0
    },
    {
      id: "q_zh_8", subject: "chinese",
      qZy: "哪[ㄋㄚˇ]一[ㄧ]個[˙ㄍㄜ]字[ㄗˋ]跟[ㄍㄣ]「水[ㄕㄨㄟˇ]」有[ㄧㄡˇ]關[ㄍㄨㄢ]？",
      optionsZy: ["火[ㄏㄨㄛˇ]", "河[ㄏㄜˊ]", "山[ㄕㄢ]"],
      answer: 1
    },
    {
      id: "q_zh_9", subject: "chinese",
      qZy: "「開[ㄎㄞ]心[ㄒㄧㄣ]」的[˙ㄉㄜ]意[ㄧˋ]思[˙ㄙ]跟[ㄍㄣ]哪[ㄋㄚˇ]個[˙ㄍㄜ]最[ㄗㄨㄟˋ]像[ㄒㄧㄤˋ]？",
      optionsZy: ["高[ㄍㄠ]興[ㄒㄧㄥˋ]", "生[ㄕㄥ]氣[ㄑㄧˋ]", "難[ㄋㄢˊ]過[ㄍㄨㄛˋ]"],
      answer: 0
    },
    {
      id: "q_zh_10", subject: "chinese",
      qZy: "「書[ㄕㄨ]包」的[˙ㄉㄜ]「包」注[ㄓㄨˋ]音[ㄧㄣ]是[ㄕˋ]？",
      optionsZy: ["ㄆㄠ", "ㄅㄠ", "ㄇㄠ"],
      answer: 1
    },

    // 🔤 英文 (english)
    {
      id: "q_en_1", subject: "english", speakEn: "Apple",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Apple」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["🍎 蘋[ㄆㄧㄥˊ]果[ㄍㄨㄛˇ]", "🍌 香[ㄒㄧㄤ]蕉[ㄐㄧㄠ]", "🍇 葡[ㄆㄨˊ]萄[ㄊㄠˊ]"],
      answer: 0
    },
    {
      id: "q_en_2", subject: "english", speakEn: "Dog",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Dog」是[ㄕˋ]哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]動[ㄉㄨㄥˋ]物[ㄨˋ]？",
      optionsZy: ["🐱 小[ㄒㄧㄠˇ]貓[ㄇㄠ]", "🐶 小[ㄒㄧㄠˇ]狗[ㄍㄡˇ]", "🐰 兔[ㄊㄨˋ]子[˙ㄗ]"],
      answer: 1
    },
    {
      id: "q_en_3", subject: "english", speakEn: "Cat",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Cat」是[ㄕˋ]哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]動[ㄉㄨㄥˋ]物[ㄨˋ]？",
      optionsZy: ["🐱 小[ㄒㄧㄠˇ]貓[ㄇㄠ]", "🐟 小[ㄒㄧㄠˇ]魚[ㄩˊ]", "🐦 小[ㄒㄧㄠˇ]鳥[ㄋㄧㄠˇ]"],
      answer: 0
    },
    {
      id: "q_en_4", subject: "english", speakEn: "Red",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Red」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]顏[ㄧㄢˊ]色[ㄙㄜˋ]？",
      optionsZy: ["🔵 藍[ㄌㄢˊ]色[ㄙㄜˋ]", "🟢 綠[ㄌㄩˋ]色[ㄙㄜˋ]", "🔴 紅[ㄏㄨㄥˊ]色[ㄙㄜˋ]"],
      answer: 2
    },
    {
      id: "q_en_5", subject: "english", speakEn: "Blue",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Blue」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]顏[ㄧㄢˊ]色[ㄙㄜˋ]？",
      optionsZy: ["🟡 黃[ㄏㄨㄤˊ]色[ㄙㄜˋ]", "🔵 藍[ㄌㄢˊ]色[ㄙㄜˋ]", "⚪ 白[ㄅㄞˊ]色[ㄙㄜˋ]"],
      answer: 1
    },
    {
      id: "q_en_6", subject: "english", speakEn: "Three",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Three」是[ㄕˋ]數[ㄕㄨˋ]字[ㄗˋ]幾[ㄐㄧˇ]？",
      optionsZy: ["1", "3", "5"],
      answer: 1
    },
    {
      id: "q_en_7", subject: "english", speakEn: "Sun",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Sun」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["☀️ 太[ㄊㄞˋ]陽[ㄧㄤˊ]", "🌙 月[ㄩㄝˋ]亮[ㄌㄧㄤˋ]", "⭐ 星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]"],
      answer: 0
    },
    {
      id: "q_en_8", subject: "english", speakEn: "Book",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Book」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["✏️ 鉛[ㄑㄧㄢ]筆[ㄅㄧˇ]", "🎒 書[ㄕㄨ]包[ㄅㄠ]", "📖 書[ㄕㄨ]本[ㄅㄣˇ]"],
      answer: 2
    },
    {
      id: "q_en_9", subject: "english", speakEn: "Banana",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Banana」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["🍌 香[ㄒㄧㄤ]蕉[ㄐㄧㄠ]", "🍉 西[ㄒㄧ]瓜[ㄍㄨㄚ]", "🍓 草[ㄘㄠˇ]莓[ㄇㄟˊ]"],
      answer: 0
    },
    {
      id: "q_en_10", subject: "english", speakEn: "Fish",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Fish」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["🐸 青[ㄑㄧㄥ]蛙[ㄨㄚ]", "🐟 魚[ㄩˊ]", "🐢 烏[ㄨ]龜[ㄍㄨㄟ]"],
      answer: 1
    },
    // 英文進度：中等 (difficulty: 2)
    {
      id: "q_en_11", subject: "english", difficulty: 2, speakEn: "Water",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Water」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["💧 水[ㄕㄨㄟˇ]", "🥛 牛[ㄋㄧㄡˊ]奶[ㄋㄞˇ]", "🧃 果[ㄍㄨㄛˇ]汁[ㄓ]"],
      answer: 0
    },
    {
      id: "q_en_12", subject: "english", difficulty: 2, speakEn: "Milk",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Milk」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["🍞 麵[ㄇㄧㄢˋ]包[ㄅㄠ]", "🥛 牛[ㄋㄧㄡˊ]奶[ㄋㄞˇ]", "🥚 雞[ㄐㄧ]蛋[ㄉㄢˋ]"],
      answer: 1
    },
    {
      id: "q_en_13", subject: "english", difficulty: 2, speakEn: "Happy",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Happy」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]心[ㄒㄧㄣ]情[ㄑㄧㄥˊ]？",
      optionsZy: ["😢 難[ㄋㄢˊ]過[ㄍㄨㄛˋ]", "😠 生[ㄕㄥ]氣[ㄑㄧˋ]", "😄 開[ㄎㄞ]心[ㄒㄧㄣ]"],
      answer: 2
    },
    {
      id: "q_en_14", subject: "english", difficulty: 2, speakEn: "Run",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Run」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]動[ㄉㄨㄥˋ]作[ㄗㄨㄛˋ]？",
      optionsZy: ["🏃 跑[ㄆㄠˇ]步[ㄅㄨˋ]", "🛌 睡[ㄕㄨㄟˋ]覺[ㄐㄧㄠˋ]", "🍽️ 吃[ㄔ]飯[ㄈㄢˋ]"],
      answer: 0
    },
    {
      id: "q_en_15", subject: "english", difficulty: 2, speakEn: "Jump",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Jump」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]動[ㄉㄨㄥˋ]作[ㄗㄨㄛˋ]？",
      optionsZy: ["🏊 游[ㄧㄡˊ]泳[ㄩㄥˇ]", "🦘 跳[ㄊㄧㄠˋ]躍[ㄩㄝˋ]", "🚶 散[ㄙㄢˋ]步[ㄅㄨˋ]"],
      answer: 1
    },
    {
      id: "q_en_16", subject: "english", difficulty: 2, speakEn: "Bird",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Bird」是[ㄕˋ]哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]動[ㄉㄨㄥˋ]物[ㄨˋ]？",
      optionsZy: ["🐦 小[ㄒㄧㄠˇ]鳥[ㄋㄧㄠˇ]", "🐘 大[ㄉㄚˋ]象[ㄒㄧㄤˋ]", "🦁 獅[ㄕ]子[˙ㄗ]"],
      answer: 0
    },
    {
      id: "q_en_17", subject: "english", difficulty: 2, speakEn: "Tree",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Tree」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["🌸 花[ㄏㄨㄚ]朵[ㄉㄨㄛˇ]", "🌳 大[ㄉㄚˋ]樹[ㄕㄨˋ]", "☁️ 白[ㄅㄞˊ]雲[ㄩㄣˊ]"],
      answer: 1
    },
    {
      id: "q_en_18", subject: "english", difficulty: 2, speakEn: "Moon",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Moon」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["☀️ 太[ㄊㄞˋ]陽[ㄧㄤˊ]", "⭐ 星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]", "🌙 月[ㄩㄝˋ]亮[ㄌㄧㄤˋ]"],
      answer: 2
    },
    {
      id: "q_en_19", subject: "english", difficulty: 2, speakEn: "Star",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Star」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["⭐ 星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]", "🌈 彩[ㄘㄞˇ]虹[ㄏㄨㄥˊ]", "🌧️ 下[ㄒㄧㄚˋ]雨[ㄩˇ]"],
      answer: 0
    },
    {
      id: "q_en_20", subject: "english", difficulty: 2, speakEn: "Green",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Green」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]顏[ㄧㄢˊ]色[ㄙㄜˋ]？",
      optionsZy: ["🔴 紅[ㄏㄨㄥˊ]色[ㄙㄜˋ]", "🟢 綠[ㄌㄩˋ]色[ㄙㄜˋ]", "🟡 黃[ㄏㄨㄤˊ]色[ㄙㄜˋ]"],
      answer: 1
    },
    // 英文進度：進階 (difficulty: 3)
    {
      id: "q_en_21", subject: "english", difficulty: 3, speakEn: "Good morning",
      qZy: "「Good morning」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]意[ㄧˋ]思[˙ㄙ]？",
      optionsZy: ["🌞 早[ㄗㄠˇ]安[ㄢ]", "🌙 晚[ㄨㄢˇ]安[ㄢ]", "👋 再[ㄗㄞˋ]見[ㄐㄧㄢˋ]"],
      answer: 0
    },
    {
      id: "q_en_22", subject: "english", difficulty: 3, speakEn: "Thank you",
      qZy: "「Thank you」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]意[ㄧˋ]思[˙ㄙ]？",
      optionsZy: ["🙇 對[ㄉㄨㄟˋ]不[ㄅㄨˋ]起[ㄑㄧˇ]", "🙏 謝[ㄒㄧㄝˋ]謝[˙ㄒㄧㄝ]你[ㄋㄧˇ]", "😊 不[ㄅㄨˊ]客[ㄎㄜˋ]氣[ㄑㄧˋ]"],
      answer: 1
    },
    {
      id: "q_en_23", subject: "english", difficulty: 3, speakEn: "Elephant",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Elephant」是[ㄕˋ]哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]動[ㄉㄨㄥˋ]物[ㄨˋ]？",
      optionsZy: ["🦒 長[ㄔㄤˊ]頸[ㄐㄧㄥˇ]鹿[ㄌㄨˋ]", "🐒 猴[ㄏㄡˊ]子[˙ㄗ]", "🐘 大[ㄉㄚˋ]象[ㄒㄧㄤˋ]"],
      answer: 2
    },
    {
      id: "q_en_24", subject: "english", difficulty: 3, speakEn: "Butterfly",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Butterfly」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["🦋 蝴[ㄏㄨˊ]蝶[ㄉㄧㄝˊ]", "🐝 蜜[ㄇㄧˋ]蜂[ㄈㄥ]", "🐞 瓢[ㄆㄧㄠˊ]蟲[ㄔㄨㄥˊ]"],
      answer: 0
    },
    {
      id: "q_en_25", subject: "english", difficulty: 3, speakEn: "Teacher",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Teacher」是[ㄕˋ]誰[ㄕㄟˊ]？",
      optionsZy: ["👩‍🏫 老[ㄌㄠˇ]師[ㄕ]", "👨‍⚕️ 醫[ㄧ]生[ㄕㄥ]", "👮 警[ㄐㄧㄥˇ]察[ㄔㄚˊ]"],
      answer: 0
    },
    {
      id: "q_en_26", subject: "english", difficulty: 3, speakEn: "School",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「School」是[ㄕˋ]哪[ㄋㄚˇ]裡[ㄌㄧˇ]？",
      optionsZy: ["🏥 醫[ㄧ]院[ㄩㄢˋ]", "🏫 學[ㄒㄩㄝˊ]校[ㄒㄧㄠˋ]", "🏞️ 公[ㄍㄨㄥ]園[ㄩㄢˊ]"],
      answer: 1
    },
    {
      id: "q_en_27", subject: "english", difficulty: 3, speakEn: "Rainbow",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Rainbow」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["⚡ 閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]", "❄️ 雪[ㄒㄩㄝˇ]花[ㄏㄨㄚ]", "🌈 彩[ㄘㄞˇ]虹[ㄏㄨㄥˊ]"],
      answer: 2
    },
    {
      id: "q_en_28", subject: "english", difficulty: 3, speakEn: "How are you?",
      qZy: "「How are you?」是[ㄕˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]意[ㄧˋ]思[˙ㄙ]？",
      optionsZy: ["😊 你[ㄋㄧˇ]好[ㄏㄠˇ]嗎[˙ㄇㄚ]？", "❓ 你[ㄋㄧˇ]叫[ㄐㄧㄠˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]名[ㄇㄧㄥˊ]字[˙ㄗ]？", "🎂 生[ㄕㄥ]日[ㄖˋ]快[ㄎㄨㄞˋ]樂[ㄌㄜˋ]！"],
      answer: 0
    },
    {
      id: "q_en_29", subject: "english", difficulty: 3, speakEn: "See you",
      qZy: "「See you」通[ㄊㄨㄥ]常[ㄔㄤˊ]在[ㄗㄞˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]時[ㄕˊ]候[˙ㄏㄡ]說[ㄕㄨㄛ]？",
      optionsZy: ["🍚 吃[ㄔ]飯[ㄈㄢˋ]前[ㄑㄧㄢˊ]", "👋 道[ㄉㄠˋ]別[ㄅㄧㄝˊ]再[ㄗㄞˋ]見[ㄐㄧㄢˋ]時[ㄕˊ]", "😴 剛[ㄍㄤ]睡[ㄕㄨㄟˋ]醒[ㄒㄧㄥˇ]時[ㄕˊ]"],
      answer: 1
    },
    {
      id: "q_en_30", subject: "english", difficulty: 3, speakEn: "Strawberry",
      qZy: "英[ㄧㄥ]文[ㄨㄣˊ]「Strawberry」是[ㄕˋ]哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]水[ㄕㄨㄟˇ]果[ㄍㄨㄛˇ]？",
      optionsZy: ["🍍 鳳[ㄈㄥˋ]梨[ㄌㄧˊ]", "🍉 西[ㄒㄧ]瓜[ㄍㄨㄚ]", "🍓 草[ㄘㄠˇ]莓[ㄇㄟˊ]"],
      answer: 2
    },

    // 🔢 數學 (math)
    {
      id: "q_ma_1", subject: "math",
      qZy: "3 ＋ 4 ＝ ？（算[ㄙㄨㄢˋ]算[ㄙㄨㄢˋ]看[ㄎㄢˋ]！）",
      optionsZy: ["6", "7", "8"],
      answer: 1
    },
    {
      id: "q_ma_2", subject: "math",
      qZy: "5 ＋ 5 ＝ ？",
      optionsZy: ["10", "9", "11"],
      answer: 0
    },
    {
      id: "q_ma_3", subject: "math",
      qZy: "9 － 3 ＝ ？",
      optionsZy: ["5", "7", "6"],
      answer: 2
    },
    {
      id: "q_ma_4", subject: "math",
      qZy: "8 ＋ 4 ＝ ？",
      optionsZy: ["11", "12", "13"],
      answer: 1
    },
    {
      id: "q_ma_5", subject: "math",
      qZy: "10 － 6 ＝ ？",
      optionsZy: ["4", "5", "3"],
      answer: 0
    },
    {
      id: "q_ma_6", subject: "math",
      qZy: "哪[ㄋㄚˇ]一[ㄧ]個[˙ㄍㄜ]數[ㄕㄨˋ]字[ㄗˋ]最[ㄗㄨㄟˋ]大[ㄉㄚˋ]？",
      optionsZy: ["12", "19", "15"],
      answer: 1
    },
    {
      id: "q_ma_7", subject: "math",
      qZy: "6 ＋ 7 ＝ ？",
      optionsZy: ["12", "14", "13"],
      answer: 2
    },
    {
      id: "q_ma_8", subject: "math",
      qZy: "15 － 5 ＝ ？",
      optionsZy: ["10", "9", "11"],
      answer: 0
    },
    {
      id: "q_ma_9", subject: "math",
      qZy: "桌[ㄓㄨㄛ]上[ㄕㄤˋ]有[ㄧㄡˇ] 4 顆[ㄎㄜ]糖[ㄊㄤˊ]，又[ㄧㄡˋ]拿[ㄋㄚˊ]來[ㄌㄞˊ] 5 顆[ㄎㄜ]，共[ㄍㄨㄥˋ]有[ㄧㄡˇ]幾[ㄐㄧˇ]顆[ㄎㄜ]？",
      optionsZy: ["8 顆[ㄎㄜ]", "9 顆[ㄎㄜ]", "10 顆[ㄎㄜ]"],
      answer: 1
    },
    {
      id: "q_ma_10", subject: "math",
      qZy: "12 － 4 ＝ ？",
      optionsZy: ["7", "8", "9"],
      answer: 1
    },
    {
      id: "q_ma_order_1", subject: "math", type: "order_sort", order: "desc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「大[ㄉㄚˋ]到[ㄉㄠˋ]小[ㄒㄧㄠˇ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "3 ＋ 2", value: 5 },
        { text: "4 ＋ 5", value: 9 },
        { text: "6 ＋ 1", value: 7 }
      ]
    },
    {
      id: "q_ma_order_2", subject: "math", type: "order_sort", order: "asc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「小[ㄒㄧㄠˇ]到[ㄉㄠˋ]大[ㄉㄚˋ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "8 － 2", value: 6 },
        { text: "9 － 7", value: 2 },
        { text: "5 ＋ 4", value: 9 }
      ]
    },
    {
      id: "q_ma_order_3", subject: "math", type: "order_sort", order: "desc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「大[ㄉㄚˋ]到[ㄉㄠˋ]小[ㄒㄧㄠˇ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "10 － 3", value: 7 },
        { text: "7 ＋ 5", value: 12 },
        { text: "6 ＋ 4", value: 10 }
      ]
    },
    {
      id: "q_ma_order_4", subject: "math", type: "order_sort", order: "asc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「小[ㄒㄧㄠˇ]到[ㄉㄚˋ]大[ㄉㄚˋ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "4 ＋ 4", value: 8 },
        { text: "11 － 6", value: 5 },
        { text: "9 ＋ 3", value: 12 }
      ]
    },
    {
      id: "q_ma_order_5", subject: "math", type: "order_sort", order: "desc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「大[ㄉㄚˋ]到[ㄉㄠˋ]小[ㄒㄧㄠˇ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "15 － 5", value: 10 },
        { text: "8 ＋ 6", value: 14 },
        { text: "9 － 2", value: 7 }
      ]
    },
    {
      id: "q_ma_order_6", subject: "math", type: "order_sort", order: "asc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「小[ㄒㄧㄠˇ]到[ㄉㄚˋ]大[ㄉㄚˋ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "13 － 4", value: 9 },
        { text: "3 ＋ 3", value: 6 },
        { text: "7 ＋ 8", value: 15 }
      ]
    },
    {
      id: "q_ma_order_7", subject: "math", type: "order_sort", order: "desc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「大[ㄉㄚˋ]到[ㄉㄠˋ]小[ㄒㄧㄠˇ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "6 ＋ 7", value: 13 },
        { text: "10 － 6", value: 4 },
        { text: "5 ＋ 6", value: 11 }
      ]
    },
    {
      id: "q_ma_order_8", subject: "math", type: "order_sort", order: "asc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「小[ㄒㄧㄠˇ]到[ㄉㄠˋ]大[ㄉㄚˋ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "12 － 5", value: 7 },
        { text: "2 ＋ 3", value: 5 },
        { text: "8 ＋ 3", value: 11 }
      ]
    },
    {
      id: "q_ma_order_9", subject: "math", type: "order_sort", order: "desc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「大[ㄉㄚˋ]到[ㄉㄠˋ]小[ㄒㄧㄠˇ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "2 × 4", value: 8 },
        { text: "3 × 5", value: 15 },
        { text: "3 × 3", value: 9 }
      ]
    },
    {
      id: "q_ma_order_10", subject: "math", type: "order_sort", order: "asc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「小[ㄒㄧㄠˇ]到[ㄉㄠˋ]大[ㄉㄚˋ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "4 × 3", value: 12 },
        { text: "2 × 3", value: 6 },
        { text: "5 × 4", value: 20 }
      ]
    },
    {
      id: "q_ma_order_11", subject: "math", type: "order_sort", order: "desc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「大[ㄉㄚˋ]到[ㄉㄠˋ]小[ㄒㄧㄠˇ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "3 × 4", value: 12 },
        { text: "6 ＋ 3", value: 9 },
        { text: "2 × 8", value: 16 }
      ]
    },
    {
      id: "q_ma_order_12", subject: "math", type: "order_sort", order: "asc",
      qZy: "請[ㄑㄧㄥˇ]將[ㄐㄧㄤ]下[ㄒㄧㄚˋ]列[ㄌㄧㄝˋ]算[ㄙㄨㄢˋ]式[ㄕˋ]，由[ㄧㄡˊ]「小[ㄒㄧㄠˇ]到[ㄉㄠˋ]大[ㄉㄚˋ]」（上[ㄕㄤˋ]到[ㄉㄠˋ]下[ㄒㄧㄚˋ]）排[ㄆㄞˊ]列[ㄌㄧㄝˋ]！",
      expressions: [
        { text: "15 － 6", value: 9 },
        { text: "2 × 2", value: 4 },
        { text: "3 × 6", value: 18 }
      ]
    },
    {
      id: "q_ma_11", subject: "math",
      qZy: "2 × 5 ＝ ？",
      optionsZy: ["8", "10", "12"],
      answer: 1
    },
    {
      id: "q_ma_12", subject: "math",
      qZy: "3 × 4 ＝ ？",
      optionsZy: ["12", "7", "14"],
      answer: 0
    },
    {
      id: "q_ma_13", subject: "math",
      qZy: "5 × 3 ＝ ？",
      optionsZy: ["10", "15", "20"],
      answer: 1
    },
    {
      id: "q_ma_14", subject: "math",
      qZy: "4 × 4 ＝ ？",
      optionsZy: ["12", "14", "16"],
      answer: 2
    },

    // 🌿 自然 (science)
    {
      id: "q_sc_1", subject: "science",
      qZy: "植[ㄓˊ]物[ㄨˋ]長[ㄓㄤˇ]大[ㄉㄚˋ]最[ㄗㄨㄟˋ]需[ㄒㄩ]要[ㄧㄠˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["陽[ㄧㄤˊ]光[ㄍㄨㄤ]和[ㄏㄜˊ]水[ㄕㄨㄟˇ]", "汽[ㄑㄧˋ]水[ㄕㄨㄟˇ]和[ㄏㄜˊ]糖[ㄊㄤˊ]果[ㄍㄨㄛˇ]", "玩[ㄨㄢˊ]具[ㄐㄩˋ]車[ㄔㄜ]"],
      answer: 0
    },
    {
      id: "q_sc_2", subject: "science",
      qZy: "魚[ㄩˊ]兒[ㄦ]住[ㄓㄨˋ]在[ㄗㄞˋ]哪[ㄋㄚˇ]裡[ㄌㄧˇ]？",
      optionsZy: ["樹[ㄕㄨˋ]上[ㄕㄤˋ]", "水[ㄕㄨㄟˇ]裡[ㄌㄧˇ]", "沙[ㄕㄚ]漠[ㄇㄛˋ]裡[ㄌㄧˇ]"],
      answer: 1
    },
    {
      id: "q_sc_3", subject: "science",
      qZy: "哪[ㄋㄚˇ]一[ㄧ]個[˙ㄍㄜ]季[ㄐㄧˋ]節[ㄐㄧㄝˊ]天[ㄊㄧㄢ]氣[ㄑㄧˋ]最[ㄗㄨㄟˋ]熱[ㄖㄜˋ]？",
      optionsZy: ["冬[ㄉㄨㄥ]天[ㄊㄧㄢ]", "夏[ㄒㄧㄚˋ]天[ㄊㄧㄢ]", "秋[ㄑㄧㄡ]天[ㄊㄧㄢ]"],
      answer: 1
    },
    {
      id: "q_sc_4", subject: "science",
      qZy: "毛[ㄇㄠˊ]毛[˙ㄇㄠ]蟲[ㄔㄨㄥˊ]長[ㄓㄤˇ]大[ㄉㄚˋ]後[ㄏㄡˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]成[ㄔㄥˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["🦋 蝴[ㄏㄨˊ]蝶[ㄉㄧㄝˊ]", "🐸 青[ㄑㄧㄥ]蛙[ㄨㄚ]", "🐝 蜜[ㄇㄧˋ]蜂[ㄈㄥ]"],
      answer: 0
    },
    {
      id: "q_sc_5", subject: "science",
      qZy: "下[ㄒㄧㄚˋ]雨[ㄩˇ]是[ㄕˋ]從[ㄘㄨㄥˊ]哪[ㄋㄚˇ]裡[ㄌㄧˇ]掉[ㄉㄧㄠˋ]下[ㄒㄧㄚˋ]來[ㄌㄞˊ]的[˙ㄉㄜ]？",
      optionsZy: ["☁️ 雲[ㄩㄣˊ]朵[ㄉㄨㄛˇ]", "🌙 月[ㄩㄝˋ]亮[ㄌㄧㄤˋ]", "🏔️ 高[ㄍㄠ]山[ㄕㄢ]"],
      answer: 0
    },
    {
      id: "q_sc_6", subject: "science",
      qZy: "冰[ㄅㄧㄥ]塊[ㄎㄨㄞˋ]放[ㄈㄤˋ]在[ㄗㄞˋ]太[ㄊㄞˋ]陽[ㄧㄤˊ]下[ㄒㄧㄚˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]成[ㄔㄥˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["石[ㄕˊ]頭[˙ㄊㄡ]", "水[ㄕㄨㄟˇ]", "木[ㄇㄨˋ]頭[˙ㄊㄡ]"],
      answer: 1
    },
    {
      id: "q_sc_7", subject: "science",
      qZy: "哪[ㄋㄚˇ]種[ㄓㄨㄥˇ]動[ㄉㄨㄥˋ]物[ㄨˋ]有[ㄧㄡˇ]翅[ㄔˋ]膀[ㄅㄤˇ]會[ㄏㄨㄟˋ]飛[ㄈㄟ]？",
      optionsZy: ["🐢 烏[ㄨ]龜[ㄍㄨㄟ]", "🐘 大[ㄉㄚˋ]象[ㄒㄧㄤˋ]", "🐦 小[ㄒㄧㄠˇ]鳥[ㄋㄧㄠˇ]"],
      answer: 2
    },
    {
      id: "q_sc_8", subject: "science",
      qZy: "晚[ㄨㄢˇ]上[ㄕㄤˋ]天[ㄊㄧㄢ]空[ㄎㄨㄥ]常[ㄔㄤˊ]看[ㄎㄢˋ]到[ㄉㄠˋ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["月[ㄩㄝˋ]亮[ㄌㄧㄤˋ]和[ㄏㄜˊ]星[ㄒㄧㄥ]星[˙ㄒㄧㄥ]", "彩[ㄘㄞˇ]虹[ㄏㄨㄥˊ]", "太[ㄊㄞˋ]陽[ㄧㄤˊ]"],
      answer: 0
    },
    {
      id: "q_sc_9", subject: "science",
      qZy: "磁[ㄘˊ]鐵[ㄊㄧㄝˇ]可[ㄎㄜˇ]以[ㄧˇ]吸[ㄒㄧ]起[ㄑㄧˇ]哪[ㄋㄚˇ]一[ㄧ]種[ㄓㄨㄥˇ]東[ㄉㄨㄥ]西[˙ㄒㄧ]？",
      optionsZy: ["紙[ㄓˇ]片[ㄆㄧㄢˋ]", "迴[ㄏㄨㄟˊ]紋[ㄨㄣˊ]針[ㄓㄣ]", "橡[ㄒㄧㄤˋ]皮[ㄆㄧˊ]擦[ㄘㄚ]"],
      answer: 1
    },
    {
      id: "q_sc_10", subject: "science",
      qZy: "蝌[ㄎㄜ]蚪[ㄉㄡˇ]長[ㄓㄤˇ]大[ㄉㄚˋ]後[ㄏㄡˋ]會[ㄏㄨㄟˋ]變[ㄅㄧㄢˋ]成[ㄔㄥˊ]什[ㄕㄣˊ]麼[˙ㄇㄜ]？",
      optionsZy: ["🐸 青[ㄑㄧㄥ]蛙[ㄨㄚ]", "🐟 金[ㄐㄧㄣ]魚[ㄩˊ]", "🦆 小[ㄒㄧㄠˇ]鴨[ㄧㄚ]"],
      answer: 0
    }
  ];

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
      if (s) return { world: w, stage: s, isTown: false };
    }
    const ts = TOWN_HUB.stages.find((st) => st.id === stageId);
    if (ts) return { world: TOWN_HUB, stage: ts, isTown: true };
    return null;
  }

  function getTownStageById(stageId) {
    return TOWN_HUB.stages.find((st) => st.id === stageId) || null;
  }

  function getTownClearCount(player, stageId, requiredClears) {
    const req = Math.max(1, Number(requiredClears) || 5);
    const cleared = new Set(Array.isArray(player && player.clearedStages) ? player.clearedStages : []);
    if (cleared.has(stageId)) return req;
    let count = 0;
    for (let i = 1; i <= req; i++) {
      if (cleared.has(`${stageId}#${i}`)) count = i;
    }
    return count;
  }

  function expForNextLevel(level) {
    return 20 + (level - 1) * 15;
  }

  const ALL_SLOTS = ["weapon", "shield", "armor", "helmet", "cape", "gloves", "boots"];

  function normalizePlayer(p) {
    if (!p) return p;
    if (!p.appearance) p.appearance = { hairStyle: "short", hairColor: "brown" };
    if (!p.equipment) p.equipment = {};
    if (!p.equipment.weapon) p.equipment.weapon = "wood_sword";
    if (!p.equipment.shield) p.equipment.shield = "none";
    if (!p.equipment.armor) p.equipment.armor = "cloth_tunic";
    if (!p.equipment.helmet) p.equipment.helmet = "none";
    if (!p.equipment.cape) p.equipment.cape = "none";
    if (!p.equipment.gloves) p.equipment.gloves = "cloth_gloves";
    if (!p.equipment.boots) p.equipment.boots = "leather_boots";

    if (!Array.isArray(p.ownedItems)) p.ownedItems = ["wood_sword", "cloth_tunic", "cloth_gloves", "leather_boots"];
    ["wood_sword", "cloth_tunic", "cloth_gloves", "leather_boots"].forEach((id) => {
      if (!p.ownedItems.includes(id)) p.ownedItems.push(id);
    });
    if (!Array.isArray(p.clearedStages)) p.clearedStages = [];
    if (!Array.isArray(p.learnedSkills)) p.learnedSkills = [];
    if (!Array.isArray(p.disabledSkills)) p.disabledSkills = [];

    if (!p.stats || typeof p.stats !== "object") {
      p.stats = p.isSuperAccount ? { vit: 50, mp: 50, int: 50, str: 50 } : { vit: 1, mp: 1, int: 1, str: 1 };
    } else {
      p.stats.vit = Math.max(1, Number(p.stats.vit) || 1);
      p.stats.mp = Math.max(1, Number(p.stats.mp) || 1);
      p.stats.int = Math.max(1, Number(p.stats.int) || 1);
      p.stats.str = Math.max(1, Number(p.stats.str) || 1);
    }

    if (typeof p.statPoints !== "number" || Number.isNaN(p.statPoints)) {
      if (p.isSuperAccount) {
        p.statPoints = 0;
      } else {
        const invested = (p.stats.vit - 1) + (p.stats.mp - 1) + (p.stats.int - 1) + (p.stats.str - 1);
        p.statPoints = Math.max(0, ((Number(p.level) || 1) - 1) - invested);
      }
    }
    p.gold = Math.max(0, Number(p.gold) || 0);
    return p;
  }

  function calcHeroStats(player) {
    const p = normalizePlayer(player);
    if (p && p.isSuperAccount) {
      return { maxHp: 999, maxMp: 999, atk: 999, def: 999, vit: 50, mpStat: 50, baseInt: 50, baseStr: 50, int: 99, str: 99 };
    }
    const lv = Math.max(1, Number(p.level) || 1);
    const baseVit = p.stats.vit;
    const baseMp = p.stats.mp;
    const baseInt = p.stats.int;
    const baseStr = p.stats.str;

    let gearHp = 0, gearMp = 0, gearAtk = 0, gearDef = 0, gearStr = 0, gearInt = 0;
    ALL_SLOTS.forEach((slot) => {
      const item = getItemById(p.equipment[slot], slot);
      if (item) {
        gearHp += item.hp || 0;
        gearMp += item.mp || 0;
        gearAtk += item.atk || 0;
        gearDef += item.def || 0;
        gearStr += item.str || 0;
        gearInt += item.int || 0;
      }
    });

    const totalStr = baseStr + gearStr;
    const totalInt = baseInt + gearInt;
    // 血量(vit)、魔力(mp)、力量(str)、智慧(int) 每配 1 點皆提升 1
    const maxHp = 29 + baseVit + (lv - 1) * 4 + gearHp;
    const maxMp = 10 + baseMp + gearMp;
    const atk = 5 + totalStr + (lv - 1) + gearAtk;
    const def = 2 + gearDef;

    return { maxHp, maxMp, atk, def, vit: baseVit, mpStat: baseMp, baseInt, baseStr, int: totalInt, str: totalStr };
  }

  const DEFAULT_CARDS_SNAPSHOT = CARDS.map((c) => ({ ...c }));

  function getSkills() {
    return CARDS.filter((c) => c.isSkill);
  }

  function getSkillByStageId(stageId) {
    return CARDS.find((c) => c.isSkill && c.unlockStageId === stageId) || null;
  }

  function canLearnSkill(player, skill) {
    const p = normalizePlayer(player);
    if (!skill) return false;
    if (p.isSuperAccount) return true;
    const stats = calcHeroStats(p);
    return stats.int >= (Number(skill.reqInt) || 1);
  }

  function getLearnedSkillIds(player) {
    const p = normalizePlayer(player);
    const learned = new Set(Array.isArray(p && p.learnedSkills) ? p.learnedSkills : []);
    if (p.isSuperAccount) {
      getSkills().forEach((sk) => learned.add(sk.id));
    } else {
      // 保留新竹市書法學堂破關習得相容性
      const cleared = new Set(Array.isArray(p && p.clearedStages) ? p.clearedStages : []);
      getSkills().forEach((sk) => {
        if (sk.unlockStageId === "town_writing_1" && cleared.has(sk.unlockStageId)) {
          learned.add(sk.id);
        }
      });
    }
    return getSkills().filter((sk) => learned.has(sk.id)).map((sk) => sk.id);
  }

  function getActiveSkillIds(player) {
    const disabled = new Set(Array.isArray(player && player.disabledSkills) ? player.disabledSkills : []);
    return getLearnedSkillIds(player).filter((id) => !disabled.has(id) && canLearnSkill(player, getCardById(id)));
  }

  // 裝備掉落機率：關卡可用 dropRate / extraDropRate (0~1) 覆寫，否則使用預設值
  function getDropRate(stage, isExtra) {
    const override = Number(isExtra ? stage.extraDropRate : stage.dropRate);
    if (override > 0) return Math.min(1, override);
    if (isExtra) return stage.isBoss ? 0.25 : 0.15;
    return stage.isBoss ? 0.5 : 0.35;
  }

  function getHeroDeck(player) {
    // 手牌池：基礎攻擊 + 已啟用的技能（防禦為被動減傷、不出現防禦/護盾/回血卡）
    const skills = getActiveSkillIds(player).filter((id) => {
      const c = getCardById(id);
      return c && c.type === "attack";
    });
    return ["hero_slash", ...skills];
  }

  function createDefaultPlayer(seatId, pin) {
    const defaultPin = pin || (window.GAME_CONFIG && window.GAME_CONFIG.DEFAULT_PLAYER_PIN) || "1234";
    return {
      seatId: Number(seatId),
      name: `${seatId} 號勇者`,
      pin: String(defaultPin),
      level: 1,
      exp: 0,
      statPoints: 0,
      stats: { vit: 1, mp: 1, int: 1, str: 1 },
      appearance: {
        hairStyle: ["short", "long", "twintails"][seatId % 3],
        hairColor: ["brown", "black", "gold", "blue"][seatId % 4]
      },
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
      wins: 0,
      gold: 0,
      updatedAt: ""
    };
  }

  function createSuperAccount() {
    const allOwned = EQUIPMENT.filter((e) => e.id !== "none").map((e) => e.id);
    const allSkills = getSkills().map((sk) => sk.id);
    return {
      seatId: 0,
      isSuperAccount: true,
      name: "Super Account",
      pin: "0000",
      level: 50,
      exp: 0,
      statPoints: 0,
      stats: { vit: 50, mp: 50, int: 50, str: 50 },
      appearance: {
        hairStyle: "short",
        hairColor: "gold"
      },
      equipment: {
        weapon: "star_blade",
        shield: "rainbow_shield",
        armor: "dragon_armor",
        helmet: "gold_crown",
        cape: "gold_wings",
        gloves: "dragon_gauntlets",
        boots: "dragon_boots"
      },
      ownedItems: allOwned,
      learnedSkills: allSkills,
      disabledSkills: [],
      clearedStages: [],
      wins: 99,
      gold: 99999,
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
  const DEFAULT_EQ_MAP = new Map(EQUIPMENT.map((e) => [`${e.slot}:${e.id}`, e]));

  function checkEquipRequirements(player, item) {
    const p = normalizePlayer(player);
    if (!item || item.id === "none" || item.starter || p.isSuperAccount) {
      return { ok: true, missing: [] };
    }
    const missing = [];
    const reqLv = Math.max(1, Number(item.reqLevel) || 1);
    const heroLv = Math.max(1, Number(p.level) || 1);
    if (reqLv > 1 && heroLv < reqLv) {
      missing.push({ key: "level", icon: "⭐", label: "等級", need: reqLv, cur: heroLv });
    }
    if ((item.reqVit || 0) > p.stats.vit) {
      missing.push({ key: "vit", icon: "❤️", label: "血量", need: item.reqVit, cur: p.stats.vit });
    }
    if ((item.reqMp || 0) > p.stats.mp) {
      missing.push({ key: "mp", icon: "💧", label: "魔力", need: item.reqMp, cur: p.stats.mp });
    }
    if ((item.reqInt || 0) > p.stats.int) {
      missing.push({ key: "int", icon: "🧠", label: "智慧", need: item.reqInt, cur: p.stats.int });
    }
    if ((item.reqStr || 0) > p.stats.str) {
      missing.push({ key: "str", icon: "💪", label: "力量", need: item.reqStr, cur: p.stats.str });
    }
    return { ok: missing.length === 0, missing };
  }

  function canEquipItem(player, item) {
    return checkEquipRequirements(player, item).ok;
  }

  /**
   * 將 Google Sheets 回傳的 Worlds / Monsters / Equipment / Cards / Skills 覆寫進遊戲資料
   */
  function applyRemoteCatalog(catalog) {
    if (!catalog || typeof catalog !== "object") return;

    if (Array.isArray(catalog.equipment) && catalog.equipment.length) {
      const nextEq = [];
      const seenNoneSlots = new Set();
      catalog.equipment.forEach((it) => {
        if (!it || !it.id || !it.slot) return;
        const id = String(it.id);
        const slot = String(it.slot);
        if (id === "none") seenNoneSlots.add(slot);
        const def = DEFAULT_EQ_MAP.get(`${slot}:${id}`) || {};
        nextEq.push({
          id,
          slot,
          reqLevel: Math.max(1, Number(it.reqLevel) || def.reqLevel || 1),
          nameZy: String(it.nameZy || def.nameZy || id),
          atk: Number(it.atk) || 0,
          def: Number(it.def) || 0,
          hp: Number(it.hp) || 0,
          mp: it.mp !== undefined ? (Number(it.mp) || 0) : (def.mp || 0),
          str: it.str !== undefined ? (Number(it.str) || 0) : (def.str || 0),
          int: it.int !== undefined ? (Number(it.int) || 0) : (def.int || 0),
          reqVit: it.reqVit !== undefined ? (Number(it.reqVit) || 0) : (def.reqVit || 0),
          reqMp: it.reqMp !== undefined ? (Number(it.reqMp) || 0) : (def.reqMp || 0),
          reqInt: it.reqInt !== undefined ? (Number(it.reqInt) || 0) : (def.reqInt || 0),
          reqStr: it.reqStr !== undefined ? (Number(it.reqStr) || 0) : (def.reqStr || 0),
          bonusCard: it.bonusCard ? String(it.bonusCard) : def.bonusCard,
          starter: !!it.starter,
          descZy: String(it.descZy || def.descZy || ""),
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
      const defaultMap = new Map(DEFAULT_CARDS_SNAPSHOT.map((c) => [c.id, c]));
      const seenCardIds = new Set();
      const nextCards = catalog.cards
        .filter((c) => c && c.id)
        .map((c) => {
          const id = String(c.id);
          seenCardIds.add(id);
          const defCard = defaultMap.get(id) || {};
          return {
            id,
            nameZy: String(c.nameZy || defCard.nameZy || id),
            type: String(c.type || defCard.type || "attack"),
            art: String(c.art || defCard.art || "slash"),
            artUrl: c.artUrl ? String(c.artUrl) : "",
            sfx: String(c.sfx || defCard.sfx || "slash"),
            color: String(c.color || defCard.color || "red"),
            starter: c.starter !== undefined ? !!c.starter : !!defCard.starter,
            isSkill: c.isSkill !== undefined ? !!c.isSkill : !!defCard.isSkill,
            unlockStageId: c.unlockStageId ? String(c.unlockStageId) : defCard.unlockStageId,
            reqInt: c.reqInt !== undefined ? (Number(c.reqInt) || 0) : (defCard.reqInt || 0),
            mpCost: c.mpCost !== undefined ? (Number(c.mpCost) || 0) : (defCard.mpCost || 0),
            basePower: Number(c.basePower) || 0,
            atkScale: Number(c.atkScale) || 1,
            intScale: c.intScale !== undefined ? (Number(c.intScale) || 0) : (defCard.intScale || 0),
            baseShield: Number(c.baseShield) || 0,
            defScale: Number(c.defScale) || 1,
            chipDamage: Number(c.chipDamage) || 0,
            baseHeal: Number(c.baseHeal) || 0,
            hpScale: Number(c.hpScale) || 0.2,
            descZy: String(c.descZy || defCard.descZy || "")
          };
        });
      DEFAULT_CARDS_SNAPSHOT.forEach((defCard) => {
        if (!seenCardIds.has(defCard.id)) nextCards.push({ ...defCard });
      });
      if (nextCards.length) {
        CARDS.length = 0;
        nextCards.forEach((x) => CARDS.push(x));
      }
    }

    // 若試算表有獨立 Skills 分頁，同步覆寫對應技能設定（含 reqInt / mpCost / 破壞力）
    if (Array.isArray(catalog.skills) && catalog.skills.length) {
      catalog.skills.filter((s) => s && s.id).forEach((s) => {
        const idx = CARDS.findIndex((c) => c.id === String(s.id));
        const merged = {
          id: String(s.id),
          nameZy: String(s.nameZy || s.id),
          type: String(s.type || "attack"),
          art: String(s.art || "star"),
          artUrl: s.iconUrl ? String(s.iconUrl) : "",
          sfx: String(s.sfx || "fire"),
          color: String(s.color || "gold"),
          isSkill: true,
          unlockStageId: s.unlockStageId ? String(s.unlockStageId) : (idx >= 0 ? CARDS[idx].unlockStageId : undefined),
          reqInt: Number(s.reqInt) || 1,
          mpCost: Number(s.mpCost) || 4,
          basePower: Number(s.basePower) || 0,
          atkScale: Number(s.atkScale) || 1.2,
          intScale: Number(s.intScale) || 4,
          baseShield: Number(s.baseShield) || 0,
          defScale: Number(s.defScale) || 1.4,
          chipDamage: Number(s.chipDamage) || 0,
          baseHeal: Number(s.baseHeal) || 0,
          hpScale: Number(s.hpScale) || 0.3,
          descZy: String(s.descZy || "")
        };
        if (idx >= 0) CARDS[idx] = { ...CARDS[idx], ...merged };
        else CARDS.push(merged);
      });
    }

    if (Array.isArray(catalog.worlds) && catalog.worlds.length && Array.isArray(catalog.monsters) && catalog.monsters.length) {
      const PLAIN_WORLD_IDS = new Set(["chinese", "english", "math", "science"]);
      const worldMap = new Map();
      const nextWorlds = catalog.worlds
        .filter((w) => w && w.id)
        .map((w) => {
          const id = String(w.id);
          const rawName = String(w.nameZy || w.id);
          const obj = {
            id,
            subject: String(w.subject || "chinese"),
            icon: String(w.icon || "🗺️"),
            theme: String(w.theme || "forest"),
            nameZy: PLAIN_WORLD_IDS.has(id) ? rawName.replace(/\[[^\]]+\]/g, "") : rawName,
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
            dropRate: Number(m.dropRate) || undefined,
            extraDropRate: Number(m.extraDropRate) || undefined,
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

  function getStageGoldReward(stage) {
    if (!stage) return 10;
    if (typeof stage.gold === "number") return Math.max(0, stage.gold);
    const exp = Number(stage.exp) || 0;
    return Math.max(10, Math.round(exp * 0.5));
  }

  function getItemPrice(item) {
    if (!item || item.id === "none") return 0;
    if (typeof item.price === "number") return Math.max(0, item.price);
    const lv = Math.max(1, Number(item.reqLevel) || 1);
    return lv * 35;
  }

  function getSkillPrice(skill) {
    if (!skill) return 0;
    if (typeof skill.price === "number") return Math.max(0, skill.price);
    const lv = Math.max(1, Number(skill.reqLevel) || 1);
    return lv * 40;
  }

  window.GameData = {
    ALL_SLOTS,
    EQUIPMENT,
    CARDS,
    WORLDS,
    TOWN_HUB,
    FILL_BLANK_QUESTIONS,
    TYPO_QUESTIONS,
    ZHUYIN_CHOICE_QUESTIONS,
    POLYPHONE_QUESTIONS,
    HANDWRITING_WORDS,
    DEFAULT_QUESTIONS,
    SUBJECT_LABELS,
    getItemById,
    checkEquipRequirements,
    canEquipItem,
    getCardById,
    getSkills,
    getSkillByStageId,
    canLearnSkill,
    getLearnedSkillIds,
    getActiveSkillIds,
    getWorldById,
    getStageById,
    getTownStageById,
    getTownClearCount,
    expForNextLevel,
    normalizePlayer,
    calcHeroStats,
    getHeroDeck,
    getDropRate,
    getStageGoldReward,
    getItemPrice,
    getSkillPrice,
    createDefaultPlayer,
    createSuperAccount,
    applyRemoteCatalog
  };
})();
