import { expect, test } from 'vitest';
import { runPackDownload } from './pack-download.ts';

test('打包进行中再次调用不会执行第二次打包', async () => {
  const packing = { current: false };
  let runs = 0;
  let release: (() => void) | undefined;
  const first = runPackDownload(
    packing,
    () => {},
    () => {},
    () => {
      runs += 1;
      return new Promise<void>((resolve) => {
        release = resolve;
      });
    },
    '打包失败',
  );
  await runPackDownload(
    packing,
    () => {},
    () => {},
    () => {
      runs += 1;
    },
    '打包失败',
  );
  release?.();
  await first;

  expect(runs).toBe(1);
});

test('打包失败时错误回调收到失败文案', async () => {
  const packing = { current: false };
  let message: string | null = null;
  await runPackDownload(
    packing,
    () => {},
    (next) => {
      message = next;
    },
    () => {
      throw new Error('zip');
    },
    '打包失败',
  );

  expect(message).toBe('打包失败');
});

test('打包成功时错误回调收到 null', async () => {
  const packing = { current: false };
  let message: string | null = '旧错误';
  await runPackDownload(
    packing,
    () => {},
    (next) => {
      message = next;
    },
    () => {},
    '打包失败',
  );

  expect(message).toBeNull();
});

test('打包结束后 packing 标记回到 false', async () => {
  const packing = { current: false };
  await runPackDownload(
    packing,
    () => {},
    () => {},
    () => {},
    '打包失败',
  );

  expect(packing.current).toBe(false);
});
