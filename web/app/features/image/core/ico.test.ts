import { expect, test } from 'vitest';
import { encodeIco } from './ico.ts';

const png16 = Uint8Array.of(1, 2, 3, 4);
const png256 = Uint8Array.of(5, 6);

function sampleIco(): Uint8Array {
  return encodeIco([
    { size: 16, png: png16 },
    { size: 256, png: png256 },
  ]);
}

test('ICO 头的类型为 1 且图像数量为 2', () => {
  const ico = sampleIco();
  expect([ico[2], ico[3], ico[4], ico[5]]).toEqual([1, 0, 2, 0]);
});

test('16 像素目录项写入宽高，256 像素目录项宽高字节为 0', () => {
  const ico = sampleIco();
  expect([ico[6], ico[7], ico[22], ico[23]]).toEqual([16, 16, 0, 0]);
});

test('第一张 PNG 从目录记录的偏移处原样写入', () => {
  const ico = sampleIco();
  const view = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);
  const offset = view.getUint32(18, true);
  expect([
    ico[offset],
    ico[offset + 1],
    ico[offset + 2],
    ico[offset + 3],
  ]).toEqual([1, 2, 3, 4]);
});

test('目录项记录 PNG 字节长度', () => {
  const ico = sampleIco();
  const view = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);
  expect(view.getUint32(14, true)).toBe(png16.byteLength);
});
