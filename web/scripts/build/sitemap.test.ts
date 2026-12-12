import { expect, test } from 'vitest';
import { sitemapXml } from './sitemap.ts';

test('默认站点地图包含首页、已登记工具和两份法务页', () => {
  const xml = sitemapXml('https://tools.song-zh.com');
  expect(xml).toContain('<loc>https://tools.song-zh.com/image/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/devformat/</loc>');
});

test('站点地图不含 404', () => {
  expect(sitemapXml('https://tools.song-zh.com')).not.toContain('/404');
});

test('预览 SITE_URL 写入 sitemap 的 loc', () => {
  expect(sitemapXml('https://preview.example.com')).toContain(
    '<loc>https://preview.example.com/privacy/</loc>',
  );
});
