import test from 'node:test';
import assert from 'node:assert/strict';
import { cosineSimilarity, normalizeVector, rankBySimilarity } from './similarity';

test('cosineSimilarity returns 1 for identical vectors and 0 for orthogonal vectors', () => {
  assert.ok(Math.abs(cosineSimilarity([1, 2, 3], [1, 2, 3]) - 1) < 1e-9);
  assert.ok(Math.abs(cosineSimilarity([1, 0, 0], [0, 1, 0])) < 1e-9);
  assert.ok(Math.abs(cosineSimilarity([1, 0], [-1, 0]) - -1) < 1e-9);
});

test('cosineSimilarity safely handles empty or mismatched vectors', () => {
  assert.equal(cosineSimilarity([], []), 0);
  assert.equal(cosineSimilarity([1, 2], [1, 2, 3]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 1]), 0);
});

test('normalizeVector produces unit length vector', () => {
  const n = normalizeVector([3, 4]);
  assert.ok(Math.abs(n[0] - 0.6) < 1e-9);
  assert.ok(Math.abs(n[1] - 0.8) < 1e-9);
});

test('rankBySimilarity orders candidates by descending cosine score and respects topK', () => {
  const ranked = rankBySimilarity(
    [1, 0, 0],
    [
      { item: 'fern', embedding: [0, 1, 0] },
      { item: 'espresso', embedding: [0.95, 0.31, 0] },
      { item: 'steam', embedding: [0.5, 0.5, 0.7] },
    ],
    2
  );
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].item, 'espresso');
  assert.equal(ranked[1].item, 'steam');
  assert.ok(ranked[0].score > ranked[1].score);
});
