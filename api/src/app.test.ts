import { expect, test } from 'vitest';
import { createApp } from './app.ts';

test('GET /api/health 返回 status ok', async () => {
  const response = await createApp().request(
    'https://tools.song-zh.com/api/health',
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: 'ok' });
});
