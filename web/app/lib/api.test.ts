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

function fetchCall(fetchMock: ReturnType<typeof stubFetch>) {
  return fetchMock.mock.calls[0];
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

  expect(fetchCall(fetchMock)?.[1]?.method).toBe('POST');
});

test('传入 Request 且未提供 init 时发出的 body 与原请求相同', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', {
      method: 'POST',
      body: 'ping',
    }),
  );

  expect(await new Response(fetchCall(fetchMock)?.[1]?.body).text()).toBe(
    'ping',
  );
});

test('传入 Request 时保留原请求的自定义头', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', {
      headers: { 'x-custom': 'from-request' },
    }),
  );

  expect(new Headers(fetchCall(fetchMock)?.[1]?.headers).get('x-custom')).toBe(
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

  expect(
    new Headers(fetchCall(fetchMock)?.[1]?.headers).get(API_VERSION_HEADER),
  ).toBe(String(API_VERSION));
});

test('传入 Request 时保留 credentials', async () => {
  const fetchMock = stubFetch();

  await apiFetch(
    new Request('http://localhost/api/health', { credentials: 'include' }),
  );

  expect(fetchCall(fetchMock)?.[1]?.credentials).toBe('include');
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

  expect(fetchCall(fetchMock)?.[1]?.method).toBe('PUT');
});

test('字符串 URL 配合 init 时发出的 method 与 init.method 相同', async () => {
  const fetchMock = stubFetch();

  await apiFetch('http://localhost/api/health', {
    method: 'POST',
    body: 'ping',
  });

  expect(fetchCall(fetchMock)?.[1]?.method).toBe('POST');
});
