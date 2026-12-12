import { expect, test } from 'vitest';
import { decodeBase64, encodeBase64 } from './base64.ts';

test('你好 的标准 Base64 是 5L2g5aW9', () => {
  expect(encodeBase64('你好', false)).toBe('5L2g5aW9');
});

test('😀 的标准 Base64 是 8J+YgA==', () => {
  expect(encodeBase64('😀', false)).toBe('8J+YgA==');
});

test('😀 的 URL-safe Base64 是 8J-YgA', () => {
  expect(encodeBase64('😀', true)).toBe('8J-YgA');
});

test('hello? 的标准 Base64 保留斜杠', () => {
  expect(encodeBase64('hello?', false)).toBe('aGVsbG8/');
});

test('hello? 的 URL-safe Base64 把斜杠换成下划线', () => {
  expect(encodeBase64('hello?', true)).toBe('aGVsbG8_');
});

test('标准 Base64 解码 8J+YgA== 得到 😀', () => {
  const result = decodeBase64('8J+YgA==', false);
  expect(result.ok ? result.text : null).toBe('😀');
});

test('URL-safe 解码 8J-YgA 得到 😀', () => {
  const result = decodeBase64('8J-YgA', true);
  expect(result.ok ? result.text : null).toBe('😀');
});

test('中文和 emoji 一起编码后再解码得到原文', () => {
  const encoded = encodeBase64('你好，世界 😀', false);
  const decoded = decodeBase64(encoded, false);
  expect(decoded.ok ? decoded.text : null).toBe('你好，世界 😀');
});

test('URL-safe 往返中文和 emoji 得到原文', () => {
  const encoded = encodeBase64('你好，世界 😀', true);
  const decoded = decodeBase64(encoded, true);
  expect(decoded.ok ? decoded.text : null).toBe('你好，世界 😀');
});

test('解码时忽略换行和空格', () => {
  const result = decodeBase64('5L2g\n5aW9', false);
  expect(result.ok ? result.text : null).toBe('你好');
});

test('感叹号的错误码是 invalid', () => {
  const result = decodeBase64('!!!!', false);
  expect(result.ok ? null : result.code).toBe('invalid');
});

test('字节 FF 的标准 Base64 错误码是 utf8', () => {
  const result = decodeBase64('/w==', false);
  expect(result.ok ? null : result.code).toBe('utf8');
});

test('URL-safe 模式拒绝标准字母表里的斜杠', () => {
  const result = decodeBase64('/w==', true);
  expect(result.ok ? null : result.code).toBe('invalid');
});

test('标准模式拒绝 URL-safe 的下划线', () => {
  const result = decodeBase64('_w', false);
  expect(result.ok ? null : result.code).toBe('invalid');
});
