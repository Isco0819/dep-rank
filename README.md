# dep-rank

PageRank-based dependency criticality analyzer for TypeScript/JavaScript projects.

Parses all imports with `@typescript-eslint/typescript-estree`, builds a directed dependency graph, runs power-iteration PageRank, and computes reverse-reachability (blast radius) for every file.

## Install

```bash
npm install
```

## CLI usage

Run from inside your JS/TS project (must be a git repo):

```bash
# Check a single file
node /path/to/dep-rank/src/cli.js check src/utils.ts

# Top 10 most critical files
node /path/to/dep-rank/src/cli.js rank

# Top 20, different project root
node /path/to/dep-rank/src/cli.js rank --root /your/project --top 20
```

Or install globally / via npx:

```bash
npm install -g dep-rank   # adds `dep-rank` to PATH
dep-rank check src/utils.ts
dep-rank rank --top 5
```

### Output: `check`

```json
{
  "filePath": "src/utils.ts",
  "pageRankScore": 0.089100,
  "blastRadius": 8,
  "top5Downstream": [
    "src/helpers.ts",
    "src/validators.ts",
    "src/formatters.ts",
    "src/handlers.ts",
    "src/api.ts"
  ]
}
```

- **pageRankScore** — higher means more files (transitively) depend on this file
- **blastRadius** — count of files that would be affected if this file changed
- **top5Downstream** — the highest-ranked affected files (sorted by their own PageRank)

### Output: `rank`

```json
{
  "totalFiles": 42,
  "rankings": [
    { "filePath": "src/utils.ts", "pageRankScore": 0.089, "blastRadius": 8 },
    ...
  ]
}
```

## MCP server usage

Add to your Claude Desktop `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "dep-rank": {
      "command": "node",
      "args": ["/absolute/path/to/dep-rank/src/mcp-server.js"],
      "env": {
        "DEP_RANK_ROOT": "/absolute/path/to/your/project"
      }
    }
  }
}
```

Exposed tools:

| Tool | Input | Description |
|---|---|---|
| `check_criticality` | `filePath: string` | Score + blast radius + top-5 downstream |
| `rank_files` | `topN?: number` | Top N files by PageRank |

## Demo mode

When run **outside a git repository** (e.g. `/tmp`), hardcoded scores are returned for `src/index.ts`, `src/utils.ts`, and `src/config.ts`. Any other path returns a generic stub. Results include `"_isDemo": true`.

## Environment variable

| Variable | Default | Description |
|---|---|---|
| `DEP_RANK_ROOT` | `process.cwd()` | Project root for the MCP server |
