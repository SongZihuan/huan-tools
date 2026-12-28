const pending: { url: string; timer: number }[] = [];

export type SaveQrApi = {
  readonly canShare?: (file: File) => boolean;
  readonly share?: (file: File) => Promise<void>;
  readonly download?: (blob: Blob, fileName: string) => void;
};

/** 实际完成分享或下载时返回 true。用户取消分享时返回 false。 */
export async function saveQrBlob(
  blob: Blob,
  fileName: string,
  api: SaveQrApi = browserSaveApi(),
): Promise<boolean> {
  const file = new File([blob], fileName, { type: blob.type });
  if (api.canShare?.(file) && api.share) {
    try {
      await api.share(file);
      return true;
    } catch (error) {
      if (isAbort(error)) return false;
    }
  }
  (api.download ?? downloadBlob)(blob, fileName);
  return true;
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

function browserSaveApi(): SaveQrApi {
  return {
    canShare: canShareFile,
    share: async (file) => {
      await navigator.share({ files: [file] });
    },
    download: downloadBlob,
  };
}

function canShareFile(file: File): boolean {
  return (
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  );
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}
