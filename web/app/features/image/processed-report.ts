/**
 * 依赖输入：图片 id 和本次编码设置。
 * 目标输出：是否还没有为这组参数上报过处理完成。
 * 任务边界：只比较 id 和设置签名。不读取文件名或图片内容。
 */
import type { EncodeSettings } from './canvas.ts';

export function encodeProcessedKey(
  id: string,
  settings: EncodeSettings,
): string {
  return [
    id,
    settings.format,
    String(settings.quality),
    settings.maxWidth ?? '',
    settings.maxHeight ?? '',
    settings.keepAspect ? '1' : '0',
  ].join(':');
}

/** 同一张图、同一套参数只记第一次。返回 true 表示这次应该上报。 */
export function claimProcessed(seen: Set<string>, key: string): boolean {
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
}
