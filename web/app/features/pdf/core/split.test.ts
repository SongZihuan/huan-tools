import { expect, test } from 'vitest';
import { createBlankPdf, pdfLibPageCount } from './pdf-lib.ts';
import { splitPdfBytes } from './split.ts';

async function pdfWithPages(count: number): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const document = await PDFDocument.create();
  for (let index = 0; index < count; index += 1) document.addPage();
  return document.save();
}

test('三页 PDF 取出第 2、3 页后的页数为 2', async () => {
  const split = await splitPdfBytes(await pdfWithPages(3), [2, 3]);
  expect(await pdfLibPageCount(split)).toBe(2);
});

test('没有页码时拆分抛出 need-pages', async () => {
  await expect(splitPdfBytes(await createBlankPdf(), [])).rejects.toThrow(
    'need-pages',
  );
});
