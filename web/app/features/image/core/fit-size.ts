import { MAX_SOURCE_EDGE } from './constants.ts';

export type PixelSize = {
  readonly width: number;
  readonly height: number;
};

export type FitInput = {
  readonly sourceWidth: number;
  readonly sourceHeight: number;
  readonly maxWidth: number | null;
  readonly maxHeight: number | null;
  readonly keepAspect: boolean;
};

export type SquareCrop = {
  readonly x: number;
  readonly y: number;
  readonly size: number;
};

export function fitSize(input: FitInput): PixelSize {
  const source = {
    width: positive(input.sourceWidth),
    height: positive(input.sourceHeight),
  };
  if (input.keepAspect) {
    return fitInside(source, input.maxWidth, input.maxHeight);
  }
  return {
    width: capEdge(source.width, input.maxWidth),
    height: capEdge(source.height, input.maxHeight),
  };
}

export function centerSquare(width: number, height: number): SquareCrop {
  const safeWidth = positive(width);
  const safeHeight = positive(height);
  const size = Math.min(safeWidth, safeHeight);
  return {
    x: Math.floor((safeWidth - size) / 2),
    y: Math.floor((safeHeight - size) / 2),
    size,
  };
}

export function parsePixelLimit(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  if (value < 1) return null;
  return Math.min(value, MAX_SOURCE_EDGE);
}

function fitInside(
  source: PixelSize,
  maxWidth: number | null,
  maxHeight: number | null,
): PixelSize {
  const limitWidth = usableLimit(maxWidth, source.width);
  const limitHeight = usableLimit(maxHeight, source.height);
  const scale = Math.min(
    1,
    limitWidth / source.width,
    limitHeight / source.height,
  );
  return {
    width: Math.max(1, Math.round(source.width * scale)),
    height: Math.max(1, Math.round(source.height * scale)),
  };
}

function usableLimit(limit: number | null, source: number): number {
  if (limit == null || !Number.isFinite(limit) || limit < 1) return source;
  return limit;
}

function capEdge(source: number, limit: number | null): number {
  if (limit == null || !Number.isFinite(limit) || limit < 1) return source;
  return Math.max(1, Math.min(source, Math.round(limit)));
}

function positive(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.round(value));
}
