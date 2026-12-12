import { expect, test } from 'vitest';
import { createApp } from '../app.ts';
import {
  POSTHOG_ASSET_HOST,
  POSTHOG_EVENT_HOST,
  resolvePosthogTarget,
} from './proxy.ts';

test('事件路径 /e/ 解析到 PostHog 采集主机', () => {
  expect(resolvePosthogTarget('/e/')).toBe(POSTHOG_EVENT_HOST);
});

test('静态路径 /static/ 解析到 PostHog 资源主机', () => {
  expect(resolvePosthogTarget('/static/array.js')).toBe(POSTHOG_ASSET_HOST);
});

test('配置路径 /array/ 解析到 PostHog 资源主机', () => {
  expect(resolvePosthogTarget('/array/phc_test/config.js')).toBe(
    POSTHOG_ASSET_HOST,
  );
});

test('会话回放路径 /s/ 不在白名单', () => {
  expect(resolvePosthogTarget('/s/')).toBeNull();
});

test('包含 .. 的路径不在白名单', () => {
  expect(resolvePosthogTarget('/e/../secret')).toBeNull();
});

test('PUT /hz/e/ 返回 405', async () => {
  const response = await createApp().request(
    'https://tools.song-zh.com/hz/e/',
    {
      method: 'PUT',
    },
  );
  expect(response.status).toBe(405);
});

test('未列入白名单的 /hz/s/ 返回 404', async () => {
  const response = await createApp().request('https://tools.song-zh.com/hz/s/');
  expect(response.status).toBe(404);
});

test('转发时去掉 Cookie 并请求采集主机', async () => {
  let forwarded = '';
  let cookie: string | null = 'present';
  const response = await createApp(async (input, init) => {
    forwarded = input;
    cookie = new Headers(init.headers).get('cookie');
    return new Response('ok', { status: 200 });
  }).request('https://tools.song-zh.com/hz/e/?ip=1', {
    method: 'POST',
    headers: { cookie: 'session=1', 'content-type': 'application/json' },
    body: '{}',
  });
  expect(response.status).toBe(200);
  expect(forwarded).toBe(`https://${POSTHOG_EVENT_HOST}/e/?ip=1`);
  expect(cookie).toBeNull();
});

test('上游失败时返回 502 且响应不含请求正文', async () => {
  const response = await createApp(async () => {
    throw new Error('down');
  }).request('https://tools.song-zh.com/hz/batch/', {
    method: 'POST',
    body: '{"event":"secret"}',
  });
  expect(response.status).toBe(502);
  expect(await response.text()).not.toContain('secret');
});

test('超过 1MB 的 Content-Length 返回 413', async () => {
  const response = await createApp().request(
    'https://tools.song-zh.com/hz/batch/',
    {
      method: 'POST',
      headers: { 'content-length': '1000001' },
      body: 'x',
    },
  );
  expect(response.status).toBe(413);
});
