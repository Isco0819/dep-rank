/**
 * Power-iteration PageRank on the import graph.
 *
 * Edge semantics: A→B means A imports B.
 * Score[B] = sum over all A that import B of Score[A] / outdegree(A)
 * → files imported by many (high-scoring) files rank higher.
 */
export function pageRank(importGraph, files, { damping = 0.85, iterations = 50 } = {}) {
  const n = files.length;
  if (n === 0) return new Map();

  const outDeg = new Map(files.map(f => [f, importGraph.get(f)?.size ?? 0]));

  // Build incomers[v] = list of files that directly import v
  const incomers = new Map(files.map(f => [f, []]));
  for (const [u, targets] of importGraph) {
    for (const v of targets) {
      if (incomers.has(v)) incomers.get(v).push(u);
    }
  }

  let scores = new Map(files.map(f => [f, 1 / n]));

  for (let iter = 0; iter < iterations; iter++) {
    // Dangling nodes (no outgoing imports) spread their rank uniformly
    let danglingMass = 0;
    for (const f of files) {
      if (outDeg.get(f) === 0) danglingMass += scores.get(f);
    }

    const next = new Map();
    for (const v of files) {
      let linkScore = 0;
      for (const u of incomers.get(v)) {
        linkScore += scores.get(u) / outDeg.get(u);
      }
      next.set(v, (1 - damping) / n + damping * (linkScore + danglingMass / n));
    }
    scores = next;
  }

  return scores;
}
