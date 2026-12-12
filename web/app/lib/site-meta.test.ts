import { describe, expect, test } from 'vitest';
import { canonicalUrl, pageMeta, pageTitle } from './site-meta.ts';

describe('canonicalUrl', () => {
  test('首页规范地址是站点根加尾斜杠', () => {
    expect(canonicalUrl('/')).toBe('https://tools.song-zh.com/');
  });

  test('无尾斜杠的路径补上尾斜杠', () => {
    expect(canonicalUrl('/privacy')).toBe('https://tools.song-zh.com/privacy/');
  });
});

describe('pageTitle', () => {
  test('页面名与站名用「 - 」连接', () => {
    expect(pageTitle('隐私政策')).toBe('隐私政策 - 代码小桓的工具');
  });
});

describe('pageMeta', () => {
  test('显式 noindex 时 robots 为 noindex, nofollow', () => {
    const robots = pageMeta(
      {
        path: '/privacy/',
        title: '隐私政策 - 代码小桓的工具',
        description: '说明',
      },
      { noindex: true },
    ).find((item) => 'name' in item && item.name === 'robots');
    expect(robots).toMatchObject({ content: 'noindex, nofollow' });
  });

  test('允许收录时 canonical 指向带尾斜杠的绝对地址', () => {
    const canonical = pageMeta(
      {
        path: '/terms/',
        title: '服务条款 - 代码小桓的工具',
        description: '说明',
      },
      { noindex: false },
    ).find((item) => 'rel' in item && item.rel === 'canonical');
    expect(canonical).toMatchObject({
      href: 'https://tools.song-zh.com/terms/',
    });
  });
});
