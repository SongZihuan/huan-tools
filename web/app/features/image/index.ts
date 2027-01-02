/**
 * 依赖输入：用户在浏览器里选择、拖入或粘贴的图片，以及 Canvas 绘制的示例图。
 * 目标输出：压缩或转码后的图片、favicon PNG 与 ICO，供本地下载。
 * 任务边界：只在浏览器内解码、缩放和编码。打包下载失败时在界面提示。不上传文件，不发网络请求。
 */
export { type ImagePanel, ImageTool } from './image-tool.tsx';
export { imageText } from './text.ts';
