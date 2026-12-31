import { expect, test } from 'vitest';
import { parsePageRanges, splitFileName } from './ranges.ts';

test('1-3,5 在 5 页文档中得到 1、2、3、5', () => {
  expect(parsePageRanges('1-3,5', 5)).toMatchObject({
    ok: true,
    pages: [1, 2, 3, 5],
  });
});

test('中文逗号、顿号和波浪号归一后得到 1、2、3、5', () => {
  expect(parsePageRanges('1～3、5', 5)).toMatchObject({
    ok: true,
    pages: [1, 2, 3, 5],
  });
});

test('重叠页码去掉后 repeated 为 true', () => {
  expect(parsePageRanges('1-2,2', 5)).toMatchObject({
    ok: true,
    pages: [1, 2],
    repeated: true,
  });
});

test('报告.pdf 与页码 1、2、3 的下载名为 报告-p1-3.pdf', () => {
  expect(splitFileName('报告.pdf', [1, 2, 3])).toBe('报告-p1-3.pdf');
});

test('去重后的页码 1、2 下载名为 report-p1-2.pdf', () => {
  expect(splitFileName('report.pdf', [1, 2])).toBe('report-p1-2.pdf');
});

test('不相邻页码 1、3 的下载名为 report-p1,3.pdf', () => {
  expect(splitFileName('report.pdf', [1, 3])).toBe('report-p1,3.pdf');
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
