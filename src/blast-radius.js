/**
 * BFS on the reverseGraph to find all files that transitively depend on `file`.
 * Returns a Set of file paths (the `file` itself is excluded).
 *
 * reverseGraph: B→A means B is imported by A
 * → traversal finds every file that would break if `file` changes.
 */
export function blastRadius(file, reverseGraph) {
  const visited = new Set();
  const queue = [file];

  while (queue.length) {
    const curr = queue.shift();
    if (visited.has(curr)) continue;
    visited.add(curr);
    for (const parent of (reverseGraph.get(curr) ?? [])) {
      if (!visited.has(parent)) queue.push(parent);
    }
  }

  visited.delete(file);
  return visited;
}
