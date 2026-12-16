/**
 * 依赖输入：正式域名上的外链目标、PostHog token 和站点源。
 * 目标输出：在 SDK 尚未就绪时，用 sendBeacon 把 outbound_clicked 送到 /hz/capture/。
 * 任务边界：载荷只含目标名和可选位置。不含链接、查询或页面地址。失败时改用 keepalive fetch。
 */
import type { OutboundPlacement, OutboundTarget } from './events.ts';

export const OUTBOUND_CAPTURE_PATH = '/hz/capture/';

export type BeaconTransport = {
  sendBeacon?: (url: string, data: Blob) => boolean;
  fetch?: (url: string, init: RequestInit) => Promise<unknown>;
};

export function outboundCaptureBody(
  token: string,
  target: OutboundTarget,
  at: Date,
  distinctId: string,
  placement?: OutboundPlacement,
): string {
  return JSON.stringify({
    api_key: token,
    event: 'outbound_clicked',
    distinct_id: distinctId,
    timestamp: at.toISOString(),
    properties: { target, ...(placement ? { placement } : {}) },
  });
}

/** SDK 未加载时立刻送出。sendBeacon 失败再用 keepalive fetch。 */
export function deliverOutboundClick(
  token: string,
  target: OutboundTarget,
  origin: string,
  transport: BeaconTransport,
  at: Date = new Date(),
  distinctId: string = crypto.randomUUID(),
  placement?: OutboundPlacement,
): void {
  const url = `${origin}${OUTBOUND_CAPTURE_PATH}`;
  const body = outboundCaptureBody(token, target, at, distinctId, placement);
  const blob = new Blob([body], { type: 'application/json' });
  try {
    if (transport.sendBeacon?.(url, blob)) return;
  } catch {
    // 落到 keepalive fetch。
  }
  if (!transport.fetch) return;
  void transport
    .fetch(url, {
      method: 'POST',
      body,
      headers: { 'content-type': 'application/json' },
      keepalive: true,
    })
    .catch(() => {
      // 统计出错不能影响跳转。
    });
}
