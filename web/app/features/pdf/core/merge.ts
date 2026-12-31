import { loadPdfLib } from './pdf-lib.ts';

export async function mergePdfBytes(
  parts: readonly Uint8Array[],
): Promise<Uint8Array> {
  if (parts.length < 2) {
    throw new Error('need-more');
  }
  const { PDFDocument } = await loadPdfLib();
  const merged = await PDFDocument.create();
  for (const part of parts) {
    const source = await PDFDocument.load(part);
    const pages = await merged.copyPages(source, source.getPageIndices());
    for (const page of pages) merged.addPage(page);
  }
  return merged.save();
}
