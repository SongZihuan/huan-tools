import { expect, test } from 'vitest';
import { claimProcessed, encodeProcessedKey } from './processed-report.ts';

const settings = {
  format: 'webp' as const,
  quality: 80,
  maxWidth: null,
  maxHeight: null,
  keepAspect: true,
};

test('同一张图同一套参数只记第一次', () => {
  const seen = new Set<string>();
  const key = encodeProcessedKey('img-1', settings);
  claimProcessed(seen, key);
  expect(claimProcessed(seen, key)).toBe(false);
});

test('质量变化后可以再记一次', () => {
  const seen = new Set<string>();
  claimProcessed(seen, encodeProcessedKey('img-1', settings));
  expect(
    claimProcessed(
      seen,
      encodeProcessedKey('img-1', { ...settings, quality: 60 }),
    ),
  ).toBe(true);
});

test('另一张图即使参数相同也记一次', () => {
  const seen = new Set<string>();
  claimProcessed(seen, encodeProcessedKey('img-1', settings));
  expect(claimProcessed(seen, encodeProcessedKey('img-2', settings))).toBe(
    true,
  );
});
