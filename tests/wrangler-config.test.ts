import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

function readString(
  raw: string,
  index: number,
): { text: string; index: number } {
  let text = '"';
  let i = index + 1;
  let escaped = false;
  while (i < raw.length) {
    const char = raw.charAt(i);
    text += char;
    i += 1;
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === '\\') escaped = true;
    else if (char === '"') break;
  }
  return { text, index: i };
}

function skipLine(raw: string, index: number): { text: string; index: number } {
  let i = index;
  while (i < raw.length && raw.charAt(i) !== '\n') i += 1;
  const newline = raw.charAt(i) === '\n';
  return { text: newline ? '\n' : '', index: newline ? i + 1 : i };
}

function nextChunk(
  raw: string,
  index: number,
): { text: string; index: number } {
  const char = raw.charAt(index);
  if (char === '"') return readString(raw, index);
  if (char === '/' && raw.charAt(index + 1) === '/')
    return skipLine(raw, index);
  return { text: char, index: index + 1 };
}

function stripJsonc(raw: string): string {
  let out = '';
  let i = 0;
  while (i < raw.length) {
    const step = nextChunk(raw, i);
    out += step.text;
    i = step.index;
  }
  return out.replace(/,\s*([}\]])/g, '$1');
}

function wrangler(): Record<string, unknown> {
  const raw = readFileSync('wrangler.jsonc', 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(stripJsonc(raw)) as Record<string, unknown>;
}

test('静态资源目录指向前端构建产物', () => {
  const assets = wrangler().assets as { directory: string };
  expect(assets.directory).toBe('./web/build/client');
});

test('run_worker_first 只包含 /api/* 与 /hz/*', () => {
  const assets = wrangler().assets as { run_worker_first: string[] };
  expect(assets.run_worker_first).toEqual(['/api/*', '/hz/*']);
});

test('workers_dev 关闭', () => {
  expect(wrangler().workers_dev).toBe(false);
});

test('preview_urls 开启', () => {
  expect(wrangler().preview_urls).toBe(true);
});

test('自定义域名是 tools.song-zh.com', () => {
  expect(wrangler().routes).toEqual([
    { pattern: 'tools.song-zh.com', custom_domain: true },
  ]);
});

test('未声明 D1', () => {
  expect(wrangler().d1_databases).toBeUndefined();
});

test('未声明 KV', () => {
  expect(wrangler().kv_namespaces).toBeUndefined();
});

test('未声明服务绑定', () => {
  expect(wrangler().services).toBeUndefined();
});

test('previews 是空对象，供 wrangler preview 使用', () => {
  expect(wrangler().previews).toEqual({});
});

test('缺失静态文件使用 404 页', () => {
  const assets = wrangler().assets as { not_found_handling: string };
  expect(assets.not_found_handling).toBe('404-page');
});

test('Worker 入口是打包后的单文件', () => {
  expect(wrangler().main).toBe('./api/dist/index.js');
});

test('wrangler 不再二次打包 Worker', () => {
  expect(wrangler().no_bundle).toBe(true);
});
