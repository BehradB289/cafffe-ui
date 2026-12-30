/**
 * Cafffe UI (v1.0) — PACK 8: Pure Web Audio API Procedural Acoustics Engine
 *   - 100% mathematically synthesized audio (ZERO external audio files)
 *   - Off by default until explicit user gesture (respects autoplay policy)
 *   - 1. True Mathematical Brownian Noise (1/f^2): integrated white noise + warm lowpass
 *   - 2. Procedural Soft Rain Patter: filtered pink/brown rain bed + randomized droplet plinks
 *   - 3. Interactive Micro-Foley Synthesizer:
 *        * 'ceramic-tap'  → muted warm matte-ceramic button press
 *        * 'paper-brush'  → ultra-soft cotton page brush on tab switch / modal open
 *        * 'droplet-blip' → delicate low-frequency water droplet blip on toggle switch
 *   - Independent volume controls for Ambience (Brownian Rain) & UI Foley
 */

export class CafffeAcousticsEngine {
  constructor(options = {}) {
    this.enabled = false;
    this.ambienceVolume = typeof options.ambienceVolume === 'number' ? options.ambienceVolume : 0.42;
    this.foleyVolume = typeof options.foleyVolume === 'number' ? options.foleyVolume : 0.55;

    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.foleyGain = null;
    this.brownSource = null;
    this.rainBedSource = null;
    this.plinkTimer = null;
    this.listeners = new Set();

    if (typeof document !== 'undefined') {
      this._onVisibility = () => {
        if (!this.ctx || !this.enabled) return;
        if (document.hidden) {
          this.ctx.suspend().catch(() => {});
        } else {
          this.ctx.resume().catch(() => {});
        }
      };
      document.addEventListener('visibilitychange', this._onVisibility);
    }
  }

  _ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    const ambience = ctx.createGain();
    ambience.gain.value = this.ambienceVolume;
    ambience.connect(master);

    const foley = ctx.createGain();
    foley.gain.value = this.foleyVolume;
    foley.connect(master);

    this.ctx = ctx;
    this.masterGain = master;
    this.ambienceGain = ambience;
    this.foleyGain = foley;

    this._buildBrownianBed();
    return ctx;
  }

  /**
   * Generate a seamless 6-second mathematical Brownian noise (1/f^2) buffer
   * by integrating white noise with a leaky integrator, plus a filtered pink-noise rain bed.
   */
  _buildBrownianBed() {
    const ctx = this.ctx;
    const sr = ctx.sampleRate;
    const seconds = 6;
    const length = sr * seconds;

    // 1. Mathematical Brownian Noise (1/f^2) Stereo Buffer
    const brownBuffer = ctx.createBuffer(2, length, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = brownBuffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Leaky integration: y[n] = (y[n-1] + 0.02 * x[n]) / 1.02
        lastOut = (lastOut + 0.02 * white) / 1.02;
        // Smooth crossfade envelope near loop seam
        const seam =
          i < 2400 ? i / 2400 : i > length - 2400 ? (length - i) / 2400 : 1;
        data[i] = Math.max(-1, Math.min(1, lastOut * 3.1)) * (0.85 + 0.15 * seam);
      }
    }

    const brownSource = ctx.createBufferSource();
    brownSource.buffer = brownBuffer;
    brownSource.loop = true;

    const brownFilter = ctx.createBiquadFilter();
    brownFilter.type = 'lowpass';
    brownFilter.frequency.value = 340;
    brownFilter.Q.value = 0.65;

    const brownGain = ctx.createGain();
    brownGain.gain.value = 0.68;

    brownSource.connect(brownFilter);
    brownFilter.connect(brownGain);
    brownGain.connect(this.ambienceGain);
    brownSource.start();
    this.brownSource = brownSource;

    // 2. Soft Pink/Brown Filtered Rain Bed (Paul Kellet's pink filter)
    const rainBuffer = ctx.createBuffer(2, length, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = rainBuffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
        data[i] = pink;
      }
    }

    const rainSource = ctx.createBufferSource();
    rainSource.buffer = rainBuffer;
    rainSource.loop = true;

    const rainBand = ctx.createBiquadFilter();
    rainBand.type = 'bandpass';
    rainBand.frequency.value = 1180;
    rainBand.Q.value = 0.55;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.28;

    rainSource.connect(rainBand);
    rainBand.connect(rainGain);
    rainGain.connect(this.ambienceGain);
    rainSource.start();
    this.rainBedSource = rainSource;
  }

  _scheduleDropletPlinks() {
    if (this.plinkTimer) {
      clearTimeout(this.plinkTimer);
      this.plinkTimer = null;
    }
    if (!this.enabled) return;

    const delay = 420 + Math.random() * 1650;
    this.plinkTimer = window.setTimeout(() => {
      if (!this.enabled || document.hidden || !this.ctx || this.ambienceVolume <= 0.01) {
        this._scheduleDropletPlinks();
        return;
      }
      this._triggerRainPlink();
      this._scheduleDropletPlinks();
    }, delay);
  }

  _triggerRainPlink() {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 620 + Math.random() * 760;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032 * (0.5 + Math.random() * 0.5), now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(gain);
    gain.connect(this.ambienceGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  async setEnabled(on) {
    const next = Boolean(on);
    if (next) {
      const ctx = this._ensureContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.85, now + 0.35);
      this.enabled = true;
      this._scheduleDropletPlinks();
    } else {
      this.enabled = false;
      if (this.plinkTimer) {
        clearTimeout(this.plinkTimer);
        this.plinkTimer = null;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      }
    }
    this._emit();
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  setAmbienceVolume(vol) {
    this.ambienceVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    if (this.ctx && this.ambienceGain) {
      this.ambienceGain.gain.setTargetAtTime(this.ambienceVolume, this.ctx.currentTime, 0.05);
    }
    this._emit();
  }

  setFoleyVolume(vol) {
    this.foleyVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    if (this.ctx && this.foleyGain) {
      this.foleyGain.gain.setTargetAtTime(this.foleyVolume, this.ctx.currentTime, 0.05);
    }
    this._emit();
  }

  /**
   * Play a synthesized tactile micro-foley sound if audio is enabled.
   * @param {'ceramic-tap'|'paper-brush'|'droplet-blip'} type
   */
  playFoley(type) {
    if (!this.enabled || !this.ctx || this.foleyVolume <= 0.005) return;
    if (this.ctx.state === 'suspended') return;

    if (type === 'ceramic-tap') this._synthCeramicTap();
    else if (type === 'paper-brush') this._synthPaperBrush();
    else if (type === 'droplet-blip') this._synthDropletBlip();
  }

  // Muted warm matte-ceramic tap (low stoneware body resonance + damped transient)
  _synthCeramicTap() {
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(245, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.055);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(510, now);
    osc2.frequency.exponentialRampToValueAtTime(340, now + 0.032);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(760, now);
    filter.Q.value = 1.4;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.foleyGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.085);
    osc2.stop(now + 0.085);
  }

  // Ultra-soft cotton paper page brush (short band-swept filtered noise)
  _synthPaperBrush() {
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const ch = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.6;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(1650, now + dur * 0.6);
    filter.frequency.exponentialRampToValueAtTime(780, now + dur);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.foleyGain);
    src.start(now);
  }

  // Delicate low-frequency water droplet blip (pitch rise characteristic of a coalescing bubble)
  _synthDropletBlip() {
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.068);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    osc.connect(gain);
    gain.connect(this.foleyGain);

    osc.start(now);
    osc.stop(now + 0.11);
  }

  getState() {
    return {
      enabled: this.enabled,
      ambienceVolume: this.ambienceVolume,
      foleyVolume: this.foleyVolume,
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    const snap = this.getState();
    for (const fn of this.listeners) {
      try {
        fn(snap);
      } catch {
        // Ignore subscriber errors
      }
    }
  }

  destroy() {
    if (this.plinkTimer) clearTimeout(this.plinkTimer);
    if (typeof document !== 'undefined' && this._onVisibility) {
      document.removeEventListener('visibilitychange', this._onVisibility);
    }
    this.brownSource?.stop();
    this.rainBedSource?.stop();
    this.ctx?.close().catch(() => {});
  }
}
