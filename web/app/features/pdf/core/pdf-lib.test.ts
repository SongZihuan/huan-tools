import { expect, test } from 'vitest';
import { createBlankPdf, pdfLibPageCount } from './pdf-lib.ts';

test('空白 PDF 的文件头为 %PDF-', async () => {
  const bytes = await createBlankPdf();
  expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe('%PDF-');
});

test('空白 PDF 用 pdf-lib 读取的页数为 1', async () => {
  const bytes = await createBlankPdf();
  expect(await pdfLibPageCount(bytes)).toBe(1);
});
