import { expect, test } from 'vitest';
import { cleanText } from './clean.ts';

test('连续空格收成一个空格', () => {
  expect(cleanText('a  b', 'spaces')).toBe('a b');
});

test('行首行尾空白被去掉', () => {
  expect(cleanText('  a  ', 'spaces')).toBe('a');
});

test('单个全角空格在去除多余空格后保持不变', () => {
  expect(cleanText('你\u3000好', 'spaces')).toBe('你\u3000好');
});

test('连续全角空格收成一个半角空格', () => {
  expect(cleanText('你\u3000\u3000好', 'spaces')).toBe('你 好');
});

test('去除空行后段落之间的单个空行仍保留', () => {
  expect(cleanText('a\n\nb', 'blankLines')).toBe('a\n\nb');
});

test('连续两个空行压缩成一个空行', () => {
  expect(cleanText('a\n\n\nb', 'blankLines')).toBe('a\n\nb');
});

test('只含空白的连续空行压缩成一个空行', () => {
  expect(cleanText('a\n  \n\t\nb', 'blankLines')).toBe('a\n\nb');
});

test('文末单个空行在去除空行后仍保留', () => {
  expect(cleanText('a\n\n', 'blankLines')).toBe('a\n\n');
});

test('文末连续空行压缩后仍留下一个空行', () => {
  expect(cleanText('a\n\n\n', 'blankLines')).toBe('a\n\n');
});

test('CRLF 整理成 LF', () => {
  expect(cleanText('a\r\nb', 'newlines')).toBe('a\nb');
});

test('三个以上连续换行收成一个空行', () => {
  expect(cleanText('a\n\n\nb', 'newlines')).toBe('a\n\nb');
});

test('全角 ABC 转成半角 ABC', () => {
  expect(cleanText('ＡＢＣ', 'toHalf')).toBe('ABC');
});

test('全角空格转成半角空格', () => {
  expect(cleanText('\u3000', 'toHalf')).toBe(' ');
});

test('半角 ABC 转成全角 ABC', () => {
  expect(cleanText('ABC', 'toFull')).toBe('ＡＢＣ');
});

test('半角空格转成全角空格', () => {
  expect(cleanText(' ', 'toFull')).toBe('\u3000');
});

test('AbC 转大写得到 ABC', () => {
  expect(cleanText('AbC', 'upper')).toBe('ABC');
});

test('AbC 转小写得到 abc', () => {
  expect(cleanText('AbC', 'lower')).toBe('abc');
});
