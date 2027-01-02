import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  retiredToolRedirects,
  toolPublicPaths,
} from '../../app/features/tools/paths.ts';

/** 无尾斜杠路径。规范地址带尾斜杠。 */
export function trailingSlashPaths(): readonly string[] {
  return [
    ...toolPublicPaths().map((path) => path.slice(0, -1)),
    '/privacy',
    '/terms',
  ];
}

/**
 * Cloudflare html_handling 的尾斜杠跳转固定是 307。
 * _redirects 先于它执行，把这些路径收成 301。
 */
export function redirectsFile(): string {
  const slashRedirects = trailingSlashPaths().map(
    (path) => `${path} ${path}/ 301`,
  );
  const retiredRedirects = retiredToolRedirects.flatMap(({ from, to }) => [
    `${from.slice(0, -1)} ${to} 301`,
    `${from} ${to} 301`,
  ]);
  return `${[...slashRedirects, ...retiredRedirects].join('\n')}\n`;
}

export function writeRedirects(dir: string): void {
  writeFileSync(join(dir, '_redirects'), redirectsFile());
}
