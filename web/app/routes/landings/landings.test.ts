import { expect, test } from 'vitest';
import {
  canonicalUrl,
  pageMeta,
  publicPage,
  webApplicationJsonLd,
} from '#/lib/site-meta.ts';
import { landingPages } from './index.ts';

const expectedPaths = {
  json: '/json/',
  timestamp: '/timestamp/',
  base64: '/base64/',
  url: '/url/',
  favicon: '/favicon/',
  'url-qrcode': '/url-qrcode/',
  'wifi-qrcode': '/wifi-qrcode/',
  'text-qrcode': '/text-qrcode/',
  'logo-qrcode': '/logo-qrcode/',
  'pdf-merge': '/pdf-merge/',
  'word-count': '/word-count/',
  'clean-spaces': '/clean-spaces/',
  'width-convert': '/width-convert/',
  'pdf-split': '/pdf-split/',
} as const;

test.each(Object.entries(landingPages))(
  '%s 使用自己的 title、description 和 H1',
  (slug, content) => {
    expect(content.page.title).toContain(content.page.heading);
    expect(content.page.description.length).toBeGreaterThan(0);
    expect(content.usage.length).toBeGreaterThan(0);
    expect(content.faqs).toHaveLength(3);
    expect(content.page.path).toBe(
      expectedPaths[slug as keyof typeof expectedPaths],
    );
  },
);

test.each(['word-count', 'clean-spaces', 'width-convert'] as const)(
  '%s 的标题与 /text/ 不同',
  (slug) => {
    expect(landingPages[slug].page.heading).not.toBe(
      publicPage('/text/').heading,
    );
  },
);

test.each(['word-count', 'clean-spaces', 'width-convert'] as const)(
  '%s 的描述与 /text/ 不同',
  (slug) => {
    expect(landingPages[slug].page.description).not.toBe(
      publicPage('/text/').description,
    );
  },
);

test.each(Object.entries(landingPages))(
  '%s 的 canonical 与 WebApplication URL 自指向',
  (_slug, content) => {
    const meta = pageMeta(content.page);
    const canonical = meta.find(
      (item) => 'rel' in item && item.rel === 'canonical',
    );
    expect(canonical && 'href' in canonical ? canonical.href : undefined).toBe(
      canonicalUrl(content.page.path),
    );
    expect(JSON.parse(webApplicationJsonLd(content.page)).url).toBe(
      canonicalUrl(content.page.path),
    );
  },
);
