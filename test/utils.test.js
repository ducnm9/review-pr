import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { minimatch } from '../src/utils.js';

describe('minimatch', () => {
  it('should match *.md pattern', () => {
    assert.ok(minimatch('README.md', '*.md'));
    assert.ok(minimatch('docs/guide.md', '*.md'));
    assert.ok(!minimatch('README.txt', '*.md'));
  });

  it('should match *.json pattern', () => {
    assert.ok(minimatch('package.json', '*.json'));
    assert.ok(!minimatch('package.js', '*.json'));
  });

  it('should match ** glob pattern', () => {
    assert.ok(minimatch('src/deep/file.js', '**/*.js'));
  });

  it('should match exact filename', () => {
    assert.ok(minimatch('package-lock.json', 'package-lock.json'));
  });

  it('should match *.lock pattern', () => {
    assert.ok(minimatch('package-lock.json', '*.json'));
    assert.ok(minimatch('yarn.lock', '*.lock'));
  });
});
