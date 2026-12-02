// ============================================================
// 8-Bit 日式 RPG 像素音效與音樂合成器 (Web Audio API Chiptune)
// 免外部音檔，支援村莊地圖 BGM、戰鬥 BGM、魔王戰 BGM、各式音效與語音朗讀
// ============================================================
(function () {
  const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50
  };

  // 三首輕快/熱血的復古 JRPG 旋律 [音符, 拍數]
  const TRACKS = {
    town: {
      tempo: 138,
      leadType: "square",
      bassType: "triangle",
      lead: [
        ["C5", 1], ["E5", 1], ["G5", 1], ["E5", 1],
        ["A5", 1.5], ["G5", 0.5], ["E5", 2],
        ["F5", 1], ["D5", 1], ["G5", 1], ["E5", 1],
        ["D5", 2], [null, 2],
        ["C5", 1], ["D5", 1], ["E5", 1], ["G5", 1],
        ["A5", 1], ["G5", 1], ["F5", 1], ["E5", 1],
        ["D5", 1], ["F5", 1], ["E5", 1], ["D5", 1],
        ["C5", 3], [null, 1]
      ],
      bass: [
        ["C3", 2], ["G3", 2], ["A3", 2], ["E3", 2],
        ["F3", 2], ["C3", 2], ["G3", 2], ["G3", 2],
        ["C3", 2], ["E3", 2], ["F3", 2], ["C3", 2],
        ["G3", 2], ["G3", 2], ["C3", 4]
      ]
    },
    battle: {
      tempo: 168,
      leadType: "square",
      bassType: "triangle",
      lead: [
        ["E5", 0.5], ["E5", 0.5], ["G5", 1], ["A5", 1], ["G5", 1],
        ["F5", 0.5], ["E5", 0.5], ["D5", 1], ["E5", 2],
        ["C5", 0.5], ["D5", 0.5], ["E5", 1], ["G5", 1], ["A5", 0.5], ["G5", 0.5],
        ["E5", 1], ["D5", 1], ["E5", 2],
        ["A5", 1], ["G5", 1], ["F5", 1], ["E5", 1],
        ["D5", 0.5], ["E5", 0.5], ["F5", 1], ["G5", 2],
        ["E5", 1], ["C5", 1], ["D5", 1], ["B4", 1],
        ["C5", 3], [null, 1]
      ],
      bass: [
        ["C3", 1], ["G3", 1], ["C3", 1], ["G3", 1],
        ["D3", 1], ["A3", 1], ["E3", 2],
        ["A3", 1], ["E3", 1], ["C3", 1], ["G3", 1],
        ["G3", 1], ["D3", 1], ["E3", 2],
        ["F3", 1], ["C3", 1], ["D3", 1], ["A3", 1],
        ["G3", 1], ["D3", 1], ["G3", 2],
        ["C3", 1], ["G3", 1], ["G3", 1], ["G3", 1],
        ["C3", 4]
      ]
    },
    boss: {
      tempo: 176,
      leadType: "sawtooth",
      bassType: "square",
      lead: [
        ["A4", 0.5], ["C5", 0.5], ["E5", 1], ["Eb5", 0.5], ["E5", 0.5], ["A5", 1],
        ["G5", 1], ["F5", 1], ["E5", 2],
        ["D5", 0.5], ["F5", 0.5], ["A5", 1], ["G5", 1], ["F5", 1],
        ["E5", 1.5], ["D5", 0.5], ["E5", 2],
        ["C5", 1], ["D5", 1], ["Eb5", 1], ["E5", 1],
        ["A5", 1], ["G5", 1], ["F5", 1], ["E5", 1],
        ["D5", 1], ["C5", 1], ["B4", 1], ["E5", 1],
        ["A4", 3], [null, 1]
      ],
      bass: [
        ["A3", 1], ["A3", 1], ["A3", 1], ["E3", 1],
        ["F3", 1], ["G3", 1], ["A3", 2],
        ["D3", 1], ["D3", 1], ["F3", 1], ["G3", 1],
        ["E3", 2], ["E3", 2],
        ["A3", 1], ["G3", 1], ["F3", 1], ["E3", 1],
        ["F3", 1], ["E3", 1], ["D3", 1], ["C3", 1],
        ["B3", 1], ["E3", 1], ["E3", 1], ["E3", 1],
        ["A3", 4]
      ]
    }
  };

  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem("sc_rpg_muted") === "1";
      this.bgmEnabled = localStorage.getItem("sc_rpg_bgm_off") !== "1";
      this.currentTrack = null;
      this._timer = null;
      this._leadIdx = 0;
      this._bassIdx = 0;
      this._nextLeadTime = 0;
      this._nextBassTime = 0;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      this.ensureContext();
      if (this.currentTrack && !this.muted && this.bgmEnabled && !this._timer) {
        this.playBgm(this.currentTrack);
      }
    }

    setMuted(muted) {
      this.muted = !!muted;
      localStorage.setItem("sc_rpg_muted", this.muted ? "1" : "0");
      if (this.muted) {
        this._stopLoop();
      } else if (this.currentTrack && this.bgmEnabled) {
        this.playBgm(this.currentTrack);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) this.playSfx("click");
      return this.muted;
    }

    _playTone(freq, startTime, duration, type = "square", volume = 0.06, slideTo = null) {
      if (this.muted || !freq) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), startTime + duration);
      }

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.04, duration));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }

    _playNoise(startTime, duration, volume = 0.06) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, startTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(startTime);
      noise.stop(startTime + duration + 0.01);
    }

    playBgm(trackName) {
      if (!TRACKS[trackName]) return;
      if (this.currentTrack === trackName && this._timer) return;
      this.currentTrack = trackName;
      this._stopLoop();
      if (this.muted || !this.bgmEnabled) return;

      const ctx = this.ensureContext();
      if (!ctx || ctx.state === "suspended") return;

      const track = TRACKS[trackName];
      const beatSec = 60 / track.tempo;
      this._leadIdx = 0;
      this._bassIdx = 0;
      this._nextLeadTime = ctx.currentTime + 0.08;
      this._nextBassTime = ctx.currentTime + 0.08;

      const schedule = () => {
        if (this.muted || !this.bgmEnabled || this.currentTrack !== trackName) {
          this._stopLoop();
          return;
        }
        const now = ctx.currentTime;
        const lookahead = 0.25;

        while (this._nextLeadTime < now + lookahead) {
          const [note, beats] = track.lead[this._leadIdx % track.lead.length];
          const dur = beats * beatSec;
          if (note && NOTE_FREQ[note]) {
            this._playTone(NOTE_FREQ[note], this._nextLeadTime, dur * 0.85, track.leadType, 0.036);
          }
          this._nextLeadTime += dur;
          this._leadIdx++;
        }

        while (this._nextBassTime < now + lookahead) {
          const [note, beats] = track.bass[this._bassIdx % track.bass.length];
          const dur = beats * beatSec;
          if (note && NOTE_FREQ[note]) {
            this._playTone(NOTE_FREQ[note], this._nextBassTime, dur * 0.8, track.bassType, 0.038);
          }
          this._nextBassTime += dur;
          this._bassIdx++;
        }
      };

      schedule();
      this._timer = setInterval(schedule, 90);
    }

    stopBgm() {
      this.currentTrack = null;
      this._stopLoop();
    }

    _stopLoop() {
      if (this._timer) {
        clearInterval(this._timer);
        this._timer = null;
      }
    }

    playSfx(name) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      switch (name) {
        case "click":
          this._playTone(660, t, 0.055, "square", 0.055);
          break;
        case "pin":
          this._playTone(520, t, 0.06, "triangle", 0.07, 680);
          break;
        case "pinOk":
          this._playTone(523, t, 0.08, "square", 0.06);
          this._playTone(659, t + 0.08, 0.08, "square", 0.06);
          this._playTone(784, t + 0.16, 0.16, "square", 0.07);
          break;
        case "pinErr":
          this._playTone(220, t, 0.12, "sawtooth", 0.06, 150);
          this._playTone(170, t + 0.13, 0.16, "sawtooth", 0.06, 120);
          break;
        case "card":
          this._playTone(440, t, 0.06, "triangle", 0.06, 880);
          break;
        case "correct":
          this._playTone(587, t, 0.08, "square", 0.07);
          this._playTone(880, t + 0.08, 0.18, "square", 0.07);
          break;
        case "wrong":
          this._playTone(300, t, 0.12, "sawtooth", 0.055, 220);
          this._playTone(220, t + 0.12, 0.18, "sawtooth", 0.055, 160);
          break;
        case "slash":
          this._playNoise(t, 0.11, 0.08);
          this._playTone(740, t, 0.11, "sawtooth", 0.06, 180);
          break;
        case "fire":
          this._playNoise(t, 0.24, 0.09);
          this._playTone(320, t, 0.22, "sawtooth", 0.06, 780);
          break;
        case "thunder":
          this._playNoise(t, 0.18, 0.09);
          this._playTone(1200, t, 0.07, "square", 0.07, 400);
          this._playTone(900, t + 0.07, 0.12, "square", 0.07, 200);
          break;
        case "shield":
          this._playTone(400, t, 0.09, "triangle", 0.08, 600);
          this._playTone(600, t + 0.09, 0.15, "triangle", 0.08, 800);
          break;
        case "heal":
          [523, 659, 784, 1046].forEach((f, idx) => {
            this._playTone(f, t + idx * 0.065, 0.12, "triangle", 0.07);
          });
          break;
        case "hit":
          this._playNoise(t, 0.12, 0.09);
          this._playTone(180, t, 0.14, "sawtooth", 0.07, 75);
          break;
        case "equip":
          this._playTone(523, t, 0.07, "square", 0.06);
          this._playTone(784, t + 0.07, 0.13, "square", 0.07);
          break;
        case "levelup":
          [523, 659, 784, 1046, 784, 1046].forEach((f, i) => {
            this._playTone(f, t + i * 0.09, i === 5 ? 0.35 : 0.08, "square", 0.07);
          });
          break;
        case "victory":
          [523, 523, 523, 659, 784, 659, 784, 1046].forEach((f, i) => {
            const times = [0, 0.11, 0.22, 0.34, 0.48, 0.64, 0.76, 0.9];
            const durs = [0.09, 0.09, 0.09, 0.12, 0.14, 0.1, 0.12, 0.42];
            this._playTone(f, t + times[i], durs[i], "square", 0.075);
          });
          break;
        case "defeat":
          [392, 349, 330, 261].forEach((f, i) => {
            this._playTone(f, t + i * 0.2, 0.19, "triangle", 0.07);
          });
          break;
      }
    }

    speak(text, lang = "zh-TW") {
      if (!("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        utter.rate = lang.startsWith("en") ? 0.85 : 0.92;
        utter.pitch = 1.05;
        window.speechSynthesis.speak(utter);
      } catch (e) {
        // ignore speech errors on unsupported devices
      }
    }
  }

  window.GameAudio = new RetroAudio();
})();
