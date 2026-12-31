import { expect, test } from 'vitest';
import { createBlankPdf } from './pdf-lib.ts';
import { pdfJsPageCount } from './pdfjs.ts';

test('空白 PDF 用 PDF.js 读取的页数为 1', async () => {
  const bytes = await createBlankPdf();
  expect(await pdfJsPageCount(bytes)).toBe(1);
});
