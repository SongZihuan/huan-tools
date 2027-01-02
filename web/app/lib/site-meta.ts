/**
 * 依赖输入：site-url.ts 的站点根地址与是否禁止收录；web/config.json 的站名和首页描述。
 * 目标输出：公开页的 title、description、短 OG 描述、canonical、分享图，以及页面 meta 描述符。
 * 任务边界：只拼已有文案和绝对地址。不渲染 HTML，不写 sitemap 文件。
 *   404 不输出 canonical 和 og:url。
 */
import type { MetaDescriptor } from 'react-router';
import config from '../../config.json' with { type: 'json' };
import { siteNoindex, siteUrl } from './site-url.ts';

export const SITE_NAME = config.site.name;

export const OG_LOCALE = config.site.locale;

export const OG_IMAGE_PATH = '/og.png';

export const OG_IMAGE_WIDTH = 1200;

export const OG_IMAGE_HEIGHT = 630;

export const OG_IMAGE_ALT = SITE_NAME;

export const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const NOINDEX_ROBOTS = 'noindex, nofollow';

export const NOT_FOUND_DESCRIPTION = '这个地址没有对应的页面。';

export type PublicPath =
  | '/'
  | '/image/'
  | '/devformat/'
  | '/qrcode/'
  | '/text/'
  | '/pdf/'
  | '/json/'
  | '/timestamp/'
  | '/base64/'
  | '/url/'
  | '/favicon/'
  | '/url-qrcode/'
  | '/wifi-qrcode/'
  | '/text-qrcode/'
  | '/logo-qrcode/'
  | '/pdf-merge/'
  | '/word-count/'
  | '/clean-spaces/'
  | '/width-convert/'
  | '/pdf-split/'
  | '/privacy/'
  | '/terms/';

type CorePublicPath = Exclude<
  PublicPath,
  | '/json/'
  | '/timestamp/'
  | '/base64/'
  | '/url/'
  | '/favicon/'
  | '/url-qrcode/'
  | '/wifi-qrcode/'
  | '/text-qrcode/'
  | '/logo-qrcode/'
  | '/pdf-merge/'
  | '/word-count/'
  | '/clean-spaces/'
  | '/width-convert/'
  | '/pdf-split/'
>;

export type ToolPagePath =
  | '/image/'
  | '/devformat/'
  | '/qrcode/'
  | '/text/'
  | '/pdf/'
  | '/json/'
  | '/timestamp/'
  | '/base64/'
  | '/url/'
  | '/favicon/'
  | '/url-qrcode/'
  | '/wifi-qrcode/'
  | '/text-qrcode/'
  | '/logo-qrcode/'
  | '/pdf-merge/'
  | '/word-count/'
  | '/clean-spaces/'
  | '/width-convert/'
  | '/pdf-split/';

export type PublicPage = {
  readonly path: PublicPath;
  readonly heading: string;
  readonly title: string;
  readonly description: string;
  readonly ogDescription: string;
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

const pages: Record<CorePublicPath, PublicPage> = {
  '/': {
    path: '/',
    heading: '免费在线工具箱',
    title: pageTitle('免费在线工具箱'),
    description: config.site.description,
    ogDescription: '本地处理的免费在线工具，不上传，免登录。',
  },
  '/image/': {
    path: '/image/',
    heading: '图片压缩与格式转换',
    title: pageTitle('图片压缩与格式转换'),
    description:
      '在线压缩 JPG、PNG、WebP 图片，调整尺寸与格式互转，支持生成 favicon，全部在浏览器本地处理。',
    ogDescription: '本地压缩图片，JPG、PNG、WebP 互转，一键生成 favicon。',
  },
  '/devformat/': {
    path: '/devformat/',
    heading: '开发者格式工具',
    title: pageTitle('JSON 格式化与时间戳、Base64 转换'),
    description:
      '在线格式化和校验 JSON，秒与毫秒时间戳互转，Base64 和 URL 编解码，输入不离开浏览器。',
    ogDescription: 'JSON 格式化、时间戳转换、Base64 与 URL 编解码。',
  },
  '/qrcode/': {
    path: '/qrcode/',
    heading: '二维码生成器',
    title: pageTitle('二维码生成器'),
    description:
      '在线把网址、文本和 Wi-Fi 生成二维码，可自定义颜色和中心 Logo，并导出 PNG 或 SVG，全部在浏览器本地完成。',
    ogDescription: '本地生成网址、文本和 Wi-Fi 二维码，可导出 PNG 与 SVG。',
  },
  '/text/': {
    path: '/text/',
    heading: '字数统计与文本清理',
    title: pageTitle('字数统计与文本清理'),
    description:
      '在线统计字数、字符数、行数、段落数和阅读时长，并清理多余空格、空行、换行与全角半角，全部在浏览器本地完成。',
    ogDescription: '本地统计字数并清理文本，不上传。',
  },
  '/pdf/': {
    path: '/pdf/',
    heading: 'PDF 合并与拆分',
    title: pageTitle('PDF 合并与拆分'),
    description:
      '在线合并多个 PDF，或按页码范围拆分 PDF，全部在浏览器本地处理，不上传。',
    ogDescription: '本地合并或拆分 PDF。',
  },
  '/privacy/': {
    path: '/privacy/',
    heading: config.site.pages.privacy,
    title: pageTitle(config.site.pages.privacy),
    description: `了解${SITE_NAME}如何在本地处理文件，以及访问统计记录哪些信息。`,
    ogDescription: '本地处理文件与访问统计说明。',
  },
  '/terms/': {
    path: '/terms/',
    heading: config.site.pages.terms,
    title: pageTitle(config.site.pages.terms),
    description: `${SITE_NAME}的使用条款：免费使用、无需账号，处理结果请自行核对。`,
    ogDescription: '免费工具的使用条款。',
  },
};

export function publicPage(path: CorePublicPath): PublicPage {
  return pages[path];
}

export function homePublicPage(): PublicPage {
  return publicPage('/');
}

export function pageMeta(
  page: PublicPage,
  options?: { noindex?: boolean },
): MetaDescriptor[] {
  const noindex = options?.noindex ?? siteNoindex;
  const robots = noindex ? NOINDEX_ROBOTS : INDEX_ROBOTS;
  return shareTags(page, canonicalUrl(page.path), robots);
}

export function notFoundMeta(): MetaDescriptor[] {
  return shareTags(
    {
      path: '/',
      heading: '页面不存在',
      title: pageTitle('页面不存在'),
      description: NOT_FOUND_DESCRIPTION,
      ogDescription: NOT_FOUND_DESCRIPTION,
    },
    null,
    NOINDEX_ROBOTS,
  );
}

export function webApplicationJsonLd(page: PublicPage): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: page.title,
    description: page.description,
    url: canonicalUrl(page.path),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    inLanguage: 'zh-CN',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CNY',
    },
  });
}

export function webSiteJsonLd(): string {
  const publisherUrl = config.site.links.find(
    (link) => link.label === config.site.owner,
  )?.href;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: canonicalUrl('/'),
    publisher: {
      '@type': 'Organization',
      name: config.site.owner,
      ...(publisherUrl ? { url: publisherUrl } : {}),
    },
  });
}

function shareTags(
  page: PublicPage,
  url: string | null,
  robots: string,
): MetaDescriptor[] {
  const image = `${siteUrl}${OG_IMAGE_PATH}`;
  const tags: MetaDescriptor[] = [
    { title: page.title },
    { name: 'description', content: page.description },
    { name: 'robots', content: robots },
    { property: 'og:title', content: page.title },
    { property: 'og:description', content: page.ogDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:locale', content: OG_LOCALE },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: String(OG_IMAGE_WIDTH) },
    { property: 'og:image:height', content: String(OG_IMAGE_HEIGHT) },
    { property: 'og:image:alt', content: OG_IMAGE_ALT },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: page.title },
    { name: 'twitter:description', content: page.ogDescription },
    { name: 'twitter:image', content: image },
  ];
  if (!url) return tags;
  return [
    ...tags,
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:url', content: url },
  ];
}
