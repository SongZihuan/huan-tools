import { expect, test } from 'vitest';
import { devformatTabs, isDevformatTab } from './tab.ts';

test('开发者格式工具包含四种页面标签', () => {
  expect(devformatTabs).toEqual(['json', 'timestamp', 'base64', 'url']);
});

test.each(['json', 'timestamp', 'base64', 'url'])(
  '%s 是有效的工具标签',
  (tab) => {
    expect(isDevformatTab(tab)).toBe(true);
  },
);

test('未知字符串不是有效的工具标签', () => {
  expect(isDevformatTab('unknown')).toBe(false);
});
