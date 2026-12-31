import { expect, test } from 'vitest';
import config from '../../config.json' with { type: 'json' };
import { copyrightYearAt, formatCopyright } from './copyright.ts';

test('上海 2026-12-31 23:59:59 的版权年份是 2026', () => {
  const at = new Date('2026-12-31T15:59:59.000Z');

  expect(copyrightYearAt(at)).toBe(2026);
});

test('上海 2027-01-01 00:00:00 的版权年份是 2027', () => {
  const at = new Date('2026-12-31T16:00:00.000Z');

  expect(copyrightYearAt(at)).toBe(2027);
});

test('UTC 仍为 2026 年末时上海已进入 2027 的版权年份是 2027', () => {
  const at = new Date('2026-12-31T16:30:00.000Z');

  expect(copyrightYearAt(at)).toBe(2027);
});

test('formatCopyright 把年份与 config.json 的 copyright 拼成页脚文案', () => {
  expect(formatCopyright(2027, config.site.copyright)).toBe(
    `© 2027 ${config.site.copyright}`,
  );
});

test('config.json 的 copyright 不含四位年份', () => {
  expect(config.site.copyright).not.toMatch(/\d{4}/);
});
