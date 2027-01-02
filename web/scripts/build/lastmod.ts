import { execFileSync } from 'node:child_process';
import type { PublicPath } from '../../app/lib/site-meta.ts';

const sharedSources = ['web/app/lib/site-meta.ts', 'web/config.json'];

const featureDefinitionSources = [
  'web/app/features/tools/features',
  ':(exclude,glob)web/app/features/tools/features/**/*.test.ts',
];

const featureSources = [
  ...sharedSources,
  'web/app/routes.ts',
  'web/app/routes/tool-shell.tsx',
  'web/app/routes/feature-page.tsx',
  'web/app/components/layout/tool-page.tsx',
  'web/app/components/layout/text.ts',
  'web/app/features/tools/paths.ts',
  'web/app/features/tools/registry.ts',
  ...featureDefinitionSources,
];

const devformatSources = [
  'web/app/features/devformat/devformat-tool.tsx',
  'web/app/features/devformat/json-panel.tsx',
  'web/app/features/devformat/timestamp-panel.tsx',
  'web/app/features/devformat/base64-panel.tsx',
  'web/app/features/devformat/url-panel.tsx',
  'web/app/features/devformat/copy-notice.tsx',
  'web/app/features/devformat/workbench.tsx',
  'web/app/features/devformat/use-processed.ts',
  'web/app/features/devformat/samples.ts',
  'web/app/features/devformat/text.ts',
  'web/app/features/devformat/core/tab.ts',
  'web/app/features/devformat/core/json.ts',
  'web/app/features/devformat/core/timestamp.ts',
  'web/app/features/devformat/core/base64.ts',
  'web/app/features/devformat/core/url.ts',
];

const imageSources = [
  'web/app/features/image/image-tool.tsx',
  'web/app/features/image/favicon-panel.tsx',
  'web/app/features/image/batch-list.tsx',
  'web/app/features/image/compare-view.tsx',
  'web/app/features/image/drop-zone.tsx',
  'web/app/features/image/encode-controls.tsx',
  'web/app/features/image/result-stats.tsx',
  'web/app/features/image/canvas.ts',
  'web/app/features/image/canvas-blob.ts',
  'web/app/features/image/download.ts',
  'web/app/features/image/pack-download.ts',
  'web/app/features/image/load-file.ts',
  'web/app/features/image/object-url.ts',
  'web/app/features/image/samples.ts',
  'web/app/features/image/use-images.ts',
  'web/app/features/image/text.ts',
  'web/app/features/image/core/accept.ts',
  'web/app/features/image/core/bytes.ts',
  'web/app/features/image/core/constants.ts',
  'web/app/features/image/core/crc32.ts',
  'web/app/features/image/core/errors.ts',
  'web/app/features/image/core/filename.ts',
  'web/app/features/image/core/fit-size.ts',
  'web/app/features/image/core/ico.ts',
  'web/app/features/image/core/zip.ts',
];

const textSources = [
  'web/app/features/text/text-tool.tsx',
  'web/app/features/text/text.ts',
  'web/app/features/text/edit.ts',
  'web/app/features/text/core/clean.ts',
  'web/app/features/text/core/stats.ts',
];

const qrcodeSources = [
  'web/app/features/qrcode/qrcode-tool.tsx',
  'web/app/features/qrcode/render.ts',
  'web/app/lib/save-file.ts',
  'web/app/features/qrcode/text.ts',
  'web/app/features/qrcode/core/color.ts',
  'web/app/features/qrcode/core/encode.ts',
  'web/app/features/qrcode/core/filename.ts',
  'web/app/features/qrcode/core/logo.ts',
  'web/app/features/qrcode/core/payload.ts',
  'web/app/features/qrcode/core/svg.ts',
];

const pdfSources = [
  'web/app/features/pdf',
  ':(exclude,glob)web/app/features/pdf/**/*.test.ts',
  'web/app/lib/save-file.ts',
];

const pageSources: Record<PublicPath, readonly string[]> = {
  '/': [
    ...sharedSources,
    'web/app/routes/home.tsx',
    'web/app/routes/home-text.ts',
    'web/app/features/tools/registry.ts',
    'web/app/features/tools/paths.ts',
    ...featureDefinitionSources,
    'web/app/features/image/text.ts',
    'web/app/features/devformat/text.ts',
    'web/app/features/qrcode/text.ts',
    'web/app/features/text/text.ts',
    'web/app/features/pdf/text.ts',
  ],
  '/image-compress/': [
    ...featureSources,
    'web/app/features/tools/features/image-compress.ts',
    ...imageSources,
  ],
  '/image-convert/': [
    ...featureSources,
    'web/app/features/tools/features/image-convert.ts',
    ...imageSources,
  ],
  '/favicon/': [
    ...featureSources,
    'web/app/features/tools/features/favicon.ts',
    ...imageSources,
  ],
  '/json/': [
    ...featureSources,
    'web/app/features/tools/features/json.ts',
    ...devformatSources,
  ],
  '/timestamp/': [
    ...featureSources,
    'web/app/features/tools/features/timestamp.ts',
    ...devformatSources,
  ],
  '/base64/': [
    ...featureSources,
    'web/app/features/tools/features/base64.ts',
    ...devformatSources,
  ],
  '/url/': [
    ...featureSources,
    'web/app/features/tools/features/url.ts',
    ...devformatSources,
  ],
  '/url-qrcode/': [
    ...featureSources,
    'web/app/features/tools/features/url-qrcode.ts',
    ...qrcodeSources,
  ],
  '/wifi-qrcode/': [
    ...featureSources,
    'web/app/features/tools/features/wifi-qrcode.ts',
    ...qrcodeSources,
  ],
  '/text-qrcode/': [
    ...featureSources,
    'web/app/features/tools/features/text-qrcode.ts',
    ...qrcodeSources,
  ],
  '/logo-qrcode/': [
    ...featureSources,
    'web/app/features/tools/features/logo-qrcode.ts',
    ...qrcodeSources,
  ],
  '/word-count/': [
    ...featureSources,
    'web/app/features/tools/features/word-count.ts',
    ...textSources,
  ],
  '/clean-spaces/': [
    ...featureSources,
    'web/app/features/tools/features/clean-spaces.ts',
    ...textSources,
  ],
  '/width-convert/': [
    ...featureSources,
    'web/app/features/tools/features/width-convert.ts',
    ...textSources,
  ],
  '/pdf-merge/': [
    ...featureSources,
    'web/app/features/tools/features/pdf-merge.ts',
    ...pdfSources,
  ],
  '/pdf-split/': [
    ...featureSources,
    'web/app/features/tools/features/pdf-split.ts',
    ...pdfSources,
  ],
  '/privacy/': [
    ...sharedSources,
    'web/app/routes/privacy.tsx',
    'web/app/features/legal/copy/privacy.ts',
    'web/app/features/legal/copy/site.ts',
    'web/app/features/legal/legal-document.tsx',
  ],
  '/terms/': [
    ...sharedSources,
    'web/app/routes/terms.tsx',
    'web/app/features/legal/copy/terms.ts',
    'web/app/features/legal/copy/site.ts',
    'web/app/features/legal/legal-document.tsx',
  ],
};

export function pageLastmod(path: PublicPath): string {
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], {
    encoding: 'utf8',
  }).trim();
  const lastmod = execFileSync(
    'git',
    ['log', '-1', '--format=%cI', '--', ...pageLastmodSources(path)],
    { cwd: root, encoding: 'utf8' },
  ).trim();
  if (!lastmod) {
    throw new Error(`No Git commit date found for sitemap path: ${path}`);
  }
  return lastmod;
}

export function pageLastmodSources(path: PublicPath): readonly string[] {
  return pageSources[path];
}
