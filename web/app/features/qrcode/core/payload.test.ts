import { expect, test } from 'vitest';
import {
  buildPayload,
  escapeWifiValue,
  textPayload,
  urlPayload,
  wifiPayload,
} from './payload.ts';

test('不带协议的网址补上 https://', () => {
  expect(urlPayload('example.com')).toBe('https://example.com');
});

test('已有 https 协议的网址保持原样', () => {
  expect(urlPayload('https://tools.song-zh.com/')).toBe(
    'https://tools.song-zh.com/',
  );
});

test('空白网址编码结果为空字符串', () => {
  expect(urlPayload('  ')).toBe('');
});

test('文本载荷保留首尾以外的原文', () => {
  expect(textPayload('  hello qr  ')).toBe('  hello qr  ');
});

test('空白文本编码结果为空字符串', () => {
  expect(textPayload(' \n\t ')).toBe('');
});

test('Wi-Fi 字段中的反斜杠被转义', () => {
  expect(escapeWifiValue('a\\b')).toBe('a\\\\b');
});

test('Wi-Fi 字段中的分号被转义', () => {
  expect(escapeWifiValue('a;b')).toBe('a\\;b');
});

test('Wi-Fi 字段中的逗号被转义', () => {
  expect(escapeWifiValue('a,b')).toBe('a\\,b');
});

test('Wi-Fi 字段中的冒号被转义', () => {
  expect(escapeWifiValue('a:b')).toBe('a\\:b');
});

test('Wi-Fi 字段中的双引号被转义', () => {
  expect(escapeWifiValue('a"b')).toBe('a\\"b');
});

test('WPA 网络编码为 WIFI:T;S;P;H 格式', () => {
  expect(
    wifiPayload({
      ssid: 'Cafe',
      password: 'secret',
      auth: 'WPA',
      hidden: false,
    }),
  ).toBe('WIFI:T:WPA;S:Cafe;P:secret;H:false;;');
});

test('隐藏的无密码网络把 H 写成 true 且密码为空', () => {
  expect(
    wifiPayload({
      ssid: 'Guest',
      password: 'ignored',
      auth: 'nopass',
      hidden: true,
    }),
  ).toBe('WIFI:T:nopass;S:Guest;P:;H:true;;');
});

test('SSID 含分号时写入转义后的 Wi-Fi 载荷', () => {
  expect(
    buildPayload({
      kind: 'wifi',
      ssid: 'My;Net',
      password: 'p:w',
      auth: 'WPA',
      hidden: false,
    }),
  ).toBe('WIFI:T:WPA;S:My\\;Net;P:p\\:w;H:false;;');
});

test('Wi-Fi 网络名称为空时载荷为空字符串', () => {
  expect(
    buildPayload({
      kind: 'wifi',
      ssid: '  ',
      password: 'x',
      auth: 'WPA',
      hidden: false,
    }),
  ).toBe('');
});
