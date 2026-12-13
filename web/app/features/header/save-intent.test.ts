import { expect, test } from 'vitest';
import {
  isSavedFilter,
  savedListGap,
  saveHeaderIntent,
  saveHeaderState,
  visibleSavedFilter,
  whenFavoritesVisible,
} from './save-intent.ts';
import { headerText } from './text.ts';

test('查询 saved=1 时表示只看已收藏', () => {
  expect(isSavedFilter('?saved=1')).toBe(true);
});

test('不带问号的 saved=1 也表示只看已收藏', () => {
  expect(isSavedFilter('saved=1')).toBe(true);
});

test('水合完成前不启用已收藏筛选', () => {
  expect(visibleSavedFilter('?saved=1', false)).toBe(false);
});

test('水合完成后 saved=1 启用已收藏筛选', () => {
  expect(visibleSavedFilter('?saved=1', true)).toBe(true);
});

test('收藏还没画出来时点击不写存储', () => {
  let writes = 0;
  whenFavoritesVisible(false, () => {
    writes += 1;
  });
  expect(writes).toBe(0);
});

test('收藏画出来之后点击会写存储', () => {
  let writes = 0;
  whenFavoritesVisible(true, () => {
    writes += 1;
  });
  expect(writes).toBe(1);
});

test('搜索没有命中时按搜索为空', () => {
  expect(savedListGap({ matchedCount: 0, favoriteCount: 2 })).toBe('search');
});

test('有搜索命中但还没有收藏时按没有收藏', () => {
  expect(savedListGap({ matchedCount: 1, favoriteCount: 0 })).toBe('none');
});

test('已有收藏但搜索对不上时按没有匹配', () => {
  expect(savedListGap({ matchedCount: 1, favoriteCount: 1 })).toBe('miss');
});

test('没有 saved 参数时不筛选收藏', () => {
  expect(isSavedFilter('')).toBe(false);
});

test('工具页的收藏按钮切换当前工具', () => {
  expect(
    saveHeaderIntent({
      onTool: true,
      onHome: false,
      filtering: false,
      favoriteCount: 0,
    }),
  ).toBe('toggle-tool');
});

test('首页已有收藏时点击改为只看已收藏', () => {
  expect(
    saveHeaderIntent({
      onHome: true,
      onTool: false,
      filtering: false,
      favoriteCount: 1,
    }),
  ).toBe('filter-on');
});

test('首页正在筛选时点击恢复全部', () => {
  expect(
    saveHeaderIntent({
      onHome: true,
      onTool: false,
      filtering: true,
      favoriteCount: 0,
    }),
  ).toBe('filter-off');
});

test('首页还没有收藏时给出提示', () => {
  expect(
    saveHeaderIntent({
      onHome: true,
      onTool: false,
      filtering: false,
      favoriteCount: 0,
    }),
  ).toBe('hint');
});

test('其他页面已有收藏时打开首页的已收藏', () => {
  expect(
    saveHeaderIntent({
      onHome: false,
      onTool: false,
      filtering: false,
      favoriteCount: 2,
    }),
  ).toBe('open-saved');
});

test('其他页面还没有收藏时给出提示', () => {
  expect(
    saveHeaderIntent({
      onHome: false,
      onTool: false,
      filtering: true,
      favoriteCount: 0,
    }),
  ).toBe('hint');
});

test('工具页已收藏时按钮文案是已收藏', () => {
  expect(
    saveHeaderState({
      intent: 'toggle-tool',
      toolTitle: '图片压缩与格式转换',
      toolSaved: true,
    }).visible,
  ).toBe(headerText.saved);
});

test('工具页已收藏时名称是取消收藏加标题', () => {
  expect(
    saveHeaderState({
      intent: 'toggle-tool',
      toolTitle: '图片压缩与格式转换',
      toolSaved: true,
    }).name,
  ).toBe(headerText.unsaveTool('图片压缩与格式转换'));
});

test('工具页未收藏时名称是收藏加标题', () => {
  expect(
    saveHeaderState({
      intent: 'toggle-tool',
      toolTitle: '图片压缩与格式转换',
      toolSaved: false,
    }).name,
  ).toBe(headerText.saveTool('图片压缩与格式转换'));
});

test('首页筛选中的名称是查看全部', () => {
  expect(
    saveHeaderState({
      intent: 'filter-off',
      toolTitle: null,
      toolSaved: false,
    }).name,
  ).toBe(headerText.showAll);
});

test('首页可以开始筛选时的名称是只看已收藏', () => {
  expect(
    saveHeaderState({
      intent: 'filter-on',
      toolTitle: null,
      toolSaved: false,
    }).name,
  ).toBe(headerText.showSaved);
});

test('还没有收藏时名称是收藏', () => {
  expect(
    saveHeaderState({
      intent: 'hint',
      toolTitle: null,
      toolSaved: false,
    }).name,
  ).toBe(headerText.save);
});
