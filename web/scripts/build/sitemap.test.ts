import { expect, test } from 'vitest';
import { sitemapXml } from './sitemap.ts';

test('默认站点地图包含首页、全部功能页和两份法务页，不含已退役工具级路径', () => {
  const xml = sitemapXml(
    'https://tools.song-zh.com',
    () => '2026-12-13T12:00:00+08:00',
  );
  expect(xml).not.toContain('<loc>https://tools.song-zh.com/image/</loc>');
  expect(xml).not.toContain('<loc>https://tools.song-zh.com/devformat/</loc>');
  expect(xml).not.toContain('<loc>https://tools.song-zh.com/qrcode/</loc>');
  expect(xml).not.toContain('<loc>https://tools.song-zh.com/text/</loc>');
  expect(xml).not.toContain('<loc>https://tools.song-zh.com/pdf/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/image-compress/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/image-convert/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/favicon/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/json/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/timestamp/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/base64/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/url/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/url-qrcode/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/wifi-qrcode/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/text-qrcode/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/logo-qrcode/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/word-count/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/clean-spaces/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/width-convert/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/pdf-merge/</loc>');
  expect(xml).toContain('<loc>https://tools.song-zh.com/pdf-split/</loc>');
});

test('站点地图不含 404', () => {
  expect(
    sitemapXml('https://tools.song-zh.com', () => '2026-12-13'),
  ).not.toContain('/404');
});

test('预览 SITE_URL 写入 sitemap 的 loc', () => {
  expect(
    sitemapXml('https://preview.example.com', () => '2026-12-13'),
  ).toContain('<loc>https://preview.example.com/privacy/</loc>');
});

test('站点地图为十九个公开 URL 写入有效的 ISO 8601 lastmod', () => {
  const xml = sitemapXml('https://tools.song-zh.com', (path) =>
    path === '/' ? '2026-12-12T10:30:00Z' : '2026-12-13',
  );
  const urls = [...xml.matchAll(/<url>(.*?)<\/url>/g)];

  expect(urls).toHaveLength(19);
  for (const [, url] of urls) {
    expect(url).toMatch(
      /<loc>https:\/\/tools\.song-zh\.com\/.*<\/loc><lastmod>\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2}))?<\/lastmod>/,
    );
  }
  expect(urls[0]?.[1]).toContain('<lastmod>2026-12-12T10:30:00Z</lastmod>');
});
