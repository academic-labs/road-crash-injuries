/**
 * utils/text.js
 * Small text helpers for charts.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: reviewed by K
 */

/** Split a label into lines of at most maxChars characters, breaking at spaces. */
export function wrapLines(text, maxChars) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(' ')) {
    if (line && (line + ' ' + word).length > maxChars) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}
