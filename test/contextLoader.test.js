import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync, rmSync, existsSync } from 'fs';
import { resolve } from 'path';
import { loadContext } from '../src/contextLoader.js';

const TEST_DIR = resolve(process.env.TMPDIR || '/private/tmp/claude-501', 'context-test-' + Date.now());

describe('loadContext', () => {
  beforeEach(() => {
    mkdirSync(TEST_DIR, { recursive: true });
  });

  afterEach(() => {
    if (existsSync(TEST_DIR)) {
      rmSync(TEST_DIR, { recursive: true, force: true });
    }
  });

  it('should load agent.md first if exists', () => {
    writeFileSync(resolve(TEST_DIR, 'agent.md'), '# Rules\n- You must use TypeScript\n- Always add tests\n');
    writeFileSync(resolve(TEST_DIR, 'README.md'), '# Readme\nYou should read this\n');

    const ctx = loadContext(TEST_DIR);
    assert.ok(ctx.includes('[From agent.md]'));
    assert.ok(ctx.includes('must use TypeScript'));
  });

  it('should load .ai/agent.md if agent.md not found', () => {
    mkdirSync(resolve(TEST_DIR, '.ai'), { recursive: true });
    writeFileSync(resolve(TEST_DIR, '.ai/agent.md'), '# Guide\n- Must follow ESLint rules\n');

    const ctx = loadContext(TEST_DIR);
    assert.ok(ctx.includes('[From .ai/agent.md]'));
    assert.ok(ctx.includes('Must follow ESLint'));
  });

  it('should filter only relevant lines', () => {
    writeFileSync(resolve(TEST_DIR, 'CONTRIBUTING.md'), [
      '# Contributing',
      'This is a great project.',
      'We love open source.',
      '- You must write tests for all changes',
      '- Never push directly to main',
      'Thanks for contributing!',
    ].join('\n'));

    const ctx = loadContext(TEST_DIR);
    assert.ok(ctx.includes('must write tests'));
    assert.ok(ctx.includes('Never push'));
    assert.ok(!ctx.includes('great project'));
    assert.ok(!ctx.includes('Thanks for'));
  });

  it('should return empty string if no context files found', () => {
    const ctx = loadContext(TEST_DIR);
    assert.equal(ctx, '');
  });

  it('should truncate to max length', () => {
    const longRules = Array(500).fill('- You must follow this rule number X').join('\n');
    writeFileSync(resolve(TEST_DIR, 'agent.md'), longRules);

    const ctx = loadContext(TEST_DIR);
    // Should be truncated (2000 chars + header)
    assert.ok(ctx.length < 2100);
  });
});
