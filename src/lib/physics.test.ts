import test from 'node:test';
import assert from 'node:assert/strict';
import { SPRING_DEFAULTS, stepSpringRK4, sampleSpringCurve } from '../engine/cafffe-motion.js';
import { resolveCircadianProfile } from '../engine/cafffe-roast.js';

test('RK4 Viscous Fluid spring converges smoothly to target with near-zero overshoot', () => {
  const curve = sampleSpringCurve('viscous-fluid', 1.8, 120);
  const peak = Math.max(...curve.map((p) => p.value));
  const end = curve[curve.length - 1].value;
  assert.ok(peak <= 1.02, `Expected viscous-fluid peak <= 1.02, got ${peak}`);
  assert.ok(Math.abs(end - 1) < 0.005, `Expected convergence to 1, got ${end}`);
});

test('RK4 Raindrop Tension spring reaches target faster and has crisp surface-tension overshoot', () => {
  const raindrop = sampleSpringCurve('raindrop-tension', 1.4, 100);
  const paper = sampleSpringCurve('heavy-paper', 1.4, 100);
  const rainPeak = Math.max(...raindrop.map((p) => p.value));
  const paperPeak = Math.max(...paper.map((p) => p.value));
  assert.ok(rainPeak > paperPeak, 'Raindrop tension should be livelier than heavy paper');
  assert.ok(Math.abs(raindrop[raindrop.length - 1].value - 1) < 0.005);
});

test('RK4 spring settles cleanly at sleep threshold without NaN', () => {
  let state = { position: 0, velocity: 0, target: 1 };
  let settled = false;
  for (let i = 0; i < 300; i++) {
    const next = stepSpringRK4(state, SPRING_DEFAULTS['heavy-paper'], 1 / 60);
    state = { position: next.position, velocity: next.velocity, target: 1 };
    if (next.settled) {
      settled = true;
      break;
    }
  }
  assert.equal(settled, true);
  assert.equal(state.position, 1);
  assert.equal(state.velocity, 0);
});

test('RK4 spring redirection mid-flight preserves momentum smoothly without snapping', () => {
  let state = { position: 0, velocity: 0, target: 100 };
  for (let i = 0; i < 10; i++) {
    const next = stepSpringRK4(state, SPRING_DEFAULTS['viscous-fluid'], 1 / 60);
    state = { position: next.position, velocity: next.velocity, target: 100 };
  }
  const posBeforeFlip = state.position;
  const velBeforeFlip = state.velocity;
  assert.ok(velBeforeFlip > 0, 'Velocity should be positive moving toward 100');

  // Interrupt target back to 0 — position should continue smoothly from momentum, not teleport
  const afterFlip = stepSpringRK4({ ...state, target: 0 }, SPRING_DEFAULTS['viscous-fluid'], 1 / 60);
  assert.ok(Math.abs(afterFlip.position - posBeforeFlip) < 12);
  assert.ok(afterFlip.velocity < velBeforeFlip, 'Spring restoring force must decelerate velocity');
});

test('resolveCircadianProfile maps day/dusk/night hours to Light, Medium, and Dark roasts', () => {
  assert.equal(resolveCircadianProfile(9).roast, 'light');
  assert.equal(resolveCircadianProfile(17).roast, 'medium');
  assert.equal(resolveCircadianProfile(22).roast, 'dark');
  assert.equal(resolveCircadianProfile(2).roast, 'dark');
});
