/**
 * Pure vector math & cosine similarity utilities for semantic/multimodal matching.
 */

export interface RankedItem<T> {
  item: T;
  score: number;
}

/**
 * Compute exact cosine similarity in [-1, 1] between two numeric vectors.
 * Returns 0 if dimensions mismatch or either vector has zero magnitude.
 */
export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0 || !Number.isFinite(denom)) return 0;
  return dot / denom;
}

/**
 * L2-normalize a numeric embedding vector.
 */
export function normalizeVector(vec: readonly number[]): number[] {
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) {
    normSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(normSq);
  if (norm === 0 || !Number.isFinite(norm)) return vec.map(() => 0);
  return vec.map((v) => v / norm);
}

/**
 * Rank candidate items against a query embedding vector by descending cosine similarity.
 */
export function rankBySimilarity<T>(
  queryEmbedding: readonly number[],
  candidates: ReadonlyArray<{ item: T; embedding: readonly number[] }>,
  topK = 6
): RankedItem<T>[] {
  const scored = candidates.map(({ item, embedding }) => ({
    item,
    score: cosineSimilarity(queryEmbedding, embedding),
  }));
  scored.sort((x, y) => y.score - x.score);
  return scored.slice(0, Math.max(1, topK));
}
