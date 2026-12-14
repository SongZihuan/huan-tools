import {
  API_OUTDATED,
  API_VERSION,
  API_VERSION_HEADER,
} from '@huan-tools/shared/api-version';
import { expect, test } from 'vitest';
import { createApp } from './app.ts';

test('GET /api/health 返回 status ok', async () => {
  const response = await createApp().request(
    'https://tools.song-zh.com/api/health',
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('GET /api/health 携带匹配版本头时返回 200', async () => {
  const response = await createApp().request(
    'https://tools.song-zh.com/api/health',
    { headers: { [API_VERSION_HEADER]: String(API_VERSION) } },
  );

  expect(response.status).toBe(200);
});

test('GET /api/health 携带过期版本头时返回 409 与 api_outdated', async () => {
  const response = await createApp().request(
    'https://tools.song-zh.com/api/health',
    { headers: { [API_VERSION_HEADER]: String(API_VERSION + 1) } },
  );
  const body = (await response.json()) as { error?: { code?: string } };

  expect(response.status).toBe(409);
  expect(body.error?.code).toBe(API_OUTDATED);
});

test('/hz/* 统计转发不受 X-Api-Version 请求头拦截', async () => {
  const app = createApp(async () => new Response('ok', { status: 200 }));

  const response = await app.request('https://tools.song-zh.com/hz/e/', {
    method: 'POST',
    headers: { [API_VERSION_HEADER]: '0' },
    body: '{}',
  });

  expect(response.status).toBe(200);
});
