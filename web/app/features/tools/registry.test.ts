import { expect, test } from 'vitest';
import { toolSlugs } from './paths.ts';
import { toolPath, tools, toolsMatching } from './registry.ts';

test('注册表顺序与公开路径清单一致', () => {
  expect(tools.map((tool) => tool.slug)).toEqual([...toolSlugs]);
});

test('注册表路径带尾斜杠', () => {
  expect(tools.map(toolPath)).toEqual(['/image/', '/devformat/']);
});

test('空白搜索返回全部工具', () => {
  expect(toolsMatching('  ').map((tool) => tool.slug)).toEqual([
    'image',
    'devformat',
  ]);
});

test('关键词 webp 只匹配图片工具', () => {
  expect(toolsMatching('webp').map((tool) => tool.slug)).toEqual(['image']);
});

test('简介中的 JSON 只匹配开发者格式工具', () => {
  expect(toolsMatching('JSON').map((tool) => tool.slug)).toEqual(['devformat']);
});

test('没有命中时搜索结果为空', () => {
  expect(toolsMatching('不存在的工具')).toHaveLength(0);
});
