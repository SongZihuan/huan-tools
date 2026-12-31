/** 按需加载 PDF.js。页面转图片在后续接入，这里只读取页数。 */
export async function loadPdfJs() {
  if (typeof window === 'undefined') {
    return import('pdfjs-dist/legacy/build/pdf.mjs');
  }
  return import('pdfjs-dist');
}

export async function pdfJsPageCount(bytes: Uint8Array): Promise<number> {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({
    data: bytes.slice(),
    verbosity: 0,
  });
  try {
    const document = await loadingTask.promise;
    return document.numPages;
  } finally {
    await loadingTask.destroy();
  }
}
