/**
 * 依赖输入：进入 Worker 的请求。
 * 目标输出：GET /api/health 的探活 JSON，以及 /hz/* 的 PostHog 转发。
 * 任务边界：无状态。不读业务正文做记录，不访问数据库，不放行其他外部域名。
 */
import { Hono } from 'hono';
import { type PosthogFetch, registerPosthogProxy } from './posthog/index.ts';
import { apiVersion } from './version/index.ts';

const NO_STORE = { 'cache-control': 'no-store' } as const;

export function createApp(fetchUpstream?: PosthogFetch) {
  const app = new Hono();
  app.use('/api/*', apiVersion);
  registerPosthogProxy(app, fetchUpstream);

  const routes = app.get('/api/health', (c) =>
    c.json({ status: 'ok' as const }, 200, NO_STORE),
  );
  return routes;
}

export type AppType = ReturnType<typeof createApp>;
