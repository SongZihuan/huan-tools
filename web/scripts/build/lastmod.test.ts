import { expect, test } from 'vitest';
import { pageLastmodSources } from './lastmod.ts';

const featureCopyPaths = [
  'web/app/features/tools/features/image-compress.ts',
  'web/app/features/tools/features/image-convert.ts',
  'web/app/features/tools/features/favicon.ts',
  'web/app/features/tools/features/json.ts',
  'web/app/features/tools/features/timestamp.ts',
  'web/app/features/tools/features/base64.ts',
  'web/app/features/tools/features/url.ts',
  'web/app/features/tools/features/url-qrcode.ts',
  'web/app/features/tools/features/wifi-qrcode.ts',
  'web/app/features/tools/features/text-qrcode.ts',
  'web/app/features/tools/features/logo-qrcode.ts',
  'web/app/features/tools/features/word-count.ts',
  'web/app/features/tools/features/clean-spaces.ts',
  'web/app/features/tools/features/width-convert.ts',
  'web/app/features/tools/features/pdf-merge.ts',
  'web/app/features/tools/features/pdf-split.ts',
] as const;

test.each([
  ['/image-compress/', featureCopyPaths[0]],
  ['/image-convert/', featureCopyPaths[1]],
  ['/favicon/', featureCopyPaths[2]],
  ['/json/', featureCopyPaths[3]],
  ['/timestamp/', featureCopyPaths[4]],
  ['/base64/', featureCopyPaths[5]],
  ['/url/', featureCopyPaths[6]],
  ['/url-qrcode/', featureCopyPaths[7]],
  ['/wifi-qrcode/', featureCopyPaths[8]],
  ['/text-qrcode/', featureCopyPaths[9]],
  ['/logo-qrcode/', featureCopyPaths[10]],
  ['/word-count/', featureCopyPaths[11]],
  ['/clean-spaces/', featureCopyPaths[12]],
  ['/width-convert/', featureCopyPaths[13]],
  ['/pdf-merge/', featureCopyPaths[14]],
  ['/pdf-split/', featureCopyPaths[15]],
] as const)('%s lastmod 只追踪自己的功能页文案文件', (path, copyPath) => {
  const sources = pageLastmodSources(path);
  expect(sources).toContain(copyPath);
  expect(
    featureCopyPaths.filter((otherPath) => sources.includes(otherPath)),
  ).toEqual([copyPath]);
});

test('首页 lastmod 追踪首页文案且不追踪单个功能页文案', () => {
  const sources = pageLastmodSources('/');
  expect(sources).toContain('web/app/routes/home-text.ts');
  expect(featureCopyPaths.some((path) => sources.includes(path))).toBe(false);
});
