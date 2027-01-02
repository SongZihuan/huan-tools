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

  test('二维码生成器标题', () => {
    expect(publicPage('/qrcode/').title).toBe('二维码生成器 - 小桓工具箱');
  });

  test('二维码生成器描述', () => {
    expect(publicPage('/qrcode/').description).toBe(
      '在线把网址、文本和 Wi-Fi 生成二维码，可自定义颜色和中心 Logo，并导出 PNG 或 SVG，全部在浏览器本地完成。',
    );
  });

  test('二维码生成器短 OG 描述', () => {
    expect(publicPage('/qrcode/').ogDescription).toBe(
      '本地生成网址、文本和 Wi-Fi 二维码，可导出 PNG 与 SVG。',
    );
  });

  test('字数统计与文本清理标题', () => {
    expect(publicPage('/text/').title).toBe('字数统计与文本清理 - 小桓工具箱');
  });

  test('字数统计与文本清理描述', () => {
    expect(publicPage('/text/').description).toBe(
      '在线统计字数、字符数、行数、段落数和阅读时长，并清理多余空格、空行、换行与全角半角，全部在浏览器本地完成。',
    );
  });

  test('字数统计与文本清理短 OG 描述', () => {
    expect(publicPage('/text/').ogDescription).toBe(
      '本地统计字数并清理文本，不上传。',
    );
  });

  test('PDF 合并与拆分标题', () => {
    expect(publicPage('/pdf/').title).toBe('PDF 合并与拆分 - 小桓工具箱');
  });

  test('PDF 合并与拆分描述', () => {
    expect(publicPage('/pdf/').description).toBe(
      '在线合并多个 PDF，或按页码范围拆分 PDF，全部在浏览器本地处理，不上传。',
    );
  });

  test('PDF 合并与拆分短 OG 描述', () => {
    expect(publicPage('/pdf/').ogDescription).toBe('本地合并或拆分 PDF。');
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
  test('图片工具 applicationCategory 为 UtilitiesApplication', () => {
    expect(
      JSON.parse(webApplicationJsonLd(publicPage('/image/')))
        .applicationCategory,
    ).toBe('UtilitiesApplication');
  });

  test('开发者格式工具 isAccessibleForFree 为 true', () => {
    expect(
      JSON.parse(webApplicationJsonLd(publicPage('/devformat/')))
        .isAccessibleForFree,
    ).toBe(true);
  });

  test('开发者格式工具 operatingSystem 为 Any', () => {
    expect(
      JSON.parse(webApplicationJsonLd(publicPage('/devformat/')))
        .operatingSystem,
    ).toBe('Any');
  });

  test('图片工具免费价格为 0 CNY', () => {
    expect(
      JSON.parse(webApplicationJsonLd(publicPage('/image/'))).offers,
    ).toEqual({
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CNY',
    });
  });

  test('开发者格式工具语言为简体中文', () => {
    expect(
      JSON.parse(webApplicationJsonLd(publicPage('/devformat/'))).inLanguage,
    ).toBe('zh-CN');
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
