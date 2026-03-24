import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parseDiff } from '../src/parseDiff.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('parseDiff', () => {
  const sampleDiff = readFileSync(resolve(__dirname, 'fixtures/sample.diff'), 'utf-8');

  it('should parse files from diff', () => {
    const files = parseDiff(sampleDiff);
    // Binary file (image.png) should be excluded
    const filenames = files.map(f => f.filename);
    assert.ok(filenames.includes('src/auth.js'));
    assert.ok(filenames.includes('src/utils.js'));
    assert.ok(filenames.includes('README.md'));
    assert.ok(!filenames.includes('image.png'));
  });

  it('should count additions and deletions', () => {
    const files = parseDiff(sampleDiff);
    const auth = files.find(f => f.filename === 'src/auth.js');
    assert.ok(auth.additions > 0);
    assert.ok(auth.deletions === 0);

    const utils = files.find(f => f.filename === 'src/utils.js');
    assert.ok(utils.additions > 0);
    assert.ok(utils.deletions > 0);
  });

  it('should extract hunks', () => {
    const files = parseDiff(sampleDiff);
    const auth = files.find(f => f.filename === 'src/auth.js');
    assert.equal(auth.hunks.length, 2);
  });

  it('should filter out binary files', () => {
    const files = parseDiff(sampleDiff);
    assert.ok(files.every(f => !f.binary));
  });

  it('should handle empty diff', () => {
    const files = parseDiff('');
    assert.deepEqual(files, []);
  });
});
