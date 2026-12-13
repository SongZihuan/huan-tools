/**
 * 依赖输入：web/config.json 的站名、网址、页面名称、运营者、联系邮箱和生效日期。
 * 目标输出：隐私政策与服务条款的窄栏页面，以及按小节拆开的文案。
 * 任务边界：只展示法务说明。不记录访问，不发网络请求，不提供付费或草稿开关。
 */
export type { LegalArticle, LegalSection } from './article.ts';
export { article as privacyArticle } from './copy/privacy.ts';
export { legalSite } from './copy/site.ts';
export { article as termsArticle } from './copy/terms.ts';
export { LegalDocument } from './legal-document.tsx';
