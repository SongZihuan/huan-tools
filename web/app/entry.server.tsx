/**
 * 依赖输入：预渲染时的请求和路由上下文。
 * 目标输出：包含路由水合脚本的完整 HTML。
 * 任务边界：只在构建期运行。必须等 React 流写完
 * `streamController.close()`，否则浏览器里的 HydratedRouter
 * 会停在未关闭的流上，页面无法水合。
 */
import { renderToReadableStream } from 'react-dom/server';
import { type EntryContext, ServerRouter } from 'react-router';

const STREAM_TIMEOUT_MS = 5_000;

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  if (request.method.toUpperCase() === 'HEAD') {
    return new Response(null, {
      status: responseStatusCode,
      headers: responseHeaders,
    });
  }

  let status = responseStatusCode;
  let shellRendered = false;
  const body = await renderToReadableStream(
    <ServerRouter context={routerContext} url={request.url} />,
    {
      signal: AbortSignal.timeout(STREAM_TIMEOUT_MS + 1_000),
      onError(error: unknown) {
        status = 500;
        if (shellRendered) console.error(error);
      },
    },
  );
  shellRendered = true;
  await body.allReady;
  responseHeaders.set('Content-Type', 'text/html; charset=utf-8');
  return new Response(body, {
    status,
    headers: responseHeaders,
  });
}
