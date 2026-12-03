// ============================================================
// 世界與關卡：english
// stages 陣列裡每一個 { ... } 是一隻關卡怪物；monster 對應 content/art/monsters/。
// ============================================================
GameContent.add("worlds",
  {
    id: "english",
    subject: "english",
    icon: "🔤",
    theme: "meadow",
    nameZy: "英[ㄧㄥ]文[ㄨㄣˊ]草[ㄘㄠˇ]原[ㄩㄢˊ]",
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
        hp: 34, atk: 7, exp: 30,
        dropItem: "straw_hat",
        introZy: "機[ㄐㄧ]靈[ㄌㄧㄥˊ]的[˙ㄉㄜ]小[ㄒㄧㄠˇ]狐[ㄏㄨˊ]狸[ㄌㄧˊ]要[ㄧㄠˋ]考[ㄎㄠˇ]你[ㄋㄧˇ]英[ㄧㄥ]文[ㄨㄣˊ]喔[˙ㄛ]！"
      },
      {
        id: "en_3",
        isBoss: true,
        nameZy: "ABC 貓[ㄇㄠ]頭[ㄊㄡˊ]鷹[ㄧㄥ]王[ㄨㄤˊ]",
        monsterId: "owl_en",
        hp: 50, atk: 9, exp: 48,
        dropItem: "red_cape",
        introZy: "草[ㄘㄠˇ]原[ㄩㄢˊ]頭[ㄊㄡˊ]目[ㄇㄨˋ]展[ㄓㄢˇ]開[ㄎㄞ]翅[ㄔˋ]膀[ㄅㄤˇ]！準[ㄓㄨㄣˇ]備[ㄅㄟˋ]迎[ㄧㄥˊ]戰[ㄓㄢˋ]！"
      }
    ]
  }
);
