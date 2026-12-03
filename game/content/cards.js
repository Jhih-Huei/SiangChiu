// ============================================================
// 戰鬥卡牌 (Cards)
// 新增卡牌：複製一個 { ... } 區塊修改。art 對應 content/art/card-art.js 或圖片網址。
// ============================================================
GameContent.add("cards",
  {
    id: "hero_slash",
    nameZy: "勇[ㄩㄥˇ]者[ㄓㄜˇ]斬[ㄓㄢˇ]",
    type: "attack",
    art: "slash",
    sfx: "slash",
    color: "red",
    basePower: 7,
    atkScale: 1.0,
    descZy: "用[ㄩㄥˋ]力[ㄌㄧˋ]揮[ㄏㄨㄟ]劍[ㄐㄧㄢˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"
  },
  {
    id: "fireball",
    nameZy: "火[ㄏㄨㄛˇ]球[ㄑㄧㄡˊ]術[ㄕㄨˋ]",
    type: "attack",
    art: "fire",
    sfx: "fire",
    color: "orange",
    basePower: 10,
    atkScale: 1.15,
    descZy: "發[ㄈㄚ]射[ㄕㄜˋ]燙[ㄊㄤˋ]燙[ㄊㄤˋ]的[˙ㄉㄜ]大[ㄉㄚˋ]火[ㄏㄨㄛˇ]球[ㄑㄧㄡˊ]！"
  },
  {
    id: "thunder",
    nameZy: "閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]擊[ㄐㄧˊ]",
    type: "attack",
    art: "thunder",
    sfx: "thunder",
    color: "gold",
    basePower: 12,
    atkScale: 1.25,
    descZy: "呼[ㄏㄨ]喚[ㄏㄨㄢˋ]閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]轟[ㄏㄨㄥ]隆[ㄌㄨㄥˊ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]！"
  },
  {
    id: "guard_shield",
    nameZy: "守[ㄕㄡˇ]護[ㄏㄨˋ]盾[ㄉㄨㄣˋ]",
    type: "shield",
    art: "shield",
    sfx: "shield",
    color: "blue",
    baseShield: 8,
    defScale: 1.2,
    chipDamage: 3,
    descZy: "舉[ㄐㄩˇ]起[ㄑㄧˇ]盾[ㄉㄨㄣˋ]牌[ㄆㄞˊ]擋[ㄉㄤˇ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]，順[ㄕㄨㄣˋ]便[ㄅㄧㄢˋ]撞[ㄓㄨㄤˋ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"
  },
  {
    id: "heal_potion",
    nameZy: "回[ㄏㄨㄟˊ]血[ㄒㄩㄝˇ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]",
    type: "heal",
    art: "heal",
    sfx: "heal",
    color: "green",
    baseHeal: 12,
    hpScale: 0.25,
    descZy: "喝[ㄏㄜ]下[ㄒㄧㄚˋ]藥[ㄧㄠˋ]水[ㄕㄨㄟˇ]，補[ㄅㄨˇ]滿[ㄇㄢˇ]體[ㄊㄧˇ]力[ㄌㄧˋ]！"
  },
  {
    id: "star_burst",
    nameZy: "星[ㄒㄧㄥ]辰[ㄔㄣˊ]大[ㄉㄚˋ]絕[ㄐㄩㄝˊ]招[ㄓㄠ]",
    type: "attack",
    art: "star",
    sfx: "thunder",
    color: "gold",
    basePower: 16,
    atkScale: 1.4,
    descZy: "超[ㄔㄠ]級[ㄐㄧˊ]強[ㄑㄧㄤˊ]力[ㄌㄧˋ]的[˙ㄉㄜ]星[ㄒㄧㄥ]星[ㄒㄧㄥ]衝[ㄔㄨㄥ]擊[ㄐㄧˊ]！"
  }
);
