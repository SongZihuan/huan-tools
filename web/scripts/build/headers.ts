import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { siteNoindex } from '../../app/lib/site-url.ts';
import { inlineScriptHashes } from './inline-scripts.ts';

export const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';

export function contentHashedAsset(path: string): boolean {
  const name = path.slice(path.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  if (stem.length < 9 || stem.at(-9) !== '-') return false;
  return /^[A-Za-z0-9_-]{8}$/.test(stem.slice(-8));
}

export function listAssetPaths(dir: string): string[] {
  const root = join(dir, 'assets');
  if (!existsSync(root)) return [];
  const paths: string[] = [];
  const walk = (abs: string, urlPath: string) => {
    for (const name of readdirSync(abs)) {
      const child = join(abs, name);
      const next = `${urlPath}/${name}`;
      if (statSync(child).isDirectory()) walk(child, next);
      else paths.push(next);
    }
  };
  walk(root, '/assets');
  return paths.sort();
}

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
  assetPaths?: readonly string[];
  noindex?: boolean;
  scriptHashes?: readonly string[];
}): string {
  const noindex = options?.noindex ?? siteNoindex;
  const headers = securityHeaders(options?.scriptHashes ?? []);
  const assetPaths = [...(options?.assetPaths ?? [])].sort();
  const hasHashedAsset = assetPaths.some(
    (path) => path.startsWith('/assets/') && contentHashedAsset(path),
  );
  const unhashedAssets = assetPaths
    .filter((path) => path.startsWith('/assets/') && !contentHashedAsset(path))
    .flatMap((path) =>
      headerBlock(path, ['! Cache-Control', 'Cache-Control: no-cache']),
    );
  const assets = hasHashedAsset
    ? [
        ...headerBlock('/assets/*', [
          '! Cache-Control',
          `Cache-Control: ${IMMUTABLE_CACHE}`,
        ]),
        ...unhashedAssets,
      ]
    : [];
  return [
    '/*',
    '  Cache-Control: no-cache',
    ...Object.entries(headers).map(([key, value]) => `  ${key}: ${value}`),
    ...(noindex ? ['  X-Robots-Tag: noindex, nofollow'] : []),
    ...headerBlock('/robots.txt', ['Content-Type: text/plain; charset=utf-8']),
    ...headerBlock('/llms.txt', ['Content-Type: text/plain; charset=utf-8']),
    ...headerBlock('/sitemap.xml', [
      'Content-Type: application/xml; charset=utf-8',
    ]),
    ...assets,
    '',
  ].join('\n');
}

export function writeHeaders(dir: string): void {
  writeFileSync(
    join(dir, '_headers'),
    headersFile({
      assetPaths: listAssetPaths(dir),
      scriptHashes: inlineScriptHashes(dir),
    }),
  );
}
