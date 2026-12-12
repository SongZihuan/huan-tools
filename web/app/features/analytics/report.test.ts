import { expect, test } from 'vitest';
import { analyticsPublicId } from './report.ts';

test('公开标识为空时不返回上报目标', () => {
  expect(
    analyticsPublicId({
      hostname: 'tools.song-zh.com',
      productionHost: 'tools.song-zh.com',
      publicId: '  ',
    }),
  ).toBeUndefined();
});

test('预览域名即使有公开标识也不返回上报目标', () => {
  expect(
    analyticsPublicId({
      hostname: 'preview.example.com',
      productionHost: 'tools.song-zh.com',
      publicId: 'ph_public',
    }),
  ).toBeUndefined();
});

test('正式域名且公开标识非空时返回去掉空白的标识', () => {
  expect(
    analyticsPublicId({
      hostname: 'tools.song-zh.com',
      productionHost: 'tools.song-zh.com',
      publicId: ' G-TEST ',
    }),
  ).toBe('G-TEST');
});
