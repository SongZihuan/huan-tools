import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';

function writePreview(env: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'huan-seo-'));
  execFileSync(
    process.execPath,
    ['--experimental-strip-types', 'tests/write-seo-artifacts.ts', dir],
    {
      cwd: process.cwd(),
      env: { ...process.env, ...env },
    },
  );
  return dir;
}

test('预览模式 SITE_URL 与 SITE_NOINDEX=1 让 robots.txt 禁止抓取该站点', () => {
  const dir = writePreview({
    SITE_URL: 'https://preview.example.com',
    SITE_NOINDEX: '1',
  });
  expect(readFileSync(join(dir, 'robots.txt'), 'utf8')).toBe(
    'User-agent: *\nDisallow: /\n\nSitemap: https://preview.example.com/sitemap.xml\n',
  );
});

test('预览模式 sitemap 的 loc 使用 SITE_URL', () => {
  const dir = writePreview({
    SITE_URL: 'https://preview.example.com',
    SITE_NOINDEX: '1',
  });
  expect(readFileSync(join(dir, 'sitemap.xml'), 'utf8')).toContain(
    '<loc>https://preview.example.com/image-compress/</loc>',
  );
});

test('预览模式 _headers 带 noindex', () => {
  const dir = writePreview({
    SITE_URL: 'https://preview.example.com',
    SITE_NOINDEX: '1',
  });
  expect(readFileSync(join(dir, '_headers'), 'utf8')).toContain(
    'X-Robots-Tag: noindex, nofollow',
  );
});

test('默认生产模式 sitemap 使用 config.json 的正式地址', () => {
  const dir = writePreview({ SITE_URL: '', SITE_NOINDEX: '' });
  expect(readFileSync(join(dir, 'sitemap.xml'), 'utf8')).toContain(
    '<loc>https://tools.song-zh.com/json/</loc>',
  );
});

test('默认生产模式 robots.txt 允许抓取', () => {
  const dir = writePreview({ SITE_URL: '', SITE_NOINDEX: '' });
  expect(readFileSync(join(dir, 'robots.txt'), 'utf8')).toContain('Allow: /');
});

test('构建脚本写出的 _redirects 把无尾斜杠路径 301 到规范地址', () => {
  const dir = writePreview({ SITE_URL: '', SITE_NOINDEX: '' });
  expect(readFileSync(join(dir, '_redirects'), 'utf8')).toContain(
    '/terms /terms/ 301',
  );
});
