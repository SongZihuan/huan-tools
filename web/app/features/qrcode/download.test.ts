import { expect, test } from 'vitest';
import { saveQrBlob } from './download.ts';

const blob = new Blob(['qr'], { type: 'image/png' });

test('用户取消分享时 saveQrBlob 返回 false', async () => {
  const saved = await saveQrBlob(blob, 'qrcode.png', {
    canShare: () => true,
    share: async () => {
      throw abortError();
    },
    download: () => {},
  });
  expect(saved).toBe(false);
});

test('用户取消分享时不触发本地下载', async () => {
  let downloaded = false;
  await saveQrBlob(blob, 'qrcode.png', {
    canShare: () => true,
    share: async () => {
      throw abortError();
    },
    download: () => {
      downloaded = true;
    },
  });
  expect(downloaded).toBe(false);
});

test('分享成功时 saveQrBlob 返回 true', async () => {
  const saved = await saveQrBlob(blob, 'qrcode.png', {
    canShare: () => true,
    share: async () => {},
    download: () => {},
  });
  expect(saved).toBe(true);
});

test('不能分享文件时 saveQrBlob 返回 true', async () => {
  const saved = await saveQrBlob(blob, 'qrcode.png', {
    canShare: () => false,
    share: async () => {},
    download: () => {},
  });
  expect(saved).toBe(true);
});

test('不能分享文件时调用本地下载', async () => {
  let downloaded = false;
  await saveQrBlob(blob, 'qrcode.png', {
    canShare: () => false,
    share: async () => {},
    download: () => {
      downloaded = true;
    },
  });
  expect(downloaded).toBe(true);
});

function abortError(): Error {
  const error = new Error('cancelled');
  error.name = 'AbortError';
  return error;
}
