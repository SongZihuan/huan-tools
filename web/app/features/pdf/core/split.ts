import { loadPdfLib } from './pdf-lib.ts';

export async function splitPdfBytes(
  bytes: Uint8Array,
  pages: readonly number[],
): Promise<Uint8Array> {
  if (pages.length === 0) throw new Error('need-pages');
  const { PDFDocument } = await loadPdfLib();
  const source = await PDFDocument.load(bytes);
  const split = await PDFDocument.create();
  const copied = await split.copyPages(
    source,
    pages.map((page) => page - 1),
  );
  for (const page of copied) split.addPage(page);
  return split.save();
}
