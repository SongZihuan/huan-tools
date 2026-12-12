import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { toolPublicPaths } from '../../app/features/tools/paths.ts';
import { canonicalUrl } from '../../app/lib/site-meta.ts';

export function publicPaths(): readonly string[] {
  return ['/', ...toolPublicPaths(), '/privacy/', '/terms/'];
}

function xml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/** 站点地图只含公开页。工具页来自注册表，不含 404。 */
export function sitemapXml(origin?: string): string {
  const urls = publicPaths()
    .map((path) => {
      const loc = origin
        ? `${origin}${path === '/' ? '/' : path}`
        : canonicalUrl(path);
      return `  <url><loc>${xml(loc)}</loc></url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function writeSitemap(dir: string): void {
  writeFileSync(join(dir, 'sitemap.xml'), sitemapXml());
}
