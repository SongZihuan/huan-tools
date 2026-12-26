/**
 * 依赖输入：PostHog 项目 token 和站点源。
 * 目标输出：初始化好的 posthog-js 精简版，只暴露 capture。
 * 任务边界：只由 analytics/index.ts 动态加载，不进首屏包。
 * 使用不从外部加载扩展的精简构建，请求走本站 /hz。
 */
import posthog from 'posthog-js/dist/module.slim.no-external.js';
import { buildPosthogConfig, type CaptureClient } from './events.ts';

let cachedClient: CaptureClient | null = null;

export function loadPosthogClient(
  token: string,
  origin: string,
): CaptureClient {
  if (!cachedClient) {
    posthog.init(token, buildPosthogConfig(origin));
    cachedClient = {
      capture: (event, properties, timestamp) => {
        posthog.capture(event, properties, { timestamp });
      },
    };
  }
  return cachedClient;
}
