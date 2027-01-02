import { featurePublicPage, toolFeaturePage } from '#/features/tools/index.ts';
import { notFoundMeta, pageMeta } from '#/lib/site-meta.ts';

export function meta({ location }: { location: { pathname: string } }) {
  const feature = toolFeaturePage(location.pathname);
  return feature ? pageMeta(featurePublicPage(feature)) : notFoundMeta();
}

/** 页面由统一工具外壳渲染。子路由只负责匹配 path 和输出 meta。 */
export default function FeaturePage() {
  return null;
}
