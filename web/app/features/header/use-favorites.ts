import { useSyncExternalStore } from 'react';
import { favoriteStore } from './favorite-store.ts';

export function useFavoriteIds(): readonly string[] {
  return useSyncExternalStore(
    favoriteStore.subscribe,
    favoriteStore.getSnapshot,
    favoriteStore.getServerSnapshot,
  );
}

export function toggleFavorite(id: string): void {
  favoriteStore.toggle(id);
}
