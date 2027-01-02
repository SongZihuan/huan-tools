import { expect, test } from 'vitest';
import {
  canonicalUrl,
  pageMeta,
  webApplicationJsonLd,
} from '#/lib/site-meta.ts';
import { featurePublicPage } from '../registry.ts';
import { toolFeaturePages } from './index.ts';

const expectedPaths = {
  'image-compress': '/image-compress/',
  'image-convert': '/image-convert/',
  favicon: '/favicon/',
  json: '/json/',
  timestamp: '/timestamp/',
  base64: '/base64/',
  url: '/url/',
  'url-qrcode': '/url-qrcode/',
  'wifi-qrcode': '/wifi-qrcode/',
  'text-qrcode': '/text-qrcode/',
  'logo-qrcode': '/logo-qrcode/',
  'word-count': '/word-count/',
  'clean-spaces': '/clean-spaces/',
  'width-convert': '/width-convert/',
  'pdf-merge': '/pdf-merge/',
  'pdf-split': '/pdf-split/',
} as const;

test.each(toolFeaturePages)(
  '$slug 使用自己的 title、description 和 H1',
  (feature) => {
    const page = featurePublicPage(feature);
    expect(page.title).toContain(page.heading);
    expect(page.description.length).toBeGreaterThan(0);
    expect(feature.usage.length).toBeGreaterThan(0);
    expect(feature.faqs).toHaveLength(3);
    expect(page.path).toBe(expectedPaths[feature.slug]);
  },
);

test.each(toolFeaturePages)(
  '$slug 的 canonical 与 WebApplication URL 自指向',
  (feature) => {
    const page = featurePublicPage(feature);
    const meta = pageMeta(page);
    const canonical = meta.find(
      (item) => 'rel' in item && item.rel === 'canonical',
    );
    expect(canonical && 'href' in canonical ? canonical.href : undefined).toBe(
      canonicalUrl(page.path),
    );
    expect(JSON.parse(webApplicationJsonLd(page)).url).toBe(
      canonicalUrl(page.path),
    );
  },
);
