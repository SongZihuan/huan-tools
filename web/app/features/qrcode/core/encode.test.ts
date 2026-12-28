import { expect, test } from 'vitest';
import {
  encodeQr,
  LOGO_RATIO,
  logoBox,
  logoFit,
  QR_MODULE_PX,
  QR_QUIET_ZONE,
  qrPixelSize,
} from './encode.ts';
import { qrFileName, qrMime } from './filename.ts';
import { renderQrSvg } from './svg.ts';

test('https://example.com 编码后的矩阵边长含两侧静区', () => {
  const matrix = encodeQr('https://example.com', false);
  expect(matrix.size).toBeGreaterThanOrEqual(21 + QR_QUIET_ZONE * 2);
  expect(matrix.modules).toHaveLength(matrix.size);
});

test('静区内左上角模块为浅色', () => {
  const matrix = encodeQr('hello', false);
  expect(matrix.modules[0]?.[0]).toBe(false);
});

test('静区之后的左上定位点为深色', () => {
  const matrix = encodeQr('hello', false);
  expect(matrix.modules[QR_QUIET_ZONE]?.[QR_QUIET_ZONE]).toBe(true);
});

test('导出像素边长等于矩阵边长乘以模块像素', () => {
  const matrix = encodeQr('hello', false);
  expect(qrPixelSize(matrix)).toBe(matrix.size * QR_MODULE_PX);
});

test('Logo 方框边长接近整图的 LOGO_RATIO', () => {
  const box = logoBox(320);
  expect(box.size).toBe(Math.round(320 * LOGO_RATIO));
});

test('Logo 方框落在画布内部', () => {
  const box = logoBox(320);
  expect(box.x).toBeGreaterThanOrEqual(box.pad);
  expect(box.x + box.size + box.pad).toBeLessThanOrEqual(320);
});

test('宽图放入 Logo 方框后宽度等于方框边长', () => {
  const box = logoBox(320);
  expect(logoFit(box, 200, 100).width).toBe(box.size);
});

test('宽图放入 Logo 方框后高度保持原比例', () => {
  const box = logoBox(320);
  expect(logoFit(box, 200, 100).height).toBe(box.size / 2);
});

test('宽图放入 Logo 方框后垂直居中', () => {
  const box = logoBox(320);
  const fit = logoFit(box, 200, 100);
  expect(fit.y).toBe(box.y + (box.size - fit.height) / 2);
});

test('SVG 使用给定的前景色填充模块路径', () => {
  const svg = renderQrSvg(encodeQr('hello', false), '#112233', '#ffffff');
  expect(svg).toContain('fill="#112233"');
});

test('SVG 使用给定的背景色填充底板', () => {
  const svg = renderQrSvg(encodeQr('hello', false), '#000000', '#f4f4f5');
  expect(svg).toContain('fill="#f4f4f5"');
});

test('带 Logo 的 SVG 写入 image 元素的 href', () => {
  const svg = renderQrSvg(encodeQr('hello', true), '#000000', '#ffffff', {
    href: 'data:image/png;base64,aaa',
  });
  expect(svg).toContain('href="data:image/png;base64,aaa"');
});

test('PNG 导出文件名为 qrcode.png', () => {
  expect(qrFileName('png')).toBe('qrcode.png');
});

test('SVG 导出 MIME 为 image/svg+xml', () => {
  expect(qrMime('svg')).toBe('image/svg+xml');
});
