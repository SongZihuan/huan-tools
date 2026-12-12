export type Base64Result =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly code: 'invalid' | 'utf8' };

const ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function encodeBase64(input: string, urlSafe: boolean): string {
  return encodeBytes(new TextEncoder().encode(input), urlSafe);
}

export function decodeBase64(input: string, urlSafe: boolean): Base64Result {
  const compact = input.replace(/[ \t\r\n]/g, '');
  if (compact.length === 0) return { ok: true, text: '' };
  const padded = normalizeBase64(compact, urlSafe);
  if (padded == null) return { ok: false, code: 'invalid' };
  const bytes = decodeQuartets(padded);
  if (bytes == null) return { ok: false, code: 'invalid' };
  try {
    return {
      ok: true,
      text: new TextDecoder('utf-8', { fatal: true }).decode(bytes),
    };
  } catch {
    return { ok: false, code: 'utf8' };
  }
}

function encodeBytes(bytes: Uint8Array, urlSafe: boolean): string {
  let out = '';
  let index = 0;
  while (index + 3 <= bytes.length) {
    out += quartet(bytes, index, urlSafe);
    index += 3;
  }
  return out + remainder(bytes, index, urlSafe);
}

function quartet(bytes: Uint8Array, index: number, urlSafe: boolean): string {
  const alphabet = urlSafe ? urlAlphabet() : ALPHABET;
  const value =
    ((bytes[index] ?? 0) << 16) |
    ((bytes[index + 1] ?? 0) << 8) |
    (bytes[index + 2] ?? 0);
  return (
    alphabetAt(alphabet, (value >> 18) & 63) +
    alphabetAt(alphabet, (value >> 12) & 63) +
    alphabetAt(alphabet, (value >> 6) & 63) +
    alphabetAt(alphabet, value & 63)
  );
}

function remainder(bytes: Uint8Array, index: number, urlSafe: boolean): string {
  const alphabet = urlSafe ? urlAlphabet() : ALPHABET;
  const rest = bytes.length - index;
  if (rest === 1) {
    const value = (bytes[index] ?? 0) << 16;
    const body =
      alphabetAt(alphabet, (value >> 18) & 63) +
      alphabetAt(alphabet, (value >> 12) & 63);
    return urlSafe ? body : `${body}==`;
  }
  if (rest === 2) {
    const value = ((bytes[index] ?? 0) << 16) | ((bytes[index + 1] ?? 0) << 8);
    const body =
      alphabetAt(alphabet, (value >> 18) & 63) +
      alphabetAt(alphabet, (value >> 12) & 63) +
      alphabetAt(alphabet, (value >> 6) & 63);
    return urlSafe ? body : `${body}=`;
  }
  return '';
}

function alphabetAt(alphabet: string, index: number): string {
  return alphabet.charAt(index);
}

function urlAlphabet(): string {
  return 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
}

function normalizeBase64(compact: string, urlSafe: boolean): string | null {
  if (urlSafe ? /[+/]/.test(compact) : /[-_]/.test(compact)) return null;
  const standard = urlSafe
    ? compact.replaceAll('-', '+').replaceAll('_', '/')
    : compact;
  if (/[^A-Za-z0-9+/=]/.test(standard)) return null;
  return withPadding(standard);
}

function withPadding(input: string): string | null {
  const paddingIndex = input.indexOf('=');
  if (paddingIndex >= 0) {
    const padding = input.slice(paddingIndex);
    if (!/^=+$/.test(padding) || padding.length > 2) return null;
    if (input.length % 4 !== 0) return null;
    return input;
  }
  if (input.length % 4 === 1) return null;
  const missing = (4 - (input.length % 4)) % 4;
  return input + '='.repeat(missing);
}

function decodeQuartets(padded: string): Uint8Array | null {
  const bytes: number[] = [];
  for (let index = 0; index < padded.length; index += 4) {
    const decoded = decodeQuartet(padded.slice(index, index + 4));
    if (decoded == null) return null;
    bytes.push(...decoded);
  }
  return Uint8Array.from(bytes);
}

function decodeQuartet(chunk: string): number[] | null {
  if (chunk.length !== 4) return null;
  const c0 = chunk.charAt(0);
  const c1 = chunk.charAt(1);
  const c2 = chunk.charAt(2);
  const c3 = chunk.charAt(3);
  if (c0 === '=' || c1 === '=' || (c2 === '=' && c3 !== '=')) return null;
  const n0 = alphabetIndex(c0);
  const n1 = alphabetIndex(c1);
  if (n0 == null || n1 == null) return null;
  const bytes = [(n0 << 2) | (n1 >> 4)];
  if (c2 === '=') return bytes;
  const n2 = alphabetIndex(c2);
  if (n2 == null) return null;
  bytes.push(((n1 & 15) << 4) | (n2 >> 2));
  if (c3 === '=') return bytes;
  const n3 = alphabetIndex(c3);
  if (n3 == null) return null;
  bytes.push(((n2 & 3) << 6) | n3);
  return bytes;
}

function alphabetIndex(char: string): number | null {
  const index = ALPHABET.indexOf(char);
  return index < 0 ? null : index;
}
