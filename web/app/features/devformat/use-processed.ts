import { useEffect } from 'react';
import { track } from '#/features/analytics/index.ts';

const PROCESS_GAP_MS = 800;

/** 输入稳定一小段时间后记一次处理。签名只用设置和长度，不含文本。 */
export function useProcessedAction(
  action: 'json' | 'timestamp' | 'base64' | 'url',
  ready: boolean,
  signature: string,
): void {
  useEffect(() => {
    if (!ready || signature.length === 0) return undefined;
    const id = window.setTimeout(() => {
      track('tool_processed', { tool: 'devformat', action });
    }, PROCESS_GAP_MS);
    return () => window.clearTimeout(id);
  }, [action, ready, signature]);
}
