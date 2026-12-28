export const DEFAULT_FOREGROUND = '#000000';

export const DEFAULT_BACKGROUND = '#ffffff';

const HEX = /^#[0-9A-Fa-f]{6}$/;

export function isQrColor(value: string): boolean {
  return HEX.test(value);
}

export function qrColor(value: string, fallback: string): string {
  return isQrColor(value) ? value.toLowerCase() : fallback;
}
