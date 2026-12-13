/**
 * 依赖输入：localStorage 风格的读写接口、允许收藏的工具 ID。
 * 目标输出：去重后的工具 ID 列表，以及加入或移除后的新列表。
 * 任务边界：纯函数。读失败、写失败或内容不是 ID 数组时不抛错。不发网络请求。
 */

export const FAVORITE_TOOLS_KEY = 'huan-tools.favorite-tools';

export const NO_FAVORITES: readonly string[] = [];

type FavoriteReader = {
  getItem(key: string): string | null;
};

type FavoriteWriter = {
  setItem(key: string, value: string): void;
};

export function readFavoriteIds(
  storage: FavoriteReader | null,
  allowed: readonly string[],
  key = FAVORITE_TOOLS_KEY,
): readonly string[] {
  if (!storage) return NO_FAVORITES;
  const raw = readRaw(storage, key);
  if (raw === null) return NO_FAVORITES;
  return normalizeIds(parseIds(raw), allowed);
}

export function writeFavoriteIds(
  storage: FavoriteWriter | null,
  ids: readonly string[],
  key = FAVORITE_TOOLS_KEY,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

export function toggleFavoriteId(
  ids: readonly string[],
  id: string,
): readonly string[] {
  const next = ids.includes(id)
    ? ids.filter((item) => item !== id)
    : [...ids, id];
  return next.length === 0 ? NO_FAVORITES : next;
}

export function onlyFavorites<T extends { readonly id: string }>(
  items: readonly T[],
  ids: readonly string[],
  enabled: boolean,
): readonly T[] {
  if (!enabled) return items;
  const saved = new Set(ids);
  return items.filter((item) => saved.has(item.id));
}

function readRaw(storage: FavoriteReader, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function parseIds(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function normalizeIds(
  parsed: unknown,
  allowed: readonly string[],
): readonly string[] {
  if (!Array.isArray(parsed)) return NO_FAVORITES;
  const allow = new Set(allowed);
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const item of parsed) {
    if (typeof item !== 'string' || !allow.has(item) || seen.has(item)) {
      continue;
    }
    seen.add(item);
    ids.push(item);
  }
  return ids.length === 0 ? NO_FAVORITES : ids;
}
