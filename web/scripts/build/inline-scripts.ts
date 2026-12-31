import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

/** 内联脚本的 CSP 哈希。带 src 的外链脚本跳过。 */
export function hashesForHtml(html: string): string[] {
  const hashes: string[] = [];
  for (const match of html.matchAll(INLINE_SCRIPT)) {
    const attrs = match[1] ?? '';
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const body = match[2] ?? '';
    if (body.length === 0) continue;
    const digest = createHash('sha256').update(body).digest('base64');
    hashes.push(`'sha256-${digest}'`);
  }
  return hashes;
}

function htmlFiles(dir: string): string[] {
  const files: string[] = [];
  for (const name of readdirSync(dir)) {
    const child = join(dir, name);
    if (statSync(child).isDirectory()) files.push(...htmlFiles(child));
    else if (name.endsWith('.html')) files.push(child);
  }
  return files;
}

export function htmlPublicPath(relativePath: string): string | undefined {
  const normalized = relativePath.replaceAll('\\', '/');
  if (normalized === 'index.html') return '/';
  if (normalized === '404.html') return '/404.html';
  if (normalized.endsWith('/index.html')) {
    return `/${normalized.slice(0, -'index.html'.length)}`;
  }
  return undefined;
}

export function inlineScriptHashesByPath(
  dir: string,
): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const file of htmlFiles(dir)) {
    const path = htmlPublicPath(file.slice(dir.length + 1));
    if (!path) continue;
    result[path] = hashesForHtml(readFileSync(file, 'utf8')).sort();
  }
  return result;
}
