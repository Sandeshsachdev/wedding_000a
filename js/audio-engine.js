/**
 * Single-Instance Wedding Audio Engine + Realistic Aerial Firework Sound Synthesizer.
 * - Background music (`kudmayi-wedding.mp3`) plays once cleanly via Web Audio or HTMLAudio fallback.
 * - Aerial firework SFX (`playFireworkLaunch`, `playFireworkBurst`) synthesize authentic sky thumps,
 *   open-air reverberant booms, stereo panning, and staggered crackle star pops using cached noise buffers.
 */
export class WeddingAudioEngine {
  constructor({ audioEl, src, defaultVolume = 0.85, onStateChange = () => {} }) {
    this.src = src;
    this.targetVolume = defaultVolume;
    this.onStateChange = onStateChange;

    this.unlockedGate = false;
    this.userPaused = false;
    this.isPlaying = false;
    this._activeBackend = null; // "webaudio" | "htmlaudio" | null
    this._htmlStarting = false;

    this.ctx = null;
    this.masterGain = null;
    this.sfxBus = null;
    this._noiseBuffer = null;
    this.audioBuffer = null;
    this.bufferSource = null;
    this._rawArrayBuffer = null;
    this._decoding = false;
    this._ctxUnlocked = false;
    this._startTime = 0;
    this._pauseOffset = 0;

    this.audio = audioEl || new Audio(src);
    if (src && this.audio.getAttribute("src") !== src) {
      this.audio.src = src;
    }
    this.audio.loop = true;
    this.audio.preload = "auto";
    this.audio.playsInline = true;
    this.audio.muted = false;
    try {
      this.audio.volume = this.targetVolume;
    } catch {
      // read-only on some mobile browsers
    }

    this.audio.addEventListener("play", () => {
      if (!this.unlockedGate || this._activeBackend === "webaudio") {
        this.audio.pause();
        return;
      }
      this._activeBackend = "htmlaudio";
      this.isPlaying = true;
      this._disarmPostUnlock();
      this.onStateChange(true);
    });

    this.audio.addEventListener("pause", () => {
      if (this._activeBackend === "htmlaudio") {
        this.isPlaying = false;
        this.onStateChange(false);
      }
    });

    this._postUnlockHandler = (e) => {
      if (!this.unlockedGate || this.userPaused || this.isPlaying) return;
      if (e.target && typeof e.target.closest === "function" && e.target.closest("#music-toggle")) {
        return;
      }
      this.ensurePlaying();
    };

    this._preloadMp3Bytes();
  }

  async _preloadMp3Bytes() {
    if (!this.src || typeof fetch !== "function") return;
    try {
      const res = await fetch(this.src);
      if (!res.ok) return;
      this._rawArrayBuffer = await res.arrayBuffer();
      if (this.ctx) {
        this._tryDecodeBuffer();
      }
    } catch {
      // Fallback to <audio> element when fetch is blocked
    }
  }

  async _tryDecodeBuffer() {
    if (!this.ctx || !this._rawArrayBuffer || this.audioBuffer || this._decoding) return;
    this._decoding = true;
    try {
      const copy = this._rawArrayBuffer.slice(0);
      this.audioBuffer = await new Promise((resolve, reject) => {
        const ret = this.ctx.decodeAudioData(copy, resolve, reject);
        if (ret && typeof ret.then === "function") {
          ret.then(resolve, reject);
        }
      });
      this._rawArrayBuffer = null;

      if (
        this.unlockedGate &&
        !this.userPaused &&
        !this.isPlaying &&
        !this._activeBackend &&
        !this._htmlStarting &&
        this.ctx.state === "running"
      ) {
        this._startWebAudio();
      }
    } catch {
      this.audioBuffer = null;
    } finally {
      this._decoding = false;
    }
  }

  /** Silently wakes Web Audio on the initial Road tap (zero sound yet) */
  unlockSilently() {
    const ctx = this._ensureCtx();
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      if (!this._ctxUnlocked) {
        this._ctxUnlocked = true;
        try {
          const emptyBuf = ctx.createBuffer(1, 1, 22050);
          const s = ctx.createBufferSource();
          s.buffer = emptyBuf;
          s.connect(ctx.destination);
          s.start(0);
        } catch {
          this._ctxUnlocked = false;
        }
      }
    }
    this._tryDecodeBuffer();
  }

  /** Ensures AudioContext is active for firework bursts (e.g. Finale button click) */
  ensureSfxReady() {
    const ctx = this._ensureCtx();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  }

  /** Starts the soundtrack the instant the main Shahi Door opens */
  startOnMainDoorOpen() {
    this.ensureSfxReady();
    if (this.unlockedGate && (this.isPlaying || this._activeBackend)) return;
    this.unlockedGate = true;
    this.userPaused = false;
    this._pauseOffset = 0;

    this._armPostUnlock();

    const ctx = this._ensureCtx();
    if (ctx && ctx.state === "suspended") {
      ctx.resume()
        .then(() => {
          if (
            this.unlockedGate &&
            !this.userPaused &&
            !this.isPlaying &&
            !this._activeBackend &&
            this.audioBuffer
          ) {
            this._startWebAudio();
          }
        })
        .catch(() => {});
    }

    if (this.audioBuffer && ctx) {
      this._startWebAudio();
    } else if (this._decoding || this._rawArrayBuffer) {
      this._tryDecodeBuffer();
      setTimeout(() => {
        if (this.unlockedGate && !this.userPaused && !this.isPlaying && !this._activeBackend) {
          this._startHtmlAudio();
        }
      }, 420);
    } else {
      this._startHtmlAudio();
    }
  }

  ensurePlaying() {
    if (!this.unlockedGate || this.userPaused || this.isPlaying || this._htmlStarting) return;
    if (this._activeBackend === "webaudio" && this.bufferSource) return;

    const ctx = this._ensureCtx();
    if (ctx && ctx.state === "suspended") {
      ctx.resume()
        .then(() => {
          if (
            this.unlockedGate &&
            !this.userPaused &&
            !this.isPlaying &&
            !this._activeBackend &&
            this.audioBuffer
          ) {
            this._startWebAudio();
          }
        })
        .catch(() => {});
    }

    if (this.audioBuffer && ctx && ctx.state === "running") {
      this._startWebAudio();
    } else if (!this._decoding && !this._rawArrayBuffer) {
      this._startHtmlAudio();
    }
  }

  _startWebAudio() {
    if (!this.unlockedGate || this.userPaused || !this.audioBuffer) return;
    if (this._activeBackend === "htmlaudio" && !this.audio.paused) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    this._stopBufferSource();
    this._htmlStarting = false;
    if (!this.audio.paused) {
      this.audio.pause();
    }

    const gain = this.masterGain || ctx.createGain();
    this.masterGain = gain;
    gain.gain.setValueAtTime(this.targetVolume, ctx.currentTime);
    gain.connect(ctx.destination);

    const src = ctx.createBufferSource();
    src.buffer = this.audioBuffer;
    src.loop = true;
    src.connect(gain);

    const offset = this._pauseOffset % this.audioBuffer.duration;
    this._startTime = ctx.currentTime - offset;
    src.start(0, offset);

    this.bufferSource = src;
    this._activeBackend = "webaudio";
    this.isPlaying = true;
    this._disarmPostUnlock();
    this.onStateChange(true);
  }

  _stopBufferSource() {
    if (this.bufferSource) {
      try {
        this.bufferSource.stop();
        this.bufferSource.disconnect();
      } catch {
        // already stopped
      }
      this.bufferSource = null;
    }
  }

  _startHtmlAudio() {
    if (!this.unlockedGate || this.userPaused || this.isPlaying || this._htmlStarting) return;
    if (this._activeBackend === "webaudio") return;

    this._stopBufferSource();
    this._activeBackend = "htmlaudio";
    this._htmlStarting = true;
    this.audio.muted = false;
    try {
      this.audio.volume = this.targetVolume;
    } catch {
      // ignore
    }

    const p = this.audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        this._htmlStarting = false;
        if (!this.unlockedGate || this.userPaused || this._activeBackend !== "htmlaudio") {
          this.audio.pause();
          return;
        }
        this.isPlaying = true;
        this._disarmPostUnlock();
        this.onStateChange(true);
      }).catch(() => {
        this._htmlStarting = false;
        this._activeBackend = null;
        if (!this.isPlaying) {
          this.onStateChange(false);
        }
      });
    } else {
      this._htmlStarting = false;
    }
  }

  _armPostUnlock() {
    if (this._postArmed) return;
    this._postArmed = true;
    ["touchend", "pointerup", "click"].forEach((evt) => {
      window.addEventListener(evt, this._postUnlockHandler, { capture: true, passive: true });
    });
  }

  _disarmPostUnlock() {
    if (!this._postArmed) return;
    this._postArmed = false;
    ["touchend", "pointerup", "click"].forEach((evt) => {
      window.removeEventListener(evt, this._postUnlockHandler, { capture: true });
    });
  }

  pauseMusic() {
    this.userPaused = true;
    this._disarmPostUnlock();

    if (this._activeBackend === "webaudio" && this.ctx && this.bufferSource) {
      this._pauseOffset = Math.max(0, this.ctx.currentTime - this._startTime);
      this._stopBufferSource();
    }
    this._htmlStarting = false;
    if (!this.audio.paused) {
      this.audio.pause();
    }

    this.isPlaying = false;
    this.onStateChange(false);
  }

  startMusicManual() {
    this.unlockedGate = true;
    this.userPaused = false;
    const ctx = this._ensureCtx();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    if (this._activeBackend === "htmlaudio") {
      this._activeBackend = null;
      this._startHtmlAudio();
    } else if (this.audioBuffer && ctx) {
      this._startWebAudio();
    } else {
      this._activeBackend = null;
      this._startHtmlAudio();
    }
  }

  toggleMusic() {
    if (this.isPlaying) {
      this.pauseMusic();
    } else {
      this.startMusicManual();
    }
    return this.isPlaying;
  }

  resetForReplay() {
    this.unlockedGate = false;
    this.userPaused = false;
    this._pauseOffset = 0;
    this._activeBackend = null;
    this._htmlStarting = false;
    this._disarmPostUnlock();
    this._stopBufferSource();
    this.audio.pause();
    try {
      this.audio.currentTime = 0;
    } catch {
      // ignore
    }
    this.isPlaying = false;
    this.onStateChange(false);
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    return this.ctx;
  }

  _ensureSfxBus() {
    const ctx = this._ensureCtx();
    if (!ctx) return null;

    if (!this.sfxBus) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, ctx.currentTime);
      comp.knee.setValueAtTime(16, ctx.currentTime);
      comp.ratio.setValueAtTime(6, ctx.currentTime);
      comp.attack.setValueAtTime(0.003, ctx.currentTime);
      comp.release.setValueAtTime(0.22, ctx.currentTime);

      const sfxGain = ctx.createGain();
      sfxGain.gain.setValueAtTime(0.75, ctx.currentTime);

      sfxGain.connect(comp);
      comp.connect(ctx.destination);
      this.sfxBus = sfxGain;
    }

    if (!this._noiseBuffer) {
      // Pre-compute 2 seconds of rich pink-leaning white noise once for zero-allocation explosions
      const length = Math.floor(ctx.sampleRate * 2);
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.55) * 0.48;
      }
      this._noiseBuffer = buf;
    }

    return this.sfxBus;
  }

  _connectPanned(ctx, node, pan = 0) {
    const bus = this._ensureSfxBus();
    if (!bus) return;
    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.75, Math.min(0.75, pan)), ctx.currentTime);
      node.connect(panner);
      panner.connect(bus);
    } else {
      node.connect(bus);
    }
  }

  /** Soft ascending aerial shell whoosh when a firework launches toward the sky */
  playFireworkLaunch(pan = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const trigger = () => {
      if (!this._ensureSfxBus() || !this._noiseBuffer) return;

      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.setValueAtTime(4.2, now);
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(1650, now + 0.34);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      src.connect(filter);
      filter.connect(gain);
      this._connectPanned(ctx, gain, pan);

      src.start(now, Math.random() * 0.4, 0.4);
      src.stop(now + 0.42);
    };

    if (ctx.state === "running") {
      trigger();
    } else {
      ctx.resume().then(trigger).catch(() => {});
    }
  }

  /**
   * Realistic sky-echoing aerial firework detonation ("patakha phatne ki awaz"):
   * 1) Deep sub-bass atmospheric thump
   * 2) Wide-band sweeping explosion roar with long open-sky decay
   * 3) Staggered shimmering crackle star pops across the sky
   */
  playFireworkBurst(pan = 0, style = "chrysanthemum") {
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const trigger = () => {
      if (!this._ensureSfxBus() || !this._noiseBuffer) return;

      const now = ctx.currentTime;
      const isGrand = style === "doubleRing" || style === "willow";

      // 1. Deep Atmospheric Sky Thump
      const thumpOsc = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thumpOsc.type = "sine";
      thumpOsc.frequency.setValueAtTime(isGrand ? 132 : 148, now);
      thumpOsc.frequency.exponentialRampToValueAtTime(34, now + 0.34);

      thumpGain.gain.setValueAtTime(0.001, now);
      thumpGain.gain.linearRampToValueAtTime(isGrand ? 0.54 : 0.44, now + 0.012);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      thumpOsc.connect(thumpGain);
      this._connectPanned(ctx, thumpGain, pan);
      thumpOsc.start(now);
      thumpOsc.stop(now + 0.45);

      // 2. Main Open-Sky Detonation + Distant Echo Tail
      const blastSrc = ctx.createBufferSource();
      blastSrc.buffer = this._noiseBuffer;

      const blastFilter = ctx.createBiquadFilter();
      blastFilter.type = "lowpass";
      blastFilter.frequency.setValueAtTime(2900, now);
      blastFilter.frequency.exponentialRampToValueAtTime(210, now + (isGrand ? 1.25 : 0.92));

      const blastGain = ctx.createGain();
      blastGain.gain.setValueAtTime(0.001, now);
      blastGain.gain.linearRampToValueAtTime(isGrand ? 0.6 : 0.48, now + 0.014);
      blastGain.gain.exponentialRampToValueAtTime(0.1, now + 0.28);
      blastGain.gain.exponentialRampToValueAtTime(0.001, now + (isGrand ? 1.35 : 1.0));

      blastSrc.connect(blastFilter);
      blastFilter.connect(blastGain);
      this._connectPanned(ctx, blastGain, pan);

      blastSrc.start(now, Math.random() * 0.3, 1.4);
      blastSrc.stop(now + 1.42);

      // 3. Secondary Star Crackle Pops (authentic aerial patakha crackle)
      const crackleCount = style === "doubleRing" ? 8 : style === "crackle" ? 10 : 5;
      for (let i = 0; i < crackleCount; i++) {
        const delay = 0.16 + i * 0.065 + Math.random() * 0.09;
        const t = now + delay;
        const popSrc = ctx.createBufferSource();
        popSrc.buffer = this._noiseBuffer;

        const popFilter = ctx.createBiquadFilter();
        popFilter.type = "bandpass";
        popFilter.frequency.setValueAtTime(1600 + Math.random() * 2200, t);
        popFilter.Q.setValueAtTime(1.8, t);

        const popGain = ctx.createGain();
        const peak = 0.16 + Math.random() * 0.14;
        popGain.gain.setValueAtTime(0.001, t);
        popGain.gain.linearRampToValueAtTime(peak, t + 0.004);
        popGain.gain.exponentialRampToValueAtTime(0.001, t + 0.055 + Math.random() * 0.03);

        popSrc.connect(popFilter);
        popFilter.connect(popGain);
        this._connectPanned(ctx, popGain, pan + (Math.random() - 0.5) * 0.4);

        popSrc.start(t, Math.random() * 0.8, 0.1);
        popSrc.stop(t + 0.11);
      }
    };

    if (ctx.state === "running") {
      trigger();
    } else {
      ctx.resume().then(trigger).catch(() => {});
    }
  }
}
