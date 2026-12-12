import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

function files(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...files(path));
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith('.test.ts')) {
      found.push(path);
    }
  }
  return found;
}

test('图片工具与格式工具的源码不包含 fetch', () => {
  const paths = [
    ...files('web/app/features/image'),
    ...files('web/app/features/devformat'),
  ];
  const hits = paths.filter((path) =>
    /\bfetch\s*\(/.test(readFileSync(path, 'utf8')),
  );
  expect(hits).toEqual([]);
});

test('图片工具不引用格式工具的内部文件', () => {
  const text = files('web/app/features/image')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/devformat/');
});
