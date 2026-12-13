/**
 * 依赖输入：web/config.json 的站长主页链接；浏览器的 Web Share 和剪贴板。
 * 目标输出：页头的「代码小桓」外链和分享当前页。
 * 任务边界：不保存用户文件或输入。分享失败或用户取消不影响页面。站外点击沿用文档上的 outbound_clicked。
 */
export { HeaderActions } from './header-actions.tsx';
