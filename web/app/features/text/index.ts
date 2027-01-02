/**
 * 依赖输入：用户在浏览器里粘贴或输入的文本。
 * 目标输出：字数、字符数、行数、段落数、阅读时长，以及清理后的文本。
 * 任务边界：只在浏览器内统计和清理。清理或清空后可撤销。不上传内容，不发网络请求。
 */

export { type TextFocus, textToolText } from './text.ts';
export { TextTool } from './text-tool.tsx';
