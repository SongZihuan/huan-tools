import { expect, test } from 'vitest';
import { hashesForHtml, htmlPublicPath } from './inline-scripts.ts';

test('内联脚本得到 sha256 哈希', () => {
  expect(hashesForHtml('<script>window.__x = 1</script>')[0]).toMatch(
    /^'sha256-[A-Za-z0-9+/]+=*'$/,
  );
});

test('带 src 的脚本不产生哈希', () => {
  expect(hashesForHtml('<script src="/_h/app.js"></script>')).toEqual([]);
});

test('首页 HTML 对应公开路径 /', () => {
  expect(htmlPublicPath('index.html')).toBe('/');
});

test('工具页目录下的 index.html 对应带尾斜杠路径', () => {
  expect(htmlPublicPath('wifi-qrcode/index.html')).toBe('/wifi-qrcode/');
});
