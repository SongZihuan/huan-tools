/**
 * 依赖输入：要保存的 Blob、文件名，以及可选的分享与下载实现。
 * 目标输出：完成分享或下载时返回 true；用户取消分享时返回 false。
 * 任务边界：触屏移动设备（iOS / iPadOS / Android）优先系统分享，桌面用
 * `<a download>`。用户取消分享不报错。不发网络请求。
 */

const pending: { url: string; timer: number }[] = [];

export type SaveFileApi = {
  readonly preferShare?: boolean;
  readonly canShare?: (file: File) => boolean;
  readonly share?: (file: File) => Promise<void>;
  readonly download?: (blob: Blob, fileName: string) => void;
};

export type DeviceHints = {
  readonly userAgent: string;
  readonly maxTouchPoints: number;
  readonly coarsePointer: boolean | null;
};

/** 实际完成分享或下载时返回 true。用户取消分享时返回 false。 */
export async function saveFile(
  blob: Blob,
  fileName: string,
  api: SaveFileApi = browserSaveApi(),
): Promise<boolean> {
  const file = new File([blob], fileName, { type: blob.type });
  if (api.preferShare && api.canShare?.(file) && api.share) {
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

export function isTouchMobileDevice(hints: DeviceHints): boolean {
  const mobileOs = isMobileOs(hints.userAgent, hints.maxTouchPoints);
  if (hints.coarsePointer === true) return mobileOs;
  if (hints.coarsePointer === false) {
    return isIPadOsDesktopUa(hints.userAgent, hints.maxTouchPoints);
  }
  return mobileOs;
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

export function releaseSavedFiles(): void {
  for (const item of pending) {
    window.clearTimeout(item.timer);
    URL.revokeObjectURL(item.url);
  }
  pending.length = 0;
}

function browserSaveApi(): SaveFileApi {
  return {
    preferShare: isTouchMobileDevice(readDeviceHints()),
    canShare: canShareFile,
    share: async (file) => {
      await navigator.share({ files: [file] });
    },
    download: downloadBlob,
  };
}

function readDeviceHints(): DeviceHints {
  return {
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    coarsePointer: readCoarsePointer(),
  };
}

function readCoarsePointer(): boolean | null {
  if (typeof window.matchMedia !== 'function') return null;
  return window.matchMedia('(pointer: coarse)').matches;
}

function canShareFile(file: File): boolean {
  return (
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  );
}

function isMobileOs(userAgent: string, maxTouchPoints: number): boolean {
  return (
    /Android|iPhone|iPad|iPod/i.test(userAgent) ||
    isIPadOsDesktopUa(userAgent, maxTouchPoints)
  );
}

function isIPadOsDesktopUa(userAgent: string, maxTouchPoints: number): boolean {
  return /Macintosh/i.test(userAgent) && maxTouchPoints > 1;
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}
