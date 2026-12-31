export type PageRangeResult =
  | {
      readonly ok: true;
      readonly pages: readonly number[];
      readonly repeated: boolean;
    }
  | { readonly ok: false; readonly reason: 'invalid' | 'out-of-range' };

export function splitFileName(
  sourceName: string,
  pages: readonly number[],
): string {
  const stem = sourceName.replace(/\.pdf$/i, '') || 'split';
  return `${stem}-p${formatPages(pages)}.pdf`;
}

function formatPages(pages: readonly number[]): string {
  const parts: string[] = [];
  let index = 0;
  while (index < pages.length) {
    const start = pages[index];
    if (start === undefined) break;
    let end = start;
    while (pages[index + 1] === end + 1) {
      index += 1;
      end += 1;
    }
    parts.push(start === end ? `${start}` : `${start}-${end}`);
    index += 1;
  }
  return parts.join(',');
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
  const parts = normalizeRangeInput(input).split(',').filter(Boolean);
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
  return { ok: true, pages, repeated };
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
