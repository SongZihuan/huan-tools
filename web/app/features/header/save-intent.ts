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
