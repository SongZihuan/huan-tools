export type PageRangeResult =
  | {
      readonly ok: true;
      readonly pages: readonly number[];
      readonly repeated: boolean;
      readonly token: string;
    }
  | { readonly ok: false; readonly reason: 'invalid' | 'out-of-range' };

export function splitFileName(sourceName: string, token: string): string {
  const stem = sourceName.replace(/\.pdf$/i, '') || 'split';
  return `${stem}-p${token.replace(/,/g, '-')}.pdf`;
}

export function normalizeRangeInput(input: string): string {
  return input
    .replace(/[，、]/g, ',')
    .replace(/[－—–~～]/g, '-')
    .replace(/\s+/g, '');
}

export function parsePageRanges(
  input: string,
  pageCount: number,
): PageRangeResult {
  const token = normalizeRangeInput(input);
  const parts = token.split(',').filter(Boolean);
  if (parts.length === 0) return { ok: false, reason: 'invalid' };
  const pages: number[] = [];
  const seen = new Set<number>();
  let repeated = false;
  for (const part of parts) {
    const parsed = parsePart(part, pageCount);
    if (!parsed.ok) return parsed;
    for (const page of parsed.pages) {
      if (seen.has(page)) repeated = true;
      else {
        seen.add(page);
        pages.push(page);
      }
    }
  }
  return { ok: true, pages, repeated, token };
}

function parsePart(
  part: string,
  pageCount: number,
):
  | { readonly ok: true; readonly pages: readonly number[] }
  | { readonly ok: false; readonly reason: 'invalid' | 'out-of-range' } {
  const matched = /^(\d+)(?:-(\d+))?$/.exec(part);
  if (!matched) return { ok: false, reason: 'invalid' };
  const start = Number(matched[1]);
  const end = matched[2] === undefined ? start : Number(matched[2]);
  if (start < 1 || end < start) return { ok: false, reason: 'invalid' };
  if (end > pageCount) return { ok: false, reason: 'out-of-range' };
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return { ok: true, pages };
}
