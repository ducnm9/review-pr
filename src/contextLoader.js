import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const CONTEXT_FILES = [
  'agent.md',
  '.ai/agent.md',
  'CONTRIBUTING.md',
  'README.md',
];

const RELEVANT_KEYWORDS = /\b(must|should|always|never|convention|rule|require|avoid|prefer|enforce|forbidden|mandatory|standard)\b/i;

const MAX_CONTEXT_LENGTH = 2000;

/**
 * Load project context from well-known files.
 * Filters to only lines containing relevant conventions/rules.
 */
export function loadContext(cwd = process.cwd()) {
  for (const file of CONTEXT_FILES) {
    const filePath = resolve(cwd, file);
    if (!existsSync(filePath)) continue;

    const raw = readFileSync(filePath, 'utf-8');
    const lines = raw.split('\n');

    const relevant = [];
    let currentHeading = '';

    for (const line of lines) {
      if (line.startsWith('#')) {
        currentHeading = line;
        continue;
      }

      if (RELEVANT_KEYWORDS.test(line)) {
        if (currentHeading) {
          relevant.push(currentHeading);
          currentHeading = '';
        }
        relevant.push(line.trim());
      }
    }

    if (relevant.length === 0) continue;

    const context = relevant.join('\n').slice(0, MAX_CONTEXT_LENGTH);
    return `[From ${file}]\n${context}`;
  }

  return '';
}
