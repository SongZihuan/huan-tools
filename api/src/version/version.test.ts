import {
  API_OUTDATED,
  API_VERSION,
  API_VERSION_HEADER,
} from '@huan-tools/shared/api-version';
import { Hono } from 'hono';
import { expect, test } from 'vitest';
import { apiVersion } from './index.ts';

function createTestApp() {
  const app = new Hono();
  app.use('/api/*', apiVersion);
  app.get('/api/ping', (c) => c.json({ ok: true }));
  return app;
}

test('未携带 X-Api-Version 请求头时放行并返回 200', async () => {
  const app = createTestApp();

  const res = await app.request('https://tools.song-zh.com/api/ping');

  expect(res.status).toBe(200);
});

test('X-Api-Version 与当前版本一致时放行并返回 200', async () => {
  const app = createTestApp();

  const res = await app.request('https://tools.song-zh.com/api/ping', {
    headers: { [API_VERSION_HEADER]: String(API_VERSION) },
  });

  expect(res.status).toBe(200);
});

test('X-Api-Version 与当前版本不一致时返回 409 且错误码为 api_outdated', async () => {
  const app = createTestApp();

  const res = await app.request('https://tools.song-zh.com/api/ping', {
    headers: { [API_VERSION_HEADER]: String(API_VERSION + 1) },
  });
  const body = (await res.json()) as { error?: { code?: string } };

  expect(res.status).toBe(409);
  expect(body.error?.code).toBe(API_OUTDATED);
});

test('版本不匹配响应头包含 cache-control no-store', async () => {
  const app = createTestApp();

  const res = await app.request('https://tools.song-zh.com/api/ping', {
    headers: { [API_VERSION_HEADER]: '0' },
  });

  expect(res.headers.get('cache-control')).toBe('no-store');
});
