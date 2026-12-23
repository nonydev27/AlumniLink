const FENCED_CODE_BLOCK_RE = /```([a-zA-Z0-9_+#.-]+)?[ \t]*\r?\n([\s\S]*?)```|```([^`\n]+)```/g;

/**
 * Splits message text into ordinary text segments and fenced code block segments
 * without mutating or executing the underlying content.
 */
export function parseMessageSegments(text) {
  if (typeof text !== 'string' || text.length === 0) {
    return [];
  }

  const segments = [];
  let lastIndex = 0;
  let match;
  FENCED_CODE_BLOCK_RE.lastIndex = 0;

  while ((match = FENCED_CODE_BLOCK_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const rawText = text.slice(lastIndex, match.index).replace(/^\r?\n|\r?\n$/g, '');
      if (rawText.length > 0) {
        segments.push({ type: 'text', content: rawText });
      }
    }

    const isMultiline = match[2] !== undefined;
    const language = (match[1] || '').trim();
    const rawCode = isMultiline ? match[2].replace(/\r?\n$/, '') : match[3];
    segments.push({
      type: 'code',
      language,
      content: rawCode,
    });

    lastIndex = match.index + match[0].length;
  }

  if (segments.length === 0) {
    return [{ type: 'text', content: text }];
  }

  if (lastIndex < text.length) {
    const trailingText = text.slice(lastIndex).replace(/^\r?\n|\r?\n$/g, '');
    if (trailingText.length > 0) {
      segments.push({ type: 'text', content: trailingText });
    }
  }

  return segments;
}
