import { expect, test } from 'vitest';
import config from '../../config.json' with { type: 'json' };
import { linkForHost } from './site-link.ts';

test('站长主页链接指向 song-zh.com', () => {
  expect(linkForHost(config.site.links, 'song-zh.com')?.href).toBe(
    'https://song-zh.com',
  );
});

test('站长主页链接文案是代码小桓', () => {
  expect(linkForHost(config.site.links, 'song-zh.com')?.label).toBe('代码小桓');
});

test('App 官网生成器链接指向带来源标记的首页', () => {
  const link = config.site.links.find(
    ({ label }) => label === 'App 官网生成器',
  );
  expect(link?.href).toBe(
    'https://applaunch.song-zh.com/?utm_source=huan-tools&utm_medium=referral',
  );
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
