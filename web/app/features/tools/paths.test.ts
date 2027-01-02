import { expect, test } from 'vitest';
import {
  devformatPathForTab,
  devformatTabForPath,
  imagePanelForPath,
  imagePathForPanel,
  pdfModeForPath,
  pdfPathForMode,
  qrcodeKindForPath,
  qrcodePathForKind,
  textFocusForPath,
  textPathForFocus,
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

test.each([
  ['url', '/url-qrcode/'],
  ['text', '/text-qrcode/'],
  ['wifi', '/wifi-qrcode/'],
] as const)('切换到二维码 %s 功能导航到规范路径', (kind, path) => {
  expect(qrcodePathForKind(kind)).toBe(path);
  expect(qrcodeKindForPath(path)).toBe(kind);
});

test.each([
  ['/url-qrcode/', 'url'],
  ['/wifi-qrcode/', 'wifi'],
  ['/text-qrcode/', 'text'],
  ['/logo-qrcode/', 'url'],
] as const)('%s 决定二维码初始选项卡为 %s', (path, kind) => {
  expect(qrcodeKindForPath(path)).toBe(kind);
});

test('/url-qrcode/ 默认选择网址选项卡', () => {
  expect(qrcodeKindForPath('/url-qrcode/')).toBe('url');
});

test('Wi-Fi 二维码无尾斜杠路径仍识别对应选项卡', () => {
  expect(qrcodeKindForPath('/wifi-qrcode')).toBe('wifi');
});

test.each([
  ['count', '/word-count/'],
  ['spaces', '/clean-spaces/'],
  ['width', '/width-convert/'],
] as const)('切换到文本 %s 功能导航到规范路径', (focus, path) => {
  expect(textPathForFocus(focus)).toBe(path);
  expect(textFocusForPath(path)).toBe(focus);
});

test.each([
  ['/word-count/', 'count'],
  ['/clean-spaces/', 'spaces'],
  ['/width-convert/', 'width'],
] as const)('%s 决定文本工具默认打开 %s', (path, focus) => {
  expect(textFocusForPath(path)).toBe(focus);
});

test('/word-count/ 默认选择字数统计', () => {
  expect(textFocusForPath('/word-count/')).toBe('count');
});

test('字数统计无尾斜杠路径仍识别对应功能', () => {
  expect(textFocusForPath('/word-count')).toBe('count');
});

test.each([
  ['merge', '/pdf-merge/'],
  ['split', '/pdf-split/'],
] as const)('切换到 PDF %s 功能导航到规范路径', (mode, path) => {
  expect(pdfPathForMode(mode)).toBe(path);
  expect(pdfModeForPath(path)).toBe(mode);
});

test('/pdf-merge/ 默认选择合并功能', () => {
  expect(pdfModeForPath('/pdf-merge/')).toBe('merge');
});

test('PDF 拆分无尾斜杠路径仍识别对应功能', () => {
  expect(pdfModeForPath('/pdf-split')).toBe('split');
});
