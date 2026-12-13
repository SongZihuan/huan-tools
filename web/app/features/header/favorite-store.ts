/**
 * 依赖输入：浏览器 localStorage，以及工具注册表允许的 ID。
 * 目标输出：供界面订阅的收藏列表。服务端快照始终为空，避免水合不一致。
 * 任务边界：写失败时保持上一次成功读到的列表。不发网络请求。
 */
import { toolSlugs } from '#/features/tools/index.ts';
import {
  FAVORITE_TOOLS_KEY,
  NO_FAVORITES,
  readFavoriteIds,
  toggleFavoriteId,
  writeFavoriteIds,
} from './favorites.ts';

type FavoriteStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type FavoriteStore = {
  subscribe(listener: () => void): () => void;
  getSnapshot(): readonly string[];
  getServerSnapshot(): readonly string[];
  toggle(id: string): readonly string[];
};

export function createFavoriteStore(
  storage: () => FavoriteStorage | null,
  allowed: readonly string[],
  key = FAVORITE_TOOLS_KEY,
): FavoriteStore {
  let snapshot: readonly string[] = NO_FAVORITES;
  let ready = false;
  const listeners = new Set<() => void>();

  function current(): readonly string[] {
    if (ready) return snapshot;
    snapshot = readFavoriteIds(storage(), allowed, key);
    ready = true;
    return snapshot;
  }

  function notify(): void {
    for (const listener of listeners) listener();
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot() {
      return current();
    },
    getServerSnapshot() {
      return NO_FAVORITES;
    },
    toggle(id) {
      const now = current();
      if (!allowed.includes(id)) return now;
      const next = toggleFavoriteId(now, id);
      if (!writeFavoriteIds(storage(), next, key)) return now;
      snapshot = next;
      ready = true;
      notify();
      return snapshot;
    },
  };
}

function browserStorage(): FavoriteStorage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export const favoriteStore = createFavoriteStore(browserStorage, toolSlugs);
