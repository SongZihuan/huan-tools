export type PageRangeResult =
  | { readonly ok: true; readonly pages: readonly number[] }
  | { readonly ok: false; readonly reason: 'invalid' | 'out-of-range' };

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
  const parts = normalizeRangeInput(input).split(',').filter(Boolean);
  if (parts.length === 0) return { ok: false, reason: 'invalid' };
  const pages: number[] = [];
  for (const part of parts) {
    const parsed = parsePart(part, pageCount);
    if (!parsed.ok) return parsed;
    pages.push(...parsed.pages);
  }
  return { ok: true, pages };
}

function parsePart(part: string, pageCount: number): PageRangeResult {
  const matched = /^(\d+)(?:-(\d+))?$/.exec(part);
  if (!matched) return { ok: false, reason: 'invalid' };
  const start = Number(matched[1]);
  const end = matched[2] === undefined ? start : Number(matched[2]);
  if (start < 1 || end < start) return { ok: false, reason: 'invalid' };
  if (end > pageCount) return { ok: false, reason: 'out-of-range' };
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return { ok: true, pages };
}
