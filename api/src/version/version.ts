import {
  API_OUTDATED,
  API_VERSION,
  API_VERSION_HEADER,
} from '@huan-tools/shared/api-version';
import type { MiddlewareHandler } from 'hono';

export const apiVersion: MiddlewareHandler = async (c, next) => {
  const header = c.req.header(API_VERSION_HEADER);
  if (header === undefined || header === String(API_VERSION)) {
    await next();
    return;
  }
  return c.json(
    {
      error: {
        code: API_OUTDATED,
        message: '接口已更新，请刷新页面后再试',
      },
    },
    409,
    { 'cache-control': 'no-store' },
  );
};
