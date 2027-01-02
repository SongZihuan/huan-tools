import {
  type ToolFeaturePage,
  type ToolFeatureSlug,
  toolFeaturePages,
} from './features/index.ts';

export { type ToolFeaturePage, type ToolFeatureSlug, toolFeaturePages };

/** 工具标识清单。构建脚本只读这份清单，避免在 Node 里加载工具组件。 */
export const toolSlugs = [
  'image',
  'devformat',
  'qrcode',
  'text',
  'pdf',
] as const;

export type ToolSlug = (typeof toolSlugs)[number];

export const devformatTabPaths = {
  json: '/json/',
  timestamp: '/timestamp/',
  base64: '/base64/',
  url: '/url/',
} as const;

export type DevformatTabPath = keyof typeof devformatTabPaths;

export const imagePanelPaths = {
  compress: '/image-compress/',
  convert: '/image-convert/',
  favicon: '/favicon/',
} as const;

export type ImagePanelPath = keyof typeof imagePanelPaths;

export const qrcodeKindPaths = {
  url: '/url-qrcode/',
  wifi: '/wifi-qrcode/',
  text: '/text-qrcode/',
  logo: '/logo-qrcode/',
} as const;

export type QrcodeKindPath = keyof typeof qrcodeKindPaths;

export const textFocusPaths = {
  count: '/word-count/',
  spaces: '/clean-spaces/',
  width: '/width-convert/',
} as const;

export type TextFocusPath = keyof typeof textFocusPaths;

export const pdfModePaths = {
  merge: '/pdf-merge/',
  split: '/pdf-split/',
} as const;

export type PdfModePath = keyof typeof pdfModePaths;

/** 每个工具对应的默认功能页路径。首页卡片与已退役的工具级路径重定向均使用此映射。 */
export const defaultToolFeaturePaths = {
  image: imagePanelPaths.compress,
  devformat: devformatTabPaths.json,
  qrcode: qrcodeKindPaths.url,
  text: textFocusPaths.count,
  pdf: pdfModePaths.merge,
} as const satisfies Record<ToolSlug, ToolFeaturePage['path']>;

export function defaultToolFeaturePath(toolId: ToolSlug): string {
  return defaultToolFeaturePaths[toolId];
}

/** 已退役的工具级路径，全部 301 重定向到各自默认功能页。 */
export const retiredToolRedirects = toolSlugs.map((slug) => ({
  from: `/${slug}/` as const,
  to: defaultToolFeaturePaths[slug],
}));

export function toolFeature<S extends ToolFeatureSlug>(
  slug: S,
): Extract<ToolFeaturePage, { readonly slug: S }> {
  return toolFeaturePages.find((page) => page.slug === slug) as Extract<
    ToolFeaturePage,
    { readonly slug: S }
  >;
}

export function toolFeaturesFor(toolId: ToolSlug) {
  return toolFeaturePages.filter((page) => page.toolId === toolId);
}

export function toolPublicPaths(): readonly string[] {
  return toolFeaturePages.map((page) => page.path);
}

export function toolFeaturePage(pathname: string) {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return toolFeaturePages.find((page) => page.path === normalized);
}

export function devformatPathForTab(tab: DevformatTabPath): string {
  return devformatTabPaths[tab];
}

export function devformatTabForPath(pathname: string): DevformatTabPath {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return (
    (Object.entries(devformatTabPaths).find(
      ([, path]) => path === normalized,
    )?.[0] as DevformatTabPath | undefined) ?? 'json'
  );
}

export function imagePathForPanel(panel: ImagePanelPath): string {
  return imagePanelPaths[panel];
}

export function imagePanelForPath(pathname: string): ImagePanelPath {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (normalized === imagePanelPaths.convert) return 'convert';
  if (normalized === imagePanelPaths.favicon) return 'favicon';
  return 'compress';
}

export function qrcodePathForKind(kind: 'url' | 'text' | 'wifi'): string {
  return qrcodeKindPaths[kind];
}

export function qrcodeKindForPath(pathname: string): 'url' | 'text' | 'wifi' {
  const feature = toolFeaturePage(pathname);
  if (feature?.toolId === 'qrcode' && feature.tab !== 'url') {
    return feature.tab;
  }
  return 'url';
}

export function textPathForFocus(focus: TextFocusPath): string {
  return textFocusPaths[focus];
}

export function textFocusForPath(pathname: string): TextFocusPath {
  const feature = toolFeaturePage(pathname);
  if (feature?.toolId === 'text') {
    return feature.tab;
  }
  return 'count';
}

export function pdfPathForMode(mode: PdfModePath): string {
  return pdfModePaths[mode];
}

export function pdfModeForPath(pathname: string): PdfModePath {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return normalized === pdfModePaths.split ? 'split' : 'merge';
}
