export const READING_WORDS_PER_MINUTE = 400;

export type TextStats = {
  readonly words: number;
  readonly characters: number;
  readonly lines: number;
  readonly paragraphs: number;
  readonly readingMinutes: number;
};

const HAN = /\p{Script=Han}/u;
const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;

/** 统一换行后统计字数、字符、行、段落和阅读分钟。 */
export function countText(text: string): TextStats {
  const normalized = normalizeNewlines(text);
  const words =
    [...normalized].filter((char) => HAN.test(char)).length +
    (normalized.replace(/\p{Script=Han}/gu, ' ').match(WORD)?.length ?? 0);
  return {
    words,
    characters: [...normalized].length,
    lines: normalized.length === 0 ? 0 : normalized.split('\n').length,
    paragraphs: countParagraphs(normalized),
    readingMinutes:
      words === 0
        ? 0
        : Math.max(1, Math.ceil(words / READING_WORDS_PER_MINUTE)),
  };
}

export function normalizeNewlines(text: string): string {
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function countParagraphs(text: string): number {
  if (text.trim().length === 0) return 0;
  return text.split(/\n\s*\n/).filter((part) => part.trim().length > 0).length;
}
