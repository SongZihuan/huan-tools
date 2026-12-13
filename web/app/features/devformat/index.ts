/**
 * 依赖输入：用户在浏览器里输入的 JSON、时间戳、Base64 和 URL 文本。
 * 目标输出：格式化或校验后的 JSON、按时区转换的日期时间、编解码后的 Base64 与 URL。
 * 任务边界：只在浏览器内做纯文本转换。不上传内容，不发网络请求。
 */

export type { DevformatTab } from './core/tab.ts';
export { DevformatTool } from './devformat-tool.tsx';
export { devformatText } from './text.ts';
