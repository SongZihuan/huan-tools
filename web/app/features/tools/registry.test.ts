import { expect, test } from 'vitest';
import { toolSlugs } from './paths.ts';
import { toolPath, tools } from './registry.ts';

test('注册表顺序与公开路径清单一致', () => {
  expect(tools.map((tool) => tool.slug)).toEqual([...toolSlugs]);
});

test('注册表路径带尾斜杠', () => {
  expect(tools.map(toolPath)).toEqual(['/image/', '/devformat/']);
});
