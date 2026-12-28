import { encode } from 'uqr';

/** 规范建议的静区宽度，单位为模块。 */
export const QR_QUIET_ZONE = 4;

/** 导出时每个模块的边长，单位为像素。 */
export const QR_MODULE_PX = 16;

/** 中心 Logo 边长相对整图的比例。配合纠错等级 H 使用。 */
export const LOGO_RATIO = 0.22;

export type QrMatrix = {
  readonly size: number;
  readonly modules: readonly (readonly boolean[])[];
};

export type LogoBox = {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly pad: number;
};

export type LogoFit = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export function encodeQr(payload: string, withLogo: boolean): QrMatrix {
  const result = encode(payload, {
    ecc: withLogo ? 'H' : 'M',
    border: QR_QUIET_ZONE,
  });
  return { size: result.size, modules: result.data };
}

export function qrPixelSize(
  matrix: QrMatrix,
  modulePx: number = QR_MODULE_PX,
): number {
  return matrix.size * modulePx;
}

/** Logo 放在矩阵中心，四周留出与背景同色的衬底。 */
export function logoBox(pixelSize: number): LogoBox {
  const size = Math.max(1, Math.round(pixelSize * LOGO_RATIO));
  const pad = Math.max(2, Math.round(pixelSize * 0.02));
  const origin = Math.round((pixelSize - size) / 2);
  return { x: origin, y: origin, size, pad };
}

/** 把 Logo 按原比例放入方框，对应 SVG 的 xMidYMid meet。 */
export function logoFit(box: LogoBox, width: number, height: number): LogoFit {
  if (width < 1 || height < 1) {
    return { x: box.x, y: box.y, width: box.size, height: box.size };
  }
  const scale = Math.min(box.size / width, box.size / height);
  const fittedWidth = width * scale;
  const fittedHeight = height * scale;
  return {
    x: box.x + (box.size - fittedWidth) / 2,
    y: box.y + (box.size - fittedHeight) / 2,
    width: fittedWidth,
    height: fittedHeight,
  };
}
