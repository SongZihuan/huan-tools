import { expect, test } from 'vitest';
import {
  partsFromLocalValue,
  timestampToZoned,
  unixParts,
  zonedToTimestamp,
} from './timestamp.ts';

const shanghai = {
  year: 2023,
  month: 11,
  day: 15,
  hour: 6,
  minute: 13,
  second: 20,
  millisecond: 0,
};

test('1700000000123 拆成的秒是 1700000000', () => {
  expect(unixParts(1700000000123).seconds).toBe('1700000000');
});

test('-86400000 拆成的秒是 -86400', () => {
  expect(unixParts(-86400000).seconds).toBe('-86400');
});

test('10 位 1700000000 在自动模式下是 2023-11-14T22:13:20.000Z', () => {
  const result = timestampToZoned('1700000000', 'auto', 'UTC');
  expect(result.ok ? result.iso : null).toBe('2023-11-14T22:13:20.000Z');
});

test('13 位 1700000000000 在自动模式下是同一 UTC 时刻', () => {
  const result = timestampToZoned('1700000000000', 'auto', 'UTC');
  expect(result.ok ? result.iso : null).toBe('2023-11-14T22:13:20.000Z');
});

test('1700000000 在上海的易读格式是 2023-11-15 06:13:20', () => {
  const result = timestampToZoned('1700000000', 'seconds', 'Asia/Shanghai');
  expect(result.ok ? result.readable : null).toBe('2023-11-15 06:13:20');
});

test('1700000000 在上海的 ISO 偏移是 +08:00', () => {
  const result = timestampToZoned('1700000000', 'seconds', 'Asia/Shanghai');
  expect(result.ok ? result.iso : null).toBe('2023-11-15T06:13:20.000+08:00');
});

test('1700000000 在曼谷的易读格式是 2023-11-15 05:13:20', () => {
  const result = timestampToZoned('1700000000', 'seconds', 'Asia/Bangkok');
  expect(result.ok ? result.readable : null).toBe('2023-11-15 05:13:20');
});

test('负的秒时间戳 -86400 在 UTC 是 1969-12-31T00:00:00.000Z', () => {
  const result = timestampToZoned('-86400', 'auto', 'UTC');
  expect(result.ok ? result.iso : null).toBe('1969-12-31T00:00:00.000Z');
});

test('-86400 在上海的易读格式是 1969-12-31 08:00:00', () => {
  const result = timestampToZoned('-86400', 'seconds', 'Asia/Shanghai');
  expect(result.ok ? result.readable : null).toBe('1969-12-31 08:00:00');
});

test('手动指定毫秒时 -86400000 是 1969-12-31T00:00:00.000Z', () => {
  const result = timestampToZoned('-86400000', 'milliseconds', 'UTC');
  expect(result.ok ? result.iso : null).toBe('1969-12-31T00:00:00.000Z');
});

test('10 位数字在手动毫秒模式下是 1970-01-20T16:13:20.000Z', () => {
  const result = timestampToZoned('1700000000', 'milliseconds', 'UTC');
  expect(result.ok ? result.iso : null).toBe('1970-01-20T16:13:20.000Z');
});

test('带毫秒的 1700000000123 易读格式保留 .123', () => {
  const result = timestampToZoned('1700000000123', 'milliseconds', 'UTC');
  expect(result.ok ? result.readable : null).toBe('2023-11-14 22:13:20.123');
});

test('0 在 UTC 是 1970-01-01T00:00:00.000Z', () => {
  const result = timestampToZoned('0', 'seconds', 'UTC');
  expect(result.ok ? result.iso : null).toBe('1970-01-01T00:00:00.000Z');
});

test('纽约冬令时 1705338000 的 ISO 偏移是 -05:00', () => {
  const result = timestampToZoned('1705338000', 'seconds', 'America/New_York');
  expect(result.ok ? result.iso : null).toBe('2024-01-15T12:00:00.000-05:00');
});

test('纽约夏令时 1721059200 的 ISO 偏移是 -04:00', () => {
  const result = timestampToZoned('1721059200', 'seconds', 'America/New_York');
  expect(result.ok ? result.iso : null).toBe('2024-07-15T12:00:00.000-04:00');
});

test('abc 的错误码是 invalid-timestamp', () => {
  const result = timestampToZoned('abc', 'auto', 'UTC');
  expect(result.ok ? null : result.code).toBe('invalid-timestamp');
});

test('空白时间戳的错误码是 empty', () => {
  const result = timestampToZoned('  ', 'auto', 'UTC');
  expect(result.ok ? null : result.code).toBe('empty');
});

test('20 位毫秒时间戳的错误码是 out-of-range', () => {
  const result = timestampToZoned('9'.repeat(20), 'milliseconds', 'UTC');
  expect(result.ok ? null : result.code).toBe('out-of-range');
});

test('上海时间 2023-11-15 06:13:20 转成秒 1700000000', () => {
  const result = zonedToTimestamp(shanghai, 'Asia/Shanghai');
  expect(result.ok ? result.seconds : null).toBe('1700000000');
});

test('纽约夏令时 2024-07-15 12:00:00 转成秒 1721059200', () => {
  const result = zonedToTimestamp(
    {
      year: 2024,
      month: 7,
      day: 15,
      hour: 12,
      minute: 0,
      second: 0,
      millisecond: 0,
    },
    'America/New_York',
  );
  expect(result.ok ? result.seconds : null).toBe('1721059200');
});

test('2 月 31 日的错误码是 invalid-date', () => {
  const result = zonedToTimestamp(
    {
      year: 2023,
      month: 2,
      day: 31,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    },
    'UTC',
  );
  expect(result.ok ? null : result.code).toBe('invalid-date');
});

test('2023-11-15T06:13:20 解析出 6 点', () => {
  expect(partsFromLocalValue('2023-11-15T06:13:20')?.hour).toBe(6);
});

test('缺少秒的 datetime-local 补成 0 秒', () => {
  expect(partsFromLocalValue('2023-11-15T06:13')?.second).toBe(0);
});

test('空字符串不能解析为日期时间', () => {
  expect(partsFromLocalValue('')).toBeNull();
});

test('纽约 2024-03-10 02:30 的错误码是 missing-local', () => {
  const result = zonedToTimestamp(
    {
      year: 2024,
      month: 3,
      day: 10,
      hour: 2,
      minute: 30,
      second: 0,
      millisecond: 0,
    },
    'America/New_York',
  );
  expect(result.ok ? null : result.code).toBe('missing-local');
});

test('公元 0 年 1 月 1 日的 ISO 年份是 0000', () => {
  const result = zonedToTimestamp(
    {
      year: 0,
      month: 1,
      day: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    },
    'UTC',
  );
  expect(result.ok ? result.iso : null).toBe('0000-01-01T00:00:00.000Z');
});

test('公元 99 年 1 月 1 日的 ISO 年份是 0099', () => {
  const result = zonedToTimestamp(
    {
      year: 99,
      month: 1,
      day: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    },
    'UTC',
  );
  expect(result.ok ? result.iso : null).toBe('0099-01-01T00:00:00.000Z');
});

test('公元前 1 年的 ISO 年份写成 -000001', () => {
  const result = zonedToTimestamp(
    {
      year: -1,
      month: 1,
      day: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    },
    'UTC',
  );
  expect(result.ok ? result.iso : null).toBe('-000001-01-01T00:00:00.000Z');
});

test('10000-01-01T00:00 解析出的年份是 10000', () => {
  expect(partsFromLocalValue('10000-01-01T00:00')?.year).toBe(10000);
});

test('1880 年纽约本地平均时的 ISO 偏移保留秒', () => {
  const result = timestampToZoned(
    String(Date.UTC(1880, 0, 1, 17, 0, 0)),
    'milliseconds',
    'America/New_York',
  );
  expect(result.ok ? result.iso : null).toBe(
    '1880-01-01T12:03:58.000-04:56:02',
  );
});
