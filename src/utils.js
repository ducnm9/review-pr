/**
 * Simple glob/minimatch for patterns like "*.md", "*.json", "src/**"
 * Supports: * (any chars except /), ** (any path), exact match
 */
export function minimatch(filepath, pattern) {
  const regex = pattern
    .replace(/\./g, '\\.')
    .replace(/\*\*/g, '{{GLOBSTAR}}')
    .replace(/\*/g, '[^/]*')
    .replace(/\{\{GLOBSTAR\}\}/g, '.*');
  return new RegExp(`^${regex}$`).test(filepath) ||
    new RegExp(`(^|/)${regex}$`).test(filepath);
}
