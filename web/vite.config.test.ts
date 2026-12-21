import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { apiProxyTarget, loadApiListenEnv } from './vite.config.ts';

test('设置 BACKEND_URL 时代理目标等于该地址', () => {
  expect(
    apiProxyTarget({
      backendUrl: 'http://127.0.0.1:9000',
      host: '127.0.0.1',
      port: '8788',
    }),
  ).toBe('http://127.0.0.1:9000');
});

test('未设置 BACKEND_URL 时代理端口等于 API PORT', () => {
  expect(
    apiProxyTarget({
      host: '127.0.0.1',
      port: '9001',
    }),
  ).toBe('http://127.0.0.1:9001');
});

test('未设置 BACKEND_URL 时代理主机等于 API HOST', () => {
  expect(
    apiProxyTarget({
      host: '0.0.0.0',
      port: '8788',
    }),
  ).toBe('http://0.0.0.0:8788');
});

test('未设置 BACKEND_URL、HOST 与 PORT 时代理目标为 http://127.0.0.1:8788', () => {
  expect(apiProxyTarget({})).toBe('http://127.0.0.1:8788');
});

test('api/.env 中 export PORT=9000 # comment 解析为 9000', () => {
  const dir = mkdtempSync(join(tmpdir(), 'api-env-'));
  writeFileSync(join(dir, '.env'), 'export PORT=9000 # comment\n');

  try {
    expect(loadApiListenEnv(dir, 'development').PORT).toBe('9000');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('process.env.PORT 不会覆盖 api/.env 的端口', () => {
  const dir = mkdtempSync(join(tmpdir(), 'api-env-'));
  const previousPort = process.env.PORT;
  writeFileSync(join(dir, '.env'), 'PORT=9010\n');
  process.env.PORT = '5173';

  try {
    expect(loadApiListenEnv(dir, 'development').PORT).toBe('9010');
  } finally {
    if (previousPort === undefined) delete process.env.PORT;
    else process.env.PORT = previousPort;
    rmSync(dir, { recursive: true, force: true });
  }
});
