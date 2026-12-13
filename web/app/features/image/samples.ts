import { canvasToBlob } from './canvas-blob.ts';
import { ImageProcessError } from './core/errors.ts';

export type SampleKind = 'geometry' | 'card';

const sampleWidth = 960;
const sampleHeight = 640;

export function drawSample(
  context: CanvasRenderingContext2D,
  kind: SampleKind,
  width: number,
  height: number,
): void {
  if (kind === 'geometry') drawGeometry(context, width, height);
  else drawCard(context, width, height);
}

export async function sampleBlob(kind: SampleKind): Promise<Blob> {
  if (kind === 'card' && typeof document.fonts?.load === 'function') {
    await Promise.allSettled([
      document.fonts.load(
        '600 16px "Noto Sans Variable"',
        '2.4 MB → 380 KB WebP',
      ),
      document.fonts.load('600 16px "Noto Sans SC Variable"', '图片压缩下载'),
      document.fonts.load(
        '400 16px "Noto Sans SC Variable"',
        '浏览器本地完成，不上传',
      ),
    ]);
  }
  const canvas = document.createElement('canvas');
  canvas.width = sampleWidth;
  canvas.height = sampleHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new ImageProcessError('encode');
  drawSample(context, kind, sampleWidth, sampleHeight);
  return canvasToBlob(canvas, 'image/png');
}

function drawGeometry(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#dbeafe');
  gradient.addColorStop(1, '#1d4ed8');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  context.fillStyle = 'rgba(255,255,255,0.88)';
  context.beginPath();
  context.arc(
    width * 0.3,
    height * 0.42,
    Math.min(width, height) * 0.2,
    0,
    Math.PI * 2,
  );
  context.fill();
  context.strokeStyle = 'rgba(255,255,255,0.92)';
  context.lineWidth = Math.max(4, width * 0.012);
  context.strokeRect(width * 0.48, height * 0.24, width * 0.32, height * 0.42);
  context.beginPath();
  context.moveTo(width * 0.08, height * 0.84);
  context.lineTo(width * 0.92, height * 0.16);
  context.stroke();
}

function drawCard(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  context.fillStyle = '#e4e4e7';
  context.fillRect(0, 0, width, height);
  const pad = width * 0.08;
  fillRoundRect(
    context,
    pad,
    pad,
    width - pad * 2,
    height - pad * 2,
    width * 0.04,
    '#ffffff',
  );
  context.fillStyle = '#18181b';
  context.font = `600 ${Math.round(width * 0.046)}px "Noto Sans Variable", "Noto Sans SC Variable", sans-serif`;
  context.fillText('图片压缩', pad * 1.7, pad * 2.3);
  context.fillStyle = '#71717a';
  context.font = `400 ${Math.round(width * 0.028)}px "Noto Sans Variable", "Noto Sans SC Variable", sans-serif`;
  context.fillText('浏览器本地完成，不上传', pad * 1.7, pad * 3.1);
  fillRoundRect(
    context,
    pad * 1.7,
    height * 0.42,
    width * 0.55,
    height * 0.2,
    16,
    '#1d4ed8',
  );
  context.fillStyle = '#ffffff';
  context.font = `600 ${Math.round(width * 0.032)}px "Noto Sans Variable", "Noto Sans SC Variable", sans-serif`;
  context.fillText('2.4 MB → 380 KB', pad * 2.1, height * 0.54);
  fillRoundRect(
    context,
    pad * 1.7,
    height * 0.74,
    width * 0.28,
    height * 0.1,
    999,
    '#1d4ed8',
  );
  context.fillStyle = '#ffffff';
  context.fillText('下载 WebP', pad * 2.1, height * 0.805);
}

function fillRoundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: string,
): void {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fillStyle = color;
  context.fill();
}
