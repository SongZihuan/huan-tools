import { expect, test } from 'vitest';
import { DEFAULT_FOREGROUND, isQrColor, qrColor } from './color.ts';

test('六位十六进制颜色通过校验', () => {
  expect(isQrColor('#Aa00Ff')).toBe(true);
});

test('三位颜色不是合法二维码颜色', () => {
  expect(isQrColor('#fff')).toBe(false);
});

test('非法颜色回退到默认前景色', () => {
  expect(qrColor('red', DEFAULT_FOREGROUND)).toBe(DEFAULT_FOREGROUND);
});
