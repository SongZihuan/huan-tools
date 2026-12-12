export type IcoImage = {
  readonly size: number;
  readonly png: Uint8Array;
};

const headerBytes = 6;
const entryBytes = 16;

export function encodeIco(images: readonly IcoImage[]): Uint8Array {
  const directoryBytes = headerBytes + images.length * entryBytes;
  let payloadBytes = 0;
  for (const image of images) payloadBytes += image.png.byteLength;
  const out = new Uint8Array(directoryBytes + payloadBytes);
  const view = new DataView(out.buffer);
  view.setUint16(2, 1, true);
  view.setUint16(4, images.length, true);
  let offset = directoryBytes;
  images.forEach((image, index) => {
    writeEntry(out, view, index, image, offset);
    offset += image.png.byteLength;
  });
  return out;
}

function writeEntry(
  out: Uint8Array,
  view: DataView,
  index: number,
  image: IcoImage,
  offset: number,
): void {
  const at = headerBytes + index * entryBytes;
  const dimension = image.size >= 256 ? 0 : image.size;
  out[at] = dimension;
  out[at + 1] = dimension;
  view.setUint16(at + 4, 1, true);
  view.setUint16(at + 6, 32, true);
  view.setUint32(at + 8, image.png.byteLength, true);
  view.setUint32(at + 12, offset, true);
  out.set(image.png, offset);
}
