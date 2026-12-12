import { expect, test } from 'vitest';
import { robotsTxt } from './robots.ts';

test('允许收录时 robots.txt 允许抓取并指向正式 sitemap', () => {
  expect(
    robotsTxt({
      noindex: false,
      sitemap: 'https://tools.song-zh.com/sitemap.xml',
    }),
  ).toBe(
    'User-agent: *\nAllow: /\n\nSitemap: https://tools.song-zh.com/sitemap.xml\n',
  );
});

test('SITE_NOINDEX 时 robots.txt 禁止抓取并改用预览 sitemap', () => {
  expect(
    robotsTxt({
      noindex: true,
      sitemap: 'https://preview.example.com/sitemap.xml',
    }),
  ).toContain('Disallow: /');
});
