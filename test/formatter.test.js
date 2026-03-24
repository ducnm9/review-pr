import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'path';
import { readFileSync, existsSync, rmSync } from 'fs';
import { formatReview } from '../src/formatter.js';

const OUTPUT_DIR = process.env.TMPDIR || '/private/tmp/claude-501';

describe('formatReview', () => {
  it('should generate markdown with severity sections', () => {
    const issues = [
      { file: 'auth.js', issue: 'Plain text password', severity: 'high', suggestion: 'Use bcrypt' },
      { file: 'api.js', issue: 'Missing rate limit', severity: 'medium', suggestion: 'Add rate limiter' },
      { file: 'utils.js', issue: 'Unused import', severity: 'low', suggestion: 'Remove it' },
    ];

    const outPath = resolve(OUTPUT_DIR, `test-review-${Date.now()}.md`);
    const content = formatReview(issues, outPath);

    assert.ok(content.includes('# AI Code Review'));
    assert.ok(content.includes('## High'));
    assert.ok(content.includes('## Medium'));
    assert.ok(content.includes('## Low'));
    assert.ok(content.includes('**[auth.js]**'));
    assert.ok(content.includes('Fix: Use bcrypt'));

    // Cleanup
    if (existsSync(outPath)) rmSync(outPath);
  });

  it('should handle no issues', () => {
    const outPath = resolve(OUTPUT_DIR, `test-review-empty-${Date.now()}.md`);
    const content = formatReview([], outPath);

    assert.ok(content.includes('No issues found'));

    if (existsSync(outPath)) rmSync(outPath);
  });

  it('should skip empty severity sections', () => {
    const issues = [
      { file: 'a.js', issue: 'Bug', severity: 'high', suggestion: 'Fix' },
    ];

    const outPath = resolve(OUTPUT_DIR, `test-review-partial-${Date.now()}.md`);
    const content = formatReview(issues, outPath);

    assert.ok(content.includes('## High'));
    assert.ok(!content.includes('## Medium'));
    assert.ok(!content.includes('## Low'));

    if (existsSync(outPath)) rmSync(outPath);
  });

  it('should write file to disk', () => {
    const outPath = resolve(OUTPUT_DIR, `test-review-disk-${Date.now()}.md`);
    formatReview([{ file: 'x.js', issue: 'test', severity: 'low', suggestion: '' }], outPath);

    assert.ok(existsSync(outPath));
    const disk = readFileSync(outPath, 'utf-8');
    assert.ok(disk.includes('AI Code Review'));

    rmSync(outPath);
  });
});
