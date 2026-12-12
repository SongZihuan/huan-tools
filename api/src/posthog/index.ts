/**
 * 依赖输入：浏览器发往 /hz/* 的请求，以及可选的上游 fetch。
 * 目标输出：同域转发到 PostHog US。事件转到 us.i.posthog.com，
 *   /static/* 与 /array/* 转到 us-assets.i.posthog.com。
 * 任务边界：只放行白名单路径和 GET、HEAD、POST、OPTIONS。去掉 Cookie，
 *   不记录请求正文，不转发其他域名。请求体超过 1MB 拒绝。
 */
import type { Hono } from 'hono';
import {
  POSTHOG_PROXY_PREFIX,
  type PosthogFetch,
  proxyPosthog,
} from './proxy.ts';

export {
  MAX_PROXY_BODY_BYTES,
  POSTHOG_ASSET_HOST,
  POSTHOG_EVENT_HOST,
  POSTHOG_PROXY_PREFIX,
  type PosthogFetch,
  proxyPosthog,
  resolvePosthogTarget,
} from './proxy.ts';

export function registerPosthogProxy(
  app: Hono,
  fetchUpstream?: PosthogFetch,
): void {
  app.all(`${POSTHOG_PROXY_PREFIX}/*`, (c) =>
    proxyPosthog(c.req.raw, fetchUpstream),
  );
}
