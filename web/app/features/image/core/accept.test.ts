import { expect, test } from 'vitest';
import { isAcceptedImage } from './accept.ts';

test('image/png 被接受', () => {
  expect(isAcceptedImage({ type: 'image/png', name: 'a.png' })).toBe(true);
});

test('没有 MIME 但扩展名是 webp 时被接受', () => {
  expect(isAcceptedImage({ type: '', name: 'a.webp' })).toBe(true);
});

test('GIF 不被接受', () => {
  expect(isAcceptedImage({ type: 'image/gif', name: 'a.gif' })).toBe(false);
});

test('文本文件不被接受', () => {
  expect(isAcceptedImage({ type: 'text/plain', name: 'notes.txt' })).toBe(
    false,
  );
});
