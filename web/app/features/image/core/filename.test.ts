import { expect, test } from 'vitest';
import {
  faviconIcoName,
  faviconPngName,
  outputFileName,
  outputMatchesSource,
  uniqueNames,
} from './filename.ts';

test('空 MIME 视为压缩而不是转换', () => {
  expect(outputMatchesSource('', 'webp')).toBe(true);
});

test('JPEG 输出到 jpeg 视为压缩', () => {
  expect(outputMatchesSource('image/jpeg', 'jpeg')).toBe(true);
});

test('PNG 输出到 WebP 视为转换', () => {
  expect(outputMatchesSource('image/png', 'webp')).toBe(false);
});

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

test('序号撞上已有文件名时继续往后取', () => {
  expect(uniqueNames(['a.png', 'a-2.png', 'a.png'])).toEqual([
    'a.png',
    'a-2.png',
    'a-3.png',
  ]);
});

test('后出现的原名不会和前面生成的序号重复', () => {
  expect(uniqueNames(['a.png', 'a.png', 'a-2.png'])).toEqual([
    'a.png',
    'a-2.png',
    'a-2-2.png',
  ]);
});
