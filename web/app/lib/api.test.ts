/// <reference types="node" />
import { createServer } from 'node:http';
import {
  API_OUTDATED,
  API_VERSION,
  API_VERSION_HEADER,
} from '@huan-tools/shared/api-version';
import { afterEach, expect, test, vi } from 'vitest';
import { apiFetch, apiVersionHeaders, isApiOutdated } from './api.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetch() {
  const fetchMock = vi.fn(
    async (_input: RequestInfo | URL, _init?: RequestInit) =>
      new Response('{}', { status: 200 }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function outboundRequest(fetchMock: ReturnType<typeof stubFetch>): Request {
  const call = fetchMock.mock.calls[0];
  const input = call?.[0];
  if (input instanceof Request) return input;
  return new Request(String(input), call?.[1]);
}

test('apiVersionHeaders 自动写入当前 API 版本头', () => {
  const headers = apiVersionHeaders({ accept: 'application/json' });

  expect(headers.get(API_VERSION_HEADER)).toBe(String(API_VERSION));
  expect(headers.get('accept')).toBe('application/json');
});

test('isApiOutdated 在 409 且错误码为 api_outdated 时返回 true', () => {
  expect(isApiOutdated(409, { error: { code: API_OUTDATED } })).toBe(true);
});

test('isApiOutdated 在状态码不是 409 时返回 false', () => {
  expect(isApiOutdated(400, { error: { code: API_OUTDATED } })).toBe(false);
});

test('传入 Request 且未提供 init 时发出的 method 与原请求相同', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', {
      method: 'POST',
      body: 'ping',
    }),
  );

  expect(outboundRequest(fetchMock).method).toBe('POST');
});

test('传入带 JSON body 的 Request 时发出的正文与原请求相同', async () => {
  const fetchMock = stubFetch();
  const body = JSON.stringify({ ping: true });

  await apiFetch(
    new Request('http://localhost/api/health', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    }),
  );

  expect(await outboundRequest(fetchMock).text()).toBe(body);
});

test('传入 Request 且未提供 init 时发出的 body 与原请求相同', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', {
      method: 'POST',
      body: 'ping',
    }),
  );

  expect(await outboundRequest(fetchMock).text()).toBe('ping');
});

test('传入 Request 时保留原请求的自定义头', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', {
      headers: { 'x-custom': 'from-request' },
    }),
  );

  expect(outboundRequest(fetchMock).headers.get('x-custom')).toBe(
    'from-request',
  );
});

test('传入 Request 时仍写入当前 API 版本头', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', {
      headers: { 'x-custom': 'from-request' },
    }),
  );

  expect(outboundRequest(fetchMock).headers.get(API_VERSION_HEADER)).toBe(
    String(API_VERSION),
  );
});

test('传入 Request 时保留 credentials', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', { credentials: 'include' }),
  );

  expect(outboundRequest(fetchMock).credentials).toBe('include');
});

test('init.method 覆盖 Request 上的 method', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', {
      method: 'POST',
      body: 'ping',
    }),
    { method: 'PUT', body: 'pong' },
  );

  expect(outboundRequest(fetchMock).method).toBe('PUT');
});

test('字符串 URL 配合 init 时发出的 method 与 init.method 相同', async () => {
  const fetchMock = stubFetch();

  await apiFetch('http://localhost/api/health', {
    method: 'POST',
    body: 'ping',
  });

  expect(outboundRequest(fetchMock).method).toBe('POST');
});

test('init.signal 为 null 时发出的请求不再跟随原 Request 的中止信号', async () => {
  const fetchMock = stubFetch();
  const controller = new AbortController();
  controller.abort();

  await apiFetch(
    new Request('http://localhost/api/health', { signal: controller.signal }),
    { signal: null },
  );

  expect(outboundRequest(fetchMock).signal.aborted).toBe(false);
});

test('带 JSON body 的 Request 经 apiFetch 发出后服务端收到相同正文', async () => {
  const received: string[] = [];
  const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => {
      chunks.push(chunk as Buffer);
    });
    req.on('end', () => {
      received.push(Buffer.concat(chunks).toString());
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{}');
    });
  });
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('测试服务器没有分配端口');
  }

  try {
    await apiFetch(
      new Request(`http://127.0.0.1:${address.port}/echo`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ping: true }),
      }),
    );

    expect(received[0]).toBe(JSON.stringify({ ping: true }));
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
});
