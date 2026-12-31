import { expect, test } from 'vitest';
import { countText, READING_WORDS_PER_MINUTE } from './stats.ts';

test('空文本的字数是 0', () => {
  expect(countText('').words).toBe(0);
});

test('空文本的字符数是 0', () => {
  expect(countText('').characters).toBe(0);
});

test('空文本的行数是 0', () => {
  expect(countText('').lines).toBe(0);
});

test('空文本的段落数是 0', () => {
  expect(countText('').paragraphs).toBe(0);
});

test('空文本的阅读分钟是 0', () => {
  expect(countText('').readingMinutes).toBe(0);
});

test('你好世界 的字数是 4', () => {
  expect(countText('你好世界').words).toBe(4);
});

test('hello world 的字数是 2', () => {
  expect(countText('hello world').words).toBe(2);
});

test('你好 hello 的字数是 3', () => {
  expect(countText('你好 hello').words).toBe(3);
});

test('全角 ＡＢＣ 的字数是 1', () => {
  expect(countText('ＡＢＣ').words).toBe(1);
});

test('全角 １２３ 的字数是 1', () => {
  expect(countText('１２３').words).toBe(1);
});

test('café 的字数是 1', () => {
  expect(countText('café').words).toBe(1);
});

test('hello world 的字符数是 11', () => {
  expect(countText('hello world').characters).toBe(11);
});

test('😀 的字符数是 1', () => {
  expect(countText('😀').characters).toBe(1);
});

test('a 换行 b 的行数是 2', () => {
  expect(countText('a\nb').lines).toBe(2);
});

test('a CRLF b 的行数是 2', () => {
  expect(countText('a\r\nb').lines).toBe(2);
});

test('末尾换行计入一行', () => {
  expect(countText('a\n').lines).toBe(2);
});

test('两段中间空一行时段落数是 2', () => {
  expect(countText('第一段\n\n第二段').paragraphs).toBe(2);
});

test('只有空白的文本段落数是 0', () => {
  expect(countText('  \n\n  ').paragraphs).toBe(0);
});

test('有字时阅读分钟至少是 1', () => {
  expect(countText('字').readingMinutes).toBe(1);
});

test('字数等于每分钟阅读量时阅读分钟是 1', () => {
  const text = '字'.repeat(READING_WORDS_PER_MINUTE);
  expect(countText(text).readingMinutes).toBe(1);
});

test('字数比每分钟阅读量多 1 时阅读分钟是 2', () => {
  const text = '字'.repeat(READING_WORDS_PER_MINUTE + 1);
  expect(countText(text).readingMinutes).toBe(2);
});
