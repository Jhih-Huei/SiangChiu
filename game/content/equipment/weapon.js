// ============================================================
// 裝備：武器 (weapon)
// 新增裝備：複製一個 { ... } 區塊，改 id / nameZy / 數值即可。id 要和 assets/equipment 的圖檔同名。
// ============================================================
GameContent.add("equipment",
  // ---- 武器 (weapon) ----
  {
    id: "wood_sword", slot: "weapon",
    nameZy: "木[ㄇㄨˋ]頭[ㄊㄡˊ]小[ㄒㄧㄠˇ]劍[ㄐㄧㄢˋ]",
    atk: 2, def: 0, hp: 0, starter: true,
    descZy: "新[ㄒㄧㄣ]手[ㄕㄡˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]的[˙ㄉㄜ]第[ㄉㄧˋ]一[ㄧ]把[ㄅㄚˇ]劍[ㄐㄧㄢˋ]"
  },
  {
    id: "iron_sword", slot: "weapon",
    nameZy: "亮[ㄌㄧㄤˋ]晶[ㄐㄧㄥ]晶[ㄐㄧㄥ]鐵[ㄊㄧㄝˇ]劍[ㄐㄧㄢˋ]",
    atk: 5, def: 0, hp: 0,
    descZy: "攻[ㄍㄨㄥ]擊[ㄐㄧˊ]力[ㄌㄧˋ]變[ㄅㄧㄢˋ]強[ㄑㄧㄤˊ]囉[˙ㄌㄛ]！"
  },
  {
    id: "flame_sword", slot: "weapon",
    nameZy: "烈[ㄌㄧㄝˋ]焰[ㄧㄢˋ]大[ㄉㄚˋ]劍[ㄐㄧㄢˋ]",
    atk: 8, def: 0, hp: 5, bonusCard: "fireball",
    descZy: "帶[ㄉㄞˋ]著[˙ㄓㄜ]火[ㄏㄨㄛˇ]焰[ㄧㄢˋ]力[ㄌㄧˋ]量[ㄌㄧㄤˋ]的[˙ㄉㄜ]神[ㄕㄣˊ]劍[ㄐㄧㄢˋ]"
  },
  {
    id: "thunder_wand", slot: "weapon",
    nameZy: "閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]魔[ㄇㄛˊ]法[ㄈㄚˇ]杖[ㄓㄤˋ]",
    atk: 10, def: 1, hp: 5, bonusCard: "thunder",
    descZy: "召[ㄓㄠˋ]喚[ㄏㄨㄢˋ]閃[ㄕㄢˇ]電[ㄉㄧㄢˋ]攻[ㄍㄨㄥ]擊[ㄐㄧˊ]怪[ㄍㄨㄞˋ]物[ㄨˋ]！"
  },
  {
    id: "star_blade", slot: "weapon",
    nameZy: "星[ㄒㄧㄥ]辰[ㄔㄣˊ]聖[ㄕㄥˋ]劍[ㄐㄧㄢˋ]",
    atk: 14, def: 2, hp: 10, bonusCard: "star_burst",
    descZy: "打[ㄉㄚˇ]敗[ㄅㄞˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]的[˙ㄉㄜ]傳[ㄔㄨㄢˊ]說[ㄕㄨㄛ]聖[ㄕㄥˋ]劍[ㄐㄧㄢˋ]！"
  }
);
