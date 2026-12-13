import { execFileSync } from 'node:child_process';
import type { PublicPath } from '../../app/lib/site-meta.ts';

const sharedSources = ['web/app/lib/site-meta.ts', 'web/config.json'];

const pageSources: Record<PublicPath, readonly string[]> = {
  '/': [...sharedSources, 'web/app/routes/home.tsx', 'web/app/routes/text.ts'],
  '/image/': [
    ...sharedSources,
    'web/app/routes/tool.tsx',
    'web/app/components/layout/tool-page.tsx',
    'web/app/features/image',
    ':(exclude,glob)web/app/features/image/**/*.test.ts',
  ],
  '/devformat/': [
    ...sharedSources,
    'web/app/routes/tool.tsx',
    'web/app/components/layout/tool-page.tsx',
    'web/app/features/devformat',
    ':(exclude,glob)web/app/features/devformat/**/*.test.ts',
  ],
  '/privacy/': [
    ...sharedSources,
    'web/app/routes/privacy.tsx',
    'web/app/features/legal',
    ':(exclude,glob)web/app/features/legal/**/*.test.ts',
  ],
  '/terms/': [
    ...sharedSources,
    'web/app/routes/terms.tsx',
    'web/app/features/legal',
    ':(exclude,glob)web/app/features/legal/**/*.test.ts',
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
