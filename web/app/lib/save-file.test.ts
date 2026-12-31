import { expect, test } from 'vitest';
import { isTouchMobileDevice, saveFile } from './save-file.ts';

const blob = new Blob(['file'], { type: 'application/pdf' });

const macSafari = {
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
  maxTouchPoints: 0,
  coarsePointer: false,
} as const;

const windowsTouchLaptop = {
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  maxTouchPoints: 10,
  coarsePointer: true,
} as const;

const iPhone = {
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  maxTouchPoints: 5,
  coarsePointer: true,
} as const;

const androidPhone = {
  userAgent:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  maxTouchPoints: 5,
  coarsePointer: true,
} as const;

const iPadOsDesktopUa = {
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
  maxTouchPoints: 5,
  coarsePointer: false,
} as const;

test('macOS Safari 的 DeviceHints 判定为非触屏移动设备', () => {
  expect(isTouchMobileDevice(macSafari)).toBe(false);
});

test('带触屏的 Windows 桌面 DeviceHints 判定为非触屏移动设备', () => {
  expect(isTouchMobileDevice(windowsTouchLaptop)).toBe(false);
});

test('iPhone 的 DeviceHints 判定为触屏移动设备', () => {
  expect(isTouchMobileDevice(iPhone)).toBe(true);
});

test('Android 手机的 DeviceHints 判定为触屏移动设备', () => {
  expect(isTouchMobileDevice(androidPhone)).toBe(true);
});

test('iPadOS 桌面 UA 的 DeviceHints 判定为触屏移动设备', () => {
  expect(isTouchMobileDevice(iPadOsDesktopUa)).toBe(true);
});

test('matchMedia 不可用时 iPhone UA 判定为触屏移动设备', () => {
  expect(
    isTouchMobileDevice({
      userAgent: iPhone.userAgent,
      maxTouchPoints: iPhone.maxTouchPoints,
      coarsePointer: null,
    }),
  ).toBe(true);
});

test('matchMedia 不可用时 macOS UA 判定为非触屏移动设备', () => {
  expect(
    isTouchMobileDevice({
      userAgent: macSafari.userAgent,
      maxTouchPoints: macSafari.maxTouchPoints,
      coarsePointer: null,
    }),
  ).toBe(false);
});

test('桌面保存时不调用分享', async () => {
  let shared = false;
  await saveFile(blob, 'merged.pdf', {
    preferShare: false,
    canShare: () => true,
    share: async () => {
      shared = true;
    },
    download: () => {},
  });
  expect(shared).toBe(false);
});

test('桌面保存时调用本地下载', async () => {
  let downloaded = false;
  await saveFile(blob, 'merged.pdf', {
    preferShare: false,
    canShare: () => true,
    share: async () => {},
    download: () => {
      downloaded = true;
    },
  });
  expect(downloaded).toBe(true);
});

test('触屏移动设备保存时调用分享', async () => {
  let shared = false;
  await saveFile(blob, 'merged.pdf', {
    preferShare: true,
    canShare: () => true,
    share: async () => {
      shared = true;
    },
    download: () => {},
  });
  expect(shared).toBe(true);
});

test('触屏移动设备保存时不调用本地下载', async () => {
  let downloaded = false;
  await saveFile(blob, 'merged.pdf', {
    preferShare: true,
    canShare: () => true,
    share: async () => {},
    download: () => {
      downloaded = true;
    },
  });
  expect(downloaded).toBe(false);
});

test('用户取消分享时 saveFile 返回 false', async () => {
  const saved = await saveFile(blob, 'merged.pdf', {
    preferShare: true,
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
  await saveFile(blob, 'merged.pdf', {
    preferShare: true,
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

test('分享成功时 saveFile 返回 true', async () => {
  const saved = await saveFile(blob, 'merged.pdf', {
    preferShare: true,
    canShare: () => true,
    share: async () => {},
    download: () => {},
  });
  expect(saved).toBe(true);
});

test('不能分享文件时调用本地下载', async () => {
  let downloaded = false;
  await saveFile(blob, 'merged.pdf', {
    preferShare: true,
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
