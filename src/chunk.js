import { minimatch } from './utils.js';

/**
 * Filter ignored files, prioritize, and chunk large diffs.
 *
 * Returns: [{ filename, content }]
 */
export function chunkFiles(files, config) {
  const { ignore = [], priority = [], maxChunkLines = 300 } = config;

  // Filter ignored
  let filtered = files.filter(f => !ignore.some(pattern => minimatch(f.filename, pattern)));

  // Sort: priority files first
  filtered.sort((a, b) => {
    const aP = priority.some(p => a.filename.includes(p)) ? 0 : 1;
    const bP = priority.some(p => b.filename.includes(p)) ? 0 : 1;
    return aP - bP;
  });

  const chunks = [];

  for (const file of filtered) {
    const fullContent = file.hunks.join('\n');
    const lineCount = fullContent.split('\n').length;

    if (lineCount <= maxChunkLines) {
      chunks.push({ filename: file.filename, content: fullContent });
    } else {
      // Split by hunks into groups that fit within maxChunkLines
      let group = [];
      let groupLines = 0;

      for (const hunk of file.hunks) {
        const hunkLines = hunk.split('\n').length;

        if (groupLines + hunkLines > maxChunkLines && group.length > 0) {
          chunks.push({ filename: file.filename, content: group.join('\n') });
          group = [];
          groupLines = 0;
        }

        group.push(hunk);
        groupLines += hunkLines;
      }

      if (group.length > 0) {
        chunks.push({ filename: file.filename, content: group.join('\n') });
      }
    }
  }

  return chunks;
}
