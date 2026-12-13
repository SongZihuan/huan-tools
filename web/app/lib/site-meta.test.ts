import type { MetaDescriptor } from 'react-router';
import { describe, expect, test } from 'vitest';
import {
  canonicalUrl,
  homePublicPage,
  INDEX_ROBOTS,
  notFoundMeta,
  pageMeta,
  pageTitle,
  publicPage,
  webApplicationJsonLd,
  webSiteJsonLd,
} from './site-meta.ts';

function field(
  meta: MetaDescriptor[],
  name: string,
): { content?: string; href?: string } | undefined {
  return meta.find((item) => {
    if ('name' in item && item.name === name) return true;
    if ('property' in item && item.property === name) return true;
    if ('rel' in item && item.rel === name) return true;
    return false;
  }) as { content?: string; href?: string } | undefined;
}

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
    expect(pageTitle('隐私政策')).toBe('隐私政策 - 小桓工具箱');
  });
});

describe('公开页文案', () => {
  test('首页标题', () => {
    expect(homePublicPage().title).toBe('免费在线工具箱 - 小桓工具箱');
  });

  test('首页描述', () => {
    expect(homePublicPage().description).toBe(
      '图片压缩与格式转换、JSON 格式化、时间戳和 Base64 转换，全部在浏览器本地完成，不上传，免登录。',
    );
  });

  test('首页短 OG 描述', () => {
    expect(homePublicPage().ogDescription).toBe(
      '本地处理的免费在线工具，不上传，免登录。',
    );
  });

  test('图片工具标题', () => {
    expect(publicPage('/image/').title).toBe('图片压缩与格式转换 - 小桓工具箱');
  });

  test('图片工具描述', () => {
    expect(publicPage('/image/').description).toBe(
      '在线压缩 JPG、PNG、WebP 图片，调整尺寸与格式互转，支持生成 favicon，全部在浏览器本地处理。',
    );
  });

  test('图片工具短 OG 描述', () => {
    expect(publicPage('/image/').ogDescription).toBe(
      '本地压缩图片，JPG、PNG、WebP 互转，一键生成 favicon。',
    );
  });

  test('开发者格式工具标题', () => {
    expect(publicPage('/devformat/').title).toBe(
      'JSON 格式化与时间戳、Base64 转换 - 小桓工具箱',
    );
  });

  test('开发者格式工具描述', () => {
    expect(publicPage('/devformat/').description).toBe(
      '在线格式化和校验 JSON，秒与毫秒时间戳互转，Base64 和 URL 编解码，输入不离开浏览器。',
    );
  });

  test('开发者格式工具短 OG 描述', () => {
    expect(publicPage('/devformat/').ogDescription).toBe(
      'JSON 格式化、时间戳转换、Base64 与 URL 编解码。',
    );
  });

  test.each([
    ['/json/', 'JSON 格式化与校验'],
    ['/timestamp/', '时间戳转换'],
    ['/base64/', 'Base64 编码与解码'],
    ['/url/', 'URL 编码与解码'],
    ['/favicon/', 'Favicon 图标生成'],
  ] as const)('%s 的页面标题使用独立工具名称', (path, heading) => {
    expect(publicPage(path).heading).toBe(heading);
  });

  test.each([
    ['/json/', 'JSON 格式化与校验'],
    ['/timestamp/', '时间戳转换'],
    ['/base64/', 'Base64 编码与解码'],
    ['/url/', 'URL 编码与解码'],
    ['/favicon/', 'Favicon 图标生成'],
  ] as const)('%s 的 title 使用独立工具名称', (path, heading) => {
    expect(publicPage(path).title).toBe(`${heading} - 小桓工具箱`);
  });

  test('五个工具落地页的 description 各不相同', () => {
    const paths = [
      '/json/',
      '/timestamp/',
      '/base64/',
      '/url/',
      '/favicon/',
    ] as const;
    const descriptions = paths.map((path) => publicPage(path).description);
    expect(new Set(descriptions).size).toBe(5);
  });

  test('隐私政策标题', () => {
    expect(publicPage('/privacy/').title).toBe('隐私政策 - 小桓工具箱');
  });

  test('隐私政策描述', () => {
    expect(publicPage('/privacy/').description).toBe(
      '了解小桓工具箱如何在本地处理文件，以及访问统计记录哪些信息。',
    );
  });

  test('服务条款标题', () => {
    expect(publicPage('/terms/').title).toBe('服务条款 - 小桓工具箱');
  });

  test('服务条款描述', () => {
    expect(publicPage('/terms/').description).toBe(
      '小桓工具箱的使用条款：免费使用、无需账号，处理结果请自行核对。',
    );
  });
});

describe('pageMeta', () => {
  test('显式 noindex 时 robots 为 noindex, nofollow', () => {
    const robots = field(
      pageMeta(publicPage('/privacy/'), { noindex: true }),
      'robots',
    );
    expect(robots?.content).toBe('noindex, nofollow');
  });

  test('允许收录时 robots 带大图预览', () => {
    const robots = field(
      pageMeta(homePublicPage(), { noindex: false }),
      'robots',
    );
    expect(robots?.content).toBe(INDEX_ROBOTS);
  });

  test('允许收录时 canonical 指向带尾斜杠的绝对地址', () => {
    const canonical = field(
      pageMeta(publicPage('/terms/'), { noindex: false }),
      'canonical',
    );
    expect(canonical?.href).toBe('https://tools.song-zh.com/terms/');
  });

  test.each([
    ['/json/', 'https://tools.song-zh.com/json/'],
    ['/timestamp/', 'https://tools.song-zh.com/timestamp/'],
    ['/base64/', 'https://tools.song-zh.com/base64/'],
    ['/url/', 'https://tools.song-zh.com/url/'],
    ['/favicon/', 'https://tools.song-zh.com/favicon/'],
  ] as const)('%s 的 canonical 自指向带尾斜杠地址', (path, url) => {
    expect(field(pageMeta(publicPage(path)), 'canonical')?.href).toBe(url);
  });

  test('显式 noindex 仍保留 canonical', () => {
    const canonical = field(
      pageMeta(publicPage('/privacy/'), { noindex: true }),
      'canonical',
    );
    expect(canonical?.href).toBe('https://tools.song-zh.com/privacy/');
  });

  test('og:image 指向 og.png', () => {
    expect(field(pageMeta(homePublicPage()), 'og:image')?.content).toBe(
      'https://tools.song-zh.com/og.png',
    );
  });

  test('og:image:width 为 1200', () => {
    expect(field(pageMeta(homePublicPage()), 'og:image:width')?.content).toBe(
      '1200',
    );
  });

  test('og:image:height 为 630', () => {
    expect(field(pageMeta(homePublicPage()), 'og:image:height')?.content).toBe(
      '630',
    );
  });

  test('twitter:card 为 summary_large_image', () => {
    expect(field(pageMeta(homePublicPage()), 'twitter:card')?.content).toBe(
      'summary_large_image',
    );
  });

  test('og:description 使用短文案', () => {
    expect(field(pageMeta(homePublicPage()), 'og:description')?.content).toBe(
      '本地处理的免费在线工具，不上传，免登录。',
    );
  });
});

describe('notFoundMeta', () => {
  test('404 的 robots 为 noindex, nofollow', () => {
    expect(field(notFoundMeta(), 'robots')?.content).toBe('noindex, nofollow');
  });

  test('404 没有 canonical', () => {
    expect(field(notFoundMeta(), 'canonical')).toBeUndefined();
  });

  test('404 没有 og:url', () => {
    expect(field(notFoundMeta(), 'og:url')).toBeUndefined();
  });
});

describe('webApplicationJsonLd', () => {
  test.each([
    ['/json/', 'https://tools.song-zh.com/json/'],
    ['/timestamp/', 'https://tools.song-zh.com/timestamp/'],
    ['/base64/', 'https://tools.song-zh.com/base64/'],
    ['/url/', 'https://tools.song-zh.com/url/'],
    ['/favicon/', 'https://tools.song-zh.com/favicon/'],
  ] as const)('%s 的 WebApplication 指向自身页面', (path, url) => {
    const jsonLd = JSON.parse(webApplicationJsonLd(path));
    expect(jsonLd.url).toBe(url);
  });

  test.each([
    '/json/',
    '/timestamp/',
    '/base64/',
    '/url/',
    '/favicon/',
  ] as const)('%s 的 WebApplication 为免费中文工具', (path) => {
    const jsonLd = JSON.parse(webApplicationJsonLd(path));
    expect(jsonLd).toMatchObject({
      '@type': 'WebApplication',
      inLanguage: 'zh-CN',
      isAccessibleForFree: true,
    });
  });

  test('图片工具 applicationCategory 为 UtilitiesApplication', () => {
    expect(
      JSON.parse(webApplicationJsonLd('/image/')).applicationCategory,
    ).toBe('UtilitiesApplication');
  });

  test('开发者格式工具 isAccessibleForFree 为 true', () => {
    expect(
      JSON.parse(webApplicationJsonLd('/devformat/')).isAccessibleForFree,
    ).toBe(true);
  });

  test('开发者格式工具 operatingSystem 为 Any', () => {
    expect(
      JSON.parse(webApplicationJsonLd('/devformat/')).operatingSystem,
    ).toBe('Any');
  });

  test('图片工具免费价格为 0 CNY', () => {
    expect(JSON.parse(webApplicationJsonLd('/image/')).offers).toEqual({
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CNY',
    });
  });

  test('开发者格式工具语言为简体中文', () => {
    expect(JSON.parse(webApplicationJsonLd('/devformat/')).inLanguage).toBe(
      'zh-CN',
    );
  });
});

describe('webSiteJsonLd', () => {
  test('首页网站结构化数据包含发布者', () => {
    expect(JSON.parse(webSiteJsonLd())).toMatchObject({
      '@type': 'WebSite',
      name: '小桓工具箱',
      url: 'https://tools.song-zh.com/',
      publisher: {
        '@type': 'Organization',
        name: '代码小桓',
        url: 'https://song-zh.com',
      },
    });
  });
});
