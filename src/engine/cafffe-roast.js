/**
 * Cafffe UI (v1.0) — PACK 1b: Roast Switcher, Circadian Auto-Tuning & Iced-Coffee Swirl Morph
 * Zero-dependency ES Module.
 */

export const ROAST_PROFILES = Object.freeze(['dark', 'medium', 'light']);

/**
 * Pure circadian mapping from local hour (0–23) to Roast Profile + optical warmth.
 *   06:00 – 15:59 → light  (Morning Greenhouse & Iced Oat Latte)
 *   16:00 – 19:59 → medium (Rainy Bookshop & Golden Amber)
 *   20:00 – 05:59 → dark   (Midnight Rainy Café)
 * @param {number} hour - 0..23
 * @returns {{ roast: 'dark'|'medium'|'light', warmth: number }}
 */
export function resolveCircadianProfile(hour) {
  const normalized = ((Number(hour) % 24) + 24) % 24;
  if (normalized >= 6 && normalized < 16) {
    const warmth = normalized < 10 ? 3.5 : 1.5;
    return { roast: 'light', warmth };
  }
  if (normalized >= 16 && normalized < 20) {
    const warmth = 5.5 - (normalized - 16) * 1.4;
    return { roast: 'medium', warmth: Math.round(warmth * 10) / 10 };
  }
  const warmth = normalized >= 20 ? -2.5 : -4.0;
  return { roast: 'dark', warmth };
}

/**
 * Manages Cafffe UI Roast Profiles, optical Houdini properties (--cafffe-warmth, --cafffe-steam),
 * Circadian auto-tuning, and the Iced-Coffee Swirl View Transition.
 */
export class CafffeRoastEngine {
  constructor(options = {}) {
    this.root = options.root || (typeof document !== 'undefined' ? document.documentElement : null);
    this.storageKey = options.storageKey || 'cafffe-ui-roast-state';
    this.circadianTimer = null;
    this.listeners = new Set();

    const docDir = this.root?.getAttribute?.('dir');
    this.syncDirectionFromStorage = Boolean(options.syncDirectionFromStorage);

    this.state = {
      roast: options.initialRoast || 'dark',
      circadian: Boolean(options.circadian),
      warmth: typeof options.warmth === 'number' ? options.warmth : 0,
      steam: typeof options.steam === 'number' ? options.steam : 0.72,
      dir: options.dir || (docDir === 'rtl' || docDir === 'ltr' ? docDir : 'ltr'),
    };

    if (this.root) {
      this._hydrateFromStorage();
      this._applyImmediate();
    }
  }

  _hydrateFromStorage() {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && ROAST_PROFILES.includes(saved.roast)) {
        this.state.roast = saved.roast;
      }
      if (typeof saved.circadian === 'boolean') this.state.circadian = saved.circadian;
      if (typeof saved.warmth === 'number') this.state.warmth = clamp(saved.warmth, -10, 10);
      if (typeof saved.steam === 'number') this.state.steam = clamp(saved.steam, 0, 1.5);
      if (this.syncDirectionFromStorage && (saved.dir === 'ltr' || saved.dir === 'rtl')) {
        this.state.dir = saved.dir;
      }
    } catch {
      // Ignore storage unavailability in sandboxed iframes
    }
  }

  _persist() {
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota / private mode
    }
  }

  _applyImmediate() {
    if (!this.root) return;
    if (this.state.circadian) {
      const auto = resolveCircadianProfile(new Date().getHours());
      this.state.roast = auto.roast;
      this.state.warmth = auto.warmth;
    }
    this.root.dataset.roast = this.state.roast;
    this.root.style.setProperty('--cafffe-warmth', String(this.state.warmth));
    this.root.style.setProperty('--cafffe-steam', String(this.state.steam));
    this.root.dir = this.state.dir;
    this._syncCircadianTimer();
    this._emit();
  }

  _syncCircadianTimer() {
    if (this.circadianTimer) {
      clearInterval(this.circadianTimer);
      this.circadianTimer = null;
    }
    if (this.state.circadian && typeof window !== 'undefined') {
      this.circadianTimer = window.setInterval(() => {
        if (document.hidden) return;
        const auto = resolveCircadianProfile(new Date().getHours());
        if (auto.roast !== this.state.roast) {
          this.setRoast(auto.roast, { keepCircadian: true });
        }
      }, 60000);
    }
  }

  _emit() {
    const snapshot = { ...this.state };
    for (const fn of this.listeners) {
      try {
        fn(snapshot);
      } catch {
        // Keep listener dispatch resilient
      }
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cafffe:roast-change', { detail: snapshot }));
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getState() {
    return { ...this.state };
  }

  /**
   * Switch roast profile with an Iced-Coffee Swirl radial View Transition
   * originating from the clicked button coordinates (or viewport center).
   */
  setRoast(roast, opts = {}) {
    if (!ROAST_PROFILES.includes(roast)) return;
    if (!opts.keepCircadian) {
      this.state.circadian = false;
      this._syncCircadianTimer();
    }

    const applyChange = () => {
      this.state.roast = roast;
      if (this.root) {
        this.root.dataset.roast = roast;
      }
      this._persist();
      this._emit();
    };

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      !reducedMotion &&
      !opts.instant
    ) {
      const origin = this._resolveOrigin(opts.origin || opts.event);
      this.root.style.setProperty('--cafffe-swirl-x', `${origin.x}px`);
      this.root.style.setProperty('--cafffe-swirl-y', `${origin.y}px`);
      document.startViewTransition(() => {
        applyChange();
      });
    } else {
      applyChange();
    }
  }

  _resolveOrigin(source) {
    if (!source) {
      return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.28 };
    }
    if (typeof source.clientX === 'number' && typeof source.clientY === 'number' && (source.clientX > 0 || source.clientY > 0)) {
      return { x: source.clientX, y: source.clientY };
    }
    if (source instanceof Element) {
      const rect = source.getBoundingClientRect();
      return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
    }
    if (typeof source.x === 'number' && typeof source.y === 'number') {
      return { x: source.x, y: source.y };
    }
    return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.28 };
  }

  setCircadian(enabled, event) {
    this.state.circadian = Boolean(enabled);
    if (this.state.circadian) {
      const auto = resolveCircadianProfile(new Date().getHours());
      this.setWarmth(auto.warmth, { silent: true });
      this.setRoast(auto.roast, { keepCircadian: true, event });
    } else {
      this._persist();
      this._emit();
    }
    this._syncCircadianTimer();
  }

  setWarmth(value, opts = {}) {
    const v = Math.round(clamp(Number(value), -10, 10) * 10) / 10;
    this.state.warmth = v;
    if (this.root) {
      this.root.style.setProperty('--cafffe-warmth', String(v));
    }
    this._persist();
    if (!opts.silent) this._emit();
  }

  setSteam(value, opts = {}) {
    const v = Math.round(clamp(Number(value), 0, 1.5) * 100) / 100;
    this.state.steam = v;
    if (this.root) {
      this.root.style.setProperty('--cafffe-steam', String(v));
    }
    this._persist();
    if (!opts.silent) this._emit();
  }

  setDirection(dir) {
    const next = dir === 'rtl' ? 'rtl' : 'ltr';
    this.state.dir = next;
    if (this.root) {
      this.root.dir = next;
    }
    this._persist();
    this._emit();
  }

  destroy() {
    if (this.circadianTimer) {
      clearInterval(this.circadianTimer);
      this.circadianTimer = null;
    }
    this.listeners.clear();
  }
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
}
