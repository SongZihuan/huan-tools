import { expect, test } from 'vitest';
import { createFavoriteStore } from './favorite-store.ts';
import { FAVORITE_TOOLS_KEY, NO_FAVORITES } from './favorites.ts';

const allowed = ['image', 'devformat'];

test('连续读取返回同一份空列表', () => {
  const store = createFavoriteStore(() => memory(), allowed);
  expect(store.getSnapshot()).toBe(store.getSnapshot());
});

test('服务端快照在本地已有收藏时仍为空', () => {
  const store = createFavoriteStore(() => memory(), allowed);
  store.toggle('image');
  expect(store.getServerSnapshot()).toBe(NO_FAVORITES);
});

test('切换后快照包含图片工具', () => {
  const store = createFavoriteStore(() => memory(), allowed);
  store.toggle('image');
  expect(store.getSnapshot()).toEqual(['image']);
});

test('再次切换后快照不再包含图片工具', () => {
  const store = createFavoriteStore(() => memory(), allowed);
  store.toggle('image');
  store.toggle('image');
  expect(store.getSnapshot()).toEqual([]);
});

test('不允许的 ID 不会写入快照', () => {
  const store = createFavoriteStore(() => memory(), allowed);
  store.toggle('other');
  expect(store.getSnapshot()).toEqual([]);
});

test('写入失败时快照保持原列表', () => {
  const store = createFavoriteStore(() => blockedWrite(['image']), allowed);
  store.getSnapshot();
  store.toggle('devformat');
  expect(store.getSnapshot()).toEqual(['image']);
});

test('成功切换时通知订阅者一次', () => {
  const store = createFavoriteStore(() => memory(), allowed);
  let calls = 0;
  store.subscribe(() => {
    calls += 1;
  });
  store.toggle('image');
  expect(calls).toBe(1);
});

function memory(initial: Record<string, string> = {}): {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
} {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
  };
}

function blockedWrite(ids: readonly string[]): {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
} {
  const saved = memory({ [FAVORITE_TOOLS_KEY]: JSON.stringify(ids) });
  return {
    getItem: saved.getItem,
    setItem() {
      throw new Error('blocked');
    },
  };
}
