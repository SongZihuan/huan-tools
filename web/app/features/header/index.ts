/**
 * 依赖输入：工具路径与标题；web/config.json 的站长主页链接；浏览器的 Web Share、剪贴板和 localStorage。
 * 目标输出：页头的「代码小桓」、分享和收藏操作，以及首页工具卡片上的收藏按钮。
 * 任务边界：收藏只写在本地 localStorage。不上传文件、输入或收藏列表。分享失败或用户取消不影响页面。站外点击沿用文档上的 outbound_clicked。
 */
export { onlyFavorites } from './favorites.ts';
export { HeaderActions } from './header-actions.tsx';
export { isSavedFilter, savedListGap } from './save-intent.ts';
export { SaveToolButton } from './save-tool-button.tsx';
export { useFavoriteIds, useSavedFilterActive } from './use-favorites.ts';
