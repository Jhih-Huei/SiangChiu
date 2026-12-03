// ============================================================
// 世界與關卡：chinese
// stages 陣列裡每一個 { ... } 是一隻關卡怪物；monster 對應 content/art/monsters/。
// ============================================================
GameContent.add("worlds",
  {
    id: "chinese",
    subject: "chinese",
    icon: "📖",
    theme: "forest",
    nameZy: "國[ㄍㄨㄛˊ]文[ㄨㄣˊ]森[ㄙㄣ]林[ㄌㄧㄣˊ]",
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
        hp: 30, atk: 6, exp: 26,
        dropItem: "red_bandana",
        introZy: "愛[ㄞˋ]搗[ㄉㄠˇ]蛋[ㄉㄢˋ]的[˙ㄉㄜ]蝙[ㄅㄧㄢ]蝠[ㄈㄨˊ]飛[ㄈㄟ]過[ㄍㄨㄛˋ]來[ㄌㄞˊ]啦[˙ㄌㄚ]！"
      },
      {
        id: "zh_3",
        isBoss: true,
        nameZy: "文[ㄨㄣˊ]字[ㄗˋ]石[ㄕˊ]巨[ㄐㄩˋ]人[ㄖㄣˊ]",
        monsterId: "golem_zh",
        hp: 46, atk: 8, exp: 42,
        dropItem: "iron_sword",
        introZy: "森[ㄙㄣ]林[ㄌㄧㄣˊ]頭[ㄊㄡˊ]目[ㄇㄨˋ]出[ㄔㄨ]現[ㄒㄧㄢˋ]了[˙ㄌㄜ]！答[ㄉㄚˊ]對[ㄉㄨㄟˋ]國[ㄍㄨㄛˊ]文[ㄨㄣˊ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]！"
      }
    ]
  }
);
