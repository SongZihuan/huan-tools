export type ImageErrorCode =
  | 'unsupported'
  | 'damaged'
  | 'too-large'
  | 'file-too-large'
  | 'encode';

export class ImageProcessError extends Error {
  readonly code: ImageErrorCode;

  constructor(code: ImageErrorCode) {
    super(code);
    this.name = 'ImageProcessError';
    this.code = code;
  }
}

export function errorCode(error: unknown): ImageErrorCode {
  if (error instanceof ImageProcessError) return error.code;
  return 'damaged';
}
