import Anthropic from '@anthropic-ai/sdk';

const SYSTEM_PROMPT = `You are a senior code reviewer. Analyze the given diff and return a JSON array of issues found.

Focus on:
- Logic bugs and edge cases
- Performance problems
- Security vulnerabilities
- Violation of project rules (if context provided)
- Code quality issues

Return ONLY valid JSON in this exact format, no markdown fences:
[
  {
    "file": "filename",
    "issue": "description of the issue",
    "severity": "low|medium|high",
    "suggestion": "how to fix it"
  }
]

If no issues found, return an empty array: []`;

/**
 * Review a single chunk using Claude API.
 */
async function reviewChunk(client, chunk, projectContext, mode) {
  const userMessage = [
    projectContext ? `## Project Context\n${projectContext}\n` : '',
    `## File: ${chunk.filename}`,
    '## Diff:',
    '```',
    chunk.content,
    '```',
    mode === 'deep' ? '\nPerform a DEEP review — check every edge case, race condition, and security concern.' : '',
  ].filter(Boolean).join('\n');

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
  });

  const text = response.content[0]?.text || '[]';

  try {
    return JSON.parse(text);
  } catch {
    // Retry: extract JSON from response if wrapped in markdown
    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]);
    }
    console.warn(`Warning: Failed to parse AI response for ${chunk.filename}`);
    return [];
  }
}

/**
 * Review all chunks with concurrency control.
 */
export async function reviewAll(chunks, projectContext, config) {
  const client = new Anthropic();
  const { concurrency = 3, mode = 'normal' } = config;
  const results = [];

  // Process in batches
  for (let i = 0; i < chunks.length; i += concurrency) {
    const batch = chunks.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map(chunk => reviewChunk(client, chunk, projectContext, mode))
    );
    results.push(...batchResults.flat());
  }

  return results;
}
