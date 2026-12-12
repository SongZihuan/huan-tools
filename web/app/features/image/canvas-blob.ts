import { ImageProcessError } from './core/errors.ts';

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new ImageProcessError('encode'));
        else resolve(blob);
      },
      type,
      quality,
    );
  });
}
