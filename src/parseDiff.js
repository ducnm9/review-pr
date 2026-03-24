/**
 * Parse unified diff into structured file objects.
 *
 * Returns: [{ filename, hunks: [string], additions, deletions }]
 */
export function parseDiff(rawDiff) {
  const files = [];
  const lines = rawDiff.split('\n');
  let current = null;
  let hunkBuf = [];

  function flushHunk() {
    if (hunkBuf.length && current) {
      current.hunks.push(hunkBuf.join('\n'));
      hunkBuf = [];
    }
  }

  function flushFile() {
    flushHunk();
    if (current) {
      files.push(current);
      current = null;
    }
  }

  for (const line of lines) {
    // New file header
    if (line.startsWith('diff --git')) {
      flushFile();
      const match = line.match(/diff --git a\/.+ b\/(.+)/);
      const filename = match ? match[1] : 'unknown';
      current = { filename, hunks: [], additions: 0, deletions: 0 };
      continue;
    }

    // Skip binary files
    if (line.startsWith('Binary files')) {
      if (current) current.binary = true;
      continue;
    }

    // Skip index/--- /+++ metadata
    if (line.startsWith('index ') || line.startsWith('---') || line.startsWith('+++')) {
      continue;
    }

    // Hunk header
    if (line.startsWith('@@')) {
      flushHunk();
      hunkBuf.push(line);
      continue;
    }

    if (!current) continue;

    // Count additions/deletions
    if (line.startsWith('+')) {
      current.additions++;
      hunkBuf.push(line);
    } else if (line.startsWith('-')) {
      current.deletions++;
      hunkBuf.push(line);
    } else {
      hunkBuf.push(line);
    }
  }

  flushFile();

  return files.filter(f => !f.binary);
}
