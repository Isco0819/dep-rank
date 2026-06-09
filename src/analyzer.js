import { execSync } from 'child_process';
import { resolve, relative } from 'path';
import { buildGraph } from './graph.js';
import { pageRank } from './pagerank.js';
import { blastRadius } from './blast-radius.js';
import { getStubResult, STUB_FILES } from './stub.js';

function hasGitRepo(dir) {
  try {
    execSync('git rev-parse --git-dir', { cwd: dir, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function analyzeProject(rootDir) {
  const { importGraph, reverseGraph, files } = buildGraph(rootDir);
  const scores = pageRank(importGraph, files);
  return { importGraph, reverseGraph, files, scores };
}

/**
 * Return criticality info for a single file.
 * Falls back to stub data when not inside a git repo.
 */
export function checkCriticality(filePath, rootDir) {
  if (!hasGitRepo(rootDir)) {
    return getStubResult(filePath);
  }

  const absPath = resolve(rootDir, filePath);
  const { reverseGraph, scores } = analyzeProject(rootDir);

  if (!scores.has(absPath)) {
    return {
      error: `File not found in project graph: ${filePath}`,
      tip: 'Check the path is relative to the project root and has a .ts/.js extension',
    };
  }

  const affected = blastRadius(absPath, reverseGraph);
  const top5 = [...affected]
    .sort((a, b) => (scores.get(b) ?? 0) - (scores.get(a) ?? 0))
    .slice(0, 5)
    .map(f => relative(rootDir, f));

  return {
    filePath: relative(rootDir, absPath),
    pageRankScore: +scores.get(absPath).toFixed(6),
    blastRadius: affected.size,
    top5Downstream: top5,
  };
}

/**
 * Return top N files ranked by PageRank score.
 * Falls back to stub data when not inside a git repo.
 */
export function rankAll(rootDir, topN = 10) {
  if (!hasGitRepo(rootDir)) {
    return { _isDemo: true, rankings: STUB_FILES };
  }

  const { reverseGraph, files, scores } = analyzeProject(rootDir);

  const topFiles = [...scores.entries()]
    .sort(([, a], [, b]) => b - a)
    .slice(0, topN);

  return {
    totalFiles: files.length,
    rankings: topFiles.map(([f, score]) => ({
      filePath: relative(rootDir, f),
      pageRankScore: +score.toFixed(6),
      blastRadius: blastRadius(f, reverseGraph).size,
    })),
  };
}
