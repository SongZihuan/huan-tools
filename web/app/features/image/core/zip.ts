import { crc32 } from './crc32.ts';

export type ZipEntry = {
  readonly name: string;
  readonly data: Uint8Array;
};

const utf8Flag = 0x0800;

export function zipStore(entries: readonly ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = encoder.encode(entry.name);
    const checksum = crc32(entry.data);
    const local = localHeader(name, entry.data, checksum);
    locals.push(local);
    centrals.push(centralHeader(name, entry.data, checksum, offset));
    offset += local.length;
  }
  const central = concat(centrals);
  return concat([
    ...locals,
    central,
    endRecord(entries.length, central.length, offset),
  ]);
}

function localHeader(
  name: Uint8Array,
  data: Uint8Array,
  checksum: number,
): Uint8Array {
  const out = new Uint8Array(30 + name.length + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x04034b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, utf8Flag, true);
  view.setUint32(14, checksum, true);
  view.setUint32(18, data.length, true);
  view.setUint32(22, data.length, true);
  view.setUint16(26, name.length, true);
  out.set(name, 30);
  out.set(data, 30 + name.length);
  return out;
}

function centralHeader(
  name: Uint8Array,
  data: Uint8Array,
  checksum: number,
  localOffset: number,
): Uint8Array {
  const out = new Uint8Array(46 + name.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x02014b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, 20, true);
  view.setUint16(8, utf8Flag, true);
  view.setUint32(16, checksum, true);
  view.setUint32(20, data.length, true);
  view.setUint32(24, data.length, true);
  view.setUint16(28, name.length, true);
  view.setUint32(42, localOffset, true);
  out.set(name, 46);
  return out;
}

function endRecord(
  count: number,
  centralSize: number,
  centralOffset: number,
): Uint8Array {
  const out = new Uint8Array(22);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x06054b50, true);
  view.setUint16(8, count, true);
  view.setUint16(10, count, true);
  view.setUint32(12, centralSize, true);
  view.setUint32(16, centralOffset, true);
  return out;
}

function concat(parts: readonly Uint8Array[]): Uint8Array {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
