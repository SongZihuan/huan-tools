import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { toolLandingPages } from '../web/app/features/tools/paths.ts';

function writeArtifacts(env: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'huan-llms-'));
  execFileSync(
    process.execPath,
    ['--experimental-strip-types', 'tests/write-seo-artifacts.ts', dir],
    {
      cwd: process.cwd(),
      env: { ...process.env, ...env },
    },
  );
  return dir;
}

test('默认生产模式构建出的 llms.txt 列出全部独立落地页', () => {
  const dir = writeArtifacts({ SITE_URL: '', SITE_NOINDEX: '' });
  const content = readFileSync(join(dir, 'llms.txt'), 'utf8');

  for (const page of toolLandingPages) {
    expect(content).toContain(
      `[${page.title}](https://tools.song-zh.com${page.path})：${page.summary}`,
    );
  }
});

test('预览模式构建出的 llms.txt 使用 SITE_URL', () => {
  const dir = writeArtifacts({
    SITE_URL: 'https://preview.example.com',
    SITE_NOINDEX: '1',
  });
  const content = readFileSync(join(dir, 'llms.txt'), 'utf8');

  expect(content).toContain('(https://preview.example.com/json/)');
});
