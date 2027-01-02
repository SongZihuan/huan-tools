import { expect, test } from 'vitest';
import {
  otherToolLinks,
  toolLandingPages,
  toolLandingsFor,
  toolPath,
  tools,
} from './index.ts';

test('otherToolLinks 排除当前落地页与主推荐工具并保留其余工具和落地页', () => {
  const result = otherToolLinks(['/json/', '/image/']).map((item) => item.path);

  expect(result).not.toContain('/json/');
  expect(result).not.toContain('/image/');
  expect(result).toContain('/devformat/');
  expect(result).toContain('/url-qrcode/');
  expect(result).toContain('/pdf-merge/');
  for (const page of toolLandingPages) {
    if (page.path !== '/json/') {
      expect(result).toContain(page.path);
    }
  }
});

test('otherToolLinks 对无尾斜杠的排除路径同样生效', () => {
  const result = otherToolLinks(['/favicon']).map((item) => item.path);

  expect(result).not.toContain('/favicon/');
  expect(result).toContain('/image/');
});

test('toolLandingsFor 只返回属于目标工具的独立落地页', () => {
  const imageLandings = toolLandingsFor('image').map((page) => page.path);
  const devformatLandings = toolLandingsFor('devformat').map(
    (page) => page.path,
  );
  const qrcodeLandings = toolLandingsFor('qrcode').map((page) => page.path);

  expect(imageLandings).toEqual(['/favicon/']);
  expect(devformatLandings).toEqual([
    '/json/',
    '/timestamp/',
    '/base64/',
    '/url/',
  ]);
  expect(qrcodeLandings).toEqual([
    '/url-qrcode/',
    '/wifi-qrcode/',
    '/text-qrcode/',
    '/logo-qrcode/',
  ]);
  expect(toolLandingsFor('text').map((page) => page.path)).toEqual([
    '/word-count/',
    '/clean-spaces/',
    '/width-convert/',
  ]);
  expect(toolLandingsFor('pdf').map((page) => page.path)).toEqual([
    '/pdf-merge/',
    '/pdf-split/',
  ]);
  expect(tools.map(toolPath)).toEqual([
    '/image/',
    '/devformat/',
    '/url-qrcode/',
    '/word-count/',
    '/pdf-merge/',
  ]);
});
