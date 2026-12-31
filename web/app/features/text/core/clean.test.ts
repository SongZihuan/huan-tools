import { expect, test } from 'vitest';
import { cleanText } from './clean.ts';

test('连续空格收成一个空格', () => {
  expect(cleanText('a  b', 'spaces')).toBe('a b');
});

test('行首行尾空白被去掉', () => {
  expect(cleanText('  a  ', 'spaces')).toBe('a');
});

test('去除空行后只留下有内容的行', () => {
  expect(cleanText('a\n\nb', 'blankLines')).toBe('a\nb');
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
