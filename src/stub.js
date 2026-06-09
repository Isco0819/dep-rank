// Demo data returned when run outside a git repository.
export const STUB_FILES = [
  {
    filePath: 'src/index.ts',
    pageRankScore: 0.142300,
    blastRadius: 12,
    top5Downstream: [
      'src/server.ts',
      'src/app.ts',
      'src/router.ts',
      'src/middleware.ts',
      'src/utils.ts',
    ],
  },
  {
    filePath: 'src/utils.ts',
    pageRankScore: 0.089100,
    blastRadius: 8,
    top5Downstream: [
      'src/helpers.ts',
      'src/validators.ts',
      'src/formatters.ts',
      'src/handlers.ts',
      'src/api.ts',
    ],
  },
  {
    filePath: 'src/config.ts',
    pageRankScore: 0.076300,
    blastRadius: 11,
    top5Downstream: [
      'src/database.ts',
      'src/logger.ts',
      'src/cache.ts',
      'src/queue.ts',
      'src/scheduler.ts',
    ],
  },
];

export function getStubResult(filePath) {
  const match = STUB_FILES.find(d => d.filePath === filePath);
  if (match) return { ...match, _isDemo: true };
  return {
    filePath,
    pageRankScore: 0.033000,
    blastRadius: 2,
    top5Downstream: ['src/main.ts', 'src/index.ts'],
    _isDemo: true,
    _note: 'Demo mode — run from inside a JS/TS project (git repo) for real analysis',
  };
}
