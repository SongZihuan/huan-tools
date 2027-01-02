import { expect, test } from 'vitest';
import {
  otherToolLinks,
  toolFeaturePages,
  toolFeaturesFor,
  toolPath,
  tools,
} from './index.ts';

test('otherToolLinks 排除当前功能页与主推荐目标并保留其余功能页', () => {
  const result = otherToolLinks(['/json/', '/url-qrcode/']).map(
    (item) => item.path,
  );

  expect(result).not.toContain('/json/');
  expect(result).not.toContain('/url-qrcode/');
  expect(result).not.toContain('/devformat/');
  expect(result).not.toContain('/qrcode/');
  expect(result).not.toContain('/pdf/');
  for (const page of toolFeaturePages) {
    if (page.path !== '/json/' && page.path !== '/url-qrcode/') {
      expect(result).toContain(page.path);
    }
  }
});

test('otherToolLinks 对无尾斜杠的排除路径同样生效', () => {
  const result = otherToolLinks(['/favicon']).map((item) => item.path);

  expect(result).not.toContain('/favicon/');
  expect(result).toContain('/image-compress/');
});

test('toolFeaturesFor 只返回属于目标工具的功能页', () => {
  expect(toolFeaturesFor('image').map((page) => page.path)).toEqual([
    '/image-compress/',
    '/image-convert/',
    '/favicon/',
  ]);
  expect(toolFeaturesFor('devformat').map((page) => page.path)).toEqual([
    '/json/',
    '/timestamp/',
    '/base64/',
    '/url/',
  ]);
  expect(toolFeaturesFor('qrcode').map((page) => page.path)).toEqual([
    '/url-qrcode/',
    '/wifi-qrcode/',
    '/text-qrcode/',
    '/logo-qrcode/',
  ]);
  expect(toolFeaturesFor('text').map((page) => page.path)).toEqual([
    '/word-count/',
    '/clean-spaces/',
    '/width-convert/',
  ]);
  expect(toolFeaturesFor('pdf').map((page) => page.path)).toEqual([
    '/pdf-merge/',
    '/pdf-split/',
  ]);
  expect(tools.map(toolPath)).toEqual([
    '/image-compress/',
    '/json/',
    '/url-qrcode/',
    '/word-count/',
    '/pdf-merge/',
  ]);
});
