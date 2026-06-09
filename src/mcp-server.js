#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { resolve } from 'path';
import { checkCriticality, rankAll } from './analyzer.js';

const ROOT = resolve(process.env.DEP_RANK_ROOT ?? process.cwd());

const server = new Server(
  { name: 'dep-rank', version: '0.1.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'check_criticality',
      description:
        'Returns the PageRank criticality score and blast-radius count for a file, ' +
        'plus the top-5 downstream files that would be affected if it changed.',
      inputSchema: {
        type: 'object',
        properties: {
          filePath: {
            type: 'string',
            description: 'File path relative to the project root (e.g. src/utils.ts)',
          },
        },
        required: ['filePath'],
      },
    },
    {
      name: 'rank_files',
      description: 'List the top N most critical files ranked by PageRank score.',
      inputSchema: {
        type: 'object',
        properties: {
          topN: {
            type: 'number',
            description: 'How many files to return (default: 10)',
          },
        },
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name === 'check_criticality') {
      const result = checkCriticality(args.filePath, ROOT);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
    if (name === 'rank_files') {
      const result = rankAll(ROOT, args.topN ?? 10);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
    throw new Error(`Unknown tool: ${name}`);
  } catch (err) {
    return {
      content: [{ type: 'text', text: `Error: ${err.message}` }],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
