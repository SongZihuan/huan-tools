export type QrExportKind = 'png' | 'svg';

export function qrFileName(kind: QrExportKind): string {
  return kind === 'png' ? 'qrcode.png' : 'qrcode.svg';
}

export function qrMime(kind: QrExportKind): string {
  return kind === 'png' ? 'image/png' : 'image/svg+xml';
}
