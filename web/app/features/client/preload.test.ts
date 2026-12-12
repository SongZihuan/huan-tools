import { expect, test } from 'vitest';
import { preloadAction, shouldReloadPreloadError } from './preload.ts';

test('脚本预加载失败且本会话还没刷新时允许刷新', () => {
  expect(
    shouldReloadPreloadError({
      url: 'https://tools.song-zh.com/assets/entry-aaaa1111.js',
      alreadyRetried: false,
    }),
  ).toBe(true);
});

test('同一会话已经刷新过时不再自动刷新', () => {
  expect(
    shouldReloadPreloadError({
      url: '/assets/entry-aaaa1111.js',
      alreadyRetried: true,
    }),
  ).toBe(false);
});

test('同一会话已经刷新过后改为提示手动刷新', () => {
  expect(
    preloadAction({
      url: '/assets/entry-aaaa1111.js',
      alreadyRetried: true,
    }),
  ).toBe('prompt');
});

test('图片地址失败时不刷新', () => {
  expect(
    shouldReloadPreloadError({
      url: '/icon-512.png',
      alreadyRetried: false,
    }),
  ).toBe(false);
});

test('字体地址失败时不刷新', () => {
  expect(
    shouldReloadPreloadError({
      url: '/assets/noto-sans.woff2',
      alreadyRetried: false,
    }),
  ).toBe(false);
});
