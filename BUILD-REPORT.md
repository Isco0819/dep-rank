# BUILD REPORT — dep-rank v0.1.0

## What was built

A Node.js ESM tool that:

1. **Walks a JS/TS project** recursively, skipping `node_modules`, `dist`, `.git`, etc.
2. **Parses imports** from every `.ts/.tsx/.js/.jsx/.mjs/.cjs` file using `@typescript-eslint/typescript-estree` (handles `import`, `export … from`, `require()`, dynamic `import()`).
3. **Builds a directed graph** — edge A→B means A imports B. Relative imports only; external packages are ignored.
4. **Runs power-iteration PageRank** (d=0.85, 50 iterations, dangling-node correction) to score each file by how many other files (transitively) depend on it.
5. **Computes blast radius** via BFS on the reverse graph — count of files that would be affected if the queried file changed.
6. **Exposes two interfaces:**
   - CLI (`dep-rank check <file>` / `dep-rank rank`) via `commander`
   - MCP server (`check_criticality`, `rank_files`) via `@modelcontextprotocol/sdk`
7. **Stub/demo mode** — returns hardcoded scores for 3 files when run outside a git repo, with `_isDemo: true` flag.

## Files created

```
dep-rank/
├── package.json
├── README.md
├── BUILD-REPORT.md
└── src/
    ├── parse.js          extract imports from one file
    ├── graph.js          recursive dir walk + resolve imports → adjacency maps
    ├── pagerank.js       power-iteration PageRank
    ├── blast-radius.js   BFS reverse-reachability
    ├── analyzer.js       orchestrates above; stub fallback
    ├── stub.js           hardcoded demo data for 3 files
    ├── cli.js            Commander CLI (bin entry)
    └── mcp-server.js     MCP stdio server (bin entry)
```

## How to run

```bash
# In the dep-rank directory:
npm install

# CLI — analyzes the dep-rank project itself (it's inside a git repo)
node src/cli.js rank
node src/cli.js check src/parse.js

# Stub mode (outside any git repo)
cd /tmp && node /path/to/dep-rank/src/cli.js check src/utils.ts

# MCP server (set DEP_RANK_ROOT to your target project)
DEP_RANK_ROOT=/your/project node src/mcp-server.js
```

## Known limitations

1. **No TypeScript path aliases** — `@/components/Foo` style imports are not resolved (treated as external).
2. **No barrel-file optimization** — re-exports are followed if they resolve to a local file, but `export * from` chains are traversed only one level per file visit.
3. **`rankAll` blast radius is O(N·E)** — blast radius is computed per top-N file, not all N files, so it's acceptable for typical projects but slow on monorepos with thousands of files.
4. **No caching** — every CLI invocation re-parses the whole project. A watch mode or build artifact would be needed for large codebases.
5. **MCP server project root is fixed at startup** — changing it requires restarting the server.
6. **No `tsconfig.json` path resolution** — relies on file-system probing only.
