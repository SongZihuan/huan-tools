import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const png = readFileSync(new URL('../web/public/og.png', import.meta.url));

describe('og.png', () => {
  test('宽为 1200', () => {
    expect(png.readUInt32BE(16)).toBe(1200);
  });

  test('高为 630', () => {
    expect(png.readUInt32BE(20)).toBe(630);
  });
});
