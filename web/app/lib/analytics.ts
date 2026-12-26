/**
 * 依赖输入：GA4 衡量 ID（由调用方从站点配置读取）与可选的浏览器 window/document。
 * 目标输出：正式域名判定、gtag.js 地址，以及页面 load 后的空闲注入。
 * 任务边界：只在 tools.song-zh.com 注入一次 gtag.js。不手动发送 page_view，
 * 不写内联脚本。注入前用 replaceState 去掉落地地址里的敏感查询和 hash。
 * 预渲染、空配置和其他域名什么都不做。
 */

export const GA_PRODUCTION_HOST = 'tools.song-zh.com';

export const GA_IDLE_TIMEOUT_MS = 3000;

export type GtagFunction = (...args: unknown[]) => void;

export type GtagScriptElement = {
  async: boolean;
  src: string;
};

export type AnalyticsWindow = {
  location: { hostname: string; port?: string; href?: string };
  history?: {
    readonly state: unknown;
    replaceState: (
      data: unknown,
      unused: string,
      url?: string | URL | null,
    ) => void;
  };
  dataLayer?: unknown[];
  gtag?: GtagFunction;
  addEventListener: (
    type: 'load',
    listener: () => void,
    options?: { once?: boolean },
  ) => void;
  removeEventListener: (type: 'load', listener: () => void) => void;
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout?: number },
  ) => number;
  cancelIdleCallback?: (handle: number) => void;
  setTimeout: (callback: () => void, ms?: number) => number;
  clearTimeout: (handle: number) => void;
};

export type AnalyticsDocument = {
  readonly referrer?: string;
  readonly readyState: string;
  readonly head: { appendChild: (node: GtagScriptElement) => unknown } | null;
  readonly documentElement: {
    appendChild: (node: GtagScriptElement) => unknown;
  } | null;
  createElement: (tagName: 'script') => GtagScriptElement;
  querySelector?: (selector: string) => unknown;
};

export type AnalyticsEnv = {
  readonly window: AnalyticsWindow;
  readonly document: AnalyticsDocument;
  readonly now?: () => Date;
};

const initializedWindows = new WeakSet<AnalyticsWindow>();

const APP_STORE_HOSTS = new Set(['apps.apple.com', 'itunes.apple.com']);

const SENSITIVE_QUERY_KEYS = new Set([
  'content',
  'email',
  'file',
  'filename',
  'input',
  'keyword',
  'q',
  'query',
  'search',
  'token',
]);

/** 只有正式生产域名的默认端口上报。预览站、workers.dev、localhost 和带端口访问都不上报。 */
export function isProductionAnalyticsHost(
  hostname: string,
  port = '',
): boolean {
  return port === '' && hostname.toLowerCase() === GA_PRODUCTION_HOST;
}

/** 衡量 ID 或 PostHog token 为空时跳过。 */
export function analyticsConfigured(value: string | undefined): boolean {
  return Boolean(value?.trim());
}

/** 构造 gtag.js 脚本地址。 */
export function gtagScriptSrc(measurementId: string): string {
  return `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
}

function isAppStoreHost(hostname: string): boolean {
  return APP_STORE_HOSTS.has(hostname.toLowerCase());
}

function hostOf(value: string): string | undefined {
  const text = value.trim();
  if (!text) return undefined;
  try {
    if (text.includes('://')) return new URL(text).hostname;
    if (text.startsWith('//')) return new URL(`https:${text}`).hostname;
  } catch {
    return undefined;
  }
  const host = text.split(/[/?#]/)[0] ?? '';
  if (!host.includes('.')) return undefined;
  return host;
}

function hidesSecret(value: string): boolean {
  if (value.includes('://') || value.includes('@')) return true;
  const host = hostOf(value);
  return Boolean(host && isAppStoreHost(host));
}

function sensitiveQueryKey(key: string): boolean {
  return SENSITIVE_QUERY_KEYS.has(key.toLowerCase());
}

/**
 * 统计里只保留页面路径和普通查询（如 utm、tab）。
 * 去掉 hash、敏感查询名，以及带协议、邮箱或 App Store 地址的查询值。
 * 整段都是 App Store 链接时不返回。
 */
export function redactAnalyticsUrl(value: string): string | undefined {
  if (!value.includes('://')) {
    if (hidesSecret(value)) return undefined;
    return value;
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return undefined;
  }
  if (isAppStoreHost(url.hostname)) return undefined;
  const kept = new URLSearchParams();
  for (const [key, item] of url.searchParams) {
    if (sensitiveQueryKey(key) || hidesSecret(item)) continue;
    kept.append(key, item);
  }
  url.search = kept.toString();
  url.hash = '';
  return url.toString();
}

/**
 * 落地地址里的敏感查询和 hash 会进入 GA4 的历史记录 page_view。
 * 注入前先换成脱敏后的地址，合法的 tab 和普通查询保留。
 * 地址本身已经干净时不改历史。
 */
export function replaceSensitiveLocation(win: AnalyticsWindow): boolean {
  const href = win.location.href;
  const history = win.history;
  if (!href || !history) return false;
  const clean = redactAnalyticsUrl(href);
  if (!clean || clean === href) return false;
  history.replaceState(history.state, '', clean);
  return true;
}

/**
 * gtag 在 page_referrer 为空时会退回 document.referrer。
 * 因此只要浏览器有来源，就给出一个非空且不含路径的安全值。
 */
export function analyticsReferrer(referrer: string): string {
  const clean = redactAnalyticsUrl(referrer);
  if (clean) return clean;
  const host = hostOf(referrer);
  if (host) return `https://${host}/`;
  return `https://${GA_PRODUCTION_HOST}/`;
}

/** 以 window 为接收者调度空闲回调。拆出来再调用会在浏览器里抛 Illegal invocation。 */
export function scheduleIdle(
  win: Pick<AnalyticsWindow, 'requestIdleCallback' | 'setTimeout'>,
  run: () => void,
): void {
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(run, { timeout: GA_IDLE_TIMEOUT_MS });
    return;
  }
  win.setTimeout(run, 0);
}

function createGtag(dataLayer: unknown[]): GtagFunction {
  return function gtag() {
    // biome-ignore lint/complexity/noArguments: gtag.js 要求推入 dataLayer 的条目为 Arguments 对象，普通数组会被静默忽略
    dataLayer.push(arguments);
  };
}

function resolveBrowserEnv(): AnalyticsEnv | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }
  return {
    window: window as unknown as AnalyticsWindow,
    document: document as unknown as AnalyticsDocument,
  };
}

function hasExistingScript(doc: AnalyticsDocument, src: string): boolean {
  return Boolean(doc.querySelector?.(`script[src="${src}"]`));
}

function gtagConfig(win: AnalyticsWindow, doc: AnalyticsDocument) {
  const page = win.location.href
    ? redactAnalyticsUrl(win.location.href)
    : undefined;
  const referrer = doc.referrer ? analyticsReferrer(doc.referrer) : undefined;
  return {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...(page ? { page_location: page } : {}),
    ...(referrer ? { page_referrer: referrer } : {}),
  };
}

/** 在同一 window 上注入一次 gtag.js，并写好拒绝广告存储的默认配置。 */
export function injectGoogleAnalytics(
  measurementId: string,
  env: AnalyticsEnv,
): boolean {
  const id = measurementId.trim();
  const { window: win, document: doc } = env;
  if (
    !id ||
    !isProductionAnalyticsHost(win.location.hostname, win.location.port)
  ) {
    return false;
  }
  const src = gtagScriptSrc(id);
  if (initializedWindows.has(win) || hasExistingScript(doc, src)) return false;
  const container = doc.head ?? doc.documentElement;
  if (!container) return false;

  initializedWindows.add(win);
  const dataLayer = win.dataLayer ?? [];
  win.dataLayer = dataLayer;
  const gtag = createGtag(dataLayer);
  win.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  });
  gtag('js', (env.now ?? (() => new Date()))());
  gtag('config', id, gtagConfig(win, doc));

  const script = doc.createElement('script');
  script.async = true;
  script.src = src;
  container.appendChild(script);
  return true;
}

/**
 * 页面 load 之后，在浏览器空闲时注入。没有 requestIdleCallback 时用 setTimeout。
 * 空闲等待最多 3 秒。返回的函数用于卸载时取消尚未执行的调度。
 */
export function scheduleGoogleAnalytics(
  measurementId: string,
  injectedEnv?: AnalyticsEnv,
): () => void {
  const env = injectedEnv ?? resolveBrowserEnv();
  const id = measurementId.trim();
  if (
    !env ||
    !id ||
    !isProductionAnalyticsHost(
      env.window.location.hostname,
      env.window.location.port,
    ) ||
    initializedWindows.has(env.window)
  ) {
    return () => {};
  }

  replaceSensitiveLocation(env.window);
  let cancelled = false;
  let idleHandle: number | null = null;
  let timeoutHandle: number | null = null;
  let listeningLoad = false;

  const run = () => {
    idleHandle = null;
    timeoutHandle = null;
    if (cancelled) return;
    injectGoogleAnalytics(id, env);
  };

  const scheduleIdle = () => {
    if (cancelled) return;
    if (typeof env.window.requestIdleCallback === 'function') {
      idleHandle = env.window.requestIdleCallback(run, {
        timeout: GA_IDLE_TIMEOUT_MS,
      });
    } else {
      timeoutHandle = env.window.setTimeout(run, 0);
    }
  };

  const onLoad = () => {
    listeningLoad = false;
    scheduleIdle();
  };

  if (env.document.readyState === 'complete') scheduleIdle();
  else {
    listeningLoad = true;
    env.window.addEventListener('load', onLoad, { once: true });
  }

  return () => {
    cancelled = true;
    if (listeningLoad) {
      env.window.removeEventListener('load', onLoad);
      listeningLoad = false;
    }
    if (idleHandle !== null) {
      env.window.cancelIdleCallback?.(idleHandle);
      idleHandle = null;
    }
    if (timeoutHandle !== null) {
      env.window.clearTimeout(timeoutHandle);
      timeoutHandle = null;
    }
  };
}
