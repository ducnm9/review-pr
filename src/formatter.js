import { writeFileSync } from 'fs';
import { resolve } from 'path';

const SEVERITY_HEADER = {
  high: '## High',
  medium: '## Medium',
  low: '## Low',
};

/**
 * Format issues into markdown and write to review.md
 */
export function formatReview(issues, outputPath) {
  const filePath = outputPath || resolve(process.cwd(), 'review.md');

  if (issues.length === 0) {
    const content = '# AI Code Review\n\nNo issues found. The code looks good!\n';
    writeFileSync(filePath, content, 'utf-8');
    return content;
  }

  const groups = { high: [], medium: [], low: [] };
  for (const issue of issues) {
    groups[issue.severity].push(issue);
  }

  const lines = ['# AI Code Review\n'];

  for (const severity of ['high', 'medium', 'low']) {
    const items = groups[severity];
    if (items.length === 0) continue;

    lines.push(SEVERITY_HEADER[severity]);
    for (const item of items) {
      lines.push(`- **[${item.file}]** ${item.issue}`);
      if (item.suggestion) {
        lines.push(`  > Fix: ${item.suggestion}`);
      }
    }
    lines.push('');
  }

  const content = lines.join('\n');
  writeFileSync(filePath, content, 'utf-8');
  return content;
}
