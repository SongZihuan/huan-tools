import { expect, test } from 'vitest';
import {
  FAVORITE_TOOLS_KEY,
  NO_FAVORITES,
  onlyFavorites,
  readFavoriteIds,
  toggleFavoriteId,
  writeFavoriteIds,
} from './favorites.ts';

const allowed = ['image', 'devformat'];

test('空存储读出的收藏为空', () => {
  expect(readFavoriteIds(memory(), allowed)).toBe(NO_FAVORITES);
});

test('没有存储对象时收藏为空', () => {
  expect(readFavoriteIds(null, allowed)).toBe(NO_FAVORITES);
});

test('读取抛错时收藏为空', () => {
  const storage = {
    getItem(): string | null {
      throw new Error('blocked');
    },
  };
  expect(readFavoriteIds(storage, allowed)).toBe(NO_FAVORITES);
});

test('非法 JSON 时收藏为空', () => {
  const storage = memory({ [FAVORITE_TOOLS_KEY]: '{' });
  expect(readFavoriteIds(storage, allowed)).toBe(NO_FAVORITES);
});

test('读出时丢掉未知 ID、重复项和非字符串', () => {
  const storage = memory({
    [FAVORITE_TOOLS_KEY]: JSON.stringify([
      'devformat',
      'nope',
      'image',
      'image',
      3,
    ]),
  });
  expect(readFavoriteIds(storage, allowed)).toEqual(['devformat', 'image']);
});

test('写入后再读出图片工具', () => {
  const storage = memory();
  writeFavoriteIds(storage, ['image']);
  expect(readFavoriteIds(storage, allowed)).toEqual(['image']);
});

test('存储不可写时返回 false', () => {
  const storage = {
    setItem(): void {
      throw new Error('blocked');
    },
  };
  expect(writeFavoriteIds(storage, ['image'])).toBe(false);
});

test('没有存储对象时写入返回 false', () => {
  expect(writeFavoriteIds(null, ['image'])).toBe(false);
});

test('切换把新 ID 加到列表末尾', () => {
  expect(toggleFavoriteId(['image'], 'devformat')).toEqual([
    'image',
    'devformat',
  ]);
});

test('再次切换会移除该 ID', () => {
  expect(toggleFavoriteId(['image', 'devformat'], 'image')).toEqual([
    'devformat',
  ]);
});

test('切换不改传入的数组', () => {
  const ids = ['image'];
  toggleFavoriteId(ids, 'devformat');
  expect(ids).toEqual(['image']);
});

test('未开启筛选时保留原顺序', () => {
  const items = [{ id: 'image' }, { id: 'devformat' }];
  expect(
    onlyFavorites(items, ['devformat'], false).map((item) => item.id),
  ).toEqual(['image', 'devformat']);
});

test('开启筛选时只留已收藏并保持原顺序', () => {
  const items = [{ id: 'image' }, { id: 'devformat' }];
  expect(
    onlyFavorites(items, ['devformat'], true).map((item) => item.id),
  ).toEqual(['devformat']);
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
