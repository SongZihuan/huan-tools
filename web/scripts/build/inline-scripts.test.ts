import { expect, test } from 'vitest';
import { hashesForHtml } from './inline-scripts.ts';

test('内联脚本得到 sha256 哈希', () => {
  expect(hashesForHtml('<script>window.__x = 1</script>')[0]).toMatch(
    /^'sha256-[A-Za-z0-9+/]+=*'$/,
  );
});

test('带 src 的脚本不产生哈希', () => {
  expect(hashesForHtml('<script src="/assets/app.js"></script>')).toEqual([]);
});
