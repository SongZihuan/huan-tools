import {
  logoBox,
  logoFit,
  QR_MODULE_PX,
  type QrMatrix,
  qrPixelSize,
} from './core/encode.ts';
import { qrMime } from './core/filename.ts';
import { renderQrSvg } from './core/svg.ts';

export type QrLogo = {
  readonly href: string;
  readonly bitmap: ImageBitmap;
};

export async function readLogo(file: File): Promise<QrLogo> {
  const href = await readDataUrl(file);
  const bitmap = await createImageBitmap(file);
  return { href, bitmap };
}

export function renderQrSvgBlob(
  matrix: QrMatrix,
  foreground: string,
  background: string,
  logo?: QrLogo,
): Blob {
  const svg = renderQrSvg(matrix, foreground, background, logo);
  return new Blob([svg], { type: qrMime('svg') });
}

export async function renderQrPng(
  matrix: QrMatrix,
  foreground: string,
  background: string,
  logo?: QrLogo,
): Promise<Blob> {
  const dim = qrPixelSize(matrix);
  const canvas = document.createElement('canvas');
  canvas.width = dim;
  canvas.height = dim;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('encode');
  paintMatrix(ctx, matrix, foreground, background);
  if (logo) paintLogo(ctx, dim, background, logo.bitmap);
  return canvasBlob(canvas);
}

function paintMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: QrMatrix,
  foreground: string,
  background: string,
): void {
  const dim = qrPixelSize(matrix);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, dim, dim);
  ctx.fillStyle = foreground;
  for (let row = 0; row < matrix.size; row += 1) {
    const line = matrix.modules[row];
    if (!line) continue;
    for (let col = 0; col < matrix.size; col += 1) {
      if (!line[col]) continue;
      ctx.fillRect(
        col * QR_MODULE_PX,
        row * QR_MODULE_PX,
        QR_MODULE_PX,
        QR_MODULE_PX,
      );
    }
  }
}

function paintLogo(
  ctx: CanvasRenderingContext2D,
  dim: number,
  background: string,
  bitmap: ImageBitmap,
): void {
  const box = logoBox(dim);
  ctx.fillStyle = background;
  ctx.fillRect(
    box.x - box.pad,
    box.y - box.pad,
    box.size + box.pad * 2,
    box.size + box.pad * 2,
  );
  const fit = logoFit(box, bitmap.width, bitmap.height);
  ctx.drawImage(bitmap, fit.x, fit.y, fit.width, fit.height);
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('encode'));
      else resolve(blob);
    }, qrMime('png'));
  });
}

function readDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('damaged'));
    };
    reader.onerror = () => reject(new Error('damaged'));
    reader.readAsDataURL(file);
  });
}
