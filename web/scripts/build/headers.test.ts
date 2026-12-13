import { expect, test } from 'vitest';
import { contentHashedAsset, headersFile, securityHeaders } from './headers.ts';

test('带 8 位内容哈希的资源路径判定为长缓存', () => {
  expect(contentHashedAsset('/assets/entry-a1b2c3d4.js')).toBe(true);
});

test('没有内容哈希的页面路径不长缓存', () => {
  expect(contentHashedAsset('/privacy/index.html')).toBe(false);
});

test('CSP 的 style-src 允许组件内联样式', () => {
  expect(securityHeaders()['Content-Security-Policy']).toContain(
    "style-src 'self' 'unsafe-inline'",
  );
});

test('CSP 的 script-src 不放行 unsafe-inline', () => {
  const csp = securityHeaders()['Content-Security-Policy'] ?? '';
  const scriptSrc =
    csp.split('; ').find((part) => part.startsWith('script-src')) ?? '';
  expect(scriptSrc.includes("'unsafe-inline'")).toBe(false);
});

test('传入的脚本哈希出现在 script-src', () => {
  const hash = "'sha256-abc'";
  expect(securityHeaders([hash])['Content-Security-Policy']).toContain(hash);
});

test('CSP 的 connect-src 不放行 posthog.com', () => {
  expect(securityHeaders()['Content-Security-Policy']).not.toContain(
    'posthog.com',
  );
});

test('禁止收录时 _headers 带 X-Robots-Tag', () => {
  expect(headersFile({ noindex: true, assetPaths: [] })).toContain(
    'X-Robots-Tag: noindex, nofollow',
  );
});

test('允许收录时页面 Cache-Control 为 no-cache，哈希资源为一年', () => {
  const file = headersFile({
    noindex: false,
    assetPaths: ['/assets/app-a1b2c3d4.js'],
  });
  expect(file).toContain('Cache-Control: no-cache');
  expect(file).toContain('Cache-Control: public, max-age=31536000, immutable');
});

test('llms.txt 使用 UTF-8 纯文本响应类型', () => {
  expect(headersFile({ noindex: false, assetPaths: [] })).toContain(
    '/llms.txt\n  Content-Type: text/plain; charset=utf-8',
  );
});

test('超过 100 个带哈希资源时 _headers 使用单条 /assets/* 规则', () => {
  const assetPaths = Array.from(
    { length: 120 },
    (_, i) => `/assets/font-${String(i).padStart(8, '0')}.woff2`,
  );
  const file = headersFile({ noindex: false, assetPaths });
  const ruleHeaders = file
    .split('\n')
    .filter((line) => line.startsWith('/') && !line.startsWith('  '));
  expect(ruleHeaders.length).toBeLessThan(100);
});

test('/assets/ 下无哈希资源在 /assets/* 之后覆写回 no-cache', () => {
  const file = headersFile({
    noindex: false,
    assetPaths: ['/assets/app-a1b2c3d4.js', '/assets/img/avatar.png'],
  });
  const wildcardIndex = file.indexOf('/assets/*');
  const avatarRule =
    '/assets/img/avatar.png\n  ! Cache-Control\n  Cache-Control: no-cache';
  expect(file.indexOf(avatarRule)).toBeGreaterThan(wildcardIndex);
});
