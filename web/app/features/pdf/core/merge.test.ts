import { expect, test } from 'vitest';
import { mergePdfBytes } from './merge.ts';
import { createBlankPdf, pdfLibPageCount } from './pdf-lib.ts';

async function pdfWithPages(count: number): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const document = await PDFDocument.create();
  for (let index = 0; index < count; index += 1) document.addPage();
  return document.save();
}

test('两份单页 PDF 合并后的页数为 2', async () => {
  const merged = await mergePdfBytes([
    await createBlankPdf(),
    await createBlankPdf(),
  ]);
  expect(await pdfLibPageCount(merged)).toBe(2);
});

test('先两页再一页合并后的页数为 3', async () => {
  const merged = await mergePdfBytes([
    await pdfWithPages(2),
    await pdfWithPages(1),
  ]);
  expect(await pdfLibPageCount(merged)).toBe(3);
});

test('只有一份 PDF 时合并抛出 need-more', async () => {
  await expect(mergePdfBytes([await createBlankPdf()])).rejects.toThrow(
    'need-more',
  );
});
