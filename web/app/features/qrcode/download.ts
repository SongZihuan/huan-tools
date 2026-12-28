const pending: { url: string; timer: number }[] = [];

export async function saveQrBlob(blob: Blob, fileName: string): Promise<void> {
  const file = new File([blob], fileName, { type: blob.type });
  if (canShareFile(file)) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (isAbort(error)) return;
    }
  }
  downloadBlob(blob, fileName);
}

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

function canShareFile(file: File): boolean {
  return (
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  );
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}
