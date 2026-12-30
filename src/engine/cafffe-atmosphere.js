/**
 * Cafffe UI (v1.0) — PACK 4: Living Rain, Dappled Foliage & Thermal Condensation Engine
 * Modular atmospheric controller with independent toggles:
 *   1. Dappled Botanical Shadows — slow-breathing organic leaf shadow blobs drifting across the viewport
 *   2. Ambient Glass Raindrops   — physically believable peripheral droplets with refraction highlights
 *   3. Interactive Thermal Finger-Wipe — clears a warm halo on .cafffe-condensation cards, re-condenses in ~2.5s
 *   4. Idle Living Breath        — subtle --cafffe-dew-angle specular drift when idle
 */

export class CafffeAtmosphereEngine {
  constructor(options = {}) {
    this.state = {
      rain: options.rain ?? true,
      foliage: options.foliage ?? true,
      breath: options.breath ?? true,
    };

    this.root = typeof document !== 'undefined' ? document.documentElement : null;
    this.layerEl = null;
    this.foliageEl = null;
    this.rainCanvas = null;
    this.rainCtx = null;

    this.drops = [];
    this.rafId = null;
    this.lastTime = 0;
    this.lastRainDraw = 0;
    this.lastBreathDraw = 0;
    this.elapsed = 0;
    this.lastInteraction = performance.now();
    this.condensationCards = new Map();
    this.listeners = new Set();

    if (typeof document !== 'undefined') {
      this._mountLayers();
      this._bindEvents();
      this.refreshCondensationCards();
      this._syncLoop();
    }
  }

  prefersReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  _mountLayers() {
    let existing = document.getElementById('cafffe-atmosphere-layer');
    if (existing) existing.remove();

    const layer = document.createElement('div');
    layer.id = 'cafffe-atmosphere-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = [
      'position: fixed',
      'inset: 0',
      'pointer-events: none',
      'z-index: 0',
      'overflow: hidden',
    ].join(';');

    // 1. Dappled Botanical Foliage Layer
    const foliage = document.createElement('div');
    foliage.className = 'cafffe-foliage-layer';
    foliage.innerHTML = `
      <div class="cafffe-foliage-blob cafffe-foliage-blob--a"></div>
      <div class="cafffe-foliage-blob cafffe-foliage-blob--b"></div>
      <div class="cafffe-foliage-blob cafffe-foliage-blob--c"></div>
    `;
    layer.appendChild(foliage);

    // 2. Peripheral Glass Raindrops Canvas
    const canvas = document.createElement('canvas');
    canvas.className = 'cafffe-rain-canvas';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    layer.appendChild(canvas);

    document.body.prepend(layer);

    this.layerEl = layer;
    this.foliageEl = foliage;
    this.rainCanvas = canvas;
    this.rainCtx = canvas.getContext('2d');

    this._resizeCanvas();
    this._seedDrops();
    this._applyToggles();
  }

  _resizeCanvas() {
    if (!this.rainCanvas || typeof window === 'undefined') return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.rainCanvas.width = Math.max(1, Math.floor(w * dpr));
    this.rainCanvas.height = Math.max(1, Math.floor(h * dpr));
    if (this.rainCtx) {
      this.rainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  _seedDrops() {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const h = typeof window !== 'undefined' ? window.innerHeight : 900;
    const count = w < 640 ? 8 : 24;
    this.drops = [];
    for (let i = 0; i < count; i++) {
      this.drops.push(this._makeDrop(w, h, true));
    }
  }

  _makeDrop(w, h, randomY = false) {
    // Keep raindrops strictly along peripheral window margins so they never obstruct reading legibility.
    const onLeft = Math.random() < 0.5;
    const isNarrow = w < 640;
    const edgeBand = isNarrow ? Math.max(10, w * 0.04) : Math.max(64, w * 0.14);
    const pad = isNarrow ? 3 : 10;
    const x = onLeft
      ? pad + Math.random() * edgeBand
      : w - pad - Math.random() * edgeBand;

    const r = (isNarrow ? 1.3 : 1.6) + Math.random() * (isNarrow ? 1.8 : 2.8);
    return {
      x,
      y: randomY ? Math.random() * h : -12 - Math.random() * 80,
      r,
      vy: 14 + Math.random() * 26,
      stallTimer: Math.random() * 2.4,
      stalling: Math.random() < 0.45,
      wobblePhase: Math.random() * Math.PI * 2,
      trail: [],
      alpha: (isNarrow ? 0.16 : 0.24) + Math.random() * (isNarrow ? 0.16 : 0.26),
    };
  }

  _applyToggles() {
    if (this.foliageEl) {
      this.foliageEl.style.opacity = this.state.foliage ? '1' : '0';
    }
    if (this.rainCanvas) {
      this.rainCanvas.style.opacity = this.state.rain ? '1' : '0';
      if (!this.state.rain && this.rainCtx) {
        this.rainCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }
    this._emit();
  }

  _bindEvents() {
    this._onResize = () => {
      this._resizeCanvas();
      this._seedDrops();
    };
    this._onVisibility = () => {
      if (document.hidden) {
        this._stopLoop();
      } else {
        this.lastTime = 0;
        this._syncLoop();
      }
    };
    this._onInteract = () => {
      this.lastInteraction = performance.now();
    };

    window.addEventListener('resize', this._onResize, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibility);
    window.addEventListener('pointerdown', this._onInteract, { passive: true });
    window.addEventListener('keydown', this._onInteract, { passive: true });
  }

  /**
   * Wire Interactive Thermal Finger-Wipe on all .cafffe-condensation cards.
   * Pointer movement clears a warm fog halo; after pointer leaves or stops,
   * condensation organically returns over ~2.5 seconds.
   */
  refreshCondensationCards(scope = document) {
    const cards = scope.querySelectorAll('.cafffe-condensation');
    cards.forEach((card) => {
      if (this.condensationCards.has(card)) return;

      let fogLayer = card.querySelector(':scope > .cafffe-condensation-veil');
      if (!fogLayer) {
        fogLayer = document.createElement('div');
        fogLayer.className = 'cafffe-condensation-veil';
        fogLayer.setAttribute('aria-hidden', 'true');
        card.prepend(fogLayer);
      }

      const record = {
        card,
        fogLayer,
        x: 50,
        y: 50,
        clarity: 0, // 0 = full warm fog, 1 = fully wiped clear halo
        lastTouch: 0,
        hovering: false,
      };

      const onPointerMove = (e) => {
        const rect = card.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        record.x = ((e.clientX - rect.left) / rect.width) * 100;
        record.y = ((e.clientY - rect.top) / rect.height) * 100;
        record.hovering = true;
        record.lastTouch = performance.now();
        record.clarity = Math.min(1, record.clarity + 0.35);
        this._applyCondensationStyle(record);
        this._syncLoop();
      };

      const onPointerLeave = () => {
        record.hovering = false;
        record.lastTouch = performance.now();
        this._syncLoop();
      };

      card.addEventListener('pointermove', onPointerMove, { passive: true });
      card.addEventListener('pointerenter', onPointerMove, { passive: true });
      card.addEventListener('pointerleave', onPointerLeave, { passive: true });

      record.cleanup = () => {
        card.removeEventListener('pointermove', onPointerMove);
        card.removeEventListener('pointerenter', onPointerMove);
        card.removeEventListener('pointerleave', onPointerLeave);
      };

      this.condensationCards.set(card, record);
      this._applyCondensationStyle(record);
    });
  }

  _applyCondensationStyle(record) {
    const { fogLayer, x, y, clarity } = record;
    const radius = Math.round(clarity * 145);
    fogLayer.style.setProperty('--cafffe-wipe-x', `${x.toFixed(1)}%`);
    fogLayer.style.setProperty('--cafffe-wipe-y', `${y.toFixed(1)}%`);
    fogLayer.style.setProperty('--cafffe-wipe-r', `${radius}px`);
    fogLayer.style.setProperty('--cafffe-wipe-clarity', clarity.toFixed(3));
  }

  _hasActiveCondensation() {
    for (const rec of this.condensationCards.values()) {
      if (rec.clarity > 0.004 || rec.hovering) return true;
    }
    return false;
  }

  _needsLoop() {
    if (typeof document !== 'undefined' && document.hidden) return false;
    if (this.prefersReducedMotion()) return false;
    return this.state.rain || this.state.breath || this._hasActiveCondensation();
  }

  _syncLoop() {
    if (this._needsLoop()) {
      if (this.rafId === null && typeof requestAnimationFrame === 'function') {
        this.lastTime = 0;
        this.rafId = requestAnimationFrame(this._tick);
      }
    } else {
      this._stopLoop();
    }
  }

  _stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.lastTime = 0;
  }

  _tick = (timestamp) => {
    this.rafId = null;
    if (!this._needsLoop()) return;

    const dt = this.lastTime ? Math.min((timestamp - this.lastTime) / 1000, 0.05) : 1 / 60;
    this.lastTime = timestamp;
    this.elapsed += dt;

    const now = performance.now();

    // 1. Update peripheral glass raindrops at a calm ~30fps cadence
    if (this.state.rain && this.rainCtx && now - this.lastRainDraw >= 33) {
      const rainDt = this.lastRainDraw ? Math.min((now - this.lastRainDraw) / 1000, 0.08) : 1 / 30;
      this.lastRainDraw = now;
      this._renderRain(rainDt);
    }

    // 2. Organic ~2.5s Thermal Re-Condensation decay
    for (const rec of this.condensationCards.values()) {
      if (rec.hovering && now - rec.lastTouch < 280) {
        rec.clarity = Math.min(1, rec.clarity + dt * 4.2);
        this._applyCondensationStyle(rec);
      } else if (rec.clarity > 0) {
        // Organic exponential return over ~2.5 seconds
        rec.clarity = Math.max(0, rec.clarity - dt / 2.5);
        this._applyCondensationStyle(rec);
      }
    }

    // 3. Idle Living Breath: gentle specular dew-angle drift when user is truly idle (>3s)
    if (this.state.breath && this.root && now - this.lastInteraction > 3000 && now - this.lastBreathDraw >= 900) {
      this.lastBreathDraw = now;
      const angle = 132 + Math.sin(this.elapsed * 0.35) * 7.5;
      this.root.style.setProperty('--cafffe-dew-angle', `${angle.toFixed(1)}deg`);
    }

    if (this._needsLoop()) {
      if (this._hasActiveCondensation()) {
        this.rafId = requestAnimationFrame(this._tick);
      } else {
        this.timerId = window.setTimeout(() => {
          this.timerId = null;
          if (this._needsLoop()) {
            this.rafId = requestAnimationFrame(this._tick);
          }
        }, 48);
      }
    }
  };

  _renderRain(dt) {
    const ctx = this.rainCtx;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    const isLight = this.root?.dataset.roast === 'light';
    const bodyColor = isLight ? 'rgba(128, 104, 84,' : 'rgba(236, 224, 206,';
    const highlightColor = isLight ? 'rgba(250, 246, 238,' : 'rgba(246, 238, 224,';

    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      d.stallTimer -= dt;
      if (d.stallTimer <= 0) {
        d.stalling = !d.stalling;
        d.stallTimer = d.stalling ? 0.8 + Math.random() * 2.2 : 0.6 + Math.random() * 1.8;
      }

      if (!d.stalling) {
        const prevY = d.y;
        d.y += d.vy * dt;
        d.x += Math.sin(this.elapsed * 1.4 + d.wobblePhase) * 0.14;
        if (Math.abs(d.y - prevY) > 0.25 && d.trail.length < 7) {
          d.trail.push({ x: d.x, y: d.y - d.r * 1.2, r: d.r * 0.38, a: d.alpha * 0.45 });
        }
      }

      // Fade micro-trail beads
      for (let t = d.trail.length - 1; t >= 0; t--) {
        const bead = d.trail[t];
        bead.a -= dt * 0.14;
        if (bead.a <= 0.01) {
          d.trail.splice(t, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(bead.x, bead.y, bead.r, 0, Math.PI * 2);
        ctx.fillStyle = `${bodyColor}${bead.a.toFixed(3)})`;
        ctx.fill();
      }

      // Draw main elliptical water droplet with subtle lower refraction caustic
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.scale(0.86, 1.18);

      ctx.beginPath();
      ctx.arc(0, 0, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `${bodyColor}${(d.alpha * 0.34).toFixed(3)})`;
      ctx.fill();

      // Bottom warm caustic crescent
      ctx.beginPath();
      ctx.arc(0, d.r * 0.32, d.r * 0.56, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = `${highlightColor}${(d.alpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Top-left specular dew pinpoint
      ctx.beginPath();
      ctx.arc(-d.r * 0.32, -d.r * 0.34, Math.max(0.55, d.r * 0.22), 0, Math.PI * 2);
      ctx.fillStyle = `${highlightColor}${(d.alpha * 0.92).toFixed(3)})`;
      ctx.fill();
      ctx.restore();

      if (d.y > h + 24) {
        this.drops[i] = this._makeDrop(w, h, false);
      }
    }
  }

  setRain(enabled) {
    this.state.rain = Boolean(enabled);
    this._applyToggles();
    this._syncLoop();
  }

  setFoliage(enabled) {
    this.state.foliage = Boolean(enabled);
    this._applyToggles();
  }

  setBreath(enabled) {
    this.state.breath = Boolean(enabled);
    this._syncLoop();
    this._emit();
  }

  getState() {
    return { ...this.state };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    const snap = { ...this.state };
    for (const fn of this.listeners) {
      try {
        fn(snap);
      } catch {
        // Ignore subscriber error
      }
    }
  }

  destroy() {
    this._stopLoop();
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('pointerdown', this._onInteract);
      window.removeEventListener('keydown', this._onInteract);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibility);
    }
    for (const rec of this.condensationCards.values()) {
      rec.cleanup();
    }
    this.condensationCards.clear();
    this.layerEl?.remove();
  }
}
