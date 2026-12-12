/**
 * 依赖输入：Vite 模块预加载失败时的资源地址，以及本会话是否已经自动刷新过。
 * 目标输出：是否自动刷新一次。
 * 任务边界：图片、字体不触发刷新。未知路由由预渲染 404 处理，不在这里刷新。
 *   不发网络请求。
 */
export { isFontOrImage, shouldReloadPreloadError } from './preload.ts';
