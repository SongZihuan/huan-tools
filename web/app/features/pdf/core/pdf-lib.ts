/** 按需加载 pdf-lib。合并与拆分在后续接入，这里只提供空白文档。 */
export async function loadPdfLib() {
  return import('pdf-lib');
}

/** 生成一页空白 PDF，供依赖接入后的最小校验使用。 */
export async function createBlankPdf(): Promise<Uint8Array> {
  const { PDFDocument } = await loadPdfLib();
  const document = await PDFDocument.create();
  document.addPage();
  return document.save();
}

export async function pdfLibPageCount(bytes: Uint8Array): Promise<number> {
  const { PDFDocument } = await loadPdfLib();
  const document = await PDFDocument.load(bytes);
  return document.getPageCount();
}
