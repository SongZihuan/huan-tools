/** 公开路径清单。构建脚本只读这份清单，避免在 Node 里加载工具组件。 */
export const toolSlugs = ['image', 'devformat'] as const;

export type ToolSlug = (typeof toolSlugs)[number];

export const toolLandingPages = [
  { slug: 'json', path: '/json/', toolId: 'devformat', tab: 'json' },
  {
    slug: 'timestamp',
    path: '/timestamp/',
    toolId: 'devformat',
    tab: 'timestamp',
  },
  { slug: 'base64', path: '/base64/', toolId: 'devformat', tab: 'base64' },
  { slug: 'url', path: '/url/', toolId: 'devformat', tab: 'url' },
  { slug: 'favicon', path: '/favicon/', toolId: 'image', tab: 'favicon' },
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
