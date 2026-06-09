import { readdirSync } from 'fs';
import { join, resolve, dirname, extname } from 'path';
import { extractImports } from './parse.js';

const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage', '.turbo']);

function* walkDir(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isDirectory() && !SKIP_DIRS.has(entry.name)) {
      yield* walkDir(join(dir, entry.name));
    } else if (entry.isFile() && EXTENSIONS.has(extname(entry.name))) {
      yield join(dir, entry.name);
    }
  }
}

function resolveImport(importPath, fromFile, fileSet) {
  if (!importPath.startsWith('.')) return null; // skip external packages
  const base = resolve(dirname(fromFile), importPath);
  if (fileSet.has(base)) return base;
  for (const ext of EXTENSIONS) {
    const p = base + ext;
    if (fileSet.has(p)) return p;
  }
  for (const ext of EXTENSIONS) {
    const p = join(base, 'index' + ext);
    if (fileSet.has(p)) return p;
  }
  return null;
}

/**
 * Scan rootDir, parse all JS/TS files, and return:
 *   importGraph  Map<file, Set<file>>  A→B means A imports B
 *   reverseGraph Map<file, Set<file>>  B→A means B is imported by A
 *   files        string[]              all discovered file paths
 */
export function buildGraph(rootDir) {
  const files = [...walkDir(rootDir)];
  const fileSet = new Set(files);
  const importGraph = new Map();
  const reverseGraph = new Map();

  for (const f of files) {
    importGraph.set(f, new Set());
    reverseGraph.set(f, new Set());
  }

  for (const f of files) {
    for (const imp of extractImports(f)) {
      const target = resolveImport(imp, f, fileSet);
      if (target && importGraph.has(target)) {
        importGraph.get(f).add(target);
        reverseGraph.get(target).add(f);
      }
    }
  }

  return { importGraph, reverseGraph, files };
}
