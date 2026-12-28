import { expect, test } from 'vitest';
import { isCurrentLogoRequest, logoFileError, MAX_LOGO_BYTES } from './logo.ts';

test('PNG Logo 通过类型检查', () => {
  expect(
    logoFileError({ type: 'image/png', name: 'logo.png', size: 12 }),
  ).toBeNull();
});

test('GIF Logo 的错误码为 unsupported', () => {
  expect(logoFileError({ type: 'image/gif', name: 'logo.gif', size: 12 })).toBe(
    'unsupported',
  );
});

test('读取序号等于当前序号时接受这次 Logo 结果', () => {
  expect(isCurrentLogoRequest(2, 2)).toBe(true);
});

test('读取序号落后于当前序号时丢弃这次 Logo 结果', () => {
  expect(isCurrentLogoRequest(1, 2)).toBe(false);
});

test('超过上限的 Logo 错误码为 too-large', () => {
  expect(
    logoFileError({
      type: 'image/png',
      name: 'logo.png',
      size: MAX_LOGO_BYTES + 1,
    }),
  ).toBe('too-large');
});
