/**
 * Cafffe UI (v1.0) — PACK 3: Interruptible Spring-Damper Physics Engine
 *   - 4th-order Runge-Kutta (RK4) numerical spring-damper integrator
 *   - Reads stiffness / damping / mass directly from CSS custom properties
 *   - 3 physical motion profiles:
 *       1. 'viscous-fluid'    (high damping, zero cheap bounce)
 *       2. 'raindrop-tension' (subtle elastic surface-tension snap)
 *       3. 'heavy-paper'      (dignified, weighted folio settle)
 *   - 100% interruptible velocity-preserving targets
 *   - Automatic sleep threshold → 0% CPU when idle
 *   - Pauses automatically on document.hidden & respects prefers-reduced-motion
 */

export const SPRING_DEFAULTS = Object.freeze({
  'viscous-fluid': { stiffness: 155, damping: 26, mass: 1.15 },
  'raindrop-tension': { stiffness: 320, damping: 21, mass: 0.85 },
  'heavy-paper': { stiffness: 190, damping: 28, mass: 1.45 },
});

const CSS_TOKEN_MAP = {
  'viscous-fluid': ['--cafffe-spring-viscous-stiffness', '--cafffe-spring-viscous-damping', '--cafffe-spring-viscous-mass'],
  'raindrop-tension': ['--cafffe-spring-raindrop-stiffness', '--cafffe-spring-raindrop-damping', '--cafffe-spring-raindrop-mass'],
  'heavy-paper': ['--cafffe-spring-paper-stiffness', '--cafffe-spring-paper-damping', '--cafffe-spring-paper-mass'],
};

/**
 * Resolve spring parameters directly from CSS custom properties on :root,
 * with clean fallback to SPRING_DEFAULTS in non-DOM / Node test environments.
 */
export function readSpringProfile(profileName = 'viscous-fluid', element) {
  const fallback = SPRING_DEFAULTS[profileName] || SPRING_DEFAULTS['viscous-fluid'];
  if (typeof window === 'undefined' || typeof getComputedStyle !== 'function') {
    return { ...fallback };
  }
  const targetEl = element || document.documentElement;
  const styles = getComputedStyle(targetEl);
  const tokens = CSS_TOKEN_MAP[profileName];
  if (!tokens) return { ...fallback };

  const stiffness = parseFloat(styles.getPropertyValue(tokens[0]));
  const damping = parseFloat(styles.getPropertyValue(tokens[1]));
  const mass = parseFloat(styles.getPropertyValue(tokens[2]));

  return {
    stiffness: Number.isFinite(stiffness) && stiffness > 0 ? stiffness : fallback.stiffness,
    damping: Number.isFinite(damping) && damping > 0 ? damping : fallback.damping,
    mass: Number.isFinite(mass) && mass > 0 ? mass : fallback.mass,
  };
}

/**
 * Pure 4th-order Runge-Kutta (RK4) single-step spring-damper solver.
 * Equation of motion: m * x'' = -k * (x - target) - c * x'
 *
 * @param {{ position: number, velocity: number, target: number }} state
 * @param {{ stiffness: number, damping: number, mass: number }} config
 * @param {number} dt - timestep in seconds (clamped <= 0.032 for stability)
 * @param {{ restPosition?: number, restVelocity?: number }} [thresholds]
 * @returns {{ position: number, velocity: number, settled: boolean }}
 */
export function stepSpringRK4(state, config, dt, thresholds = {}) {
  const h = Math.min(Math.max(dt, 0.0001), 0.032);
  const k = config.stiffness;
  const c = config.damping;
  const m = Math.max(config.mass, 0.05);
  const target = state.target;

  const accel = (x, v) => (-k * (x - target) - c * v) / m;

  const x1 = state.position;
  const v1 = state.velocity;
  const a1 = accel(x1, v1);

  const x2 = x1 + v1 * (h * 0.5);
  const v2 = v1 + a1 * (h * 0.5);
  const a2 = accel(x2, v2);

  const x3 = x1 + v2 * (h * 0.5);
  const v3 = v1 + a2 * (h * 0.5);
  const a3 = accel(x3, v3);

  const x4 = x1 + v3 * h;
  const v4 = v1 + a3 * h;
  const a4 = accel(x4, v4);

  const nextPos = x1 + (h / 6) * (v1 + 2 * v2 + 2 * v3 + v4);
  const nextVel = v1 + (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);

  const restPosition = thresholds.restPosition ?? 0.001;
  const restVelocity = thresholds.restVelocity ?? 0.005;

  const isSettled =
    Math.abs(target - nextPos) <= restPosition && Math.abs(nextVel) <= restVelocity;

  if (isSettled) {
    return { position: target, velocity: 0, settled: true };
  }

  return { position: nextPos, velocity: nextVel, settled: false };
}

/**
 * Sample a full spring impulse response curve (useful for visualizers & testing).
 */
export function sampleSpringCurve(profileName, durationSec = 1.4, steps = 90) {
  const cfg = SPRING_DEFAULTS[profileName] || SPRING_DEFAULTS['viscous-fluid'];
  const dt = durationSec / steps;
  const points = [];
  let state = { position: 0, velocity: 0, target: 1 };
  for (let i = 0; i <= steps; i++) {
    points.push({ t: i * dt, value: state.position, velocity: state.velocity });
    const next = stepSpringRK4(state, cfg, dt, { restPosition: 0.0002, restVelocity: 0.001 });
    state = { position: next.position, velocity: next.velocity, target: 1 };
  }
  return points;
}

/**
 * Single interruptible SpringValue driven by the central CafffeMotionEngine scheduler.
 */
export class SpringValue {
  constructor(engine, initialValue = 0, options = {}) {
    this.engine = engine;
    this.profile = options.profile || 'viscous-fluid';
    this.config = options.config || readSpringProfile(this.profile);
    this.position = initialValue;
    this.velocity = 0;
    this.target = initialValue;
    this.restPosition = options.restPosition ?? 0.001;
    this.restVelocity = options.restVelocity ?? 0.008;
    this.onUpdate = options.onUpdate || null;
    this.onRest = options.onRest || null;
    this.active = false;
  }

  setProfile(profileName) {
    this.profile = profileName;
    this.config = readSpringProfile(profileName);
    return this;
  }

  /**
   * Smoothly redirect momentum to a new target without snapping or clearing velocity.
   */
  setTarget(nextTarget, impulseVelocity = 0) {
    this.target = nextTarget;
    if (impulseVelocity !== 0) {
      this.velocity += impulseVelocity;
    }

    if (this.engine.prefersReducedMotion()) {
      this.position = nextTarget;
      this.velocity = 0;
      this.active = false;
      this.onUpdate?.(this.position, 0);
      this.onRest?.(this.position);
      return this;
    }

    this.active = true;
    this.engine._wake(this);
    return this;
  }

  /**
   * Immediate jump (e.g., initial layout measurement before interaction).
   */
  jump(value) {
    this.position = value;
    this.target = value;
    this.velocity = 0;
    this.active = false;
    this.onUpdate?.(this.position, 0);
    return this;
  }

  _step(dt) {
    const result = stepSpringRK4(
      { position: this.position, velocity: this.velocity, target: this.target },
      this.config,
      dt,
      { restPosition: this.restPosition, restVelocity: this.restVelocity }
    );
    this.position = result.position;
    this.velocity = result.velocity;
    this.onUpdate?.(this.position, this.velocity);
    if (result.settled) {
      this.active = false;
      this.onRest?.(this.position);
      return false;
    }
    return true;
  }

  dispose() {
    this.active = false;
    this.engine._sleep(this);
  }
}

/**
 * Central scheduler for all active Cafffe springs.
 * Automatically sleeps the rAF loop when 0 springs are active (0% idle CPU).
 */
export class CafffeMotionEngine {
  constructor() {
    this.activeSprings = new Set();
    this.rafId = null;
    this.lastTime = 0;
    this.paused = false;

    this._onVisibilityChange = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden) {
        this.paused = true;
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      } else {
        this.paused = false;
        this.lastTime = 0;
        if (this.activeSprings.size > 0 && this.rafId === null) {
          this.rafId = requestAnimationFrame(this._tick);
        }
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }
  }

  prefersReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  createSpring(initialValue = 0, options = {}) {
    return new SpringValue(this, initialValue, options);
  }

  _wake(spring) {
    this.activeSprings.add(spring);
    if (!this.paused && this.rafId === null && typeof requestAnimationFrame === 'function') {
      this.lastTime = 0;
      this.rafId = requestAnimationFrame(this._tick);
    }
  }

  _sleep(spring) {
    this.activeSprings.delete(spring);
    if (this.activeSprings.size === 0 && this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _tick = (timestamp) => {
    this.rafId = null;
    if (this.paused) return;

    const dt = this.lastTime ? Math.min((timestamp - this.lastTime) / 1000, 0.05) : 1 / 60;
    this.lastTime = timestamp;

    // Sub-step if frame delta exceeded 16.7ms for rock-solid high-stiffness springs
    const subSteps = dt > 0.02 ? 2 : 1;
    const subDt = dt / subSteps;

    for (const spring of Array.from(this.activeSprings)) {
      let alive = true;
      for (let s = 0; s < subSteps && alive; s++) {
        alive = spring._step(subDt);
      }
      if (!alive) {
        this.activeSprings.delete(spring);
      }
    }

    if (this.activeSprings.size > 0) {
      this.rafId = requestAnimationFrame(this._tick);
    } else {
      this.lastTime = 0;
    }
  };

  getActiveCount() {
    return this.activeSprings.size;
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.activeSprings.clear();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
  }
}
