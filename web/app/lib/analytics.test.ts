import { describe, expect, test } from 'vitest';
import config from '../../config.json' with { type: 'json' };
import {
  type AnalyticsEnv,
  type AnalyticsWindow,
  GA_PRODUCTION_HOST,
  gtagScriptSrc,
  injectGoogleAnalytics,
  isProductionAnalyticsHost,
  redactAnalyticsUrl,
  replaceSensitiveLocation,
  scheduleGoogleAnalytics,
} from './analytics.ts';

function fakeEnv(
  hostname: string,
  readyState = 'complete',
  href?: string,
  referrer?: string,
  port = '',
) {
  const scripts: Array<{ async: boolean; src: string }> = [];
  const listeners = new Map<string, () => void>();
  const replaced: string[] = [];
  let idle: (() => void) | null = null;
  let idleCancelled = false;
  const location = { hostname, port, href };
  const win: AnalyticsWindow & {
    fireLoad: () => void;
    runIdle: () => void;
    idleCancelled: () => boolean;
  } = {
    location,
    history: {
      state: null,
      replaceState(_data, _unused, url) {
        if (typeof url !== 'string') return;
        replaced.push(url);
        location.href = url;
      },
    },
    addEventListener(type, listener) {
      listeners.set(type, listener);
    },
    removeEventListener(type) {
      listeners.delete(type);
    },
    requestIdleCallback(callback) {
      idle = callback;
      return 7;
    },
    cancelIdleCallback() {
      idleCancelled = true;
      idle = null;
    },
    setTimeout(callback) {
      idle = callback;
      return 8;
    },
    clearTimeout() {
      idle = null;
    },
    fireLoad() {
      listeners.get('load')?.();
    },
    runIdle() {
      idle?.();
    },
    idleCancelled: () => idleCancelled,
  };
  const doc = {
    referrer,
    readyState,
    head: {
      appendChild(node: { async: boolean; src: string }) {
        scripts.push(node);
      },
    },
    documentElement: null,
    createElement: () => ({ async: false, src: '' }),
    querySelector(selector: string) {
      const src = /script\[src="([^"]+)"\]/.exec(selector)?.[1];
      return scripts.find((item) => item.src === src) ?? null;
    },
  };
  const env: AnalyticsEnv = { window: win, document: doc };
  return { env, scripts, win, replaced };
}

function configCall(win: AnalyticsWindow) {
  return (win.dataLayer ?? [])[2] as {
    2?: {
      page_location?: string;
      page_referrer?: string;
      allow_google_signals?: boolean;
    };
  };
}

describe('正式域名', () => {
  test('tools.song-zh.com 可以上报', () => {
    expect(isProductionAnalyticsHost(GA_PRODUCTION_HOST)).toBe(true);
  });

  test('主机名大小写不同仍然可以上报', () => {
    expect(isProductionAnalyticsHost('Tools.Song-zh.com')).toBe(true);
  });

  test('localhost 不上报', () => {
    expect(isProductionAnalyticsHost('localhost')).toBe(false);
  });

  test('workers.dev 不上报', () => {
    expect(isProductionAnalyticsHost('huan-tools.songzihuan.workers.dev')).toBe(
      false,
    );
  });

  test('www 不上报', () => {
    expect(isProductionAnalyticsHost('www.tools.song-zh.com')).toBe(false);
  });

  test('带端口的正式域名不上报', () => {
    expect(isProductionAnalyticsHost(GA_PRODUCTION_HOST, '8787')).toBe(false);
  });
});

describe('gtag.js', () => {
  test('site.gaMeasurementId 为 G-1VPBTC0ED4', () => {
    expect(config.site.gaMeasurementId).toBe('G-1VPBTC0ED4');
  });

  test('空衡量 ID 不注入脚本', () => {
    const { env, scripts } = fakeEnv(GA_PRODUCTION_HOST);
    injectGoogleAnalytics('  ', env);
    expect(scripts.length).toBe(0);
  });

  test('非生产域名不注入脚本', () => {
    const { env, scripts } = fakeEnv('localhost');
    injectGoogleAnalytics('G-TEST', env);
    expect(scripts.length).toBe(0);
  });

  test('带端口的正式域名不注入脚本', () => {
    const { env, scripts } = fakeEnv(
      GA_PRODUCTION_HOST,
      'complete',
      undefined,
      undefined,
      '5173',
    );
    injectGoogleAnalytics('G-TEST', env);
    expect(scripts.length).toBe(0);
  });

  test('同一 window 只注入一次', () => {
    const { env, scripts } = fakeEnv(GA_PRODUCTION_HOST);
    injectGoogleAnalytics('G-TEST', env);
    injectGoogleAnalytics('G-TEST', env);
    expect(scripts.length).toBe(1);
  });

  test('脚本地址指向 gtag.js', () => {
    const { env, scripts } = fakeEnv(GA_PRODUCTION_HOST);
    injectGoogleAnalytics('G-TEST', env);
    expect(scripts[0]?.src).toBe(gtagScriptSrc('G-TEST'));
  });

  test('默认 ad_storage 为 denied', () => {
    const { env, win } = fakeEnv(GA_PRODUCTION_HOST);
    injectGoogleAnalytics('G-TEST', env);
    const consent = (win.dataLayer ?? [])[0] as {
      2: Record<string, string>;
    };
    expect(consent[2]?.ad_storage).toBe('denied');
  });

  test('默认 ad_user_data 为 denied', () => {
    const { env, win } = fakeEnv(GA_PRODUCTION_HOST);
    injectGoogleAnalytics('G-TEST', env);
    const consent = (win.dataLayer ?? [])[0] as {
      2: Record<string, string>;
    };
    expect(consent[2]?.ad_user_data).toBe('denied');
  });

  test('默认 ad_personalization 为 denied', () => {
    const { env, win } = fakeEnv(GA_PRODUCTION_HOST);
    injectGoogleAnalytics('G-TEST', env);
    const consent = (win.dataLayer ?? [])[0] as {
      2: Record<string, string>;
    };
    expect(consent[2]?.ad_personalization).toBe('denied');
  });

  test('关闭 Google signals', () => {
    const { env, win } = fakeEnv(GA_PRODUCTION_HOST);
    injectGoogleAnalytics('G-TEST', env);
    expect(configCall(win)[2]?.allow_google_signals).toBe(false);
  });

  test('不手动发送 page_view', () => {
    const { env, win } = fakeEnv(GA_PRODUCTION_HOST);
    injectGoogleAnalytics('G-TEST', env);
    const names = (win.dataLayer ?? []).map(
      (item) => (item as { 0: string })[0],
    );
    expect(names.includes('event')).toBe(false);
  });

  test('page_location 去掉 q 并保留 utm', () => {
    const { env, win } = fakeEnv(
      GA_PRODUCTION_HOST,
      'complete',
      `https://${GA_PRODUCTION_HOST}/devformat/?q=secret&utm_source=home`,
    );
    injectGoogleAnalytics('G-TEST', env);
    expect(configCall(win)[2]?.page_location).toBe(
      `https://${GA_PRODUCTION_HOST}/devformat/?utm_source=home`,
    );
  });

  test('page_location 去掉 hash', () => {
    expect(
      redactAnalyticsUrl(`https://${GA_PRODUCTION_HOST}/image/#secret`),
    ).toBe(`https://${GA_PRODUCTION_HOST}/image/`);
  });

  test('App Store 来源只保留主机名', () => {
    const { env, win } = fakeEnv(
      GA_PRODUCTION_HOST,
      'complete',
      `https://${GA_PRODUCTION_HOST}/`,
      'https://apps.apple.com/cn/app/id1',
    );
    injectGoogleAnalytics('G-TEST', env);
    expect(configCall(win)[2]?.page_referrer).toBe('https://apps.apple.com/');
  });
});

describe('空闲调度', () => {
  test('load 完成后再等空闲才注入', () => {
    const { env, scripts, win } = fakeEnv(GA_PRODUCTION_HOST, 'loading');
    scheduleGoogleAnalytics('G-TEST', env);
    win.fireLoad();
    expect(scripts.length).toBe(0);
  });

  test('空闲回调执行后才注入脚本', () => {
    const { env, scripts, win } = fakeEnv(GA_PRODUCTION_HOST, 'loading');
    scheduleGoogleAnalytics('G-TEST', env);
    win.fireLoad();
    win.runIdle();
    expect(scripts.length).toBe(1);
  });

  test('localhost 不调度', () => {
    const { env, scripts, win } = fakeEnv('localhost');
    scheduleGoogleAnalytics('G-TEST', env);
    win.runIdle();
    expect(scripts.length).toBe(0);
  });

  test('清理函数取消尚未执行的空闲回调', () => {
    const { env, win } = fakeEnv(GA_PRODUCTION_HOST);
    const stop = scheduleGoogleAnalytics('G-TEST', env);
    stop();
    expect(win.idleCancelled()).toBe(true);
  });

  test('注入前去掉敏感查询和 hash，并保留普通查询参数', () => {
    const { env, replaced } = fakeEnv(
      GA_PRODUCTION_HOST,
      'complete',
      `https://${GA_PRODUCTION_HOST}/devformat/?utm_source=home&q=secret#note`,
    );
    scheduleGoogleAnalytics('G-TEST', env);
    expect(replaced[0]).toBe(
      `https://${GA_PRODUCTION_HOST}/devformat/?utm_source=home`,
    );
  });

  test('空闲注入时 page_location 已经去掉 q', () => {
    const { env, win } = fakeEnv(
      GA_PRODUCTION_HOST,
      'complete',
      `https://${GA_PRODUCTION_HOST}/devformat/?utm_source=home&q=secret#note`,
    );
    scheduleGoogleAnalytics('G-TEST', env);
    win.runIdle();
    expect(configCall(win)[2]?.page_location).toBe(
      `https://${GA_PRODUCTION_HOST}/devformat/?utm_source=home`,
    );
  });

  test('清理地址不写入 location.href', () => {
    const href = `https://${GA_PRODUCTION_HOST}/devformat/?q=secret#note`;
    let hrefWrites = 0;
    const location = { hostname: GA_PRODUCTION_HOST, href };
    Object.defineProperty(location, 'href', {
      get: () => href,
      set: () => {
        hrefWrites += 1;
      },
    });
    const win: AnalyticsWindow = {
      location,
      history: {
        state: null,
        replaceState() {},
      },
      addEventListener() {},
      removeEventListener() {},
      setTimeout: () => 0,
      clearTimeout() {},
    };
    replaceSensitiveLocation(win);
    expect(hrefWrites).toBe(0);
  });

  test('干净地址不改写历史', () => {
    const { env, replaced } = fakeEnv(
      GA_PRODUCTION_HOST,
      'complete',
      `https://${GA_PRODUCTION_HOST}/image/`,
    );
    scheduleGoogleAnalytics('G-TEST', env);
    expect(replaced).toEqual([]);
  });
});
