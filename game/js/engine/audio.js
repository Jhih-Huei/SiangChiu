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
  const TRACKS = {}; // 由 content/audio/music.js 填入
  const SFX = {};    // 由 content/audio/sfx.js 填入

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

      const fn = SFX[name];
      if (fn) fn(this, t);
    }

    addTracks(obj) {
      Object.assign(TRACKS, obj);
    }

    addSfx(obj) {
      Object.assign(SFX, obj);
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
