#!/usr/bin/env node

import { fetchDiff } from '../src/fetchDiff.js';
import { parseDiff } from '../src/parseDiff.js';
import { chunkFiles } from '../src/chunk.js';
import { loadContext } from '../src/contextLoader.js';
import { reviewAll } from '../src/review.js';
import { aggregate } from '../src/aggregator.js';
import { formatReview } from '../src/formatter.js';
import { loadConfig } from '../src/config.js';
import { execSync } from 'child_process';

const args = process.argv.slice(2);
const prNumber = args.find(a => !a.startsWith('--'));
const flags = new Set(args.filter(a => a.startsWith('--')));

if (!prNumber) {
  console.error('Usage: review-pr <PR_NUMBER> [--deep] [--comment]');
  process.exit(1);
}

const isDeep = flags.has('--deep');
const isComment = flags.has('--comment');

async function main() {
  const config = loadConfig();
  if (isDeep) config.mode = 'deep';

  console.log(`Fetching diff for PR #${prNumber}...`);
  const rawDiff = fetchDiff(prNumber);

  console.log('Parsing diff...');
  const files = parseDiff(rawDiff);
  console.log(`Found ${files.length} changed file(s)`);

  console.log('Chunking files...');
  const chunks = chunkFiles(files, config);
  console.log(`Created ${chunks.length} chunk(s) for review`);

  console.log('Loading project context...');
  const context = loadContext();

  console.log(`Reviewing with Claude (mode: ${config.mode})...`);
  const rawIssues = await reviewAll(chunks, context, config);

  console.log('Aggregating results...');
  const issues = aggregate(rawIssues);

  console.log('Generating review.md...');
  const output = formatReview(issues);

  console.log(`\nReview complete! Found ${issues.length} issue(s).\n`);
  console.log(output);

  if (isComment) {
    console.log('Posting comment to PR...');
    execSync(`gh pr comment ${Number(prNumber)} -F review.md`, { stdio: 'inherit' });
    console.log('Comment posted!');
  }
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
