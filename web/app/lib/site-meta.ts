/**
 * 依赖输入：site-url.ts 的站点根地址与是否禁止收录；web/config.json 的站名、描述和法务页标题；
 *   工具注册表提供的工具页。
 * 目标输出：公开页的 title、description、canonical，以及页面 meta 描述符。
 * 任务边界：只拼已有文案和绝对地址。不渲染 HTML，不写 sitemap 文件。
 */
import type { MetaDescriptor } from 'react-router';
import config from '../../config.json' with { type: 'json' };
import { siteNoindex, siteUrl } from './site-url.ts';

export const SITE_NAME = config.site.name;

export const OG_LOCALE = config.site.locale;

export type PublicPage = {
  readonly path: string;
  readonly title: string;
  readonly description: string;
};

export function pageTitle(name: string): string {
  return `${name} - ${SITE_NAME}`;
}

export function canonicalUrl(path: string): string {
  if (path === '/') return `${siteUrl}/`;
  const normalized = path.endsWith('/') ? path : `${path}/`;
  return `${siteUrl}${normalized}`;
}

export function sitemapUrl(): string {
  return `${siteUrl}/sitemap.xml`;
}

const homePage: PublicPage = {
  path: '/',
  title: pageTitle('本地在线工具'),
  description: config.site.description,
};

export function legalPage(
  path: '/privacy/' | '/terms/',
  description: string,
): PublicPage {
  const name =
    path === '/privacy/' ? config.site.pages.privacy : config.site.pages.terms;
  return { path, title: pageTitle(name), description };
}

export function homePublicPage(): PublicPage {
  return homePage;
}

export function pageMeta(
  page: PublicPage,
  options?: { noindex?: boolean },
): MetaDescriptor[] {
  const noindex = options?.noindex ?? siteNoindex;
  const url = canonicalUrl(page.path);
  const robots = noindex ? 'noindex, nofollow' : 'index, follow';
  return [
    { title: page.title },
    { name: 'description', content: page.description },
    { tagName: 'link', rel: 'canonical', href: url },
    { name: 'robots', content: robots },
    { property: 'og:title', content: page.title },
    { property: 'og:description', content: page.description },
    { property: 'og:url', content: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:locale', content: OG_LOCALE },
    { property: 'og:site_name', content: SITE_NAME },
    { name: 'twitter:card', content: 'summary' },
    { name: 'twitter:title', content: page.title },
    { name: 'twitter:description', content: page.description },
  ];
}
