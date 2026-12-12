const ASSET_EXTENSION =
  /\.(?:png|jpe?g|gif|webp|svg|ico|avif|woff2?|ttf|otf)$/i;

export function isFontOrImage(pathname: string): boolean {
  return ASSET_EXTENSION.test(pathname);
}

export const PRELOAD_RETRY_KEY = 'huan-tools-preload-retry';

/** 旧版本曾把提示写进 sessionStorage。新文档加载时清掉，避免刷新成功后还显示。 */
export const PRELOAD_PROMPT_KEY = 'huan-tools-preload-prompt';

export const PRELOAD_PROMPT_EVENT = 'huan-tools:preload-prompt';

export type PreloadMemory = {
  readonly retried: boolean;
  readonly prompt: boolean;
};

export function initialPreloadMemory(): PreloadMemory {
  return { retried: false, prompt: false };
}

export function applyPreloadFailure(
  memory: PreloadMemory,
  url: string,
): PreloadMemory & { readonly action: PreloadAction } {
  const action = preloadAction({ url, alreadyRetried: memory.retried });
  if (action === 'reload') return { retried: true, prompt: false, action };
  if (action === 'prompt') return { retried: true, prompt: true, action };
  return { ...memory, action };
}

/** 新文档成功开始加载时，手动刷新提示不从上一页带过来。 */
export function afterSuccessfulLoad(memory: PreloadMemory): PreloadMemory {
  return { retried: memory.retried, prompt: false };
}

export function clearStalePreloadPrompt(storage: {
  removeItem(key: string): void;
}): void {
  storage.removeItem(PRELOAD_PROMPT_KEY);
}

export type PromptDocument = {
  readonly visible: boolean;
  readonly failedNavigationPending: boolean;
};

export function markPrompt(document: PromptDocument): PromptDocument {
  return { ...document, visible: true, failedNavigationPending: true };
}

/** 失败当次提交的路径保留提示。之后没有新失败的导航才清掉。 */
export function onPathCommit(document: PromptDocument): PromptDocument {
  if (!document.visible) return document;
  if (document.failedNavigationPending) {
    return { visible: true, failedNavigationPending: false };
  }
  return { visible: false, failedNavigationPending: false };
}

let promptDocument: PromptDocument = {
  visible: false,
  failedNavigationPending: false,
};

export function markPreloadPrompt(): void {
  promptDocument = markPrompt(promptDocument);
}

export function clearPreloadPrompt(): void {
  promptDocument = { visible: false, failedNavigationPending: false };
}

export function onNavigationCommit(): boolean {
  promptDocument = onPathCommit(promptDocument);
  return promptDocument.visible;
}

export function isPreloadPromptVisible(): boolean {
  return promptDocument.visible;
}

export type PreloadAction = 'reload' | 'prompt' | 'ignore';

/** 模块预加载失败时，同一会话自动刷新一次，再次失败则提示手动刷新。图片和字体忽略。 */
export function preloadAction(input: {
  readonly url: string;
  readonly alreadyRetried: boolean;
}): PreloadAction {
  let pathname = input.url;
  try {
    pathname = new URL(input.url, 'https://tools.song-zh.com').pathname;
  } catch {
    return 'ignore';
  }
  if (isFontOrImage(pathname)) return 'ignore';
  return input.alreadyRetried ? 'prompt' : 'reload';
}

export function shouldReloadPreloadError(input: {
  readonly url: string;
  readonly alreadyRetried: boolean;
}): boolean {
  return preloadAction(input) === 'reload';
}
