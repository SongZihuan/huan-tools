/**
 * 依赖输入：站点配置、构建期版权文案、工具注册表，以及调用方传入的工具主体。
 * 目标输出：全站页头、页脚，以及工具页共用模板。
 * 任务边界：只做布局和导航。不处理文件，不发网络请求。
 */

export { AuthorCard } from './author-card.tsx';
export { SiteFooter } from './site-footer.tsx';
export { SiteHeader } from './site-header.tsx';
export { ToolLinkCard } from './tool-link-card.tsx';
export { ToolPage } from './tool-page.tsx';
