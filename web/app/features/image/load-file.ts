import { isAcceptedImage } from './core/accept.ts';
import { MAX_FILE_BYTES, MAX_SOURCE_EDGE } from './core/constants.ts';
import type { ImageErrorCode } from './core/errors.ts';

export type LoadOutcome =
  | { readonly ok: true; readonly width: number; readonly height: number }
  | { readonly ok: false; readonly code: ImageErrorCode };

export async function inspectImageFile(file: File): Promise<LoadOutcome> {
  if (!isAcceptedImage(file)) return { ok: false, code: 'unsupported' };
  if (file.size <= 0) return { ok: false, code: 'damaged' };
  if (file.size > MAX_FILE_BYTES) return { ok: false, code: 'file-too-large' };
  return readDimensions(file);
}

async function readDimensions(file: File): Promise<LoadOutcome> {
  try {
    const bitmap = await createImageBitmap(file);
    const width = bitmap.width;
    const height = bitmap.height;
    bitmap.close();
    if (width > MAX_SOURCE_EDGE || height > MAX_SOURCE_EDGE) {
      return { ok: false, code: 'too-large' };
    }
    if (width < 1 || height < 1) return { ok: false, code: 'damaged' };
    return { ok: true, width, height };
  } catch {
    return { ok: false, code: 'damaged' };
  }
}
