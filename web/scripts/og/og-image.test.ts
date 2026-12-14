import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const png = readFileSync(new URL('../../public/og.png', import.meta.url));

test('og.png 宽度为 1200', () => {
  expect(png.readUInt32BE(16)).toBe(1200);
});

test('og.png 高度为 630', () => {
  expect(png.readUInt32BE(20)).toBe(630);
});
