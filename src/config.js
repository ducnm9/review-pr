import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const DEFAULTS = {
  ignore: [],
  priority: [],
  mode: 'normal',
  maxChunkLines: 300,
  concurrency: 3,
};

export function loadConfig(cwd = process.cwd()) {
  const configPath = resolve(cwd, 'review.config.json');

  if (!existsSync(configPath)) {
    return { ...DEFAULTS };
  }

  const raw = JSON.parse(readFileSync(configPath, 'utf-8'));
  return { ...DEFAULTS, ...raw };
}
