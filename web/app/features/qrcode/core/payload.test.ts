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

test('裸域名 song-zh.com 补上 https://', () => {
  expect(urlPayload('song-zh.com')).toBe('https://song-zh.com');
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

test('单标签主机名加端口补上 https://', () => {
  expect(urlPayload('nas:5000')).toBe('https://nas:5000');
});

test('带连字符的单标签主机名加端口补上 https://', () => {
  expect(urlPayload('my-server:8080')).toBe('https://my-server:8080');
});

test('带路径的单标签主机端口补上 https://', () => {
  expect(urlPayload('nas:5000/share')).toBe('https://nas:5000/share');
});

test('方括号 IPv6 加端口补上 https://', () => {
  expect(urlPayload('[::1]:8080')).toBe('https://[::1]:8080');
});

test('端口 1 的裸主机补上 https://', () => {
  expect(urlPayload('nas:1')).toBe('https://nas:1');
});

test('端口 65535 的裸主机补上 https://', () => {
  expect(urlPayload('nas:65535')).toBe('https://nas:65535');
});

test('端口 0 的 localhost 补上 https://', () => {
  expect(urlPayload('localhost:0')).toBe('https://localhost:0');
});

test('超出范围端口的带点主机补上 https://', () => {
  expect(urlPayload('example.com:65536')).toBe('https://example.com:65536');
});

test('末尾带点的 FQDN 端口补上 https://', () => {
  expect(urlPayload('example.com.:8080')).toBe('https://example.com.:8080');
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

test('SMSTO:10086:hi 保持原样', () => {
  expect(urlPayload('SMSTO:10086:hi')).toBe('SMSTO:10086:hi');
});

test('fax 数字号码保持原样', () => {
  expect(urlPayload('fax:10086')).toBe('fax:10086');
});

test('callto 数字号码保持原样', () => {
  expect(urlPayload('callto:10086')).toBe('callto:10086');
});

test('mms 数字号码保持原样', () => {
  expect(urlPayload('mms:10086')).toBe('mms:10086');
});

test('mmsto 数字号码保持原样', () => {
  expect(urlPayload('mmsto:10086')).toBe('mmsto:10086');
});

test('geo 链接保持原样', () => {
  expect(urlPayload('geo:37.786971,-122.399677')).toBe(
    'geo:37.786971,-122.399677',
  );
});

test('sip 链接保持原样', () => {
  expect(urlPayload('sip:alice@example.com')).toBe('sip:alice@example.com');
});

test('facetime 链接保持原样', () => {
  expect(urlPayload('facetime:alice@example.com')).toBe(
    'facetime:alice@example.com',
  );
});

test('facetime 数字号码保持原样', () => {
  expect(urlPayload('facetime:14085551234')).toBe('facetime:14085551234');
});

test('facetime-audio 数字号码保持原样', () => {
  expect(urlPayload('facetime-audio:14085551234')).toBe(
    'facetime-audio:14085551234',
  );
});

test('长数字单标签 scheme 保持原样', () => {
  expect(urlPayload('custom:14085551234')).toBe('custom:14085551234');
});

test('skype 数字号码保持原样', () => {
  expect(urlPayload('skype:14085551234')).toBe('skype:14085551234');
});

test('sip 数字号码保持原样', () => {
  expect(urlPayload('sip:10086')).toBe('sip:10086');
});

test('sips 数字号码保持原样', () => {
  expect(urlPayload('sips:10086')).toBe('sips:10086');
});

test('spotify 链接保持原样', () => {
  expect(urlPayload('spotify:track:abc')).toBe('spotify:track:abc');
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
