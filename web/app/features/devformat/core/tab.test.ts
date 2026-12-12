import { expect, test } from 'vitest';
import { hashTabSearch, tabFromLocation, tabQuery } from './tab.ts';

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

test('切换标签的查询只保留 tab', () => {
  expect(tabQuery('json')).toBe('?tab=json');
});

test('哈希 timestamp 改写成 tab 查询', () => {
  expect(hashTabSearch('', '#timestamp')).toBe('?tab=timestamp');
});

test('哈希改写保留 utm 并写入 tab', () => {
  expect(hashTabSearch('?utm_source=newsletter', '#base64')).toBe(
    '?utm_source=newsletter&tab=base64',
  );
});

test('哈希改写去掉敏感查询 q', () => {
  expect(hashTabSearch('?q=secret&utm_source=newsletter', '#base64')).toBe(
    '?utm_source=newsletter&tab=base64',
  );
});

test('查询里已有 tab 时不改写哈希', () => {
  expect(
    hashTabSearch('?utm_source=newsletter&tab=json', '#base64'),
  ).toBeNull();
});

test('无关哈希不改写成 tab 查询', () => {
  expect(hashTabSearch('', '#secret')).toBeNull();
});

test('?tab=JSON 且没有哈希时返回空', () => {
  expect(tabFromLocation('?tab=JSON', '')).toBeNull();
});
