// ============================================================
// 音效 (SFX)
// a._playTone(頻率Hz, 開始時間, 長度秒, 波形, 音量, 結束頻率?)；a._playNoise(開始, 長度, 音量)
// 遊戲會呼叫的名稱：click, pin, pinOk, pinErr, card, correct, wrong, slash, fire, thunder, shield, heal, hit, equip, levelup, victory, defeat
// ============================================================
GameAudio.addSfx({
  click(a, t) {
    a._playTone(660, t, 0.055, "square", 0.055);
  },
  pin(a, t) {
    a._playTone(520, t, 0.06, "triangle", 0.07, 680);
  },
  pinOk(a, t) {
    a._playTone(523, t, 0.08, "square", 0.06);
    a._playTone(659, t + 0.08, 0.08, "square", 0.06);
    a._playTone(784, t + 0.16, 0.16, "square", 0.07);
  },
  pinErr(a, t) {
    a._playTone(220, t, 0.12, "sawtooth", 0.06, 150);
    a._playTone(170, t + 0.13, 0.16, "sawtooth", 0.06, 120);
  },
  card(a, t) {
    a._playTone(440, t, 0.06, "triangle", 0.06, 880);
  },
  correct(a, t) {
    a._playTone(587, t, 0.08, "square", 0.07);
    a._playTone(880, t + 0.08, 0.18, "square", 0.07);
  },
  wrong(a, t) {
    a._playTone(300, t, 0.12, "sawtooth", 0.055, 220);
    a._playTone(220, t + 0.12, 0.18, "sawtooth", 0.055, 160);
  },
  slash(a, t) {
    a._playNoise(t, 0.11, 0.08);
    a._playTone(740, t, 0.11, "sawtooth", 0.06, 180);
  },
  fire(a, t) {
    a._playNoise(t, 0.24, 0.09);
    a._playTone(320, t, 0.22, "sawtooth", 0.06, 780);
  },
  thunder(a, t) {
    a._playNoise(t, 0.18, 0.09);
    a._playTone(1200, t, 0.07, "square", 0.07, 400);
    a._playTone(900, t + 0.07, 0.12, "square", 0.07, 200);
  },
  shield(a, t) {
    a._playTone(400, t, 0.09, "triangle", 0.08, 600);
    a._playTone(600, t + 0.09, 0.15, "triangle", 0.08, 800);
  },
  heal(a, t) {
    [523, 659, 784, 1046].forEach((f, idx) => {
      a._playTone(f, t + idx * 0.065, 0.12, "triangle", 0.07);
    });
  },
  hit(a, t) {
    a._playNoise(t, 0.12, 0.09);
    a._playTone(180, t, 0.14, "sawtooth", 0.07, 75);
  },
  equip(a, t) {
    a._playTone(523, t, 0.07, "square", 0.06);
    a._playTone(784, t + 0.07, 0.13, "square", 0.07);
  },
  levelup(a, t) {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => {
      a._playTone(f, t + i * 0.09, i === 5 ? 0.35 : 0.08, "square", 0.07);
    });
  },
  victory(a, t) {
    [523, 523, 523, 659, 784, 659, 784, 1046].forEach((f, i) => {
      const times = [0, 0.11, 0.22, 0.34, 0.48, 0.64, 0.76, 0.9];
      const durs = [0.09, 0.09, 0.09, 0.12, 0.14, 0.1, 0.12, 0.42];
      a._playTone(f, t + times[i], durs[i], "square", 0.075);
    });
  },
  defeat(a, t) {
    [392, 349, 330, 261].forEach((f, i) => {
      a._playTone(f, t + i * 0.2, 0.19, "triangle", 0.07);
    });
  }
});
