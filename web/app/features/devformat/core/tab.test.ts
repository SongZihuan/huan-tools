import { expect, test } from 'vitest';
import { tabFromLocation } from './tab.ts';

test('?tab=timestamp 定位到时间戳', () => {
  expect(tabFromLocation('?tab=timestamp', '')).toBe('timestamp');
});

test('哈希 timestamp 在没有查询参数时生效', () => {
  expect(tabFromLocation('', '#timestamp')).toBe('timestamp');
});

test('#tab=base64 定位到 Base64', () => {
  expect(tabFromLocation('', '#tab=base64')).toBe('base64');
});

test('查询参数优先于哈希', () => {
  expect(tabFromLocation('?tab=url', '#json')).toBe('url');
});

test('未知标签返回空', () => {
  expect(tabFromLocation('?tab=nope', '')).toBeNull();
});

test('?tab=JSON 且没有哈希时返回空', () => {
  expect(tabFromLocation('?tab=JSON', '')).toBeNull();
});
