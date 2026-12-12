import { canvasToBlob } from './canvas-blob.ts';
import {
  FAVICON_ICO_SIZES,
  FAVICON_PNG_SIZES,
  MAX_QUALITY,
  MIN_QUALITY,
} from './core/constants.ts';
import { ImageProcessError } from './core/errors.ts';
import {
  faviconIcoName,
  faviconPngName,
  type OutputFormat,
  outputMime,
} from './core/filename.ts';
import { centerSquare, fitSize } from './core/fit-size.ts';
import { encodeIco } from './core/ico.ts';

export type EncodeSettings = {
  readonly format: OutputFormat;
  readonly quality: number;
  readonly maxWidth: number | null;
  readonly maxHeight: number | null;
  readonly keepAspect: boolean;
};

export type EncodedImage = {
  readonly blob: Blob;
  readonly width: number;
  readonly height: number;
};

export type FaviconAsset = {
  readonly name: string;
  readonly bytes: Uint8Array;
  readonly mime: string;
};

/** 当前浏览器的 Canvas 能否真正导出 WebP。Safari 会把请求回退成 PNG。 */
export function canvasSupportsWebp(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
}

/** 不支持 WebP 时改用 JPEG，避免默认导出直接失败。 */
export function encodeFormat(format: OutputFormat): OutputFormat {
  if (format === 'webp' && !canvasSupportsWebp()) return 'jpeg';
  return format;
}

export async function encodeImage(
  source: Blob,
  settings: EncodeSettings,
): Promise<EncodedImage> {
  const bitmap = await openBitmap(source);
  try {
    const size = fitSize({
      sourceWidth: bitmap.width,
      sourceHeight: bitmap.height,
      maxWidth: settings.maxWidth,
      maxHeight: settings.maxHeight,
      keepAspect: settings.keepAspect,
    });
    const canvas = drawScaled(bitmap, size.width, size.height, settings.format);
    const blob = await encodedBlob(canvas, settings);
    return { blob, width: size.width, height: size.height };
  } finally {
    bitmap.close();
  }
}

export async function buildFaviconAssets(
  source: Blob,
): Promise<FaviconAsset[]> {
  const pngs = await renderSquarePngs(source, faviconSizes());
  return [...pngAssets(pngs), icoAsset(pngs)];
}

function faviconSizes(): number[] {
  return [...new Set<number>([...FAVICON_PNG_SIZES, ...FAVICON_ICO_SIZES])];
}

function pngAssets(pngs: ReadonlyMap<number, Uint8Array>): FaviconAsset[] {
  return FAVICON_PNG_SIZES.map((size) => ({
    name: faviconPngName(size),
    bytes: pngBytes(pngs, size),
    mime: 'image/png',
  }));
}

function icoAsset(pngs: ReadonlyMap<number, Uint8Array>): FaviconAsset {
  const images = FAVICON_ICO_SIZES.map((size) => ({
    size,
    png: pngBytes(pngs, size),
  }));
  return {
    name: faviconIcoName(),
    bytes: encodeIco(images),
    mime: 'image/x-icon',
  };
}

function pngBytes(
  pngs: ReadonlyMap<number, Uint8Array>,
  size: number,
): Uint8Array {
  const bytes = pngs.get(size);
  if (!bytes) throw new ImageProcessError('encode');
  return bytes;
}

async function renderSquarePngs(
  source: Blob,
  sizes: readonly number[],
): Promise<Map<number, Uint8Array>> {
  const bitmap = await openBitmap(source);
  try {
    const pngs = new Map<number, Uint8Array>();
    for (const size of sizes) pngs.set(size, await squarePng(bitmap, size));
    return pngs;
  } finally {
    bitmap.close();
  }
}

async function squarePng(
  bitmap: ImageBitmap,
  size: number,
): Promise<Uint8Array> {
  const crop = centerSquare(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new ImageProcessError('encode');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    bitmap,
    crop.x,
    crop.y,
    crop.size,
    crop.size,
    0,
    0,
    size,
    size,
  );
  const blob = await canvasToBlob(canvas, 'image/png');
  return new Uint8Array(await blob.arrayBuffer());
}

async function openBitmap(source: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(source);
  } catch {
    throw new ImageProcessError('damaged');
  }
}

function drawScaled(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  format: OutputFormat,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new ImageProcessError('encode');
  if (format === 'jpeg') fillWhite(context, width, height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  return canvas;
}

function fillWhite(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
}

async function encodedBlob(
  canvas: HTMLCanvasElement,
  settings: EncodeSettings,
): Promise<Blob> {
  const type = outputMime(settings.format);
  const quality =
    settings.format === 'png'
      ? undefined
      : clampQuality(settings.quality) / 100;
  const blob = await canvasToBlob(canvas, type, quality);
  if (settings.format !== 'png' && blob.type !== '' && blob.type !== type) {
    throw new ImageProcessError('encode');
  }
  return blob;
}

function clampQuality(quality: number): number {
  if (!Number.isFinite(quality)) return MIN_QUALITY;
  return Math.min(MAX_QUALITY, Math.max(MIN_QUALITY, Math.round(quality)));
}
