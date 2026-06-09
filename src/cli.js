#!/usr/bin/env node
import { program } from 'commander';
import { resolve } from 'path';
import { checkCriticality, rankAll } from './analyzer.js';

program
  .name('dep-rank')
  .description('PageRank-based dependency criticality analyzer for JS/TS projects')
  .version('0.1.0');

program
  .command('check <file>')
  .description('Check the criticality score of a single file')
  .option('-r, --root <dir>', 'Project root directory', process.cwd())
  .action((file, opts) => {
    const result = checkCriticality(file, resolve(opts.root));
    console.log(JSON.stringify(result, null, 2));
  });

program
  .command('rank')
  .description('List the top N most critical files in the project')
  .option('-r, --root <dir>', 'Project root directory', process.cwd())
  .option('-n, --top <number>', 'Number of results to show', '10')
  .action((opts) => {
    const result = rankAll(resolve(opts.root), parseInt(opts.top, 10));
    console.log(JSON.stringify(result, null, 2));
  });

program.parse();
