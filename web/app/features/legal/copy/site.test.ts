import { expect, test } from 'vitest';
import { legalSite } from './site.ts';

test('supportEmail 为 songzh0630@gmail.com', () => {
  expect(legalSite.supportEmail).toBe('songzh0630@gmail.com');
});

test('owner 为代码小桓', () => {
  expect(legalSite.owner).toBe('代码小桓');
});

test('legal.operator 为宋子桓', () => {
  expect(legalSite.legal.operator).toBe('宋子桓');
});

test('legal.effectiveDate 为 2026-12-13', () => {
  expect(legalSite.legal.effectiveDate).toBe('2026-12-13');
});
