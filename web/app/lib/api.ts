import type { AppType } from '@huan-tools/api/rpc';
import {
  API_OUTDATED,
  API_VERSION,
  API_VERSION_HEADER,
} from '@huan-tools/shared/api-version';
import { hc } from 'hono/client';

const apiOrigin =
  typeof window === 'undefined' ? 'http://localhost' : window.location.origin;

export const API_OUTDATED_EVENT = 'huan-tools:api-outdated';

export function apiVersionHeaders(init?: HeadersInit): Headers {
  const headers = new Headers(init);
  headers.set(API_VERSION_HEADER, String(API_VERSION));
  return headers;
}

export function isApiOutdated(status: number, data: unknown): boolean {
  if (status !== 409 || !data || typeof data !== 'object') return false;
  const error = (data as { error?: { code?: unknown } }).error;
  return error?.code === API_OUTDATED;
}

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  return input.url;
}

function requestHeaders(input: RequestInfo | URL, init?: RequestInit): Headers {
  const existing =
    init?.headers ??
    (typeof input !== 'string' && !(input instanceof URL)
      ? input.headers
      : undefined);
  return apiVersionHeaders(existing);
}

export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const url = requestUrl(input);
  const response = await fetch(
    url.startsWith(apiOrigin) ? url.slice(apiOrigin.length) || '/' : url,
    { ...init, headers: requestHeaders(input, init) },
  );
  await notifyIfOutdated(response);
  return response;
}

async function notifyIfOutdated(response: Response) {
  if (response.status !== 409 || typeof window === 'undefined') return;
  const data = await response
    .clone()
    .json()
    .catch(() => null);
  if (!isApiOutdated(response.status, data)) return;
  window.dispatchEvent(new Event(API_OUTDATED_EVENT));
}

export const apiClient = hc<AppType>(apiOrigin, {
  fetch: (input: RequestInfo | URL, init?: RequestInit) =>
    apiFetch(input, init),
});

export interface ApiError {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error?: ApiError; network?: true };

export async function callJson<T>(
  call: () => Promise<Response>,
): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await call();
  } catch {
    return { ok: false, status: 0, network: true };
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return { ok: false, status: response.status };
  }
  if (!response.ok) {
    const error = (data as { error?: ApiError } | null)?.error;
    const valid =
      typeof error?.code === 'string' && typeof error.message === 'string';
    return {
      ok: false,
      status: response.status,
      error: valid ? error : undefined,
    };
  }
  return { ok: true, status: response.status, data: data as T };
}
