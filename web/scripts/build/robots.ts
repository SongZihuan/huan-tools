import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sitemapUrl } from '../../app/lib/site-meta.ts';
import { siteNoindex } from '../../app/lib/site-url.ts';

/** robots.txt。允许收录时开放全站并指向 sitemap。禁止收录时禁止抓取全部路径。 */
export function robotsTxt(options?: {
  sitemap?: string;
  noindex?: boolean;
}): string {
  const noindex = options?.noindex ?? siteNoindex;
  const sitemap = options?.sitemap ?? sitemapUrl();
  if (noindex) {
    return ['User-agent: *', 'Disallow: /', '', `Sitemap: ${sitemap}`, ''].join(
      '\n',
    );
  }
  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${sitemap}`, ''].join(
    '\n',
  );
}

export function writeRobots(dir: string): void {
  writeFileSync(join(dir, 'robots.txt'), robotsTxt());
}
