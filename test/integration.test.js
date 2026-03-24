import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parseDiff } from '../src/parseDiff.js';
import { chunkFiles } from '../src/chunk.js';
import { aggregate } from '../src/aggregator.js';
import { formatReview } from '../src/formatter.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.TMPDIR || '/private/tmp/claude-501';

describe('integration: full pipeline (without API call)', () => {
  it('should process diff → parse → chunk → aggregate → format', () => {
    // 1. Parse diff
    const rawDiff = readFileSync(resolve(__dirname, 'fixtures/sample.diff'), 'utf-8');
    const files = parseDiff(rawDiff);
    assert.ok(files.length > 0);

    // 2. Chunk
    const config = { ignore: ['*.md'], priority: ['auth'], maxChunkLines: 300 };
    const chunks = chunkFiles(files, config);
    assert.ok(chunks.length > 0);
    assert.ok(!chunks.some(c => c.filename.endsWith('.md')));

    // 3. Simulate AI response
    const mockIssues = [
      { file: 'src/auth.js', issue: 'Plain text password comparison', severity: 'high', suggestion: 'Use bcrypt.compare()' },
      { file: 'src/auth.js', issue: 'Token uses btoa which is insecure', severity: 'high', suggestion: 'Use crypto.randomUUID() or JWT' },
      { file: 'src/auth.js', issue: 'Plain text password comparison', severity: 'high', suggestion: 'Use bcrypt' }, // duplicate
      { file: 'src/utils.js', issue: 'No input validation in formatDate', severity: 'low', suggestion: 'Check for invalid date' },
    ];

    // 4. Aggregate
    const issues = aggregate(mockIssues);
    assert.equal(issues.length, 3); // 1 duplicate removed

    // 5. Format
    const outPath = resolve(OUTPUT_DIR, `test-integration-${Date.now()}.md`);
    const output = formatReview(issues, outPath);

    assert.ok(output.includes('# AI Code Review'));
    assert.ok(output.includes('## High'));
    assert.ok(output.includes('src/auth.js'));
    assert.ok(output.includes('bcrypt'));

    // Cleanup
    if (existsSync(outPath)) rmSync(outPath);
  });

  it('should handle diff with all files ignored', () => {
    const rawDiff = readFileSync(resolve(__dirname, 'fixtures/sample.diff'), 'utf-8');
    const files = parseDiff(rawDiff);
    const chunks = chunkFiles(files, { ignore: ['*.js', '*.md'], maxChunkLines: 300 });

    assert.equal(chunks.length, 0);
  });
});
