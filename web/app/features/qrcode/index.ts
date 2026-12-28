/**
 * 依赖输入：用户在浏览器里填写的网址、文本或 Wi-Fi 信息，以及可选的颜色和中心 Logo。
 * 目标输出：可预览的二维码，以及本地下载的 PNG 与 SVG。
 * 任务边界：只在浏览器内编码和绘制。不上传内容，不发网络请求。
 */

export { QrcodeTool } from './qrcode-tool.tsx';
export { qrcodeText } from './text.ts';
