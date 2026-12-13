/**
 * 依赖输入：各工具模块 index.ts 导出的标题、描述和组件。
 * 目标输出：有序工具列表、按名称简介关键词的筛选，以及按顺序的下一个工具。供路由、首页、工具页收尾和站点地图使用。
 * 任务边界：只收集已登记工具。工具模块之间不互相引用。不发网络请求。
 */

export {
  type DevformatTabPath,
  devformatPathForTab,
  devformatTabForPath,
  devformatTabPaths,
  type ImagePanelPath,
  imagePanelForPath,
  imagePanelPaths,
  imagePathForPanel,
  type ToolSlug,
  toolLandingPage,
  toolLandingPages,
  toolPublicPath,
  toolPublicPaths,
  toolSlugs,
} from './paths.ts';
export {
  nextTool,
  type ToolDefinition,
  toolByPathname,
  toolPath,
  tools,
  toolsMatching,
} from './registry.ts';
