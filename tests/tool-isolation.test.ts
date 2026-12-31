import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const toolDirs = [
  'web/app/features/image',
  'web/app/features/devformat',
  'web/app/features/qrcode',
  'web/app/features/text',
  'web/app/features/pdf',
] as const;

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

test('图片工具、格式工具、二维码工具、文本工具与 PDF 工具的源码不包含 fetch', () => {
  const paths = toolDirs.flatMap((dir) => files(dir));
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

test('图片工具不引用二维码工具的内部文件', () => {
  const text = files('web/app/features/image')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/qrcode/');
});

test('图片工具不引用文本工具的内部文件', () => {
  const text = files('web/app/features/image')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/text/');
});

test('图片工具不引用 PDF 工具的内部文件', () => {
  const text = files('web/app/features/image')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/pdf/');
});

test('格式工具不引用图片工具的内部文件', () => {
  const text = files('web/app/features/devformat')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/image/');
});

test('格式工具不引用二维码工具的内部文件', () => {
  const text = files('web/app/features/devformat')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/qrcode/');
});

test('格式工具不引用文本工具的内部文件', () => {
  const text = files('web/app/features/devformat')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/text/');
});

test('格式工具不引用 PDF 工具的内部文件', () => {
  const text = files('web/app/features/devformat')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/pdf/');
});

test('二维码工具不引用图片工具的内部文件', () => {
  const text = files('web/app/features/qrcode')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/image/');
});

test('二维码工具不引用格式工具的内部文件', () => {
  const text = files('web/app/features/qrcode')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/devformat/');
});

test('二维码工具不引用文本工具的内部文件', () => {
  const text = files('web/app/features/qrcode')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/text/');
});

test('二维码工具不引用 PDF 工具的内部文件', () => {
  const text = files('web/app/features/qrcode')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/pdf/');
});

test('文本工具不引用图片工具的内部文件', () => {
  const text = files('web/app/features/text')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/image/');
});

test('文本工具不引用格式工具的内部文件', () => {
  const text = files('web/app/features/text')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/devformat/');
});

test('文本工具不引用二维码工具的内部文件', () => {
  const text = files('web/app/features/text')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/qrcode/');
});

test('文本工具不引用 PDF 工具的内部文件', () => {
  const text = files('web/app/features/text')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/pdf/');
});

test('PDF 工具不引用图片工具的内部文件', () => {
  const text = files('web/app/features/pdf')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/image/');
});

test('PDF 工具不引用格式工具的内部文件', () => {
  const text = files('web/app/features/pdf')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/devformat/');
});

test('PDF 工具不引用二维码工具的内部文件', () => {
  const text = files('web/app/features/pdf')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/qrcode/');
});

test('PDF 工具不引用文本工具的内部文件', () => {
  const text = files('web/app/features/pdf')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  expect(text).not.toContain('features/text/');
});
