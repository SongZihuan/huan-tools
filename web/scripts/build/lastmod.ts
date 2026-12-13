import { execFileSync } from 'node:child_process';
import type { PublicPath } from '../../app/lib/site-meta.ts';

const sharedSources = ['web/app/lib/site-meta.ts', 'web/config.json'];

const devformatLandingSources = [
  ...sharedSources,
  'web/app/routes.ts',
  'web/app/routes/tool.tsx',
  'web/app/routes/text.ts',
  'web/app/components/layout/tool-page.tsx',
  'web/app/components/layout/text.ts',
  'web/app/features/tools/paths.ts',
  'web/app/features/devformat',
  ':(exclude,glob)web/app/features/devformat/**/*.test.ts',
];

const faviconLandingSources = [
  ...sharedSources,
  'web/app/routes.ts',
  'web/app/routes/tool.tsx',
  'web/app/routes/text.ts',
  'web/app/components/layout/tool-page.tsx',
  'web/app/components/layout/text.ts',
  'web/app/features/tools/paths.ts',
  'web/app/features/image',
  ':(exclude,glob)web/app/features/image/**/*.test.ts',
];

const pageSources: Record<PublicPath, readonly string[]> = {
  '/': [
    ...sharedSources,
    'web/app/routes/home.tsx',
    'web/app/routes/text.ts',
    'web/app/features/tools/registry.ts',
    'web/app/features/image/text.ts',
    'web/app/features/devformat/text.ts',
  ],
  '/image/': [
    ...sharedSources,
    'web/app/routes/tool.tsx',
    'web/app/components/layout/tool-page.tsx',
    'web/app/components/layout/text.ts',
    'web/app/features/image',
    ':(exclude,glob)web/app/features/image/**/*.test.ts',
  ],
  '/devformat/': [
    ...sharedSources,
    'web/app/routes/tool.tsx',
    'web/app/components/layout/tool-page.tsx',
    'web/app/components/layout/text.ts',
    'web/app/features/devformat',
    ':(exclude,glob)web/app/features/devformat/**/*.test.ts',
  ],
  '/json/': devformatLandingSources,
  '/timestamp/': devformatLandingSources,
  '/base64/': devformatLandingSources,
  '/url/': devformatLandingSources,
  '/favicon/': faviconLandingSources,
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
    ['log', '-1', '--format=%cI', '--', ...pageSources[path]],
    { cwd: root, encoding: 'utf8' },
  ).trim();
  if (!lastmod) {
    throw new Error(`No Git commit date found for sitemap path: ${path}`);
  }
  return lastmod;
}
