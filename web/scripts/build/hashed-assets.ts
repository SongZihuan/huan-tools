/**
 * 依赖输入：前端构建产物目录（预渲染 HTML、public 文件与 Vite 打包资源）。
 * 目标输出：带内容哈希的文件是否全部位于 `/_h/`，以及 `/_h/` 内是否混入未哈希文件。
 * 任务边界：只检查落盘路径与文件名，不改写产物，不生成 `_headers`。
 */
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Vite `build.assetsDir` 与站点路径共用的哈希资源目录名。 */
export const HASHED_ASSETS_DIR = '_h';

export const HASHED_ASSETS_PREFIX = `/${HASHED_ASSETS_DIR}/`;

export function contentHashedAsset(path: string): boolean {
  const name = path.slice(path.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  if (stem.length < 9 || stem.at(-9) !== '-') return false;
  return /^[A-Za-z0-9_-]{8}$/.test(stem.slice(-8));
}

function listClientFiles(dir: string): string[] {
  const paths: string[] = [];
  const walk = (abs: string, urlPath: string) => {
    for (const name of readdirSync(abs)) {
      const child = join(abs, name);
      const next = `${urlPath}/${name}`;
      if (statSync(child).isDirectory()) walk(child, next);
      else paths.push(next);
    }
  };
  walk(dir, '');
  return paths.sort();
}

export function hashedAssetLayoutErrors(dir: string): string[] {
  const errors: string[] = [];
  for (const path of listClientFiles(dir)) {
    const inHashedDir = path.startsWith(HASHED_ASSETS_PREFIX);
    const hashed = contentHashedAsset(path);
    if (inHashedDir && !hashed) {
      errors.push(`${path} 位于 /${HASHED_ASSETS_DIR}/ 但文件名没有内容哈希`);
    }
    if (!inHashedDir && hashed) {
      errors.push(`${path} 带内容哈希但不在 /${HASHED_ASSETS_DIR}/`);
    }
  }
  return errors;
}

export function assertHashedAssetLayout(dir: string): void {
  const errors = hashedAssetLayoutErrors(dir);
  if (errors.length === 0) return;
  throw new Error(`构建产物哈希目录校验失败：\n${errors.join('\n')}`);
}
