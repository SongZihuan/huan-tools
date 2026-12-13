import { headerText } from './text.ts';

export const SAVED_FILTER = 'saved';

export type SaveHeaderIntent =
  | 'toggle-tool'
  | 'filter-on'
  | 'filter-off'
  | 'open-saved'
  | 'hint';

export function isSavedFilter(search: string): boolean {
  return new URLSearchParams(search).get(SAVED_FILTER) === '1';
}

/** 水合完成前忽略查询，避免预渲染的首页和带 saved=1 的地址不一致。 */
export function visibleSavedFilter(search: string, hydrated: boolean): boolean {
  return hydrated && isSavedFilter(search);
}

/** 收藏列表还没画出来时，点击不能改存储，也不能按空列表提示。 */
export function whenFavoritesVisible(
  visible: boolean,
  action: () => void,
): void {
  if (!visible) return;
  action();
}

export type SavedListGap = 'search' | 'none' | 'miss';

/** 已收藏筛选下列表为空时，区分搜索无结果、还没有收藏、以及收藏对不上搜索。 */
export function savedListGap(input: {
  readonly matchedCount: number;
  readonly favoriteCount: number;
}): SavedListGap {
  if (input.matchedCount === 0) return 'search';
  if (input.favoriteCount === 0) return 'none';
  return 'miss';
}

export function saveHeaderIntent(input: {
  readonly onTool: boolean;
  readonly onHome: boolean;
  readonly filtering: boolean;
  readonly favoriteCount: number;
}): SaveHeaderIntent {
  if (input.onTool) return 'toggle-tool';
  if (input.onHome && input.filtering) return 'filter-off';
  if (input.favoriteCount > 0) {
    return input.onHome ? 'filter-on' : 'open-saved';
  }
  return 'hint';
}

export function saveHeaderState(input: {
  readonly intent: SaveHeaderIntent;
  readonly toolTitle: string | null;
  readonly toolSaved: boolean;
}): {
  readonly visible: string;
  readonly name: string;
  readonly pressed: boolean;
} {
  if (input.intent === 'toggle-tool') return toolState(input);
  if (input.intent === 'filter-off') {
    return {
      visible: headerText.saved,
      name: headerText.showAll,
      pressed: true,
    };
  }
  if (input.intent === 'filter-on') {
    return {
      visible: headerText.save,
      name: headerText.showSaved,
      pressed: false,
    };
  }
  if (input.intent === 'open-saved') {
    return {
      visible: headerText.save,
      name: headerText.viewSaved,
      pressed: false,
    };
  }
  return { visible: headerText.save, name: headerText.save, pressed: false };
}

function toolState(input: {
  readonly toolTitle: string | null;
  readonly toolSaved: boolean;
}): {
  readonly visible: string;
  readonly name: string;
  readonly pressed: boolean;
} {
  const title = input.toolTitle ?? headerText.save;
  if (input.toolSaved) {
    return {
      visible: headerText.saved,
      name: headerText.unsaveTool(title),
      pressed: true,
    };
  }
  return {
    visible: headerText.save,
    name: headerText.saveTool(title),
    pressed: false,
  };
}
