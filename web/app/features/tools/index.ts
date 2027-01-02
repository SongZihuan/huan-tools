/**
 * 依赖输入：各工具模块 index.ts 导出的标题、描述和组件，以及单一功能页表。
 * 目标输出：有序工具列表、功能页清单、站内互链列表、筛选、下一个工具与重定向配置。供路由、首页、工具页收尾、站点地图与 llms.txt 使用。
 * 任务边界：只收集已登记工具与功能页。工具模块之间不互相引用。不发网络请求。
 */

export {
  type DevformatTabPath,
  defaultToolFeaturePath,
  defaultToolFeaturePaths,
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
  type ToolFeaturePage,
  type ToolFeatureSlug,
  type ToolSlug,
  textFocusForPath,
  textFocusPaths,
  textPathForFocus,
  toolFeature,
  toolFeaturePage,
  toolFeaturePages,
  toolFeaturesFor,
  toolPublicPaths,
  toolSlugs,
} from './paths.ts';
export {
  featurePublicPage,
  nextTool,
  otherToolLinks,
  type ToolDefinition,
  type ToolLink,
  toolPath,
  tools,
  toolsMatching,
} from './registry.ts';
