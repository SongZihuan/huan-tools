/**
 * 依赖输入：各工具模块 index.ts 导出的标题、描述和组件，以及独立落地页元数据。
 * 目标输出：有序工具列表、独立落地页清单、站内互链列表、筛选与下一个工具。供路由、首页、工具页收尾、站点地图与 llms.txt 使用。
 * 任务边界：只收集已登记工具与落地页。工具模块之间不互相引用。不发网络请求。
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
  type PdfModePath,
  pdfModeForPath,
  pdfModePaths,
  pdfPathForMode,
  type QrcodeKindPath,
  qrcodeKindForPath,
  qrcodeKindPaths,
  qrcodePathForKind,
  retiredToolRedirects,
  type TextFocusPath,
  type ToolSlug,
  textFocusForPath,
  textFocusPaths,
  textPathForFocus,
  toolDefaultPath,
  toolLanding,
  toolLandingPage,
  toolLandingPages,
  toolLandingsFor,
  toolPublicPath,
  toolPublicPaths,
  toolSlugs,
} from './paths.ts';
export {
  nextTool,
  otherToolLinks,
  type ToolDefinition,
  type ToolLink,
  toolByPathname,
  toolPath,
  tools,
  toolsMatching,
} from './registry.ts';
