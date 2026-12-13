import { useLayoutEffect, useSyncExternalStore } from 'react';
import { favoriteStore } from './favorite-store.ts';
import { NO_FAVORITES } from './favorites.ts';
import { visibleSavedFilter, whenFavoritesVisible } from './save-intent.ts';

let hydrated = false;
const hydrationListeners = new Set<() => void>();

function subscribeHydration(listener: () => void): () => void {
  hydrationListeners.add(listener);
  return () => hydrationListeners.delete(listener);
}

function markHydrated(): void {
  if (hydrated) return;
  hydrated = true;
  for (const listener of hydrationListeners) listener();
}

/** 首次水合结束前为 false，之后在同一次页面会话里保持 true。 */
export function useHydrated(): boolean {
  const ready = useSyncExternalStore(
    subscribeHydration,
    () => hydrated,
    () => false,
  );
  useLayoutEffect(() => {
    markHydrated();
  }, []);
  return ready;
}

export function useSavedFilterActive(search: string): boolean {
  return visibleSavedFilter(search, useHydrated());
}

export function useFavoritesVisible(): boolean {
  return useHydrated();
}

export function useFavoriteIds(): readonly string[] {
  const ready = useHydrated();
  const ids = useSyncExternalStore(
    favoriteStore.subscribe,
    favoriteStore.getSnapshot,
    favoriteStore.getServerSnapshot,
  );
  return ready ? ids : NO_FAVORITES;
}

export function toggleFavorite(id: string, visible: boolean): void {
  whenFavoritesVisible(visible, () => {
    favoriteStore.toggle(id);
  });
}
