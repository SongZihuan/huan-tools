import { expect, test } from 'vitest';
import { queryPairs, transformUrl } from './url.ts';

test('组件编码会转义协议里的冒号和斜杠', () => {
  const result = transformUrl('https://example.com/a b', 'component', 'encode');
  expect(result.ok ? result.text : null).toBe(
    'https%3A%2F%2Fexample.com%2Fa%20b',
  );
});

test('完整链接编码保留协议和斜杠', () => {
  const result = transformUrl('https://example.com/a b', 'uri', 'encode');
  expect(result.ok ? result.text : null).toBe('https://example.com/a%20b');
});

test('组件编码会转义中文', () => {
  const result = transformUrl('中文', 'component', 'encode');
  expect(result.ok ? result.text : null).toBe('%E4%B8%AD%E6%96%87');
});

test('组件解码把 %E4%B8%AD 还原为中', () => {
  const result = transformUrl('%E4%B8%AD', 'component', 'decode');
  expect(result.ok ? result.text : null).toBe('中');
});

test('单独的 % 在组件解码时错误码是 invalid-percent', () => {
  const result = transformUrl('%', 'component', 'decode');
  expect(result.ok ? null : result.code).toBe('invalid-percent');
});

test('%ZZ 在组件解码时错误码是 invalid-percent', () => {
  const result = transformUrl('%ZZ', 'component', 'decode');
  expect(result.ok ? null : result.code).toBe('invalid-percent');
});

test('不完整的 %E4 在完整链接解码时错误码是 invalid-percent', () => {
  const result = transformUrl('%E4', 'uri', 'decode');
  expect(result.ok ? null : result.code).toBe('invalid-percent');
});

test('查询参数中的百分号中文会解码', () => {
  const pairs = queryPairs(
    'https://example.com/search?q=%E4%BB%A3%E7%A0%81%E5%B0%8F%E6%A1%93&lang=zh-CN#x',
  );
  expect(pairs[0]?.value).toBe('代码小桓');
});

test('重复的查询参数按出现顺序保留两个值', () => {
  const pairs = queryPairs('https://example.com/?a=1&a=2');
  expect(pairs.map((pair) => pair.value).join(',')).toBe('1,2');
});

test('井号后的片段不进入查询参数', () => {
  const pairs = queryPairs('https://example.com/?q=1#a=2');
  expect(pairs.map((pair) => pair.key).join(',')).toBe('q');
});

test('没有查询串时参数列表为空', () => {
  expect(queryPairs('https://example.com/path')).toHaveLength(0);
});

test('路径里的等号不会被当成查询参数', () => {
  expect(queryPairs('https://example.com/a=b')).toHaveLength(0);
});

test('裸查询串 a=1&b=2 解析出 b 的值', () => {
  const pairs = queryPairs('a=1&b=2');
  expect(pairs.find((pair) => pair.key === 'b')?.value).toBe('2');
});

test('查询值里的加号解码为空格', () => {
  const pairs = queryPairs('a=hello+world');
  expect(pairs[0]?.value).toBe('hello world');
});

test('值里含空格的裸查询仍解析出 q', () => {
  const pairs = queryPairs('q=代码 小桓&lang=zh-CN&empty=');
  expect(pairs.find((pair) => pair.key === 'q')?.value).toBe('代码 小桓');
});

test('裸查询里的空值保留为空字符串', () => {
  const pairs = queryPairs('q=代码 小桓&lang=zh-CN&empty=');
  expect(pairs.find((pair) => pair.key === 'empty')?.value).toBe('');
});

test('裸查询 a=1&flag 保留没有等号的 flag', () => {
  const pairs = queryPairs('a=1&flag');
  expect(pairs.find((pair) => pair.key === 'flag')?.value).toBe('');
});

test('裸查询 flag&a=1 解析出 a 的值', () => {
  const pairs = queryPairs('flag&a=1');
  expect(pairs.find((pair) => pair.key === 'a')?.value).toBe('1');
});

test('裸查询 a=1& 只保留 a', () => {
  expect(
    queryPairs('a=1&')
      .map((pair) => pair.key)
      .join(','),
  ).toBe('a');
});

test('裸查询 a=1&&b=2 的键是 a,b', () => {
  expect(
    queryPairs('a=1&&b=2')
      .map((pair) => pair.key)
      .join(','),
  ).toBe('a,b');
});

test('含换行的裸文本不解析出查询参数', () => {
  expect(queryPairs('a=1\nb=2')).toHaveLength(0);
});

test('孤立代理项编码的错误码是 invalid-character', () => {
  const result = transformUrl('\uD800', 'component', 'encode');
  expect(result.ok ? null : result.code).toBe('invalid-character');
});
