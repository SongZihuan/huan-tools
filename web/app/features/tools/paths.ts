/** 公开路径清单。构建脚本只读这份清单，避免在 Node 里加载工具组件。 */
export const toolSlugs = ['image', 'devformat'] as const;

export type ToolSlug = (typeof toolSlugs)[number];

export const devformatTabPaths = {
  json: '/json/',
  timestamp: '/timestamp/',
  base64: '/base64/',
  url: '/url/',
} as const;

export type DevformatTabPath = keyof typeof devformatTabPaths;

export const imagePanelPaths = {
  encode: '/image/',
  favicon: '/favicon/',
} as const;

export type ImagePanelPath = keyof typeof imagePanelPaths;

export const toolLandingPages = [
  {
    slug: 'json',
    path: devformatTabPaths.json,
    toolId: 'devformat',
    tab: 'json',
  },
  {
    slug: 'timestamp',
    path: devformatTabPaths.timestamp,
    toolId: 'devformat',
    tab: 'timestamp',
  },
  {
    slug: 'base64',
    path: devformatTabPaths.base64,
    toolId: 'devformat',
    tab: 'base64',
  },
  { slug: 'url', path: devformatTabPaths.url, toolId: 'devformat', tab: 'url' },
  {
    slug: 'favicon',
    path: imagePanelPaths.favicon,
    toolId: 'image',
    tab: 'favicon',
  },
] as const;

export function toolPublicPath(slug: string): string {
  return `/${slug}/`;
}

export function toolPublicPaths(): readonly string[] {
  return [
    ...toolSlugs.map(toolPublicPath),
    ...toolLandingPages.map((page) => page.path),
  ];
}

export function toolLandingPage(pathname: string) {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return toolLandingPages.find((page) => page.path === normalized);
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
  return normalized === imagePanelPaths.favicon ? 'favicon' : 'encode';
}
