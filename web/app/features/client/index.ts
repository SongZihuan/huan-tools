/**
 * 依赖输入：Vite 模块预加载失败时的资源地址、本会话是否已经自动刷新过，
 *   以及接口返回 api_outdated 时由 lib/api 派发的事件。
 * 目标输出：预加载失败时自动刷新一次或在再次失败时显示手动刷新；
 *   接口版本过期时提示用户刷新。
 * 任务边界：图片、字体不触发刷新。未知路由由预渲染 404 处理，不在这里刷新。
 *   不发网络请求。
 */

export { ApiOutdatedNotice } from './outdated-notice.tsx';
export {
  afterSuccessfulLoad,
  applyPreloadFailure,
  clearPreloadPrompt,
  clearStalePreloadPrompt,
  initialPreloadMemory,
  isFontOrImage,
  isPreloadPromptVisible,
  markPreloadPrompt,
  PRELOAD_PROMPT_EVENT,
  PRELOAD_PROMPT_KEY,
  PRELOAD_RETRY_KEY,
  type PreloadMemory,
  preloadAction,
  shouldReloadPreloadError,
} from './preload.ts';
export { PreloadNotice } from './preload-notice.tsx';
