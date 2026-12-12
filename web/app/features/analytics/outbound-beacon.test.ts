import { expect, test } from 'vitest';
import {
  deliverOutboundClick,
  OUTBOUND_CAPTURE_PATH,
  outboundCaptureBody,
} from './outbound-beacon.ts';

const AT = new Date('2026-12-12T00:00:00Z');

test('外链载荷只带 target', () => {
  const body = outboundCaptureBody('phc_test', 'song_zh', AT, 'distinct-1');
  expect(JSON.parse(body).properties.target).toBe('song_zh');
});

test('外链载荷不含页面地址', () => {
  const body = outboundCaptureBody('phc_test', 'github', AT, 'distinct-1');
  expect(body.includes('http')).toBe(false);
});

test('sendBeacon 发往同域 /hz/capture/', () => {
  let sent = '';
  deliverOutboundClick(
    'phc_test',
    'x',
    'https://tools.song-zh.com',
    {
      sendBeacon: (url) => {
        sent = url;
        return true;
      },
    },
    AT,
    'distinct-1',
  );
  expect(sent).toBe(`https://tools.song-zh.com${OUTBOUND_CAPTURE_PATH}`);
});

test('sendBeacon 失败时改用 keepalive fetch', async () => {
  let keepalive = false;
  deliverOutboundClick(
    'phc_test',
    'github',
    'https://tools.song-zh.com',
    {
      sendBeacon: () => false,
      fetch: async (_url, init) => {
        keepalive = init.keepalive === true;
      },
    },
    AT,
    'distinct-1',
  );
  await Promise.resolve();
  expect(keepalive).toBe(true);
});
