import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { siteNoindex } from '../../app/lib/site-url.ts';
import { assertHashedAssetLayout, HASHED_ASSETS_DIR } from './hashed-assets.ts';
import { inlineScriptHashesByPath } from './inline-scripts.ts';

export const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';

export function securityHeaders(
  scriptHashes: readonly string[] = [],
): Record<string, string> {
  const csp = [
    "default-src 'self'",
    [
      "script-src 'self'",
      ...scriptHashes,
      'https://static.cloudflareinsights.com https://www.googletagmanager.com',
    ].join(' '),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://cloudflareinsights.com https://analytics.google.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
  return {
    'Content-Security-Policy': csp,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
}

function headerBlock(path: string, lines: readonly string[]): string[] {
  return ['', path, ...lines.map((line) => `  ${line}`)];
}

export function headersFile(options?: {
  noindex?: boolean;
  scriptHashes?: readonly string[];
  pageScriptHashes?: Readonly<Record<string, readonly string[]>>;
}): string {
  const noindex = options?.noindex ?? siteNoindex;
  const pageScriptHashes = options?.pageScriptHashes ?? {};
  // `/` 在 UTF-8 排序中位于 `/*` 之前，无法拆掉通配 CSP，首页哈希并入通配规则。
  const headers = securityHeaders(
    [
      ...new Set([
        ...(options?.scriptHashes ?? []),
        ...(pageScriptHashes['/'] ?? []),
      ]),
    ].sort(),
  );
  const pageRules = Object.entries(pageScriptHashes)
    .filter(([path]) => path !== '/404.html' && path !== '/')
    .sort(([left], [right]) => left.localeCompare(right))
    .flatMap(([path, hashes]) =>
      headerBlock(path, [
        '! Content-Security-Policy',
        `Content-Security-Policy: ${securityHeaders(hashes)['Content-Security-Policy']}`,
      ]),
    );
  return [
    '/*',
    '  Cache-Control: no-cache',
    ...Object.entries(headers).map(([key, value]) => `  ${key}: ${value}`),
    ...(noindex ? ['  X-Robots-Tag: noindex, nofollow'] : []),
    ...pageRules,
    ...headerBlock('/robots.txt', ['Content-Type: text/plain; charset=utf-8']),
    ...headerBlock('/llms.txt', ['Content-Type: text/plain; charset=utf-8']),
    ...headerBlock('/sitemap.xml', [
      'Content-Type: application/xml; charset=utf-8',
    ]),
    ...headerBlock(`/${HASHED_ASSETS_DIR}/*`, [
      '! Cache-Control',
      `Cache-Control: ${IMMUTABLE_CACHE}`,
    ]),
    '',
  ].join('\n');
}

export function writeHeaders(dir: string): void {
  assertHashedAssetLayout(dir);
  const pageScriptHashes = inlineScriptHashesByPath(dir);
  writeFileSync(
    join(dir, '_headers'),
    headersFile({
      scriptHashes: pageScriptHashes['/404.html'] ?? [],
      pageScriptHashes,
    }),
  );
}
