export type PageRangeResult =
  | { readonly ok: true; readonly pages: readonly number[] }
  | { readonly ok: false; readonly reason: 'invalid' | 'out-of-range' };

/** 解析 1-3,5 这类页码。页码从 1 开始，结果保持书写顺序。 */
export function parsePageRanges(
  input: string,
  pageCount: number,
): PageRangeResult {
  const parts = input
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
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
  const pages: number[] = [];
  for (let page = start; page <= end; page += 1) pages.push(page);
  return { ok: true, pages };
}
