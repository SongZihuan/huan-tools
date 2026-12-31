import { expect, test } from 'vitest';
import { cleanText } from './core/clean.ts';
import {
  applyClean,
  clearSnapshot,
  createSnapshot,
  undoSnapshot,
} from './edit.ts';

test('清理后撤销得到清理前的原文', () => {
  const original = 'a  b';
  const cleaned = applyClean(createSnapshot(original), 'spaces');

  expect(undoSnapshot(cleaned).text).toBe(original);
});

test('清理后的文本等于对应清理结果', () => {
  const original = 'a  b';

  expect(applyClean(createSnapshot(original), 'spaces').text).toBe(
    cleanText(original, 'spaces'),
  );
});

test('清空后撤销得到清空前的原文', () => {
  const original = 'hello';
  const cleared = clearSnapshot(createSnapshot(original));

  expect(undoSnapshot(cleared).text).toBe(original);
});

test('清空后当前文本为空字符串', () => {
  expect(clearSnapshot(createSnapshot('hello')).text).toBe('');
});

test('连续两次清理后撤销只回到上一次清理前的文本', () => {
  const first = applyClean(createSnapshot('a  b\n\n\nc'), 'spaces');
  const second = applyClean(first, 'blankLines');

  expect(undoSnapshot(second).text).toBe(first.text);
});

test('没有可撤销快照时撤销后文本保持不变', () => {
  const snapshot = createSnapshot('keep');

  expect(undoSnapshot(snapshot).text).toBe('keep');
});
