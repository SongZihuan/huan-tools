/**
 * 依赖输入：web/config.json 的 site.url；构建期环境变量 SITE_URL、SITE_NOINDEX。
 *   Node 直接执行的构建脚本读 process.env。Vite 打包的预渲染和浏览器代码读
 *   vite.config.ts 用 define 注入的 __SITE_URL__、__SITE_NOINDEX__。同一次构建只解析一次，
 *   预渲染 HTML 与客户端水合拿到同一份值。
 * 目标输出：无尾斜杠的站点根地址 siteUrl，以及是否全站禁止收录 siteNoindex。
 * 任务边界：只解析和校验，不拼页面地址。SITE_URL 不合法时抛中文错误，让构建失败。
 */
import config from '../../config.json' with { type: 'json' };

declare const __SITE_URL__: string | undefined;
declare const __SITE_NOINDEX__: boolean | undefined;

type BuildEnvName = 'SITE_URL' | 'SITE_NOINDEX';

/** 读取构建期环境变量。浏览器里没有 process 时返回 undefined。空白视为没设置。 */
export function buildEnv(name: BuildEnvName): string | undefined {
  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  const value = env?.[name]?.trim();
  return value ? value : undefined;
}

/**
 * 解析站点根地址。没传或空白时用 fallback。去掉一个末尾斜杠。
 * 只接受 http 或 https 的 origin，主机名小写，不含用户名、路径、查询和锚点。
 */
export function parseSiteUrl(
  raw: string | undefined,
  fallback: string,
): string {
  const trimmed = raw?.trim();
  const source = trimmed ? 'SITE_URL' : 'web/config.json 的 site.url';
  const value = (trimmed || fallback).replace(/\/$/, '');
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(
      `${source}「${value}」不是合法地址，应形如 https://example.com`,
    );
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`${source}「${value}」只能用 http:// 或 https://`);
  }
  if (url.origin !== value) {
    throw new Error(
      `${source}「${value}」只能是站点根地址（协议加小写主机名，可带端口），不能带路径、查询、锚点或用户名，应为 ${url.origin}`,
    );
  }
  return value;
}

/** 只有 1 或 true（不区分大小写）算全站禁止收录。 */
export function parseSiteNoindex(raw: string | undefined): boolean {
  const value = raw?.trim().toLowerCase();
  return value === '1' || value === 'true';
}

function resolvedSiteUrl(): string {
  if (typeof __SITE_URL__ === 'string') return __SITE_URL__;
  return parseSiteUrl(buildEnv('SITE_URL'), config.site.url);
}

function resolvedSiteNoindex(): boolean {
  if (typeof __SITE_NOINDEX__ === 'boolean') return __SITE_NOINDEX__;
  return parseSiteNoindex(buildEnv('SITE_NOINDEX'));
}

/** canonical、OG、sitemap 与 robots.txt 都从这里拼。 */
export const siteUrl: string = resolvedSiteUrl();

/** 预览构建为 true：页面 robots 为 noindex，robots.txt 禁止抓取。 */
export const siteNoindex: boolean = resolvedSiteNoindex();
