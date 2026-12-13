import { expect, test } from 'vitest';
import {
  acceptShareNotice,
  repeatedStatus,
  shareNotice,
} from './share-notice.ts';
import { headerText } from './text.ts';

test('复制成功时按钮仍显示已复制', () => {
  expect(shareNotice('copied', false)?.visible).toBe(headerText.copied);
});

test('复制成功时读屏播报链接已复制', () => {
  expect(shareNotice('copied', false)?.status).toBe(headerText.copiedStatus);
});

test('没有分享接口且复制失败时读屏播报复制失败', () => {
  expect(shareNotice('unavailable', false)?.status).toBe(headerText.copyFailed);
});

test('用户取消分享时不提示', () => {
  expect(shareNotice('cancelled', true)).toBeNull();
});

test('原生分享成功时不提示', () => {
  expect(shareNotice('shared', true)).toBeNull();
});

test('原生分享失败时不改成复制失败', () => {
  expect(shareNotice('unavailable', true)).toBeNull();
});

test('较早的分享请求不再更新提示', () => {
  expect(acceptShareNotice(1, 2)).toBe(false);
});

test('最新的分享请求可以更新提示', () => {
  expect(acceptShareNotice(2, 2)).toBe(true);
});

test('同一句连续两次播报的文本不同', () => {
  const first = repeatedStatus(headerText.copiedStatus, 1);
  const second = repeatedStatus(headerText.copiedStatus, 2);
  expect(first === second).toBe(false);
});

test('重复播报仍以链接已复制开头', () => {
  expect(
    repeatedStatus(headerText.copiedStatus, 2).startsWith(
      headerText.copiedStatus,
    ),
  ).toBe(true);
});
