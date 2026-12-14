import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createApp } from './app.ts';

const host = process.env.HOST || '127.0.0.1';
const parsedPort = Number(process.env.PORT);
const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 8788;

const app = createApp();

async function handle(req: IncomingMessage, res: ServerResponse) {
  const headers = new Headers();
  for (let i = 0; i < req.rawHeaders.length; i += 2) {
    headers.append(req.rawHeaders[i] ?? '', req.rawHeaders[i + 1] ?? '');
  }
  const init: RequestInit & { duplex?: 'half' } = {
    method: req.method,
    headers,
  };
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = Readable.toWeb(req) as ReadableStream;
    init.duplex = 'half';
  }
  const request = new Request(
    `http://${headers.get('host') ?? 'localhost'}${req.url ?? '/'}`,
    init,
  );
  const response = await app.fetch(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (response.body) await pipeline(Readable.fromWeb(response.body), res);
  else res.end();
}

const server = createServer((req, res) => {
  handle(req, res).catch(() => {
    if (res.headersSent) {
      res.destroy();
      return;
    }
    res.writeHead(500, {
      'content-type': 'application/json',
      'cache-control': 'no-store',
    });
    res.end(
      JSON.stringify({
        error: { code: 'internal_error', message: '服务器内部错误' },
      }),
    );
  });
});

server.listen(port, host, () => {
  console.log(`小桓工具箱 API 已启动：http://${host}:${port}/api`);
});
