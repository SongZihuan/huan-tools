import { expect, test } from 'vitest';
import { headersFile, securityHeaders } from './headers.ts';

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
  expect(headersFile({ noindex: true })).toContain(
    'X-Robots-Tag: noindex, nofollow',
  );
});

test('允许收录时页面 Cache-Control 为 no-cache', () => {
  expect(headersFile({ noindex: false })).toContain('Cache-Control: no-cache');
});

test('/_h/* 先拆掉 Cache-Control 再设为一年 immutable', () => {
  expect(headersFile({ noindex: false })).toContain(
    '/_h/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable',
  );
});

test('llms.txt 使用 UTF-8 纯文本响应类型', () => {
  expect(headersFile({ noindex: false })).toContain(
    '/llms.txt\n  Content-Type: text/plain; charset=utf-8',
  );
});

test('_headers 规则数低于 Cloudflare 的 100 条上限', () => {
  const file = headersFile({ noindex: false });
  const ruleHeaders = file
    .split('\n')
    .filter((line) => line.startsWith('/') && !line.startsWith('  '));
  expect(ruleHeaders.length).toBeLessThan(100);
});

test('_headers 不为单个哈希文件各写一条长缓存规则', () => {
  const file = headersFile({ noindex: false });
  expect(file.includes('/_h/app-a1b2c3d4.js')).toBe(false);
});

test('按页写入 CSP 时先拆掉通配规则再写入该页哈希', () => {
  const hash = "'sha256-page'";
  const file = headersFile({
    noindex: false,
    scriptHashes: ["'sha256-fallback'"],
    pageScriptHashes: { '/wifi-qrcode/': [hash] },
  });
  expect(file).toContain(
    `/wifi-qrcode/\n  ! Content-Security-Policy\n  Content-Security-Policy: ${securityHeaders([hash])['Content-Security-Policy']}`,
  );
});

test('首页内联脚本哈希写入通配 CSP', () => {
  const home = "'sha256-home'";
  const file = headersFile({
    noindex: false,
    scriptHashes: ["'sha256-fallback'"],
    pageScriptHashes: { '/': [home] },
  });
  const wildcardCsp =
    file
      .split('\n')
      .find((line) => line.includes('Content-Security-Policy:')) ?? '';
  expect(wildcardCsp).toContain(home);
});

test('_headers 不为首页路径 / 单独写一条 CSP 规则', () => {
  const file = headersFile({
    noindex: false,
    scriptHashes: ["'sha256-fallback'"],
    pageScriptHashes: { '/': ["'sha256-home'"] },
  });
  expect(file.split('\n').includes('/')).toBe(false);
});

test('按页写入 CSP 时每一行不超过 2000 字符', () => {
  const hashes = Array.from(
    { length: 40 },
    (_, index) => `'sha256-${String(index).padStart(44, 'a')}'`,
  );
  const file = headersFile({
    noindex: false,
    scriptHashes: hashes.slice(0, 5),
    pageScriptHashes: {
      '/': hashes.slice(0, 7),
      '/wifi-qrcode/': hashes.slice(7, 13),
    },
  });
  for (const line of file.split('\n')) {
    expect(line.length).toBeLessThanOrEqual(2000);
  }
});
