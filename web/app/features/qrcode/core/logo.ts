const acceptedTypes = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const MAX_LOGO_BYTES = 5 * 1024 * 1024;

export type LogoErrorCode = 'unsupported' | 'too-large' | 'damaged';

export function isCurrentLogoRequest(seq: number, current: number): boolean {
  return seq === current;
}

export function logoFileError(file: {
  readonly type: string;
  readonly name: string;
  readonly size: number;
}): LogoErrorCode | null {
  if (!isAcceptedLogo(file)) return 'unsupported';
  if (file.size <= 0) return 'damaged';
  if (file.size > MAX_LOGO_BYTES) return 'too-large';
  return null;
}

function isAcceptedLogo(file: {
  readonly type: string;
  readonly name: string;
}): boolean {
  if (acceptedTypes.has(file.type)) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}
