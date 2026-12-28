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

test('https://example.com 保持原样', () => {
  expect(urlPayload('https://example.com')).toBe('https://example.com');
});

test('带端口的裸主机名补上 https://', () => {
  expect(urlPayload('example.com:8080')).toBe('https://example.com:8080');
});

test('localhost 加端口补上 https://', () => {
  expect(urlPayload('localhost:3000')).toBe('https://localhost:3000');
});

test('大写 LOCALHOST 加端口补上 https://', () => {
  expect(urlPayload('LOCALHOST:3000')).toBe('https://LOCALHOST:3000');
});

test('带路径的 localhost 端口补上 https://', () => {
  expect(urlPayload('localhost:3000/path')).toBe('https://localhost:3000/path');
});

test('IPv4 加端口补上 https://', () => {
  expect(urlPayload('127.0.0.1:8080')).toBe('https://127.0.0.1:8080');
});

test('mailto 链接保持原样', () => {
  expect(urlPayload('mailto:help@example.com')).toBe('mailto:help@example.com');
});

test('tel 数字号码保持原样', () => {
  expect(urlPayload('tel:10086')).toBe('tel:10086');
});

test('sms 数字号码保持原样', () => {
  expect(urlPayload('sms:10086?body=hi')).toBe('sms:10086?body=hi');
});

test('magnet 链接保持原样', () => {
  expect(urlPayload('magnet:?xt=urn:btih:abc')).toBe('magnet:?xt=urn:btih:abc');
});

test('bitcoin 链接保持原样', () => {
  expect(urlPayload('bitcoin:1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa')).toBe(
    'bitcoin:1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
  );
});

test('SMSTO 链接保持原样', () => {
  expect(urlPayload('SMSTO:10086:hello')).toBe('SMSTO:10086:hello');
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
