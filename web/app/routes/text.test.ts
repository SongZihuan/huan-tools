import { expect, test } from 'vitest';
import { homeText } from './text.ts';

test('已收藏对不上搜索时提示收藏里没有匹配项', () => {
  expect(homeText.savedMiss).toBe('已收藏的工具里没有找到匹配项。');
});
