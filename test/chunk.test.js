import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { parseDiff } from '../src/parseDiff.js';
import { chunkFiles } from '../src/chunk.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('chunkFiles', () => {
  it('should keep small files as single chunk', () => {
    const diff = readFileSync(resolve(__dirname, 'fixtures/sample.diff'), 'utf-8');
    const files = parseDiff(diff);
    const chunks = chunkFiles(files, { maxChunkLines: 300 });

    // Each small file should be one chunk
    const authChunks = chunks.filter(c => c.filename === 'src/auth.js');
    assert.equal(authChunks.length, 1);
  });

  it('should filter ignored files', () => {
    const diff = readFileSync(resolve(__dirname, 'fixtures/sample.diff'), 'utf-8');
    const files = parseDiff(diff);
    const chunks = chunkFiles(files, { ignore: ['*.md'], maxChunkLines: 300 });

    assert.ok(!chunks.some(c => c.filename === 'README.md'));
  });

  it('should prioritize files matching priority patterns', () => {
    const diff = readFileSync(resolve(__dirname, 'fixtures/sample.diff'), 'utf-8');
    const files = parseDiff(diff);
    const chunks = chunkFiles(files, { priority: ['auth'], maxChunkLines: 300 });

    assert.equal(chunks[0].filename, 'src/auth.js');
  });

  it('should split large files by hunks', () => {
    const diff = readFileSync(resolve(__dirname, 'fixtures/large.diff'), 'utf-8');
    const files = parseDiff(diff);
    // Use very small maxChunkLines to force splitting
    const chunks = chunkFiles(files, { maxChunkLines: 5 });

    assert.ok(chunks.length > 1);
    assert.ok(chunks.every(c => c.filename === 'src/bigfile.js'));
  });

  it('should handle empty input', () => {
    const chunks = chunkFiles([], { maxChunkLines: 300 });
    assert.deepEqual(chunks, []);
  });
});
