import { expect, test } from 'vitest';
import { redirectsFile } from './redirects.ts';

test('已登记工具和法务页的无尾斜杠路径 301 到带尾斜杠地址', () => {
  expect(redirectsFile()).toContain('/image /image/ 301');
  expect(redirectsFile()).toContain('/devformat /devformat/ 301');
  expect(redirectsFile()).toContain('/qrcode /url-qrcode/ 301');
  expect(redirectsFile()).toContain('/qrcode/ /url-qrcode/ 301');
  expect(redirectsFile()).toContain('/text /word-count/ 301');
  expect(redirectsFile()).toContain('/text/ /word-count/ 301');
  expect(redirectsFile()).toContain('/pdf /pdf-merge/ 301');
  expect(redirectsFile()).toContain('/pdf/ /pdf-merge/ 301');
  expect(redirectsFile()).toContain('/json /json/ 301');
  expect(redirectsFile()).toContain('/timestamp /timestamp/ 301');
  expect(redirectsFile()).toContain('/base64 /base64/ 301');
  expect(redirectsFile()).toContain('/url /url/ 301');
  expect(redirectsFile()).toContain('/favicon /favicon/ 301');
  expect(redirectsFile()).toContain('/url-qrcode /url-qrcode/ 301');
  expect(redirectsFile()).toContain('/wifi-qrcode /wifi-qrcode/ 301');
  expect(redirectsFile()).toContain('/text-qrcode /text-qrcode/ 301');
  expect(redirectsFile()).toContain('/logo-qrcode /logo-qrcode/ 301');
  expect(redirectsFile()).toContain('/pdf-merge /pdf-merge/ 301');
  expect(redirectsFile()).toContain('/word-count /word-count/ 301');
  expect(redirectsFile()).toContain('/clean-spaces /clean-spaces/ 301');
  expect(redirectsFile()).toContain('/width-convert /width-convert/ 301');
  expect(redirectsFile()).toContain('/pdf-split /pdf-split/ 301');
  expect(redirectsFile()).toContain('/privacy /privacy/ 301');
});
