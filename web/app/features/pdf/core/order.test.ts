import { expect, test } from 'vitest';
import { moveItem } from '../pdf-tool.tsx';

test('把第二项上移后顺序为 b、a、c', () => {
  expect(moveItem(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c']);
});

test('第一项上移后顺序保持不变', () => {
  expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
});
