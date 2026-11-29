// client/src/utils/readTime.js
import { stripHtml } from './sanitize';

const TECHNICAL_WPM = 130; // Technical / bilingual posts read slower than light prose
const CODE_BLOCK_MINUTES = 0.5;
const TRUNCATE_CHARS = 280;

export const estimateReadTime = (html = '') => {
  const raw = String(html || '');
  const plainText = stripHtml(raw);
  const words = plainText.split(/\s+/).filter(Boolean).length;
  const codeBlocks = (raw.match(/<pre\b/gi) || []).length;

  const minutes = Math.max(1, Math.ceil(words / TECHNICAL_WPM + codeBlocks * CODE_BLOCK_MINUTES));
  return {
    minutes,
    words,
    isTruncated: plainText.length > TRUNCATE_CHARS,
    isLongRead: minutes >= 2,
  };
};