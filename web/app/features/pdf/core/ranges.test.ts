import { expect, test } from 'vitest';
import { parsePageRanges } from './ranges.ts';

test('1-3,5 在 5 页文档中得到 1、2、3、5', () => {
  expect(parsePageRanges('1-3,5', 5)).toEqual({
    ok: true,
    pages: [1, 2, 3, 5],
  });
});

test('中文逗号、顿号和波浪号归一后得到 1、2、3、5', () => {
  expect(parsePageRanges('1～3、5', 5)).toEqual({
    ok: true,
    pages: [1, 2, 3, 5],
  });
});

test('空页码得到 invalid', () => {
  expect(parsePageRanges('  ', 3)).toEqual({ ok: false, reason: 'invalid' });
});

test('结束页小于起始页得到 invalid', () => {
  expect(parsePageRanges('3-1', 5)).toEqual({ ok: false, reason: 'invalid' });
});

test('页码 6 超出 5 页文档得到 out-of-range', () => {
  expect(parsePageRanges('6', 5)).toEqual({
    ok: false,
    reason: 'out-of-range',
  });
});
