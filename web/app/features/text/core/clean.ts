import { normalizeNewlines } from './stats.ts';

export const cleanActions = [
  'spaces',
  'blankLines',
  'newlines',
  'toHalf',
  'toFull',
  'upper',
  'lower',
] as const;

export type CleanAction = (typeof cleanActions)[number];

const CLEANERS: Record<CleanAction, (text: string) => string> = {
  spaces: (text) =>
    lines(text)
      .map((line) =>
        line.replace(/[^\S\n]{2,}/g, ' ').replace(/^[ \t]+|[ \t]+$/g, ''),
      )
      .join('\n'),
  blankLines: (text) => compressBlankLines(text),
  newlines: (text) => normalizeNewlines(text).replace(/\n{3,}/g, '\n\n'),
  toHalf: (text) => mapWidth(text, true),
  toFull: (text) => mapWidth(text, false),
  upper: (text) => text.toUpperCase(),
  lower: (text) => text.toLowerCase(),
};

/** 按指定规则清理文本。不改未点名的字符。 */
export function cleanText(text: string, action: CleanAction): string {
  return CLEANERS[action](text);
}

function lines(text: string): string[] {
  return normalizeNewlines(text).split('\n');
}

function compressBlankLines(text: string): string {
  const normalized = normalizeNewlines(text);
  const endsWithNewline = normalized.endsWith('\n');
  const source = lines(normalized);
  const body = endsWithNewline ? source.slice(0, -1) : source;
  const kept: string[] = [];
  let previousBlank = false;
  for (const line of body) {
    const blank = line.trim().length === 0;
    if (blank) {
      if (!previousBlank) kept.push('');
      previousBlank = true;
      continue;
    }
    kept.push(line);
    previousBlank = false;
  }
  const joined = kept.join('\n');
  return endsWithNewline ? `${joined}\n` : joined;
}

function mapWidth(text: string, toHalf: boolean): string {
  return [...text]
    .map((char) => convertWidth(char.codePointAt(0) ?? 0, toHalf) ?? char)
    .join('');
}

function convertWidth(code: number, toHalf: boolean): string | null {
  if (toHalf && code === 0x3000) return ' ';
  if (toHalf && code >= 0xff01 && code <= 0xff5e) {
    return String.fromCodePoint(code - 0xfee0);
  }
  if (!toHalf && code === 0x20) return '\u3000';
  if (!toHalf && code >= 0x21 && code <= 0x7e) {
    return String.fromCodePoint(code + 0xfee0);
  }
  return null;
}
