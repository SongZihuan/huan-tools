import { expect, test } from 'vitest';
import config from '../../config.json' with { type: 'json' };
import { linkForHost, withReferralTracking } from './site-link.ts';

test('站长主页链接指向 song-zh.com', () => {
  expect(linkForHost(config.site.links, 'song-zh.com')?.href).toBe(
    'https://song-zh.com',
  );
});

test('站长主页链接文案是代码小桓', () => {
  expect(linkForHost(config.site.links, 'song-zh.com')?.label).toBe('代码小桓');
});

test('App 官网生成器不在工具页推荐链接中', () => {
  expect(
    config.site.links.some(({ label }) => label === 'App 官网生成器'),
  ).toBe(false);
});

test('www 主机名与 song-zh.com 视为同一条', () => {
  const links = [{ label: '代码小桓', href: 'https://www.song-zh.com/about' }];
  expect(linkForHost(links, 'song-zh.com')?.href).toBe(
    'https://www.song-zh.com/about',
  );
});

test('没有对应主机名时没有链接', () => {
  expect(linkForHost(config.site.links, 'example.com')).toBeUndefined();
});

test('代码小桓链接带有指定位置的 referral UTM 参数', () => {
  const tracked = new URL(
    withReferralTracking('https://song-zh.com', 'header'),
  );
  expect(tracked.searchParams.get('utm_source')).toBe('huan-tools');
  expect(tracked.searchParams.get('utm_medium')).toBe('referral');
  expect(tracked.searchParams.get('utm_content')).toBe('header');
});

test('其他站点链接保持原地址', () => {
  const href = 'https://github.com/SongZihuan';
  expect(withReferralTracking(href, 'footer')).toBe(href);
});
