import { expect, test } from 'vitest';
import {
  devformatPathForTab,
  devformatTabForPath,
  imagePanelForPath,
  imagePathForPanel,
} from './paths.ts';

test.each([
  ['json', '/json/'],
  ['timestamp', '/timestamp/'],
  ['base64', '/base64/'],
  ['url', '/url/'],
] as const)('切换到 %s 标签导航到规范路径', (tab, path) => {
  expect(devformatPathForTab(tab)).toBe(path);
  expect(devformatTabForPath(path)).toBe(tab);
});

test('/devformat/ 默认选择 JSON 标签', () => {
  expect(devformatTabForPath('/devformat/')).toBe('json');
});

test.each([
  ['encode', '/image/'],
  ['favicon', '/favicon/'],
] as const)('切换到 %s 面板导航到规范路径', (panel, path) => {
  expect(imagePathForPanel(panel)).toBe(path);
});

test('图片工具页面路径决定当前面板', () => {
  expect(imagePanelForPath('/image/')).toBe('encode');
  expect(imagePanelForPath('/favicon/')).toBe('favicon');
});

test('Favicon 无尾斜杠路径仍识别对应面板', () => {
  expect(imagePanelForPath('/favicon')).toBe('favicon');
});
