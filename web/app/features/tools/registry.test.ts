import { expect, test } from 'vitest';
import { toolLandingPages, toolLandingsFor, toolSlugs } from './paths.ts';
import {
  nextAfter,
  nextTool,
  toolPath,
  tools,
  toolsMatching,
} from './registry.ts';

test('注册表顺序与公开路径清单一致', () => {
  expect(tools.map((tool) => tool.slug)).toEqual([...toolSlugs]);
});

test('注册表路径带尾斜杠', () => {
  expect(tools.map(toolPath)).toEqual([
    '/image/',
    '/devformat/',
    '/url-qrcode/',
    '/word-count/',
    '/pdf-merge/',
  ]);
});

test('单工具落地页路径带尾斜杠并映射到对应工具', () => {
  expect(toolLandingPages.map((page) => page.path)).toEqual([
    '/json/',
    '/timestamp/',
    '/base64/',
    '/url/',
    '/favicon/',
    '/url-qrcode/',
    '/wifi-qrcode/',
    '/text-qrcode/',
    '/logo-qrcode/',
    '/pdf-merge/',
    '/word-count/',
    '/clean-spaces/',
    '/width-convert/',
    '/pdf-split/',
  ]);
});

test.each(tools)('工具 %s 至少有一个落地页', (tool) => {
  expect(toolLandingsFor(tool.id).length).toBeGreaterThan(0);
});

test('文本标签集合等于全部功能', () => {
  expect(toolLandingsFor('text').map((page) => page.path)).toEqual([
    '/word-count/',
    '/clean-spaces/',
    '/width-convert/',
  ]);
});

test('二维码标签集合等于全部功能', () => {
  expect(toolLandingsFor('qrcode').map((page) => page.path)).toEqual([
    '/url-qrcode/',
    '/wifi-qrcode/',
    '/text-qrcode/',
    '/logo-qrcode/',
  ]);
});

test.each([
  ['merge', '/pdf-merge/'],
  ['split', '/pdf-split/'],
] as const)('PDF 功能 %s 有独立 path %s', (tab, path) => {
  expect(
    toolLandingsFor('pdf').some(
      (page) => page.tab === tab && page.path === path,
    ),
  ).toBe(true);
});

test('空白搜索返回全部工具', () => {
  expect(toolsMatching('  ').map((tool) => tool.slug)).toEqual([
    'image',
    'devformat',
    'qrcode',
    'text',
    'pdf',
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

test('只有一项时没有下一个', () => {
  expect(nextAfter([{ id: 'image' }], 'image')).toBeUndefined();
});

test('三个工具时中间项的下一个是后一项', () => {
  const list = [{ id: 'image' }, { id: 'devformat' }, { id: 'json' }];
  expect(nextAfter(list, 'devformat')?.id).toBe('json');
});

test('关键词 二维码 只匹配二维码生成器', () => {
  expect(toolsMatching('二维码').map((tool) => tool.slug)).toEqual(['qrcode']);
});

test('关键词 字数 只匹配字数统计与文本清理', () => {
  expect(toolsMatching('字数').map((tool) => tool.slug)).toEqual(['text']);
});

test('二维码生成器的下一个是字数统计与文本清理', () => {
  const current = tools.find((tool) => tool.slug === 'qrcode');
  expect(current ? nextTool(current)?.slug : undefined).toBe('text');
});

test('字数统计与文本清理的下一个是 PDF 合并', () => {
  const current = tools.find((tool) => tool.slug === 'text');
  expect(current ? nextTool(current)?.slug : undefined).toBe('pdf');
});

test('关键词 PDF 只匹配 PDF 合并', () => {
  expect(toolsMatching('PDF').map((tool) => tool.slug)).toEqual(['pdf']);
});

test('PDF 合并的下一个回到图片工具', () => {
  const current = tools.find((tool) => tool.slug === 'pdf');
  expect(current ? nextTool(current)?.slug : undefined).toBe('image');
});
