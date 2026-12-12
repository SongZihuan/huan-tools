export type UrlMode = 'component' | 'uri';

export type UrlDirection = 'encode' | 'decode';

export type UrlErrorCode = 'invalid-percent' | 'invalid-character';

export type UrlResult =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly code: UrlErrorCode };

export type QueryPair = {
  readonly key: string;
  readonly value: string;
};

export function transformUrl(
  input: string,
  mode: UrlMode,
  direction: UrlDirection,
): UrlResult {
  try {
    return { ok: true, text: applyUrl(input, mode, direction) };
  } catch (error) {
    if (error instanceof URIError) return urlFailure(direction);
    throw error;
  }
}

export function queryPairs(input: string): readonly QueryPair[] {
  const query = queryString(input);
  if (query == null || query.length === 0) return [];
  return [...new URLSearchParams(query).entries()].map(([key, value]) => ({
    key,
    value,
  }));
}

function urlFailure(direction: UrlDirection): UrlResult {
  return {
    ok: false,
    code: direction === 'encode' ? 'invalid-character' : 'invalid-percent',
  };
}

function applyUrl(
  input: string,
  mode: UrlMode,
  direction: UrlDirection,
): string {
  if (direction === 'encode') {
    return mode === 'component' ? encodeURIComponent(input) : encodeURI(input);
  }
  return mode === 'component' ? decodeURIComponent(input) : decodeURI(input);
}

function queryString(input: string): string | null {
  const trimmed = input.trim();
  if (trimmed.length === 0) return null;
  const hash = trimmed.indexOf('#');
  const withoutHash = hash >= 0 ? trimmed.slice(0, hash) : trimmed;
  const mark = withoutHash.indexOf('?');
  if (mark >= 0) return withoutHash.slice(mark + 1);
  if (withoutHash.includes('://') || withoutHash.startsWith('/')) return null;
  if (!bareQuery(withoutHash)) return null;
  return withoutHash;
}

function bareQuery(value: string): boolean {
  return value.split('&').every((part) => {
    const mark = part.indexOf('=');
    return mark > 0 && !/\s/.test(part.slice(0, mark));
  });
}
