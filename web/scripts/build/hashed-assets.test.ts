import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import {
  assertHashedAssetLayout,
  contentHashedAsset,
  hashedAssetLayoutErrors,
} from './hashed-assets.ts';

function writeTree(files: Readonly<Record<string, string>>): string {
  const dir = mkdtempSync(join(tmpdir(), 'huan-hashed-'));
  for (const [path, body] of Object.entries(files)) {
    const abs = join(dir, path);
    mkdirSync(join(abs, '..'), { recursive: true });
    writeFileSync(abs, body);
  }
  return dir;
}

test('带 8 位内容哈希的资源路径判定为长缓存', () => {
  expect(contentHashedAsset('/_h/entry-a1b2c3d4.js')).toBe(true);
});

test('没有内容哈希的页面路径不长缓存', () => {
  expect(contentHashedAsset('/privacy/index.html')).toBe(false);
});

test('/_h/ 下带哈希文件时布局错误列表为空', () => {
  const dir = writeTree({
    '_h/app-a1b2c3d4.js': 'export {}',
    'assets/img/avatar.png': 'png',
    'index.html': '<html></html>',
  });
  expect(hashedAssetLayoutErrors(dir)).toEqual([]);
});

test('/_h/ 下未带哈希的文件进入布局错误列表', () => {
  const dir = writeTree({
    '_h/avatar.png': 'png',
  });
  expect(hashedAssetLayoutErrors(dir)).toEqual([
    '/_h/avatar.png 位于 /_h/ 但文件名没有内容哈希',
  ]);
});

test('哈希文件落在 /_h/ 之外时进入布局错误列表', () => {
  const dir = writeTree({
    'assets/app-a1b2c3d4.js': 'export {}',
  });
  expect(hashedAssetLayoutErrors(dir)).toEqual([
    '/assets/app-a1b2c3d4.js 带内容哈希但不在 /_h/',
  ]);
});

test('/_h/ 混入未哈希文件时校验抛出构建错误', () => {
  const dir = writeTree({
    '_h/readme.txt': 'no hash',
  });
  expect(() => assertHashedAssetLayout(dir)).toThrow(
    '构建产物哈希目录校验失败',
  );
});
