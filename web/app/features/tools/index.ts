/**
 * 依赖输入：各工具模块 index.ts 导出的标题、描述和组件。
 * 目标输出：有序工具列表和按名称、简介、关键词的筛选，供路由、首页、相关工具和站点地图使用。
 * 任务边界：只收集已登记工具。工具模块之间不互相引用。不发网络请求。
 */
export {
  type ToolSlug,
  toolPublicPath,
  toolPublicPaths,
  toolSlugs,
} from './paths.ts';
export {
  relatedTools,
  type ToolDefinition,
  toolByPathname,
  toolPath,
  tools,
  toolsMatching,
} from './registry.ts';
