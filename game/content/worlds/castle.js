// ============================================================
// 世界與關卡：castle
// stages 陣列裡每一個 { ... } 是一隻關卡怪物；monster 對應 content/art/monsters/。
// ============================================================
GameContent.add("worlds",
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
        hp: 75, atk: 12, exp: 75,
        dropItem: "holy_shield",
        extraDrops: ["star_robe", "star_cape"],
        introZy: "魔[ㄇㄛˊ]王[ㄨㄤˊ]城[ㄔㄥˊ]的[˙ㄉㄜ]守[ㄕㄡˇ]門[ㄇㄣˊ]騎[ㄑㄧˊ]士[ㄕˋ]擋[ㄉㄤˇ]住[ㄓㄨˋ]去[ㄑㄩˋ]路[ㄌㄨˋ]！"
      },
      {
        id: "boss_final",
        isBoss: true,
        isFinalBoss: true,
        nameZy: "暗[ㄢˋ]黑[ㄏㄟ]題[ㄊㄧˊ]庫[ㄎㄨˋ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]",
        monsterId: "demon_king",
        hp: 100, atk: 14, exp: 120,
        dropItem: "gold_crown",
        extraDrops: ["star_blade", "dragon_armor", "rainbow_shield", "gold_wings"],
        introZy: "最[ㄗㄨㄟˋ]終[ㄓㄨㄥ]大[ㄉㄚˋ]魔[ㄇㄛˊ]王[ㄨㄤˊ]現[ㄒㄧㄢˋ]身[ㄕㄣ]！小[ㄒㄧㄠˇ]勇[ㄩㄥˇ]者[ㄓㄜˇ]，用[ㄩㄥˋ]智[ㄓˋ]慧[ㄏㄨㄟˋ]打[ㄉㄚˇ]敗[ㄅㄞˋ]牠[ㄊㄚ]吧[˙ㄅㄚ]！"
      }
    ]
  }
);
