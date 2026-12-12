import { expect, test } from 'vitest';
import { formatBytes, savingsOf } from './bytes.ts';

test('不足 1 KB 的字节数显示为 B', () => {
  expect(formatBytes(512)).toBe('512 B');
});

test('380 KiB 显示为 380 KB', () => {
  expect(formatBytes(380 * 1024)).toBe('380 KB');
});

test('2.4 MiB 显示为 2.4 MB', () => {
  expect(formatBytes(Math.round(2.4 * 1024 * 1024))).toBe('2.4 MB');
});

test('1000 字节压到 160 字节时节省 84%', () => {
  expect(savingsOf(1000, 160)).toEqual({ percent: 84, larger: false });
});

test('处理后比原图大时节省比例为负且 larger 为 true', () => {
  expect(savingsOf(1000, 1800)).toEqual({ percent: -80, larger: true });
});

test('原图体积为 0 时节省比例为 0', () => {
  expect(savingsOf(0, 10)).toEqual({ percent: 0, larger: false });
});
