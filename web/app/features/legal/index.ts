/**
 * 依赖输入：web/config.json 的站名、网址、联系邮箱、运营者与生效日期；text.ts 的分节文案。
 * 目标输出：隐私政策与服务条款的标题、分节正文，以及法务页组件。
 * 任务边界：只拼已有文案和站点配置。不记录访问，不发网络请求。
 */
export { LegalDocument } from './legal-document.tsx';
export {
  type LegalDocumentModel,
  type LegalSection,
  privacyDocument,
  termsDocument,
} from './sections.ts';
export { legalText } from './text.ts';
