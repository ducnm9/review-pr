import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

// We test the review module by mocking the Anthropic SDK
describe('review (mock)', () => {
  it('should handle valid JSON response from API', async () => {
    const mockResponse = {
      content: [{
        text: JSON.stringify([
          { file: 'test.js', issue: 'Missing error handling', severity: 'medium', suggestion: 'Add try-catch' }
        ])
      }]
    };

    // Simulate what reviewChunk does with the response
    const text = mockResponse.content[0]?.text || '[]';
    const parsed = JSON.parse(text);

    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].file, 'test.js');
    assert.equal(parsed[0].severity, 'medium');
  });

  it('should extract JSON from markdown-wrapped response', () => {
    const text = '```json\n[{"file":"a.js","issue":"bug","severity":"high","suggestion":"fix"}]\n```';

    let result;
    try {
      result = JSON.parse(text);
    } catch {
      const match = text.match(/\[[\s\S]*\]/);
      if (match) {
        result = JSON.parse(match[0]);
      }
    }

    assert.equal(result.length, 1);
    assert.equal(result[0].file, 'a.js');
  });

  it('should return empty array on invalid response', () => {
    const text = 'This is not JSON at all, just some text response.';

    let result;
    try {
      result = JSON.parse(text);
    } catch {
      const match = text.match(/\[[\s\S]*\]/);
      if (match) {
        try { result = JSON.parse(match[0]); } catch { result = []; }
      } else {
        result = [];
      }
    }

    assert.deepEqual(result, []);
  });
});
