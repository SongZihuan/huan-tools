import { expect, test } from 'vitest';
import { crc32 } from './crc32.ts';
import { zipStore } from './zip.ts';

const payload = Uint8Array.of(9, 8, 7);

test('CRC32 对 123456789 的结果为 0xCBF43926', () => {
  expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
});

test('ZIP 本地文件头签名为 PK\\x03\\x04', () => {
  const zip = zipStore([{ name: 'a.txt', data: payload }]);
  expect([zip[0], zip[1], zip[2], zip[3]]).toEqual([0x50, 0x4b, 0x03, 0x04]);
});

test('ZIP 本地文件头中的 CRC 与载荷一致', () => {
  const zip = zipStore([{ name: 'a.txt', data: payload }]);
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  expect(view.getUint32(14, true)).toBe(crc32(payload));
});

test('ZIP 在文件名之后写入原始字节', () => {
  const zip = zipStore([{ name: 'a.txt', data: payload }]);
  expect([zip[35], zip[36], zip[37]]).toEqual([9, 8, 7]);
});

test('ZIP 以中央目录结束记录签名收尾', () => {
  const zip = zipStore([{ name: 'a.txt', data: payload }]);
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  expect(view.getUint32(zip.length - 22, true)).toBe(0x06054b50);
});
