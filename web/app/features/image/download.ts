const pending: { url: string; timer: number }[] = [];

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  const timer = window.setTimeout(() => {
    URL.revokeObjectURL(url);
    const index = pending.findIndex((item) => item.timer === timer);
    if (index >= 0) pending.splice(index, 1);
  }, 30_000);
  pending.push({ url, timer });
}

export function releaseDownloads(): void {
  for (const item of pending) {
    window.clearTimeout(item.timer);
    URL.revokeObjectURL(item.url);
  }
  pending.length = 0;
}

export function downloadBytes(
  bytes: Uint8Array,
  fileName: string,
  mime: string,
): void {
  const copy = new Uint8Array(bytes);
  downloadBlob(new Blob([copy], { type: mime }), fileName);
}
