import { expect, test } from 'vitest';
import {
  faviconIcoName,
  faviconPngName,
  outputFileName,
  uniqueNames,
} from './filename.ts';

test('PNG 文件名转 WebP 时替换扩展名', () => {
  expect(outputFileName('photo.PNG', 'webp')).toBe('photo.webp');
});

test('jpeg 扩展名输出为 jpg', () => {
  expect(outputFileName('photo.jpeg', 'jpeg')).toBe('photo.jpg');
});

test('带目录的文件名只保留最后一段', () => {
  expect(outputFileName('a/b/photo.JPG', 'png')).toBe('photo.png');
});

test('没有扩展名时直接补上目标扩展名', () => {
  expect(outputFileName('photo', 'webp')).toBe('photo.webp');
});

test('180 像素图标使用 apple-touch-icon 文件名', () => {
  expect(faviconPngName(180)).toBe('apple-touch-icon.png');
});

test('512 像素图标使用 icon-512 文件名', () => {
  expect(faviconPngName(512)).toBe('icon-512.png');
});

test('16 像素图标使用 favicon-16 文件名', () => {
  expect(faviconPngName(16)).toBe('favicon-16.png');
});

test('ICO 文件名固定为 favicon.ico', () => {
  expect(faviconIcoName()).toBe('favicon.ico');
});

test('重复的输出文件名追加序号', () => {
  expect(uniqueNames(['a.webp', 'a.webp', 'b.webp'])).toEqual([
    'a.webp',
    'a-2.webp',
    'b.webp',
  ]);
});
