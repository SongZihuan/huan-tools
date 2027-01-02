import { expect, test } from 'vitest';
import { pageLastmodSources } from './lastmod.ts';

const landingCopyPaths = [
  'web/app/routes/landings/json.ts',
  'web/app/routes/landings/timestamp.ts',
  'web/app/routes/landings/base64.ts',
  'web/app/routes/landings/url.ts',
  'web/app/routes/landings/favicon.ts',
  'web/app/routes/landings/url-qrcode.ts',
  'web/app/routes/landings/wifi-qrcode.ts',
  'web/app/routes/landings/text-qrcode.ts',
  'web/app/routes/landings/logo-qrcode.ts',
  'web/app/routes/landings/pdf-merge.ts',
  'web/app/routes/landings/word-count.ts',
  'web/app/routes/landings/clean-spaces.ts',
  'web/app/routes/landings/width-convert.ts',
  'web/app/routes/landings/pdf-split.ts',
] as const;

test.each([
  ['/json/', landingCopyPaths[0]],
  ['/timestamp/', landingCopyPaths[1]],
  ['/base64/', landingCopyPaths[2]],
  ['/url/', landingCopyPaths[3]],
  ['/favicon/', landingCopyPaths[4]],
  ['/url-qrcode/', landingCopyPaths[5]],
  ['/wifi-qrcode/', landingCopyPaths[6]],
  ['/text-qrcode/', landingCopyPaths[7]],
  ['/logo-qrcode/', landingCopyPaths[8]],
  ['/pdf-merge/', landingCopyPaths[9]],
  ['/word-count/', landingCopyPaths[10]],
  ['/clean-spaces/', landingCopyPaths[11]],
  ['/width-convert/', landingCopyPaths[12]],
  ['/pdf-split/', landingCopyPaths[13]],
] as const)(
  '%s lastmod only tracks its own landing-page copy file',
  (path, copyPath) => {
    const sources = pageLastmodSources(path);
    expect(sources).toContain(copyPath);
    expect(
      landingCopyPaths.filter((otherPath) => sources.includes(otherPath)),
    ).toEqual([copyPath]);
  },
);

test('首页 lastmod 追踪首页文案且不追踪落地页文案', () => {
  const sources = pageLastmodSources('/');
  expect(sources).toContain('web/app/routes/home-text.ts');
  expect(landingCopyPaths.some((path) => sources.includes(path))).toBe(false);
});

test.each(['/image/', '/devformat/', '/qrcode/', '/text/', '/pdf/'] as const)(
  '%s lastmod 追踪工具路径映射',
  (path) => {
    expect(pageLastmodSources(path)).toContain(
      'web/app/features/tools/paths.ts',
    );
  },
);
