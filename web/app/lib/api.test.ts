import {
  API_OUTDATED,
  API_VERSION,
  API_VERSION_HEADER,
} from '@huan-tools/shared/api-version';
import { expect, test } from 'vitest';
import { apiVersionHeaders, isApiOutdated } from './api.ts';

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
