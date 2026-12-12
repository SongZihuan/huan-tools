/**
 * 依赖输入：Cloudflare Workers 的 fetch 事件。
 * 目标输出：把请求交给 app.ts。
 * 任务边界：不读取环境密钥，不保存状态。静态资源由 Workers Assets 返回。
 */
import { createApp } from './app.ts';

const app = createApp();

export default {
  fetch(request: Request): Promise<Response> {
    return Promise.resolve(app.fetch(request));
  },
};
