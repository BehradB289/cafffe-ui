import test from 'node:test';
import assert from 'node:assert/strict';
import { sortTableRows, validateFormValues } from '../components/cafffe-ui.js';
import { detectDeviceProfile } from '../engine/cafffe-atmosphere.js';

test('sortTableRows sorts numeric and localized Persian/English rows without mutating input', () => {
  const rows = [
    { name: 'سارا', gpa: 19.6 },
    { name: 'آرش', gpa: 18.2 },
    { name: 'نیلوفر', gpa: 19.9 },
  ];

  const byGpaDesc = sortTableRows(rows, 'gpa', 'desc', 'fa');
  assert.deepEqual(
    byGpaDesc.map((r) => r.gpa),
    [19.9, 19.6, 18.2]
  );
  // Original array must stay untouched
  assert.equal(rows[0].gpa, 19.6);

  const byNameAsc = sortTableRows(rows, 'name', 'asc', 'fa');
  assert.equal(byNameAsc[0].name, 'آرش');
});

test('validateFormValues enforces required, minLength, numeric bounds, and pattern', () => {
  const invalid = validateFormValues(
    { fullName: 'A', gpa: '24', email: 'not-an-email' },
    {
      fullName: { required: true, minLength: 3, label: 'Name' },
      gpa: { required: true, min: 0, max: 20, label: 'GPA' },
      email: { required: true, pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: 'Invalid email' },
    }
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.gpa);
  assert.equal(invalid.errors.email, 'Invalid email');

  const ok = validateFormValues(
    { fullName: 'یاسمن امیری', gpa: '19.5', email: 'sara@school.ir' },
    {
      fullName: { required: true, minLength: 3 },
      gpa: { required: true, min: 0, max: 20 },
      email: { required: true, pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/ },
    }
  );
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('detectDeviceProfile enables Auto-Lite on mobile, low-power, saveData, or reduced motion', () => {
  const desktop = detectDeviceProfile({
    prefersReducedMotion: false,
    viewportWidth: 1440,
    hardwareConcurrency: 8,
    deviceMemory: 16,
    saveData: false,
  });
  assert.equal(desktop.liteMode, false);
  assert.equal(desktop.reducedMotion, false);
  assert.deepEqual(desktop.reasons, []);

  const mobile = detectDeviceProfile({
    prefersReducedMotion: false,
    viewportWidth: 390,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    saveData: false,
  });
  assert.equal(mobile.liteMode, true);
  assert.ok(mobile.reasons.includes('mobile-viewport'));

  const reduced = detectDeviceProfile({
    prefersReducedMotion: true,
    viewportWidth: 1440,
    hardwareConcurrency: 12,
    deviceMemory: 16,
    saveData: false,
  });
  assert.equal(reduced.liteMode, true);
  assert.equal(reduced.reducedMotion, true);
  assert.ok(reduced.reasons.includes('prefers-reduced-motion'));

  const lowPower = detectDeviceProfile({
    prefersReducedMotion: false,
    viewportWidth: 1280,
    hardwareConcurrency: 4,
    deviceMemory: 4,
    saveData: true,
  });
  assert.equal(lowPower.liteMode, true);
  assert.ok(lowPower.reasons.includes('low-cpu'));
  assert.ok(lowPower.reasons.includes('low-memory'));
  assert.ok(lowPower.reasons.includes('save-data'));
});
