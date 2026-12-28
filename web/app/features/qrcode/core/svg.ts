import {
  type LogoBox,
  logoBox,
  QR_MODULE_PX,
  type QrMatrix,
  qrPixelSize,
} from './encode.ts';

export type QrSvgLogo = {
  readonly href: string;
};

export function renderQrSvg(
  matrix: QrMatrix,
  foreground: string,
  background: string,
  logo?: QrSvgLogo,
  modulePx: number = QR_MODULE_PX,
): string {
  const dim = qrPixelSize(matrix, modulePx);
  const path = modulePath(matrix, modulePx);
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${dim}" height="${dim}">`,
    `<rect width="${dim}" height="${dim}" fill="${xml(background)}"/>`,
    `<path fill="${xml(foreground)}" d="${path}"/>`,
  ];
  if (logo) parts.push(logoMarkup(logoBox(dim), background, logo.href));
  parts.push('</svg>');
  return parts.join('');
}

function modulePath(matrix: QrMatrix, modulePx: number): string {
  const parts: string[] = [];
  for (let row = 0; row < matrix.size; row += 1) {
    const line = matrix.modules[row];
    if (!line) continue;
    for (let col = 0; col < matrix.size; col += 1) {
      if (!line[col]) continue;
      const x = col * modulePx;
      const y = row * modulePx;
      parts.push(`M${x},${y}h${modulePx}v${modulePx}h-${modulePx}z`);
    }
  }
  return parts.join('');
}

function logoMarkup(box: LogoBox, background: string, href: string): string {
  const x = box.x - box.pad;
  const y = box.y - box.pad;
  const span = box.size + box.pad * 2;
  return [
    `<rect x="${x}" y="${y}" width="${span}" height="${span}" fill="${xml(background)}"/>`,
    `<image href="${xml(href)}" x="${box.x}" y="${box.y}" width="${box.size}" height="${box.size}" preserveAspectRatio="xMidYMid meet"/>`,
  ].join('');
}

function xml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
