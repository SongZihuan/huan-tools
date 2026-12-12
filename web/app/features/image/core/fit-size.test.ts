import { expect, test } from 'vitest';
import { MAX_SOURCE_EDGE } from './constants.ts';
import { centerSquare, fitSize, parsePixelLimit } from './fit-size.ts';

test('1920×1080 限制最大宽度 1280 时等比缩到 1280×720', () => {
  expect(
    fitSize({
      sourceWidth: 1920,
      sourceHeight: 1080,
      maxWidth: 1280,
      maxHeight: null,
      keepAspect: true,
    }),
  ).toEqual({ width: 1280, height: 720 });
});

test('限制大于原图时不放大', () => {
  expect(
    fitSize({
      sourceWidth: 800,
      sourceHeight: 600,
      maxWidth: 1280,
      maxHeight: null,
      keepAspect: true,
    }),
  ).toEqual({ width: 800, height: 600 });
});

test('同时限制宽高时缩进矩形内', () => {
  expect(
    fitSize({
      sourceWidth: 400,
      sourceHeight: 200,
      maxWidth: 100,
      maxHeight: 100,
      keepAspect: true,
    }),
  ).toEqual({ width: 100, height: 50 });
});

test('关闭宽高比时只限制被填写的边', () => {
  expect(
    fitSize({
      sourceWidth: 1000,
      sourceHeight: 500,
      maxWidth: 800,
      maxHeight: null,
      keepAspect: false,
    }),
  ).toEqual({ width: 800, height: 500 });
});

test('1920×1080 的居中方裁切从 x=420 开始', () => {
  expect(centerSquare(1920, 1080)).toEqual({ x: 420, y: 0, size: 1080 });
});

test('空的尺寸输入表示不限制', () => {
  expect(parsePixelLimit('')).toBeNull();
});

test('1280 解析为像素上限', () => {
  expect(parsePixelLimit('1280')).toBe(1280);
});

test('超过边长上限的输入被截到最大边长', () => {
  expect(parsePixelLimit('9000')).toBe(MAX_SOURCE_EDGE);
});

test('0 不是有效的像素上限', () => {
  expect(parsePixelLimit('0')).toBeNull();
});
