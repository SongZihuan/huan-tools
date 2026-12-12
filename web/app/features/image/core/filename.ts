export const outputFormats = ['webp', 'jpeg', 'png'] as const;

export type OutputFormat = (typeof outputFormats)[number];

const extensions: Record<OutputFormat, string> = {
  webp: 'webp',
  jpeg: 'jpg',
  png: 'png',
};

const mimeTypes: Record<OutputFormat, string> = {
  webp: 'image/webp',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

const displayNames: Record<OutputFormat, string> = {
  webp: 'WebP',
  jpeg: 'JPEG',
  png: 'PNG',
};

export function outputMime(format: OutputFormat): string {
  return mimeTypes[format];
}

export function outputMatchesSource(
  mime: string,
  format: OutputFormat,
): boolean {
  if (mime.length === 0) return true;
  if ((mime === 'image/jpeg' || mime === 'image/jpg') && format === 'jpeg') {
    return true;
  }
  return mime === outputMime(format);
}

export function formatDisplayName(format: OutputFormat): string {
  return displayNames[format];
}

export function displayNameFromMime(mime: string): string {
  if (mime === 'image/jpeg' || mime === 'image/jpg') return 'JPEG';
  if (mime === 'image/png') return 'PNG';
  if (mime === 'image/webp') return 'WebP';
  return '';
}

export function outputFileName(
  sourceName: string,
  format: OutputFormat,
): string {
  return `${stripExtension(sourceName)}.${extensions[format]}`;
}

export function faviconPngName(size: number): string {
  if (size === 180) return 'apple-touch-icon.png';
  if (size === 512) return 'icon-512.png';
  return `favicon-${size}.png`;
}

export function faviconIcoName(): string {
  return 'favicon.ico';
}

export function uniqueNames(names: readonly string[]): string[] {
  const used = new Set<string>();
  return names.map((name) => claimName(name, used));
}

function claimName(name: string, used: Set<string>): string {
  let candidate = name;
  let index = 2;
  while (used.has(candidate)) {
    candidate = insertSuffix(name, index);
    index += 1;
  }
  used.add(candidate);
  return candidate;
}

function insertSuffix(name: string, index: number): string {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return `${name}-${index}`;
  return `${name.slice(0, dot)}-${index}${name.slice(dot)}`;
}

function stripExtension(name: string): string {
  const leaf = name.split(/[/\\]/).pop() ?? 'image';
  const trimmed = leaf.trim();
  const safe = trimmed.length > 0 ? trimmed : 'image';
  const dot = safe.lastIndexOf('.');
  if (dot <= 0) return safe;
  return safe.slice(0, dot);
}
