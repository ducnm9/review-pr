import { execSync } from 'child_process';

export function fetchDiff(prNumber) {
  if (!prNumber || isNaN(Number(prNumber))) {
    throw new Error(`Invalid PR number: ${prNumber}`);
  }

  const diff = execSync(`gh pr diff ${Number(prNumber)}`, {
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024,
  });

  if (!diff.trim()) {
    throw new Error(`Empty diff for PR #${prNumber}`);
  }

  return diff;
}
