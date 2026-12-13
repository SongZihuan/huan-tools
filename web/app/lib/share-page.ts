/**
 * 依赖输入：页面标题、页面 URL，以及调用方提供的分享与剪贴板函数。
 * 目标输出：已分享、已复制、用户取消，或当前环境不可用。
 * 任务边界：不访问 window。取消分享不改用剪贴板。不发网络请求。
 */

export const SHARE_COPY_FEEDBACK_MS = 2000;

export type SharePayload = {
  readonly title: string;
  readonly url: string;
};

export type ShareApi = {
  readonly share?: (data: SharePayload) => Promise<void>;
  readonly writeText?: (value: string) => Promise<void>;
};

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'unavailable';

export async function sharePage(
  page: SharePayload,
  api: ShareApi,
): Promise<ShareResult> {
  if (api.share) return shareNative(page, api.share);
  return copyUrl(page.url, api.writeText);
}

async function shareNative(
  page: SharePayload,
  share: (data: SharePayload) => Promise<void>,
): Promise<ShareResult> {
  try {
    await share(page);
    return 'shared';
  } catch (error) {
    if (isAbortError(error)) return 'cancelled';
    return 'unavailable';
  }
}

async function copyUrl(
  url: string,
  writeText: ((value: string) => Promise<void>) | undefined,
): Promise<ShareResult> {
  if (!writeText) return 'unavailable';
  try {
    await writeText(url);
    return 'copied';
  } catch {
    return 'unavailable';
  }
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}
