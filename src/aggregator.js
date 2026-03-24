const VALID_SEVERITIES = ['low', 'medium', 'high'];

/**
 * Deduplicate and normalize review issues.
 */
export function aggregate(issues) {
  const seen = new Set();
  const result = [];

  for (const issue of issues) {
    if (!issue.file || !issue.issue) continue;

    // Normalize severity
    const severity = VALID_SEVERITIES.includes(issue.severity)
      ? issue.severity
      : 'medium';

    // Dedup key: file + first 80 chars of issue (normalized)
    const key = `${issue.file}::${issue.issue.toLowerCase().trim().slice(0, 80)}`;

    if (seen.has(key)) continue;
    seen.add(key);

    result.push({
      file: issue.file,
      issue: issue.issue,
      severity,
      suggestion: issue.suggestion || '',
    });
  }

  // Sort: high → medium → low
  const order = { high: 0, medium: 1, low: 2 };
  result.sort((a, b) => order[a.severity] - order[b.severity]);

  return result;
}
