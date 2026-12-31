import { expect, test } from 'vitest';
import { isAcceptedPdf, MAX_FILE_BYTES, pdfFileError } from './accept.ts';

test('application/pdf 视为可接受的 PDF', () => {
  expect(isAcceptedPdf({ type: 'application/pdf', name: 'a.bin' })).toBe(true);
});

test('扩展名为 .pdf 的文件视为可接受的 PDF', () => {
  expect(isAcceptedPdf({ type: '', name: 'report.PDF' })).toBe(true);
});

test('PNG 文件的错误码为 unsupported', () => {
  expect(pdfFileError({ type: 'image/png', name: 'a.png', size: 10 })).toBe(
    'unsupported',
  );
});

test('超过上限的 PDF 错误码为 too-large', () => {
  expect(
    pdfFileError({
      type: 'application/pdf',
      name: 'a.pdf',
      size: MAX_FILE_BYTES + 1,
    }),
  ).toBe('too-large');
});
