import { describe, expect, test } from 'vitest';
import config from '../../../config.json' with { type: 'json' };
import {
  ANALYTICS_QUEUE_LIMIT,
  buildPosthogConfig,
  createProductAnalytics,
  isProductAnalyticsEnabled,
  sanitizeEventProperties,
} from './events.ts';

const HOST = 'tools.song-zh.com';
const AT = new Date('2026-12-12T00:00:00Z');

describe('PostHog 是否启用', () => {
  test('正式域名且 token 非空时启用', () => {
    expect(isProductAnalyticsEnabled(HOST, 'phc_test')).toBe(true);
  });

  test('空 token 不启用', () => {
    expect(isProductAnalyticsEnabled(HOST, '  ')).toBe(false);
  });

  test('localhost 不启用', () => {
    expect(isProductAnalyticsEnabled('localhost', 'phc_test')).toBe(false);
  });

  test('workers.dev 不启用', () => {
    expect(
      isProductAnalyticsEnabled(
        'pr-1-huan-tools.songzihuan.workers.dev',
        'phc',
      ),
    ).toBe(false);
  });

  test('site.posthogKey 为共用项目 token', () => {
    expect(config.site.posthogKey).toBe(
      'phc_mCzoy7upLZ2gRp8VeTmYQyp37NRedF5Qb8gUAjhQDi65',
    );
  });
});

describe('PostHog 配置', () => {
  test('api_host 指向本站 /hz', () => {
    expect(buildPosthogConfig(`https://${HOST}`).api_host).toBe(
      `https://${HOST}/hz`,
    );
  });

  test('关闭自动采集', () => {
    expect(buildPosthogConfig(`https://${HOST}`).autocapture).toBe(false);
  });

  test('关闭自动 pageview', () => {
    expect(buildPosthogConfig(`https://${HOST}`).capture_pageview).toBe(false);
  });

  test('关闭离开事件', () => {
    expect(buildPosthogConfig(`https://${HOST}`).capture_pageleave).toBe(false);
  });

  test('关闭会话录屏', () => {
    expect(
      buildPosthogConfig(`https://${HOST}`).disable_session_recording,
    ).toBe(true);
  });

  test('before_send 去掉当前网址里的搜索词并保留普通查询参数', () => {
    const hook = buildPosthogConfig(`https://${HOST}`).before_send;
    const send = Array.isArray(hook) ? hook[0] : hook;
    const sent = send?.({
      uuid: '1',
      event: 'tool_opened',
      properties: {
        $current_url: `https://${HOST}/devformat/?utm_source=home&q=secret`,
      },
    });
    expect(sent?.properties.$current_url).toBe(
      `https://${HOST}/devformat/?utm_source=home`,
    );
  });
});

describe('事件属性脱敏', () => {
  test('丢掉 filename', () => {
    const clean = sanitizeEventProperties({
      tool: 'image',
      filename: 'secret.png',
    });
    expect(clean.filename).toBeUndefined();
  });

  test('保留 tool', () => {
    const clean = sanitizeEventProperties({
      tool: 'image',
      filename: 'secret.png',
    });
    expect(clean.tool).toBe('image');
  });

  test('丢掉带协议的字符串', () => {
    const clean = sanitizeEventProperties({
      tool: 'image',
      note: 'https://example.com/a.png',
    });
    expect(clean.note).toBeUndefined();
  });

  test('保留 action', () => {
    const clean = sanitizeEventProperties({
      tool: 'devformat',
      action: 'json',
      result: '{"a":1}',
    });
    expect(clean.action).toBe('json');
  });
});

describe('事件队列', () => {
  test('SDK 就绪前的事件按发生时刻补发', async () => {
    const captured: Date[] = [];
    const analytics = createProductAnalytics({
      token: 'phc_test',
      hostname: HOST,
      now: () => AT,
      schedule: (run) => run(),
      load: async () => ({
        capture: (_name, _properties, at) => captured.push(at),
      }),
    });
    analytics.track('tool_opened', { tool: 'image' });
    analytics.start();
    await Promise.resolve();
    expect(captured[0]?.toISOString()).toBe(AT.toISOString());
  });

  test('非生产域名不加载 SDK', async () => {
    let loaded = false;
    const analytics = createProductAnalytics({
      token: 'phc_test',
      hostname: 'localhost',
      schedule: (run) => run(),
      load: async () => {
        loaded = true;
        return { capture: () => {} };
      },
    });
    analytics.track('tool_opened', { tool: 'image' });
    analytics.start();
    await Promise.resolve();
    expect(loaded).toBe(false);
  });

  test('超过队列上限时丢掉最早的事件', async () => {
    const captured: string[] = [];
    let tick = 0;
    const analytics = createProductAnalytics({
      token: 'phc_test',
      hostname: HOST,
      now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, tick++)),
      schedule: (run) => run(),
      load: async () => ({
        capture: (_name, _properties, at) => {
          captured.push(String(at.getUTCSeconds()));
        },
      }),
    });
    for (let index = 0; index < ANALYTICS_QUEUE_LIMIT + 1; index += 1) {
      analytics.track('tool_opened', { tool: 'image' });
    }
    analytics.start();
    await Promise.resolve();
    expect(captured[0]).toBe('1');
  });

  test('超过队列上限后仍只保留 50 条', async () => {
    const captured: string[] = [];
    const analytics = createProductAnalytics({
      token: 'phc_test',
      hostname: HOST,
      schedule: (run) => run(),
      load: async () => ({
        capture: () => {
          captured.push('sent');
        },
      }),
    });
    for (let index = 0; index < ANALYTICS_QUEUE_LIMIT + 1; index += 1) {
      analytics.track('tool_opened', { tool: 'image' });
    }
    analytics.start();
    await Promise.resolve();
    expect(captured.length).toBe(ANALYTICS_QUEUE_LIMIT);
  });
});

describe('外链在 SDK 就绪前立刻送出', () => {
  test('未加载时调用 deliverOutbound，不进入稍后补发', async () => {
    const delivered: string[] = [];
    const captured: string[] = [];
    const analytics = createProductAnalytics({
      token: 'phc_test',
      hostname: HOST,
      schedule: (run) => run(),
      deliverOutbound: (target) => delivered.push(target),
      load: async () => ({
        capture: (name) => captured.push(name),
      }),
    });
    analytics.track('outbound_clicked', { target: 'github' });
    analytics.start();
    await Promise.resolve();
    expect(captured).toEqual([]);
  });

  test('未加载时把已校验的 target 与 placement 交给 deliverOutbound', () => {
    const delivered: { target: string; placement?: string }[] = [];
    const analytics = createProductAnalytics({
      token: 'phc_test',
      hostname: HOST,
      schedule: (run) => run(),
      deliverOutbound: (target, placement) => {
        delivered.push({ target, placement });
      },
      load: async () => ({ capture: () => {} }),
    });
    analytics.track('outbound_clicked', {
      target: 'applaunch',
      placement: 'header',
    });
    expect(delivered[0]).toEqual({
      target: 'applaunch',
      placement: 'header',
    });
  });

  test('SDK 事件包含 target 与 placement', async () => {
    let properties: Record<string, unknown> | undefined;
    const analytics = createProductAnalytics({
      token: 'phc_test',
      hostname: HOST,
      schedule: (run) => run(),
      load: async () => ({
        capture: (_name, capturedProperties) => {
          properties = capturedProperties;
        },
      }),
    });
    analytics.track('outbound_clicked', {
      target: 'applaunch',
      placement: 'discover',
    });
    analytics.start();
    await Promise.resolve();
    expect(properties?.target).toBe('applaunch');
    expect(properties?.placement).toBe('discover');
  });

  test('localhost 不调用 deliverOutbound', () => {
    let calls = 0;
    const analytics = createProductAnalytics({
      token: 'phc_test',
      hostname: 'localhost',
      schedule: (run) => run(),
      deliverOutbound: () => {
        calls += 1;
      },
      load: async () => ({ capture: () => {} }),
    });
    analytics.track('outbound_clicked', { target: 'x' });
    expect(calls).toBe(0);
  });
});
