import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { aggregate } from '../src/aggregator.js';

describe('aggregate', () => {
  it('should remove duplicates', () => {
    const issues = [
      { file: 'a.js', issue: 'Missing null check', severity: 'high', suggestion: 'Add check' },
      { file: 'a.js', issue: 'Missing null check', severity: 'high', suggestion: 'Add check' },
      { file: 'b.js', issue: 'SQL injection', severity: 'high', suggestion: 'Use parameterized query' },
    ];

    const result = aggregate(issues);
    assert.equal(result.length, 2);
  });

  it('should normalize invalid severity to medium', () => {
    const issues = [
      { file: 'a.js', issue: 'Some issue', severity: 'critical', suggestion: '' },
      { file: 'b.js', issue: 'Other issue', severity: 'info', suggestion: '' },
    ];

    const result = aggregate(issues);
    assert.ok(result.every(r => r.severity === 'medium'));
  });

  it('should sort by severity: high → medium → low', () => {
    const issues = [
      { file: 'a.js', issue: 'Low issue', severity: 'low', suggestion: '' },
      { file: 'b.js', issue: 'High issue', severity: 'high', suggestion: '' },
      { file: 'c.js', issue: 'Medium issue', severity: 'medium', suggestion: '' },
    ];

    const result = aggregate(issues);
    assert.equal(result[0].severity, 'high');
    assert.equal(result[1].severity, 'medium');
    assert.equal(result[2].severity, 'low');
  });

  it('should skip issues without file or issue field', () => {
    const issues = [
      { file: '', issue: 'No file', severity: 'low', suggestion: '' },
      { file: 'a.js', issue: '', severity: 'low', suggestion: '' },
      { file: 'a.js', issue: 'Valid', severity: 'low', suggestion: '' },
    ];

    const result = aggregate(issues);
    assert.equal(result.length, 1);
  });

  it('should handle empty input', () => {
    assert.deepEqual(aggregate([]), []);
  });
});
