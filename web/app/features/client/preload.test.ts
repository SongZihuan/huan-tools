import { expect, test } from 'vitest';
import {
  afterSuccessfulLoad,
  applyPreloadFailure,
  clearStalePreloadPrompt,
  initialPreloadMemory,
  markPrompt,
  onPathCommit,
  PRELOAD_PROMPT_KEY,
  preloadAction,
  shouldReloadPreloadError,
} from './preload.ts';

const scriptUrl = '/assets/entry-aaaa1111.js';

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

test('第二次脚本预加载失败后需要显示手动刷新', () => {
  const once = applyPreloadFailure(initialPreloadMemory(), scriptUrl);
  const twice = applyPreloadFailure(once, scriptUrl);
  expect(twice.prompt).toBe(true);
});

test('成功加载后的新文档不再保留手动刷新提示', () => {
  const failed = applyPreloadFailure(
    applyPreloadFailure(initialPreloadMemory(), scriptUrl),
    scriptUrl,
  );
  expect(afterSuccessfulLoad(failed).prompt).toBe(false);
});

test('失败导航提交目标路径后仍显示手动刷新', () => {
  const marked = markPrompt({
    visible: false,
    failedNavigationPending: false,
  });
  expect(onPathCommit(marked).visible).toBe(true);
});

test('失败之后的下一次无报错导航不再显示手动刷新', () => {
  const afterFailure = onPathCommit(
    markPrompt({ visible: false, failedNavigationPending: false }),
  );
  expect(onPathCommit(afterFailure).visible).toBe(false);
});

test('成功初始化会清掉残留的手动刷新标志', () => {
  const keys = new Set([PRELOAD_PROMPT_KEY]);
  clearStalePreloadPrompt({
    removeItem(key) {
      keys.delete(key);
    },
  });
  expect(keys.has(PRELOAD_PROMPT_KEY)).toBe(false);
});

test('字体地址失败时不刷新', () => {
  expect(
    shouldReloadPreloadError({
      url: '/assets/noto-sans.woff2',
      alreadyRetried: false,
    }),
  ).toBe(false);
});
