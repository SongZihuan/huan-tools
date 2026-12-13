import type { ShareResult } from '#/lib/share-page.ts';
import { headerText } from './text.ts';

export type ShareNotice = {
  readonly visible: string;
  readonly status: string;
};

/** 复制有结果时给出按钮文案和读屏文案。分享成功或用户取消不提示。 */
export function shareNotice(
  outcome: ShareResult,
  canShare: boolean,
): ShareNotice | null {
  if (outcome === 'copied') {
    return { visible: headerText.copied, status: headerText.copiedStatus };
  }
  if (outcome === 'unavailable' && !canShare) {
    return { visible: headerText.copyFailed, status: headerText.copyFailed };
  }
  return null;
}

/** 只有仍是最新一次请求时才更新提示。 */
export function acceptShareNotice(request: number, latest: number): boolean {
  return request === latest;
}

/** 同一句再播一次时改一个不可见字符，读屏才会再次朗读。 */
export function repeatedStatus(status: string, attempt: number): string {
  return attempt % 2 === 0 ? status : `${status}\u200B`;
}
